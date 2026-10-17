// src/lib/seo/url-utils.ts
//
// URL normalization + allowlist helpers for the crawler.
//
// Design goals:
//   - Prevent SSRF (never fetch arbitrary external hosts)
//   - Dedupe URLs that differ only in query order, trailing slash, hash
//   - Reject dangerous schemes, localhost, private IPs, cloud metadata IPs

import { SITE_URL } from '@/lib/constants/site';

// ------------------------------------------------------------
// Allowed hosts — the ONLY hosts the crawler will fetch
// ------------------------------------------------------------
const ALLOWED_HOSTS = (() => {
  try {
    const base = new URL(SITE_URL);
    // Allow www + non-www of the configured site
    const bare = base.hostname.replace(/^www\./, '');
    return new Set<string>([
      base.hostname,
      bare,
      `www.${bare}`,
    ]);
  } catch {
    return new Set<string>();
  }
})();

// ------------------------------------------------------------
// Tracking params to strip
// ------------------------------------------------------------
const TRACKING_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'fbclid',
  'gclid',
  'mc_cid',
  'mc_eid',
  'ref',
  'source',
];

// ------------------------------------------------------------
// Dangerous scheme / host patterns
// ------------------------------------------------------------
const DANGEROUS_SCHEMES = /^(file|ftp|gopher|data|javascript|mailto|tel):/i;
const LOCALHOST_PATTERN = /^(localhost|127\.|0\.0\.0\.0|::1)/i;
const PRIVATE_IP_PATTERN =
  /^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.|169\.254\.)/;
const METADATA_IP = '169.254.169.254';

// ------------------------------------------------------------
// Normalize a URL for dedupe purposes
// ------------------------------------------------------------
export function normalizeUrl(raw: string, base?: string): string | null {
  try {
    const url = new URL(raw, base || SITE_URL);

    // Force https
    url.protocol = 'https:';

    // Lowercase host
    url.hostname = url.hostname.toLowerCase();

    // Strip tracking params
    for (const p of TRACKING_PARAMS) {
      url.searchParams.delete(p);
    }

    // Sort remaining params for stable dedupe
    const sortedParams = Array.from(url.searchParams.entries())
      .sort(([a], [b]) => a.localeCompare(b));
    url.search = sortedParams.length
      ? `?${new URLSearchParams(sortedParams).toString()}`
      : '';

    // Drop hash
    url.hash = '';

    // Trailing slash normalization (drop except root)
    if (url.pathname !== '/' && url.pathname.endsWith('/')) {
      url.pathname = url.pathname.replace(/\/+$/, '');
    }

    return url.toString();
  } catch {
    return null;
  }
}

// ------------------------------------------------------------
// SSRF guard — returns true only if safe to fetch
// ------------------------------------------------------------
export function isAllowedTarget(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;

  // Scheme check
  if (DANGEROUS_SCHEMES.test(rawUrl)) return false;

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return false;
  }

  // Only http/https
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;

  const host = url.hostname.toLowerCase();

  // Block localhost / private / metadata
  if (LOCALHOST_PATTERN.test(host)) return false;
  if (PRIVATE_IP_PATTERN.test(host)) return false;
  if (host === METADATA_IP) return false;

  // Block GCP / AWS metadata hostnames
  if (
    host === 'metadata.google.internal' ||
    host === 'metadata' ||
    host.endsWith('.internal')
  ) {
    return false;
  }

  // Must be on our allowlist
  if (ALLOWED_HOSTS.size === 0) return false;
  if (!ALLOWED_HOSTS.has(host)) return false;

  return true;
}

// ------------------------------------------------------------
// Extract unique normalized internal links from HTML
// ------------------------------------------------------------
export function extractInternalLinks(
  html: string,
  baseUrl: string,
  maxLinks = 500,
): string[] {
  const seen = new Set<string>();
  const results: string[] = [];

  // Match <a ... href="..."> — simple regex, good enough for SEO checks
  const anchorRegex = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi;

  let match: RegExpExecArray | null;
  while ((match = anchorRegex.exec(html)) !== null) {
    const rawHref = match[1].trim();

    // Skip anchors-only, mailto, tel, javascript
    if (
      !rawHref ||
      rawHref.startsWith('#') ||
      /^(mailto:|tel:|javascript:)/i.test(rawHref)
    ) {
      continue;
    }

    const normalized = normalizeUrl(rawHref, baseUrl);
    if (!normalized) continue;
    if (!isAllowedTarget(normalized)) continue;

    if (!seen.has(normalized)) {
      seen.add(normalized);
      results.push(normalized);
      if (results.length >= maxLinks) break;
    }
  }

  return results;
}

// ------------------------------------------------------------
// Same-origin check — for redirect final URL validation
// ------------------------------------------------------------
export function isSameOrigin(url: string): boolean {
  try {
    const u = new URL(url);
    return ALLOWED_HOSTS.has(u.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export const CRAWLER_ALLOWED_HOSTS = Array.from(ALLOWED_HOSTS);
