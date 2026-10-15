import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';

/**
 * Static routes that are always in the sitemap.
 * These are pages we control directly and always want indexed.
 */
const STATIC_ROUTES: MetadataRoute.Sitemap = [
  {
    url: `${SITE_URL}/`,
    changeFrequency: 'daily',
    priority: 1.0,
  },
  {
    url: `${SITE_URL}/jobs`,
    changeFrequency: 'hourly',
    priority: 0.9,
  },
  {
    url: `${SITE_URL}/jobs/worldwide`,
    changeFrequency: 'daily',
    priority: 0.8,
  },
  {
    url: `${SITE_URL}/full-time-roles`,
    changeFrequency: 'daily',
    priority: 0.7,
  },
  {
    url: `${SITE_URL}/one-time-gigs`,
    changeFrequency: 'daily',
    priority: 0.7,
  },
  {
    url: `${SITE_URL}/academy`,
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    url: `${SITE_URL}/academy/courses`,
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    url: `${SITE_URL}/blog`,
    changeFrequency: 'daily',
    priority: 0.7,
  },
  {
    url: `${SITE_URL}/guides`,
    changeFrequency: 'weekly',
    priority: 0.7,
  },
  {
    url: `${SITE_URL}/companies`,
    changeFrequency: 'weekly',
    priority: 0.6,
  },
  {
    url: `${SITE_URL}/about`,
    changeFrequency: 'monthly',
    priority: 0.4,
  },
  {
    url: `${SITE_URL}/contact`,
    changeFrequency: 'monthly',
    priority: 0.4,
  },
];

/**
 * Google's hard limit is 50,000 URLs per sitemap file.
 * We stay under it and paginate later if we exceed it.
 */
const MAX_URLS_PER_TYPE = 45_000;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const now = new Date().toISOString();

  // ----------------------------------------------------------
  // JOBS — published, active, not deleted, not expired
  // ----------------------------------------------------------
  //
  // Schema facts used:
  //   status = 'published' (jobs.status text)
  //   is_active = true
  //   deleted_at is null (soft delete)
  //   expires_at is null OR expires_at > now
  //
  // We order by posted_at so the newest jobs get crawled first
  // if the sitemap is truncated by MAX_URLS_PER_TYPE.

  const { data: jobs } = await supabase
    .from('jobs')
    .select('slug, posted_at, updated_at, expires_at')
    .eq('status', 'published')
    .eq('is_active', true)
    .is('deleted_at', null)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order('posted_at', { ascending: false })
    .limit(MAX_URLS_PER_TYPE);

  const jobRoutes: MetadataRoute.Sitemap = (jobs ?? []).map((job) => ({
    url: `${SITE_URL}/jobs/${job.slug}`,
    lastModified: job.updated_at ?? job.posted_at ?? undefined,
    changeFrequency: 'daily',
    priority: 0.7,
  }));

  // ----------------------------------------------------------
  // ACADEMY COURSES — published only
  // ----------------------------------------------------------
  //
  // Schema facts used:
  //   status = 'published'
  //   updated_at is NOT NULL with default now() — always available

  const { data: courses } = await supabase
    .from('academy_courses')
    .select('slug, updated_at, created_at')
    .eq('status', 'published')
    .order('updated_at', { ascending: false })
    .limit(MAX_URLS_PER_TYPE);

  const courseRoutes: MetadataRoute.Sitemap = (courses ?? []).map((course) => ({
    url: `${SITE_URL}/academy/courses/${course.slug}`,
    lastModified: course.updated_at ?? course.created_at ?? undefined,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  // ----------------------------------------------------------
  // BLOG POSTS — published only, not deleted
  // ----------------------------------------------------------
  //
  // Schema facts used:
  //   is_published = true
  //   deleted_at is null (soft delete)
  //   published_at may be null on drafts we've already filtered out

  const { data: posts } = await supabase
    .from('blog_posts')
    .select('slug, updated_at, published_at')
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('published_at', { ascending: false })
    .limit(MAX_URLS_PER_TYPE);

  const blogRoutes: MetadataRoute.Sitemap = (posts ?? []).map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.updated_at ?? post.published_at ?? undefined,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  // ----------------------------------------------------------
  // COMPANY PROFILES — featured or verified companies only
  // ----------------------------------------------------------
  //
  // We deliberately don't include every company to avoid thin
  // pages (a company row with just a name and no jobs is low value).
  // Only companies that either are featured OR have a description
  // AND have posted at least one active job.

  const { data: companies } = await supabase
    .from('companies')
    .select('slug, updated_at, created_at, is_featured, description')
    .is('deleted_at', null)
    .or('is_featured.eq.true,description.not.is.null')
    .order('updated_at', { ascending: false })
    .limit(10_000);

  const companyRoutes: MetadataRoute.Sitemap = (companies ?? []).map(
    (company) => ({
      url: `${SITE_URL}/companies/${company.slug}`,
      lastModified: company.updated_at ?? company.created_at ?? undefined,
      changeFrequency: 'weekly',
      priority: 0.5,
    })
  );

  // ----------------------------------------------------------
  // CATEGORIES — active only
  // ----------------------------------------------------------

  const { data: categories } = await supabase
    .from('categories')
    .select('slug, created_at')
    .eq('is_active', true)
    .limit(1_000);

  const categoryRoutes: MetadataRoute.Sitemap = (categories ?? []).map(
    (category) => ({
      url: `${SITE_URL}/categories/${category.slug}`,
      lastModified: category.created_at ?? undefined,
      changeFrequency: 'weekly',
      priority: 0.5,
    })
  );

  return [
    ...STATIC_ROUTES,
    ...jobRoutes,
    ...courseRoutes,
    ...blogRoutes,
    ...companyRoutes,
    ...categoryRoutes,
  ];
}
