// src/lib/actions/support/create-ticket.ts
//
// User-facing action: create a new support ticket.
//
// Flow:
//   1. Authenticate user (supabase.auth.getUser)
//   2. Validate input (Zod)
//   3. Generate ticket number server-side (generate_support_ticket_number)
//   4. Insert ticket row (contact_messages)
//   5. Insert initial message row (contact_message_replies)
//      - If step 5 fails: delete the ticket (compensating transaction)
//   6. Upload attachment (if provided) — best-effort, does not fail ticket
//   7. Insert 2 rows into email_outbox (user ack + admin notify) — best-effort
//   8. Insert user_activity row — best-effort
//   9. Revalidate relevant paths
//
// Never leaks internal errors to client; returns { success, error } on failure
// or { success, ticketId, ticketNumber } on success.

'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import {
  createTicketSchema,
  type CreateTicketFormData,
} from '@/lib/validations/support';
import {
  MAX_ATTACHMENT_SIZE_BYTES,
  ALLOWED_ATTACHMENT_MIMES,
} from '@/types/support';

// ------------------------------------------------------------
// Return type
// ------------------------------------------------------------

export type CreateTicketResult =
  | { success: true; ticketId: string; ticketNumber: string }
  | { success: false; error: string };

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const SUPPORT_ATTACHMENTS_BUCKET = 'support-attachments';

// Fallback admin email if platform_settings doesn't have one
const DEFAULT_ADMIN_EMAIL = 'admin@aiseeker.com';

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------

/**
 * Sanitize a filename so it's safe for storage paths.
 * Removes path separators, weird chars, and limits length.
 * Preserves the extension.
 */
function sanitizeFilename(original: string): string {
  const lastDot = original.lastIndexOf('.');
  const base = lastDot > 0 ? original.slice(0, lastDot) : original;
  const ext = lastDot > 0 ? original.slice(lastDot + 1).toLowerCase() : '';

  const safeBase = base
    .normalize('NFKD')
    .replace(/[^\w\-]+/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 80)
    .replace(/^_+|_+$/g, '') || 'attachment';

  const safeExt = ext.replace(/[^\w]+/g, '').slice(0, 8);

  return safeExt ? `${safeBase}.${safeExt}` : safeBase;
}

/**
 * Upload a File to storage under {userId}/{ticketId}/{filename}.
 * Returns { ok, path } on success or { ok: false, error } on failure.
 *
 * Uses the user-scoped client so storage RLS applies — the bucket policy
 * requires the first folder segment to equal auth.uid().
 */
async function uploadAttachment(
  userId: string,
  ticketId: string,
  file: File,
): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  // Re-validate server-side (defense in depth)
  if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
    return {
      ok: false,
      error: `Attachment exceeds ${MAX_ATTACHMENT_SIZE_BYTES / 1024 / 1024} MB`,
    };
  }
  if (
    !(ALLOWED_ATTACHMENT_MIMES as readonly string[]).includes(file.type)
  ) {
    return { ok: false, error: 'Attachment type not allowed' };
  }

  const filename = sanitizeFilename(file.name);
  const path = `${userId}/${ticketId}/${filename}`;

  // User-scoped client → RLS on storage.objects enforces ownership
  const supabase = await createClient();

  const { error: uploadError } = await supabase.storage
    .from(SUPPORT_ATTACHMENTS_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    console.error('[create-ticket] attachment upload failed:', uploadError);
    return { ok: false, error: uploadError.message };
  }

  return { ok: true, path };
}

/**
 * Look up the admin notification email.
 * Prefer platform_settings.admin_email, then support_email, then default.
 * Never fail the action if this lookup errors — fall back gracefully.
 */
async function resolveAdminEmail(): Promise<string> {
  try {
    const { data } = await supabaseAdmin
      .from('platform_settings')
      .select('admin_email, support_email')
      .limit(1)
      .maybeSingle();

    return data?.admin_email || data?.support_email || DEFAULT_ADMIN_EMAIL;
  } catch {
    return DEFAULT_ADMIN_EMAIL;
  }
}

