'use server';

import { createClient } from '@/lib/supabase/server';
import type { SeoAuditResult } from '@/types/seo';

export interface AuditSummary {
  lastRunAt: string | null;
  total: number;
  unresolved: number;
  bySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  byCategory: {
    metadata: number;
    technical: number;
    content: number;
  };
}

export interface GetAuditResultsOptions {
  severity?: 'all' | 'critical' | 'high' | 'medium' | 'low';
  category?: 'all' | 'metadata' | 'technical' | 'content';
  showResolved?: boolean;
  limit?: number;
}

export async function getAuditResults(
  options: GetAuditResultsOptions = {},
): Promise<SeoAuditResult[]> {
  const supabase = await createClient();

  const {
    severity = 'all',
    category = 'all',
    showResolved = false,
    limit = 200,
  } = options;

  let query = supabase
    .from('seo_audit_results')
    .select('*')
    .order('severity', { ascending: true })
    .order('run_at', { ascending: false })
    .limit(limit);

  if (!showResolved) {
    query = query.eq('resolved', false);
  }

  if (severity !== 'all') {
    query = query.eq('severity', severity);
  }

  if (category !== 'all') {
    query = query.eq('category', category);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[seo-audit] getAuditResults failed:', error.message);
    return [];
  }

  return (data ?? []) as SeoAuditResult[];
}

export async function getAuditSummary(): Promise<AuditSummary> {
  const supabase = await createClient();

  const { data: unresolved } = await supabase
    .from('seo_audit_results')
    .select('severity, category, run_at')
    .eq('resolved', false);

  const { data: latest } = await supabase
    .from('seo_audit_results')
    .select('run_at')
    .order('run_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const rows = unresolved ?? [];

  const bySeverity = {
    critical: rows.filter((r) => r.severity === 'critical').length,
    high: rows.filter((r) => r.severity === 'high').length,
    medium: rows.filter((r) => r.severity === 'medium').length,
    low: rows.filter((r) => r.severity === 'low').length,
  };

  const byCategory = {
    metadata: rows.filter((r) => r.category === 'metadata').length,
    technical: rows.filter((r) => r.category === 'technical').length,
    content: rows.filter((r) => r.category === 'content').length,
  };

  return {
    lastRunAt: latest?.run_at ?? null,
    total: rows.length,
    unresolved: rows.length,
    bySeverity,
    byCategory,
  };
}
