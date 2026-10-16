/**
 * Single source of truth for site-wide SEO constants.
 *
 * Every metadata export, canonical URL, JSON-LD block, sitemap entry,
 * and Open Graph tag MUST read from here. Do not hardcode the domain
 * anywhere else in the codebase.
 *
 * Canonical domain: https://aiseeker.online (no www, no .com)
 */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'https://www.aiseeker.online';

export const SITE_NAME = 'AI Seeker';

export const SITE_DEFAULT_TITLE =
  'AI Seeker — AI Jobs, Remote Opportunities & Career Learning';

export const SITE_DEFAULT_DESCRIPTION =
  'Discover AI training jobs, data annotation roles, remote AI opportunities and develop practical skills with AI Seeker Academy.';

export const SITE_TITLE_TEMPLATE = '%s | AI Seeker';

export const SITE_OG_IMAGE = `${SITE_URL}/og-image.JPG`;
export const SITE_OG_IMAGE_WIDTH = 1200;
export const SITE_OG_IMAGE_HEIGHT = 630;
export const SITE_OG_IMAGE_ALT = 'AI Seeker — AI Jobs & Career Learning';

export const SITE_LOCALE = 'en_US';
export const SITE_LANGUAGE = 'en';

export const SITE_TWITTER = '@aiseeker';

export const SITE_ORG = {
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/Logoicon.svg`,
  email: 'support@aiseeker.online',
  sameAs: [
    'https://twitter.com/aiseeker',
    'https://linkedin.com/company/aiseeker',
  ],
} as const;

/**
 * Routes that must NEVER be indexed, regardless of any future admin
 * or per-page SEO setting. This is the security floor and must not
 * be overridable from the dashboard.
 */
export const NOINDEX_ROUTE_PREFIXES = [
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

export function isNoIndexRoute(pathname: string): boolean {
  return NOINDEX_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Helper to build an absolute URL from a path.
 * Always strips a leading slash so we never produce double-slash URLs.
 */
export function absoluteUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${clean}`;
}
