import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';

// ============================================================
// CONFIGURATION
// ============================================================

// Regenerate sitemap at most once per hour.
export const revalidate = 3600;

// Stay below Google's 50,000 URL limit.
const MAX_TOTAL_URLS = 45_000;

// Supabase pagination configuration.
const PAGE_SIZE = 1000;

// ============================================================
// STATIC ROUTES
// ============================================================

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
  {
    url: `${SITE_URL}/privacy-policy`,
    changeFrequency: 'yearly',
    priority: 0.2,
  },
  {
    url: `${SITE_URL}/terms-of-service`,
    changeFrequency: 'yearly',
    priority: 0.2,
  },
];

// ============================================================
// HELPERS
// ============================================================

/**
 * Validate dynamic URL slugs.
 *
 * Prevents malformed URLs and timestamp-polluted slugs
 * from entering the sitemap.
 */
function isValidSlug(slug: unknown): slug is string {
  if (typeof slug !== 'string') {
    return false;
  }

  if (slug.length === 0 || slug.length > 200) {
    return false;
  }

  if (/[Tt]\d{2}:\d{2}:\d{2}/.test(slug)) {
    console.warn(
      '[sitemap] Skipping timestamp-polluted slug:',
      slug
    );

    return false;
  }

  return /^[a-z0-9\-_]+$/i.test(slug);
}

/**
 * Select the first valid last-modified date.
 *
 * Invalid or missing dates are excluded.
 */
function pickLastModified(
  ...dates: Array<string | null | undefined>
): string | undefined {
  for (const date of dates) {
    if (typeof date !== 'string' || !date.trim()) {
      continue;
    }

    const timestamp = new Date(date).getTime();

    if (!Number.isNaN(timestamp)) {
      return new Date(timestamp).toISOString();
    }
  }

  return undefined;
}

/**
 * Fetch all matching Supabase records using pagination.
 *
 * This bypasses Supabase's default 1,000-row response limit.
 *
 * Important:
 * - Uses deterministic ordering supplied by each query.
 * - Stops when no more records are available.
 * - Throws on database errors instead of returning
 *   an incomplete sitemap silently.
 */
