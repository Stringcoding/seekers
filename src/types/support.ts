// src/types/support.ts
//
// Type definitions for the support ticket system.
//
// These mirror the database schema:
//   - public.contact_messages
//   - public.contact_message_replies
//   - storage.objects in support-attachments bucket
//
// All field names match the DB column names.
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
 * Inquiry categories.
 * These must match the values used by the public /contact form.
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
 * Matches the database CHECK constraint on sender_role.
 */
export const SENDER_ROLES = ['user', 'admin', 'system'] as const;

export type SenderRole = (typeof SENDER_ROLES)[number];

// ============================================================
// Attachment metadata
// ============================================================

/**
 * Attachment information stored on a reply row.
 * The actual file lives in the private support-attachments bucket.
 * attachment_url represents the storage path, not a public URL.
 */
export interface AttachmentMeta {
  /** Storage path: {user_id}/{ticket_id}/{filename} */
  url: string;

  /** Original filename shown to the user */
  name: string;

  /** File size in bytes */
  size: number;

  /** MIME type */
  mime: string;
}

// ============================================================
// Core row types (mirror database columns)
// ============================================================

/**
 * A support ticket row from public.contact_messages.
 *
 * Only support-relevant fields are typed here.
 * The table may contain additional legacy columns.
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

  /** Extended columns */
  assigned_to: string | null;
  last_message_at: string | null;
  closed_at: string | null;
  user_last_read_at: string | null;
  admin_last_read_at: string | null;

  /** Legacy single-reply fields */
  response: string | null;
  responded_by: string | null;
  responded_at: string | null;

  /** Legacy attachment field */
  attachment_url: string | null;

  /** Context */
  country: string | null;
  user_agent: string | null;

  /** Timestamps */
  created_at: string;
  updated_at: string;
}

/**
 * A single message in a ticket thread,
 * from public.contact_message_replies.
 */
export interface SupportMessage {
  id: string;
  ticket_id: string;
  sender_id: string | null;
  sender_role: SenderRole;
  body: string;

  /** Attachment metadata (null when no attachment exists) */
  attachment_url: string | null;
  attachment_name: string | null;
  attachment_size: number | null;
  attachment_mime: string | null;

  /** Internal notes are visible to admins only */
  is_internal_note: boolean;

  created_at: string;
}

// ============================================================
// Composite / view-model types
// ============================================================

/**
 * A ticket row enriched with the data required by the list UI.
 * Populated by get-my-tickets / get-all-tickets actions.
 */
export interface SupportTicketSummary extends SupportTicket {
  /** Total messages in the thread, including the initial message */
  message_count: number;

  /** Whether the last message is from someone other than the viewer */
  has_unread: boolean;

  /** Preview of the latest message body */
  last_message_preview: string | null;

  /** Full name of the assigned admin, if assigned */
  assignee_name: string | null;
}

/**
 * Full thread data returned by get-ticket-thread actions.
 */
export interface SupportTicketThread {
  ticket: SupportTicket;
  messages: SupportMessage[];

  /** For admin views: assigned admin's name */
  assignee_name: string | null;

  /** For admin views: ticket owner's name */
  owner_name: string | null;

  /** For admin views: ticket owner's email */
  owner_email: string | null;
}

// ============================================================
// Action input/output types
// ============================================================

/**
 * Input to createTicket action.
 * The attachment is a File object uploaded by the action.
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
 *
 * is_internal_note is admin-only and must be ignored for user replies.
 */
export interface ReplyInput {
  ticket_id: string;
  body: string;

  /** Admin-only internal note */
  is_internal_note?: boolean;

  /** Optional single image attachment */
  attachment?: File | null;
}

/**
 * Filters for the admin ticket list.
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

/** Display labels for inquiry types */
export const INQUIRY_TYPE_LABELS: Record<InquiryType, string> = {
  evaluator: 'AI Evaluator & Task Support',
  partner: 'Enterprise / Partnership',
  academy: 'Academy, Sandbox & Badge',
  technical: 'Technical Issue / Bug',
  payout: 'Payout & Payment',
  general: 'General Platform Inquiry',
};

/** Display labels for statuses */
export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

/** Display labels for priorities */
export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  normal: 'Normal',
  urgent: 'Urgent',
};

/** Maximum attachment size: 5 MB */
export const MAX_ATTACHMENT_SIZE_BYTES = 5 * 1024 * 1024;

/** Allowed attachment MIME types */
export const ALLOWED_ATTACHMENT_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;
