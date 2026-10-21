// src/lib/actions/admin/support/admin-reply-to-ticket.ts
//
// Admin-facing action: post a reply on a support ticket.
//
// Two reply types:
//   1. Public reply (is_internal_note = false):
//      - User sees it in their thread
//      - User gets an email notification
//      - Ticket status may be updated to in_progress if pending
//   2. Internal note (is_internal_note = true):
//      - Only admins see it
//      - No email notification
//      - Status unchanged
//
// Authorization (defense in depth):
//   1. auth.getUser()            — must be signed in
//   2. profiles.role === 'admin' — explicit check
//   3. RLS on contact_message_replies (INSERT policy requires
//      sender_role='admin' AND caller is admin)
//
// Attachment upload: allowed for both public replies and internal
// notes. Uses the same storage bucket as the user side; path is
// {adminUserId}/{ticketId}/{filename}. Storage RLS lets admins
// upload anywhere in the bucket.
//
// Return: { success, message } | { success, error }

'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import {
  adminReplySchema,
  type AdminReplyFormData,
} from '@/lib/validations/support';
import {
  ALLOWED_ATTACHMENT_MIMES,
  MAX_ATTACHMENT_SIZE_BYTES,
  type SupportMessage,
} from '@/types/support';

// ------------------------------------------------------------
// Return type
// ------------------------------------------------------------

export type AdminReplyToTicketResult =
  | { success: true; message: SupportMessage }
  | { success: false; error: string };

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const SUPPORT_ATTACHMENTS_BUCKET = 'support-attachments';
const PREVIEW_LENGTH = 120;

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------

function sanitizeFilename(original: string): string {
  const lastDot = original.lastIndexOf('.');
  const base = lastDot > 0 ? original.slice(0, lastDot) : original;
  const ext = lastDot > 0 ? original.slice(lastDot + 1).toLowerCase() : '';

  const safeBase =
    base
      .normalize('NFKD')
      .replace(/[^\w\-]+/g, '_')
      .replace(/_+/g, '_')
      .slice(0, 80)
      .replace(/^_+|_+$/g, '') || 'attachment';

  const safeExt = ext.replace(/[^\w]+/g, '').slice(0, 8);

  return safeExt ? `${safeBase}.${safeExt}` : safeBase;
}

async function uploadAttachment(
  adminUserId: string,
  ticketId: string,
  file: File,
): Promise<
  { ok: true; path: string; filename: string } | { ok: false; error: string }
> {
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: 'Invalid attachment file' };
  }

  if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
    return {
      ok: false,
      error: `Attachment exceeds ${MAX_ATTACHMENT_SIZE_BYTES / 1024 / 1024} MB`,
    };
  }

  if (!(ALLOWED_ATTACHMENT_MIMES as readonly string[]).includes(file.type)) {
    return { ok: false, error: 'Attachment type not allowed' };
  }

  const filename = sanitizeFilename(file.name);
  const path = `${adminUserId}/${ticketId}/${filename}`;

  const supabase = await createClient();

  const { error: uploadError } = await supabase.storage
    .from(SUPPORT_ATTACHMENTS_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    console.error(
      '[admin-reply-to-ticket] attachment upload failed:',
      uploadError,
    );
    return { ok: false, error: uploadError.message };
  }

  return { ok: true, path, filename };
}

function previewBody(body: string): string {
  const trimmed = body.trim();
  return trimmed.length > PREVIEW_LENGTH
    ? `${trimmed.slice(0, PREVIEW_LENGTH).trimEnd()}…`
    : trimmed;
}

// ------------------------------------------------------------
// Action
// ------------------------------------------------------------

