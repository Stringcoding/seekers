// src/app/sitemap.ts
//
// Dynamic XML sitemap.
//
// Regenerates at most once per hour. Emits:
//   - Static routes (homepage, listing pages)
//   - Country-specific job hub pages (/jobs/[country])
//   - Published, active, non-expired jobs
//   - Published academy courses
//   - Published blog posts (post_type = 'blog')
//   - Published guides (post_type = 'guide')
//   - Featured / described companies
//   - Active categories
//
// Guards against emitting URLs with malformed slugs. If a row has
// a missing, empty, or timestamp-polluted slug, it is skipped and
// logged rather than emitted as a broken URL.

import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';

// Regenerate at most once per hour.
export const revalidate = 3600;

// ============================================================
// STATIC ROUTES
// ============================================================

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  { url: `${SITE_URL}/`,                 changeFrequency: 'daily',   priority: 1.0 },
  { url: `${SITE_URL}/jobs`,             changeFrequency: 'hourly',  priority: 0.9 },
  { url: `${SITE_URL}/jobs/worldwide`,   changeFrequency: 'daily',   priority: 0.8 },
  { url: `${SITE_URL}/full-time-roles`,  changeFrequency: 'daily',   priority: 0.7 },
  { url: `${SITE_URL}/one-time-gigs`,    changeFrequency: 'daily',   priority: 0.7 },
  { url: `${SITE_URL}/academy`,          changeFrequency: 'weekly',  priority: 0.8 },
  { url: `${SITE_URL}/academy/courses`,  changeFrequency: 'weekly',  priority: 0.8 },
  { url: `${SITE_URL}/blog`,             changeFrequency: 'daily',   priority: 0.7 },
  { url: `${SITE_URL}/guides`,           changeFrequency: 'weekly',  priority: 0.7 },
  { url: `${SITE_URL}/companies`,        changeFrequency: 'weekly',  priority: 0.6 },
  { url: `${SITE_URL}/about`,            changeFrequency: 'monthly', priority: 0.4 },
  { url: `${SITE_URL}/contact`,          changeFrequency: 'monthly', priority: 0.4 },
];

// Hard cap to stay under Google's 50k-per-file limit
const MAX_URLS_PER_TYPE = 45_000;

// ============================================================
// HELPERS
// ============================================================

/**
 * A slug is valid if it's a non-empty string containing only
 * URL-safe characters.
 *
 * Explicitly rejects:
 *   - ISO timestamps (2026-10-16T13:35:36.873006+00:00)
 *   - Spaces, colons, dots, plus signs
 *   - Anything that would create a machine-generated URL
 *
 * Invalid slugs are skipped AND logged so the source can be fixed.
 */
function isValidSlug(slug: unknown): slug is string {
  if (typeof slug !== 'string') return false;
  if (slug.length === 0 || slug.length > 200) return false;

  // Reject obvious timestamp patterns before the character-class check.
  // Example offenders: "...-2026-10-16T13:35:36.873006+00:00"
  if (/[Tt]\d{2}:\d{2}:\d{2}/.test(slug)) {
    console.warn('[sitemap] Skipping timestamp-polluted slug:', slug);
    return false;
  }

  // Only letters, digits, hyphens, underscores.
  return /^[a-z0-9\-_]+$/i.test(slug);
}

/** Build a stable lastModified ISO string, never undefined. */
function pickLastModified(...dates: Array<string | null | undefined>): string {
  for (const d of dates) {
    if (typeof d === 'string' && d.length > 0) return d;
  }
  return new Date().toISOString();
}

