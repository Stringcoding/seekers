// src/lib/seo/fingerprint.ts
//
// Stable fingerprints for diffing audit state across snapshots.
//
// Rules (per Phase D spec):
//   - Aggregate findings (no path) → count ONCE, regardless of affected count
//     e.g. "job_missing_company" affects 20 jobs but is 1 issue
//   - Per-URL findings (has path)  → count per URL
//     e.g. "crawl_missing_meta::/jobs/xyz"
//
// The fingerprint must NOT include the description or timestamp — those
// change between runs even when the issue is identical.

export interface IssueLike {
  id?: string;
  path: string | null;
  issue: string;
  details: Record<string, unknown> | null;
  category: string;
  severity: string;
}

export interface LinkLike {
  target_url: string;
  normalized_target?: string | null;
  category: string;
}

// ------------------------------------------------------------
// Issue fingerprint
// ------------------------------------------------------------
export function makeIssueFingerprint(issue: IssueLike): string {
  const check = extractCheckType(issue);

  // Aggregate finding (no path) — one fingerprint per check type
  if (!issue.path) {
    return `agg::${check}`;
  }

  // Per-URL finding — one fingerprint per (check, url)
  return `${check}::${normalizePath(issue.path)}`;
}

// ------------------------------------------------------------
// Link fingerprint
// ------------------------------------------------------------
export function makeLinkFingerprint(link: LinkLike): string {
  const target = link.normalized_target || link.target_url;
  return `${link.category}::${normalizePath(target)}`;
}

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------

function extractCheckType(issue: IssueLike): string {
  const details = issue.details as Record<string, unknown> | null;
  const check = details?.check;
  if (typeof check === 'string' && check.length > 0) return check;

  // Fallback: derive from category + a normalized slug of the issue text.
  // This is a last resort — check field should always be present.
  const slug = issue.issue
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
  return `${issue.category}_${slug}`;
}

function normalizePath(input: string): string {
  try {
    // Full URL → extract pathname (stable across www/non-www)
    const url = new URL(input);
    let path = url.pathname.replace(/\/+$/, '') || '/';
    // Drop tracking params if any survived
    const drop = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    drop.forEach((p) => url.searchParams.delete(p));
    const search = url.searchParams.toString();
    if (search) path += `?${search}`;
    return path;
  } catch {
    // Already a path — just normalize slashes
    return input.replace(/\/+$/, '') || '/';
  }
}

// ------------------------------------------------------------
// Sorted array helpers (for stable DB storage)
// ------------------------------------------------------------
export function fingerprintIssues(issues: IssueLike[]): string[] {
  const set = new Set<string>();
  for (const i of issues) {
    set.add(makeIssueFingerprint(i));
  }
  return Array.from(set).sort();
}

export function fingerprintLinks(links: LinkLike[]): string[] {
  const set = new Set<string>();
  for (const l of links) {
    set.add(makeLinkFingerprint(l));
  }
  return Array.from(set).sort();
}
