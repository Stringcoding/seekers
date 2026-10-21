// src/components/support/ticket-form.tsx
//
// Client component: create a new support ticket.
//
// Used by: /dashboard/support/new (File #24)
//
// Reuses the visual pattern from /contact (Step E verified):
//   - Lucide icons
//   - Drag-drop attachment zone with preview
//   - Inline field errors with AlertCircle
//   - Success card replaces the form
//   - Brand colors (primary, emerald for success, amber for warning)
//
// Identity (name, email) is NOT collected — retrieved server-side
// by create-ticket.ts from the authenticated session.
//
// Attachment constraints enforced client-side here AND server-side
// in create-ticket.ts (defense in depth). Bucket also enforces
// size and MIME (Step A audit).
//
// Ticket number format is NOT pre-announced. It only appears on
// the success card, populated from the actual server response.
//
// Duplicate-submission prevention:
//   - `isSubmitting` state disables the submit button
//   - The button re-enables only after the promise settles
//   - Idempotency is not guaranteed across browser retries, but
//     for a user hitting "submit" twice by mistake, the second
//     submission will be caught by the disable state.

'use client';

import { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Paperclip,
  X,
  Loader2,
  Send,
  FileText,
  Shield,
  CheckCircle,
  User,
  Mail,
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
// COMPONENT
// =============================================

export default function TicketForm() {
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [charCount, setCharCount] = useState(0);

  // Success state
  const [createdTicket, setCreatedTicket] = useState<{
    id: string;
    ticketNumber: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // User display name from auth metadata (server-side is the source
  // of truth; this is only for the "Submitting as" label)
  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    null;
  const displayEmail = user?.email || null;

  // =============================================
  // FIELD HANDLERS
  // =============================================

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (name === 'message') setCharCount(value.length);
  };

  // =============================================
  // ATTACHMENT HANDLING
  // =============================================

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
    const error = validateFile(file);
    if (error) {
      setErrors((prev) => ({ ...prev, attachment: error }));
      addError(error);
      return;
    }
    setFormData((prev) => ({ ...prev, attachment: file }));
    setErrors((prev) => ({ ...prev, attachment: undefined }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) attachFile(file);
  };

  const removeAttachment = () => {
    setFormData((prev) => ({ ...prev, attachment: null }));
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

  // =============================================
  // VALIDATION
  // =============================================

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    } else if (formData.subject.trim().length < SUBJECT_MIN) {
      newErrors.subject = `Subject must be at least ${SUBJECT_MIN} characters`;
    } else if (formData.subject.trim().length > SUBJECT_MAX) {
      newErrors.subject = `Subject must be ${SUBJECT_MAX} characters or fewer`;
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < MESSAGE_MIN) {
      newErrors.message = `Please provide a detailed description (min ${MESSAGE_MIN} characters)`;
    } else if (formData.message.trim().length > MESSAGE_MAX) {
      newErrors.message = `Message must be ${MESSAGE_MAX} characters or fewer`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // =============================================
  // SUBMIT
  // =============================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors((prev) => ({ ...prev, _general: undefined }));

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
        setErrors((prev) => ({ ...prev, _general: result.error }));
        addError(result.error);
        return;
      }

      // Show the success card with the actual ticket number
      setCreatedTicket({
        id: result.ticketId,
        ticketNumber: result.ticketNumber,
      });
      addSuccess(`Ticket ${result.ticketNumber} created successfully`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to create ticket';
      setErrors((prev) => ({ ...prev, _general: message }));
      addError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setErrors({});
    setCharCount(0);
    setCreatedTicket(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // =============================================
  // SUCCESS VIEW
  // =============================================

  if (createdTicket) {
    return (
      <div className="p-6 sm:p-8 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-5">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
            <CheckCircle className="h-7 w-7" />
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground">
              Your support ticket has been created!
            </h2>
            <p className="text-xs text-muted-foreground">
              Your request has been received successfully.
            </p>
          </div>

          <div className="bg-background/50 border border-emerald-500/20 rounded-lg p-4 inline-block">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1">
              Ticket Number
            </p>
            <p className="text-lg font-mono font-bold text-primary">
              {createdTicket.ticketNumber}
            </p>
          </div>

          <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
            Our support team has been notified. You can view your ticket, send
            additional messages, and follow responses directly through your AI
            Seeker account.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <Button asChild className="flex-1 gap-2 text-xs font-bold h-10">
            <Link href={`/dashboard/support/${createdTicket.id}`}>
              View Ticket
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={resetForm}
            className="flex-1 text-xs h-10"
          >
            Create Another Ticket
          </Button>
        </div>
      </div>
    );
  }

  // =============================================
  // FORM VIEW
  // =============================================

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 sm:p-8 rounded-xl bg-background border space-y-5 shadow-xs"
      noValidate
    >
      {/* Submitting as (identity read-only) */}
      {(displayName || displayEmail) && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50 text-xs">
          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-foreground truncate">
              {displayName ?? 'Signed in'}
            </div>
            {displayEmail && (
              <div className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
                <Mail className="h-3 w-3" />
                {displayEmail}
              </div>
            )}
          </div>
          <span className="text-[10px] text-muted-foreground font-medium whitespace-nowrap">
            Submitting as
          </span>
        </div>
      )}

      {/* Inquiry type */}
      <div>
        <label className="block text-xs font-semibold mb-1.5 text-foreground">
          Inquiry Category <span className="text-destructive">*</span>
        </label>
        <select
          name="inquiry_type"
          value={formData.inquiry_type}
          onChange={handleChange}
          className="w-full text-xs h-9 rounded-md border border-input bg-background px-3 py-1 shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          {INQUIRY_TYPES.map((type) => (
            <option key={type} value={type}>
              {INQUIRY_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>

      {/* Subject */}
      <div>
        <label
          htmlFor="subject"
          className="block text-xs font-semibold mb-1.5 text-foreground"
        >
          Subject <span className="text-destructive">*</span>
        </label>
        <Input
          id="subject"
          name="subject"
          placeholder="Brief summary of your issue"
          value={formData.subject}
          onChange={handleChange}
          maxLength={SUBJECT_MAX}
          className={cn('text-xs h-9', errors.subject && 'border-destructive')}
        />
        {errors.subject && (
          <p className="text-[11px] text-destructive mt-1 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" /> {errors.subject}
          </p>
        )}
      </div>

      {/* Message */}
      <div>
        <label
          htmlFor="message"
          className="block text-xs font-semibold mb-1.5 text-foreground"
        >
          Message Details <span className="text-destructive">*</span>
        </label>
        <Textarea
          id="message"
          name="message"
          placeholder="Please describe your issue in as much detail as possible..."
          value={formData.message}
          onChange={handleChange}
          rows={6}
          maxLength={MESSAGE_MAX}
          className={cn(
            'text-xs min-h-[120px]',
            errors.message && 'border-destructive',
          )}
        />
        {errors.message ? (
          <p className="text-[11px] text-destructive mt-1 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" /> {errors.message}
          </p>
        ) : (
          <div className="text-[10px] text-muted-foreground mt-1 text-right">
            {charCount} / {MESSAGE_MAX} characters (min {MESSAGE_MIN})
          </div>
        )}
      </div>

      {/* Priority */}
      <div>
        <label
          htmlFor="priority"
          className="block text-xs font-semibold mb-1.5 text-foreground"
        >
          Priority
        </label>
        <select
          name="priority"
          value={formData.priority}
          onChange={handleChange}
          className="w-full text-xs h-9 rounded-md border border-input bg-background px-3 py-1 shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="normal">Normal</option>
          <option value="urgent">Urgent — Critical Issue</option>
        </select>
      </div>

      {/* Attachment */}
      <div>
        <label className="block text-xs font-semibold mb-1.5 text-foreground">
          Attachment (Optional)
        </label>
        <div
          className={cn(
            'relative border-2 border-dashed rounded-lg p-4 text-center transition-all cursor-pointer',
            isDragOver
              ? 'border-primary bg-primary/5'
              : 'border-muted-foreground/30 hover:border-primary/50',
            formData.attachment && 'border-emerald-500/50 bg-emerald-500/5',
            errors.attachment && 'border-destructive/50',
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept={ACCEPT_STRING}
          />
          {formData.attachment ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs min-w-0">
                <FileText className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="truncate">{formData.attachment.name}</span>
                <span className="text-[10px] text-muted-foreground shrink-0">
                  ({(formData.attachment.size / 1024).toFixed(1)} KB)
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeAttachment();
                }}
                className="p-1 hover:bg-muted rounded shrink-0"
                aria-label="Remove attachment"
              >
                <X className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Paperclip className="h-4 w-4" />
              <span>Drop image here or click to upload</span>
              <span className="text-[10px]">
                (JPEG, PNG, WebP, GIF — max {MAX_FILE_MB} MB)
              </span>
            </div>
          )}
        </div>
        {errors.attachment && (
          <p className="text-[11px] text-destructive mt-1 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" /> {errors.attachment}
          </p>
        )}
      </div>

      {/* General error */}
      {errors._general && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errors._general}</span>
        </div>
      )}

      {/* Submit */}
      <Button
        type="submit"
        className="w-full gap-2 text-xs font-bold h-10"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Creating ticket...
          </>
        ) : (
          <>
            <Send className="h-3.5 w-3.5" />
            Submit Ticket
          </>
        )}
      </Button>

      <p className="text-[11px] text-muted-foreground text-center flex items-center justify-center gap-1 pt-1">
        <Shield className="h-3 w-3 text-emerald-500" />
        Your message is encrypted and only visible to our support team.
      </p>
    </form>
  );
}
