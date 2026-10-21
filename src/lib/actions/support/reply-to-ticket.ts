// src/lib/actions/support/reply-to-ticket.ts
//
// User-facing action: post a reply on the user's own support ticket.
//
// Flow:
//   1. Authenticate user
//   2. Validate input (Zod)
//   3. Verify ticket exists, belongs to user, and is not closed
//   4. Upload attachment (best-effort, never fails reply)
//   5. Insert reply row (contact_message_replies)
//   6. Update ticket.last_message_at (triggers unread state for admin)
//   7. Queue admin notification email (best-effort)
//   8. Log user activity (best-effort)
//   9. Revalidate relevant paths
//  10. Return the created message so the UI can append optimistically
//
// RLS double-guards: the insert itself is rejected by the DB if
// the user doesn't own the ticket or the ticket is closed. We
// surface clean errors instead of raw DB messages.

'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import {
  userReplySchema,
  type UserReplyFormData,
} from '@/lib/validations/support';
import {
  ALLOWED_ATTACHMENT_MIMES,
  MAX_ATTACHMENT_SIZE_BYTES,
  type SupportMessage,
} from '@/types/support';

// ------------------------------------------------------------
// Return type
// ------------------------------------------------------------

export type ReplyToTicketResult =
  | { success: true; message: SupportMessage }
  | { success: false; error: string };

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const SUPPORT_ATTACHMENTS_BUCKET = 'support-attachments';
const DEFAULT_ADMIN_EMAIL = 'admin@aiseeker.com';
const PREVIEW_LENGTH = 120;

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------

/**
 * Sanitize a filename for storage. Matches create-ticket.ts.
 */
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
  userId: string,
  ticketId: string,
  file: File,
): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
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
  const path = `${userId}/${ticketId}/${filename}`;

  const supabase = await createClient();

  const { error: uploadError } = await supabase.storage
    .from(SUPPORT_ATTACHMENTS_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    console.error('[reply-to-ticket] attachment upload failed:', uploadError);
    return { ok: false, error: uploadError.message };
  }

  return { ok: true, path };
}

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

function previewBody(body: string): string {
  const trimmed = body.trim();
  return trimmed.length > PREVIEW_LENGTH
    ? `${trimmed.slice(0, PREVIEW_LENGTH).trimEnd()}…`
    : trimmed;
}

// ------------------------------------------------------------
// Action
// ------------------------------------------------------------

