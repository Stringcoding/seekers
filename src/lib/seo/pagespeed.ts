// src/lib/seo/pagespeed.ts
//
// Thin client for the Google PageSpeed Insights API (v5).
// Docs: https://developers.google.com/speed/docs/insights/v5/get-started
//
// Design:
//   - Single function: fetchPageSpeed(url, strategy)
//   - Never throws. Returns a structured result with status.
//   - If PAGESPEED_API_KEY is missing, returns status 'no_key'
//     so callers can gracefully skip without crashing.

import 'server-only';

const PSI_ENDPOINT =
  'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';

export type PsiStrategy = 'mobile' | 'desktop';

export type PsiStatus = 'ok' | 'error' | 'unavailable' | 'no_key';

export interface PsiResult {
  url: string;
  strategy: PsiStrategy;
  status: PsiStatus;
  errorMessage?: string;

  // Lighthouse lab scores (0-100)
  performance?: number;
  accessibility?: number;
  bestPractices?: number;
  seo?: number;

  // Core Web Vitals — lab
  lcpMs?: number;
  cls?: number;
  inpMs?: number;
  tbtMs?: number;
  fcpMs?: number;
  speedIndexMs?: number;

  // CrUX field data (real users) — may be undefined
  fieldLcpMs?: number;
  fieldCls?: number;
  fieldInpMs?: number;
  fieldCategory?: 'FAST' | 'AVERAGE' | 'SLOW';

  raw?: unknown;
}

function num(v: unknown): number | undefined {
  const n = typeof v === 'string' ? parseFloat(v) : (v as number);
  return typeof n === 'number' && isFinite(n) ? n : undefined;
}

function scoreToPercent(v: unknown): number | undefined {
  const n = num(v);
  return n === undefined ? undefined : Math.round(n * 100);
}

function parseAuditMs(audits: Record<string, any>, key: string) {
  const a = audits?.[key];
  const v = a?.numericValue;
  return typeof v === 'number' ? Math.round(v) : undefined;
}

function parseAuditRaw(audits: Record<string, any>, key: string) {
  const a = audits?.[key];
  const v = a?.numericValue;
  return typeof v === 'number' ? v : undefined;
}

export async function fetchPageSpeed(
  url: string,
  strategy: PsiStrategy = 'mobile',
): Promise<PsiResult> {
  const apiKey = process.env.PAGESPEED_API_KEY;

  if (!apiKey) {
    return {
      url,
      strategy,
      status: 'no_key',
      errorMessage:
        'PAGESPEED_API_KEY is not set. Add it to env vars to enable this check.',
    };
  }

  const params = new URLSearchParams();
  params.set('url', url);
  params.set('strategy', strategy);
  params.set('key', apiKey);
  params.append('category', 'performance');
  params.append('category', 'accessibility');
  params.append('category', 'best-practices');
  params.append('category', 'seo');

  const endpoint = `${PSI_ENDPOINT}?${params.toString()}`;

  try {
    const res = await fetch(endpoint, {
      method: 'GET',
      cache: 'no-store',
    });

    const json = (await res.json()) as any;

    if (!res.ok) {
      // PSI returns 400/500 with error body
      const msg =
        json?.error?.message ??
        `PageSpeed API returned HTTP ${res.status}`;
      return {
        url,
        strategy,
        status: 'error',
        errorMessage: msg,
        raw: json,
      };
    }

    // ----------------------------------------------------------
    // Lighthouse lab data
    // ----------------------------------------------------------
    const lh = json.lighthouseResult;
    const categories = lh?.categories ?? {};
    const audits = lh?.audits ?? {};

    const performance = scoreToPercent(categories.performance?.score);
    const accessibility = scoreToPercent(categories.accessibility?.score);
    const bestPractices = scoreToPercent(categories['best-practices']?.score);
    const seo = scoreToPercent(categories.seo?.score);

    const lcpMs = parseAuditMs(audits, 'largest-contentful-paint');
    const cls = parseAuditRaw(audits, 'cumulative-layout-shift');
    const inpMs =
      parseAuditMs(audits, 'interaction-to-next-paint') ??
      parseAuditMs(audits, 'experimental-interaction-to-next-paint');
    const tbtMs = parseAuditMs(audits, 'total-blocking-time');
    const fcpMs = parseAuditMs(audits, 'first-contentful-paint');
    const speedIndexMs = parseAuditMs(audits, 'speed-index');

    // ----------------------------------------------------------
    // CrUX field data (may be missing for low-traffic URLs)
    // ----------------------------------------------------------
    const le = json.loadingExperience;
    const metrics = le?.metrics ?? {};
    const fieldLcpMs = num(metrics.LARGEST_CONTENTFUL_PAINT_MS?.percentile);
    const fieldClsRaw = num(metrics.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile);
    const fieldCls = fieldClsRaw !== undefined ? fieldClsRaw / 100 : undefined;
    const fieldInpMs =
      num(metrics.INTERACTION_TO_NEXT_PAINT?.percentile) ??
      num(metrics.EXPERIMENTAL_INTERACTION_TO_NEXT_PAINT?.percentile);
    const fieldCategory = le?.overall_category as
      | 'FAST'
      | 'AVERAGE'
      | 'SLOW'
      | undefined;

    const hasFieldData =
      fieldLcpMs !== undefined ||
      fieldCls !== undefined ||
      fieldInpMs !== undefined;

    return {
      url,
      strategy,
      status: hasFieldData ? 'ok' : 'unavailable',
      performance,
      accessibility,
      bestPractices,
      seo,
      lcpMs,
      cls,
      inpMs,
      tbtMs,
      fcpMs,
      speedIndexMs,
      fieldLcpMs,
      fieldCls,
      fieldInpMs,
      fieldCategory,
      raw: json,
    };
  } catch (err) {
    return {
      url,
      strategy,
      status: 'error',
      errorMessage: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}
