// src/lib/actions/admin/support/assign-ticket.ts
//
// Admin-facing action: assign (or unassign) a ticket to an admin.
//
// Business rules:
//   - assigned_to must be an admin (verified via profiles.role)
//   - assigned_to can be null (unassign)
//   - Admin can assign to self (common "I'll take this" action)
//   - Admin can assign to another admin (delegation)
//   - Admin can reassign (replaces existing assignee)
//
// Side effects:
//   - Writes to admin_audit_logs
//   - Revalidates admin views (user never sees assignment)
//
// Authorization (defense in depth):
//   1. auth.getUser()            — must be signed in
//   2. profiles.role === 'admin' — explicit check (caller is admin)
//   3. RLS on contact_messages   — UPDATE policy allows admin
//   4. Assignee must be admin    — extra check (this file)
//
// The 4th check is unique to this action: other admin actions don't
// have a "target user" to validate. Without it, an admin could
// accidentally assign a ticket to a non-admin user, granting that
// user's ID visibility into the ticket's assignment metadata.
//
// Return: { success, assigned_to, assignee_name } | { success, error }

'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import {
  assignTicketSchema,
  type AssignTicketFormData,
} from '@/lib/validations/support';

// ------------------------------------------------------------
// Return type
// ------------------------------------------------------------

export type AssignTicketResult =
  | {
      success: true;
      assigned_to: string | null;
      assignee_name: string | null;
    }
  | { success: false; error: string };

// ------------------------------------------------------------
// Action
// ------------------------------------------------------------

export async function assignTicket(
  input: AssignTicketFormData,
): Promise<AssignTicketResult> {
  // ----------------------------------------------------------
  // 1. Validate input
  // ----------------------------------------------------------
  const validated = assignTicketSchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Invalid assignment',
    };
  }

  const { ticket_id, assigned_to } = validated.data;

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

  const callerId = user.id;

  // ----------------------------------------------------------
  // 3. Verify caller is admin
  // ----------------------------------------------------------
  const { data: callerProfile, error: callerProfileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', callerId)
    .maybeSingle();

  if (callerProfileError || callerProfile?.role !== 'admin') {
    return { success: false, error: 'Forbidden' };
  }

  try {
    // --------------------------------------------------------
    // 4. Load current ticket (need previous assignee for audit)
    // --------------------------------------------------------
    const { data: ticket, error: ticketError } = await supabase
      .from('contact_messages')
      .select('id, assigned_to, ticket_number, deleted_at')
      .eq('id', ticket_id)
      .maybeSingle();

    if (ticketError) {
      console.error('[assign-ticket] ticket lookup failed:', ticketError);
      return { success: false, error: 'Failed to load ticket' };
    }

    if (!ticket || ticket.deleted_at) {
      return { success: false, error: 'Ticket not found' };
    }

    const previousAssignee = ticket.assigned_to as string | null;

    // No-op if assignment is already the target
    if (previousAssignee === assigned_to) {
      // Still need assignee name for UI consistency
      let name: string | null = null;
      if (assigned_to) {
        const { data: a } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', assigned_to)
          .maybeSingle();
        name = a?.full_name ?? 'Admin';
      }
      return {
        success: true,
        assigned_to,
        assignee_name: name,
      };
    }

    // --------------------------------------------------------
    // 5. If assigning to someone, verify they're an admin
    //    This is the extra check unique to this action.
    // --------------------------------------------------------
    let assigneeName: string | null = null;

    if (assigned_to) {
      const { data: assigneeProfile, error: assigneeError } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', assigned_to)
        .maybeSingle();

      if (assigneeError) {
        console.error(
          '[assign-ticket] assignee lookup failed:',
          assigneeError,
        );
        return { success: false, error: 'Failed to verify assignee' };
      }

      if (!assigneeProfile) {
        return { success: false, error: 'Assignee not found' };
      }

      if (assigneeProfile.role !== 'admin') {
        return {
          success: false,
          error: 'Tickets can only be assigned to administrators',
        };
      }

      assigneeName = assigneeProfile.full_name ?? 'Admin';
    }

    // --------------------------------------------------------
    // 6. Update ticket
    // --------------------------------------------------------
    const { error: updateError } = await supabase
      .from('contact_messages')
      .update({ assigned_to })
      .eq('id', ticket_id);

    if (updateError) {
      console.error('[assign-ticket] update failed:', updateError);
      return { success: false, error: 'Failed to assign ticket' };
    }

    // --------------------------------------------------------
    // 7. Write audit log (non-fatal)
    // --------------------------------------------------------
    try {
      await supabaseAdmin.from('admin_audit_logs').insert({
        admin_id: callerId,
        action: 'support_ticket_assigned',
        details: {
          ticket_id,
          ticket_number: ticket.ticket_number,
          from_assigned_to: previousAssignee,
          to_assigned_to: assigned_to,
          to_assignee_name: assigneeName,
        },
      });
    } catch (auditErr) {
      console.warn(
        '[assign-ticket] audit log insert failed (non-fatal):',
        auditErr,
      );
    }

    // --------------------------------------------------------
    // 8. Revalidate paths
    //    User doesn't see assignment — only admin paths need
    //    revalidation. But we revalidate the user detail path
    //    too for future-proofing (if we later show "assigned
    //    to" to the user).
    // --------------------------------------------------------
    try {
      revalidatePath(`/control-center/support/${ticket_id}`);
      revalidatePath('/control-center/support');
      revalidatePath(`/dashboard/support/${ticket_id}`);
    } catch {
      // ignore
    }

    return {
      success: true,
      assigned_to,
      assignee_name: assigneeName,
    };
  } catch (err) {
    console.error('[assign-ticket] unexpected error:', err);
    return { success: false, error: 'Failed to assign ticket' };
  }
}
