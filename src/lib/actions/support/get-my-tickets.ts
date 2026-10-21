// src/lib/actions/support/get-my-tickets.ts
//
// User-facing action: list the authenticated user's support tickets.
//
// Returns ticket summaries with derived fields:
//   - message_count: total messages in the thread
//   - has_unread: true if the last message is from admin AND
//                 user_last_read_at < last_message_at
//   - last_message_preview: first ~80 chars of latest non-internal message
//
// All queries use the user-scoped client → RLS ensures only the
// user's own tickets are returned. Even a malicious user calling
// this action gets only their own data.

'use server';

import { createClient } from '@/lib/supabase/server';
import type {
  SupportTicket,
  SupportTicketSummary,
} from '@/types/support';

// ------------------------------------------------------------
// Input / output types
// ------------------------------------------------------------

export interface GetMyTicketsParams {
  page?: number;
  limit?: number;
}

export interface GetMyTicketsResult {
  tickets: SupportTicketSummary[];
  total: number;
  error: string | null;
}

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const PREVIEW_LENGTH = 80;

// ------------------------------------------------------------
// Action
// ------------------------------------------------------------

export async function getMyTickets(
  params: GetMyTicketsParams = {},
): Promise<GetMyTicketsResult> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, params.limit ?? DEFAULT_LIMIT));

  const supabase = await createClient();

  // ----------------------------------------------------------
  // 1. Authenticate
  // ----------------------------------------------------------
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { tickets: [], total: 0, error: 'Not authenticated' };
  }

  try {
    // --------------------------------------------------------
    // 2. Fetch tickets (RLS ensures only this user's rows)
    // --------------------------------------------------------
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data: tickets, count, error: ticketsError } = await supabase
      .from('contact_messages')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .order('last_message_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (ticketsError) {
      console.error('[get-my-tickets] tickets query failed:', ticketsError);
      return { tickets: [], total: 0, error: 'Failed to load tickets' };
    }

    if (!tickets || tickets.length === 0) {
      return { tickets: [], total: count ?? 0, error: null };
    }

    const ticketIds = tickets.map((t) => t.id);

    // --------------------------------------------------------
    // 3. Fetch message counts + latest messages (single batch)
    //    Not N+1 — one query for all replies across all tickets.
    //    RLS on contact_message_replies filters out internal notes
    //    for the user automatically. We also filter explicitly here
    //    to keep behavior independent of future RLS changes.
    // --------------------------------------------------------
    const { data: replies, error: repliesError } = await supabase
      .from('contact_message_replies')
      .select('ticket_id, body, sender_role, created_at')
      .in('ticket_id', ticketIds)
      .eq('is_internal_note', false)
      .order('created_at', { ascending: false });

    if (repliesError) {
      console.error('[get-my-tickets] replies query failed:', repliesError);
      // Non-fatal: return tickets with empty derived fields
    }

    // --------------------------------------------------------
    // 4. Aggregate replies per ticket in memory
    // --------------------------------------------------------
    const messageCountByTicket = new Map<string, number>();
    const latestByTicket = new Map<
      string,
      { body: string; sender_role: string; created_at: string }
    >();

    for (const r of replies ?? []) {
      messageCountByTicket.set(
        r.ticket_id,
        (messageCountByTicket.get(r.ticket_id) ?? 0) + 1,
      );
      // Because replies are sorted desc, first occurrence per ticket wins
      if (!latestByTicket.has(r.ticket_id)) {
        latestByTicket.set(r.ticket_id, {
          body: r.body,
          sender_role: r.sender_role,
          created_at: r.created_at,
        });
      }
    }

    // --------------------------------------------------------
    // 5. Enrich tickets
    // --------------------------------------------------------
    const summaries: SupportTicketSummary[] = tickets.map((row) => {
      const ticket = row as SupportTicket;

      const latest = latestByTicket.get(ticket.id);
      const messageCount = messageCountByTicket.get(ticket.id) ?? 0;

      // has_unread: last message is from admin AND user hasn't read it
      const lastIsAdmin = latest?.sender_role === 'admin';
      const lastReadAt = ticket.user_last_read_at
        ? new Date(ticket.user_last_read_at).getTime()
        : 0;
      const lastMessageAt = latest
        ? new Date(latest.created_at).getTime()
        : ticket.last_message_at
          ? new Date(ticket.last_message_at).getTime()
          : 0;

      const hasUnread = lastIsAdmin && lastMessageAt > lastReadAt;

      const preview = latest?.body
        ? latest.body.length > PREVIEW_LENGTH
          ? `${latest.body.slice(0, PREVIEW_LENGTH).trimEnd()}…`
          : latest.body
        : null;

      return {
        ...ticket,
        message_count: messageCount,
        has_unread: hasUnread,
        last_message_preview: preview,
        assignee_name: null, // not shown on user side
      };
    });

    return {
      tickets: summaries,
      total: count ?? summaries.length,
      error: null,
    };
  } catch (err) {
    console.error('[get-my-tickets] unexpected error:', err);
    return {
      tickets: [],
      total: 0,
      error: 'Failed to load tickets',
    };
  }
}
