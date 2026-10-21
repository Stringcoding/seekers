// src/components/support/ticket-thread.tsx
//
// Client component: render a ticket conversation with Realtime updates.
//
// Preserves:
// - Existing TicketThreadProps and SupportMessage types
// - Existing ReplyBox integration
// - Existing private support-attachments bucket
// - Existing contact_message_replies Realtime subscription
// - Existing ticket status and priority labels
// - Existing signed attachment URL expiry
//
// Improvements:
// - Responsive layout and overflow protection
// - Safer message rendering and timestamp formatting
// - More reliable auto-scrolling
// - Realtime connection state handling
// - Attachment signing without unnecessary effect reruns
// - Accessible connection indicators and message list

'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
  Paperclip,
  User as UserIcon,
  WifiOff,
} from 'lucide-react';

import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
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

type ConnectionState =
  | 'connecting'
  | 'connected'
  | 'disconnected';

// =============================================
// CONSTANTS
// =============================================

const SUPPORT_ATTACHMENTS_BUCKET = 'support-attachments';
const SIGNED_URL_EXPIRY_SECONDS = 3600;
const SCROLL_BOTTOM_THRESHOLD = 200;

// =============================================
// HELPERS
// =============================================

function formatTime(iso: string): string {
  const date = new Date(iso);

  if (!Number.isFinite(date.getTime())) {
    return 'Time unavailable';
  }

  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const isThisYear = date.getFullYear() === now.getFullYear();

  if (isToday) {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    ...(isThisYear ? {} : { year: 'numeric' }),
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getInquiryLabel(inquiryType: InquiryType | string): string {
  return (
    INQUIRY_TYPE_LABELS[inquiryType as InquiryType] ?? inquiryType
  );
}

// =============================================
// CONNECTION STATUS
// =============================================

function ConnectionIndicator({
  state,
}: {
  state: ConnectionState;
}) {
  if (state === 'connected') {
    return (
      <span
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-400"
        role="status"
        aria-label="Live connection active"
      >
        <CheckCircle2
          className="h-3 w-3"
          aria-hidden="true"
        />
        <span>Live</span>
      </span>
    );
  }

  if (state === 'disconnected') {
    return (
      <span
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[10px] font-medium text-amber-700 dark:text-amber-400"
        role="status"
      >
        <WifiOff
          className="h-3 w-3"
          aria-hidden="true"
        />
        <span>Reconnecting</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-muted/60 px-2 py-1 text-[10px] font-medium text-muted-foreground"
      role="status"
    >
      <Loader2
        className="h-3 w-3 animate-spin"
        aria-hidden="true"
      />
      <span>Connecting</span>
    </span>
  );
}

// =============================================
// MESSAGE BUBBLE
// =============================================

interface MessageBubbleProps {
  message: SupportMessage;
  signedAttachment: SignedAttachment | null;
}

function MessageBubble({
  message,
  signedAttachment,
}: MessageBubbleProps) {
  const isAdmin = message.sender_role === 'admin';
  const isSystem = message.sender_role === 'system';

  // System messages are centered status/event notifications.
  if (isSystem) {
    return (
      <div className="flex min-w-0 justify-center py-1">
        <div className="max-w-full break-words rounded-full border bg-muted/60 px-3 py-1.5 text-center text-[10px] font-medium leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
          {message.body}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex min-w-0 items-end gap-2 sm:gap-2.5',
        isAdmin ? 'flex-row-reverse' : 'flex-row',
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border sm:h-8 sm:w-8',
          isAdmin
            ? 'border-primary/20 bg-primary/10 text-primary'
            : 'border-border/60 bg-muted text-muted-foreground',
        )}
        aria-hidden="true"
      >
        <UserIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </div>

      {/* Message bubble */}
      <div
        className={cn(
          'min-w-0 max-w-[calc(100%-2.5rem)] space-y-2 rounded-2xl px-3.5 py-3 sm:max-w-[78%] sm:px-4',
          isAdmin
            ? 'rounded-br-sm bg-primary text-primary-foreground'
            : 'rounded-bl-sm border border-border/50 bg-muted/70 text-foreground',
        )}
      >
        {isAdmin && (
          <div className="flex items-center gap-1.5 text-[10px] font-semibold opacity-80">
            <MessageSquare
              className="h-3 w-3"
              aria-hidden="true"
            />
            AI Seeker Support
          </div>
        )}

        <p
          className={cn(
            'whitespace-pre-wrap break-words text-[13px] leading-relaxed [overflow-wrap:anywhere] sm:text-sm',
            isAdmin
              ? 'text-primary-foreground'
              : 'text-foreground',
          )}
        >
          {message.body}
        </p>

        {/* Attachment */}
        {message.attachment_url && (
          <div className="min-w-0 pt-0.5">
            {signedAttachment?.error ? (
              <div
                className={cn(
                  'flex min-w-0 items-start gap-2 rounded-lg px-2.5 py-2 text-[11px]',
                  isAdmin
                    ? 'bg-primary-foreground/10 text-primary-foreground/80'
                    : 'bg-background text-muted-foreground',
                )}
                role="status"
              >
                <Paperclip
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />

                <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                  {signedAttachment.name || 'Attachment'}{' '}
                  <span className="opacity-75">
                    (unavailable)
                  </span>
                </span>
              </div>
            ) : signedAttachment?.url ? (
              <a
                href={signedAttachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'flex min-w-0 max-w-full items-start gap-2 rounded-lg px-2.5 py-2 text-[11px] transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                  isAdmin
                    ? 'bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 focus-visible:ring-primary-foreground'
                    : 'border border-border/60 bg-background text-foreground hover:bg-muted focus-visible:ring-primary',
                )}
                aria-label={`Open attachment: ${signedAttachment.name || 'attachment'} (opens in a new tab)`}
              >
                <ImageIcon
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />

                <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                  {signedAttachment.name || 'View attachment'}
                </span>
              </a>
            ) : (
              <div
                className={cn(
                  'flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px]',
                  isAdmin
                    ? 'bg-primary-foreground/10 text-primary-foreground/80'
                    : 'bg-background text-muted-foreground',
                )}
                role="status"
              >
                <Loader2
                  className="h-3.5 w-3.5 shrink-0 animate-spin"
                  aria-hidden="true"
                />
                Loading attachment…
              </div>
            )}
          </div>
        )}

        {/* Timestamp */}
        <div
          className={cn(
            'flex items-center gap-1.5 pt-0.5 text-[10px]',
            isAdmin
              ? 'text-primary-foreground/70'
              : 'text-muted-foreground',
          )}
          title={message.created_at}
        >
          <Clock
            className="h-3 w-3 shrink-0"
            aria-hidden="true"
          />
          <time dateTime={message.created_at}>
            {formatTime(message.created_at)}
          </time>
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
  const { addError } = useToast();

  const supabase = useMemo(() => createClient(), []);

  const [messages, setMessages] =
    useState<SupportMessage[]>(initialMessages);

  const [signedAttachments, setSignedAttachments] = useState<
    Record<string, SignedAttachment>
  >({});

  const [connectionState, setConnectionState] =
    useState<ConnectionState>('connecting');

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);
  const initialScrollDoneRef = useRef(false);

  // ==========================================
  // AUTO-SCROLL
  // ==========================================

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = 'smooth') => {
      requestAnimationFrame(() => {
        scrollAnchorRef.current?.scrollIntoView({
          behavior,
          block: 'end',
        });
      });
    },
    [],
  );

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;

    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    shouldAutoScrollRef.current =
      distanceFromBottom < SCROLL_BOTTOM_THRESHOLD;
  }, []);

  // Scroll initially to the latest message.
  useEffect(() => {
    if (initialScrollDoneRef.current) return;

    initialScrollDoneRef.current = true;

    const frame = requestAnimationFrame(() => {
      scrollToBottom('auto');
    });

    return () => cancelAnimationFrame(frame);
  }, [scrollToBottom]);

  // Follow incoming messages only when the user is already near
  // the bottom. Do not interrupt someone reading older messages.
  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      scrollToBottom('smooth');
    }
  }, [messages, scrollToBottom]);

  // ==========================================
  // ATTACHMENT SIGNED URLS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const signAttachments = async () => {
      const attachments = messages.filter(
        (message) =>
          Boolean(message.attachment_url) &&
          !signedAttachments[message.id],
      );

      for (const message of attachments) {
        if (!message.attachment_url) continue;

        try {
          const { data, error } = await supabase.storage
            .from(SUPPORT_ATTACHMENTS_BUCKET)
            .createSignedUrl(
              message.attachment_url,
              SIGNED_URL_EXPIRY_SECONDS,
            );

          if (cancelled) return;

          const attachment: SignedAttachment = {
            messageId: message.id,
            url: data?.signedUrl ?? '',
            name: message.attachment_name,
            error: Boolean(error) || !Boolean(data?.signedUrl),
          };

          setSignedAttachments((previous) => {
            // Avoid overwriting an attachment URL if it has
            // already been resolved by another effect execution.
            if (previous[message.id]) return previous;

            return {
              ...previous,
              [message.id]: attachment,
            };
          });

          if (error) {
            console.warn(
              '[ticket-thread] failed to sign attachment:',
              error.message,
              { messageId: message.id },
            );
          }
        } catch (error) {
          if (cancelled) return;

          console.warn(
            '[ticket-thread] attachment signing failed:',
            error,
            { messageId: message.id },
          );

          setSignedAttachments((previous) => {
            if (previous[message.id]) return previous;

            return {
              ...previous,
              [message.id]: {
                messageId: message.id,
                url: '',
                name: message.attachment_name,
                error: true,
              },
            };
          });
        }
      }
    };

    void signAttachments();

    return () => {
      cancelled = true;
    };
  }, [messages, signedAttachments, supabase]);

  // ==========================================
  // REALTIME SUBSCRIPTION
  // ==========================================

  useEffect(() => {
    let active = true;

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
          if (!active) return;

          const newMessage =
            payload.new as SupportMessage;

          // Internal notes must never be displayed in the user thread.
          if (newMessage.is_internal_note) return;

          setMessages((previous) => {
            if (
              previous.some(
                (message) => message.id === newMessage.id,
              )
            ) {
              return previous;
            }

            return [...previous, newMessage];
          });
        },
      )
      .subscribe((status) => {
        if (!active) return;

        if (status === 'SUBSCRIBED') {
          setConnectionState('connected');
        } else if (
          status === 'CHANNEL_ERROR' ||
          status === 'TIMED_OUT' ||
          status === 'CLOSED'
        ) {
          setConnectionState('disconnected');
        }
      });

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [ticket.id, supabase]);

  // ==========================================
  // REPLY HANDLERS
  // ==========================================

  const handleReplySent = useCallback(
    (newMessage: SupportMessage) => {
      setMessages((previous) => {
        if (
          previous.some(
            (message) => message.id === newMessage.id,
          )
        ) {
          return previous;
        }

        return [...previous, newMessage];
      });

      shouldAutoScrollRef.current = true;
      scrollToBottom('smooth');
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
    <section
      aria-label={`Conversation for ticket ${ticket.ticket_number}`}
      className={cn(
        'flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border bg-background',
        // A bounded desktop thread that still fits smaller screens.
        'h-[min(760px,calc(100dvh-13rem))] min-h-[360px]',
        'max-sm:h-[calc(100dvh-10rem)] max-sm:min-h-[320px]',
      )}
    >
      {/* Ticket header */}
      <header className="shrink-0 border-b bg-muted/20 px-3 py-3 sm:px-4">
        <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex min-w-0 flex-wrap items-center gap-1.5">
              <span className="max-w-full break-all font-mono text-[10px] font-semibold text-muted-foreground sm:text-[11px]">
                {ticket.ticket_number}
              </span>

              <span className="inline-flex items-center rounded-full border bg-background px-2 py-1 text-[10px] font-medium text-muted-foreground">
                {TICKET_STATUS_LABELS[ticket.status]}
              </span>

              {ticket.priority === 'urgent' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-destructive/20 bg-destructive/10 px-2 py-1 text-[10px] font-semibold text-destructive">
                  <AlertCircle
                    className="h-3 w-3"
                    aria-hidden="true"
                  />
                  {TICKET_PRIORITY_LABELS.urgent}
                </span>
              )}
            </div>

            <h2 className="break-words text-sm font-semibold leading-5 text-foreground [overflow-wrap:anywhere] sm:text-base">
              {ticket.subject}
            </h2>

            <p className="mt-1 break-words text-[11px] leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
              {getInquiryLabel(ticket.inquiry_type)}
            </p>
          </div>

          <ConnectionIndicator state={connectionState} />
        </div>
      </header>

      {/* Conversation messages */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={cn(
          'min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto',
          'space-y-4 overscroll-y-contain px-3 py-4 sm:space-y-5 sm:px-4',
        )}
        role="log"
        aria-label="Ticket conversation messages"
        aria-relevant="additions"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div className="flex h-full min-h-40 flex-col items-center justify-center px-4 py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border bg-muted/60 text-muted-foreground">
              <MessageSquare
                className="h-5 w-5"
                aria-hidden="true"
              />
            </div>

            <p className="mt-3 text-sm font-semibold text-foreground">
              No messages yet
            </p>

            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Send a message below to start the conversation with our
              support team.
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              signedAttachment={
                signedAttachments[message.id] ?? null
              }
            />
          ))
        )}

        <div
          ref={scrollAnchorRef}
          className="h-px w-full"
          aria-hidden="true"
        />
      </div>

      {/* Closed ticket notice */}
      {isClosed && (
        <div className="flex shrink-0 items-start justify-center gap-2 border-t bg-muted/30 px-3 py-3 text-center sm:items-center">
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground sm:mt-0"
            aria-hidden="true"
          />

          <p className="text-xs leading-relaxed text-muted-foreground">
            This ticket is closed. Replies are no longer available.
          </p>
        </div>
      )}

      {/* Reply composer */}
      {!isClosed && (
        <div className="min-w-0 shrink-0 border-t bg-background">
          <ReplyBox
            ticketId={ticket.id}
            onSent={handleReplySent}
            onError={handleReplyError}
          />
        </div>
      )}
    </section>
  );
}
