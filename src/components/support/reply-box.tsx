// src/components/support/reply-box.tsx
//
// Client component: responsive support ticket reply composer.
//
// Modes:
// - User: replyToTicket
// - Admin: adminReplyToTicket, with optional internal notes
//
// Preserves:
// - Existing server actions and payloads
// - Existing attachment limits and MIME validation
// - Existing toast notifications
// - Existing SupportMessage callback contract
// - Existing character limits and keyboard shortcut
//
// Responsive design:
// - Mobile-first layout
// - Wrapping toolbar
// - Responsive textarea and buttons
// - Safe long-filename and error-message wrapping
// - Accessible attachment and submission feedback

'use client';

import { useRef, useState } from 'react';
import {
  Send,
  Loader2,
  AlertCircle,
  Paperclip,
  X,
  FileImage,
  Lock,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

import { replyToTicket } from '@/lib/actions/support/reply-to-ticket';
import { adminReplyToTicket } from '@/lib/actions/admin/support/admin-reply-to-ticket';

import {
  MAX_ATTACHMENT_SIZE_BYTES,
  ALLOWED_ATTACHMENT_MIMES,
  type SupportMessage,
} from '@/types/support';

// =============================================
// TYPES
// =============================================

interface ReplyBoxProps {
  ticketId: string;
  onSent?: (message: SupportMessage) => void;
  onError?: (error: string) => void;
  isAdmin?: boolean;
  disabled?: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const BODY_MIN = 15;
const BODY_MAX = 10000;

const MAX_FILE_MB = MAX_ATTACHMENT_SIZE_BYTES / 1024 / 1024;

const ACCEPT_STRING = ALLOWED_ATTACHMENT_MIMES.join(',');

// =============================================
// COMPONENT
// =============================================

export default function ReplyBox({
  ticketId,
  onSent,
  onError,
  isAdmin = false,
  disabled = false,
}: ReplyBoxProps) {
  const { addError, addSuccess } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);

  const [body, setBody] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const remainingCharacters = BODY_MAX - body.length;

  const isMessageTooShort = body.trim().length < BODY_MIN;

  // ==========================================
  // ERROR HANDLING
  // ==========================================

  const clearError = () => {
    setError(null);
  };

  const reportError = (message: string) => {
    setError(message);
    addError(message);
  };

  // ==========================================
  // ATTACHMENT HANDLING
  // ==========================================

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
      return `Image must be ${MAX_FILE_MB} MB or smaller.`;
    }

    if (
      !(ALLOWED_ATTACHMENT_MIMES as readonly string[]).includes(file.type)
    ) {
      return 'Please upload a JPEG, PNG, WebP, or GIF image.';
    }

    return null;
  };

  const attachFile = (file: File) => {
    const fileError = validateFile(file);

    if (fileError) {
      reportError(fileError);
      return;
    }

    setAttachment(file);
    clearError();
  };

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (file) {
      attachFile(file);
    }

    // Allow selecting the same file again after removing it.
    event.target.value = '';
  };

  const removeAttachment = () => {
    setAttachment(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    dragCounterRef.current += 1;
    setIsDragOver(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);

    if (dragCounterRef.current === 0) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    dragCounterRef.current = 0;
    setIsDragOver(false);

    const file = event.dataTransfer.files?.[0];

    if (file) {
      attachFile(file);
    }
  };

  // ==========================================
  // SUBMIT
  // ==========================================

  const handleSubmit = async () => {
    if (isSubmitting || disabled) {
      return;
    }

    const trimmed = body.trim();

    if (trimmed.length < BODY_MIN) {
      reportError(`Message must be at least ${BODY_MIN} characters.`);
      return;
    }

    if (trimmed.length > BODY_MAX) {
      reportError(`Message must be ${BODY_MAX} characters or fewer.`);
      return;
    }

    setIsSubmitting(true);
    clearError();

    try {
      const result = isAdmin
        ? await adminReplyToTicket({
            ticket_id: ticketId,
            body: trimmed,
            is_internal_note: isInternalNote,
            attachment,
          })
        : await replyToTicket({
            ticket_id: ticketId,
            body: trimmed,
            attachment,
          });

      if (!result.success) {
        setError(result.error);
        addError(result.error);
        onError?.(result.error);
        return;
      }

      addSuccess(
        isInternalNote ? 'Internal note added' : 'Reply sent',
      );

      onSent?.(result.message);

      setBody('');
      setAttachment(null);
      setIsInternalNote(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to send reply.';

      setError(message);
      addError(message);
      onError?.(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // KEYBOARD
  // ==========================================

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (
      (event.metaKey || event.ctrlKey) &&
      event.key === 'Enter'
    ) {
      event.preventDefault();
      void handleSubmit();
    }
  };

  // ==========================================
  // CLOSED TICKET
  // ==========================================

  if (disabled) {
    return (
      <div className="flex min-w-0 items-start gap-3 border-t border-border bg-muted/20 px-4 py-4 sm:items-center sm:px-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
          <Lock
            aria-hidden="true"
            className="h-4 w-4 text-muted-foreground"
          />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">
            This conversation is closed
          </p>

          <p className="mt-1 break-words text-xs leading-5 text-muted-foreground">
            Replies are disabled for this ticket.
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <section
      aria-label={isAdmin ? 'Admin reply composer' : 'Reply to ticket'}
      className={cn(
        'w-full min-w-0 border-t border-border bg-background',
        isInternalNote && isAdmin && 'bg-amber-500/[0.025]',
      )}
    >
      <div className="min-w-0 space-y-3 p-3 sm:space-y-4 sm:p-5">
        {/* Internal note banner */}
        {isAdmin && isInternalNote && (
          <div
            className="flex min-w-0 items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-3 text-amber-700 dark:text-amber-400 sm:items-center"
            role="status"
          >
            <Lock
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0"
            />

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold sm:text-sm">
                Internal note enabled
              </p>

              <p className="mt-1 break-words text-[11px] leading-5 opacity-90 sm:text-xs">
                This message is intended for administrators and will not
                notify the user.
              </p>
            </div>
          </div>
        )}

        {/* Attachment preview */}
        {attachment && (
          <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-muted/30 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileImage
                aria-hidden="true"
                className="h-4 w-4"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className="break-all text-xs font-medium text-foreground sm:text-sm"
                title={attachment.name}
              >
                {attachment.name}
              </p>

              <p className="mt-1 text-[11px] text-muted-foreground">
                {(attachment.size / 1024).toFixed(1)} KB
              </p>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={removeAttachment}
              disabled={isSubmitting}
              className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
              aria-label={`Remove attachment ${attachment.name}`}
              title="Remove attachment"
            >
              <X
                aria-hidden="true"
                className="h-4 w-4"
              />
            </Button>
          </div>
        )}

        {/* Composer */}
        <div
          className={cn(
            'group min-w-0 overflow-hidden rounded-xl border bg-background transition-[border-color,box-shadow] duration-200',
            'focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/10',
            isDragOver
              ? 'border-primary bg-primary/[0.03] ring-2 ring-primary/20'
              : 'border-input',
            isInternalNote &&
              isAdmin &&
              'border-amber-500/40 focus-within:border-amber-500/60 focus-within:ring-amber-500/10',
            isSubmitting && 'opacity-80',
          )}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {/* Text input */}
          <Textarea
            id={`reply-body-${ticketId}`}
            value={body}
            onChange={(event) => {
              setBody(event.target.value);

              if (error) {
                clearError();
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              isAdmin && isInternalNote
                ? 'Write an internal note for your team...'
                : isAdmin
                  ? 'Write a reply to the user...'
                  : 'Write your reply...'
            }
            aria-label={
              isAdmin && isInternalNote
                ? 'Internal note'
                : 'Reply message'
            }
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `reply-error-${ticketId}`
                : `reply-hint-${ticketId}`
            }
            rows={4}
            maxLength={BODY_MAX}
            disabled={isSubmitting}
            className={cn(
              'block min-h-28 w-full min-w-0 resize-y rounded-none border-0 bg-transparent px-3.5 py-3.5 text-sm leading-6 shadow-none',
              'placeholder:text-muted-foreground/80',
              'focus-visible:ring-0 focus-visible:ring-offset-0',
              'disabled:cursor-not-allowed disabled:opacity-70',
              'sm:min-h-32 sm:px-4 sm:py-4 sm:text-sm',
              isInternalNote &&
                isAdmin &&
                'placeholder:text-amber-700/70 dark:placeholder:text-amber-400/70',
            )}
          />

          {/* Toolbar */}
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border/70 bg-muted/20 px-2.5 py-2.5 sm:px-3 sm:py-3">
            {/* Left controls */}
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 sm:gap-2">
              <input
                ref={fileInputRef}
                type="file"
                className="sr-only"
                onChange={handleFileChange}
                accept={ACCEPT_STRING}
                aria-label="Choose image attachment"
                tabIndex={-1}
              />

              {/* Attach image */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
                className="h-9 w-9 shrink-0 rounded-lg p-0 text-muted-foreground hover:text-foreground sm:h-9 sm:w-auto sm:gap-2 sm:px-3"
                aria-label="Attach image"
                title="Attach an image"
              >
                <Paperclip
                  aria-hidden="true"
                  className="h-4 w-4"
                />

                <span className="hidden text-xs sm:inline">
                  Attach image
                </span>
              </Button>

              {/* Admin internal note toggle */}
              {isAdmin && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsInternalNote((value) => !value)}
                  disabled={isSubmitting}
                  aria-pressed={isInternalNote}
                  className={cn(
                    'h-9 shrink-0 gap-1.5 rounded-lg px-2.5 text-xs font-medium sm:px-3',
                    isInternalNote
                      ? 'bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-400'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Lock
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                  />

                  <span>Internal note</span>
                </Button>
              )}

              {/* Character count */}
              <span
                className={cn(
                  'ml-1 shrink-0 text-[10px] tabular-nums sm:text-xs',
                  remainingCharacters < BODY_MIN
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-muted-foreground',
                )}
                aria-label={`${body.length} of ${BODY_MAX} characters`}
              >
                {body.length.toLocaleString()}/
                {BODY_MAX.toLocaleString()}
              </span>
            </div>

            {/* Submit */}
            <Button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={isSubmitting || isMessageTooShort}
              size="sm"
              className="h-9 min-w-20 shrink-0 gap-2 rounded-lg px-3.5 text-xs font-semibold sm:min-w-24 sm:px-4 sm:text-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                  />

                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                  />

                  <span>Send reply</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Validation / submission error */}
        {error && (
          <div
            id={`reply-error-${ticketId}`}
            role="alert"
            aria-live="assertive"
            className="flex min-w-0 items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0"
            />

            <p className="min-w-0 break-words text-xs leading-5 sm:text-sm">
              {error}
            </p>
          </div>
        )}

        {/* Keyboard and attachment guidance */}
        <div
          id={`reply-hint-${ticketId}`}
          className="flex min-w-0 flex-col gap-1.5 text-[10px] leading-5 text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:text-xs"
        >
          <p className="min-w-0 break-words">
            Images only · Maximum {MAX_FILE_MB} MB
          </p>

          <p className="min-w-0 break-words sm:text-right">
            Press{' '}
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium text-foreground">
              Ctrl
            </kbd>
            {' / '}
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium text-foreground">
              ⌘
            </kbd>
            {' + '}
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium text-foreground">
              Enter
            </kbd>
            {' '}to send
          </p>
        </div>
      </div>
    </section>
  );
}
