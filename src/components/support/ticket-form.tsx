// src/components/support/ticket-form.tsx
//
// Responsive support ticket creation form.
//
// Preserves existing:
// - createTicket server action and payload
// - Authentication provider
// - Toast provider
// - Inquiry types and priority options
// - Attachment MIME and size restrictions
// - Validation limits
// - Ticket success response
//
// UI improvements:
// - Responsive mobile, tablet and desktop layouts
// - Accessible field errors and status announcements
// - Responsive attachment uploader
// - Improved loading and success states
// - Consistent input styling
// - Long-content overflow protection

'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Loader2,
  ShieldCheck,
  CheckCircle,
  User,
  Mail,
  ArrowRight,
  ImagePlus,
  MessageSquare,
  ChevronDown,
  FileText,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { createTicket } from '@/lib/actions/support/create-ticket';

import {
  INQUIRY_TYPES,
  INQUIRY_TYPE_LABELS,
  MAX_ATTACHMENT_SIZE_BYTES,
  ALLOWED_ATTACHMENT_MIMES,
  type CreateTicketInput,
  type InquiryType,
  type TicketPriority,
} from '@/types/support';

// =============================================
// TYPES
// =============================================

interface FormState {
  inquiry_type: InquiryType;
  subject: string;
  message: string;
  priority: TicketPriority;
  attachment: File | null;
}

interface FormErrors {
  subject?: string;
  message?: string;
  attachment?: string;
  _general?: string;
}

// =============================================
// CONSTANTS
// =============================================

const ACCEPT_STRING = ALLOWED_ATTACHMENT_MIMES.join(',');
const MAX_FILE_MB = MAX_ATTACHMENT_SIZE_BYTES / 1024 / 1024;

const MESSAGE_MIN = 15;
const MESSAGE_MAX = 10000;

const SUBJECT_MIN = 3;
const SUBJECT_MAX = 200;

const INITIAL_FORM: FormState = {
  inquiry_type: 'evaluator',
  subject: '',
  message: '',
  priority: 'normal',
  attachment: null,
};

// =============================================
// REUSABLE FIELD ERROR
// =============================================

function FieldError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-2 flex min-w-0 items-start gap-2 text-xs leading-5 text-destructive"
    >
      <AlertCircle
        aria-hidden="true"
        className="mt-0.5 h-3.5 w-3.5 shrink-0"
      />

      <span className="min-w-0 break-words">{message}</span>
    </p>
  );
}

// =============================================
// REUSABLE FIELD LABEL
// =============================================

function FieldLabel({
  htmlFor,
  children,
  optional = false,
}: {
  htmlFor: string;
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-foreground"
    >
      <span>{children}</span>

      {optional ? (
        <span className="text-xs font-normal text-muted-foreground">
          Optional
        </span>
      ) : (
        <span
          aria-label="required"
          className="text-destructive"
        >
          *
        </span>
      )}
    </label>
  );
}

// =============================================
// COMPONENT
// =============================================

