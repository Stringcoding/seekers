// src/lib/actions/admin/support/update-ticket-priority.ts
//
// Admin-facing action: change a ticket's priority.
//
// Priority is one of two values: 'normal' | 'urgent'.
// All transitions are permitted (admin can downgrade urgent to normal).
//
// Side effects:
//   - Writes to admin_audit_logs
//   - Revalidates admin and user views
//
// No email is sent on priority change — the user doesn't need to
// be notified that an admin reclassified the urgency of their
// ticket (they never see priority in the UI anyway; it's an
// internal triage field).
//
// Authorization (defense in depth):
//   1. auth.getUser()            — must be signed in
//   2. profiles.role === 'admin' — explicit check
//   3. RLS on contact_messages   — UPDATE policy allows admin
//
// Return: { success, priority } | { success, error }

'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import {
  updateTicketPrioritySchema,
  type UpdateTicketPriorityFormData,
} from '@/lib/validations/support';
import type { TicketPriority } from '@/types/support';

// ------------------------------------------------------------
// Return type
// ------------------------------------------------------------

export type UpdateTicketPriorityResult =
  | { success: true; priority: TicketPriority }
  | { success: false; error: string };

// ------------------------------------------------------------
// Action
// ------------------------------------------------------------

export async function updateTicketPriority(
  input: UpdateTicketPriorityFormData,
): Promise<UpdateTicketPriorityResult> {
  // ----------------------------------------------------------
  // 1. Validate input
  // ----------------------------------------------------------
  const validated = updateTicketPrioritySchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Invalid priority update',
    };
  }

  const { ticket_id, priority } = validated.data;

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
    // 4. Load current priority (needed for audit + no-op check)
    // --------------------------------------------------------
    const { data: ticket, error: ticketError } = await supabase
      .from('contact_messages')
      .select('id, priority, ticket_number, deleted_at')
      .eq('id', ticket_id)
      .maybeSingle();

    if (ticketError) {
      console.error(
        '[update-ticket-priority] ticket lookup failed:',
        ticketError,
      );
      return { success: false, error: 'Failed to load ticket' };
    }

    if (!ticket || ticket.deleted_at) {
      return { success: false, error: 'Ticket not found' };
    }

    const previousPriority = ticket.priority as TicketPriority;

    // No-op if priority is already the target
    if (previousPriority === priority) {
      return { success: true, priority };
    }

    // --------------------------------------------------------
    // 5. Update ticket priority
    // --------------------------------------------------------
    const { error: updateError } = await supabase
      .from('contact_messages')
      .update({ priority })
      .eq('id', ticket_id);

    if (updateError) {
      console.error(
        '[update-ticket-priority] update failed:',
        updateError,
      );
      return { success: false, error: 'Failed to update ticket priority' };
    }

    // --------------------------------------------------------
    // 6. Write audit log (non-fatal)
    // --------------------------------------------------------
    try {
      await supabaseAdmin.from('admin_audit_logs').insert({
        admin_id: adminUserId,
        action: 'support_ticket_priority_changed',
        details: {
          ticket_id,
          ticket_number: ticket.ticket_number,
          from_priority: previousPriority,
          to_priority: priority,
        },
      });
    } catch (auditErr) {
      console.warn(
        '[update-ticket-priority] audit log insert failed (non-fatal):',
        auditErr,
      );
    }

    // --------------------------------------------------------
    // 7. Revalidate paths
    // --------------------------------------------------------
    try {
      revalidatePath(`/control-center/support/${ticket_id}`);
      revalidatePath('/control-center/support');
      revalidatePath(`/dashboard/support/${ticket_id}`);
      revalidatePath('/dashboard/support');
    } catch {
      // ignore
    }

    return { success: true, priority };
  } catch (err) {
    console.error('[update-ticket-priority] unexpected error:', err);
    return { success: false, error: 'Failed to update ticket priority' };
  }
}
