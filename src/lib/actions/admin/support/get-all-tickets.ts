// src/lib/actions/admin/support/get-all-tickets.ts
//
// Admin-facing action: list all tickets across all users, with
// filtering, search, and pagination.
//
// Authorization (defense in depth):
//   1. auth.getUser()            — must be signed in
//   2. profiles.role === 'admin' — explicit check (matches (admin)/layout.tsx)
//   3. RLS on contact_messages   — belt-and-braces (SELECT policy allows admin)
//
// All three layers must pass. If any fails, return "Forbidden" — no
// information about whether tickets exist leaks to non-admins.
//
// Return shape: matches getMyTickets.ts (read action pattern):
//   { tickets, total, error }
//
// Derived fields per ticket (same as user side):
//   - message_count
//   - has_unread (relative to ADMIN — computed from admin_last_read_at)
//   - last_message_preview
//   - assignee_name

'use server';

import { createClient } from '@/lib/supabase/server';
import type {
  SupportTicket,
  SupportTicketSummary,
  TicketFilters,
} from '@/types/support';

// ------------------------------------------------------------
// Return type
// ------------------------------------------------------------

export interface GetAllTicketsResult {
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

export async function getAllTickets(
  filters: TicketFilters = {},
): Promise<GetAllTicketsResult> {
  // ----------------------------------------------------------
  // 1. Authenticate
  // ----------------------------------------------------------
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { tickets: [], total: 0, error: 'Not authenticated' };
  }

