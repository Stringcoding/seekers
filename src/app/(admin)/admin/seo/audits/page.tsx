'use client';

import { useCallback, useEffect, useState } from 'react';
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
  type PageSpeedResult,
} from '@/lib/actions/admin/seo/get-pagespeed-results';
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

  // ----------------------------------------------------------
  // Phase B — PageSpeed state
  // ----------------------------------------------------------
  const [psiRunning, setPsiRunning] = useState(false);
  const [psiResults, setPsiResults] = useState<PageSpeedResult[]>([]);
  const [psiLastRun, setPsiLastRun] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [summaryData, resultsData, psi, psiLast] = await Promise.all([
      getAuditSummary(),
      getAuditResults({
        severity: severityFilter,
        category: categoryFilter,
      }),
      getLatestPageSpeedResults(),
      getPageSpeedLastRun(),
    ]);
    setSummary(summaryData);
    setResults(resultsData);
    setPsiResults(psi);
    setPsiLastRun(psiLast);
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

  // ----------------------------------------------------------
  // Phase B — PageSpeed handler
  // ----------------------------------------------------------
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

  const lastRunLabel = summary?.lastRunAt
    ? new Date(summary.lastRunAt).toLocaleString()
    : 'Never';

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
                Run PageSpeed Audit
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
              <SelectValue />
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
              <SelectValue />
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

      {/* Phase B — PageSpeed Insights */}
      <Card className="p-5 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Gauge className="h-4 w-4 text-primary" />
            <div>
              <p className="text-sm font-bold">PageSpeed Insights</p>
              <p className="text-xs text-muted-foreground">
                {psiLastRun
                  ? `Last checked: ${new Date(psiLastRun).toLocaleString()}`
                  : 'Never checked'}
              </p>
            </div>
          </div>
        </div>

        {psiResults.length === 0 ? (
          <p className="text-xs text-muted-foreground py-6 text-center">
            No PageSpeed data yet. Click &ldquo;Run PageSpeed Audit&rdquo; to fetch.
          </p>
        ) : (
          <div className="space-y-3">
            {Object.entries(
              psiResults.reduce<Record<string, PageSpeedResult[]>>((acc, r) => {
                (acc[r.normalized_url] ??= []).push(r);
                return acc;
              }, {}),
            ).map(([url, rows]) => (
              <div
                key={url}
                className="rounded-xl border border-border/30 bg-background/50 p-3"
              >
                <p className="text-xs font-mono text-muted-foreground truncate mb-2">
                  {url.replace(/^https?:\/\//, '')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {rows.map((r) => (
                    <PageSpeedStrategyCard key={r.id} result={r} />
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
// SUB-COMPONENTS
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
        {/* Top row: severity + category + resolve */}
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

        {/* Issue text */}
        <p className="mt-3 text-sm font-semibold leading-snug">
          {result.issue}
        </p>

        {/* Path if present */}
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

        {/* Examples expand toggle */}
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

        {/* Examples list */}
        {expanded && examples.length > 0 && (
          <div className="mt-3 space-y-2 rounded-xl border border-border/40 bg-background/40 p-3">
            {examples.map((ex, idx) => {
              // Handle duplicate-titles example (has paths array)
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

              // Handle standard example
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

        {/* Run timestamp */}
        <p className="mt-3 text-[10px] text-muted-foreground/70">
          Detected: {new Date(result.run_at).toLocaleString()}
        </p>
      </div>
    </Card>
  );
}

// ============================================================
// Phase B — PageSpeed UI
// ============================================================

function PageSpeedStrategyCard({ result }: { result: PageSpeedResult }) {
  const perf = result.lighthouse_performance;
  const perfColor =
    perf === null
      ? 'text-muted-foreground'
      : perf >= 90
        ? 'text-emerald-500'
        : perf >= 50
          ? 'text-amber-500'
          : 'text-rose-500';

  const statusLabel =
    result.fetch_status === 'ok'
      ? 'Live data'
      : result.fetch_status === 'unavailable'
        ? 'Lab only'
        : result.fetch_status === 'no_key'
          ? 'No API key'
          : 'Error';

  return (
    <div className="rounded-lg border border-border/30 bg-muted/20 p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          {result.strategy}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {statusLabel}
        </span>
      </div>

      {perf !== null ? (
        <>
          <div className="flex items-baseline gap-2">
            <span className={cn('text-2xl font-black', perfColor)}>
              {perf}
            </span>
            <span className="text-xs text-muted-foreground">/ 100</span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3 text-[10px]">
            {result.lcp_ms !== null && (
              <Metric
                label="LCP"
                value={`${(result.lcp_ms / 1000).toFixed(2)}s`}
              />
            )}
            {result.cls !== null && (
              <Metric label="CLS" value={result.cls.toFixed(3)} />
            )}
            {result.inp_ms !== null && (
              <Metric label="INP" value={`${result.inp_ms}ms`} />
            )}
          </div>

          {result.field_category && (
            <p className="mt-2 text-[10px] text-muted-foreground">
              Field data:{' '}
              <span className="font-semibold">{result.field_category}</span>
            </p>
          )}
        </>
      ) : (
        <p className="text-xs text-muted-foreground">
          {result.error_message ?? 'No data'}
        </p>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-border/30 bg-background/40 px-2 py-1">
      <p className="text-muted-foreground">{label}</p>
      <p className="font-bold text-foreground">{value}</p>
    </div>
  );
}
