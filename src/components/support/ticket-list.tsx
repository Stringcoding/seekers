// src/components/support/ticket-list.tsx
//
// Client component: render a list of the current user's support tickets.
//
// Used by: /dashboard/support (File #23)
//
// Data shape: SupportTicketSummary[] from get-my-tickets.ts (File #7).
//
// Reuses:
//   - shadcn/ui components (Badge, Card, Button, Skeleton)
//   - Lucide icons
//   - Brand colors matching /contact and existing dashboard pages
//
// No data fetching here — the parent page loads data via server
// action and passes as props. This component is presentational +
// interaction only (filter, sort, paginate via callbacks).
//
// No Realtime on the list view — the thread view (File #21) has
// Realtime for live messages. List refreshes on navigation via
// revalidatePath from actions.

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  ChevronRight,
  Clock,
  Inbox,
  Plus,
  Search,
  AlertCircle,
  CheckCircle2,
  CircleDot,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import {
  TICKET_STATUS_LABELS,
  INQUIRY_TYPE_LABELS,
  type SupportTicketSummary,
  type TicketStatus,
  type InquiryType,
} from '@/types/support';

// =============================================
// TYPES
// =============================================

interface TicketListProps {
  tickets: SupportTicketSummary[];
  total: number;
  isLoading?: boolean;
  /** Filter by status. If undefined, shows all. */
  currentFilter?: TicketStatus | 'all';
}

type FilterTab = TicketStatus | 'all';

// =============================================
// CONSTANTS
// =============================================

