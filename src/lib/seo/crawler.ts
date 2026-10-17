// src/lib/seo/crawler.ts
//
// SSRF-safe single-URL crawler for the SEO audit.
// Fetches a URL, parses SEO signals, returns a structured result.
//
// Never throws. Always returns a result with a fetch_status.
// Refuses to follow redirects outside the allowlist.

import 'server-only';
import {
  isAllowedTarget,
  isSameOrigin,
  extractInternalLinks,
  normalizeUrl,
} from './url-utils';

// ------------------------------------------------------------
// Types
// ------------------------------------------------------------
export interface CrawlRedirectHop {
  url: string;
  status: number;
}

export interface CrawlPageResult {
  url: string;
  normalizedUrl: string;
  finalUrl: string | null;
  httpStatus: number | null;
  redirectCount: number;
  redirectChain: CrawlRedirectHop[];

  responseTimeMs: number | null;
  sizeBytes: number | null;

  title: string | null;
  titleLength: number | null;
  metaDescription: string | null;
  metaDescriptionLength: number | null;
  canonical: string | null;
  canonicalMatchesSelf: boolean | null;
  metaRobots: string | null;
  h1Count: number;
  h1Text: string | null;
  jsonldTypes: string[];

  internalLinks: string[];

  fetchStatus: 'ok' | 'error' | 'timeout' | 'blocked' | 'skipped';
  errorMessage: string | null;
}

export interface CrawlOptions {
  timeoutMs?: number;
  maxRedirects?: number;
  maxBytes?: number;
  userAgent?: string;
}

const DEFAULT_OPTIONS: Required<CrawlOptions> = {
  timeoutMs: 15_000,
  maxRedirects: 5,
  maxBytes: 3_000_000, // 3 MB — plenty for HTML pages
  userAgent:
    'Mozilla/5.0 (compatible; AISeekerBot/1.0; +https://www.aiseeker.online)',
};

// ------------------------------------------------------------
// HTML parsing helpers (regex-based; no DOM library needed)
// ------------------------------------------------------------
function extractTitle(html: string): string | null {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!m) return null;
  const t = m[1].replace(/\s+/g, ' ').trim();
  return t.length > 0 ? t : null;
}

function extractMetaContent(html: string, name: string): string | null {
  // Handles attribute order both ways
  const re1 = new RegExp(
    `<meta\\s+[^>]*name\\s*=\\s*["']${name}["'][^>]*content\\s*=\\s*["']([^"']*)["']`,
    'i',
  );
  const re2 = new RegExp(
    `<meta\\s+[^>]*content\\s*=\\s*["']([^"']*)["'][^>]*name\\s*=\\s*["']${name}["']`,
    'i',
  );
  const m = html.match(re1) || html.match(re2);
  return m ? m[1].trim() : null;
}

function extractCanonical(html: string): string | null {
  const re1 = /<link\s+[^>]*rel\s*=\s*["']canonical["'][^>]*href\s*=\s*["']([^"']+)["']/i;
  const re2 = /<link\s+[^>]*href\s*=\s*["']([^"']+)["'][^>]*rel\s*=\s*["']canonical["']/i;
  const m = html.match(re1) || html.match(re2);
  return m ? m[1].trim() : null;
}

function extractH1s(html: string): string[] {
  const results: string[] = [];
  const re = /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const text = m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (text) results.push(text);
  }
  return results;
}

function extractJsonLdTypes(html: string): string[] {
  const types = new Set<string>();
  const re =
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(m[1]);

      const walk = (obj: unknown) => {
        if (Array.isArray(obj)) {
          obj.forEach(walk);
          return;
        }
        if (obj && typeof obj === 'object') {
          const o = obj as Record<string, unknown>;
          const t = o['@type'];
          if (typeof t === 'string') types.add(t);
          if (Array.isArray(t)) t.forEach((x) => typeof x === 'string' && types.add(x));
          if (o['@graph']) walk(o['@graph']);
        }
      };

      walk(parsed);
    } catch {
      // Ignore invalid JSON-LD
    }
  }

  return Array.from(types);
}

function parseHtml(html: string, url: string): Omit<
  CrawlPageResult,
  | 'url'
  | 'normalizedUrl'
  | 'finalUrl'
  | 'httpStatus'
  | 'redirectCount'
  | 'redirectChain'
  | 'responseTimeMs'
  | 'sizeBytes'
  | 'fetchStatus'
  | 'errorMessage'
