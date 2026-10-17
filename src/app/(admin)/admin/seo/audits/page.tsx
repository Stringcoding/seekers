'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Loader2,
  RefreshCw,
  AlertCircle,
  AlertTriangle,
  Info,
  CheckCircle2,
  Play,
  ExternalLink,
  Check,
  Gauge,
  Download,
  Trash2,
  Filter,
  Undo2,
  Bug,
  StopCircle,
  PlayCircle,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  TrendingDown,
  Minus,
  History,
  Camera,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import {
  getAuditResults,
  getAuditSummary,
  type AuditSummary,
} from '@/lib/actions/admin/seo/get-audit-results';
import { runAudit } from '@/lib/actions/admin/seo/run-audit';
import { resolveAuditIssue } from '@/lib/actions/admin/seo/resolve-audit-issue';
import { runPageSpeedAudit } from '@/lib/actions/admin/seo/run-pagespeed-audit';
import {
  getLatestPageSpeedResults,
  getPageSpeedLastRun,
  resolvePageSpeedResult,
  unresolvePageSpeedResult,
  cleanupPageSpeedResults,
  clearAllPageSpeedResults,
  type PageSpeedResult,
} from '@/lib/actions/admin/seo/get-pagespeed-results';
import { startCrawl } from '@/lib/actions/admin/seo/start-crawl';
import { cancelCrawl } from '@/lib/actions/admin/seo/cancel-crawl';
import {
  getLatestCrawlRun,
  getCrawlPages,
  getCrawlLinks,
  getCrawlQueueStatus,
  type CrawlRun,
  type CrawlPage,
  type CrawlLink,
} from '@/lib/actions/admin/seo/get-crawl-results';
import { captureSnapshot } from '@/lib/actions/admin/seo/capture-snapshot';
import {
  getSnapshotDiff,
  getSnapshots,
  type AuditSnapshot,
  type SnapshotDiff,
} from '@/lib/actions/admin/seo/get-snapshots';
import { scoreBand } from '@/lib/seo/score';
import type { SeoAuditResult } from '@/types/seo';

const SEVERITY_CONFIG: Record<
  string,
  { label: string; icon: any; className: string }
> = {
  critical: {
    label: 'Critical',
    icon: AlertCircle,
    className: 'bg-destructive/10 text-destructive border-destructive/20',
  },
  high: {
    label: 'High',
    icon: AlertTriangle,
    className: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  },
  medium: {
    label: 'Medium',
    icon: Info,
    className: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  },
  low: {
    label: 'Low',
    icon: CheckCircle2,
    className: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  },
};

const CATEGORY_CONFIG: Record<string, string> = {
  metadata: 'Metadata',
  technical: 'Technical',
  content: 'Content',
};

type MetricStatus = 'good' | 'ni' | 'poor' | 'unknown';

function lcpStatus(ms: number | null): MetricStatus {
  if (ms === null) return 'unknown';
  if (ms <= 2500) return 'good';
  if (ms <= 4000) return 'ni';
  return 'poor';
}
function clsStatus(v: number | null): MetricStatus {
  if (v === null) return 'unknown';
  if (v <= 0.1) return 'good';
  if (v <= 0.25) return 'ni';
  return 'poor';
}
function inpStatus(ms: number | null): MetricStatus {
  if (ms === null) return 'unknown';
  if (ms <= 200) return 'good';
  if (ms <= 500) return 'ni';
  return 'poor';
}
function perfStatus(score: number | null): MetricStatus {
  if (score === null) return 'unknown';
  if (score >= 90) return 'good';
  if (score >= 50) return 'ni';
  return 'poor';
}

const STATUS_COLORS: Record<MetricStatus, string> = {
  good: 'text-emerald-500',
  ni: 'text-amber-500',
  poor: 'text-rose-500',
  unknown: 'text-muted-foreground',
};
const STATUS_BG: Record<MetricStatus, string> = {
  good: 'bg-emerald-500',
  ni: 'bg-amber-500',
  poor: 'bg-rose-500',
  unknown: 'bg-muted-foreground/40',
};

const SCORE_BAND_COLORS: Record<string, string> = {
  excellent: 'text-emerald-500',
  good: 'text-emerald-500',
  fair: 'text-amber-500',
  poor: 'text-orange-500',
  critical: 'text-rose-500',
};

