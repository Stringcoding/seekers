// src/lib/actions/support/get-ticket-thread.ts
//
// User-facing action: load a single ticket's full thread.
//
// Security:
//   - Uses user-scoped client (RLS enforces ownership)
//   - Explicitly filters internal notes (belt-and-braces with RLS)
//   - Returns null if ticket not found OR not owned by caller
//     (indistinguishable to the caller — no information leak)
//
// Side effect: marks the ticket as read for the user.
//   Updates user_last_read_at to now() so has_unread becomes false
//   on the list view. Failure to update read state is non-fatal.
//
// Return shape:
//   { ticket: null, messages: [], error: string } → not found / error
//   { ticket: SupportTicket, messages: SupportMessage[], error: null } → success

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

export type GetTicketThreadResult =
  | { success: true; thread: SupportTicketThread }
  | { success: false; error: string };

// ------------------------------------------------------------
// Action
// ------------------------------------------------------------

export async function getTicketThread(
  ticketId: string,
): Promise<GetTicketThreadResult> {
  // ----------------------------------------------------------
  // 0. Validate input
  // ----------------------------------------------------------
  if (
    typeof ticketId !== 'string' ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      ticketId,
    )
  ) {
    return { success: false, error: 'Invalid ticket ID' };
  }

  const supabase = await createClient();

  // ----------------------------------------------------------
  // 1. Authenticate
  // ----------------------------------------------------------
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // --------------------------------------------------------
    // 2. Load the ticket
    //    RLS: user can only select tickets where user_id = auth.uid()
    //    If not found, we return a generic "not found" — never
    //    distinguish "doesn't exist" from "belongs to someone else".
    // --------------------------------------------------------
    const { data: ticketRow, error: ticketError } = await supabase
      .from('contact_messages')
      .select('*')
      .eq('id', ticketId)
      .eq('user_id', user.id) // redundant with RLS, but explicit
      .is('deleted_at', null)
      .maybeSingle();

    if (ticketError) {
      console.error(
        '[get-ticket-thread] ticket query failed:',
        ticketError,
      );
      return { success: false, error: 'Failed to load ticket' };
    }

    if (!ticketRow) {
      return { success: false, error: 'Ticket not found' };
    }

    const ticket = ticketRow as SupportTicket;

    // --------------------------------------------------------
    // 3. Load messages (excluding internal notes)
    //    RLS blocks internal notes for the user automatically,
    //    but we filter explicitly as defense in depth.
    // --------------------------------------------------------
    const { data: messageRows, error: messagesError } = await supabase
      .from('contact_message_replies')
      .select('*')
      .eq('ticket_id', ticket.id)
      .eq('is_internal_note', false)
      .order('created_at', { ascending: true });

    if (messagesError) {
      console.error(
        '[get-ticket-thread] messages query failed:',
        messagesError,
      );
      return { success: false, error: 'Failed to load conversation' };
    }

    const messages = (messageRows ?? []) as SupportMessage[];

    // --------------------------------------------------------
    // 4. Mark thread as read for the user (non-fatal)
    //    Only update if there was something newer than the last
    //    read timestamp — avoids pointless DB writes.
    // --------------------------------------------------------
    const lastMessage = messages[messages.length - 1];
    const lastReadAt = ticket.user_last_read_at
      ? new Date(ticket.user_last_read_at).getTime()
      : 0;
    const lastMessageAt = lastMessage
      ? new Date(lastMessage.created_at).getTime()
      : 0;

    if (lastMessageAt > lastReadAt) {
      const { error: markReadError } = await supabase
        .from('contact_messages')
        .update({ user_last_read_at: new Date().toISOString() })
        .eq('id', ticket.id)
        .eq('user_id', user.id);

      if (markReadError) {
        // Non-fatal — the thread loads fine, badge count may be stale
        console.warn(
          '[get-ticket-thread] failed to mark read (non-fatal):',
          markReadError,
        );
      }
    }

    // --------------------------------------------------------
    // 5. Build the thread object
    //    User side does not need owner/assignee names —
    //    returned as null to keep the shape stable with the
    //    admin variant (which populates them).
    // --------------------------------------------------------
    const thread: SupportTicketThread = {
      ticket,
      messages,
      assignee_name: null,
      owner_name: null,
      owner_email: null,
    };

    return { success: true, thread };
  } catch (err) {
    console.error('[get-ticket-thread] unexpected error:', err);
    return { success: false, error: 'Failed to load conversation' };
  }
}
