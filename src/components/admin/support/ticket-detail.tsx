// src/components/admin/support/ticket-detail.tsx
//
// Client component: admin single-ticket view.
//
// Used by: /control-center/support/[ticketId] (File #31)
//
// Features:
//   - Ticket metadata header (ticket #, subject, status, priority,
//     assignee, requester, category)
//   - Status/Priority/Assignee controls (inline, no modal)
//   - Full conversation thread WITH internal notes visible
//   - Realtime subscription to new replies (including internal notes)
//   - Realtime subscription to ticket metadata changes (status,
//     priority, assignee) so multiple admins see updates live
//   - Reply box (uses <ReplyBox isAdmin> from File #22)
//
// Distinguishing from user thread (File #21):
//   - Internal notes visible with amber styling
//   - Metadata controls (status, priority, assignee)
//   - No "closed ticket" reply lockout (admins can still reply
//     to closed tickets to explain why it was closed, and reopen)
//   - Realtime subscribed to BOTH tables

'use client';

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react';
import {
  Loader2,
  WifiOff,
  ShieldCheck,
  User as UserIcon,
  Lock,
  Paperclip,
  Image as ImageIcon,
  MessageSquare,
  Clock,
  Mail,
  Tag,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import {
  INQUIRY_TYPE_LABELS,
  TICKET_STATUS_LABELS,
  type SupportMessage,
  type SupportTicket,
  type InquiryType,
} from '@/types/support';
import ReplyBox from '@/components/support/reply-box';
import StatusControls from './status-controls';

// =============================================
// TYPES
// =============================================

interface TicketDetailProps {
  ticket: SupportTicket;
  initialMessages: SupportMessage[];
  assigneeName: string | null;
  ownerName: string | null;
  ownerEmail: string | null;
  /** List of admin profiles for the assignee picker */
  adminList: { id: string; full_name: string }[];
  /** Current admin's user ID (for "assign to me" shortcut) */
  currentAdminId: string;
}

interface SignedAttachment {
  messageId: string;
  url: string;
  name: string | null;
  error: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const SUPPORT_ATTACHMENTS_BUCKET = 'support-attachments';
const SIGNED_URL_EXPIRY_SECONDS = 3600;
const REALTIME_RECONNECT_DELAY_MS = 3000;

// =============================================
// HELPERS
// =============================================

function formatTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  if (isToday) {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const isThisYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    ...(isThisYear ? {} : { year: 'numeric' }),
    hour: '2-digit',
    minute: '2-digit',
  });
}

// =============================================
// MESSAGE BUBBLE
// =============================================

interface MessageBubbleProps {
  message: SupportMessage;
  isOwn: boolean;
  signedAttachment: SignedAttachment | null;
}

function MessageBubble({
  message,
  isOwn,
  signedAttachment,
}: MessageBubbleProps) {
  const isAdmin = message.sender_role === 'admin';
  const isSystem = message.sender_role === 'system';
  const isInternal = message.is_internal_note;

  if (isSystem) {
    return (
      <div className="flex justify-center my-3">
        <div className="px-3 py-1 rounded-full bg-muted/50 text-[10px] text-muted-foreground font-medium">
          {message.body}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex items-end gap-2',
        isOwn ? 'flex-row-reverse' : 'flex-row',
      )}
    >
      <div
        className={cn(
          'w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0',
          isInternal
            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            : isOwn
              ? 'bg-primary/15 text-primary'
              : 'bg-muted/60 text-muted-foreground',
        )}
      >
        {isInternal ? (
          <Lock className="h-3.5 w-3.5" />
        ) : isOwn ? (
          <UserIcon className="h-3.5 w-3.5" />
        ) : isAdmin ? (
          <ShieldCheck className="h-3.5 w-3.5" />
        ) : (
          <UserIcon className="h-3.5 w-3.5" />
        )}
      </div>

      <div
        className={cn(
          'max-w-[80%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 space-y-1.5',
          isInternal
            ? 'bg-amber-500/10 border border-amber-500/30 text-foreground rounded-br-sm'
            : isOwn
              ? 'bg-primary text-primary-foreground rounded-br-sm'
              : 'bg-muted/60 text-foreground rounded-bl-sm',
        )}
      >
        {/* Sender label */}
        <div className="text-[10px] font-semibold opacity-70 flex items-center gap-1.5">
          {isInternal ? (
            <>
              <Lock className="h-2.5 w-2.5" />
              Internal note
            </>
          ) : isAdmin ? (
            'AI Seeker Support'
          ) : (
            'User'
          )}
        </div>

        <p
          className={cn(
            'text-xs leading-relaxed whitespace-pre-wrap break-words',
            isOwn && !isInternal ? 'text-primary-foreground' : 'text-foreground',
          )}
        >
          {message.body}
        </p>

        {/* Attachment */}
        {message.attachment_url && (
          <div className="pt-1">
            {signedAttachment?.error ? (
              <div
                className={cn(
                  'flex items-center gap-1.5 text-[10px] px-2 py-1 rounded',
                  isOwn && !isInternal
                    ? 'bg-primary-foreground/10 text-primary-foreground/70'
                    : 'bg-background/40 text-muted-foreground',
                )}
              >
                <Paperclip className="h-3 w-3" />
                <span>{signedAttachment.name || 'attachment'}</span>
                <span className="text-[9px] opacity-70">(unavailable)</span>
              </div>
            ) : signedAttachment?.url ? (
              <a
                href={signedAttachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'flex items-center gap-1.5 text-[10px] px-2 py-1 rounded max-w-full hover:underline transition',
                  isOwn && !isInternal
                    ? 'bg-primary-foreground/10 text-primary-foreground'
                    : 'bg-background/40 text-foreground',
                )}
              >
                <ImageIcon className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  {signedAttachment.name || 'attachment'}
                </span>
              </a>
            ) : (
              <div
                className={cn(
                  'flex items-center gap-1.5 text-[10px] px-2 py-1 rounded',
                  isOwn && !isInternal
                    ? 'bg-primary-foreground/10 text-primary-foreground/70'
                    : 'bg-background/40 text-muted-foreground',
                )}
              >
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Loading…</span>
              </div>
            )}
          </div>
        )}

        <div
          className={cn(
            'text-[9px] pt-0.5',
            isOwn && !isInternal
              ? 'text-primary-foreground/60'
              : 'text-muted-foreground/70',
          )}
        >
          {formatTime(message.created_at)}
        </div>
      </div>
    </div>
  );
}

