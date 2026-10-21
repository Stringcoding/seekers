// src/components/support/ticket-list.tsx
//
// Client component: render a list of the current user's support tickets.
//
// Used by: /dashboard/support
//
// Preserves:
// - Existing SupportTicketSummary data contract
// - Existing ticket routes
// - Existing status and inquiry labels
// - Client-side filtering and search
// - Parent-owned data fetching
// - Existing component props

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Clock,
  Inbox,
  MessageSquare,
  Plus,
  Search,
  X,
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
  currentFilter?: TicketStatus | 'all';
}

type FilterTab = TicketStatus | 'all';

// =============================================
// CONSTANTS
// =============================================

const FILTER_TABS: { value: FilterTab; label: string }[] = [
  { value: 'all', label: 'All tickets' },
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

// =============================================
// HELPERS
// =============================================

function relativeTime(iso: string | null): string {
  if (!iso) return '—';

  const timestamp = new Date(iso).getTime();

  if (!Number.isFinite(timestamp)) return '—';

  const diffMs = Math.max(0, Date.now() - timestamp);
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return 'Just now';

  const diffMin = Math.floor(diffSec / 60);

  if (diffMin < 60) {
    return `${diffMin}m ago`;
  }

  const diffHr = Math.floor(diffMin / 60);

  if (diffHr < 24) {
    return `${diffHr}h ago`;
  }

  const diffDay = Math.floor(diffHr / 24);

  if (diffDay < 7) {
    return `${diffDay}d ago`;
  }

  return new Date(timestamp).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year:
      new Date(timestamp).getFullYear() !== new Date().getFullYear()
        ? 'numeric'
        : undefined,
  });
}

function getInquiryLabel(inquiryType: InquiryType | string): string {
  return (
    INQUIRY_TYPE_LABELS[inquiryType as InquiryType] ?? inquiryType
  );
}

// =============================================
// STATUS BADGE
// =============================================

