import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';

// Regenerate at most once per hour.
export const revalidate = 3600;

// Strict global limit to prevent exceeding Google's 50,000 URL limit
const MAX_TOTAL_URLS = 45_000; 

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  { url: `${SITE_URL}/`,                    changeFrequency: 'daily',   priority: 1.0 },
  { url: `${SITE_URL}/jobs`,                changeFrequency: 'hourly',  priority: 0.9 },
  { url: `${SITE_URL}/jobs/worldwide`,      changeFrequency: 'daily',   priority: 0.8 },
  { url: `${SITE_URL}/full-time-roles`,     changeFrequency: 'daily',   priority: 0.7 },
  { url: `${SITE_URL}/one-time-gigs`,       changeFrequency: 'daily',   priority: 0.7 },
  { url: `${SITE_URL}/academy`,             changeFrequency: 'weekly',  priority: 0.8 },
  { url: `${SITE_URL}/academy/courses`,     changeFrequency: 'weekly',  priority: 0.8 },
  { url: `${SITE_URL}/blog`,                changeFrequency: 'daily',   priority: 0.7 },
  { url: `${SITE_URL}/guides`,              changeFrequency: 'weekly',  priority: 0.7 },
  { url: `${SITE_URL}/companies`,           changeFrequency: 'weekly',  priority: 0.6 },
  { url: `${SITE_URL}/about`,               changeFrequency: 'monthly', priority: 0.4 },
  { url: `${SITE_URL}/contact`,             changeFrequency: 'monthly', priority: 0.4 },
  // Added Legal Pages as per the SEO review
  { url: `${SITE_URL}/privacy-policy`,      changeFrequency: 'yearly',  priority: 0.2 },
  { url: `${SITE_URL}/terms-of-service`,    changeFrequency: 'yearly',  priority: 0.2 },
];

// ============================================================
// HELPERS
// ============================================================

function isValidSlug(slug: unknown): slug is string {
  if (typeof slug !== 'string') return false;
  if (slug.length === 0 || slug.length > 200) return false;
  if (/[Tt]\d{2}:\d{2}:\d{2}/.test(slug)) {
    console.warn('[sitemap] Skipping timestamp-polluted slug:', slug);
    return false;
  }
  return /^[a-z0-9\-_]+$/i.test(slug);
}

function pickLastModified(...dates: Array<string | null | undefined>): string | undefined {
  for (const d of dates) {
    if (typeof d === 'string' && d.length > 0) {
      const timestamp = new Date(d).getTime();
      if (!Number.isNaN(timestamp)) {
        return d;
      }
    }
  }
  return undefined; // Let Google decide if no valid date exists
}

/**
 * Fetches ALL rows from a Supabase query by paginating using .range()
 * This bypasses the default 1,000 row limit.
 */
async function fetchAllRows<T>(
  supabase: any, 
  table: string, 
  selectQuery: string, 
  filterFn: (q: any) => any,
  limit: number
): Promise<T[]> {
  let allData: T[] = [];
  let from = 0;
  const pageSize = 1000;
  let hasMore = true;

  while (hasMore && allData.length < limit) {
    const to = Math.min(from + pageSize - 1, limit - 1);
    const query = filterFn(supabase.from(table).select(selectQuery)).range(from, to);
    
    const { data, error } = await query;

    if (error) {
      console.error(`[sitemap] Error fetching ${table}:`, error.message);
      break;
    }

    if (data && data.length > 0) {
      allData = [...allData, ...data];
      from += pageSize;
      if (data.length < pageSize) hasMore = false; 
    } else {
      hasMore = false;
    }
  }

  return allData;
}

