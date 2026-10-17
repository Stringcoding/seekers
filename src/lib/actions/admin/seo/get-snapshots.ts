// src/lib/actions/admin/seo/get-snapshots.ts
'use server';

import { createClient } from '@/lib/supabase/server';

export interface AuditSnapshot {
  id: string;
  run_id: string | null;
  capture_type: 'auto' | 'manual' | 'partial';
  seo_health_score: number | null;
  formula_version: string;
  score_breakdown: Record<string, unknown> | null;
  total_urls: number | null;
  crawled_urls: number | null;
  failed_urls: number | null;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  broken_link_count: number;
  crawl_failure_count: number;
  pagespeed_avg_score: number | null;
  issue_fingerprints: string[];
  link_fingerprints: string[];
  notes: string | null;
  captured_by: string | null;
  captured_at: string;
}

// ------------------------------------------------------------
// Read
// ------------------------------------------------------------
export async function getSnapshots(limit = 30): Promise<AuditSnapshot[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('seo_audit_snapshots')
    .select('*')
    .order('captured_at', { ascending: false })
    .limit(limit);
  return (data ?? []) as AuditSnapshot[];
}

export async function getLatestSnapshot(): Promise<AuditSnapshot | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('seo_audit_snapshots')
    .select('*')
    .order('captured_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as AuditSnapshot) ?? null;
}

// ------------------------------------------------------------
// Diff — current vs previous
// ------------------------------------------------------------
export interface SnapshotDiff {
  current: AuditSnapshot;
  previous: AuditSnapshot | null;

  scoreDelta: number | null;
  compatible: boolean;
  compatibilityNote: string | null;

  newIssues: string[];
  resolvedIssues: string[];
  stillOpenIssues: string[];

  newLinks: string[];
  resolvedLinks: string[];

  severityChanges: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };

  discoveryNote: string | null;
}

export async function getSnapshotDiff(): Promise<SnapshotDiff | null> {
  const supabase = await createClient();

  const { data: snapshots } = await supabase
    .from('seo_audit_snapshots')
    .select('*')
    .order('captured_at', { ascending: false })
    .limit(2);

  if (!snapshots || snapshots.length === 0) return null;

  const current = snapshots[0] as AuditSnapshot;
  const previous = (snapshots[1] as AuditSnapshot) ?? null;

  if (!previous) {
    return {
      current,
      previous: null,
      scoreDelta: null,
      compatible: true,
      compatibilityNote: null,
      newIssues: [],
      resolvedIssues: [],
      stillOpenIssues: current.issue_fingerprints ?? [],
      newLinks: [],
      resolvedLinks: [],
      severityChanges: { critical: 0, high: 0, medium: 0, low: 0 },
      discoveryNote: 'This is the first snapshot — no comparison available.',
    };
  }

  // Compatibility check
  const compatible = current.formula_version === previous.formula_version;
  let compatibilityNote: string | null = null;
  if (!compatible) {
    compatibilityNote =
      `Formula version changed (${previous.formula_version} → ${current.formula_version}). Score deltas are not directly comparable.`;
  }

  const curIssues = new Set(current.issue_fingerprints ?? []);
  const prevIssues = new Set(previous.issue_fingerprints ?? []);

  const newIssues = Array.from(curIssues).filter((f) => !prevIssues.has(f));
  const resolvedIssues = Array.from(prevIssues).filter((f) => !curIssues.has(f));
  const stillOpenIssues = Array.from(curIssues).filter((f) =>
    prevIssues.has(f),
  );

  const curLinks = new Set(current.link_fingerprints ?? []);
  const prevLinks = new Set(previous.link_fingerprints ?? []);

  const newLinks = Array.from(curLinks).filter((f) => !prevLinks.has(f));
  const resolvedLinks = Array.from(prevLinks).filter((f) => !curLinks.has(f));

  // Discovery note — was coverage different?
  let discoveryNote: string | null = null;
  if (
    current.crawled_urls !== null &&
    previous.crawled_urls !== null &&
    Math.abs(current.crawled_urls - previous.crawled_urls) > 5
  ) {
    discoveryNote =
      `Crawl scope changed (${previous.crawled_urls} → ${current.crawled_urls} URLs). ` +
      `Some "new" issues may simply be newly discovered, not newly arising.`;
  }

  return {
    current,
    previous,
    scoreDelta:
      current.seo_health_score !== null && previous.seo_health_score !== null
        ? current.seo_health_score - previous.seo_health_score
        : null,
    compatible,
    compatibilityNote,
    newIssues,
    resolvedIssues,
    stillOpenIssues,
    newLinks,
    resolvedLinks,
    severityChanges: {
      critical: current.critical_count - previous.critical_count,
      high: current.high_count - previous.high_count,
      medium: current.medium_count - previous.medium_count,
      low: current.low_count - previous.low_count,
    },
    discoveryNote,
  };
}
