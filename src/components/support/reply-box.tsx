// src/components/support/reply-box.tsx
//
// Client component: reply composer for support tickets.
//
// Two usage modes:
//   1. User mode (default) — sends a public reply via reply-to-ticket.ts
//   2. Admin mode (isAdmin=true) — sends via admin-reply-to-ticket.ts,
//      with an "internal note" toggle for admin-only messages
//
// Used by:
//   - src/components/support/ticket-thread.tsx (File #21) — user mode
//   - src/components/admin/support/ticket-detail.tsx (File #27) — admin mode
//
// Features:
//   - Textarea with min/max validation (mirrors Zod schema from File #3)
//   - Attachment (image only, 5MB) — reuses drag-drop UX from ticket-form
//   - Submit button disabled during flight
//   - Optimistic append on success (parent decides how to handle)
//   - Error display inline + via toast
//   - Internal note toggle (admin only) with distinct visual treatment
//
// No data fetching — pure composition + submission.
// Server action handles validation, auth, DB writes.

'use client';

import { useState, useRef } from 'react';
import {
  Send,
  Loader2,
  AlertCircle,
  Paperclip,
  X,
  FileText,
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
  /** Optional: override the default reply action */
  onSent?: (message: SupportMessage) => void;
  onError?: (error: string) => void;
  /** Admin mode — uses adminReplyToTicket action + internal note toggle */
  isAdmin?: boolean;
  /** Disable the reply box (e.g. ticket is closed) */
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

  const [body, setBody] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // ==========================================
  // ATTACHMENT HANDLING
  // ==========================================

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
      return `File must be ${MAX_FILE_MB} MB or smaller`;
    }
    if (!(ALLOWED_ATTACHMENT_MIMES as readonly string[]).includes(file.type)) {
      return 'Please upload a JPEG, PNG, WebP, or GIF image';
    }
    return null;
  };

  const attachFile = (file: File) => {
    const fileError = validateFile(file);
    if (fileError) {
      setError(fileError);
      addError(fileError);
      return;
    }
    setAttachment(file);
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) attachFile(file);
  };

  const removeAttachment = () => {
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) attachFile(file);
  };

  // ==========================================
  // SUBMIT
  // ==========================================

  const handleSubmit = async () => {
    if (isSubmitting || disabled) return;

    const trimmed = body.trim();
    if (trimmed.length < BODY_MIN) {
      const msg = `Message must be at least ${BODY_MIN} characters`;
      setError(msg);
      addError(msg);
      return;
    }
    if (trimmed.length > BODY_MAX) {
      const msg = `Message must be ${BODY_MAX} characters or fewer`;
      setError(msg);
      addError(msg);
      return;
    }

    setIsSubmitting(true);
    setError(null);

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

      // Success
      addSuccess(
        isInternalNote ? 'Internal note added' : 'Reply sent',
      );
      onSent?.(result.message);

      // Reset
      setBody('');
      setAttachment(null);
      setIsInternalNote(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to send reply';
      setError(msg);
      addError(msg);
      onError?.(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Keyboard: Cmd/Ctrl + Enter to submit
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  if (disabled) {
    return (
      <div className="p-4 text-center text-[11px] text-muted-foreground">
        This ticket is closed — you can no longer reply.
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4">
      {/* Internal note banner (admin only, when toggled) */}
      {isAdmin && isInternalNote && (
        <div className="mb-2 flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-[10px] font-medium">
          <Lock className="h-3 w-3" />
          Internal note — visible only to admins, will not notify the user
        </div>
      )}

      {/* Attachment preview row */}
      {attachment && (
        <div className="mb-2 flex items-center justify-between gap-2 px-2 py-1.5 rounded-md bg-muted/40 border text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span className="truncate">{attachment.name}</span>
            <span className="text-[10px] text-muted-foreground shrink-0">
              ({(attachment.size / 1024).toFixed(1)} KB)
            </span>
          </div>
          <button
            type="button"
            onClick={removeAttachment}
            className="p-1 hover:bg-muted rounded shrink-0"
            aria-label="Remove attachment"
          >
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
      )}

      {/* Drop zone + textarea */}
      <div
        className={cn(
          'rounded-lg border bg-background transition-all',
          isDragOver
            ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
            : 'border-input',
          isAdmin && isInternalNote && 'border-amber-500/40 bg-amber-500/5',
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Textarea
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            isAdmin && isInternalNote
              ? 'Add an internal note (only admins will see this)...'
              : isAdmin
                ? 'Type your reply to the user...'
                : 'Type your reply...'
          }
          rows={3}
          maxLength={BODY_MAX}
          disabled={isSubmitting}
          className={cn(
            'resize-none border-0 bg-transparent focus-visible:ring-0 text-xs min-h-[80px] shadow-none',
            isAdmin && isInternalNote && 'placeholder:text-amber-600/70',
          )}
        />

        {/* Toolbar */}
        <div className="flex items-center justify-between gap-2 px-2 pb-2 border-t border-input/50">
          <div className="flex items-center gap-1">
            {/* Attach */}
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept={ACCEPT_STRING}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
              className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
              aria-label="Attach image"
            >
              <Paperclip className="h-3.5 w-3.5" />
            </Button>

            {/* Internal note toggle (admin only) */}
            {isAdmin && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsInternalNote((v) => !v)}
                disabled={isSubmitting}
                className={cn(
                  'h-7 px-2 text-[10px] gap-1 font-medium',
                  isInternalNote
                    ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Lock className="h-3 w-3" />
                <span className="hidden sm:inline">Internal</span>
              </Button>
            )}

            {/* Char counter */}
            <span className="text-[10px] text-muted-foreground ml-1">
              {body.length}/{BODY_MAX}
            </span>
          </div>

          {/* Send button */}
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || body.trim().length < BODY_MIN}
            size="sm"
            className="h-8 gap-1.5 text-[11px] font-semibold px-3"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                Sending
              </>
            ) : (
              <>
                <Send className="h-3 w-3" />
                Send
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <p className="text-[10px] text-destructive mt-1.5 flex items-center gap-1">
          <AlertCircle className="h-3 w-3 shrink-0" />
          {error}
        </p>
      )}

      {/* Hint */}
      <p className="text-[10px] text-muted-foreground mt-1.5 text-right">
        Press <kbd className="px-1 py-0.5 rounded bg-muted border text-[9px]">⌘/Ctrl + Enter</kbd> to send
      </p>
    </div>
  );
}
