// app/page.tsx

import { createClient } from '@/lib/supabase/server';
import { JobSearch } from '@/components/jobs/job-search';
import { JobCard } from '@/components/jobs/job-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';

import {
  getDetectedCountry,
  getCountryPreference,
} from '@/lib/actions/country/get-detected-country';

import {
  getCountryBySlug,
  getCountryFlag,
  getCountryName,
  getCountrySlug,
} from '@/lib/utils/country';

import { getJobsForCountry } from '@/lib/actions/jobs/get-jobs-for-country';
import { getWorldwideJobs } from '@/lib/actions/jobs/get-worldwide-jobs';
import { getCountryStats } from '@/lib/actions/stats/get-country-stats';
import { getCountryCategoryStats } from '@/lib/actions/stats/get-country-category-stats';

import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronRight,
  Clock3,
  Globe2,
  Layers3,
  Mail,
  MapPin,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';

export const revalidate = 60;

/* ============================================================
   TYPES
============================================================ */

interface PageProps {
  searchParams?: Promise<{
    category?: string;
    type?: string;
    q?: string;
    sort?: string;
    page?: string;
    remote?: string;
    country?: string;
  }>;
}

interface Stats {
  total_jobs: number;
  active_jobs: number;
  featured_jobs: number;
  urgent_jobs: number;
  total_companies: number;
  active_companies: number;
  total_applications: number;
  total_users: number;
  new_jobs_today: number;
  one_time_gigs: number;
  remote_jobs: number;
  countries: number;
  talent_pool_count: number;
}

interface NormalizedCountry {
  code: string;
  name: string;
  flag: string;
  slug: string;
}

/* ============================================================
   CONSTANTS
============================================================ */

const ITEMS_PER_PAGE = 7;

const SALARY_TYPE_SUFFIX: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

/* ============================================================
   HELPERS
============================================================ */

function getSalarySuffix(type?: string | null): string {
  if (!type) return '';

  return SALARY_TYPE_SUFFIX[type] || '';
}

function formatSalary(
  currency?: string | null,
  min?: number | null,
  max?: number | null,
  type?: string | null,
): string {
  if (min == null && max == null) {
    return 'Competitive';
  }

  const symbol = currency || '$';
  const suffix = getSalarySuffix(type);

  if (min != null && max != null) {
    return `${symbol}${Number(min).toLocaleString()} – ${symbol}${Number(
      max,
    ).toLocaleString()}${suffix}`;
  }

  if (min != null) {
    return `${symbol}${Number(min).toLocaleString()}+${suffix}`;
  }

  return `Up to ${symbol}${Number(max).toLocaleString()}${suffix}`;
}