export async function replyToTicket(
  input: UserReplyFormData,
): Promise<ReplyToTicketResult> {
  // ----------------------------------------------------------
  // 1. Validate input
  // ----------------------------------------------------------
  const validated = userReplySchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Invalid reply',
    };
  }

  const { ticket_id, body, attachment } = validated.data;

  // ----------------------------------------------------------
  // 2. Authenticate
  // ----------------------------------------------------------
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  const userId = user.id;

  try {
    // --------------------------------------------------------
    // 3. Verify ticket exists, is owned by user, and is not closed
    //    (RLS also enforces this on the insert, but we check
    //    up front to return a clean error message.)
    // --------------------------------------------------------
    const { data: ticketRow, error: ticketError } = await supabase
      .from('contact_messages')
      .select('id, user_id, status, subject, ticket_number, user_last_read_at')
      .eq('id', ticket_id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .maybeSingle();

    if (ticketError) {
      console.error(
        '[reply-to-ticket] ticket lookup failed:',
        ticketError,
      );
      return { success: false, error: 'Failed to load ticket' };
    }

    if (!ticketRow) {
      return { success: false, error: 'Ticket not found' };
    }

    if (ticketRow.status === 'closed') {
      return {
        success: false,
        error: 'This ticket is closed. Please create a new ticket.',
      };
    }

    // --------------------------------------------------------
    // 4. Upload attachment (if any) — before reply insert
    //    Failure does not fail the reply (user can reply again
    //    with the attachment, or admin can ask for it).
    // --------------------------------------------------------
    let attachmentPath: string | null = null;
    let attachmentName: string | null = null;
    let attachmentSize: number | null = null;
    let attachmentMime: string | null = null;

    if (attachment) {
      const uploadResult = await uploadAttachment(
        userId,
        ticket_id,
        attachment,
      );

      if (uploadResult.ok) {
        attachmentPath = uploadResult.path;
        attachmentName = attachment.name;
        attachmentSize = attachment.size;
        attachmentMime = attachment.type;
      } else {
        console.warn(
          '[reply-to-ticket] attachment upload failed, reply will post without attachment:',
          uploadResult.error,
        );
      }
    }

    // --------------------------------------------------------
    // 5. Insert reply row
    // --------------------------------------------------------
    const { data: inserted, error: insertError } = await supabase
      .from('contact_message_replies')
      .insert({
        ticket_id,
        sender_id: userId,
        sender_role: 'user',
        body,
        attachment_url: attachmentPath,
        attachment_name: attachmentName,
        attachment_size: attachmentSize,
        attachment_mime: attachmentMime,
        is_internal_note: false,
      })
      .select('*')
      .single();

    if (insertError || !inserted) {
      console.error(
        '[reply-to-ticket] reply insert failed:',
        insertError,
      );
      // Map RLS rejections to a clean message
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
    // 6. Update ticket.last_message_at (drives list sorting +
    //    has_unread computation for admin side).
    //    Also reset user_last_read_at — user just sent a message,
    //    so they've implicitly read everything up to now.
    //    Non-fatal if this fails.
    // --------------------------------------------------------
    const nowIso = new Date().toISOString();
    const { error: touchError } = await supabase
      .from('contact_messages')
      .update({
        last_message_at: nowIso,
        user_last_read_at: nowIso,
      })
      .eq('id', ticket_id)
      .eq('user_id', userId);

    if (touchError) {
      console.warn(
        '[reply-to-ticket] failed to update ticket timestamp (non-fatal):',
        touchError,
      );
    }

    // --------------------------------------------------------
    // 7. Queue admin notification email (best-effort)
    //    idempotency_key = reply id, prevents duplicate sends
    //    if the same reply is somehow processed twice.
    // --------------------------------------------------------
    try {
      const adminEmail = await resolveAdminEmail();
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL || 'https://www.aiseeker.online';
      const adminTicketUrl = `${appUrl}/control-center/support/${ticket_id}`;

      const { error: outboxError } = await supabaseAdmin
        .from('email_outbox')
        .insert({
          to_email: adminEmail,
          to_name: 'AI Seeker Support',
          template: 'support_reply_notification_admin',
          payload: {
            recipient_name: 'Support Team',
            recipient_email: adminEmail,
            recipient_role: 'admin',
            ticket_number: ticketRow.ticket_number,
            ticket_subject: ticketRow.subject,
            ticket_url: adminTicketUrl,
            sender_label: 'The user',
            preview: previewBody(body),
            has_attachment: !!attachmentPath,
          },
          idempotency_key: `reply_admin:${message.id}`,
        });

      if (outboxError && outboxError.code !== '23505') {
        console.warn(
          '[reply-to-ticket] email outbox insert failed (non-fatal):',
          outboxError,
        );
      }
    } catch (emailErr) {
      console.warn(
        '[reply-to-ticket] email outbox exception (non-fatal):',
        emailErr,
      );
    }

    // --------------------------------------------------------
    // 8. Log user activity (best-effort)
    // --------------------------------------------------------
    try {
      await supabase.from('user_activity').insert({
        user_id: userId,
        action_type: 'support_ticket_replied',
        entity_type: 'contact_message',
        entity_id: ticket_id,
        metadata: {
          reply_id: message.id,
          has_attachment: !!attachmentPath,
          timestamp: nowIso,
        },
      });
    } catch (activityErr) {
      console.warn(
        '[reply-to-ticket] user_activity insert failed (non-fatal):',
        activityErr,
      );
    }

    // --------------------------------------------------------
    // 9. Revalidate paths
    // --------------------------------------------------------
    try {
      revalidatePath(`/dashboard/support/${ticket_id}`);
      revalidatePath('/dashboard/support');
      revalidatePath(`/control-center/support/${ticket_id}`);
      revalidatePath('/control-center/support');
    } catch {
      // ignore
    }

    // --------------------------------------------------------
    // 10. Return the inserted message
    // --------------------------------------------------------
    return { success: true, message };
  } catch (err) {
    console.error('[reply-to-ticket] unexpected error:', err);
    return { success: false, error: 'Failed to post reply' };
  }
}
