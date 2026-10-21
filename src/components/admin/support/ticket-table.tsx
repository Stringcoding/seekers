// src/components/admin/support/ticket-table.tsx
//
// Client component: admin ticket queue table.
//
// Used by: /control-center/support (File #29)
//
// Filter changes navigate to the URL (via useRouter) — the parent
// server component reads search params and re-renders with new data.
// This makes filters bookmarkable, shareable, and back-button safe.
//
// Sorting and search-as-you-type are also URL-driven:
//   - Sort: URL param `sort=field&order=asc|desc` (currently unused —
//     page always sorts by last_message_at DESC; client-side sort
//     operates on the current page's 20 rows)
//   - Search: debounced 300ms before navigating to URL
//
// All other features unchanged from v1 (badges, relative time,
// responsive table/card view, pagination).

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Clock,
  AlertCircle,
  User as UserIcon,
  Filter,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils/cn';
import {
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
  INQUIRY_TYPE_LABELS,
  INQUIRY_TYPES,
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  type SupportTicketSummary,
  type TicketFilters,
  type TicketStatus,
  type TicketPriority,
  type InquiryType,
} from '@/types/support';

// =============================================
// TYPES
// =============================================

interface TicketTableProps {
  tickets: SupportTicketSummary[];
  total: number;
  /** Current filters (parsed from URL by the parent) */
  filters: TicketFilters;
  isLoading?: boolean;
}

type SortKey =
  | 'ticket_number'
  | 'subject'
  | 'status'
  | 'priority'
  | 'last_message_at';
type SortDirection = 'asc' | 'desc';

// =============================================
// HELPERS
// =============================================

function relativeTime(iso: string | null): string {
  if (!iso) return '—';
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return new Date(iso).toLocaleDateString();
}

function StatusBadge({ status }: { status: TicketStatus }) {
  const variants: Record<TicketStatus, string> = {
    pending:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    in_progress:
      'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    resolved:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    closed: 'bg-muted/10 text-muted-foreground border-border/40',
  };
  return (
    <Badge
      className={cn(
        'text-[10px] font-semibold px-2 py-0.5 border',
        variants[status],
      )}
    >
      {TICKET_STATUS_LABELS[status]}
    </Badge>
  );
}

function PriorityBadge({ priority }: { priority: TicketPriority }) {
  if (priority === 'urgent') {
    return (
      <Badge className="text-[10px] px-1.5 py-0.5 bg-destructive/10 text-destructive border-destructive/20 font-semibold">
        <AlertCircle className="h-2.5 w-2.5 mr-0.5" />
        {TICKET_PRIORITY_LABELS.urgent}
      </Badge>
    );
  }
  return (
    <Badge className="text-[10px] px-1.5 py-0.5 bg-muted/20 text-muted-foreground border-border/30 font-medium">
      {TICKET_PRIORITY_LABELS.normal}
    </Badge>
  );
}

// =============================================
// SORT HEADER
// =============================================

interface SortHeaderProps {
  label: string;
  sortKey: SortKey;
  currentSort: SortKey;
  direction: SortDirection;
  onSort: (key: SortKey) => void;
  className?: string;
}

function SortHeader({
  label,
  sortKey,
  currentSort,
  direction,
  onSort,
  className,
}: SortHeaderProps) {
  const isActive = currentSort === sortKey;
  return (
    <button
      onClick={() => onSort(sortKey)}
      className={cn(
        'flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors',
        className,
      )}
    >
      {label}
      {isActive ? (
        direction === 'asc' ? (
          <ArrowUp className="h-3 w-3 text-primary" />
        ) : (
          <ArrowDown className="h-3 w-3 text-primary" />
        )
      ) : (
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      )}
    </button>
  );
}

// =============================================
// MAIN
// =============================================

