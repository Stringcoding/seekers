// src/lib/seo/resolve-metadata.ts
//
// Resolve final SEO metadata for a route.
//
// Precedence (highest first):
//   1. Hard-coded mandatory rules (never overridable)
//   2. Page-level override (seo_page_overrides)
//   3. Content-derived (job title, course title, etc.)
//   4. Global defaults (seo_settings)
//
// The result is used by generateMetadata on public pages.

import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';
import type { ResolvedMetadata, SeoSettings, SeoPageOverride } from '@/types/seo';

// Routes that are ALWAYS noindex — never overridable by admin
const HARDCODED_NOINDEX_PREFIXES = [
  '/admin',
  '/dashboard',
  '/api',
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/auth',
] as const;

function isHardcodedNoIndex(path: string): boolean {
  return HARDCODED_NOINDEX_PREFIXES.some(
    (p) => path === p || path.startsWith(`${p}/`),
  );
}

export interface ResolveMetadataOptions {
  /** Route path, e.g. '/jobs' or '/jobs/vetto-senior-software-code-reviewer' */
  path: string;

  /** Metadata derived from the record being rendered (job, course, post). */
  contentMetadata?: {
    title?: string | null;
    description?: string | null;
    ogImage?: string | null;
  };
}

export async function resolveMetadata(
  options: ResolveMetadataOptions,
): Promise<ResolvedMetadata> {
  const { path, contentMetadata } = options;

  // ----------------------------------------------------------
  // 1. HARDCODED NOINDEX (security floor)
  // ----------------------------------------------------------
  if (isHardcodedNoIndex(path)) {
    return {
      title: contentMetadata?.title ?? null,
      description: contentMetadata?.description ?? null,
      canonical: `${SITE_URL}${path}`,
      robotsIndex: false,
      robotsFollow: false,
      ogTitle: null,
      ogDescription: null,
      ogImage: contentMetadata?.ogImage ?? null,
      source: {
        title: 'hardcoded',
        description: 'hardcoded',
        canonical: 'computed',
        robots: 'hardcoded',
      },
    };
  }

  // ----------------------------------------------------------
  // 2. LOAD OVERRIDE + GLOBAL SETTINGS IN PARALLEL
  // ----------------------------------------------------------
  const supabase = await createClient();

  const [overrideResult, settingsResult] = await Promise.all([
    supabase
      .from('seo_page_overrides')
      .select('*')
      .eq('path', path)
      .is('deleted_at', null)
      .maybeSingle(),
    supabase
      .from('seo_settings')
      .select('*')
      .eq('singleton_key', 'global')
      .maybeSingle(),
  ]);

  const override = (overrideResult.data as SeoPageOverride) ?? null;
  const settings = (settingsResult.data as SeoSettings) ?? null;

  // ----------------------------------------------------------
  // 3. RESOLVE EACH FIELD
  // ----------------------------------------------------------
  const title =
    override?.title ??
    contentMetadata?.title ??
    settings?.site_title ??
    null;

  const description =
    override?.description ??
    contentMetadata?.description ??
    settings?.site_description ??
    null;

  const canonical =
    override?.canonical ?? `${SITE_URL}${path}`;

  const robotsIndex = override?.robots_index ?? true;
  const robotsFollow = override?.robots_follow ?? true;

  const ogTitle = override?.og_title ?? title;
  const ogDescription = override?.og_description ?? description;
  const ogImage =
    override?.og_image ??
    contentMetadata?.ogImage ??
    settings?.default_og_image ??
    null;

  return {
    title,
    description,
    canonical,
    robotsIndex,
    robotsFollow,
    ogTitle,
    ogDescription,
    ogImage,
    source: {
      title: override?.title
        ? 'override'
        : contentMetadata?.title
          ? 'content'
          : settings?.site_title
            ? 'global'
            : 'hardcoded',
      description: override?.description
        ? 'override'
        : contentMetadata?.description
          ? 'content'
          : settings?.site_description
            ? 'global'
            : 'hardcoded',
      canonical: override?.canonical ? 'override' : 'computed',
      robots: override ? 'override' : 'global',
    },
  };
}
