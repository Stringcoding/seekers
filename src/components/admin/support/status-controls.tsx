// src/components/admin/support/status-controls.tsx
//
// Client component: admin metadata controls for a single ticket.
//
// Used by: src/components/admin/support/ticket-detail.tsx (File #27)
//
// Features:
//   - Status dropdown (calls updateTicketStatus from File #15)
//   - Priority dropdown (calls updateTicketPriority from File #16)
//   - Assignee dropdown (calls assignTicket from File #17)
//   - "Assign to me" shortcut
//   - Per-control loading states (only the changed control shows a spinner)
//   - Optimistic UI: parent updates state via onTicketUpdate / onAssigneeUpdate
//   - Inline error display if a change fails (parent re-syncs via Realtime)
//
// No confirmation dialogs — every action is reversible (status can be
// reopened, priority changed back, assignment unassigned). Speed matters
// for admin triage.
//
// All server actions re-verify admin role server-side; this component
// assumes the caller is an admin (rendered only in admin layout).

'use client';

import { useState } from 'react';
import {
  Clock,
  CircleDot,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  User as UserIcon,
  UserCheck,
  Tag,
  Flag,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import { updateTicketStatus } from '@/lib/actions/admin/support/update-ticket-status';
import { updateTicketPriority } from '@/lib/actions/admin/support/update-ticket-priority';
import { assignTicket } from '@/lib/actions/admin/support/assign-ticket';
import {
  TICKET_STATUS_LABELS,
  TICKET_STATUSES,
  TICKET_PRIORITY_LABELS,
  TICKET_PRIORITIES,
  type SupportTicket,
  type TicketStatus,
  type TicketPriority,
} from '@/types/support';

// =============================================
// TYPES
// =============================================

interface StatusControlsProps {
  ticket: SupportTicket;
  assigneeName: string | null;
  adminList: { id: string; full_name: string }[];
  currentAdminId: string;
  onTicketUpdate: (updates: Partial<SupportTicket>) => void;
  onAssigneeUpdate: (
    assigneeId: string | null,
    assigneeName: string | null,
  ) => void;
}

type LoadingKey = 'status' | 'priority' | 'assignee' | 'assign-self' | null;

// =============================================
// STATUS ICON MAP
// =============================================

const STATUS_ICONS: Record<TicketStatus, React.ReactNode> = {
  pending: <Clock className="h-3.5 w-3.5" />,
  in_progress: <CircleDot className="h-3.5 w-3.5" />,
  resolved: <CheckCircle2 className="h-3.5 w-3.5" />,
  closed: <XCircle className="h-3.5 w-3.5" />,
};

const STATUS_COLORS: Record<TicketStatus, string> = {
  pending:
    'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  in_progress:
    'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  resolved:
    'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  closed: 'bg-muted/10 text-muted-foreground border-border/40',
};

// =============================================
// COMPONENT
// =============================================

export default function StatusControls({
  ticket,
  assigneeName,
  adminList,
  currentAdminId,
  onTicketUpdate,
  onAssigneeUpdate,
}: StatusControlsProps) {
  const { addError, addSuccess } = useToast();
  const [loading, setLoading] = useState<LoadingKey>(null);

  const isAssignableToSelf = ticket.assigned_to !== currentAdminId;

  // ==========================================
  // STATUS CHANGE
  // ==========================================

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (newStatus === ticket.status) return;
    if (loading) return;

    const previousStatus = ticket.status;
    setLoading('status');

    // Optimistic update
    onTicketUpdate({ status: newStatus });

    try {
      const result = await updateTicketStatus({
        ticket_id: ticket.id,
        status: newStatus,
      });

      if (!result.success) {
        // Rollback
        onTicketUpdate({ status: previousStatus });
        addError(result.error);
        return;
      }

      addSuccess(`Status changed to ${TICKET_STATUS_LABELS[newStatus]}`);
    } catch (err) {
      onTicketUpdate({ status: previousStatus });
      addError(
        err instanceof Error ? err.message : 'Failed to update status',
      );
    } finally {
      setLoading(null);
    }
  };

  // ==========================================
  // PRIORITY CHANGE
  // ==========================================

  const handlePriorityChange = async (newPriority: TicketPriority) => {
    if (newPriority === ticket.priority) return;
    if (loading) return;

    const previousPriority = ticket.priority;
    setLoading('priority');

    onTicketUpdate({ priority: newPriority });

    try {
      const result = await updateTicketPriority({
        ticket_id: ticket.id,
        priority: newPriority,
      });

      if (!result.success) {
        onTicketUpdate({ priority: previousPriority });
        addError(result.error);
        return;
      }

      addSuccess(
        `Priority set to ${TICKET_PRIORITY_LABELS[newPriority]}`,
      );
    } catch (err) {
      onTicketUpdate({ priority: previousPriority });
      addError(
        err instanceof Error ? err.message : 'Failed to update priority',
      );
    } finally {
      setLoading(null);
    }
  };

  // ==========================================
  // ASSIGNEE CHANGE
  // ==========================================

  const handleAssigneeChange = async (newAssigneeId: string | null) => {
    if (newAssigneeId === ticket.assigned_to) return;
    if (loading) return;

    const previousAssigneeId = ticket.assigned_to;
    const previousAssigneeName = assigneeName;

    // Determine new assignee name from list (or null for unassign)
    const newAssigneeName = newAssigneeId
      ? adminList.find((a) => a.id === newAssigneeId)?.full_name ?? 'Admin'
      : null;

    setLoading('assignee');

    // Optimistic update
    onAssigneeUpdate(newAssigneeId, newAssigneeName);

    try {
      const result = await assignTicket({
        ticket_id: ticket.id,
        assigned_to: newAssigneeId,
      });

      if (!result.success) {
        onAssigneeUpdate(previousAssigneeId, previousAssigneeName);
        addError(result.error);
        return;
      }

      addSuccess(
        newAssigneeId
          ? `Assigned to ${result.assignee_name ?? 'admin'}`
          : 'Unassigned',
      );
    } catch (err) {
      onAssigneeUpdate(previousAssigneeId, previousAssigneeName);
      addError(
        err instanceof Error ? err.message : 'Failed to assign ticket',
      );
    } finally {
      setLoading(null);
    }
  };

  // ==========================================
  // ASSIGN TO ME
  // ==========================================

  const handleAssignToMe = async () => {
    if (!isAssignableToSelf) return;
    if (loading) return;

    const previousAssigneeId = ticket.assigned_to;
    const previousAssigneeName = assigneeName;

    const myName =
      adminList.find((a) => a.id === currentAdminId)?.full_name ?? 'You';

    setLoading('assign-self');

    onAssigneeUpdate(currentAdminId, myName);

    try {
      const result = await assignTicket({
        ticket_id: ticket.id,
        assigned_to: currentAdminId,
      });

      if (!result.success) {
        onAssigneeUpdate(previousAssigneeId, previousAssigneeName);
        addError(result.error);
        return;
      }

      addSuccess('Assigned to you');
    } catch (err) {
      onAssigneeUpdate(previousAssigneeId, previousAssigneeName);
      addError(
        err instanceof Error ? err.message : 'Failed to assign ticket',
      );
    } finally {
      setLoading(null);
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  const statusIcon = STATUS_ICONS[ticket.status];
  const statusColor = STATUS_COLORS[ticket.status];

  return (
    <div className="p-4 rounded-xl border bg-background space-y-4">
      <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Ticket Management
      </h3>

      {/* Status */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-medium text-muted-foreground flex items-center gap-1">
          <Flag className="h-3 w-3" />
          Status
        </label>
        <div className="relative">
          <Select
            value={ticket.status}
            onValueChange={(v) => handleStatusChange(v as TicketStatus)}
            disabled={loading !== null}
          >
            <SelectTrigger className="text-xs h-9">
              <SelectValue>
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold',
                      statusColor,
                    )}
                  >
                    {statusIcon}
                    {TICKET_STATUS_LABELS[ticket.status]}
                  </span>
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {TICKET_STATUSES.map((s) => (
                <SelectItem key={s} value={s} className="text-xs">
                  <span className="flex items-center gap-2">
                    {STATUS_ICONS[s]}
                    {TICKET_STATUS_LABELS[s]}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {loading === 'status' && (
            <div className="absolute right-9 top-1/2 -translate-y-1/2 pointer-events-none">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
            </div>
          )}
        </div>
      </div>

      {/* Priority */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-medium text-muted-foreground flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          Priority
        </label>
        <div className="relative">
          <Select
            value={ticket.priority}
            onValueChange={(v) => handlePriorityChange(v as TicketPriority)}
            disabled={loading !== null}
          >
            <SelectTrigger className="text-xs h-9">
              <SelectValue>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold',
                    ticket.priority === 'urgent'
                      ? 'bg-destructive/10 text-destructive border-destructive/20'
                      : 'bg-muted/20 text-muted-foreground border-border/30',
                  )}
                >
                  {TICKET_PRIORITY_LABELS[ticket.priority]}
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {TICKET_PRIORITIES.map((p) => (
                <SelectItem key={p} value={p} className="text-xs">
                  {TICKET_PRIORITY_LABELS[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {loading === 'priority' && (
            <div className="absolute right-9 top-1/2 -translate-y-1/2 pointer-events-none">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
            </div>
          )}
        </div>
      </div>

      {/* Assignee */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-medium text-muted-foreground flex items-center gap-1">
          <UserIcon className="h-3 w-3" />
          Assigned to
        </label>

        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Select
              value={ticket.assigned_to ?? '__unassigned__'}
              onValueChange={(v) =>
                handleAssigneeChange(v === '__unassigned__' ? null : v)
              }
              disabled={loading !== null}
            >
              <SelectTrigger className="text-xs h-9">
                <SelectValue>
                  <span className="flex items-center gap-1.5">
                    {ticket.assigned_to ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5 text-primary" />
                        <span className="truncate">
                          {assigneeName ?? 'Admin'}
                        </span>
                      </>
                    ) : (
                      <span className="italic text-muted-foreground">
                        Unassigned
                      </span>
                    )}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__unassigned__" className="text-xs">
                  <span className="italic text-muted-foreground">
                    Unassigned
                  </span>
                </SelectItem>
                {adminList.map((admin) => (
                  <SelectItem
                    key={admin.id}
                    value={admin.id}
                    className="text-xs"
                  >
                    <span className="flex items-center gap-1.5">
                      {admin.full_name || 'Admin'}
                      {admin.id === currentAdminId && (
                        <Badge
                          variant="outline"
                          className="text-[9px] px-1 py-0 ml-1"
                        >
                          You
                        </Badge>
                      )}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {loading === 'assignee' && (
              <div className="absolute right-9 top-1/2 -translate-y-1/2 pointer-events-none">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Assign-to-me shortcut */}
          {isAssignableToSelf && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAssignToMe}
              disabled={loading !== null}
              className="text-[10px] h-9 px-2 shrink-0"
              title="Assign to me"
            >
              {loading === 'assign-self' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <UserCheck className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline ml-1">Me</span>
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Hint */}
      <p className="text-[10px] text-muted-foreground leading-relaxed pt-1 border-t">
        Changes are saved immediately. Multiple admins see updates in real time.
      </p>
    </div>
  );
}
