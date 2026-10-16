'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export interface ActionResponse {
  success: boolean;
  error?: string;
}

export async function resolveAuditIssue(
  id: string,
): Promise<ActionResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated.' };
  }

  const { error } = await supabase
    .from('seo_audit_results')
    .update({
      resolved: true,
      resolved_at: new Date().toISOString(),
      resolved_by: user.id,
    })
    .eq('id', id);

  if (error) {
    console.error('[seo-audit] resolveAuditIssue failed:', error.message);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/seo/audits');
  return { success: true };
}

export async function resolveAllAuditIssues(): Promise<ActionResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated.' };
  }

  const { error } = await supabase
    .from('seo_audit_results')
    .update({
      resolved: true,
      resolved_at: new Date().toISOString(),
      resolved_by: user.id,
    })
    .eq('resolved', false);

  if (error) {
    console.error(
      '[seo-audit] resolveAllAuditIssues failed:',
      error.message,
    );
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/seo/audits');
  return { success: true };
}