export default function TicketForm() {
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<{
    id: string;
    ticketNumber: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);

  const subjectLength = formData.subject.length;
  const messageLength = formData.message.length;

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    null;

  const displayEmail = user?.email || null;

  // =============================================
  // FIELD HANDLERS
  // =============================================

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === 'subject' || name === 'message') {
      setErrors((previous) => ({
        ...previous,
        [name]: undefined,
        _general: undefined,
      }));
    }
  };

  // =============================================
  // ATTACHMENT HANDLING
  // =============================================

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
      return `File must be ${MAX_FILE_MB} MB or smaller.`;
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
      setErrors((previous) => ({
        ...previous,
        attachment: fileError,
      }));

      addError(fileError);
      return;
    }

    setFormData((previous) => ({
      ...previous,
      attachment: file,
    }));

    setErrors((previous) => ({
      ...previous,
      attachment: undefined,
      _general: undefined,
    }));
  };

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (file) {
      attachFile(file);
    }

    // Permit choosing the same file again after removal.
    event.target.value = '';
  };

  const removeAttachment = () => {
    setFormData((previous) => ({
      ...previous,
      attachment: null,
    }));

    setErrors((previous) => ({
      ...previous,
      attachment: undefined,
    }));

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

  // =============================================
  // VALIDATION
  // =============================================

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!subject) {
      newErrors.subject = 'Subject is required.';
    } else if (subject.length < SUBJECT_MIN) {
      newErrors.subject = `Subject must contain at least ${SUBJECT_MIN} characters.`;
    } else if (subject.length > SUBJECT_MAX) {
      newErrors.subject = `Subject must contain no more than ${SUBJECT_MAX} characters.`;
    }

    if (!message) {
      newErrors.message = 'Message is required.';
    } else if (message.length < MESSAGE_MIN) {
      newErrors.message = `Please provide more detail. At least ${MESSAGE_MIN} characters are required.`;
    } else if (message.length > MESSAGE_MAX) {
      newErrors.message = `Message must contain no more than ${MESSAGE_MAX} characters.`;
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // =============================================
  // SUBMIT
  // =============================================

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    setErrors((previous) => ({
      ...previous,
      _general: undefined,
    }));

    try {
      const payload: CreateTicketInput = {
        subject: formData.subject.trim(),
        message: formData.message.trim(),
        inquiry_type: formData.inquiry_type,
        priority: formData.priority,
        attachment: formData.attachment,
      };

      const result = await createTicket(payload);

      if (!result.success) {
        setErrors((previous) => ({
          ...previous,
          _general: result.error,
        }));

        addError(result.error);
        return;
      }

      setCreatedTicket({
        id: result.ticketId,
        ticketNumber: result.ticketNumber,
      });

      addSuccess(`Ticket ${result.ticketNumber} created successfully`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to create your support ticket. Please try again.';

      setErrors((previous) => ({
        ...previous,
        _general: message,
      }));

      addError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // =============================================
  // RESET
  // =============================================

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setErrors({});
    setCreatedTicket(null);
    setIsDragOver(false);
    dragCounterRef.current = 0;

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // =============================================
  // SUCCESS VIEW
  // =============================================

  if (createdTicket) {
    return (
      <section
        aria-labelledby="ticket-success-title"
        className="w-full min-w-0 overflow-hidden rounded-2xl border border-emerald-500/20 bg-card shadow-sm"
      >
        <div className="flex flex-col items-center px-4 py-8 text-center sm:px-8 sm:py-12 lg:px-12">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 sm:h-20 sm:w-20">
            <CheckCircle
              aria-hidden="true"
              className="h-8 w-8 sm:h-10 sm:w-10"
            />
          </div>

          <div className="mt-5 max-w-lg">
            <h2
              id="ticket-success-title"
              className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
            >
              Ticket created successfully
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              Your request has been received. Our support team will review
              your message and respond through your AI Seeker account.
            </p>
          </div>

          <div className="mt-6 w-full max-w-sm rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4 sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Your ticket reference
            </p>

            <p className="mt-2 break-all font-mono text-xl font-bold tracking-wide text-foreground sm:text-2xl">
              {createdTicket.ticketNumber}
            </p>

            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Keep this reference for your records.
            </p>
          </div>

          <div className="mt-7 flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <Button
              asChild
              className="h-11 w-full gap-2 sm:flex-1"
            >
              <Link href={`/dashboard/support/${createdTicket.id}`}>
                View conversation
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4"
                />
              </Link>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={resetForm}
              className="h-11 w-full sm:flex-1"
            >
              Create another ticket
            </Button>
          </div>
        </div>
      </section>
    );
  }

  // =============================================
  // FORM VIEW
  // =============================================

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Create support ticket"
      className="w-full min-w-0 space-y-6 overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm sm:space-y-7 sm:p-6 md:p-8"
    >
      {/* Identity */}
      {(displayName || displayEmail) && (
        <div className="flex min-w-0 items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-3 sm:items-center sm:p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
            <User
              aria-hidden="true"
              className="h-5 w-5"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Submitting as
            </p>

            <p className="mt-1 break-words text-sm font-semibold text-foreground">
              {displayName ?? 'Signed-in user'}
            </p>

            {displayEmail && (
              <p className="mt-1 flex min-w-0 items-start gap-1.5 break-all text-xs leading-5 text-muted-foreground">
                <Mail
                  aria-hidden="true"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                />
                <span className="min-w-0">{displayEmail}</span>
              </p>
            )}
          </div>

          <ShieldCheck
            aria-hidden="true"
            className="mt-1 h-4 w-4 shrink-0 text-emerald-500 sm:mt-0"
          />
        </div>
      )}

      {/* Inquiry category */}
      <div className="min-w-0 space-y-2">
        <FieldLabel htmlFor="inquiry_type">
          Inquiry category
        </FieldLabel>

        <div className="relative">
          <select
            id="inquiry_type"
            name="inquiry_type"
            value={formData.inquiry_type}
            onChange={handleChange}
            disabled={isSubmitting}
            className={cn(
              'h-11 w-full min-w-0 appearance-none rounded-lg border border-input bg-background px-3 pr-10 text-sm text-foreground shadow-sm transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              'disabled:cursor-not-allowed disabled:opacity-60',
            )}
          >
            {INQUIRY_TYPES.map((type) => (
              <option key={type} value={type}>
                {INQUIRY_TYPE_LABELS[type]}
              </option>
            ))}
          </select>

          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
      </div>

      {/* Subject */}
      <div className="min-w-0 space-y-2">
        <FieldLabel htmlFor="subject">
          Subject
        </FieldLabel>

        <Input
          id="subject"
          name="subject"
          type="text"
          autoComplete="off"
          placeholder="Briefly summarize your issue"
          value={formData.subject}
          onChange={handleChange}
          maxLength={SUBJECT_MAX}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={
            errors.subject ? 'ticket-subject-error' : undefined
          }
          className={cn(
            'h-11 min-w-0 rounded-lg px-3 text-sm shadow-sm',
            errors.subject &&
              'border-destructive focus-visible:ring-destructive',
          )}
        />

        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
          <FieldError
            id="ticket-subject-error"
            message={errors.subject}
          />

          {!errors.subject && (
            <span className="ml-auto text-[11px] tabular-nums text-muted-foreground">
              {subjectLength}/{SUBJECT_MAX}
            </span>
          )}
        </div>
      </div>

      {/* Message */}
      <div className="min-w-0 space-y-2">
        <FieldLabel htmlFor="message">
          Message details
        </FieldLabel>

        <Textarea
          id="message"
          name="message"
          placeholder="Describe the issue, what you were trying to do, and any error messages you encountered..."
          value={formData.message}
          onChange={handleChange}
          rows={6}
          maxLength={MESSAGE_MAX}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message
              ? 'ticket-message-error ticket-message-counter'
              : 'ticket-message-counter'
          }
          className={cn(
            'min-h-36 w-full min-w-0 resize-y rounded-lg px-3 py-3 text-sm leading-6 shadow-sm',
            errors.message &&
              'border-destructive focus-visible:ring-destructive',
          )}
        />

        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
          <FieldError
            id="ticket-message-error"
            message={errors.message}
          />

          <p
            id="ticket-message-counter"
            className={cn(
              'ml-auto shrink-0 text-[11px] tabular-nums',
              messageLength > 0 && messageLength < MESSAGE_MIN
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-muted-foreground',
            )}
          >
            {messageLength.toLocaleString()}/
            {MESSAGE_MAX.toLocaleString()} characters
            <span className="hidden sm:inline">
              {' '}
              · Minimum {MESSAGE_MIN}
            </span>
          </p>
        </div>
      </div>

      {/* Priority */}
      <div className="min-w-0 space-y-2">
        <FieldLabel htmlFor="priority" optional>
          Priority
        </FieldLabel>

        <div className="relative">
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            disabled={isSubmitting}
            className={cn(
              'h-11 w-full min-w-0 appearance-none rounded-lg border border-input bg-background px-3 pr-10 text-sm text-foreground shadow-sm transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              'disabled:cursor-not-allowed disabled:opacity-60',
            )}
          >
            <option value="normal">Normal</option>
            <option value="urgent">Urgent — Critical issue</option>
          </select>

          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>

        <p className="text-xs leading-5 text-muted-foreground">
          Select urgent only when the issue requires immediate attention.
        </p>
      </div>

      {/* Attachment */}
      <div className="min-w-0 space-y-2">
        <FieldLabel htmlFor="ticket-attachment" optional>
          Screenshot or image
        </FieldLabel>

        <input
          ref={fileInputRef}
          id="ticket-attachment"
          type="file"
          className="sr-only"
          onChange={handleFileChange}
          accept={ACCEPT_STRING}
          disabled={isSubmitting}
        />

        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'min-w-0 rounded-xl border-2 border-dashed transition-colors duration-200',
            isDragOver
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50',
            formData.attachment &&
              'border-emerald-500/40 bg-emerald-500/[0.03]',
            errors.attachment && 'border-destructive/60',
          )}
        >
          {formData.attachment ? (
            <div className="flex min-w-0 items-center gap-3 p-3 sm:p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <FileText
                  aria-hidden="true"
                  className="h-5 w-5"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p
                  title={formData.attachment.name}
                  className="break-all text-sm font-medium text-foreground"
                >
                  {formData.attachment.name}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {(formData.attachment.size / 1024).toFixed(1)} KB
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={removeAttachment}
                disabled={isSubmitting}
                aria-label={`Remove ${formData.attachment.name}`}
                className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
              >
                <X
                  aria-hidden="true"
                  className="h-4 w-4"
                />
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
              className={cn(
                'flex min-h-36 w-full min-w-0 flex-col items-center justify-center gap-3 rounded-lg px-4 py-6 text-center',
                'transition-colors hover:bg-muted/30',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                'disabled:cursor-not-allowed disabled:opacity-60',
              )}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
                <ImagePlus
                  aria-hidden="true"
                  className="h-5 w-5"
                />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  <span className="text-primary">
                    Choose an image
                  </span>
                  <span className="hidden sm:inline">
                    {' '}
                    or drag it here
                  </span>
                </p>

                <p className="mt-1.5 break-words text-xs leading-5 text-muted-foreground">
                  JPEG, PNG, WebP, or GIF
                  <span className="block">
                    Maximum file size: {MAX_FILE_MB} MB
                  </span>
                </p>
              </div>
            </button>
          )}
        </div>

        <FieldError
          id="ticket-attachment-error"
          message={errors.attachment}
        />
      </div>

      {/* General submission error */}
      {errors._general && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex min-w-0 items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-destructive sm:p-4"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />

          <div className="min-w-0">
            <p className="text-sm font-semibold">
              Unable to create ticket
            </p>

            <p className="mt-1 break-words text-xs leading-5 sm:text-sm">
              {errors._general}
            </p>
          </div>
        </div>
      )}

      {/* Submit */}
      <div className="space-y-4 border-t border-border/70 pt-5 sm:pt-6">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full gap-2 rounded-lg text-sm font-semibold shadow-sm transition-all"
        >
          {isSubmitting ? (
            <>
              <Loader2
                aria-hidden="true"
                className="h-4 w-4 animate-spin"
              />
              Creating your ticket...
            </>
          ) : (
            <>
              <MessageSquare
                aria-hidden="true"
                className="h-4 w-4"
              />
              Submit support ticket
              <ArrowRight
                aria-hidden="true"
                className="ml-auto h-4 w-4"
              />
            </>
          )}
        </Button>

        <div className="flex min-w-0 items-start justify-center gap-2 text-center">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
          />

          <p className="max-w-lg text-[11px] leading-5 text-muted-foreground sm:text-xs">
            Your ticket is associated with your signed-in account.
            Attachments are subject to our support system's access controls.
          </p>
        </div>
      </div>
    </form>
  );
}