// ============================================================
// SITEMAP GENERATION
// ============================================================

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const now = new Date().toISOString();

  // 1. JOBS (Limit 20,000 to leave room for other content)
  const jobs = await fetchAllRows<any>(
    supabase, 'jobs', 'slug, posted_at, updated_at, expires_at',
    (q) => q.eq('status', 'published').eq('is_active', true).is('deleted_at', null)
             .or(`expires_at.is.null,expires_at.gt.${now}`).order('posted_at', { ascending: false }),
    20000
  );

  const jobRoutes: MetadataRoute.Sitemap = jobs
    .filter((job) => isValidSlug(job.slug))
    .map((job) => ({
      url: `${SITE_URL}/jobs/${job.slug}`,
      lastModified: pickLastModified(job.updated_at, job.posted_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

  // 2. COUNTRY HUBS (Fixed URL Collision)
  const countries = await fetchAllRows<any>(
    supabase, 'countries', 'slug, updated_at',
    (q) => q.eq('is_active', true),
    1000
  );

  const countryRoutes: MetadataRoute.Sitemap = countries
    .filter((c) => isValidSlug(c.slug))
    .map((c) => ({
      url: `${SITE_URL}/jobs/country/${c.slug}`, // Strictly uses /jobs/country/[slug]
      lastModified: pickLastModified(c.updated_at),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }));

  // 3. ACADEMY COURSES (Limit 5,000)
  const courses = await fetchAllRows<any>(
    supabase, 'academy_courses', 'slug, updated_at, created_at',
    (q) => q.eq('status', 'published').order('updated_at', { ascending: false }),
    5000
  );

  const courseRoutes: MetadataRoute.Sitemap = courses
    .filter((course) => isValidSlug(course.slug))
    .map((course) => ({
      url: `${SITE_URL}/academy/courses/${course.slug}`,
      lastModified: pickLastModified(course.updated_at, course.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

  // 4. BLOG POSTS (Limit 5,000)
  const posts = await fetchAllRows<any>(
    supabase, 'blog_posts', 'slug, updated_at, published_at',
    (q) => q.eq('is_published', true).is('deleted_at', null).eq('post_type', 'blog').order('published_at', { ascending: false }),
    5000
  );

  const blogRoutes: MetadataRoute.Sitemap = posts
    .filter((post) => isValidSlug(post.slug))
    .map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: pickLastModified(post.updated_at, post.published_at),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

  // 5. GUIDES (Limit 5,000)
  const guides = await fetchAllRows<any>(
    supabase, 'blog_posts', 'slug, updated_at, published_at',
    (q) => q.eq('is_published', true).is('deleted_at', null).eq('post_type', 'guide').order('published_at', { ascending: false }),
    5000
  );

  const guideRoutes: MetadataRoute.Sitemap = guides
    .filter((guide) => isValidSlug(guide.slug))
    .map((guide) => ({
      url: `${SITE_URL}/guides/${guide.slug}`,
      lastModified: pickLastModified(guide.updated_at, guide.published_at),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

  // 6. COMPANIES (Limit 5,000)
  const companies = await fetchAllRows<any>(
    supabase, 'companies', 'slug, updated_at, created_at',
    (q) => q.is('deleted_at', null).or('is_featured.eq.true,description.not.is.null').order('updated_at', { ascending: false }),
    5000
  );

  const companyRoutes: MetadataRoute.Sitemap = companies
    .filter((company) => isValidSlug(company.slug))
    .map((company) => ({
      url: `${SITE_URL}/companies/${company.slug}`,
      lastModified: pickLastModified(company.updated_at, company.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    }));

  // 7. CATEGORIES (Limit 1,000)
  const categories = await fetchAllRows<any>(
    supabase, 'categories', 'slug, created_at',
    (q) => q.eq('is_active', true),
    1000
  );

  const categoryRoutes: MetadataRoute.Sitemap = categories
    .filter((category) => isValidSlug(category.slug))
    .map((category) => ({
      url: `${SITE_URL}/categories/${category.slug}`, 
      lastModified: pickLastModified(category.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    }));

  // ----------------------------------------------------------
  // COMBINE & DEDUPLICATE
  // ----------------------------------------------------------
  const combinedRoutes = [
    ...STATIC_ROUTES,
    ...countryRoutes,
    ...jobRoutes,
    ...courseRoutes,
    ...blogRoutes,
    ...guideRoutes,
    ...companyRoutes,
    ...categoryRoutes,
  ];

  // Deduplicate URLs to prevent any accidental collision issues
  const uniqueRoutesMap = new Map();
  for (const route of combinedRoutes) {
    uniqueRoutesMap.set(route.url, route);
  }
  
  const finalRoutes = Array.from(uniqueRoutesMap.values());

  // Enforce the hard 50k Google limit
  return finalRoutes.slice(0, MAX_TOTAL_URLS);
}