export async function adminReplyToTicket(
  input: AdminReplyFormData,
): Promise<AdminReplyToTicketResult> {
  // ----------------------------------------------------------
  // 1. Validate input
  // ----------------------------------------------------------
  const validated = adminReplySchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Invalid reply',
    };
  }

  const {
    ticket_id,
    body,
    is_internal_note = false,
    attachment,
  } = validated.data;

  const supabase = await createClient();

  // ----------------------------------------------------------
  // 2. Authenticate
  // ----------------------------------------------------------
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  const adminUserId = user.id;

  // ----------------------------------------------------------
  // 3. Verify admin
  // ----------------------------------------------------------
  const { data: callerProfile, error: callerProfileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', adminUserId)
    .maybeSingle();

  if (callerProfileError || callerProfile?.role !== 'admin') {
    return { success: false, error: 'Forbidden' };
  }

  try {
    // --------------------------------------------------------
    // 4. Verify ticket exists and is not deleted
    // --------------------------------------------------------
    const { data: ticketRow, error: ticketError } = await supabase
      .from('contact_messages')
      .select(
        'id, user_id, status, subject, ticket_number, email, name',
      )
      .eq('id', ticket_id)
      .is('deleted_at', null)
      .maybeSingle();

    if (ticketError) {
      console.error(
        '[admin-reply-to-ticket] ticket lookup failed:',
        ticketError,
      );
      return { success: false, error: 'Failed to load ticket' };
    }

    if (!ticketRow) {
      return { success: false, error: 'Ticket not found' };
    }

    // --------------------------------------------------------
    // 5. Upload attachment (if any) — best-effort
    // --------------------------------------------------------
    let attachmentPath: string | null = null;
    let attachmentName: string | null = null;
    let attachmentSize: number | null = null;
    let attachmentMime: string | null = null;

    if (attachment) {
      const uploadResult = await uploadAttachment(
        adminUserId,
        ticket_id,
        attachment,
      );

      if (uploadResult.ok) {
        attachmentPath = uploadResult.path;
        // Store sanitized filename for storage-path consistency
        attachmentName = uploadResult.filename;
        attachmentSize = attachment.size;
        attachmentMime = attachment.type;
      } else {
        console.warn(
          '[admin-reply-to-ticket] attachment upload failed, reply will post without attachment:',
          uploadResult.error,
        );
      }
    }

    // --------------------------------------------------------
    // 6. Insert reply row
    // --------------------------------------------------------
    const { data: inserted, error: insertError } = await supabase
      .from('contact_message_replies')
      .insert({
        ticket_id,
        sender_id: adminUserId,
        sender_role: 'admin',
        body,
        attachment_url: attachmentPath,
        attachment_name: attachmentName,
        attachment_size: attachmentSize,
        attachment_mime: attachmentMime,
        is_internal_note,
      })
      .select('*')
      .single();

    if (insertError || !inserted) {
      console.error(
        '[admin-reply-to-ticket] reply insert failed:',
        insertError,
      );
      const msg = insertError?.message ?? '';
      if (msg.toLowerCase().includes('row-level security')) {
        return {
          success: false,
          error: 'You do not have permission to reply to this ticket.',
        };
      }
      return { success: false, error: 'Failed to post reply' };
    }

    const message = inserted as SupportMessage;

    // --------------------------------------------------------
    // 7. Update ticket metadata
    //    - last_message_at: always (drives list sorting)
    //    - admin_last_read_at: always (admin just replied,
    //      implicitly read everything up to now)
    //    - status: pending → in_progress on first public reply
    //      (internal notes don't change status)
    // --------------------------------------------------------
    const nowIso = new Date().toISOString();
    const ticketUpdate: Record<string, unknown> = {
      last_message_at: nowIso,
      admin_last_read_at: nowIso,
    };

    if (!is_internal_note && ticketRow.status === 'pending') {
      ticketUpdate.status = 'in_progress';
    }

    const { error: touchError } = await supabase
      .from('contact_messages')
      .update(ticketUpdate)
      .eq('id', ticket_id);

    if (touchError) {
      console.warn(
        '[admin-reply-to-ticket] failed to update ticket (non-fatal):',
        touchError,
      );
    }

    // --------------------------------------------------------
    // 8. Queue user email notification
    //    ONLY for public replies — internal notes don't notify
    //    the user (they can't see them).
    // --------------------------------------------------------
    if (!is_internal_note && ticketRow.user_id && ticketRow.email) {
      try {
        const appUrl =
          process.env.NEXT_PUBLIC_APP_URL || 'https://www.aiseeker.online';
        const userTicketUrl = `${appUrl}/dashboard/support/${ticket_id}`;

        const { error: outboxError } = await supabaseAdmin
          .from('email_outbox')
          .insert({
            to_email: ticketRow.email,
            to_name: ticketRow.name || 'there',
            template: 'support_reply_notification_user',
            payload: {
              recipient_name: ticketRow.name || 'there',
              recipient_email: ticketRow.email,
              recipient_role: 'user',
              ticket_number: ticketRow.ticket_number,
              ticket_subject: ticketRow.subject,
              ticket_url: userTicketUrl,
              sender_label: 'AI Seeker Support',
              preview: previewBody(body),
              has_attachment: !!attachmentPath,
            },
            idempotency_key: `reply_user:${message.id}`,
          });

        if (outboxError && outboxError.code !== '23505') {
          console.warn(
            '[admin-reply-to-ticket] email outbox insert failed (non-fatal):',
            outboxError,
          );
        }
      } catch (emailErr) {
        console.warn(
          '[admin-reply-to-ticket] email outbox exception (non-fatal):',
          emailErr,
        );
      }
    }

    // --------------------------------------------------------
    // 9. Revalidate paths
    // --------------------------------------------------------
    try {
      revalidatePath(`/control-center/support/${ticket_id}`);
      revalidatePath('/control-center/support');
      revalidatePath(`/dashboard/support/${ticket_id}`);
      revalidatePath('/dashboard/support');
    } catch {
      // ignore
    }

    return { success: true, message };
  } catch (err) {
    console.error('[admin-reply-to-ticket] unexpected error:', err);
    return { success: false, error: 'Failed to post reply' };
  }
}
