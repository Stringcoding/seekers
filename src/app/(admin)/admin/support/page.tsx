// src/app/(admin)/admin/support/page.tsx
//
// Server component: admin support queue.
//
// Route (public): /control-center/support
// Route (internal): /admin/support (via next.config.ts rewrite — Step C)
//
// Auth: (admin)/layout.tsx (Step B) — inline role check, redirects
//       non-admins before HTML is sent. getAllTickets (File #12) also
//       re-checks role server-side (defense in depth).
//
// Data:
//   - getAllTickets(filters) — ticket queue with filters from URL
//   - Admin list (for assignee picker) — small query
//
// URL params control filters so:
//   - State survives page refresh
//   - Filters are shareable via URL
//   - Admin can bookmark a filtered view

import type { Metadata } from 'next';
import Link from 'next/link';
import { Headphones, Inbox, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { getAllTickets } from '@/lib/actions/admin/support/get-all-tickets';
import TicketTable from '@/components/admin/support/ticket-table';
import type {
  TicketFilters,
  TicketStatus,
  TicketPriority,
  InquiryType,
} from '@/types/support';

// ------------------------------------------------------------
// Metadata
// ------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Support Queue',
  description: 'Manage support tickets across all users.',
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

// ------------------------------------------------------------
// Cache policy
// ------------------------------------------------------------

export const dynamic = 'force-dynamic';

// ------------------------------------------------------------
// URL param parser
// ------------------------------------------------------------

interface SearchParams {
  status?: string;
  priority?: string;
  inquiry_type?: string;
  assigned_to?: string;
  search?: string;
  page?: string;
  limit?: string;
}

const VALID_STATUSES: TicketStatus[] = [
  'pending',
  'in_progress',
  'resolved',
  'closed',
];
const VALID_PRIORITIES: TicketPriority[] = ['normal', 'urgent'];
const VALID_INQUIRY_TYPES: InquiryType[] = [
  'evaluator',
  'partner',
  'academy',
  'technical',
  'payout',
  'general',
];

function parseFilters(params: SearchParams): TicketFilters {
  const filters: TicketFilters = {};

  if (params.status && VALID_STATUSES.includes(params.status as TicketStatus)) {
    filters.status = params.status as TicketStatus;
  } else {
    filters.status = 'all';
  }

  if (
    params.priority &&
    VALID_PRIORITIES.includes(params.priority as TicketPriority)
  ) {
    filters.priority = params.priority as TicketPriority;
  } else {
    filters.priority = 'all';
  }

  if (
    params.inquiry_type &&
    VALID_INQUIRY_TYPES.includes(params.inquiry_type as InquiryType)
  ) {
    filters.inquiry_type = params.inquiry_type as InquiryType;
  } else {
    filters.inquiry_type = 'all';
  }

  if (params.assigned_to) {
    filters.assigned_to = params.assigned_to;
  } else {
    filters.assigned_to = 'all';
  }

  if (params.search) {
    filters.search = params.search.slice(0, 200);
  }

  const page = parseInt(params.page ?? '1', 10);
  filters.page = Number.isFinite(page) && page > 0 ? page : 1;

  const limit = parseInt(params.limit ?? '20', 10);
  filters.limit =
    Number.isFinite(limit) && limit > 0 && limit <= 100 ? limit : 20;

  return filters;
}

// ------------------------------------------------------------
// Page
// ------------------------------------------------------------

interface PageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminSupportPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const filters = parseFilters(params);

  // Load tickets and admin list in parallel
  const [ticketsResult, adminsResult] = await Promise.all([
    getAllTickets(filters),
    loadAdmins(),
  ]);

  // --------------------------------------------------------
  // Error states
  // --------------------------------------------------------
  if (ticketsResult.error === 'Forbidden') {
    // Should never happen — (admin)/layout.tsx guards. Defense in depth.
    return (
      <div className="max-w-4xl mx-auto py-16 text-center">
        <div className="w-14 h-14 mx-auto rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-bold text-foreground mt-3">
          Access denied
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          You do not have administrator permissions.
        </p>
      </div>
    );
  }

  if (ticketsResult.error) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center rounded-xl border border-destructive/20 bg-destructive/5">
        <h1 className="text-lg font-bold text-foreground">
          Could not load support queue
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          {ticketsResult.error}
        </p>
      </div>
    );
  }

  const { tickets, total } = ticketsResult;
  const adminList = adminsResult;

  // --------------------------------------------------------
  // Render
  // --------------------------------------------------------
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Headphones className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-bold text-foreground tracking-tight">
              Support Queue
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 ml-11">
            {total === 0
              ? 'No tickets yet.'
              : `${total} ${total === 1 ? 'ticket' : 'tickets'} in the queue.`}
          </p>
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/30 border border-border/50 text-[11px] text-muted-foreground">
        <Inbox className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
        <span>
          Click any ticket to view the full conversation, reply, change status,
          priority, or assign to a team member. Internal notes are visible only
          to admins.
        </span>
      </div>

      {/* Table */}
      <TicketTable
        tickets={tickets}
        total={total}
        filters={filters}
        onFiltersChange={() => {
          // Filter changes are handled client-side in TicketTable by
          // updating the URL. This callback is a no-op here because
          // navigation re-renders the server component with new params.
          //
          // Note: TicketTable currently manages its own filter state
          // and pagination via the parent's `filters` prop. Changes
          // flow through URL navigation for shareable/bookmarkable state.
        }}
        isLoading={false}
      />
    </div>
  );
}

// ------------------------------------------------------------
// Admin list loader
// ------------------------------------------------------------
//
// Small helper to load all admin profiles for the assignee
// dropdown. Could be cached, but profiles table is small
// (1 admin currently per Step DB audit) so cost is negligible.

async function loadAdmins(): Promise<
  { id: string; full_name: string }[]
> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'admin')
      .order('full_name', { ascending: true });

    if (error) {
      console.warn('[admin/support] failed to load admins:', error.message);
      return [];
    }

    return (data ?? []).map((a) => ({
      id: a.id,
      full_name: a.full_name || 'Admin',
    }));
  } catch (err) {
    console.warn('[admin/support] admin list exception:', err);
    return [];
  }
}
