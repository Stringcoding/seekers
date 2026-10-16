// src/lib/actions/admin/seo/get-audit-results.ts
'use server';

import { createClient } from '@/lib/supabase/server';

export async function getLatestAuditRun() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('seo_audit_runs')
    .select('*')
    .order('started_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

export async function getAuditRuns(limit = 20) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('seo_audit_runs')
    .select('*')
    .order('started_at', { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getAuditIssues(filters: {
  severity?: string;
  category?: string;
  technicalStatus?: string;
  workflowStatus?: string;
  limit?: number;
} = {}) {
  const supabase = await createClient();
  let query = supabase
    .from('seo_audit_issues')
    .select('*')
    .order('severity', { ascending: true })
    .order('last_detected_at', { ascending: false })
    .limit(filters.limit ?? 200);

  if (filters.severity) query = query.eq('severity', filters.severity);
  if (filters.category) query = query.eq('category', filters.category);
  if (filters.technicalStatus) query = query.eq('technical_status', filters.technicalStatus);
  if (filters.workflowStatus) query = query.eq('workflow_status', filters.workflowStatus);

  const { data } = await query;
  return data ?? [];
}

export async function getAuditSummary(runId: string) {
  const supabase = await createClient();

  const [issuesRes, pagesRes] = await Promise.all([
    supabase.from('seo_audit_issues').select('severity, category').eq('last_run_id', runId),
    supabase.from('seo_audit_pages').select('page_type, http_status').eq('run_id', runId),
  ]);

  const issues = issuesRes.data ?? [];
  const pages = pagesRes.data ?? [];

  const bySeverity: Record<string, number> = {};
  const byCategory: Record<string, number> = {};
  for (const i of issues) {
    bySeverity[i.severity] = (bySeverity[i.severity] ?? 0) + 1;
    byCategory[i.category] = (byCategory[i.category] ?? 0) + 1;
  }

  return { bySeverity, byCategory, totalIssues: issues.length, totalPages: pages.length };
}
