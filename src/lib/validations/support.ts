// src/lib/validations/support.ts
//
// Zod validation schemas for the support ticket system.
//
// Conventions match src/lib/validations/country.ts:
//   - safeParse(...) is used in actions, never parse(...)
//   - Errors surface via validated.error.issues[0]?.message
//   - Schemas exported as `<domain>Schema`
//
// Attachment validation is done HERE for the file's *shape* (size,
// MIME type) — actual upload happens in the action, which also
// re-validates server-side (defense in depth).

import { z } from 'zod';
import {
  INQUIRY_TYPES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  ALLOWED_ATTACHMENT_MIMES,
  MAX_ATTACHMENT_SIZE_BYTES,
} from '@/types/support';

// ============================================================
// Shared field validators
// ============================================================

const subjectField = z
  .string()
  .trim()
  .min(3, 'Subject must be at least 3 characters')
  .max(200, 'Subject must be at most 200 characters');

const messageBodyField = z
  .string()
  .trim()
  .min(15, 'Please provide a detailed description (min 15 characters)')
  .max(10000, 'Message is too long (max 10,000 characters)');

/**
 * Attachment validation — accepts a File from the browser or null.
 *
 * Zod v3 does not have native File validation; we use .refine().
 * In server actions, the File object arrives as a Web File (Node 18+).
 */
const attachmentField = z
  .instanceof(File)
  .nullable()
  .optional()
  .refine(
    (file) => {
      if (!file) return true;
      return file.size <= MAX_ATTACHMENT_SIZE_BYTES;
    },
    { message: `Attachment must be ${MAX_ATTACHMENT_SIZE_BYTES / 1024 / 1024} MB or smaller` },
  )
  .refine(
    (file) => {
      if (!file) return true;
      return (ALLOWED_ATTACHMENT_MIMES as readonly string[]).includes(file.type);
    },
    { message: 'Attachment must be a JPEG, PNG, WebP, or GIF image' },
  );

// ============================================================
// Create ticket
// ============================================================

export const createTicketSchema = z.object({
  subject: subjectField,
  message: messageBodyField,
  inquiry_type: z.enum(INQUIRY_TYPES),
  priority: z.enum(TICKET_PRIORITIES).default('normal'),
  attachment: attachmentField,
});

export type CreateTicketFormData = z.infer<typeof createTicketSchema>;

// ============================================================
// Reply to ticket (user side)
// ============================================================

export const userReplySchema = z.object({
  ticket_id: z.string().uuid('Invalid ticket ID'),
  body: messageBodyField,
  attachment: attachmentField,
});

export type UserReplyFormData = z.infer<typeof userReplySchema>;

// ============================================================
// Reply to ticket (admin side)
// ============================================================

export const adminReplySchema = z.object({
  ticket_id: z.string().uuid('Invalid ticket ID'),
  body: messageBodyField,
  is_internal_note: z.boolean().default(false),
  attachment: attachmentField,
});

export type AdminReplyFormData = z.infer<typeof adminReplySchema>;

// ============================================================
// Update status
// ============================================================

export const updateTicketStatusSchema = z.object({
  ticket_id: z.string().uuid('Invalid ticket ID'),
  status: z.enum(TICKET_STATUSES),
});

export type UpdateTicketStatusFormData = z.infer<
  typeof updateTicketStatusSchema
>;

// ============================================================
// Update priority
// ============================================================

export const updateTicketPrioritySchema = z.object({
  ticket_id: z.string().uuid('Invalid ticket ID'),
  priority: z.enum(TICKET_PRIORITIES),
});

export type UpdateTicketPriorityFormData = z.infer<
  typeof updateTicketPrioritySchema
>;

// ============================================================
// Assign ticket
// ============================================================

export const assignTicketSchema = z.object({
  ticket_id: z.string().uuid('Invalid ticket ID'),
  /** null = unassign */
  assigned_to: z.string().uuid('Invalid admin ID').nullable(),
});

export type AssignTicketFormData = z.infer<typeof assignTicketSchema>;