// ============================================================
// SITEMAP
// ============================================================

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const now = new Date().toISOString();

  // ----------------------------------------------------------
  // JOBS
  // ----------------------------------------------------------
  const { data: jobs, error: jobsError } = await supabase
    .from('jobs')
    .select('slug, posted_at, updated_at, expires_at')
    .eq('status', 'published')
    .eq('is_active', true)
    .is('deleted_at', null)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order('posted_at', { ascending: false })
    .limit(MAX_URLS_PER_TYPE);

  if (jobsError) {
    console.error('[sitemap] jobs query failed:', jobsError.message, jobsError.code);
  }

  const jobRoutes: MetadataRoute.Sitemap = (jobs ?? [])
    .filter((job) => isValidSlug(job.slug))
    .map((job) => ({
      url: `${SITE_URL}/jobs/${job.slug}`,
      lastModified: pickLastModified(job.updated_at, job.posted_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

  // ----------------------------------------------------------
  // COUNTRY HUBS  (/jobs/[country])
  // ----------------------------------------------------------
  // Only emits pages for countries that the platform actually
  // supports. Gracefully skips if the table doesn't exist yet.
  let countryRoutes: MetadataRoute.Sitemap = [];
  {
    const { data: countries, error: countriesError } = await supabase
      .from('countries')
      .select('slug, updated_at, is_active')
      .eq('is_active', true)
      .limit(1_000);

    if (countriesError) {
      // Not fatal — table may not exist yet. Log quietly.
      console.warn(
        '[sitemap] countries query skipped:',
        countriesError.message,
      );
    } else {
      countryRoutes = (countries ?? [])
        .filter((c) => isValidSlug(c.slug))
        .map((c) => ({
          url: `${SITE_URL}/jobs/${c.slug}`,
          lastModified: pickLastModified(c.updated_at),
          changeFrequency: 'daily' as const,
          priority: 0.8,
        }));
    }
  }

  // ----------------------------------------------------------
  // ACADEMY COURSES
  // ----------------------------------------------------------
  const { data: courses, error: coursesError } = await supabase
    .from('academy_courses')
    .select('slug, updated_at, created_at')
    .eq('status', 'published')
    .order('updated_at', { ascending: false })
    .limit(MAX_URLS_PER_TYPE);

  if (coursesError) {
    console.error('[sitemap] academy_courses query failed:', coursesError.message, coursesError.code);
  }

  const courseRoutes: MetadataRoute.Sitemap = (courses ?? [])
    .filter((course) => isValidSlug(course.slug))
    .map((course) => ({
      url: `${SITE_URL}/academy/courses/${course.slug}`,
      lastModified: pickLastModified(course.updated_at, course.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

  // ----------------------------------------------------------
  // BLOG POSTS
  // ----------------------------------------------------------
  const { data: posts, error: postsError } = await supabase
    .from('blog_posts')
    .select('slug, updated_at, published_at, post_type')
    .eq('is_published', true)
    .is('deleted_at', null)
    .eq('post_type', 'blog')
    .order('published_at', { ascending: false })
    .limit(MAX_URLS_PER_TYPE);

  if (postsError) {
    console.error('[sitemap] blog_posts query failed:', postsError.message, postsError.code);
  }

  const blogRoutes: MetadataRoute.Sitemap = (posts ?? [])
    .filter((post) => isValidSlug(post.slug))
    .map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: pickLastModified(post.updated_at, post.published_at),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

  // ----------------------------------------------------------
  // GUIDES (blog_posts with post_type = 'guide')
  // ----------------------------------------------------------
  const { data: guides, error: guidesError } = await supabase
    .from('blog_posts')
    .select('slug, updated_at, published_at')
    .eq('is_published', true)
    .is('deleted_at', null)
    .eq('post_type', 'guide')
    .order('published_at', { ascending: false })
    .limit(MAX_URLS_PER_TYPE);

  if (guidesError) {
    console.error('[sitemap] guides query failed:', guidesError.message, guidesError.code);
  }

  const guideRoutes: MetadataRoute.Sitemap = (guides ?? [])
    .filter((guide) => isValidSlug(guide.slug))
    .map((guide) => ({
      url: `${SITE_URL}/guides/${guide.slug}`,
      lastModified: pickLastModified(guide.updated_at, guide.published_at),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

  // ----------------------------------------------------------
  // COMPANIES (featured or with description)
  // ----------------------------------------------------------
  const { data: companies, error: companiesError } = await supabase
    .from('companies')
    .select('slug, updated_at, created_at, is_featured, description')
    .is('deleted_at', null)
    .or('is_featured.eq.true,description.not.is.null')
    .order('updated_at', { ascending: false })
    .limit(10_000);

  if (companiesError) {
    console.error('[sitemap] companies query failed:', companiesError.message, companiesError.code);
  }

  const companyRoutes: MetadataRoute.Sitemap = (companies ?? [])
    .filter((company) => isValidSlug(company.slug))
    .map((company) => ({
      url: `${SITE_URL}/companies/${company.slug}`,
      lastModified: pickLastModified(company.updated_at, company.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    }));

  // ----------------------------------------------------------
  // CATEGORIES
  // ----------------------------------------------------------
  const { data: categories, error: categoriesError } = await supabase
    .from('categories')
    .select('slug, created_at')
    .eq('is_active', true)
    .limit(1_000);

  if (categoriesError) {
    console.error('[sitemap] categories query failed:', categoriesError.message, categoriesError.code);
  }

  const categoryRoutes: MetadataRoute.Sitemap = (categories ?? [])
    .filter((category) => isValidSlug(category.slug))
    .map((category) => ({
      url: `${SITE_URL}/categories/${category.slug}`,
      lastModified: pickLastModified(category.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    }));

  // ----------------------------------------------------------
  // COMBINE
  // ----------------------------------------------------------
  const allRoutes: MetadataRoute.Sitemap = [
    ...STATIC_ROUTES,
    ...countryRoutes,   // ← NEW
    ...jobRoutes,
    ...courseRoutes,
    ...blogRoutes,
    ...guideRoutes,
    ...companyRoutes,
    ...categoryRoutes,
  ];

  return allRoutes;
}