> {
  const title = extractTitle(html);
  const metaDescription = extractMetaContent(html, 'description');
  const metaRobots = extractMetaContent(html, 'robots');
  const canonicalRaw = extractCanonical(html);
  const h1s = extractH1s(html);
  const jsonldTypes = extractJsonLdTypes(html);
  const internalLinks = extractInternalLinks(html, url);

  const normalizedSelf = normalizeUrl(url);
  const normalizedCanonical = canonicalRaw
    ? normalizeUrl(canonicalRaw, url)
    : null;

  return {
    title,
    titleLength: title ? title.length : null,
    metaDescription,
    metaDescriptionLength: metaDescription
      ? metaDescription.length
      : null,
    canonical: canonicalRaw,
    canonicalMatchesSelf:
      normalizedCanonical && normalizedSelf
        ? normalizedCanonical === normalizedSelf
        : null,
    metaRobots,
    h1Count: h1s.length,
    h1Text: h1s[0] ?? null,
    jsonldTypes,
    internalLinks,
  };
}

// ------------------------------------------------------------
// Main entry — fetch + parse a single URL
// ------------------------------------------------------------
export async function crawlUrl(
  rawUrl: string,
  options: CrawlOptions = {},
): Promise<CrawlPageResult> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const normalized = normalizeUrl(rawUrl) ?? rawUrl;

  // SSRF pre-check
  if (!isAllowedTarget(normalized)) {
    return {
      url: rawUrl,
      normalizedUrl: normalized,
      finalUrl: null,
      httpStatus: null,
      redirectCount: 0,
      redirectChain: [],
      responseTimeMs: null,
      sizeBytes: null,
      title: null,
      titleLength: null,
      metaDescription: null,
      metaDescriptionLength: null,
      canonical: null,
      canonicalMatchesSelf: null,
      metaRobots: null,
      h1Count: 0,
      h1Text: null,
      jsonldTypes: [],
      internalLinks: [],
      fetchStatus: 'blocked',
      errorMessage: 'Target URL is not on the allowed host list.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs);

  const startedAt = Date.now();

  try {
    // ------------------------------------------------------------
    // Manual redirect following so we can validate every hop
    // ------------------------------------------------------------
    let currentUrl = normalized;
    const chain: CrawlRedirectHop[] = [];
    let res: Response | null = null;

    for (let hop = 0; hop <= opts.maxRedirects; hop++) {
      if (!isAllowedTarget(currentUrl)) {
        clearTimeout(timer);
        return {
          url: rawUrl,
          normalizedUrl: normalized,
          finalUrl: currentUrl,
          httpStatus: null,
          redirectCount: chain.length,
          redirectChain: chain,
          responseTimeMs: Date.now() - startedAt,
          sizeBytes: null,
          title: null,
          titleLength: null,
          metaDescription: null,
          metaDescriptionLength: null,
          canonical: null,
          canonicalMatchesSelf: null,
          metaRobots: null,
          h1Count: 0,
          h1Text: null,
          jsonldTypes: [],
          internalLinks: [],
          fetchStatus: 'blocked',
          errorMessage: `Redirect target is not allowlisted: ${currentUrl}`,
        };
      }

      res = await fetch(currentUrl, {
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': opts.userAgent,
          Accept: 'text/html,application/xhtml+xml',
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location) break;

        const nextUrl = new URL(location, currentUrl).toString();
        chain.push({ url: currentUrl, status: res.status });

        if (hop === opts.maxRedirects) {
          clearTimeout(timer);
          return {
            url: rawUrl,
            normalizedUrl: normalized,
            finalUrl: nextUrl,
            httpStatus: res.status,
            redirectCount: chain.length,
            redirectChain: chain,
            responseTimeMs: Date.now() - startedAt,
            sizeBytes: null,
            title: null,
            titleLength: null,
            metaDescription: null,
            metaDescriptionLength: null,
            canonical: null,
            canonicalMatchesSelf: null,
            metaRobots: null,
            h1Count: 0,
            h1Text: null,
            jsonldTypes: [],
            internalLinks: [],
            fetchStatus: 'error',
            errorMessage: `Exceeded max redirects (${opts.maxRedirects}).`,
          };
        }

        currentUrl = nextUrl;
        continue;
      }

      // Non-redirect — we're done
      break;
    }

    clearTimeout(timer);

    if (!res) {
      return {
        url: rawUrl,
        normalizedUrl: normalized,
        finalUrl: currentUrl,
        httpStatus: null,
        redirectCount: chain.length,
        redirectChain: chain,
        responseTimeMs: Date.now() - startedAt,
        sizeBytes: null,
        title: null,
        titleLength: null,
        metaDescription: null,
        metaDescriptionLength: null,
        canonical: null,
        canonicalMatchesSelf: null,
        metaRobots: null,
        h1Count: 0,
        h1Text: null,
        jsonldTypes: [],
        internalLinks: [],
        fetchStatus: 'error',
        errorMessage: 'No response received.',
      };
    }

    // ------------------------------------------------------------
    // Guard final URL — must be same origin
    // ------------------------------------------------------------
    if (!isSameOrigin(res.url)) {
      return {
        url: rawUrl,
        normalizedUrl: normalized,
        finalUrl: res.url,
        httpStatus: res.status,
        redirectCount: chain.length,
        redirectChain: chain,
        responseTimeMs: Date.now() - startedAt,
        sizeBytes: null,
        title: null,
        titleLength: null,
        metaDescription: null,
        metaDescriptionLength: null,
        canonical: null,
        canonicalMatchesSelf: null,
        metaRobots: null,
        h1Count: 0,
        h1Text: null,
        jsonldTypes: [],
        internalLinks: [],
        fetchStatus: 'blocked',
        errorMessage: `Final URL left the allowlist: ${res.url}`,
      };
    }

    // ------------------------------------------------------------
    // Read body with size cap
    // ------------------------------------------------------------
    const arrayBuffer = await res.arrayBuffer();
    const sizeBytes = arrayBuffer.byteLength;
    let html = '';

    if (sizeBytes <= opts.maxBytes) {
      html = new TextDecoder('utf-8').decode(arrayBuffer);
    } else {
      // Read only the first maxBytes
      const slice = arrayBuffer.slice(0, opts.maxBytes);
      html = new TextDecoder('utf-8').decode(slice);
    }

    // If not HTML, skip parsing
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return {
        url: rawUrl,
        normalizedUrl: normalized,
        finalUrl: res.url,
        httpStatus: res.status,
        redirectCount: chain.length,
        redirectChain: chain,
        responseTimeMs: Date.now() - startedAt,
        sizeBytes,
        title: null,
        titleLength: null,
        metaDescription: null,
        metaDescriptionLength: null,
        canonical: null,
        canonicalMatchesSelf: null,
        metaRobots: null,
        h1Count: 0,
        h1Text: null,
        jsonldTypes: [],
        internalLinks: [],
        fetchStatus: 'skipped',
        errorMessage: `Non-HTML content-type: ${contentType}`,
      };
    }

    const parsed = parseHtml(html, res.url);

    return {
      url: rawUrl,
      normalizedUrl: normalized,
      finalUrl: res.url,
      httpStatus: res.status,
      redirectCount: chain.length,
      redirectChain: chain,
      responseTimeMs: Date.now() - startedAt,
      sizeBytes,
      ...parsed,
      fetchStatus: 'ok',
      errorMessage: null,
    };
  } catch (err) {
    clearTimeout(timer);
    const isTimeout = err instanceof Error && err.name === 'AbortError';

    return {
      url: rawUrl,
      normalizedUrl: normalized,
      finalUrl: null,
      httpStatus: null,
      redirectCount: 0,
      redirectChain: [],
      responseTimeMs: Date.now() - startedAt,
      sizeBytes: null,
      title: null,
      titleLength: null,
      metaDescription: null,
      metaDescriptionLength: null,
      canonical: null,
      canonicalMatchesSelf: null,
      metaRobots: null,
      h1Count: 0,
      h1Text: null,
      jsonldTypes: [],
      internalLinks: [],
      fetchStatus: isTimeout ? 'timeout' : 'error',
      errorMessage:
        err instanceof Error ? err.message : 'Unknown crawler error',
    };
  }
}

// ------------------------------------------------------------
// Batch helper — runs crawlUrl with concurrency limit
// ------------------------------------------------------------
export async function crawlBatch(
  urls: string[],
  concurrency = 5,
  options: CrawlOptions = {},
): Promise<CrawlPageResult[]> {
  const results: CrawlPageResult[] = new Array(urls.length);
  let index = 0;

  async function worker() {
    while (true) {
      const i = index++;
      if (i >= urls.length) return;
      results[i] = await crawlUrl(urls[i], options);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, urls.length) },
    () => worker(),
  );

  await Promise.all(workers);
  return results;
}
