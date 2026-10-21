// src/types/support.ts
//
// Type definitions for the support ticket system.
//
// These mirror the database schema exactly:
//   - public.contact_messages       (extended)
//   - public.contact_message_replies (new, from our migration)
//   - storage.objects in support-attachments bucket
//
// All field names match the DB column names 1:1 so that
// `as SupportTicket` casts on Supabase results are correct.
//
// No runtime logic here — types only.

// ============================================================
// Enums (as const — usable as types AND values)
// ============================================================

/** Allowed values in contact_messages.status (DB CHECK constraint). */
export const TICKET_STATUSES = [
  'pending',
  'in_progress',
  'resolved',
  'closed',
] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

/** Allowed values in contact_messages.priority (DB CHECK constraint). */
export const TICKET_PRIORITIES = ['normal', 'urgent'] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

/**
 * Inquiry categories. These MUST match the values used by
 * the public /contact form so admin filters stay consistent.
 * Source: src/app/(public)/contact/contact-content.tsx (INQUIRY_TYPES)
 */
export const INQUIRY_TYPES = [
  'evaluator',
  'partner',
  'academy',
  'technical',
  'payout',
  'general',
] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

/**
 * Sender roles for contact_message_replies.
 * Matches DB CHECK constraint on sender_role.
 */
export const SENDER_ROLES = ['user', 'admin', 'system'] as const;
export type SenderRole = (typeof SENDER_ROLES)[number];

// ============================================================
// Attachment metadata
// ============================================================

/**
 * Attachment info as stored on a reply row.
 * The actual file lives in the private `support-attachments` bucket.
 * `attachment_url` is the storage path (not a public URL).
 */
export interface AttachmentMeta {
  /** Storage path: `{user_id}/{ticket_id}/{filename}` */
  url: string;
  /** Original filename shown to the user */
  name: string;
  /** File size in bytes */
  size: number;
  /** MIME type: image/jpeg | image/png | image/webp | image/gif */
  mime: string;
}

// ============================================================
// Core row types (mirror DB columns exactly)
// ============================================================

/**
 * A support ticket row from public.contact_messages.
 * Only support-relevant fields are typed here; the table has
 * additional legacy columns (response, responded_by, etc.)
 * that the support UI does not touch.
 */
export interface SupportTicket {
  id: string;
  ticket_number: string;
  user_id: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiry_type: string;
  priority: TicketPriority;
  status: TicketStatus;

  /** Extended columns from our migration */
  assigned_to: string | null;
  last_message_at: string | null;
  closed_at: string | null;
  user_last_read_at: string | null;
  admin_last_read_at: string string | null;

  /** Legacy single-reply fields (kept for compat, not used in support UI) */
  response: string | null;
  responded_by: string | null;
  responded_at: string | null;

  /** Legacy attachment (unused in new flow — replies carry attachments) */
  attachment_url: string | null;

  /** Context */
  country: string | null;
  user_agent: string | null;

  /** Timestamps */
  created_at: string;
  updated_at: string;
}

/**
 * A single message in a ticket thread, from public.contact_message_replies.
 */
export interface SupportMessage {
  id: string;
  ticket_id: string;
  sender_id: string | null;
  sender_role: SenderRole;
  body: string;

  /** Attachment metadata (all null if no attachment) */
  attachment_url: string | null;
  attachment_name: string | null;
  attachment_size: number | null;
  attachment_mime: string | null;

  /** Internal notes are visible to admins only, never to users. */
  is_internal_note: boolean;

  created_at: string;
}

// ============================================================
// Composite / view-model types
// ============================================================

/**
 * A ticket row enriched with the data the list UI needs.
 * Populated by get-my-tickets / get-all-tickets actions.
 */
export interface SupportTicketSummary extends SupportTicket {
  /** Total messages in the thread (including initial message). */
  message_count: number;
  /** True if the last message is from someone OTHER than the viewer. */
  has_unread: boolean;
  /** Preview of the latest message body (truncated). */
  last_message_preview: string | null;
  /** Full name of the assignee (admin), if assigned. */
  assignee_name: string | null;
}

/**
 * Full thread data returned by get-ticket-thread actions.
 */
export interface SupportTicketThread {
  ticket: SupportTicket;
  messages: SupportMessage[];
  /** For admin views: name of the assigned admin. */
  assignee_name: string | null;
  /** For admin views: name of the ticket owner. */
  owner_name: string | null;
  /** For admin views: email of the ticket owner. */
  owner_email: string | null;
}

// ============================================================
// Action input/output types
// ============================================================

/**
 * Input to createTicket action.
 * Attachment is a File object; the action uploads it to storage.
 */
export interface CreateTicketInput {
  subject: string;
  message: string;
  inquiry_type: InquiryType;
  priority: TicketPriority;
  /** Optional single image attachment */
  attachment?: File | null;
}

/**
 * Input to reply-to-ticket / admin-reply-to-ticket.
 * `is_internal_note` is admin-only; ignored for user replies.
 */
export interface ReplyInput {
  ticket_id: string;
  body: string;
  /** Admin only — internal notes are hidden from the user */
  is_internal_note?: boolean;
  /** Optional single image attachment */
  attachment?: File | null;
}

/**
 * Filters for admin ticket list.
 */
export interface TicketFilters {
  status?: TicketStatus | 'all';
  priority?: TicketPriority | 'all';
  inquiry_type?: InquiryType | 'all';
  assigned_to?: string | 'all' | 'unassigned';
  search?: string;
  page?: number;
  limit?: number;
  sort?: 'created_at' | 'last_message_at' | 'priority';
  order?: 'asc' | 'desc';
}

// ============================================================
// Constants for UI
// ============================================================

/** Display labels for inquiry types (matches /contact page). */
export const INQUIRY_TYPE_LABELS: Record<InquiryType, string> = {
  evaluator: 'AI Evaluator & Task Support',
  partner: 'Enterprise / Partnership',
  academy: 'Academy, Sandbox & Badge',
  technical: 'Technical Issue / Bug',
  payout: 'Payout & Payment',
  general: 'General Platform Inquiry',
};

/** Display labels for statuses. */
export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

/** Display labels for priorities. */
export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  normal: 'Normal',
  urgent: 'Urgent',
};

/** Max attachment size, mirrors bucket config (5 MB). */
export const MAX_ATTACHMENT_SIZE_BYTES = 5 * 1024 * 1024;

/** Allowed MIME types, mirrors bucket config. */
export const ALLOWED_ATTACHMENT_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;