function formatPostedDate(date?: string | null): string {
  if (!date) return '';

  try {
    return new Date(date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

/**
 * Convert any country input into a country code.
 *
 * Supported inputs:
 * - Country code: NG
 * - Country slug: nigeria
 * - WW / worldwide
 */
function normalizeCountryCode(
  value?: string | null,
): string | null {
  if (!value) return null;

  const normalized = value.trim();

  if (!normalized) return null;

  if (
    normalized.toUpperCase() === 'WW' ||
    normalized.toLowerCase() === 'worldwide'
  ) {
    return 'WW';
  }

  /*
   * Most country codes are two characters.
   * We still validate the resulting name below.
   */
  if (/^[A-Za-z]{2}$/.test(normalized)) {
    const code = normalized.toUpperCase();

    const name = getCountryName(code);

    if (name) {
      return code;
    }
  }

  /*
   * Also support /?country=nigeria
   */
  try {
    const country = getCountryBySlug(normalized.toLowerCase());

    if (country?.code) {
      return String(country.code).toUpperCase();
    }
  } catch {
    // Ignore invalid country slugs.
  }

  return null;
}

/**
 * Build the country object used throughout the homepage.
 */
function buildCountry(
  countryCode: string | null | undefined,
): NormalizedCountry {
  const normalizedCode = countryCode?.toUpperCase() || 'WW';

  if (normalizedCode === 'WW') {
    return {
      code: 'WW',
      name: 'Worldwide',
      flag: '🌎',
      slug: 'worldwide',
    };
  }

  const name =
    getCountryName(normalizedCode) || 'Worldwide';

  const flag =
    getCountryFlag(normalizedCode) || '🌎';

  let slug = 'worldwide';

  try {
    slug =
      getCountrySlug(normalizedCode) ||
      name.toLowerCase().replace(/\s+/g, '-');
  } catch {
    slug = name.toLowerCase().replace(/\s+/g, '-');
  }

  return {
    code: normalizedCode,
    name,
    flag,
    slug,
  };
}

/**
 * Safely transform a Supabase job into the normalized
 * shape expected by JobCard and the homepage.
 */
function transformJobForCard(job: any) {
  let companyData = job?.companies;

  if (Array.isArray(companyData)) {
    companyData = companyData[0] || null;
  }

  const salaryMin =
    job?.salary_min != null
      ? Number(job.salary_min)
      : null;

  const salaryMax =
    job?.salary_max != null
      ? Number(job.salary_max)
      : null;

  const salaryCurrency =
    job?.salary_currency || '$';

  const salaryType =
    job?.salary_type || null;

  return {
    id: job?.id,
    title: job?.title || 'Untitled opportunity',
    slug: job?.slug || job?.id,

    company:
      companyData?.name ||
      job?.company_name ||
      'Partner Company',

    companyLogo:
      companyData?.logo_url ||
      job?.company_logo ||
      undefined,

    companyVerified:
      Boolean(
        companyData?.is_verified ??
          job?.company_verified,
      ),

    location:
      job?.location ||
      'Remote',

    salary: formatSalary(
      salaryCurrency,
      salaryMin,
      salaryMax,
      salaryType,
    ),

    salaryMin:
      salaryMin != null
        ? salaryMin
        : undefined,

    salaryMax:
      salaryMax != null
        ? salaryMax
        : undefined,

    salaryCurrency,

    salaryType,

    postedAt:
      job?.posted_at || null,

    postedTime:
      formatPostedDate(job?.posted_at),

    type:
      job?.employment_type ||
      'contract',

    employment_type:
      job?.employment_type ||
      'contract',

    category:
      job?.category ||
      ['AI Training'],

    isFeatured:
      Boolean(job?.is_featured),

    isRemote:
      Boolean(job?.is_remote),

    isUrgent:
      Boolean(job?.is_urgent),

    isWorldwide:
      Boolean(job?.is_worldwide),

    countries:
      Array.isArray(job?.countries)
        ? job.countries
        : [],

    experienceLevel:
      job?.experience_level ||
      undefined,

    company_name:
      companyData?.name ||
      job?.company_name ||
      'Partner Company',

    company_logo:
      companyData?.logo_url ||
      job?.company_logo ||
      null,
  };
}

/**
 * Add the country/worldwide eligibility condition
 * to a Supabase jobs query.
 *
 * A local-country feed should show:
 *   1. jobs explicitly available in that country
 *   2. worldwide jobs
 *
 * Worldwide feed is handled separately.
 */
function applyCountryFilter(
  query: any,
  countryCode: string,
) {
  if (
    !countryCode ||
    countryCode === 'WW'
  ) {
    return query;
  }

  return query.or(
    `countries.cs.{${countryCode}},is_worldwide.eq.true`,
  );
}

/* ============================================================
   URL BUILDER
============================================================ */

function buildHomeUrl(
  params: {
    category?: string;
    type?: string;
    q?: string;
    sort?: string;
    remote?: string;
    country?: string;
  },
  overrides: Record<string, string>,
): string {
  const urlParams = new URLSearchParams();

  if (params.category) {
    urlParams.set(
      'category',
      params.category,
    );
  }

  if (params.type) {
    urlParams.set(
      'type',
      params.type,
    );
  }

  if (params.q) {
    urlParams.set(
      'q',
      params.q,
    );
  }

  if (params.sort) {
    urlParams.set(
      'sort',
      params.sort,
    );
  }

  if (params.remote) {
    urlParams.set(
      'remote',
      params.remote,
    );
  }

  if (params.country) {
    urlParams.set(
      'country',
      params.country,
    );
  }

  Object.entries(overrides).forEach(
    ([key, value]) => {
      if (value) {
        urlParams.set(key, value);
      } else {
        urlParams.delete(key);
      }
    },
  );

  const query = urlParams.toString();

  return query ? `/?${query}` : '/';
}

/* ============================================================
   PREMIUM JOB FEED
============================================================ */

async function JobFeed({
  searchParams,
  newJobsToday,
  countryCode,
  countryName,
}: {
  searchParams?: PageProps['searchParams'];
  newJobsToday: number;
  countryCode: string;
  countryName: string;
}) {
  const params =
    (await searchParams) || {};

  const currentCategory =
    params.category || '';

  const currentType =
    params.type || '';

  const currentQuery =
    params.q || '';

  const currentSort =
    params.sort || 'featured';

  const currentRemote =
    params.remote || '';

  const currentCountry =
    params.country || '';

  const parsedPage =
    Number.parseInt(
      params.page || '1',
      10,
    );

  const currentPage =
    Number.isFinite(parsedPage) &&
    parsedPage > 0
      ? parsedPage
      : 1;

  const supabase =
    await createClient();

  let jobsList: any[] = [];
  let totalFilteredJobs = 0;

  /*
   * The country coming from the URL is authoritative
   * for this feed.
   *
   * If no URL country exists, the already resolved
   * homepage country is used.
   */
  const requestedCountry =
    normalizeCountryCode(
      currentCountry,
    );

  const effectiveCountry =
    requestedCountry ||
    countryCode;

  try {
    let jobsQuery = supabase
      .from('jobs')
      .select(
        `
          id,
          title,
          slug,
          employment_type,
          salary_min,
          salary_max,
          salary_currency,
          salary_type,
          is_remote,
          location,
          is_featured,
          is_urgent,
          posted_at,
          countries,
          is_worldwide,
          description,
          experience_level,
          category,
          companies (
            name,
            slug,
            logo_url,
            is_verified
          )
        `,
        {
          count: 'exact',
        },
      )
      .eq('is_active', true)
      .eq('status', 'published');

    /*
     * Country-aware feed:
     *
     * country selected:
     *   country jobs + worldwide jobs
     *
     * worldwide:
     *   all worldwide jobs
     */
    jobsQuery =
      applyCountryFilter(
        jobsQuery,
        effectiveCountry,
      );

    /* ----------------------------------------------------------
       CATEGORY
    ---------------------------------------------------------- */

    if (currentCategory) {
      const {
        data: matchedCategory,
      } = await supabase
        .from('categories')
        .select('id')
        .eq(
          'slug',
          currentCategory,
        )
        .maybeSingle();

      if (matchedCategory?.id) {
        const {
          data: categoryJobs,
        } = await supabase
          .from('job_categories')
          .select('job_id')
          .eq(
            'category_id',
            matchedCategory.id,
          );

        const jobIds =
          categoryJobs
            ?.map(
              (job) => job.job_id,
            )
            .filter(Boolean) || [];

        if (jobIds.length > 0) {
          jobsQuery =
            jobsQuery.in(
              'id',
              jobIds,
            );
        } else {
          /*
           * Valid category but no jobs.
           */
          jobsQuery =
            jobsQuery.eq(
              'id',
              '00000000-0000-0000-0000-000000000000',
            );
        }
      } else {
        /*
         * Unknown category slug should
         * produce an empty result rather
         * than silently showing everything.
         */
        jobsQuery =
          jobsQuery.eq(
            'id',
            '00000000-0000-0000-0000-000000000000',
          );
      }
    }

    /* ----------------------------------------------------------
       EMPLOYMENT TYPE
    ---------------------------------------------------------- */

    if (currentType) {
      jobsQuery =
        jobsQuery.eq(
          'employment_type',
          currentType,
        );
    }

    /* ----------------------------------------------------------
       REMOTE
    ---------------------------------------------------------- */

    if (
      currentRemote === 'true'
    ) {
      jobsQuery =
        jobsQuery.eq(
          'is_remote',
          true,
        );
    }

    /* ----------------------------------------------------------
       SEARCH
    ---------------------------------------------------------- */

    if (
      currentQuery.trim()
    ) {
      const safeQuery =
        currentQuery
          .trim()
          .replace(/[%_]/g, '')
          .replace(/,/g, ' ')
          .replace(/[()]/g, '')
          .slice(0, 100);

      if (safeQuery) {
        jobsQuery =
          jobsQuery.or(
            `title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`,
          );
      }
    }

    /* ----------------------------------------------------------
       SORTING
    ---------------------------------------------------------- */

    if (
      currentSort === 'latest'
    ) {
      jobsQuery =
        jobsQuery
          .order(
            'posted_at',
            {
              ascending: false,
            },
          );
    } else if (
      currentSort === 'salary'
    ) {
      jobsQuery =
        jobsQuery
          .order(
            'salary_max',
            {
              ascending: false,
              nullsFirst: false,
            },
          )
          .order(
            'posted_at',
            {
              ascending: false,
            },
          );
    } else {
      jobsQuery =
        jobsQuery
          .order(
            'is_featured',
            {
              ascending: false,
            },
          )
          .order(
            'posted_at',
            {
              ascending: false,
            },
          );
    }

    /* ----------------------------------------------------------
       PAGINATION
    ---------------------------------------------------------- */

    const from =
      (currentPage - 1) *
      ITEMS_PER_PAGE;

    const to =
      from +
      ITEMS_PER_PAGE -
      1;

    const {
      data,
      count,
      error,
    } =
      await jobsQuery.range(
        from,
        to,
      );

    if (error) {
      console.error(
        'JobFeed query error:',
        error,
      );
    } else {
      jobsList =
        (data || []).map(
          transformJobForCard,
        );

      totalFilteredJobs =
        count || 0;
    }
  } catch (error) {
    console.error(
      'JobFeed error:',
      error,
    );
  }

  const totalPages =
    Math.ceil(
      totalFilteredJobs /
        ITEMS_PER_PAGE,
    );

  const buildUrl = (
    overrides: Record<
      string,
      string
    >,
  ) =>
    buildHomeUrl(
      params,
      overrides,
    );

  return (
    <div>
      {/* ======================================================
          FEED HEADER
      ====================================================== */}

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />

            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Live marketplace
            </span>
          </div>

          <h2 className="mt-2 text-2xl font-black tracking-[-0.03em] text-foreground sm:text-3xl">
            Explore AI opportunities
          </h2>

          <p className="mt-1.5 text-sm text-muted-foreground">
            {totalFilteredJobs.toLocaleString()}{' '}
            opportunities available
            {countryName
              ? ` for ${countryName}`
              : ''}

            {newJobsToday > 0 && (
              <span className="ml-2 font-semibold text-emerald-600">
                · {newJobsToday}{' '}
                new today
              </span>
            )}
          </p>
        </div>

        {/* Sort */}

        <div className="flex items-center rounded-xl border border-border/60 bg-card p-1 shadow-sm">
          {[
            ['featured', 'Featured'],
            ['latest', 'Latest'],
            ['salary', 'Top pay'],
          ].map(
            ([value, label]) => (
              <Link
                key={value}
                href={buildUrl({
                  sort: value,
                  page: '1',
                })}
                className={cn(
                  'rounded-lg px-3 py-2 text-xs font-bold transition-all',
                  currentSort ===
                    value
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </Link>
            ),
          )}
        </div>
      </div>

      {/* ======================================================
          JOBS
      ====================================================== */}

      {jobsList.length >
      0 ? (
        <div className="space-y-3">
          {jobsList.map(
            (job) => (
              <div
                key={job.id}
                className="group rounded-2xl border border-border/60 bg-card transition-all duration-200 hover:border-primary/25 hover:shadow-[0_12px_40px_rgba(0,0,0,0.06)]"
              >
                <JobCard
                  job={job}
                  viewMode="list"
                  className="border-0 shadow-none"
                  showSave={false}
                />
              </div>
            ),
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
            <Search className="h-5 w-5 text-muted-foreground" />
          </div>

          <h3 className="mt-4 text-lg font-black">
            No opportunities
            found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Try changing your
            search, category,
            country or
            employment type.
          </p>

          <Link
            href="/"
            className="mt-5 inline-flex rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold transition hover:border-primary/30"
          >
            Reset filters
          </Link>
        </div>
      )}

      {/* ======================================================
          PAGINATION
      ====================================================== */}

      {totalPages > 1 && (
        <div className="mt-7 flex flex-col gap-4 border-t border-border/50 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Showing{' '}
            <strong className="text-foreground">
              {Math.min(
                (currentPage -
                  1) *
                  ITEMS_PER_PAGE +
                  1,
                totalFilteredJobs,
              )}
              –
              {Math.min(
                currentPage *
                  ITEMS_PER_PAGE,
                totalFilteredJobs,
              )}
            </strong>{' '}
            of{' '}
            <strong className="text-foreground">
              {
                totalFilteredJobs
              }
            </strong>
          </p>

          <div className="flex items-center gap-1.5">
            {/* Previous */}

            <Link
              href={buildUrl({
                page: String(
                  Math.max(
                    1,
                    currentPage -
                      1,
                  ),
                ),
              })}
              aria-disabled={
                currentPage <= 1
              }
              className={cn(
                'rounded-lg border px-3 py-2 text-xs font-bold',
                currentPage <= 1
                  ? 'pointer-events-none opacity-40'
                  : 'border-border/60 hover:border-primary/30',
              )}
            >
              Previous
            </Link>

            {/* Pages */}

            {Array.from(
              {
                length:
                  Math.min(
                    5,
                    totalPages,
                  ),
              },
              (_, index) => {
                let pageNumber: number;

                if (
                  totalPages <=
                  5
                ) {
                  pageNumber =
                    index + 1;
                } else if (
                  currentPage <=
                  3
                ) {
                  pageNumber =
                    index + 1;
                } else if (
                  currentPage >=
                  totalPages - 2
                ) {
                  pageNumber =
                    totalPages -
                    4 +
                    index;
                } else {
                  pageNumber =
                    currentPage -
                    2 +
                    index;
                }

                return (
                  <Link
                    key={
                      pageNumber
                    }
                    href={buildUrl({
                      page: String(
                        pageNumber,
                      ),
                    })}
                    aria-current={
                      currentPage ===
                      pageNumber
                        ? 'page'
                        : undefined
                    }
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold',
                      currentPage ===
                        pageNumber
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border/60 hover:border-primary/30',
                    )}
                  >
                    {
                      pageNumber
                    }
                  </Link>
                );
              },
            )}

            {/* Next */}

            <Link
              href={buildUrl({
                page: String(
                  Math.min(
                    totalPages,
                    currentPage +
                      1,
                  ),
                ),
              })}
              aria-disabled={
                currentPage >=
                totalPages
              }
              className={cn(
                'rounded-lg border px-3 py-2 text-xs font-bold',
                currentPage >=
                  totalPages
                  ? 'pointer-events-none opacity-40'
                  : 'border-border/60 hover:border-primary/30',
              )}
            >
              Next
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function JobFeedSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-20 animate-pulse rounded-2xl bg-muted" />

      {Array.from({
        length: 4,
      }).map((_, index) => (
        <div
          key={index}
          className="h-40 animate-pulse rounded-2xl bg-muted"
        />
      ))}
    </div>
  );
}

/* ============================================================
   TRUSTED PLATFORMS
============================================================ */

function Platforms({
  companies,
}: {
  companies: any[];
}) {
  return (
    <section className="border-y border-border/50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
              <Building2 className="h-4 w-4" />
            </div>

            <div>
              <p className="text-xs font-bold text-foreground">
                Trusted platforms
              </p>

              <p className="text-[10px] text-muted-foreground">
                Companies hiring through AI Seeker
              </p>
            </div>
          </div>

          <div className="hidden h-8 w-px bg-border lg:block" />

          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto scrollbar-none">
            {companies
              .slice(0, 8)
              .map(
                (company) => (
                  <Link
                    key={
                      company.id
                    }
                    href={`/companies/${company.slug}`}
                    className="group flex shrink-0 items-center gap-2 rounded-xl border border-border/50 bg-card px-3 py-2 transition hover:border-primary/25 hover:bg-muted/50"
                  >
                    <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg bg-muted text-xs font-black">
                      {company.logo_url ? (
                        <Image
                          src={
                            company.logo_url
                          }
                          alt={
                            company.name
                          }
                          width={28}
                          height={28}
                          className="h-full w-full object-cover"
                          unoptimized
                        />
                      ) : (
                        company.name
                          ?.charAt(
                            0,
                          )
                          ?.toUpperCase()
                      )}
                    </span>

                    <span className="text-xs font-bold">
                      {
                        company.name
                      }
                    </span>

                    {company.is_verified && (
                      <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />
                    )}
                  </Link>
                ),
              )}
          </div>

          <Link
            href="/companies"
            className="hidden shrink-0 items-center gap-1 text-xs font-bold text-primary lg:flex"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   MAIN PAGE
============================================================ */

export default async function HomePage({
  searchParams,
}: PageProps) {
  const params =
    (await searchParams) || {};

  const currentCategory =
    params.category || '';

  const currentType =
    params.type || '';

  const supabase =
    await createClient();

  /* ==========================================================
     COUNTRY RESOLUTION
  ========================================================== */

  let resolvedCountryCode =
    'WW';

  try {
    /*
     * 1. Detect country.
     */
    const detected =
      await getDetectedCountry();

    /*
     * 2. Load user's saved country preference.
     */
    const preference =
      await getCountryPreference();

    /*
     * 3. Explicit URL country has highest priority.
     *
     *    /?country=NG
     *    /?country=nigeria
     *
     * This makes manual country selection authoritative.
     */
    const urlCountry =
      normalizeCountryCode(
        params.country,
      );

    /*
     * Priority:
     *
     * URL country
     *     ↓
     * Saved preference
     *     ↓
     * Detected country
     *     ↓
     * Worldwide fallback
     */
    const selectedCountry =
      urlCountry ||
      normalizeCountryCode(
        preference?.countryCode,
      ) ||
      normalizeCountryCode(
        detected?.code,
      ) ||
      'WW';

    resolvedCountryCode =
      selectedCountry;
  } catch (error) {
    console.error(
      'Country detection error:',
      error,
    );

    /*
     * Do not silently pretend the user
     * is in the United States.
     *
     * If country resolution fails,
     * fall back to worldwide.
     */
    resolvedCountryCode = 'WW';
  }

  const userCountry =
    buildCountry(
      resolvedCountryCode,
    );

  const userCountryCode =
    userCountry.code;

  const userCountryName =
    userCountry.name;

  const userCountryFlag =
    userCountry.flag;

  const userCountrySlug =
    userCountry.slug;

// app/page.tsx - REPLACE the COUNTRY DATA section (around line 350-400)

/* ------------------------------------------------------------
   COUNTRY DATA - FIXED with direct Supabase queries
------------------------------------------------------------ */

let countryJobs: any[] = [];
let countryJobCount = 0;

let worldwideJobs: any[] = [];
let worldwideJobCount = 0;

let countryStats: any = null;
let countryCategories: any[] = [];

try {
  // ✅ FETCH COUNTRY JOBS DIRECTLY (same query as JobFeed)
  const countryQuery = supabase
    .from('jobs')
    .select(
      `
        id,
        title,
        slug,
        employment_type,
        salary_min,
        salary_max,
        salary_currency,
        salary_type,
        is_remote,
        location,
        is_featured,
        is_urgent,
        posted_at,
        is_worldwide,
        countries,
        companies (
          name,
          slug,
          logo_url,
          is_verified
        )
      `,
      { count: 'exact' }
    )
    .eq('is_active', true)
    .eq('status', 'published')
    .or(`countries.cs.{${userCountryCode}},is_worldwide.eq.true`);

  const { data: countryData, count: countryCount, error: countryError } = await countryQuery
    .order('is_featured', { ascending: false })
    .order('posted_at', { ascending: false })
    .limit(8);

  if (countryError) {
    console.error('❌ Country jobs query error:', countryError);
  } else {
    countryJobs = (countryData || []).map(transformJobForCard);
    countryJobCount = countryCount || 0;
    console.log('✅ Country jobs loaded:', countryJobs.length);
  }

  // ✅ FETCH WORLDWIDE JOBS DIRECTLY
  const worldwideQuery = supabase
    .from('jobs')
    .select(
      `
        id,
        title,
        slug,
        employment_type,
        salary_min,
        salary_max,
        salary_currency,
        salary_type,
        is_remote,
        location,
        is_featured,
        is_urgent,
        posted_at,
        is_worldwide,
        countries,
        companies (
          name,
          slug,
          logo_url,
          is_verified
        )
      `,
      { count: 'exact' }
    )
    .eq('is_active', true)
    .eq('status', 'published')
    .eq('is_worldwide', true);

  const { data: worldwideData, count: worldwideCount, error: worldwideError } = await worldwideQuery
    .order('is_featured', { ascending: false })
    .order('posted_at', { ascending: false })
    .limit(4);

  if (worldwideError) {
    console.error('❌ Worldwide jobs query error:', worldwideError);
  } else {
    worldwideJobs = (worldwideData || []).map(transformJobForCard);
    worldwideJobCount = worldwideCount || 0;
  }

  // ✅ FETCH COUNTRY STATS
  const statsQuery = supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('status', 'published')
    .or(`countries.cs.{${userCountryCode}},is_worldwide.eq.true`);

  const { count: statsCount, error: statsError } = await statsQuery;

  if (statsError) {
    console.error('❌ Country stats error:', statsError);
  } else {
    countryStats = { totalJobs: statsCount || 0 };
  }

  // ✅ FETCH CATEGORIES WITH COUNTS
  const { data: categoriesData } = await supabase
    .from('categories')
    .select('id, name, slug, icon, is_featured, sort_order')
    .eq('is_active', true)
    .order('is_featured', { ascending: false })
    .order('sort_order', { ascending: true });

  // Get job counts for each category
  const categoryStatsPromises = (categoriesData || []).map(async (category) => {
    const { data: jobCats } = await supabase
      .from('job_categories')
      .select('job_id')
      .eq('category_id', category.id);

    const jobIds = jobCats?.map(jc => jc.job_id) || [];

    if (jobIds.length === 0) {
      return { ...category, count: 0 };
    }

    const { count } = await supabase
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('status', 'published')
      .in('id', jobIds)
      .or(`countries.cs.{${userCountryCode}},is_worldwide.eq.true`);

    return { ...category, count: count || 0 };
  });

  countryCategories = await Promise.all(categoryStatsPromises);

} catch (error) {
  console.error('Country data error:', error);
}

  /* ==========================================================
     GLOBAL STATS
  ========================================================== */

  let stats: Stats = {
    total_jobs: 0,
    active_jobs: 0,
    featured_jobs: 0,
    urgent_jobs: 0,
    total_companies: 0,
    active_companies: 0,
    total_applications: 0,
    total_users: 0,
    new_jobs_today: 0,
    one_time_gigs: 0,
    remote_jobs: 0,
    countries: 0,
    talent_pool_count: 0,
  };

  try {
    const [
      totalJobsResult,
      featuredJobsResult,
      urgentJobsResult,
      remoteJobsResult,
      gigsResult,
      companiesResult,
      applicationsResult,
      usersResult,
      talentPoolResult,
      newJobsResult,
    ] =
      await Promise.all([
        supabase
          .from('jobs')
          .select('*', {
            count: 'exact',
            head: true,
          })
          .eq('is_active', true)
          .eq(
            'status',
            'published',
          ),

        supabase
          .from('jobs')
          .select('*', {
            count: 'exact',
            head: true,
          })
          .eq('is_active', true)
          .eq(
            'status',
            'published',
          )
          .eq(
            'is_featured',
            true,
          ),

        supabase
          .from('jobs')
          .select('*', {
            count: 'exact',
            head: true,
          })
          .eq('is_active', true)
          .eq(
            'status',
            'published',
          )
          .eq(
            'is_urgent',
            true,
          ),

        supabase
          .from('jobs')
          .select('*', {
            count: 'exact',
            head: true,
          })
          .eq('is_active', true)
          .eq(
            'status',
            'published',
          )
          .eq(
            'is_remote',
            true,
          ),

        supabase
          .from('jobs')
          .select('*', {
            count: 'exact',
            head: true,
          })
          .eq('is_active', true)
          .eq(
            'status',
            'published',
          )
          .eq(
            'employment_type',
            'one-time-gig',
          ),

        supabase
          .from('companies')
          .select('*', {
            count: 'exact',
            head: true,
          }),

        supabase
          .from('applications')
          .select('*', {
            count: 'exact',
            head: true,
          }),

        supabase
          .from('profiles')
          .select('*', {
            count: 'exact',
            head: true,
          }),

        supabase
          .from('talent_pool_entries')
          .select('*', {
            count: 'exact',
            head: true,
          })
          .eq(
            'is_active',
            true,
          ),

        (() => {
          const today =
            new Date();

          today.setHours(
            0,
            0,
            0,
            0,
          );

          return supabase
            .from('jobs')
            .select('*', {
              count: 'exact',
              head: true,
            })
            .eq(
              'is_active',
              true,
            )
            .eq(
              'status',
              'published',
            )
            .gte(
              'posted_at',
              today.toISOString(),
            );
        })(),
      ]);

    /* ----------------------------------------------------------
       ACTIVE COMPANIES
    ---------------------------------------------------------- */

    const {
      data: activeCompaniesData,
    } = await supabase
      .from('jobs')
      .select('company_id')
      .eq('is_active', true)
      .eq(
        'status',
        'published',
      )
      .not(
        'company_id',
        'is',
        null,
      )
      .limit(500);

    const uniqueActiveCompanies =
      new Set(
        activeCompaniesData
          ?.map(
            (job) =>
              job.company_id,
          )
          .filter(Boolean),
      ).size;

    /* ----------------------------------------------------------
       COUNTRIES
    ---------------------------------------------------------- */

    const {
      data: countriesData,
    } = await supabase
      .from('jobs')
      .select('countries')
      .eq('is_active', true)
      .eq(
        'status',
        'published',
      )
      .limit(500);

    const uniqueCountries =
      new Set<string>();

    countriesData?.forEach(
      (job: any) => {
        if (
          Array.isArray(
            job.countries,
          )
        ) {
          job.countries.forEach(
            (
              country: string,
            ) => {
              if (country) {
                uniqueCountries.add(
                  country.toUpperCase(),
                );
              }
            },
          );
        }
      },
    );

    stats = {
      total_jobs:
        totalJobsResult.count ||
        0,

      active_jobs:
        totalJobsResult.count ||
        0,

      featured_jobs:
        featuredJobsResult.count ||
        0,

      urgent_jobs:
        urgentJobsResult.count ||
        0,

      total_companies:
        companiesResult.count ||
        0,

      active_companies:
        uniqueActiveCompanies,

      total_applications:
        applicationsResult.count ||
        0,

      total_users:
        usersResult.count ||
        0,

      new_jobs_today:
        newJobsResult.count ||
        0,

      one_time_gigs:
        gigsResult.count ||
        0,

      remote_jobs:
        remoteJobsResult.count ||
        0,

      countries:
        uniqueCountries.size,

      talent_pool_count:
        talentPoolResult.count ||
        0,
    };
  } catch (error) {
    console.error(
      'Stats error:',
      error,
    );
  }

  /* ==========================================================
     CATEGORIES
  ========================================================== */

  let displayCategories: any[] =
    [];

  try {
    const {
      data,
      error,
    } = await supabase
      .from('categories')
      .select(
        `
          id,
          name,
          slug,
          icon,
          is_featured,
          sort_order
        `,
      )
      .eq(
        'is_active',
        true,
      )
      .order(
        'is_featured',
        {
          ascending: false,
        },
      )
      .order(
        'sort_order',
        {
          ascending: true,
        },
      );

    if (error) {
      console.error(
        'Categories query error:',
        error,
      );
    }

    displayCategories =
      (data || [])
        .map(
          (
            category: any,
          ) => {
            const countryCategory =
              countryCategories.find(
                (
                  item: any,
                ) =>
                  item.category_id ===
                  category.id,
              );

            return {
              ...category,

              /*
               * Keep categories visible even
               * when the country has zero jobs.
               *
               * This matches the AI Seeker
               * homepage behavior you wanted.
               */
              count:
                countryCategory?.job_count ||
                0,
            };
          },
        )
        .slice(0, 10);
  } catch (error) {
    console.error(
      'Categories error:',
      error,
    );
  }

  /* ==========================================================
     COMPANIES
  ========================================================== */

  let companies: any[] = [];

  try {
    const {
      data: companiesData,
      error,
    } = await supabase
      .from('companies')
      .select(
        `
          id,
          name,
          slug,
          logo_url,
          is_verified
        `,
      )
      .eq(
        'is_verified',
        true,
      )
      .limit(20);

    if (error) {
      console.error(
        'Companies query error:',
        error,
      );
    }

    const companiesWithCounts =
      await Promise.all(
        (
          companiesData ||
          []
        ).map(
          async (
            company: any,
          ) => {
            const {
              count,
            } =
              await supabase
                .from(
                  'jobs',
                )
                .select(
                  '*',
                  {
                    count:
                      'exact',
                    head: true,
                  },
                )
                .eq(
                  'company_id',
                  company.id,
                )
                .eq(
                  'is_active',
                  true,
                )
                .eq(
                  'status',
                  'published',
                );

            return {
              ...company,
              job_count:
                count || 0,
            };
          },
        ),
      );

    companies =
      companiesWithCounts
        .sort(
          (a, b) =>
            (b.job_count ||
              0) -
            (a.job_count ||
              0),
        )
        .slice(0, 12);
  } catch (error) {
    console.error(
      'Companies error:',
      error,
    );
  }

  /* ==========================================================
     FEATURED JOBS
  ========================================================== */

  let featuredJobs: any[] =
    [];

  try {
    let featuredQuery =
      supabase
        .from('jobs')
        .select(
          `
            id,
            title,
            slug,
            company_id,
            employment_type,
            salary_min,
            salary_max,
            salary_currency,
            salary_type,
            is_remote,
            location,
            is_featured,
            is_urgent,
            posted_at,
            is_worldwide,
            countries,
            description,
            experience_level,
            category,
            companies (
              name,
              slug,
              logo_url,
              is_verified
            )
          `,
        )
        .eq(
          'is_active',
          true,
        )
        .eq(
          'status',
          'published',
        )
        .eq(
          'is_featured',
          true,
        );

    /*
     * Important:
     *
     * Featured jobs obey the same country-awareness
     * rule as the main marketplace.
     *
     * Example:
     *
     * Nigeria user:
     *   NG jobs + worldwide jobs
     *
     * USA user:
     *   US jobs + worldwide jobs
     */
    featuredQuery =
      applyCountryFilter(
        featuredQuery,
        userCountryCode,
      );

    const {
      data,
      error,
    } =
      await featuredQuery
        .order(
          'posted_at',
          {
            ascending: false,
          },
        )
        .limit(6);

    if (error) {
      console.error(
        'Featured jobs query error:',
        error,
      );
    }

    featuredJobs =
      (data || []).map(
        transformJobForCard,
      );
  } catch (error) {
    console.error(
      'Featured jobs error:',
      error,
    );
  }

  /* ==========================================================
     URL BUILDER
  ========================================================== */

  const buildUrl = (
    overrides: Record<
      string,
      string
    >,
  ) =>
    buildHomeUrl(
      params,
      overrides,
    );

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* ======================================================
          ANNOUNCEMENT
      ====================================================== */}

      <div className="border-b border-border/50 bg-muted/30">
        <div className="mx-auto flex min-h-10 max-w-7xl items-center justify-center gap-2 px-4 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Live
          </span>

          <span className="text-xs font-medium text-muted-foreground">
            {stats.new_jobs_today >
            0
              ? `${stats.new_jobs_today} new AI opportunities added today`
              : 'Discover verified AI opportunities'}
          </span>

          <Link
            href="/jobs"
            className="hidden text-xs font-bold text-foreground underline-offset-4 hover:underline sm:block"
          >
            Explore
          </Link>
        </div>
      </div>

      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-[-280px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary/[0.055] blur-[120px]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-16 lg:pt-20">
          <div className="mx-auto max-w-4xl text-center">
            {/* Country indicator */}

            <Link
              href={
                userCountryCode ===
                'WW'
                  ? '/jobs/worldwide'
                  : `/jobs/${userCountrySlug}`
              }
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-1.5 shadow-sm transition hover:border-primary/30"
            >
              <span className="text-base">
                {
                  userCountryFlag
                }
              </span>

              <span className="text-xs font-bold text-foreground">
                Opportunities
                matched to{' '}
                {
                  userCountryName
                }
              </span>

              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>

            <p className="text-[11px] font-black uppercase tracking-[0.24em] text-primary">
              AI WORK MARKETPLACE
            </p>

            <h1 className="mx-auto mt-4 max-w-4xl text-4xl font-black leading-[0.98] tracking-[-0.055em] sm:text-5xl lg:text-7xl">
              Find AI work
              that
              <span className="text-primary">
                {' '}
                actually
                fits you.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base lg:text-lg lg:leading-7">
              Discover AI training,
              evaluation, data
              annotation, writing
              and expert
              opportunities based
              on where you can
              actually work.
            </p>

            {/* Search */}

            <div className="mx-auto mt-8 max-w-3xl">
              <div className="rounded-2xl border border-border/70 bg-card p-2 shadow-[0_20px_70px_rgba(0,0,0,0.07)]">
                <div className="flex items-center gap-2">
                  <div className="flex min-w-0 flex-1 items-center">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                      <Search className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1 pl-2">
                      <JobSearch />
                    </div>
                  </div>

                  <Link
                    href="/jobs"
                    className="hidden shrink-0 items-center gap-2 rounded-xl bg-foreground px-5 py-3 text-xs font-black text-background transition hover:opacity-90 sm:flex"
                  >
                    Search jobs
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Popular categories */}

            <div className="mt-5 flex justify-center">
              <div className="flex max-w-full gap-2 overflow-x-auto scrollbar-none">
                {displayCategories
                  .slice(0, 6)
                  .map(
                    (
                      category,
                    ) => (
                      <Link
                        key={
                          category.id
                        }
                        href={buildUrl(
                          {
                            category:
                              category.slug,
                            page: '1',
                          },
                        )}
                        className={cn(
                          'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition',
                          currentCategory ===
                            category.slug
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border/60 bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground',
                        )}
                      >
                        {category.icon && (
                          <span>
                            {
                              category.icon
                            }
                          </span>
                        )}

                        {
                          category.name
                        }
                      </Link>
                    ),
                  )}
              </div>
            </div>
          </div>

          {/* Hero metrics */}

          <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 divide-x divide-border/50 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm sm:grid-cols-4">
            {[
              {
                value:
                  countryJobCount,
                label:
                  userCountryCode ===
                  'WW'
                    ? 'Worldwide jobs'
                    : `${userCountryName} jobs`,
              },
              {
                value:
                  worldwideJobCount,
                label:
                  'Worldwide',
              },
              {
                value:
                  stats.active_companies,
                label:
                  'Platforms',
              },
              {
                value:
                  stats.new_jobs_today,
                label:
                  'New today',
              },
            ].map(
              (item) => (
                <div
                  key={
                    item.label
                  }
                  className="px-4 py-4 text-center sm:py-5"
                >
                  <div className="text-lg font-black tracking-tight sm:text-xl">
                    {item.value.toLocaleString()}
                  </div>

                  <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {
                      item.label
                    }
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* ======================================================
          PLATFORMS
      ====================================================== */}

      <Platforms
        companies={
          companies
        }
      />

      {/* ======================================================
          COUNTRY JOBS
      ====================================================== */}

      <section className="border-b border-border/50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-primary">
                <MapPin className="h-3.5 w-3.5" />
                YOUR MARKET
              </div>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.035em] sm:text-3xl">
                {userCountryCode ===
                'WW'
                  ? 'Worldwide AI jobs'
                  : `Jobs for ${userCountryName}`}
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {userCountryCode ===
                'WW'
                  ? 'Explore AI opportunities from around the world.'
                  : 'Opportunities you may be eligible to apply for.'}
              </p>
            </div>

            <Link
              href={
                userCountryCode ===
                'WW'
                  ? '/jobs/worldwide'
                  : `/jobs/country/${userCountrySlug}`
              }
              className="hidden items-center gap-1 text-xs font-bold text-primary sm:flex"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {countryJobs.length >
          0 ? (
            <div className="space-y-3">
              {countryJobs.map(
                (job) => (
                  <div
                    key={
                      job.id
                    }
                    className="group rounded-2xl border border-border/60 bg-card transition-all hover:border-primary/25 hover:shadow-[0_15px_50px_rgba(0,0,0,0.06)]"
                  >
                    <JobCard
                      job={job}
                      viewMode="list"
                      className="border-0 shadow-none"
                      showSave={
                        false
                      }
                    />
                  </div>
                ),
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
                <Globe2 className="h-5 w-5 text-muted-foreground" />
              </div>

              <h3 className="mt-4 text-lg font-black">
                No local opportunities yet
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Explore worldwide
                opportunities
                instead.
              </p>

              <Link
                href="/jobs/worldwide"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-foreground px-4 py-2.5 text-xs font-bold text-background"
              >
                Browse worldwide
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <Link
            href={
              userCountryCode ===
              'WW'
                ? '/jobs/worldwide'
                : `/jobs/${userCountrySlug}`
            }
            className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-border/60 py-3 text-xs font-bold transition hover:border-primary/30 sm:hidden"
          >
            View all{' '}
            {countryJobCount.toLocaleString()}{' '}
            jobs
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* ======================================================
          FEATURED
      ====================================================== */}

      {featuredJobs.length >
        0 && (
        <section className="border-b border-border/50 bg-muted/[0.18]">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-primary">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  EDITOR&apos;S PICKS
                </div>

                <h2 className="mt-2 text-2xl font-black tracking-[-0.035em] sm:text-3xl">
                  Featured opportunities
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Hand-picked
                  opportunities
                  worth a closer
                  look.
                </p>
              </div>

              <Link
                href="/jobs?featured=true"
                className="hidden items-center gap-1 text-xs font-bold text-primary sm:flex"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {featuredJobs
                .slice(0, 6)
                .map(
                  (job: any) => (
                    <Link
                      key={
                        job.id
                      }
                      href={`/jobs/${job.slug}`}
                      className="group"
                    >
                      <article className="h-full rounded-2xl border border-border/60 bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_18px_50px_rgba(0,0,0,0.07)]">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted text-sm font-black">
                              {job.companyLogo ? (
                                <Image
                                  src={
                                    job.companyLogo
                                  }
                                  alt={
                                    job.company ||
                                    'Company'
                                  }
                                  width={
                                    44
                                  }
                                  height={
                                    44
                                  }
                                  className="h-full w-full object-cover"
                                  unoptimized
                                />
                              ) : (
                                job.company
                                  ?.charAt(
                                    0,
                                  )
                                  ?.toUpperCase() ||
                                'C'
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-muted-foreground">
                                {
                                  job.company
                                }
                              </p>

                              <h3 className="mt-0.5 line-clamp-2 text-sm font-black leading-tight group-hover:text-primary">
                                {
                                  job.title
                                }
                              </h3>
                            </div>
                          </div>

                          <span className="rounded-full bg-primary/10 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-primary">
                            Featured
                          </span>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-1.5">
                          <span className="rounded-md bg-muted px-2 py-1 text-[10px] font-bold text-muted-foreground">
                            {job.isRemote
                              ? 'Remote'
                              : job.location ||
                                'On-site'}
                          </span>

                          <span className="rounded-md bg-muted px-2 py-1 text-[10px] font-bold capitalize text-muted-foreground">
                            {job.type
                              ?.replace(
                                /-/g,
                                ' ',
                              ) ||
                              'Contract'}
                          </span>

                          {job.isWorldwide && (
                            <span className="rounded-md bg-blue-500/10 px-2 py-1 text-[10px] font-bold text-blue-600">
                              Worldwide
                            </span>
                          )}

                          {job.isUrgent && (
                            <span className="rounded-md bg-red-500/10 px-2 py-1 text-[10px] font-bold text-red-600">
                              Urgent
                            </span>
                          )}
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-border/50 pt-4">
                          <span className="text-sm font-black text-primary">
                            {formatSalary(
                              job.salaryCurrency,
                              job.salaryMin,
                              job.salaryMax,
                              job.salaryType,
                            )}
                          </span>

                          <span className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground group-hover:text-foreground">
                            View
                            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </article>
                    </Link>
                  ),
                )}
            </div>
          </div>
        </section>
      )}

    
{/* ======================================================
    WORLDWIDE
====================================================== */}

<section className="border-b border-border/50">
  <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
    <div className="mb-6 flex items-end justify-between">
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-primary">
          <Globe2 className="h-3.5 w-3.5" />
          GLOBAL DISCOVERY
        </div>

        <h2 className="mt-2 text-2xl font-black tracking-[-0.035em] sm:text-3xl">
          Worldwide AI jobs
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Remote opportunities open to talent around the world.
        </p>
      </div>

      <Link
        href="/jobs/worldwide"
        className="hidden items-center gap-1 text-xs font-bold text-primary sm:flex"
      >
        View all
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>

    {worldwideJobs.length > 0 ? (
      // ✅ FIX: Change from 'grid' to 'list' and use space-y-3
      <div className="space-y-3">
        {worldwideJobs.map((job) => (
          <div
            key={job.id}
            className="group rounded-2xl border border-border/60 bg-card transition-all hover:border-primary/25 hover:shadow-[0_15px_50px_rgba(0,0,0,0.06)]"
          >
            <JobCard
              job={job}
              viewMode="list"  // ✅ Changed from 'grid' to 'list'
              className="border-0 shadow-none"
              showSave={false}
            />
          </div>
        ))}
      </div>
    ) : (
      <div className="rounded-2xl border border-dashed border-border py-12 text-center">
        <Globe2 className="mx-auto h-6 w-6 text-muted-foreground" />
        <p className="mt-3 text-sm text-muted-foreground">
          No worldwide jobs available right now.
        </p>
      </div>
    )}
  </div>
</section>

      {/* ======================================================
          EXPLORE ALL JOBS
      ====================================================== */}

      <section className="bg-muted/[0.16]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="mb-8 rounded-2xl border border-border/60 bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-primary">
                  <Layers3 className="h-3.5 w-3.5" />
                  DISCOVER
                </div>

                <h2 className="mt-2 text-2xl font-black tracking-[-0.035em]">
                  Explore all AI
                  opportunities
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Search, filter and
                  find your next
                  opportunity.
                </p>
              </div>

              <Link
                href="/jobs"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-foreground px-5 py-3 text-xs font-black text-background transition hover:opacity-90"
              >
                Open job marketplace
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Employment filters */}

            <div className="mt-6 flex flex-wrap gap-2 border-t border-border/50 pt-5">
              {[
                [
                  'All',
                  '',
                ],
                [
                  'Contract',
                  'contract',
                ],
                [
                  'One-time gigs',
                  'one-time-gig',
                ],
                [
                  'Full-time',
                  'full-time',
                ],
                [
                  'Remote',
                  'remote',
                ],
              ].map(
                ([label, value]) => {
                  const active =
                    value ===
                    'remote'
                      ? params.remote ===
                        'true'
                      : currentType ===
                        value;

                  const href =
                    value ===
                    'remote'
                      ? buildUrl({
                          remote:
                            active
                              ? ''
                              : 'true',
                          page: '1',
                        })
                      : buildUrl({
                          type:
                            value,
                          page: '1',
                        });

                  return (
                    <Link
                      key={
                        label
                      }
                      href={
                        href
                      }
                      className={cn(
                        'rounded-full border px-3.5 py-2 text-xs font-bold transition',
                        active
                          ? 'border-foreground bg-foreground text-background'
                          : 'border-border/60 bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground',
                      )}
                    >
                      {
                        label
                      }
                    </Link>
                  );
                },
              )}
            </div>
          </div>

          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0">
              <Suspense
                fallback={
                  <JobFeedSkeleton />
                }
              >
                <JobFeed
                  searchParams={
                    searchParams
                  }
                  newJobsToday={
                    stats.new_jobs_today
                  }
                  countryCode={
                    userCountryCode
                  }
                  countryName={
                    userCountryName
                  }
                />
              </Suspense>
            </div>

            {/* Sidebar */}

            <aside className="hidden lg:block">
              <div className="sticky top-6 space-y-4">
                {/* AI Seeker */}

                <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Sparkles className="h-4 w-4" />
                    </div>

                    <div>
                      <h3 className="text-sm font-black">
                        AI Seeker
                      </h3>

                      <p className="text-[10px] text-muted-foreground">
                        AI work
                        marketplace
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-xs leading-5 text-muted-foreground">
                    One focused place
                    to discover AI
                    training,
                    evaluation,
                    annotation and
                    expert work.
                  </p>

                  <div className="mt-4 space-y-2">
                    {[
                      'Location-aware discovery',
                      'Verified companies',
                      'Fresh opportunities',
                    ].map(
                      (item) => (
                        <div
                          key={
                            item
                          }
                          className="flex items-center gap-2 text-xs font-semibold"
                        >
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          {
                            item
                          }
                        </div>
                      ),
                    )}
                  </div>
                </div>

                {/* Marketplace */}

                <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black">
                      Marketplace
                    </h3>

                    <BriefcaseBusiness className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="mt-5 space-y-4">
                    {[
                      [
                        'Active jobs',
                        stats.total_jobs,
                      ],
                      [
                        'Remote roles',
                        stats.remote_jobs,
                      ],
                      [
                        'Platforms',
                        stats.active_companies,
                      ],
                      [
                        'One-time gigs',
                        stats.one_time_gigs,
                      ],
                    ].map(
                      ([
                        label,
                        value,
                      ]) => (
                        <div
                          key={String(
                            label,
                          )}
                          className="flex items-center justify-between"
                        >
                          <span className="text-xs text-muted-foreground">
                            {
                              label
                            }
                          </span>

                          <span className="text-sm font-black">
                            {Number(
                              value,
                            ).toLocaleString()}
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                </div>

                {/* Trust */}

                <div className="rounded-2xl border border-primary/15 bg-primary/[0.045] p-5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />

                    <span className="text-xs font-black">
                      Built for trust
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    We focus on
                    opportunities
                    specifically
                    relevant to the AI
                    workforce.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ======================================================
          MARKETPLACE STATS
      ====================================================== */}

      <section className="border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">
              MARKETPLACE SNAPSHOT
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
              AI work is
              happening now.
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              A growing
              marketplace
              connecting AI
              talent with
              opportunities
              around the world.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 overflow-hidden rounded-2xl border border-border/60 bg-card sm:grid-cols-4">
            {[
              {
                icon:
                  BriefcaseBusiness,
                value:
                  stats.total_jobs,
                label:
                  'Active jobs',
              },
              {
                icon: Building2,
                value:
                  stats.active_companies,
                label:
                  'Platforms',
              },
              {
                icon: Globe2,
                value:
                  stats.remote_jobs,
                label:
                  'Remote roles',
              },
              {
                icon: Zap,
                value:
                  stats.one_time_gigs,
                label:
                  'One-time gigs',
              },
            ].map(
              ({
                icon: Icon,
                value,
                label,
              }) => (
                <div
                  key={
                    label
                  }
                  className="border-r border-b border-border/50 px-5 py-7 text-center last:border-r-0 sm:border-b-0"
                >
                  <Icon className="mx-auto h-5 w-5 text-primary" />

                  <div className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
                    {value.toLocaleString()}
                  </div>

                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {
                      label
                    }
                  </p>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* ======================================================
          WHY AI SEEKER
      ====================================================== */}

      <section className="border-t border-border/50 bg-muted/[0.16]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">
              WHY AI SEEKER
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
              Less searching.
              More relevant
              work.
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              AI Seeker is designed
              around the reality
              of finding AI work
              online: eligibility,
              location, freshness
              and trust matter.
            </p>
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {[
              {
                icon: MapPin,
                title:
                  'Location-aware',
                text: 'See opportunities based on where you can actually work.',
              },
              {
                icon: ShieldCheck,
                title:
                  'Trust-focused',
                text: 'Discover opportunities from verified companies and established platforms.',
              },
              {
                icon: Clock3,
                title:
                  'Fresh by design',
                text: 'Find recently posted AI opportunities before they disappear.',
              },
            ].map(
              ({
                icon: Icon,
                title,
                text,
              }) => (
                <div
                  key={
                    title
                  }
                  className="rounded-2xl border border-border/60 bg-card p-6 transition hover:border-primary/25 hover:shadow-lg"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>

                  <h3 className="mt-5 text-base font-black">
                    {
                      title
                    }
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {
                      text
                    }
                  </p>
                </div>
              ),
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 border-t border-border/50 pt-6">
            {[
              'Verified companies',
              'Location-aware jobs',
              'Fresh job discovery',
              `${stats.total_users.toLocaleString()}+ community`,
            ].map(
              (item) => (
                <div
                  key={
                    item
                  }
                  className="flex items-center gap-2 text-xs font-bold text-muted-foreground"
                >
                  <Check className="h-4 w-4 text-emerald-500" />
                  {
                    item
                  }
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* ======================================================
          TALENT POOL
      ====================================================== */}

      <section className="border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-foreground px-6 py-8 text-background sm:px-8 lg:px-10">
            <div className="absolute right-[-80px] top-[-100px] h-72 w-72 rounded-full bg-primary/20 blur-[80px]" />

            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-xs font-bold text-background/60">
                  <Users className="h-4 w-4" />
                  AI TALENT NETWORK
                </div>

                <h2 className="mt-3 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                  Put your AI
                  skills in front
                  of opportunity.
                </h2>

                <p className="mt-2 text-sm leading-6 text-background/65">
                  Join the AI Seeker
                  talent pool and
                  become discoverable
                  for relevant AI
                  work.
                </p>

                <p className="mt-4 text-xs font-bold text-background/70">
                  <span className="text-primary">
                    {stats.talent_pool_count.toLocaleString()}
                    +
                  </span>{' '}
                  specialists
                  already joined
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <Link
                  href="/talent-pool"
                  className="rounded-xl border border-background/20 px-4 py-2.5 text-xs font-bold text-background transition hover:bg-background/10"
                >
                  Browse talent
                </Link>

                <Link
                  href="/dashboard/talent-pool"
                  className="flex items-center gap-2 rounded-xl bg-background px-4 py-2.5 text-xs font-black text-foreground transition hover:opacity-90"
                >
                  Join talent
                  pool
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================
          NEWSLETTER
      ====================================================== */}

      <section className="border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-3xl rounded-3xl border border-border/60 bg-card p-7 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Mail className="h-5 w-5" />
            </div>

            <p className="mt-5 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
              AI INTELLIGENCE
              DISPATCH
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
              Don&apos;t miss the
              next opportunity.
            </h2>

            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Get new AI jobs,
              useful resources and
              marketplace updates
              delivered directly to
              your inbox.
            </p>

            <div className="mx-auto mt-6 flex max-w-lg flex-col gap-2 sm:flex-row">
              <input
                type="email"
                placeholder="you@example.com"
                aria-label="Email address"
                className="h-11 min-w-0 flex-1 rounded-xl border border-border/70 bg-background px-4 text-sm font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              />

              <Button className="h-11 rounded-xl px-5 text-xs font-black">
                Subscribe
                <Rocket className="ml-2 h-3.5 w-3.5" />
              </Button>
            </div>

            <p className="mt-3 text-[10px] text-muted-foreground">
              No spam. Only
              useful AI
              opportunities.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}