async function fetchAllRows<T>(
  supabase: any,
  table: string,
  selectQuery: string,
  filterFn: (query: any) => any,
  limit: number
): Promise<T[]> {
  const allData: T[] = [];

  let from = 0;

  while (allData.length < limit) {
    const to = Math.min(
      from + PAGE_SIZE - 1,
      limit - 1
    );

    const { data, error } = await filterFn(
      supabase.from(table).select(selectQuery)
    ).range(from, to);

    // Never silently return an incomplete sitemap.
    if (error) {
      console.error(
        `[sitemap] Database error fetching ${table}:`,
        error.message
      );

      throw new Error(
        `Sitemap generation failed for ${table}: ${error.message}`
      );
    }

    if (!data || data.length === 0) {
      break;
    }

    allData.push(...(data as T[]));

    // Advance pagination.
    from += data.length;

    // No additional records available.
    if (data.length < to - (from - data.length) + 1) {
      break;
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

  // ==========================================================
  // 1. JOBS
  // Limit: 20,000
  // ==========================================================

  const jobs = await fetchAllRows<{
    slug: string | null;
    posted_at: string | null;
    updated_at: string | null;
    expires_at: string | null;
  }>(
    supabase,
    'jobs',
    'slug, posted_at, updated_at, expires_at',
    (q) =>
      q
        .eq('status', 'published')
        .eq('is_active', true)
        .is('deleted_at', null)
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .order('posted_at', { ascending: false })
        .order('slug', { ascending: true }),
    20_000
  );

  const jobRoutes: MetadataRoute.Sitemap = jobs
    .filter((job) => isValidSlug(job.slug))
    .map((job) => ({
      url: `${SITE_URL}/jobs/${job.slug}`,
      lastModified: pickLastModified(
        job.updated_at,
        job.posted_at
      ),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  // ==========================================================
  // 2. COUNTRY HUBS
  // ==========================================================

  const countries = await fetchAllRows<{
    slug: string | null;
    updated_at: string | null;
  }>(
    supabase,
    'countries',
    'slug, updated_at',
    (q) =>
      q
        .eq('is_active', true)
        .order('slug', { ascending: true }),
    1000
  );

  const countryRoutes: MetadataRoute.Sitemap = countries
    .filter((country) => isValidSlug(country.slug))
    .map((country) => ({
      url: `${SITE_URL}/jobs/country/${country.slug}`,
      lastModified: pickLastModified(
        country.updated_at
      ),
      changeFrequency: 'daily',
      priority: 0.8,
    }));

  // ==========================================================
  // 3. ACADEMY COURSES
  // Limit: 5,000
  // ==========================================================

  const courses = await fetchAllRows<{
    slug: string | null;
    updated_at: string | null;
    created_at: string | null;
  }>(
    supabase,
    'academy_courses',
    'slug, updated_at, created_at',
    (q) =>
      q
        .eq('status', 'published')
        .order('updated_at', { ascending: false })
        .order('slug', { ascending: true }),
    5000
  );

  const courseRoutes: MetadataRoute.Sitemap = courses
    .filter((course) => isValidSlug(course.slug))
    .map((course) => ({
      url: `${SITE_URL}/academy/courses/${course.slug}`,
      lastModified: pickLastModified(
        course.updated_at,
        course.created_at
      ),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  // ==========================================================
  // 4. BLOG POSTS
  // Limit: 5,000
  // ==========================================================

  const posts = await fetchAllRows<{
    slug: string | null;
    updated_at: string | null;
    published_at: string | null;
  }>(
    supabase,
    'blog_posts',
    'slug, updated_at, published_at',
    (q) =>
      q
        .eq('is_published', true)
        .is('deleted_at', null)
        .eq('post_type', 'blog')
        .order('published_at', { ascending: false })
        .order('slug', { ascending: true }),
    5000
  );

  const blogRoutes: MetadataRoute.Sitemap = posts
    .filter((post) => isValidSlug(post.slug))
    .map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: pickLastModified(
        post.updated_at,
        post.published_at
      ),
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  // ==========================================================
  // 5. GUIDES
  // Limit: 5,000
  // ==========================================================

  const guides = await fetchAllRows<{
    slug: string | null;
    updated_at: string | null;
    published_at: string | null;
  }>(
    supabase,
    'blog_posts',
    'slug, updated_at, published_at',
    (q) =>
      q
        .eq('is_published', true)
        .is('deleted_at', null)
        .eq('post_type', 'guide')
        .order('published_at', { ascending: false })
        .order('slug', { ascending: true }),
    5000
  );

  const guideRoutes: MetadataRoute.Sitemap = guides
    .filter((guide) => isValidSlug(guide.slug))
    .map((guide) => ({
      url: `${SITE_URL}/guides/${guide.slug}`,
      lastModified: pickLastModified(
        guide.updated_at,
        guide.published_at
      ),
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  // ==========================================================
  // 6. COMPANIES
  // Limit: 5,000
  // ==========================================================

  const companies = await fetchAllRows<{
    slug: string | null;
    updated_at: string | null;
    created_at: string | null;
  }>(
    supabase,
    'companies',
    'slug, updated_at, created_at',
    (q) =>
      q
        .is('deleted_at', null)
        .or('is_featured.eq.true,description.not.is.null')
        .order('updated_at', { ascending: false })
        .order('slug', { ascending: true }),
    5000
  );

  const companyRoutes: MetadataRoute.Sitemap = companies
    .filter((company) => isValidSlug(company.slug))
    .map((company) => ({
      url: `${SITE_URL}/companies/${company.slug}`,
      lastModified: pickLastModified(
        company.updated_at,
        company.created_at
      ),
      changeFrequency: 'weekly',
      priority: 0.5,
    }));

  // ==========================================================
  // 7. CATEGORIES
  // Limit: 1,000
  // ==========================================================

  const categories = await fetchAllRows<{
    slug: string | null;
    created_at: string | null;
  }>(
    supabase,
    'categories',
    'slug, created_at',
    (q) =>
      q
        .eq('is_active', true)
        .order('slug', { ascending: true }),
    1000
  );

  const categoryRoutes: MetadataRoute.Sitemap = categories
    .filter((category) => isValidSlug(category.slug))
    .map((category) => ({
      url: `${SITE_URL}/categories/${category.slug}`,
      lastModified: pickLastModified(
        category.created_at
      ),
      changeFrequency: 'weekly',
      priority: 0.5,
    }));

  // ==========================================================
  // 8. COMBINE ALL ROUTES
  // ==========================================================

  const combinedRoutes: MetadataRoute.Sitemap = [
    ...STATIC_ROUTES,
    ...countryRoutes,
    ...jobRoutes,
    ...courseRoutes,
    ...blogRoutes,
    ...guideRoutes,
    ...companyRoutes,
    ...categoryRoutes,
  ];

  // ==========================================================
  // 9. DEDUPLICATE URLS
  // ==========================================================

  const uniqueRoutesMap = new Map<
    string,
    MetadataRoute.Sitemap[number]
  >();

  for (const route of combinedRoutes) {
    // Preserve the first occurrence.
    if (!uniqueRoutesMap.has(route.url)) {
      uniqueRoutesMap.set(route.url, route);
    }
  }

  const uniqueRoutes = Array.from(
    uniqueRoutesMap.values()
  );

  // ==========================================================
  // 10. ENFORCE GOOGLE'S URL LIMIT
  // ==========================================================

  if (uniqueRoutes.length > MAX_TOTAL_URLS) {
    console.warn(
      `[sitemap] URL limit reached. ` +
      `Generated: ${uniqueRoutes.length}, ` +
      `Maximum: ${MAX_TOTAL_URLS}`
    );
  }

  const finalRoutes = uniqueRoutes.slice(
    0,
    MAX_TOTAL_URLS
  );

  console.info(
    `[sitemap] Successfully generated ${finalRoutes.length} URLs.`
  );

  return finalRoutes;
}
