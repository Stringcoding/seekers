// src/app/sitemap.ts
//
// Dynamic XML sitemap.
//
// Regenerates at most once per hour. Emits:
//   - Static routes (homepage, listing pages)
//   - Published, active, non-expired jobs
//   - Published academy courses
//   - Published blog posts (post_type = 'blog')
//   - Featured / described companies
//   - Active categories
//
// Guards against emitting URLs with malformed slugs. If a row has
// a missing or empty slug, it is skipped rather than emitted as a
// broken URL.

import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';

// Regenerate at most once per hour.
export const revalidate = 3600;

// ============================================================
// STATIC ROUTES
// ============================================================

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1.0 },
  { url: `${SITE_URL}/jobs`, changeFrequency: 'hourly', priority: 0.9 },
  { url: `${SITE_URL}/jobs/worldwide`, changeFrequency: 'daily', priority: 0.8 },
  { url: `${SITE_URL}/full-time-roles`, changeFrequency: 'daily', priority: 0.7 },
  { url: `${SITE_URL}/one-time-gigs`, changeFrequency: 'daily', priority: 0.7 },
  { url: `${SITE_URL}/academy`, changeFrequency: 'weekly', priority: 0.8 },
  { url: `${SITE_URL}/academy/courses`, changeFrequency: 'weekly', priority: 0.8 },
  { url: `${SITE_URL}/blog`, changeFrequency: 'daily', priority: 0.7 },
  { url: `${SITE_URL}/guides`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/companies`, changeFrequency: 'weekly', priority: 0.6 },
  { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.4 },
  { url: `${SITE_URL}/contact`, changeFrequency: 'monthly', priority: 0.4 },
];

// Hard cap to stay under Google's 50k-per-file limit
const MAX_URLS_PER_TYPE = 45_000;

// ============================================================
// HELPERS
// ============================================================

/**
 * A slug is valid if it's a non-empty string containing only
 * URL-safe characters. Anything else is skipped.
 */
function isValidSlug(slug: unknown): slug is string {
  if (typeof slug !== 'string') return false;
  if (slug.length === 0 || slug.length > 200) return false;
  // Reject slugs that contain timestamps, spaces, or other junk
  // We allow: letters, digits, hyphens, underscores
  return /^[a-z0-9\-_]+$/i.test(slug);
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
    console.error('[sitemap] jobs query failed:', jobsError.message);
  }

  // DEBUG: log first 3 slugs to prove they're clean
  if (process.env.NODE_ENV !== 'production' && jobs && jobs.length > 0) {
    console.log('[sitemap] first 3 job slugs:', jobs.slice(0, 3).map((j) => j.slug));
  }

  const jobRoutes: MetadataRoute.Sitemap = (jobs ?? [])
    .filter((job) => isValidSlug(job.slug))
    .map((job) => ({
      url: `${SITE_URL}/jobs/${job.slug}`,
      lastModified: job.updated_at ?? job.posted_at ?? undefined,
      changeFrequency: 'daily' as const,
      priority: 0.7,
    }));

  // ----------------------------------------------------------
  // ACADEMY COURSES
  // ----------------------------------------------------------
  const { data: courses, error: coursesError } = await supabase
    .from('academy_courses')
    .select('slug, updated_at, created_at, status')
    .eq('status', 'published')
    .order('updated_at', { ascending: false })
    .limit(MAX_URLS_PER_TYPE);

  if (coursesError) {
    console.error('[sitemap] academy_courses query failed:', coursesError.message);
  }

  if (process.env.NODE_ENV !== 'production') {
    console.log('[sitemap] published courses count:', courses?.length ?? 0);
    if (courses && courses.length > 0) {
      console.log('[sitemap] first 3 course slugs:', courses.slice(0, 3).map((c) => c.slug));
    }
  }

  const courseRoutes: MetadataRoute.Sitemap = (courses ?? [])
    .filter((course) => isValidSlug(course.slug))
    .map((course) => ({
      url: `${SITE_URL}/academy/courses/${course.slug}`,
      lastModified: course.updated_at ?? course.created_at ?? undefined,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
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
    console.error('[sitemap] blog_posts query failed:', postsError.message);
  }

  if (process.env.NODE_ENV !== 'production') {
    console.log('[sitemap] published blog posts count:', posts?.length ?? 0);
    if (posts && posts.length > 0) {
      console.log('[sitemap] first 3 blog slugs:', posts.slice(0, 3).map((p) => p.slug));
    }
  }

  const blogRoutes: MetadataRoute.Sitemap = (posts ?? [])
    .filter((post) => isValidSlug(post.slug))
    .map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.updated_at ?? post.published_at ?? undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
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
    console.error('[sitemap] guides query failed:', guidesError.message);
  }

  const guideRoutes: MetadataRoute.Sitemap = (guides ?? [])
    .filter((guide) => isValidSlug(guide.slug))
    .map((guide) => ({
      url: `${SITE_URL}/guides/${guide.slug}`,
      lastModified: guide.updated_at ?? guide.published_at ?? undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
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
    console.error('[sitemap] companies query failed:', companiesError.message);
  }

  const companyRoutes: MetadataRoute.Sitemap = (companies ?? [])
    .filter((company) => isValidSlug(company.slug))
    .map((company) => ({
      url: `${SITE_URL}/companies/${company.slug}`,
      lastModified: company.updated_at ?? company.created_at ?? undefined,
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
    console.error('[sitemap] categories query failed:', categoriesError.message);
  }

  const categoryRoutes: MetadataRoute.Sitemap = (categories ?? [])
    .filter((category) => isValidSlug(category.slug))
    .map((category) => ({
      url: `${SITE_URL}/categories/${category.slug}`,
      lastModified: category.created_at ?? undefined,
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    }));

  // ----------------------------------------------------------
  // COMBINE
  // ----------------------------------------------------------
  const allRoutes: MetadataRoute.Sitemap = [
    ...STATIC_ROUTES,
    ...jobRoutes,
    ...courseRoutes,
    ...blogRoutes,
    ...guideRoutes,
    ...companyRoutes,
    ...categoryRoutes,
  ];

  if (process.env.NODE_ENV !== 'production') {
    console.log('[sitemap] total URLs generated:', allRoutes.length);
  }

  return allRoutes;
}