export default function AuditsPage() {
  const { addSuccess, addError } = useToast();

  const [summary, setSummary] = useState<AuditSummary | null>(null);
  const [results, setResults] = useState<SeoAuditResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [severityFilter, setSeverityFilter] = useState<
    'all' | 'critical' | 'high' | 'medium' | 'low'
  >('all');
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | 'metadata' | 'technical' | 'content'
  >('all');
  const [resolving, setResolving] = useState<string | null>(null);

  // Phase B
  const [psiRunning, setPsiRunning] = useState(false);
  const [psiResults, setPsiResults] = useState<PageSpeedResult[]>([]);
  const [psiLastRun, setPsiLastRun] = useState<string | null>(null);
  const [psiStrategyFilter, setPsiStrategyFilter] = useState<
    'all' | 'mobile' | 'desktop'
  >('all');
  const [psiShowResolved, setPsiShowResolved] = useState(false);
  const [psiActionLoading, setPsiActionLoading] = useState<string | null>(null);
  const [psiCleaning, setPsiCleaning] = useState(false);

  // Phase C
  const [crawlStarting, setCrawlStarting] = useState(false);
  const [crawlRun, setCrawlRun] = useState<CrawlRun | null>(null);
  const [crawlQueue, setCrawlQueue] = useState<{
    total: number;
    pending: number;
    running: number;
    done: number;
    failed: number;
    skipped: number;
  } | null>(null);
  const [crawlPages, setCrawlPages] = useState<CrawlPage[]>([]);
  const [crawlBroken, setCrawlBroken] = useState<CrawlLink[]>([]);
  const [crawlExpanded, setCrawlExpanded] = useState(false);

  // Phase D
  const [snapshotDiff, setSnapshotDiff] = useState<SnapshotDiff | null>(null);
  const [snapshots, setSnapshots] = useState<AuditSnapshot[]>([]);
  const [snapshotting, setSnapshotting] = useState(false);
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [breakdownExpanded, setBreakdownExpanded] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [summaryData, resultsData, psi, psiLast, crawl, diff, snaps] =
      await Promise.all([
        getAuditSummary(),
        getAuditResults({
          severity: severityFilter,
          category: categoryFilter,
        }),
        getLatestPageSpeedResults(),
        getPageSpeedLastRun(),
        getLatestCrawlRun(),
        getSnapshotDiff(),
        getSnapshots(20),
      ]);
    setSummary(summaryData);
    setResults(resultsData);
    setPsiResults(psi);
    setPsiLastRun(psiLast);
    setCrawlRun(crawl);
    setSnapshotDiff(diff);
    setSnapshots(snaps);

    if (crawl) {
      const [queue, pages, links] = await Promise.all([
        getCrawlQueueStatus(crawl.id),
        getCrawlPages(crawl.id, { limit: 200 }),
        getCrawlLinks(crawl.id, 'broken', 100),
      ]);
      setCrawlQueue(queue);
      setCrawlPages(pages);
      setCrawlBroken(links);
    } else {
      setCrawlQueue(null);
      setCrawlPages([]);
      setCrawlBroken([]);
    }

    setLoading(false);
  }, [severityFilter, categoryFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRunAudit = async () => {
    setRunning(true);
    const res = await runAudit();
    setRunning(false);

    if (res.success) {
      addSuccess(
        res.findings === 0
          ? 'Audit complete. No new issues found.'
          : `Audit complete. ${res.findings} issue${
              res.findings === 1 ? '' : 's'
            } found.`,
      );
      load();
    } else {
      addError(res.error ?? 'Audit failed');
    }
  };

  const handleRunPageSpeed = async () => {
    setPsiRunning(true);
    const res = await runPageSpeedAudit();
    setPsiRunning(false);

    if (res.success) {
      addSuccess(
        `PageSpeed audit complete. ${res.processed ?? 0} URLs checked${
          res.errors ? `, ${res.errors} errored` : ''
        }.`,
      );
      load();
    } else if (res.noKey) {
      addError('PageSpeed API key not configured.');
    } else {
      addError(res.error ?? 'PageSpeed audit failed');
    }
  };

  const handleResolve = async (id: string) => {
    setResolving(id);
    const res = await resolveAuditIssue(id);
    setResolving(null);
    if (res.success) {
      addSuccess('Issue marked resolved');
      load();
    } else {
      addError(res.error ?? 'Resolve failed');
    }
  };

  const handleResolvePsi = async (id: string) => {
    setPsiActionLoading(id);
    const res = await resolvePageSpeedResult(id);
    setPsiActionLoading(null);
    if (res.success) {
      addSuccess('PageSpeed result resolved');
      load();
    } else {
      addError(res.error ?? 'Resolve failed');
    }
  };

  const handleUnresolvePsi = async (id: string) => {
    setPsiActionLoading(id);
    const res = await unresolvePageSpeedResult(id);
    setPsiActionLoading(null);
    if (res.success) {
      addSuccess('PageSpeed result reopened');
      load();
    } else {
      addError(res.error ?? 'Unresolve failed');
    }
  };

  const handleCleanup = async () => {
    setPsiCleaning(true);
    const res = await cleanupPageSpeedResults(5);
    setPsiCleaning(false);
    if (res.success) {
      addSuccess(
        `Cleanup complete. ${
          res.count ?? 0
        } old result${res.count === 1 ? '' : 's'} removed.`,
      );
      load();
    } else {
      addError(res.error ?? 'Cleanup failed');
    }
  };

  const handleClearAll = async () => {
    if (
      !confirm(
        'Delete ALL PageSpeed results? This cannot be undone. Future audits will start fresh.',
      )
    )
      return;
    setPsiCleaning(true);
    const res = await clearAllPageSpeedResults();
    setPsiCleaning(false);
    if (res.success) {
      addSuccess('All PageSpeed results cleared.');
      load();
    } else {
      addError(res.error ?? 'Clear failed');
    }
  };

  const handleExportCsv = () => {
    const filtered = psiResults.filter((r) => {
      if (psiStrategyFilter !== 'all' && r.strategy !== psiStrategyFilter)
        return false;
      if (!psiShowResolved && r.resolved) return false;
      return true;
    });

    if (filtered.length === 0) {
      addError('No PageSpeed data to export.');
      return;
    }

    const headers = [
      'url',
      'strategy',
      'fetched_at',
      'performance',
      'lcp_ms',
      'cls',
      'inp_ms',
      'tbt_ms',
      'fcp_ms',
      'speed_index_ms',
      'field_lcp_ms',
      'field_cls',
      'field_inp_ms',
      'field_category',
      'fetch_status',
      'resolved',
    ];

    const rows = filtered.map((r) => [
      r.normalized_url,
      r.strategy,
      r.fetched_at,
      r.lighthouse_performance ?? '',
      r.lcp_ms ?? '',
      r.cls ?? '',
      r.inp_ms ?? '',
      r.tbt_ms ?? '',
      r.fcp_ms ?? '',
      r.speed_index_ms ?? '',
      r.field_lcp_ms ?? '',
      r.field_cls ?? '',
      r.field_inp_ms ?? '',
      r.field_category ?? '',
      r.fetch_status,
      r.resolved ? 'yes' : 'no',
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pagespeed-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addSuccess(`Exported ${filtered.length} rows to CSV.`);
  };

  const handleStartCrawl = async () => {
    setCrawlStarting(true);
    const res = await startCrawl(300);
    setCrawlStarting(false);

    if (res.success) {
      addSuccess(
        `Crawl started. ${res.totalUrls} URLs queued. Worker runs every 5 minutes.`,
      );
      load();
    } else {
      addError(res.error ?? 'Failed to start crawl');
    }
  };

  const handleCancelCrawl = async () => {
    if (!crawlRun) return;
    if (!confirm('Cancel the running crawl?')) return;

    const res = await cancelCrawl(crawlRun.id);
    if (res.success) {
      addSuccess('Crawl cancelled.');
      load();
    } else {
      addError(res.error ?? 'Cancel failed');
    }
  };

  const handleCaptureSnapshot = async () => {
    setSnapshotting(true);
    const res = await captureSnapshot({ captureType: 'manual' });
    setSnapshotting(false);

    if (res.success) {
      addSuccess(
        res.alreadyExists
          ? 'Snapshot already exists for this run.'
          : `Snapshot captured. Score: ${res.score ?? '—'}/100`,
      );
      load();
    } else {
      addError(res.error ?? 'Snapshot failed');
    }
  };

  const lastRunLabel = summary?.lastRunAt
    ? new Date(summary.lastRunAt).toLocaleString()
    : 'Never';

  const psiGrouped = useMemo(() => {
    const filtered = psiResults.filter((r) => {
      if (psiStrategyFilter !== 'all' && r.strategy !== psiStrategyFilter)
        return false;
      if (!psiShowResolved && r.resolved) return false;
      return true;
    });

    return filtered.reduce<Record<string, PageSpeedResult[]>>((acc, r) => {
      (acc[r.normalized_url] ??= []).push(r);
      return acc;
    }, {});
  }, [psiResults, psiStrategyFilter, psiShowResolved]);

  const psiUnresolvedCount = useMemo(
    () => psiResults.filter((r) => !r.resolved).length,
    [psiResults],
  );

  const crawlProblemPages = useMemo(
    () =>
      crawlPages.filter(
        (p) =>
          (p.http_status && p.http_status >= 400) ||
          p.fetch_status !== 'ok' ||
          !p.title ||
          !p.meta_description,
      ),
    [crawlPages],
  );

  const latestSnapshot = snapshotDiff?.current ?? null;
  const band = latestSnapshot
    ? scoreBand(latestSnapshot.seo_health_score)
    : 'poor';

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            SEO Audits
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-1">
            Analyze the site for SEO issues. Read-only — no changes are made
            automatically.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            onClick={handleCaptureSnapshot}
            disabled={snapshotting}
            variant="outline"
            className="gap-2 rounded-xl font-semibold"
          >
            {snapshotting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Capturing...
              </>
            ) : (
              <>
                <Camera className="h-4 w-4" />
                Snapshot Now
              </>
            )}
          </Button>

          <Button
            onClick={handleRunPageSpeed}
            disabled={psiRunning}
            variant="outline"
            className="gap-2 rounded-xl font-semibold"
          >
            {psiRunning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking PageSpeed...
              </>
            ) : (
              <>
                <Gauge className="h-4 w-4" />
                Run PageSpeed
              </>
            )}
          </Button>

          <Button
            onClick={handleRunAudit}
            disabled={running}
            className="gap-2 rounded-xl shadow-lg shadow-primary/25 font-semibold"
          >
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Running audit...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Run New Audit
              </>
            )}
          </Button>
        </div>
      </div>

      {/* ============================================================
          PHASE D — SEO Health Score + Diff
          ============================================================ */}
      {latestSnapshot && (
        <Card className="p-5 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            {/* Big score */}
            <div className="flex-shrink-0 text-center md:text-left">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  AI Seeker SEO Health Score
                </p>
              </div>
              <div className="flex items-baseline gap-2">
                <span
                  className={cn(
                    'text-5xl font-black tracking-tight',
                    SCORE_BAND_COLORS[band],
                  )}
                >
                  {latestSnapshot.seo_health_score ?? '—'}
                </span>
                <span className="text-sm text-muted-foreground">/ 100</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                Formula {latestSnapshot.formula_version} ·{' '}
                {latestSnapshot.capture_type}
              </p>

              {/* Delta vs previous */}
              {snapshotDiff?.previous && snapshotDiff.scoreDelta !== null && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border/40 bg-background/50 px-3 py-1">
                  {snapshotDiff.scoreDelta > 0 ? (
                    <>
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="text-xs font-bold text-emerald-500">
                        +{snapshotDiff.scoreDelta}
                      </span>
                    </>
                  ) : snapshotDiff.scoreDelta < 0 ? (
                    <>
                      <TrendingDown className="h-3.5 w-3.5 text-rose-500" />
                      <span className="text-xs font-bold text-rose-500">
                        {snapshotDiff.scoreDelta}
                      </span>
                    </>
                  ) : (
                    <>
                      <Minus className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-xs font-bold text-muted-foreground">
                        No change
                      </span>
                    </>
                  )}
                  <span className="text-[10px] text-muted-foreground">
                    vs previous
                  </span>
                </div>
              )}
            </div>

            {/* Breakdown preview */}
            <div className="flex-1 min-w-0">
              <button
                onClick={() => setBreakdownExpanded((v) => !v)}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 mb-3"
              >
                {breakdownExpanded ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
                {breakdownExpanded ? 'Hide' : 'Show'} score breakdown
              </button>

              {/* Compact issue counts */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <ScoreCount
                  label="Critical"
                  value={latestSnapshot.critical_count}
                  delta={
                    snapshotDiff?.severityChanges.critical ?? null
                  }
                  tone="critical"
                />
                <ScoreCount
                  label="High"
                  value={latestSnapshot.high_count}
                  delta={snapshotDiff?.severityChanges.high ?? null}
                  tone="high"
                />
                <ScoreCount
                  label="Medium"
                  value={latestSnapshot.medium_count}
                  delta={snapshotDiff?.severityChanges.medium ?? null}
                  tone="medium"
                />
                <ScoreCount
                  label="Low"
                  value={latestSnapshot.low_count}
                  delta={snapshotDiff?.severityChanges.low ?? null}
                  tone="low"
                />
              </div>

              {/* Full breakdown */}
              {breakdownExpanded && latestSnapshot.score_breakdown && (
                <div className="mt-4 rounded-lg border border-border/30 bg-background/40 p-3 text-[11px] font-mono space-y-1">
                  <BreakdownRow
                    label="Base"
                    value={
                      (latestSnapshot.score_breakdown as any).base ?? 100
                    }
                  />
                  <BreakdownRow
                    label={`Critical (${latestSnapshot.critical_count})`}
                    value={
                      (latestSnapshot.score_breakdown as any)
                        .criticalPenalty ?? 0
                    }
                  />
                  <BreakdownRow
                    label={`High (${latestSnapshot.high_count})`}
                    value={
                      (latestSnapshot.score_breakdown as any).highPenalty ?? 0
                    }
                  />
                  <BreakdownRow
                    label={`Medium (${latestSnapshot.medium_count})`}
                    value={
                      (latestSnapshot.score_breakdown as any).mediumPenalty ??
                      0
                    }
                  />
                  <BreakdownRow
                    label={`Low (${latestSnapshot.low_count})`}
                    value={
                      (latestSnapshot.score_breakdown as any).lowPenalty ?? 0
                    }
                  />
                  <BreakdownRow
                    label={`Broken links (${latestSnapshot.broken_link_count})`}
                    value={
                      (latestSnapshot.score_breakdown as any)
                        .brokenLinkPenalty ?? 0
                    }
                  />
                  <BreakdownRow
                    label={`Crawl failures (${latestSnapshot.crawl_failure_count})`}
                    value={
                      (latestSnapshot.score_breakdown as any)
                        .crawlFailurePenalty ?? 0
                    }
                  />
                  <BreakdownRow
                    label={
                      (latestSnapshot.score_breakdown as any)
                        .pagespeedAvailable
                        ? `PageSpeed avg ${latestSnapshot.pagespeed_avg_score?.toFixed(0) ?? '—'}`
                        : 'PageSpeed (unavailable)'
                    }
                    value={
                      (latestSnapshot.score_breakdown as any)
                        .pagespeedPenalty ?? null
                    }
                    unavailable={
                      !(latestSnapshot.score_breakdown as any)
                        .pagespeedAvailable
                    }
                  />
                  <div className="border-t border-border/30 mt-2 pt-2">
                    <BreakdownRow
                      label="Final score"
                      value={latestSnapshot.seo_health_score}
                      bold
                    />
                  </div>
                </div>
              )}

              {/* Compatibility / discovery notes */}
              {snapshotDiff?.compatibilityNote && (
                <p className="mt-3 text-[11px] text-amber-600">
                  ⚠️ {snapshotDiff.compatibilityNote}
                </p>
              )}
              {snapshotDiff?.discoveryNote && (
                <p className="mt-2 text-[11px] text-muted-foreground">
                  ℹ️ {snapshotDiff.discoveryNote}
                </p>
              )}
            </div>
          </div>

          {/* Diff summary */}
          {snapshotDiff?.previous && (
            <div className="mt-5 pt-4 border-t border-border/40 grid grid-cols-2 sm:grid-cols-4 gap-2">
              <DiffChip
                label="New issues"
                value={snapshotDiff.newIssues.length}
                tone="bad"
              />
              <DiffChip
                label="Resolved"
                value={snapshotDiff.resolvedIssues.length}
                tone="good"
              />
              <DiffChip
                label="Still open"
                value={snapshotDiff.stillOpenIssues.length}
                tone="neutral"
              />
              <DiffChip
                label="New broken links"
                value={snapshotDiff.newLinks.length}
                tone="bad"
              />
            </div>
          )}
        </Card>
      )}

      {/* ============================================================
          PHASE D — Snapshot history
          ============================================================ */}
      {snapshots.length > 0 && (
        <Card className="p-5 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <History className="h-4 w-4 text-primary" />
              <div>
                <p className="text-sm font-bold">Snapshot History</p>
                <p className="text-xs text-muted-foreground">
                  {snapshots.length} snapshot
                  {snapshots.length === 1 ? '' : 's'} recorded
                </p>
              </div>
            </div>

            <button
              onClick={() => setHistoryExpanded((v) => !v)}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              {historyExpanded ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
              {historyExpanded ? 'Hide' : 'Show'} all
            </button>
          </div>

          <div className="space-y-1.5">
            {snapshots
              .slice(0, historyExpanded ? undefined : 3)
              .map((snap, idx) => {
                const prev = snapshots[idx + 1];
                const delta =
                  prev &&
                  snap.seo_health_score !== null &&
                  prev.seo_health_score !== null
                    ? snap.seo_health_score - prev.seo_health_score
                    : null;

                return (
                  <div
                    key={snap.id}
                    className="flex items-center justify-between rounded-lg border border-border/30 bg-background/40 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          'font-black text-base tabular-nums',
                          SCORE_BAND_COLORS[scoreBand(snap.seo_health_score)],
                        )}
                      >
                        {snap.seo_health_score ?? '—'}
                      </span>
                      <span className="text-muted-foreground truncate">
                        {new Date(snap.captured_at).toLocaleString()}
                      </span>
                      <Badge
                        variant="outline"
                        className="rounded-md text-[9px] font-semibold"
                      >
                        {snap.capture_type}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span>C {snap.critical_count}</span>
                      <span>H {snap.high_count}</span>
                      <span>M {snap.medium_count}</span>
                      <span>L {snap.low_count}</span>
                      {delta !== null && (
                        <span
                          className={cn(
                            'font-bold tabular-nums',
                            delta > 0
                              ? 'text-emerald-500'
                              : delta < 0
                                ? 'text-rose-500'
                                : 'text-muted-foreground',
                          )}
                        >
                          {delta > 0 ? '+' : ''}
                          {delta}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </Card>
      )}

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <SummaryCard
            label="Critical"
            value={summary.bySeverity.critical}
            className="text-destructive"
          />
          <SummaryCard
            label="High"
            value={summary.bySeverity.high}
            className="text-orange-600"
          />
          <SummaryCard
            label="Medium"
            value={summary.bySeverity.medium}
            className="text-amber-600"
          />
          <SummaryCard
            label="Low"
            value={summary.bySeverity.low}
            className="text-blue-600"
          />
        </div>
      )}

      {/* Info bar */}
      <Card className="p-4 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity className="h-4 w-4 text-primary" />
          <div className="text-xs">
            <p className="font-semibold">Last audit: {lastRunLabel}</p>
            <p className="text-muted-foreground">
              {summary?.total ?? 0} unresolved issue
              {summary?.total === 1 ? '' : 's'}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={load}
          className="rounded-xl gap-2"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </Card>

      {/* Filters */}
      <Card className="p-4 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        <div className="flex flex-col sm:flex-row gap-3">
          <Select
            value={severityFilter}
            onValueChange={(v) =>
              setSeverityFilter(
                v as 'all' | 'critical' | 'high' | 'medium' | 'low',
              )
            }
          >
            <SelectTrigger className="h-11 w-full sm:w-48 rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
              <SelectValue placeholder="All Severities" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40 bg-card/90 backdrop-blur-2xl">
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={categoryFilter}
            onValueChange={(v) =>
              setCategoryFilter(
                v as 'all' | 'metadata' | 'technical' | 'content',
              )
            }
          >
            <SelectTrigger className="h-11 w-full sm:w-48 rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40 bg-card/90 backdrop-blur-2xl">
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="metadata">Metadata</SelectItem>
              <SelectItem value="technical">Technical</SelectItem>
              <SelectItem value="content">Content</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Phase C — Crawler */}
      <Card className="p-5 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <Bug className="h-4 w-4 text-primary" />
            <div>
              <p className="text-sm font-bold">Crawler</p>
              <p className="text-xs text-muted-foreground">
                {crawlRun
                  ? `Run ${crawlRun.id.slice(0, 8)} · ${crawlRun.status}`
                  : 'Never run'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {crawlRun &&
            (crawlRun.status === 'running' || crawlRun.status === 'queued') ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={load}
                  className="h-9 rounded-lg gap-1.5 text-xs font-semibold"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancelCrawl}
                  className="h-9 rounded-lg gap-1.5 text-xs font-semibold text-destructive hover:text-destructive"
                >
                  <StopCircle className="h-3.5 w-3.5" />
                  Cancel
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={handleStartCrawl}
                disabled={crawlStarting}
                className="h-9 rounded-lg gap-1.5 text-xs font-semibold"
              >
                {crawlStarting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <PlayCircle className="h-3.5 w-3.5" />
                )}
                Start Crawl
              </Button>
            )}
          </div>
        </div>

        {!crawlRun ? (
          <p className="text-xs text-muted-foreground py-6 text-center">
            No crawl has been run yet. Click &ldquo;Start Crawl&rdquo; to begin.
          </p>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">
                  {crawlRun.processed_urls} / {crawlRun.total_urls} URLs
                </span>
                <span className="text-muted-foreground">
                  {crawlQueue?.done ?? 0} done · {crawlQueue?.failed ?? 0} failed
                  · {crawlQueue?.pending ?? 0} pending
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{
                    width: `${
                      crawlRun.total_urls > 0
                        ? Math.min(
                            100,
                            (crawlRun.processed_urls / crawlRun.total_urls) *
                              100,
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
              <div className="rounded-lg border border-border/30 bg-background/40 px-3 py-2">
                <p className="text-[10px] uppercase text-muted-foreground">
                  Issues
                </p>
                <p className="text-sm font-bold">{crawlRun.issue_count}</p>
              </div>
              <div className="rounded-lg border border-border/30 bg-background/40 px-3 py-2">
                <p className="text-[10px] uppercase text-muted-foreground">
                  Broken Links
                </p>
                <p className="text-sm font-bold text-rose-500">
                  {crawlRun.broken_link_count}
                </p>
              </div>
              <div className="rounded-lg border border-border/30 bg-background/40 px-3 py-2">
                <p className="text-[10px] uppercase text-muted-foreground">
                  Failed
                </p>
                <p className="text-sm font-bold text-amber-500">
                  {crawlRun.failed_urls}
                </p>
              </div>
              <div className="rounded-lg border border-border/30 bg-background/40 px-3 py-2">
                <p className="text-[10px] uppercase text-muted-foreground">
                  Status
                </p>
                <p className="text-sm font-bold capitalize">
                  {crawlRun.status.replace('_', ' ')}
                </p>
              </div>
            </div>

            {crawlPages.length > 0 && (
              <button
                onClick={() => setCrawlExpanded((v) => !v)}
                className="mt-4 text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                {crawlExpanded ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
                {crawlExpanded ? 'Hide' : 'Show'} details ({crawlPages.length}{' '}
                pages, {crawlBroken.length} broken links)
              </button>
            )}

            {crawlExpanded && (
              <div className="mt-3 space-y-3">
                {crawlBroken.length > 0 && (
                  <div className="rounded-lg border border-rose-500/20 bg-rose-500/[0.03] p-3">
                    <p className="text-xs font-bold text-rose-600 mb-2">
                      Broken internal links ({crawlBroken.length})
                    </p>
                    <div className="space-y-1 max-h-48 overflow-y-auto">
                      {crawlBroken.slice(0, 20).map((link) => (
                        <div
                          key={link.id}
                          className="text-[11px] font-mono text-muted-foreground truncate"
                        >
                          <span className="text-rose-500">
                            {link.http_status ?? 'ERR'}
                          </span>{' '}
                          → {link.target_url}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {crawlProblemPages.length > 0 && (
                  <div className="rounded-lg border border-border/30 bg-background/40 p-3">
                    <p className="text-xs font-bold mb-2">
                      Pages with issues ({crawlProblemPages.length})
                    </p>
                    <div className="space-y-1 max-h-48 overflow-y-auto">
                      {crawlProblemPages.slice(0, 30).map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground truncate"
                        >
                          <span
                            className={
                              p.http_status && p.http_status >= 400
                                ? 'text-rose-500'
                                : 'text-amber-500'
                            }
                          >
                            {p.http_status ?? p.fetch_status}
                          </span>
                          <span className="truncate">
                            {p.normalized_url.replace(/^https?:\/\/[^/]+/, '')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </Card>

      {/* Phase B — PageSpeed */}
      <Card className="p-5 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <Gauge className="h-4 w-4 text-primary" />
            <div>
              <p className="text-sm font-bold">PageSpeed Insights</p>
              <p className="text-xs text-muted-foreground">
                {psiLastRun
                  ? `Last checked: ${new Date(psiLastRun).toLocaleString()}`
                  : 'Never checked'}
                {psiResults.length > 0 && (
                  <>
                    {' · '}
                    {psiUnresolvedCount} open
                  </>
                )}
              </p>
            </div>
          </div>

          {psiResults.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={psiStrategyFilter}
                onValueChange={(v) =>
                  setPsiStrategyFilter(v as 'all' | 'mobile' | 'desktop')
                }
              >
                <SelectTrigger className="h-9 w-[130px] rounded-lg border-border/60 bg-background/50 text-xs font-semibold">
                  <Filter className="h-3.5 w-3.5 mr-1.5" />
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent className="rounded-lg border-border/40 bg-card/90 backdrop-blur-2xl">
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="mobile">Mobile</SelectItem>
                  <SelectItem value="desktop">Desktop</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant={psiShowResolved ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPsiShowResolved((v) => !v)}
                className="h-9 rounded-lg gap-1.5 text-xs font-semibold"
              >
                <Check className="h-3.5 w-3.5" />
                {psiShowResolved ? 'Hiding nothing' : 'Resolved hidden'}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCsv}
                className="h-9 rounded-lg gap-1.5 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5" />
                CSV
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleCleanup}
                disabled={psiCleaning}
                className="h-9 rounded-lg gap-1.5 text-xs font-semibold"
                title="Keep only the 5 latest runs per URL+strategy"
              >
                {psiCleaning ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Cleanup
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleClearAll}
                disabled={psiCleaning}
                className="h-9 rounded-lg gap-1.5 text-xs font-semibold text-destructive hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </Button>
            </div>
          )}
        </div>

        {psiResults.length === 0 ? (
          <p className="text-xs text-muted-foreground py-6 text-center">
            No PageSpeed data yet. Click &ldquo;Run PageSpeed&rdquo; to fetch.
          </p>
        ) : Object.keys(psiGrouped).length === 0 ? (
          <p className="text-xs text-muted-foreground py-6 text-center">
            All results are hidden by your current filters.
          </p>
        ) : (
          <div className="space-y-3">
            {Object.entries(psiGrouped).map(([url, rows]) => (
              <div
                key={url}
                className="rounded-xl border border-border/30 bg-background/50 p-3"
              >
                <p className="text-xs font-mono text-muted-foreground truncate mb-2">
                  {url.replace(/^https?:\/\//, '')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {rows.map((r) => (
                    <PageSpeedStrategyCard
                      key={r.id}
                      result={r}
                      onResolve={handleResolvePsi}
                      onUnresolve={handleUnresolvePsi}
                      busy={psiActionLoading === r.id}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : results.length === 0 ? (
        <Card className="p-16 text-center bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/10">
            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
          </div>
          <h3 className="mt-4 font-bold text-lg">No issues found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {summary?.lastRunAt
              ? 'Run a new audit to check for updated issues.'
              : 'Click "Run New Audit" to analyze the site.'}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {results.map((result) => (
            <AuditResultCard
              key={result.id}
              result={result}
              onResolve={handleResolve}
              resolving={resolving === result.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// Phase D subcomponents
// ============================================================

function ScoreCount({
  label,
  value,
  delta,
  tone,
}: {
  label: string;
  value: number;
  delta: number | null;
  tone: 'critical' | 'high' | 'medium' | 'low';
}) {
  const toneClass: Record<string, string> = {
    critical: 'text-destructive',
    high: 'text-orange-600',
    medium: 'text-amber-600',
    low: 'text-blue-600',
  };
  return (
    <div className="rounded-lg border border-border/30 bg-background/40 px-3 py-2">
      <p className="text-[10px] uppercase text-muted-foreground tracking-wider">
        {label}
      </p>
      <div className="flex items-baseline gap-1.5">
        <p className={cn('text-lg font-black tabular-nums', toneClass[tone])}>
          {value}
        </p>
        {delta !== null && delta !== 0 && (
          <span
            className={cn(
              'text-[10px] font-bold',
              delta < 0 ? 'text-emerald-500' : 'text-rose-500',
            )}
          >
            {delta > 0 ? '+' : ''}
            {delta}
          </span>
        )}
      </div>
    </div>
  );
}

function BreakdownRow({
  label,
  value,
  bold = false,
  unavailable = false,
}: {
  label: string;
  value: number | null;
  bold?: boolean;
  unavailable?: boolean;
}) {
  const display = unavailable
    ? 'n/a'
    : value === null
      ? '—'
      : value > 0
        ? `+${value}`
        : String(value);

  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={cn(
          'tabular-nums',
          bold && 'font-bold',
          unavailable && 'text-muted-foreground italic',
          !unavailable && value !== null && value < 0 && 'text-rose-500',
          !unavailable && value !== null && value > 0 && 'text-emerald-500',
        )}
      >
        {display}
      </span>
    </div>
  );
}

function DiffChip({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: 'good' | 'bad' | 'neutral';
}) {
  const toneClass: Record<string, string> = {
    good: 'text-emerald-500',
    bad: 'text-rose-500',
    neutral: 'text-muted-foreground',
  };
  return (
    <div className="rounded-lg border border-border/30 bg-background/40 px-3 py-2">
      <p className="text-[10px] uppercase text-muted-foreground tracking-wider">
        {label}
      </p>
      <p className={cn('text-sm font-bold tabular-nums', toneClass[tone])}>
        {value}
      </p>
    </div>
  );
}

// ============================================================
// Existing subcomponents (unchanged)
// ============================================================

function SummaryCard({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className?: string;
}) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className={cn('mt-1 text-2xl font-extrabold', className)}>{value}</p>
    </Card>
  );
}

function AuditResultCard({
  result,
  onResolve,
  resolving,
}: {
  result: SeoAuditResult;
  onResolve: (id: string) => void;
  resolving: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  const severityConfig =
    SEVERITY_CONFIG[result.severity] ?? SEVERITY_CONFIG.low;
  const SeverityIcon = severityConfig.icon;
  const categoryLabel =
    CATEGORY_CONFIG[result.category] ?? result.category;

  const examples = (result.details?.examples ?? []) as Array<{
    path?: string;
    title?: string;
    length?: number;
    expiredAt?: string;
    canonical?: string;
    paths?: string[];
  }>;

  const checkType = (result.details?.check as string) ?? null;

  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={cn(
                'rounded-lg gap-1.5 font-bold',
                severityConfig.className,
              )}
            >
              <SeverityIcon className="h-3 w-3" />
              {severityConfig.label}
            </Badge>
            <Badge
              variant="outline"
              className="rounded-lg font-semibold text-muted-foreground"
            >
              {categoryLabel}
            </Badge>
            {checkType && (
              <span className="text-[10px] font-mono text-muted-foreground/70">
                {checkType}
              </span>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onResolve(result.id)}
            disabled={resolving}
            className="rounded-xl gap-2 shrink-0"
          >
            {resolving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}
            Mark resolved
          </Button>
        </div>

        <p className="mt-3 text-sm font-semibold leading-snug">
          {result.issue}
        </p>

        {result.path && (
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-mono truncate">{result.path}</span>
            <a
              href={result.path}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Open
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}

        {examples.length > 0 && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mt-3 text-xs font-semibold text-primary hover:underline"
          >
            {expanded
              ? 'Hide examples'
              : `Show ${examples.length} example${examples.length === 1 ? '' : 's'}`}
          </button>
        )}

        {expanded && examples.length > 0 && (
          <div className="mt-3 space-y-2 rounded-xl border border-border/40 bg-background/40 p-3">
            {examples.map((ex, idx) => {
              if (ex.paths && Array.isArray(ex.paths)) {
                return (
                  <div
                    key={idx}
                    className="rounded-lg border border-border/30 bg-background/60 p-2.5"
                  >
                    <p className="text-xs font-semibold">
                      {ex.title || ex.path}
                    </p>
                    <ul className="mt-1 space-y-0.5">
                      {ex.paths.map((p, i) => (
                        <li
                          key={i}
                          className="text-[11px] font-mono text-muted-foreground truncate"
                        >
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              }

              return (
                <div
                  key={idx}
                  className="rounded-lg border border-border/30 bg-background/60 p-2.5"
                >
                  {ex.title && (
                    <p className="text-xs font-semibold truncate">
                      {ex.title}
                    </p>
                  )}
                  {ex.path && (
                    <a
                      href={ex.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono text-primary hover:underline truncate block"
                    >
                      {ex.path}
                    </a>
                  )}
                  {ex.length !== undefined && (
                    <p className="text-[11px] text-muted-foreground">
                      Length: {ex.length}
                    </p>
                  )}
                  {ex.expiredAt && (
                    <p className="text-[11px] text-muted-foreground">
                      Expired: {new Date(ex.expiredAt).toLocaleDateString()}
                    </p>
                  )}
                  {ex.canonical && (
                    <p className="text-[11px] font-mono text-muted-foreground truncate">
                      → {ex.canonical}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-3 text-[10px] text-muted-foreground/70">
          Detected: {new Date(result.run_at).toLocaleString()}
        </p>
      </div>
    </Card>
  );
}

function MetricChip({
  label,
  value,
  status,
}: {
  label: string;
  value: string;
  status: MetricStatus;
}) {
  return (
    <div className="rounded border border-border/30 bg-background/40 px-2 py-1.5">
      <div className="flex items-center gap-1.5">
        <span className={cn('h-1.5 w-1.5 rounded-full', STATUS_BG[status])} />
        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
          {label}
        </p>
      </div>
      <p className={cn('mt-0.5 text-xs font-bold', STATUS_COLORS[status])}>
        {value}
      </p>
    </div>
  );
}

function PageSpeedStrategyCard({
  result,
  onResolve,
  onUnresolve,
  busy,
}: {
  result: PageSpeedResult;
  onResolve: (id: string) => void;
  onUnresolve: (id: string) => void;
  busy: boolean;
}) {
  const perf = result.lighthouse_performance;
  const perfS = perfStatus(perf);

  const statusLabel =
    result.fetch_status === 'ok'
      ? 'Live'
      : result.fetch_status === 'unavailable'
        ? 'Lab only'
        : result.fetch_status === 'no_key'
          ? 'No API key'
          : 'Error';

  return (
    <div
      className={cn(
        'rounded-lg border p-3 transition-colors',
        result.resolved
          ? 'border-emerald-500/30 bg-emerald-500/[0.04]'
          : 'border-border/30 bg-muted/20',
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {result.strategy}
          </span>
          {result.resolved && (
            <Badge className="rounded-md border-0 bg-emerald-500/15 text-emerald-600 text-[9px] font-bold px-1.5 py-0">
              <CheckCircle2 className="h-2.5 w-2.5 mr-0.5" />
              Resolved
            </Badge>
          )}
        </div>
        <span className="text-[10px] text-muted-foreground">
          {statusLabel}
        </span>
      </div>

      {perf !== null ? (
        <>
          <div className="flex items-baseline gap-2">
            <span className={cn('text-2xl font-black', STATUS_COLORS[perfS])}>
              {perf}
            </span>
            <span className="text-xs text-muted-foreground">/ 100</span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3">
            {result.lcp_ms !== null && (
              <MetricChip
                label="LCP"
                value={`${(result.lcp_ms / 1000).toFixed(2)}s`}
                status={lcpStatus(result.lcp_ms)}
              />
            )}
            {result.cls !== null && (
              <MetricChip
                label="CLS"
                value={result.cls.toFixed(3)}
                status={clsStatus(result.cls)}
              />
            )}
            {result.inp_ms !== null && (
              <MetricChip
                label="INP"
                value={`${result.inp_ms}ms`}
                status={inpStatus(result.inp_ms)}
              />
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="text-[10px] text-muted-foreground truncate">
              {result.field_category ? (
                <>
                  Field:{' '}
                  <span className="font-semibold">
                    {result.field_category}
                  </span>
                </>
              ) : (
                'No field data yet'
              )}
            </div>

            {result.resolved ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onUnresolve(result.id)}
                disabled={busy}
                className="h-7 rounded-md gap-1 text-[10px] font-semibold"
              >
                {busy ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Undo2 className="h-3 w-3" />
                )}
                Reopen
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onResolve(result.id)}
                disabled={busy}
                className="h-7 rounded-md gap-1 text-[10px] font-semibold"
              >
                {busy ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Check className="h-3 w-3" />
                )}
                Resolve
              </Button>
            )}
          </div>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">
          {result.error_message ?? 'No data