// =============================================
// MAIN
// =============================================

export default function TicketDetail({
  ticket: initialTicket,
  initialMessages,
  assigneeName: initialAssigneeName,
  ownerName,
  ownerEmail,
  adminList,
  currentAdminId,
}: TicketDetailProps) {
  const { addError } = useToast();
  const supabase = useMemo(() => createClient(), []);

  const [ticket, setTicket] = useState<SupportTicket>(initialTicket);
  const [messages, setMessages] = useState<SupportMessage[]>(initialMessages);
  const [assigneeName, setAssigneeName] = useState<string | null>(
    initialAssigneeName,
  );
  const [signedAttachments, setSignedAttachments] = useState<
    Record<string, SignedAttachment>
  >({});
  const [connectionState, setConnectionState] = useState<
    'connecting' | 'connected' | 'disconnected'
  >('connecting');

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    requestAnimationFrame(() => {
      scrollAnchorRef.current?.scrollIntoView({ behavior, block: 'end' });
    });
  }, []);

  useEffect(() => {
    scrollToBottom('auto');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ==========================================
  // SIGNED ATTACHMENT URLS
  // ==========================================

  useEffect(() => {
    const attachmentMessages = messages.filter((m) => m.attachment_url);
    if (attachmentMessages.length === 0) return;

    let cancelled = false;

    const signAll = async () => {
      for (const m of attachmentMessages) {
        if (!m.attachment_url) continue;
        if (signedAttachments[m.id]) continue;

        const { data, error } = await supabase.storage
          .from(SUPPORT_ATTACHMENTS_BUCKET)
          .createSignedUrl(m.attachment_url, SIGNED_URL_EXPIRY_SECONDS);

        if (cancelled) return;

        setSignedAttachments((prev) => ({
          ...prev,
          [m.id]: {
            messageId: m.id,
            url: data?.signedUrl ?? '',
            name: m.attachment_name,
            error: !!error,
          },
        }));

        if (error) {
          console.warn(
            '[admin-ticket-detail] failed to sign attachment:',
            error.message,
          );
        }
      }
    };

    signAll();

    return () => {
      cancelled = true;
    };
  }, [messages, supabase, signedAttachments]);

  // ==========================================
  // REALTIME — new replies
  // ==========================================

  useEffect(() => {
    const channel = supabase
      .channel(`admin-ticket-replies:${ticket.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'contact_message_replies',
          filter: `ticket_id=eq.${ticket.id}`,
        },
        (payload) => {
          const newMessage = payload.new as SupportMessage;

          // Admins SEE internal notes — no filter
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });

          const container = scrollContainerRef.current;
          if (container) {
            const isNearBottom =
              container.scrollHeight -
                container.scrollTop -
                container.clientHeight <
              200;
            if (isNearBottom) {
              setTimeout(() => scrollToBottom('smooth'), 50);
            }
          }
        },
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setConnectionState('connected');
        } else if (
          status === 'CHANNEL_ERROR' ||
          status === 'TIMED_OUT' ||
          status === 'CLOSED'
        ) {
          setConnectionState('disconnected');
          setTimeout(() => {
            setConnectionState('connecting');
          }, REALTIME_RECONNECT_DELAY_MS);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [ticket.id, supabase, scrollToBottom]);

  // ==========================================
  // REALTIME — ticket metadata changes
  // ==========================================

  useEffect(() => {
    const channel = supabase
      .channel(`admin-ticket-meta:${ticket.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'contact_messages',
          filter: `id=eq.${ticket.id}`,
        },
        (payload) => {
          const updated = payload.new as SupportTicket;
          setTicket(updated);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [ticket.id, supabase]);

  // ==========================================
  // HANDLERS
  // ==========================================

  const handleReplySent = useCallback(
    (newMessage: SupportMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMessage.id)) return prev;
        return [...prev, newMessage];
      });
      setTimeout(() => scrollToBottom('smooth'), 50);
    },
    [scrollToBottom],
  );

  const handleTicketUpdate = useCallback(
    (updates: Partial<SupportTicket>) => {
      setTicket((prev) => ({ ...prev, ...updates }));
    },
    [],
  );

  const handleAssigneeUpdate = useCallback(
    (newAssigneeId: string | null, newAssigneeName: string | null) => {
      setTicket((prev) => ({ ...prev, assigned_to: newAssigneeId }));
      setAssigneeName(newAssigneeName);
    },
    [],
  );

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">
      {/* Main thread area */}
      <div className="flex flex-col h-[calc(100vh-12rem)] min-h-[500px] max-h-[900px] rounded-xl border bg-background overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b bg-muted/20 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-[10px] font-mono font-semibold text-muted-foreground">
                  {ticket.ticket_number}
                </span>
              </div>
              <h2 className="font-semibold text-sm text-foreground truncate">
                {ticket.subject}
              </h2>
              <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <UserIcon className="h-3 w-3" />
                  {ownerName || ticket.name}
                </span>
                {ownerEmail && (
                  <>
                    <span className="text-border">•</span>
                    <span className="flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {ownerEmail}
                    </span>
                  </>
                )}
              </div>
            </div>

            {connectionState === 'disconnected' && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-medium shrink-0">
                <WifiOff className="h-3 w-3" />
                Reconnecting
              </div>
            )}
          </div>
        </div>

        {/* Messages */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-muted"
        >
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8 text-muted-foreground">
              <MessageSquare className="h-8 w-8 opacity-40 mb-2" />
              <p className="text-xs font-medium">No messages yet</p>
            </div>
          ) : (
            messages.map((m) => (
              <MessageBubble
                key={m.id}
                message={m}
                isOwn={m.sender_id === currentAdminId}
                signedAttachment={signedAttachments[m.id] ?? null}
              />
            ))
          )}
          <div ref={scrollAnchorRef} />
        </div>

        {/* Reply box */}
        <div className="border-t bg-background shrink-0">
          <ReplyBox
            ticketId={ticket.id}
            onSent={handleReplySent}
            onError={(err) => addError(err)}
            isAdmin
          />
        </div>
      </div>

      {/* Sidebar: metadata controls */}
      <aside className="space-y-3">
        <StatusControls
          ticket={ticket}
          assigneeName={assigneeName}
          adminList={adminList}
          currentAdminId={currentAdminId}
          onTicketUpdate={handleTicketUpdate}
          onAssigneeUpdate={handleAssigneeUpdate}
        />

        {/* Request details */}
        <div className="p-4 rounded-xl border bg-background space-y-3">
          <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Request Details
          </h3>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-start gap-2">
              <Tag className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] text-muted-foreground">
                  Category
                </div>
                <div className="font-medium text-foreground">
                  {INQUIRY_TYPE_LABELS[
                    ticket.inquiry_type as InquiryType
                  ] ?? ticket.inquiry_type}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] text-muted-foreground">
                  Created
                </div>
                <div className="font-medium text-foreground">
                  {new Date(ticket.created_at).toLocaleString()}
                </div>
              </div>
            </div>

            {ticket.last_message_at && (
              <div className="flex items-start gap-2">
                <MessageSquare className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[10px] text-muted-foreground">
                    Last activity
                  </div>
                  <div className="font-medium text-foreground">
                    {new Date(ticket.last_message_at).toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            {ticket.closed_at && (
              <div className="flex items-start gap-2">
                <Lock className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[10px] text-muted-foreground">
                    Closed
                  </div>
                  <div className="font-medium text-foreground">
                    {new Date(ticket.closed_at).toLocaleString()}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