function StatusBadge({ status }: { status: TicketStatus }) {
  const config: Record<
    TicketStatus,
    {
      className: string;
      icon: React.ReactNode;
    }
  > = {
    pending: {
      className:
        'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400',
      icon: <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />,
    },
    in_progress: {
      className:
        'border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-400',
      icon: <CircleDot className="h-3 w-3 shrink-0" aria-hidden="true" />,
    },
    resolved: {
      className:
        'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
      icon: (
        <CheckCircle2
          className="h-3 w-3 shrink-0"
          aria-hidden="true"
        />
      ),
    },
    closed: {
      className:
        'border-border/60 bg-muted/60 text-muted-foreground',
      icon: <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />,
    },
  };

  const { className, icon } = config[status];

  return (
    <Badge
      className={cn(
        'inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold leading-none',
        className,
      )}
    >
      {icon}
      <span>{TICKET_STATUS_LABELS[status]}</span>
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
      aria-label={`Open ticket ${ticket.ticket_number}: ${ticket.subject}`}
      className={cn(
        'group block min-w-0 rounded-xl border bg-card p-3.5 transition-[border-color,background-color,box-shadow] duration-200 sm:p-4',
        'hover:border-primary/40 hover:shadow-sm',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        ticket.has_unread &&
          'border-primary/30 bg-primary/[0.025]',
        isClosed && 'opacity-85',
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {/* Unread indicator */}
        <div className="flex shrink-0 items-start pt-1.5">
          <span
            className={cn(
              'block h-2.5 w-2.5 rounded-full border',
              ticket.has_unread
                ? 'border-primary bg-primary shadow-sm shadow-primary/30'
                : 'border-border bg-muted',
            )}
            aria-label={ticket.has_unread ? 'Unread update' : 'No unread update'}
            title={ticket.has_unread ? 'Unread update' : undefined}
          />
        </div>

        {/* Ticket content */}
        <div className="min-w-0 flex-1 space-y-2">
          {/* Ticket identifier and badges */}
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="max-w-full truncate font-mono text-[10px] font-semibold tracking-wide text-muted-foreground sm:text-[11px]">
              {ticket.ticket_number}
            </span>

            <StatusBadge status={ticket.status} />

            {ticket.priority === 'urgent' && (
              <Badge className="inline-flex items-center gap-1 rounded-full border border-destructive/20 bg-destructive/10 px-2 py-1 text-[10px] font-semibold leading-none text-destructive">
                <AlertCircle
                  className="h-3 w-3 shrink-0"
                  aria-hidden="true"
                />
                Urgent
              </Badge>
            )}
          </div>

          {/* Subject */}
          <h3 className="break-words text-sm font-semibold leading-5 text-foreground transition-colors group-hover:text-primary [overflow-wrap:anywhere] sm:text-[15px]">
            {ticket.subject}
          </h3>

          {/* Latest message preview */}
          {ticket.last_message_preview && (
            <p className="line-clamp-2 break-words text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere] sm:text-[13px]">
              {ticket.last_message_preview}
            </p>
          )}

          {/* Metadata */}
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 pt-1 text-[10px] text-muted-foreground sm:text-[11px]">
            <span className="inline-flex shrink-0 items-center gap-1.5">
              <MessageSquare
                className="h-3 w-3 shrink-0"
                aria-hidden="true"
              />
              <span>
                {ticket.message_count}{' '}
                {ticket.message_count === 1 ? 'message' : 'messages'}
              </span>
            </span>

            <span
              className="hidden text-border sm:inline"
              aria-hidden="true"
            >
              •
            </span>

            <span className="inline-flex shrink-0 items-center gap-1.5">
              <Clock
                className="h-3 w-3 shrink-0"
                aria-hidden="true"
              />
              <span>
                {relativeTime(
                  ticket.last_message_at ?? ticket.created_at,
                )}
              </span>
            </span>

            {ticket.status !== 'closed' && (
              <>
                <span
                  className="hidden text-border sm:inline"
                  aria-hidden="true"
                >
                  •
                </span>

                <span className="max-w-full truncate">
                  {getInquiryLabel(ticket.inquiry_type)}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Navigation indicator */}
        <div className="flex shrink-0 items-center self-center">
          <ChevronRight
            className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}

// =============================================
// SKELETON
// =============================================

function TicketCardSkeleton() {
  return (
    <div
      className="rounded-xl border bg-card p-3.5 sm:p-4"
      aria-hidden="true"
    >
      <div className="flex items-start gap-3">
        <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-muted" />

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="h-4 w-20 rounded-full bg-muted" />
            <div className="h-4 w-16 rounded-full bg-muted" />
            <div className="h-4 w-12 rounded-full bg-muted" />
          </div>

          <div className="h-4 w-4/5 max-w-72 rounded bg-muted" />
          <div className="h-3 w-full rounded bg-muted" />
          <div className="h-3 w-2/3 rounded bg-muted" />

          <div className="flex flex-wrap gap-3 pt-1">
            <div className="h-3 w-20 rounded bg-muted" />
            <div className="h-3 w-16 rounded bg-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EMPTY STATE
// =============================================

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed bg-card px-5 py-10 text-center sm:px-8 sm:py-14">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/10 bg-primary/10 text-primary">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-foreground">
        No support tickets yet
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Have a question or need help? Create a support ticket and keep all
        your conversations in one place.
      </p>

      <Button
        asChild
        className="mt-5 min-h-10 w-full gap-2 sm:w-auto"
      >
        <Link href="/dashboard/support/new">
          <Plus className="h-4 w-4" aria-hidden="true" />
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
  const [activeFilter, setActiveFilter] =
    useState<FilterTab>(currentFilter);
  const [search, setSearch] = useState('');

  // Filter and search the tickets supplied by the parent.
  const filtered = useMemo(() => {
    let result = tickets;

    if (activeFilter !== 'all') {
      result = result.filter(
        (ticket) => ticket.status === activeFilter,
      );
    }

    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((ticket) => {
        const subject = ticket.subject.toLowerCase();
        const ticketNumber = ticket.ticket_number.toLowerCase();
        const preview =
          ticket.last_message_preview?.toLowerCase() ?? '';

        return (
          subject.includes(query) ||
          ticketNumber.includes(query) ||
          preview.includes(query)
        );
      });
    }

    return result;
  }, [tickets, activeFilter, search]);

  // Counts describe the tickets currently supplied by the parent.
  const counts = useMemo(() => {
    const result: Record<FilterTab, number> = {
      all: tickets.length,
      pending: 0,
      in_progress: 0,
      resolved: 0,
      closed: 0,
    };

    for (const ticket of tickets) {
      result[ticket.status] += 1;
    }

    return result;
  }, [tickets]);

  // ==========================================
  // LOADING
  // ==========================================

  if (isLoading) {
    return (
      <div className="min-w-0 space-y-4" aria-label="Loading support tickets">
        <div className="flex gap-2 overflow-hidden pb-1">
          {FILTER_TABS.map((tab) => (
            <div
              key={tab.value}
              className="h-9 w-20 shrink-0 animate-pulse rounded-lg bg-muted"
            />
          ))}
        </div>

        <div className="space-y-3">
          <TicketCardSkeleton />
          <TicketCardSkeleton />
          <TicketCardSkeleton />
        </div>
      </div>
    );
  }

  // ==========================================
  // NO TICKETS
  // ==========================================

  if (tickets.length === 0) {
    return <EmptyState />;
  }

  // ==========================================
  // LIST
  // ==========================================

  return (
    <section
      className="min-w-0 space-y-4 sm:space-y-5"
      aria-label="Your support tickets"
    >
      {/* Toolbar */}
      <div className="min-w-0 space-y-3">
        {/* Filter tabs */}
        <div
          className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]"
          aria-label="Filter support tickets by status"
        >
          <div className="flex w-max min-w-full items-center gap-1.5">
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.value;
              const count = counts[tab.value];

              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveFilter(tab.value)}
                  aria-pressed={isActive}
                  className={cn(
                    'inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <span>{tab.label}</span>

                  {count > 0 && (
                    <span
                      className={cn(
                        'inline-flex min-w-5 items-center justify-center rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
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
        </div>

        {/* Search and result count */}
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            {filtered.length === 1
              ? '1 ticket'
              : `${filtered.length} tickets`}
            {search.trim() || activeFilter !== 'all'
              ? ' found'
              : ' in this list'}
          </p>

          <div className="relative w-full min-w-0 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />

            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tickets..."
              aria-label="Search support tickets"
              className="h-10 min-w-0 pr-10 pl-9 text-sm"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear ticket search"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Ticket results */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/10 px-4 py-10 text-center">
          <Search
            className="mx-auto h-6 w-6 text-muted-foreground"
            aria-hidden="true"
          />

          <h3 className="mt-3 text-sm font-semibold text-foreground">
            No matching tickets
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Try another search term or choose a different status filter.
          </p>

          {(search || activeFilter !== 'all') && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4 gap-2"
              onClick={() => {
                setSearch('');
                setActiveFilter('all');
              }}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="min-w-0 space-y-2.5" aria-live="polite">
          {filtered.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      )}

      {/* Pagination context */}
      {total > tickets.length && (
        <p className="pt-1 text-center text-xs leading-relaxed text-muted-foreground">
          Showing {filtered.length} matching tickets from {total} total
          tickets.
        </p>
      )}

      {/* Create ticket */}
      <div className="border-t border-border/60 pt-4">
        <Button
          asChild
          className="min-h-11 w-full gap-2 font-semibold sm:w-auto"
        >
          <Link href="/dashboard/support/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create New Ticket
            <ArrowUpRight
              className="ml-auto h-4 w-4 sm:ml-1"
              aria-hidden="true"
            />
          </Link>
        </Button>
      </div>
    </section>
  );
}