  // ----------------------------------------------------------
  // 2. Verify admin (explicit, matches (admin)/layout.tsx)
  //    RLS would also block non-admin reads, but we return a
  //    clean "Forbidden" instead of an empty list — an empty
  //    list could be misread as "no tickets exist".
  // ----------------------------------------------------------
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError || profile?.role !== 'admin') {
    return { tickets: [], total: 0, error: 'Forbidden' };
  }

  // ----------------------------------------------------------
  // 3. Parse filters with sane defaults
  // ----------------------------------------------------------
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, filters.limit ?? DEFAULT_LIMIT));
  const sort = filters.sort ?? 'last_message_at';
  const order = filters.order ?? 'desc';

  try {
    // --------------------------------------------------------
    // 4. Build query
    // --------------------------------------------------------
    let query = supabase
      .from('contact_messages')
      .select('*', { count: 'exact' })
      .is('deleted_at', null);

    // Status filter
    if (filters.status && filters.status !== 'all') {
      query = query.eq('status', filters.status);
    }

    // Priority filter
    if (filters.priority && filters.priority !== 'all') {
      query = query.eq('priority', filters.priority);
    }

    // Inquiry type filter
    if (filters.inquiry_type && filters.inquiry_type !== 'all') {
      query = query.eq('inquiry_type', filters.inquiry_type);
    }

    // Assignment filter
    if (filters.assigned_to === 'unassigned') {
      query = query.is('assigned_to', null);
    } else if (filters.assigned_to && filters.assigned_to !== 'all') {
      query = query.eq('assigned_to', filters.assigned_to);
    }

    // Search (subject, ticket_number, name, email)
    if (filters.search && filters.search.trim()) {
      const term = filters.search.trim().replace(/[%_,]/g, '');
      if (term) {
        query = query.or(
          `subject.ilike.%${term}%,ticket_number.ilike.%${term}%,name.ilike.%${term}%,email.ilike.%${term}%`,
        );
      }
    }

    // Sorting
    const sortColumn =
      sort === 'last_message_at'
        ? 'last_message_at'
        : sort === 'priority'
          ? 'priority'
          : 'created_at';
    query = query.order(sortColumn, {
      ascending: order === 'asc',
      nullsFirst: false,
    });
    // Stable secondary sort
    if (sortColumn !== 'created_at') {
      query = query.order('created_at', {
        ascending: false,
        nullsFirst: false,
      });
    }

    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    // --------------------------------------------------------
    // 5. Execute
    // --------------------------------------------------------
    const { data: tickets, count, error: ticketsError } = await query;

    if (ticketsError) {
      console.error('[get-all-tickets] query failed:', ticketsError);
      return { tickets: [], total: 0, error: 'Failed to load tickets' };
    }

    if (!tickets || tickets.length === 0) {
      return { tickets: [], total: count ?? 0, error: null };
    }

    const ticketIds = tickets.map((t) => t.id);

    // --------------------------------------------------------
    // 6. Batch-load replies for message counts + unread calc
    //    Includes internal notes here (admin sees them); we count
    //    them in message_count but they never affect has_unread
    //    for the admin — internal notes are admin-authored and
    //    don't create unread state for the admin.
    // --------------------------------------------------------
    const { data: replies, error: repliesError } = await supabase
      .from('contact_message_replies')
      .select('ticket_id, body, sender_role, is_internal_note, created_at')
      .in('ticket_id', ticketIds)
      .order('created_at', { ascending: false });

    if (repliesError) {
      console.error('[get-all-tickets] replies query failed:', repliesError);
      // Non-fatal: return tickets with empty derived fields
    }

    // --------------------------------------------------------
    // 7. Aggregate replies per ticket
    // --------------------------------------------------------
    type ReplyRow = {
      ticket_id: string;
      body: string;
      sender_role: string;
      is_internal_note: boolean;
      created_at: string;
    };

    const messageCountByTicket = new Map<string, number>();
    const latestByTicket = new Map<string, ReplyRow>();

    for (const r of (replies ?? []) as ReplyRow[]) {
      messageCountByTicket.set(
        r.ticket_id,
        (messageCountByTicket.get(r.ticket_id) ?? 0) + 1,
      );
      // Sorted desc — first occurrence per ticket is the latest
      if (!latestByTicket.has(r.ticket_id)) {
        latestByTicket.set(r.ticket_id, r);
      }
    }

    // --------------------------------------------------------
    // 8. Batch-load assignee names (for the small subset of
    //    tickets that have assigned_to set)
    // --------------------------------------------------------
    const assigneeIds = Array.from(
      new Set(
        tickets
          .map((t) => t.assigned_to)
          .filter((v): v is string => typeof v === 'string'),
      ),
    );

    const assigneeMap = new Map<string, string>();

    if (assigneeIds.length > 0) {
      const { data: assignees, error: assigneesError } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', assigneeIds);

      if (assigneesError) {
        console.error(
          '[get-all-tickets] assignee lookup failed:',
          assigneesError,
        );
      } else {
        for (const a of assignees ?? []) {
          assigneeMap.set(a.id, a.full_name || 'Admin');
        }
      }
    }

    // --------------------------------------------------------
    // 9. Build enriched summaries
    // --------------------------------------------------------
    const summaries: SupportTicketSummary[] = tickets.map((row) => {
      const ticket = row as SupportTicket;

      const latest = latestByTicket.get(ticket.id);
      const messageCount = messageCountByTicket.get(ticket.id) ?? 0;

      // has_unread for ADMIN: last message is from USER (not admin,
      // not system, not internal note) AND newer than admin_last_read_at
      const lastIsFromUser =
        latest?.sender_role === 'user' && !latest.is_internal_note;
      const lastReadAt = ticket.admin_last_read_at
        ? new Date(ticket.admin_last_read_at).getTime()
        : 0;
      const lastMessageAt = latest
        ? new Date(latest.created_at).getTime()
        : ticket.last_message_at
          ? new Date(ticket.last_message_at).getTime()
          : 0;

      const hasUnread = lastIsFromUser && lastMessageAt > lastReadAt;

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
        assignee_name: ticket.assigned_to
          ? assigneeMap.get(ticket.assigned_to) ?? null
          : null,
      };
    });

    return {
      tickets: summaries,
      total: count ?? summaries.length,
      error: null,
    };
  } catch (err) {
    console.error('[get-all-tickets] unexpected error:', err);
    return { tickets: [], total: 0, error: 'Failed to load tickets' };
  }
}