export default function TicketTable({
  tickets,
  total,
  filters,
  isLoading = false,
}: TicketTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Local sort state (per-page, does not touch URL)
  const [localSort, setLocalSort] = useState<{
    key: SortKey;
    direction: SortDirection;
  }>({
    key: (filters.sort as SortKey) ?? 'last_message_at',
    direction: filters.order ?? 'desc',
  });

  // Search input is local; only navigates to URL after debounce
  const [searchInput, setSearchInput] = useState(filters.search ?? '');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync local search when URL filters change externally
  // (e.g. user clicks Clear button, or back button)
  useEffect(() => {
    setSearchInput(filters.search ?? '');
  }, [filters.search]);

  const page = filters.page ?? 1;
  const limit = filters.limit ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  // --------------------------------------------------------
  // URL navigation helper
  // --------------------------------------------------------
  //
  // Builds a new URL from current filters + overrides and pushes
  // it. Empty/default values are omitted to keep URLs clean.
  // Page always resets to 1 on filter change (unless page itself
  // is being changed).
  const navigateWithFilters = (overrides: Partial<TicketFilters>) => {
    const merged: TicketFilters = { ...filters, ...overrides };

    // Reset to page 1 on filter changes (not on pagination)
    if (!('page' in overrides)) {
      merged.page = 1;
    }

    const params = new URLSearchParams();

    if (merged.search) params.set('search', merged.search);
    if (merged.status && merged.status !== 'all')
      params.set('status', merged.status);
    if (merged.priority && merged.priority !== 'all')
      params.set('priority', merged.priority);
    if (merged.inquiry_type && merged.inquiry_type !== 'all')
      params.set('inquiry_type', merged.inquiry_type);
    if (merged.assigned_to && merged.assigned_to !== 'all')
      params.set('assigned_to', merged.assigned_to);
    if (merged.page && merged.page > 1)
      params.set('page', String(merged.page));
    if (merged.limit && merged.limit !== 20)
      params.set('limit', String(merged.limit));

    const queryString = params.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  };

  // --------------------------------------------------------
  // Debounced search handler
  // --------------------------------------------------------
  const handleSearchChange = (value: string) => {
    setSearchInput(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      // Only navigate if the value actually changed vs current URL
      if ((filters.search ?? '') !== value) {
        navigateWithFilters({ search: value });
      }
    }, 300);
  };

  // Cancel pending debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // --------------------------------------------------------
  // Filter change handlers (immediate URL navigation)
  // --------------------------------------------------------
  const handleFilterChange = (
    key: 'status' | 'priority' | 'inquiry_type' | 'assigned_to',
    value: string,
  ) => {
    navigateWithFilters({ [key]: value as any });
  };

  const handlePageChange = (newPage: number) => {
    navigateWithFilters({ page: newPage });
  };

  const clearFilters = () => {
    setSearchInput('');
    router.push(pathname);
  };

  const hasActiveFilters =
    (filters.search && filters.search.length > 0) ||
    (filters.status && filters.status !== 'all') ||
    (filters.priority && filters.priority !== 'all') ||
    (filters.inquiry_type && filters.inquiry_type !== 'all') ||
    (filters.assigned_to && filters.assigned_to !== 'all');

  // --------------------------------------------------------
  // Client-side sort (per-page only)
  // --------------------------------------------------------
  const sortedTickets = useMemo(() => {
    const arr = [...tickets];
    const { key, direction } = localSort;
    const dir = direction === 'asc' ? 1 : -1;

    arr.sort((a, b) => {
      switch (key) {
        case 'ticket_number':
          return a.ticket_number.localeCompare(b.ticket_number) * dir;
        case 'subject':
          return a.subject.localeCompare(b.subject) * dir;
        case 'status':
          return a.status.localeCompare(b.status) * dir;
        case 'priority':
          return (a.priority === 'urgent' ? -1 : 1) * dir;
        case 'last_message_at':
        default: {
          const aT = new Date(
            a.last_message_at ?? a.created_at,
          ).getTime();
          const bT = new Date(
            b.last_message_at ?? b.created_at,
          ).getTime();
          return (aT - bT) * dir;
        }
      }
    });

    return arr;
  }, [tickets, localSort]);

  const handleSort = (key: SortKey) => {
    setLocalSort((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return { key, direction: key === 'last_message_at' ? 'desc' : 'asc' };
    });
  };

  // --------------------------------------------------------
  // Render
  // --------------------------------------------------------
  return (
    <div className="space-y-3">
      {/* Filter bar */}
      <div className="flex flex-col lg:flex-row gap-2">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by ticket #, subject, name, email…"
            className="pl-9 text-xs h-9"
          />
        </div>

        {/* Status */}
        <Select
          value={filters.status ?? 'all'}
          onValueChange={(v) => handleFilterChange('status', v)}
        >
          <SelectTrigger className="text-xs h-9 w-full lg:w-[140px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">
              All statuses
            </SelectItem>
            {TICKET_STATUSES.map((s) => (
              <SelectItem key={s} value={s} className="text-xs">
                {TICKET_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Priority */}
        <Select
          value={filters.priority ?? 'all'}
          onValueChange={(v) => handleFilterChange('priority', v)}
        >
          <SelectTrigger className="text-xs h-9 w-full lg:w-[120px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">
              All priorities
            </SelectItem>
            {TICKET_PRIORITIES.map((p) => (
              <SelectItem key={p} value={p} className="text-xs">
                {TICKET_PRIORITY_LABELS[p]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Inquiry type */}
        <Select
          value={filters.inquiry_type ?? 'all'}
          onValueChange={(v) => handleFilterChange('inquiry_type', v)}
        >
          <SelectTrigger className="text-xs h-9 w-full lg:w-[140px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">
              All categories
            </SelectItem>
            {INQUIRY_TYPES.map((t) => (
              <SelectItem key={t} value={t} className="text-xs">
                {INQUIRY_TYPE_LABELS[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Clear filters */}
        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-xs h-9 gap-1 text-muted-foreground hover:text-foreground shrink-0"
          >
            <X className="h-3 w-3" />
            Clear
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-background overflow-hidden">
        {/* Table header (desktop) */}
        <div className="hidden md:grid grid-cols-[140px_1fr_100px_80px_120px_100px] gap-3 px-4 py-2.5 bg-muted/30 border-b text-[10px] items-center">
          <SortHeader
            label="Ticket"
            sortKey="ticket_number"
            currentSort={localSort.key}
            direction={localSort.direction}
            onSort={handleSort}
          />
          <SortHeader
            label="Subject"
            sortKey="subject"
            currentSort={localSort.key}
            direction={localSort.direction}
            onSort={handleSort}
          />
          <SortHeader
            label="Status"
            sortKey="status"
            currentSort={localSort.key}
            direction={localSort.direction}
            onSort={handleSort}
          />
          <SortHeader
            label="Priority"
            sortKey="priority"
            currentSort={localSort.key}
            direction={localSort.direction}
            onSort={handleSort}
          />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Assignee
          </span>
          <SortHeader
            label="Updated"
            sortKey="last_message_at"
            currentSort={localSort.key}
            direction={localSort.direction}
            onSort={handleSort}
            className="justify-end"
          />
        </div>

        {/* Rows */}
        {isLoading ? (
          <div className="p-8 text-center text-xs text-muted-foreground">
            Loading tickets…
          </div>
        ) : sortedTickets.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center">
              <Filter className="h-5 w-5 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-sm text-foreground">
              No tickets match your filters
            </h3>
            <p className="text-xs text-muted-foreground">
              Try adjusting the search or clearing the filters.
            </p>
            {hasActiveFilters && (
              <Button
                onClick={clearFilters}
                variant="outline"
                size="sm"
                className="mt-2 text-xs h-8"
              >
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y">
            {sortedTickets.map((ticket) => (
              <Link
                key={ticket.id}
                href={`/control-center/support/${ticket.id}`}
                className={cn(
                  'block px-4 py-3 hover:bg-muted/40 transition-colors group',
                  ticket.has_unread && 'bg-primary/[0.02]',
                )}
              >
                {/* Desktop row */}
                <div className="hidden md:grid grid-cols-[140px_1fr_100px_80px_120px_100px] gap-3 items-center">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {ticket.has_unread && (
                      <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-sm shadow-primary/50 shrink-0" />
                    )}
                    <span className="text-[11px] font-mono font-semibold text-muted-foreground truncate">
                      {ticket.ticket_number}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                      {ticket.subject}
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate mt-0.5">
                      {ticket.name || ticket.email} ·{' '}
                      {INQUIRY_TYPE_LABELS[
                        ticket.inquiry_type as InquiryType
                      ] ?? ticket.inquiry_type}
                    </div>
                  </div>

                  <StatusBadge status={ticket.status} />
                  <PriorityBadge priority={ticket.priority} />

                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground min-w-0">
                    <UserIcon className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      {ticket.assignee_name ?? (
                        <span className="italic opacity-70">Unassigned</span>
                      )}
                    </span>
                  </div>

                  <div className="text-[10px] text-muted-foreground text-right flex items-center justify-end gap-1">
                    <Clock className="h-3 w-3" />
                    {relativeTime(ticket.last_message_at ?? ticket.created_at)}
                  </div>
                </div>

                {/* Mobile row */}
                <div className="md:hidden space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    {ticket.has_unread && (
                      <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    )}
                    <span className="text-[10px] font-mono font-semibold text-muted-foreground">
                      {ticket.ticket_number}
                    </span>
                    <StatusBadge status={ticket.status} />
                    {ticket.priority === 'urgent' && (
                      <PriorityBadge priority={ticket.priority} />
                    )}
                  </div>
                  <div className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                    {ticket.subject}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span className="truncate">
                      {ticket.name || ticket.email}
                    </span>
                    <span className="text-border">•</span>
                    <span className="flex items-center gap-0.5 shrink-0">
                      <MessageSquare className="h-2.5 w-2.5" />
                      {ticket.message_count}
                    </span>
                    <span className="text-border">•</span>
                    <span className="shrink-0">
                      {relativeTime(
                        ticket.last_message_at ?? ticket.created_at,
                      )}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[11px] text-muted-foreground">
            Showing {(page - 1) * limit + 1}–
            {Math.min(page * limit, total)} of {total}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1 || isLoading}
              className="h-8 text-xs gap-1"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </Button>
            <span className="text-[11px] text-muted-foreground px-2">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages || isLoading}
              className="h-8 text-xs gap-1"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
