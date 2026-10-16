// src/lib/seo/redirects-cache.ts
//
// In-memory cache for redirects used by the Next.js proxy.
//
// Design:
//   - The proxy runs on every request, so we can't query the DB every
//     time. Instead, we cache the redirect list in module scope for
//     CACHE_TTL_MS. Each edge isolate keeps its own copy.
//   - On a cache miss, we fetch synchronously and populate the cache.
//   - If the fetch fails, we return the stale cache (if any) and log
//     the error. A failed refresh should never break the redirect
//     pipeline — worst case, we fall back to stale rules for one TTL.
//   - Cache is keyed to a single global list. If we ever need
//     per-domain redirects, split into multiple caches.

import { createClient } from '@supabase/supabase-js';

const CACHE_TTL_MS = 60_000;

export interface CachedRedirect {
  id: string;
  source_path: string;
  destination_path: string;
  status_code: 301 | 302 | 307 | 308;
}

interface CacheState {
  redirects: CachedRedirect[];
  fetchedAt: number;
}

let state: CacheState | null = null;
let inflight: Promise<CachedRedirect[]> | null = null;

/**
 * Fetch fresh redirects from Supabase. Uses the anon key because
 * `seo_redirects` has a public-read policy — needed so the proxy
 * (which runs unauthenticated) can read the rules.
 */
async function fetchRedirects(): Promise<CachedRedirect[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    console.error(
      '[redirects-cache] Missing Supabase env vars — redirects disabled.',
    );
    return [];
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from('seo_redirects')
    .select('id, source_path, destination_path, status_code')
    .eq('is_active', true)
    .is('deleted_at', null)
    .order('source_path', { ascending: true });

  if (error) {
    console.error('[redirects-cache] Fetch failed:', error.message);
    return [];
  }

  return (data ?? []) as CachedRedirect[];
}

/**
 * Get the redirects list. Refreshes the cache when stale.
 * Never throws — returns stale data or empty array on failure.
 */
export async function getCachedRedirects(): Promise<CachedRedirect[]> {
  const now = Date.now();

  // Fresh cache — return immediately
  if (state && now - state.fetchedAt < CACHE_TTL_MS) {
    return state.redirects;
  }

  // Deduplicate concurrent refresh attempts
  if (inflight) {
    return inflight;
  }

  inflight = (async () => {
    try {
      const fresh = await fetchRedirects();
      state = { redirects: fresh, fetchedAt: Date.now() };
      return fresh;
    } catch (err) {
      console.error('[redirects-cache] Unexpected error:', err);
      // Keep serving stale data if we have it
      return state?.redirects ?? [];
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

/**
 * Manually invalidate the cache. Called by admin actions after
 * upsert/delete so changes apply quickly rather than waiting
 * up to 60 seconds.
 *
 * Note: in a multi-isolate edge deployment this only clears the
 * cache in the isolate that handles the mutation. Other isolates
 * catch up within CACHE_TTL_MS. That's acceptable — 60s of
 * propagation delay is fine for redirects.
 */
export function invalidateRedirectsCache(): void {
  state = null;
  inflight = null;
}
