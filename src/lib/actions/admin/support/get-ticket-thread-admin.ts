// src/lib/actions/admin/support/get-ticket-thread-admin.ts
//
// Admin-facing action: load a single ticket's full thread for the
// admin view.
//
// Differences from the user version (get-ticket-thread.ts):
//   1. Includes internal notes (is_internal_note = true visible)
//   2. Populates owner_name / owner_email / assignee_name
//   3. Marks the ticket as read for the ADMIN (admin_last_read_at)
//   4. Uses admin_last_read_at, not user_last_read_at, for read-state
//
// Authorization:
//   1. auth.getUser()            — must be signed in
//   2. profiles.role === 'admin' — explicit check
//   3. RLS on contact_messages / contact_message_replies
//
// Return shape:
//   { success: true, thread } | { success: false, error }

'use server';

import { createClient } from '@/lib/supabase/server';

import type {
  SupportTicket,
  SupportMessage,
  SupportTicketThread,
} from '@/types/support';

// ------------------------------------------------------------
// Return type
// ------------------------------------------------------------

export type GetTicketThreadAdminResult =
  | { success: true; thread: SupportTicketThread }
  | { success: false; error: string };

// ------------------------------------------------------------
// UUID validation
// ------------------------------------------------------------

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ------------------------------------------------------------
// Action
// ------------------------------------------------------------

export async function getTicketThreadAdmin(
  ticketId: string,
): Promise<GetTicketThreadAdminResult> {
  // ----------------------------------------------------------
  // 1. Validate input
  // ----------------------------------------------------------

  if (typeof ticketId !== 'string' || !UUID_RE.test(ticketId)) {
    return { success: false, error: 'Invalid ticket ID' };
  }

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

  // ----------------------------------------------------------
  // 3. Verify admin
  // ----------------------------------------------------------

  const { data: callerProfile, error: callerProfileError } =
    await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

  if (callerProfileError || callerProfile?.role !== 'admin') {
    return { success: false, error: 'Forbidden' };
  }

  try {
    // --------------------------------------------------------
    // 4. Load the ticket
    //
    // Admins can view tickets belonging to any user, subject
    // to the database's RLS policies.
    // --------------------------------------------------------

    const { data: ticketRow, error: ticketError } = await supabase
      .from('contact_messages')
      .select('*')
      .eq('id', ticketId)
      .is('deleted_at', null)
      .maybeSingle();

    if (ticketError) {
      console.error(
        '[get-ticket-thread-admin] ticket query failed:',
        ticketError,
      );

      return {
        success: false,
        error: 'Failed to load ticket',
      };
    }

    if (!ticketRow) {
      return {
        success: false,
        error: 'Ticket not found',
      };
    }

    const ticket = ticketRow as SupportTicket;

    // --------------------------------------------------------
    // 5. Load all messages, including internal notes
    //
    // Messages are ordered chronologically for the chat view.
    // --------------------------------------------------------

    const { data: messageRows, error: messagesError } = await supabase
      .from('contact_message_replies')
      .select('*')
      .eq('ticket_id', ticket.id)
      .order('created_at', { ascending: true });

    if (messagesError) {
      console.error(
        '[get-ticket-thread-admin] messages query failed:',
        messagesError,
      );

      return {
        success: false,
        error: 'Failed to load conversation',
      };
    }

    const messages = (messageRows ?? []) as SupportMessage[];

    // --------------------------------------------------------
    // 6. Load ticket owner's name and email
    //
    // Prefer the email supplied with the ticket because it
    // represents the contact information submitted by the user.
    // --------------------------------------------------------

    let ownerName: string | null = null;
    let ownerEmail: string | null = null;

    if (ticket.user_id) {
      const { data: owner, error: ownerError } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', ticket.user_id)
        .maybeSingle();

      if (ownerError) {
        console.warn(
          '[get-ticket-thread-admin] owner lookup failed (non-fatal):',
          ownerError,
        );
      }

      ownerName = owner?.full_name ?? ticket.name ?? null;
      ownerEmail = ticket.email ?? owner?.email ?? null;
    } else {
      // Guest ticket: contact details come from the ticket row.
      ownerName = ticket.name ?? null;
      ownerEmail = ticket.email ?? null;
    }

    // --------------------------------------------------------
    // 7. Load assignee name, if assigned
    // --------------------------------------------------------

    let assigneeName: string | null = null;

    if (ticket.assigned_to) {
      const { data: assignee, error: assigneeError } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', ticket.assigned_to)
        .maybeSingle();

      if (assigneeError) {
        console.warn(
          '[get-ticket-thread-admin] assignee lookup failed (non-fatal):',
          assigneeError,
        );
      }

      assigneeName = assignee?.full_name ?? 'Admin';
    }

    // --------------------------------------------------------
    // 8. Mark ticket as read for admin
    //
    // This is non-fatal: failure to update read state must not
    // prevent the admin from viewing the conversation.
    // --------------------------------------------------------

    const lastMessage = messages[messages.length - 1];

    const lastReadAt = ticket.admin_last_read_at
      ? new Date(ticket.admin_last_read_at).getTime()
      : 0;

    const lastMessageAt = lastMessage
      ? new Date(lastMessage.created_at).getTime()
      : 0;

    if (lastMessageAt > lastReadAt) {
      const { error: markReadError } = await supabase
        .from('contact_messages')
        .update({
          admin_last_read_at: new Date().toISOString(),
        })
        .eq('id', ticket.id);

      if (markReadError) {
        console.warn(
          '[get-ticket-thread-admin] failed to mark read (non-fatal):',
          markReadError,
        );
      }
    }

    // --------------------------------------------------------
    // 9. Build thread object
    // --------------------------------------------------------

    const thread: SupportTicketThread = {
      ticket,
      messages,
      assignee_name: assigneeName,
      owner_name: ownerName,
      owner_email: ownerEmail,
    };

    return {
      success: true,
      thread,
    };
  } catch (err) {
    console.error(
      '[get-ticket-thread-admin] unexpected error:',
      err,
    );

    return {
      success: false,
      error: 'Failed to load conversation',
    };
  }
}