const FILTER_TABS: { value: FilterTab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

// =============================================
// HELPERS
// =============================================

function relativeTime(iso: string | null): string {
  if (!iso) return '—';
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(iso).toLocaleDateString();
}

// =============================================
// STATUS BADGE
// =============================================

function StatusBadge({ status }: { status: TicketStatus }) {
  const config: Record<
    TicketStatus,
    { className: string; icon: React.ReactNode }
  > = {
    pending: {
      className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      icon: <Clock className="h-3 w-3" />,
    },
    in_progress: {
      className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      icon: <CircleDot className="h-3 w-3" />,
    },
    resolved: {
      className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      icon: <CheckCircle2 className="h-3 w-3" />,
    },
    closed: {
      className: 'bg-muted/10 text-muted-foreground border-border/40',
      icon: <XCircle className="h-3 w-3" />,
    },
  };

  const { className, icon } = config[status];

  return (
    <Badge
      className={cn(
        'text-[10px] font-semibold px-2 py-0.5 border flex items-center gap-1',
        className,
      )}
    >
      {icon}
      {TICKET_STATUS_LABELS[status]}
    </Badge>
  );
}

// =============================================
// TICKET CARD
// =============================================

function TicketCard({ ticket }: { ticket: SupportTicketSummary }) {
  const isClosed = ticket.status === 'closed';

  return (
    <Link
      href={`/dashboard/support/${ticket.id}`}
      className={cn(
        'block p-4 rounded-xl border bg-background hover:border-primary/40 hover:shadow-sm transition-all group',
        ticket.has_unread && 'border-primary/30 bg-primary/[0.02]',
        isClosed && 'opacity-75',
      )}
    >
      <div className="flex items-start gap-3">
        {/* Unread indicator */}
        <div className="shrink-0 pt-1">
          {ticket.has_unread ? (
            <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-sm shadow-primary/50 animate-pulse" />
          ) : (
            <div className="w-2.5 h-2.5 rounded-full bg-muted/40 border border-border/40" />
          )}
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-1.5">
          {/* Ticket number + status */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-mono font-semibold text-muted-foreground">
              {ticket.ticket_number}
            </span>
            <StatusBadge status={ticket.status} />
            {ticket.priority === 'urgent' && (
              <Badge className="text-[10px] px-1.5 py-0.5 bg-destructive/10 text-destructive border-destructive/20 font-semibold">
                <AlertCircle className="h-2.5 w-2.5 mr-0.5" />
                Urgent
              </Badge>
            )}
          </div>

          {/* Subject */}
          <h3 className="font-semibold text-sm text-foreground truncate group-hover:text-primary transition-colors">
            {ticket.subject}
          </h3>

          {/* Preview */}
          {ticket.last_message_preview && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {ticket.last_message_preview}
            </p>
          )}

          {/* Footer */}
          <div className="flex items-center gap-3 pt-1 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {ticket.message_count}{' '}
              {ticket.message_count === 1 ? 'message' : 'messages'}
            </span>
            <span className="text-border">•</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {relativeTime(ticket.last_message_at ?? ticket.created_at)}
            </span>
            {ticket.status !== 'closed' && (
              <>
                <span className="text-border">•</span>
                <span className="truncate">
                  {INQUIRY_TYPE_LABELS[ticket.inquiry_type as InquiryType] ??
                    ticket.inquiry_type}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Arrow */}
        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
      </div>
    </Link>
  );
}

// =============================================
// SKELETON
// =============================================

function TicketCardSkeleton() {
  return (
    <div className="p-4 rounded-xl border bg-background animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-2.5 h-2.5 rounded-full bg-muted mt-1.5" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-3/4" />
          <div className="h-3 bg-muted rounded w-full" />
          <div className="h-3 bg-muted rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}

// =============================================
// EMPTY STATE
// =============================================

function EmptyState({ onCreate }: { onCreate?: () => void }) {
  return (
    <div className="text-center py-12 px-4 rounded-xl border border-dashed bg-muted/10">
      <div className="w-14 h-14 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="font-semibold text-sm text-foreground mt-3">
        No support tickets yet
      </h3>
      <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
        When you have an issue or question, create a ticket and our support team
        will get back to you within 24 hours.
      </p>
      <Button
        asChild
        className="mt-4 gap-2 text-xs h-9 px-4"
        onClick={onCreate}
      >
        <Link href="/dashboard/support/new">
          <Plus className="h-3.5 w-3.5" />
          Create your first ticket
        </Link>
      </Button>
    </div>
  );
}

// =============================================
// MAIN
// =============================================

export default function TicketList({
  tickets,
  total,
  isLoading = false,
  currentFilter = 'all',
}: TicketListProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>(currentFilter);
  const [search, setSearch] = useState('');

  // Client-side filter + search (for the currently loaded page)
  const filtered = useMemo(() => {
    let result = tickets;

    if (activeFilter !== 'all') {
      result = result.filter((t) => t.status === activeFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.subject.toLowerCase().includes(q) ||
          t.ticket_number.toLowerCase().includes(q) ||
          t.last_message_preview?.toLowerCase().includes(q),
      );
    }

    return result;
  }, [tickets, activeFilter, search]);

  // Counts per status for the filter tabs (based on unfiltered list)
  const counts = useMemo(() => {
    const c: Record<FilterTab, number> = {
      all: tickets.length,
      pending: 0,
      in_progress: 0,
      resolved: 0,
      closed: 0,
    };
    for (const t of tickets) {
      c[t.status] = (c[t.status] ?? 0) + 1;
    }
    return c;
  }, [tickets]);

  // ==========================================
  // LOADING
  // ==========================================

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-8 w-20 rounded-lg bg-muted animate-pulse"
            />
          ))}
        </div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <TicketCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  // ==========================================
  // NO TICKETS AT ALL
  // ==========================================

  if (tickets.length === 0) {
    return <EmptyState />;
  }

  // ==========================================
  // LIST
  // ==========================================

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        {/* Filter tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 -mb-1">
          {FILTER_TABS.map((tab) => {
            const count = counts[tab.value] ?? 0;
            const isActive = activeFilter === tab.value;

            return (
              <button
                key={tab.value}
                onClick={() => setActiveFilter(tab.value)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all shrink-0',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
                )}
              >
                {tab.label}
                {count > 0 && (
                  <span
                    className={cn(
                      'text-[10px] font-bold px-1.5 py-0.5 rounded-md',
                      isActive
                        ? 'bg-primary-foreground/20 text-primary-foreground'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative sm:w-64 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets..."
            className="pl-9 text-xs h-8"
          />
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="text-center py-8 text-xs text-muted-foreground">
          No tickets match your filter.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      )}

      {/* Footer: totals */}
      {total > tickets.length && (
        <div className="text-center text-[11px] text-muted-foreground pt-2">
          Showing {filtered.length} of {total} tickets
        </div>
      )}

      {/* Create button (floating on mobile, inline on desktop) */}
      <div className="pt-2">
        <Button asChild className="w-full gap-2 text-xs font-semibold h-10">
          <Link href="/dashboard/support/new">
            <Plus className="h-3.5 w-3.5" />
            Create New Ticket
          </Link>
        </Button>
      </div>
    </div>
  );
}