// ------------------------------------------------------------
// Action
// ------------------------------------------------------------

export async function createTicket(
  input: CreateTicketFormData,
): Promise<CreateTicketResult> {
  // ----------------------------------------------------------
  // 1. Validate input
  // ----------------------------------------------------------
  const validated = createTicketSchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Invalid ticket data',
    };
  }

  const { subject, message, inquiry_type, priority, attachment } =
    validated.data;

  // ----------------------------------------------------------
  // 2. Authenticate user
  // ----------------------------------------------------------
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      success: false,
      error: 'You must be signed in to create a support ticket',
    };
  }

  const userId = user.id;
  const userEmail = user.email || '';
  const userName =
    user.user_metadata?.full_name || userEmail.split('@')[0] || 'there';

  // ----------------------------------------------------------
  // 3. Generate ticket number server-side
  // ----------------------------------------------------------
  const { data: ticketNumber, error: ticketNumError } = await supabase.rpc(
    'generate_support_ticket_number',
  );

  if (ticketNumError || !ticketNumber) {
    console.error(
      '[create-ticket] ticket number generation failed:',
      ticketNumError,
    );
    return {
      success: false,
      error: 'Could not create ticket right now. Please try again.',
    };
  }

  // ----------------------------------------------------------
  // 4. Insert ticket row
  //    - message: also written to contact_messages.message for
  //      legacy compatibility (old admin viewers still read it)
  //    - user_agent: from request (best effort — this is a server
  //      action, so we don't have direct access to the browser's UA
  //      here; leave null, or the caller can pass it in future)
  // ----------------------------------------------------------
  const { data: ticket, error: ticketError } = await supabase
    .from('contact_messages')
    .insert({
      user_id: userId,
      ticket_number: ticketNumber,
      name: userName,
      email: userEmail,
      inquiry_type,
      subject,
      message,           // legacy column — first message is duplicated here
      priority,
      status: 'pending',
      country: null,      // optional context; can be filled later
      user_agent: null,   // server action can't read client UA reliably
    })
    .select('id')
    .single();

  if (ticketError || !ticket) {
    console.error('[create-ticket] ticket insert failed:', ticketError);
    return {
      success: false,
      error: 'Could not create ticket right now. Please try again.',
    };
  }

  const ticketId = ticket.id;

  // ----------------------------------------------------------
  // 5. Upload attachment (if any) — before reply insert, so we
  //    can include the path in the reply row in one go.
  //
  //    If upload fails, we still create the reply (without
  //    attachment) and log the failure. The user sees the ticket
  //    succeeded; they can attach later via a follow-up reply.
  // ----------------------------------------------------------
  let attachmentPath: string | null = null;
  let attachmentName: string | null = null;
  let attachmentSize: number | null = null;
  let attachmentMime: string | null = null;

  if (attachment) {
    const uploadResult = await uploadAttachment(userId, ticketId, attachment);

    if (uploadResult.ok) {
      attachmentPath = uploadResult.path;
      attachmentName = attachment.name;
      attachmentSize = attachment.size;
      attachmentMime = attachment.type;
    } else {
      // Do not fail the ticket — log and continue without attachment.
      console.warn(
        '[create-ticket] attachment upload failed, ticket created without attachment:',
        uploadResult.error,
      );
    }
  }

  // ----------------------------------------------------------
  // 6. Insert initial message row (contact_message_replies)
  //    If this fails, we must clean up the ticket (compensating
  //    transaction) so users don't see empty tickets.
  // ----------------------------------------------------------
  const { error: replyError } = await supabase
    .from('contact_message_replies')
    .insert({
      ticket_id: ticketId,
      sender_id: userId,
      sender_role: 'user',
      body: message,
      attachment_url: attachmentPath,
      attachment_name: attachmentName,
      attachment_size: attachmentSize,
      attachment_mime: attachmentMime,
      is_internal_note: false,
    });

  if (replyError) {
    console.error('[create-ticket] initial reply insert failed:', replyError);

    // Compensating transaction: delete the ticket + any uploaded file
    try {
      await supabase.from('contact_messages').delete().eq('id', ticketId);
    } catch (cleanupError) {
      console.error(
        '[create-ticket] cleanup of orphaned ticket failed:',
        cleanupError,
      );
    }

    if (attachmentPath) {
      try {
        await supabase.storage
          .from(SUPPORT_ATTACHMENTS_BUCKET)
          .remove([attachmentPath]);
      } catch (cleanupError) {
        console.error(
          '[create-ticket] cleanup of orphaned attachment failed:',
          cleanupError,
        );
      }
    }

    return {
      success: false,
      error: 'Could not save your message. Please try again.',
    };
  }

  // ----------------------------------------------------------
  // 7. Queue email notifications (best effort, never fail ticket)
  //    Two rows: user acknowledgement + admin notification.
  //    Idempotency keys ensure no duplicates if this ever retries.
  // ----------------------------------------------------------
  try {
    const adminEmail = await resolveAdminEmail();
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL || 'https://www.aiseeker.online';

    const userTicketUrl = `${appUrl}/dashboard/support/${ticketId}`;
    const adminTicketUrl = `${appUrl}/control-center/support/${ticketId}`;

    const emailRows = [
      {
        to_email: userEmail,
        to_name: userName,
        template: 'support_ticket_created_user',
        payload: {
          user_name: userName,
          user_email: userEmail,
          ticket_number: ticketNumber,
          ticket_subject: subject,
          ticket_url: userTicketUrl,
        },
        idempotency_key: `ticket_created_user:${ticketId}`,
      },
      {
        to_email: adminEmail,
        to_name: 'AI Seeker Support',
        template: 'support_ticket_created_admin',
        payload: {
          admin_email: adminEmail,
          ticket_number: ticketNumber,
          ticket_subject: subject,
          ticket_id: ticketId,
          inquiry_type,
          priority,
          user_name: userName,
          user_email: userEmail,
          admin_ticket_url: adminTicketUrl,
        },
        idempotency_key: `ticket_created_admin:${ticketId}`,
      },
    ];

    const { error: outboxError } = await supabaseAdmin
      .from('email_outbox')
      .insert(emailRows);

    if (outboxError) {
      // Unique constraint on idempotency_key: if one exists, treat as ok
      if (outboxError.code !== '23505') {
        console.warn(
          '[create-ticket] email outbox insert failed (non-fatal):',
          outboxError,
        );
      }
    }
  } catch (emailErr) {
    console.warn(
      '[create-ticket] email outbox exception (non-fatal):',
      emailErr,
    );
  }

  // ----------------------------------------------------------
  // 8. Log user activity (best effort)
  // ----------------------------------------------------------
  try {
    await supabase.from('user_activity').insert({
      user_id: userId,
      action_type: 'support_ticket_created',
      entity_type: 'contact_message',
      entity_id: ticketId,
      metadata: {
        ticket_number: ticketNumber,
        inquiry_type,
        priority,
        has_attachment: !!attachmentPath,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (activityErr) {
    console.warn(
      '[create-ticket] user_activity insert failed (non-fatal):',
      activityErr,
    );
  }

  // ----------------------------------------------------------
  // 9. Revalidate affected paths
  // ----------------------------------------------------------
  try {
    revalidatePath('/dashboard/support');
    revalidatePath('/dashboard');
    revalidatePath('/control-center/support');
  } catch {
    // revalidatePath rarely throws; ignore if it does
  }

  return {
    success: true,
    ticketId,
    ticketNumber: String(ticketNumber),
  };
}
