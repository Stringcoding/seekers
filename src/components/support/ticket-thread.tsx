// src/components/support/ticket-thread.tsx
//
// Client component: render a ticket's full conversation thread,
// with Realtime updates and a reply box.
//
// Used by: /dashboard/support/[ticketId] (File #25)
//
// Features:
//   - Message bubbles (user right, admin left)
//   - Realtime subscription to new replies (via contact_message_replies)
//   - Attachment display (signed URLs from private bucket)
//   - Auto-scroll to latest
//   - Connection status indicator if Realtime disconnects
//   - Reply integration (via reply-to-ticket.ts server action)
//
// No data fetching here — the parent page loads initial data via
// get-ticket-thread.ts and passes as props. This component only:
//   - Renders
//   - Subscribes to Realtime for new messages
//   - Invokes server action for replies
//   - Generates signed URLs for attachments
//
// Attachment privacy:
//   - Bucket is private; URLs must be signed
//   - Signed URLs are generated on-demand (client-side via user session)
//   - URLs expire after 1 hour
//   - RLS enforces: only the ticket owner (or admin) can sign

'use client';

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react';
import {
  AlertCircle,
  Loader2,
  WifiOff,
  MessageSquare,
  User as UserIcon,
  ShieldCheck,
  Paperclip,
  Image as ImageIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import {
  INQUIRY_TYPE_LABELS,
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
  type SupportMessage,
  type SupportTicket,
  type InquiryType,
} from '@/types/support';
import ReplyBox from './reply-box';

// =============================================
// TYPES
// =============================================

interface TicketThreadProps {
  ticket: SupportTicket;
  initialMessages: SupportMessage[];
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
const SIGNED_URL_EXPIRY_SECONDS = 3600; // 1 hour
const REALTIME_RECONNECT_DELAY_MS = 3000;

// =============================================
// HELPERS
// =============================================

function formatTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const isToday =
    date.toDateString() === now.toDateString();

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
  /** For admin, we show a different icon to distinguish internal notes */
  showSenderLabel?: string;
}

function MessageBubble({
  message,
  isOwn,
  signedAttachment,
}: MessageBubbleProps) {
  const isAdmin = message.sender_role === 'admin';
  const isSystem = message.sender_role === 'system';

  // System messages (rare — e.g. status auto-changes) render as centered chips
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
      {/* Avatar */}
      <div
        className={cn(
          'w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0',
          isOwn
            ? 'bg-primary/15 text-primary'
            : 'bg-muted/60 text-muted-foreground',
        )}
      >
        {isOwn ? (
          <UserIcon className="h-3.5 w-3.5" />
        ) : (
          <ShieldCheck className="h-3.5 w-3.5" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={cn(
          'max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 space-y-1.5',
          isOwn
            ? 'bg-primary text-primary-foreground rounded-br-sm'
            : 'bg-muted/60 text-foreground rounded-bl-sm',
        )}
      >
        {!isOwn && isAdmin && (
          <div className="text-[10px] font-semibold opacity-70">
            AI Seeker Support
          </div>
        )}

        <p
          className={cn(
            'text-xs leading-relaxed whitespace-pre-wrap break-words',
            isOwn ? 'text-primary-foreground' : 'text-foreground',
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
                  isOwn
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
                  isOwn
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
                  isOwn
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

        {/* Timestamp */}
        <div
          className={cn(
            'text-[9px] pt-0.5',
            isOwn ? 'text-primary-foreground/60' : 'text-muted-foreground/70',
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

export default function TicketThread({
  ticket,
  initialMessages,
}: TicketThreadProps) {
  const { user } = useAuth();
  const { addError } = useToast();
  const supabase = useMemo(() => createClient(), []);

  const [messages, setMessages] = useState<SupportMessage[]>(initialMessages);
  const [signedAttachments, setSignedAttachments] = useState<
    Record<string, SignedAttachment>
  >({});
  const [connectionState, setConnectionState] = useState<
    'connecting' | 'connected' | 'disconnected'
  >('connecting');

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);

  // ==========================================
  // SCROLL TO BOTTOM
  // ==========================================

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    requestAnimationFrame(() => {
      scrollAnchorRef.current?.scrollIntoView({ behavior, block: 'end' });
    });
  }, []);

  // Initial scroll (instant, no animation)
  useEffect(() => {
    scrollToBottom('auto');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ==========================================
  // ATTACHMENT SIGNED URLS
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
            '[ticket-thread] failed to sign attachment:',
            error.message,
            { messageId: m.id },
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
  // REALTIME SUBSCRIPTION
  // ==========================================

  useEffect(() => {
    // Subscribe to INSERTs on contact_message_replies for THIS ticket.
    // RLS enforces user can only receive their own ticket's rows.
    // The filter reduces noise (fewer packets, fewer RLS checks).
    const channel = supabase
      .channel(`ticket-thread:${ticket.id}`)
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

          // Skip internal notes (user shouldn't see them) — defense in depth
          if (newMessage.is_internal_note) return;

          // Skip duplicates
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });

          // Auto-scroll if the user is near the bottom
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

          // Auto-reconnect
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
  // HANDLERS
  // ==========================================

  const handleReplySent = useCallback(
    (newMessage: SupportMessage) => {
      // Optimistic append — Realtime will also fire, but the dedupe
      // check prevents duplication.
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMessage.id)) return prev;
        return [...prev, newMessage];
      });
      setTimeout(() => scrollToBottom('smooth'), 50);
    },
    [scrollToBottom],
  );

  const handleReplyError = useCallback(
    (error: string) => {
      addError(error);
    },
    [addError],
  );

  // ==========================================
  // RENDER
  // ==========================================

  const isClosed = ticket.status === 'closed';

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] min-h-[500px] max-h-[900px] rounded-xl border bg-background overflow-hidden">
      {/* Header: ticket metadata */}
      <div className="px-4 py-3 border-b bg-muted/20 shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-[10px] font-mono font-semibold text-muted-foreground">
                {ticket.ticket_number}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-background border text-muted-foreground font-medium">
                {TICKET_STATUS_LABELS[ticket.status]}
              </span>
              {ticket.priority === 'urgent' && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-destructive/10 text-destructive border border-destructive/20 font-semibold">
                  {TICKET_PRIORITY_LABELS.urgent}
                </span>
              )}
            </div>
            <h2 className="font-semibold text-sm text-foreground truncate">
              {ticket.subject}
            </h2>
            <p className="text-[10px] text-muted-foreground truncate">
              {INQUIRY_TYPE_LABELS[ticket.inquiry_type as InquiryType] ??
                ticket.inquiry_type}
            </p>
          </div>

          {/* Connection indicator */}
          {connectionState === 'disconnected' && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-medium shrink-0">
              <WifiOff className="h-3 w-3" />
              <span>Reconnecting…</span>
            </div>
          )}
          {connectionState === 'connecting' && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-muted text-muted-foreground text-[10px] shrink-0">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Connecting…</span>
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
            <p className="text-[11px] mt-1">Send the first message to get started.</p>
          </div>
        ) : (
          messages.map((m) => (
            <MessageBubble
              key={m.id}
              message={m}
              isOwn={m.sender_id === user?.id}
              signedAttachment={signedAttachments[m.id] ?? null}
            />
          ))
        )}
        <div ref={scrollAnchorRef} />
      </div>

      {/* Closed banner */}
      {isClosed && (
        <div className="px-4 py-2 border-t bg-muted/30 text-center text-[11px] text-muted-foreground flex items-center justify-center gap-1.5">
          <AlertCircle className="h-3 w-3" />
          This ticket is closed. You can no longer reply.
        </div>
      )}

      {/* Reply box */}
      {!isClosed && (
        <div className="border-t bg-background shrink-0">
          <ReplyBox
            ticketId={ticket.id}
            onSent={handleReplySent}
            onError={handleReplyError}
          />
        </div>
      )}
    </div>
  );
}
