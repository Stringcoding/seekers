// src/lib/actions/admin/support/update-ticket-status.ts
//
// Admin-facing action: change a ticket's status explicitly.
//
// Valid transitions (any → any, admin has full control):
//   pending      → in_progress | resolved | closed
//   in_progress  → pending | resolved | closed
//   resolved     → pending | in_progress | closed
//   closed       → pending | in_progress | resolved
//
// All transitions are permitted — support workflows vary, and
// admins need flexibility (e.g. reopening a resolved ticket).
//
// Side effects:
//   - Sets closed_at when status becomes 'closed'
//   - Clears closed_at when status leaves 'closed'
//   - Writes to admin_audit_logs (who changed what, when)
//   - Revalidates both user and admin views
//
// Authorization (defense in depth):
//   1. auth.getUser()            — must be signed in
//   2. profiles.role === 'admin' — explicit check
//   3. RLS on contact_messages   — UPDATE policy allows admin
//
// Return: { success, status } | { success, error }

'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import {
  updateTicketStatusSchema,
  type UpdateTicketStatusFormData,
} from '@/lib/validations/support';
import type { TicketStatus } from '@/types/support';

// ------------------------------------------------------------
// Return type
// ------------------------------------------------------------

export type UpdateTicketStatusResult =
  | { success: true; status: TicketStatus }
  | { success: false; error: string };

// ------------------------------------------------------------
// Action
// ------------------------------------------------------------

export async function updateTicketStatus(
  input: UpdateTicketStatusFormData,
): Promise<UpdateTicketStatusResult> {
  // ----------------------------------------------------------
  // 1. Validate input
  // ----------------------------------------------------------
  const validated = updateTicketStatusSchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Invalid status update',
    };
  }

  const { ticket_id, status } = validated.data;

  const supabase = await createClient();

  // ----------------------------------------------------------
  // 2. Authenticate
  // ----------------------------------------------------------
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  const adminUserId = user.id;

  // ----------------------------------------------------------
  // 3. Verify admin
  // ----------------------------------------------------------
  const { data: callerProfile, error: callerProfileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', adminUserId)
    .maybeSingle();

  if (callerProfileError || callerProfile?.role !== 'admin') {
    return { success: false, error: 'Forbidden' };
  }

  try {
    // --------------------------------------------------------
    // 4. Load current ticket (need previous status for audit)
    // --------------------------------------------------------
    const { data: ticket, error: ticketError } = await supabase
      .from('contact_messages')
      .select('id, status, ticket_number, deleted_at')
      .eq('id', ticket_id)
      .maybeSingle();

    if (ticketError) {
      console.error(
        '[update-ticket-status] ticket lookup failed:',
        ticketError,
      );
      return { success: false, error: 'Failed to load ticket' };
    }

    if (!ticket || ticket.deleted_at) {
      return { success: false, error: 'Ticket not found' };
    }

    const previousStatus = ticket.status as TicketStatus;

    // No-op if status is already the target
    if (previousStatus === status) {
      return { success: true, status };
    }

    // --------------------------------------------------------
    // 5. Build update payload
    //    - closed_at: set on close, cleared on reopen
    // --------------------------------------------------------
    const nowIso = new Date().toISOString();
    const updatePayload: Record<string, unknown> = { status };

    if (status === 'closed') {
      updatePayload.closed_at = nowIso;
    } else if (previousStatus === 'closed') {
      // Reopening — clear the closed timestamp
      updatePayload.closed_at = null;
    }

    // --------------------------------------------------------
    // 6. Update ticket
    // --------------------------------------------------------
    const { error: updateError } = await supabase
      .from('contact_messages')
      .update(updatePayload)
      .eq('id', ticket_id);

    if (updateError) {
      console.error(
        '[update-ticket-status] update failed:',
        updateError,
      );
      return { success: false, error: 'Failed to update ticket status' };
    }

    // --------------------------------------------------------
    // 7. Write audit log (non-fatal — a failed audit log should
    //    not fail an otherwise-successful status change)
    // --------------------------------------------------------
    try {
      await supabaseAdmin.from('admin_audit_logs').insert({
        admin_id: adminUserId,
        action: 'support_ticket_status_changed',
        details: {
          ticket_id,
          ticket_number: ticket.ticket_number,
          from_status: previousStatus,
          to_status: status,
        },
      });
    } catch (auditErr) {
      console.warn(
        '[update-ticket-status] audit log insert failed (non-fatal):',
        auditErr,
      );
    }

    // --------------------------------------------------------
    // 8. Revalidate paths
    // --------------------------------------------------------
    try {
      revalidatePath(`/control-center/support/${ticket_id}`);
      revalidatePath('/control-center/support');
      revalidatePath(`/dashboard/support/${ticket_id}`);
      revalidatePath('/dashboard/support');
    } catch {
      // ignore
    }

    return { success: true, status };
  } catch (err) {
    console.error('[update-ticket-status] unexpected error:', err);
    return { success: false, error: 'Failed to update ticket status' };
  }
}
