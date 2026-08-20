// src/app/page.tsx

import { createClient } from '@/lib/supabase/server';

import { JobSearch } from '@/components/jobs/job-search';
import { JobCard } from '@/components/jobs/job-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import {
  getCountryByCode,
  getCountryName,
  getCountryFlag,
  getCountrySlug,
} from '@/lib/utils/country';

import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cpu,
  Globe,
  Layers,
  Mail,
  MapPin,
  Rocket,
  Shield,
  Sparkles,
  Star,
  UserPlus,
  Users,
  Zap,
  Search,
  SlidersHorizontal,
} from 'lucide-react';

import Link from 'next/link';
import { headers } from 'next/headers';
import { Suspense } from 'react';

import { cn } from '@/lib/utils/cn';

// ============================================================
// CONFIG
// ============================================================

export const revalidate = 120;

const ITEMS_PER_PAGE = 12;

const EMPTY_UUID =
  '00000000-0000-0000-0000-000000000000';

// ============================================================
// TYPES
// ============================================================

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

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  count: number;
  is_featured: boolean;
  sort_order: number;
}

interface CompanyInfo {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  is_verified: boolean;
  job_count?: number;
}

interface JobRow {
  id: string;
  title: string;
  slug: string;
  employment_type: string;

  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;

  is_remote: boolean;
  location: string | null;

  is_featured: boolean;
  is_urgent: boolean;

  posted_at: string;

  is_worldwide: boolean;
  countries: string[] | null;

  companies:
    | CompanyInfo
    | CompanyInfo[]
    | null;
}

interface Stats {
  total_jobs: number;
  active_companies: number;
  featured_jobs: number;
  urgent_jobs: number;
  total_companies: number;
  total_applications: number;
  total_users: number;
  new_jobs_today: number;
  one_time_gigs: number;
  remote_jobs: number;
  countries: number;
  talent_pool_count: number;
}

// ============================================================
// SALARY
// ============================================================

const SALARY_TYPE_SUFFIX: Record<
  string,
  string
> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

function getSalarySuffix(
  salaryType?: string | null,
): string {
  if (!salaryType) return '';

  return (
    SALARY_TYPE_SUFFIX[salaryType] || ''
  );
}

function formatSalary(
  currency?: string | null,
  min?: number | null,
  max?: number | null,
  type?: string | null,
): string {
  const symbol = currency || '$';
  const suffix = getSalarySuffix(type);

  if (min != null && max != null) {
    return `${symbol}${min.toLocaleString()} - ${symbol}${max.toLocaleString()}${
      suffix ? ` ${suffix}` : ''
    }`;
  }

  if (min != null) {
    return `${symbol}${min.toLocaleString()}+${
      suffix ? ` ${suffix}` : ''
    }`;
  }

  if (max != null) {
    return `Up to ${symbol}${max.toLocaleString()}${
      suffix ? ` ${suffix}` : ''
    }`;
  }

  return 'Competitive';
}

// ============================================================
// DATE
// ============================================================

function formatPostedDate(
  date?: string | null,
): string {
  if (!date) return '';

  try {
    return new Date(date).toLocaleDateString(
      undefined,
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      },
    );
  } catch {
    return '';
  }
}

// ============================================================
// COMPANY
// ============================================================

function getCompany(
  companies:
    | CompanyInfo
    | CompanyInfo[]
    | null
    | undefined,
): CompanyInfo | null {
  if (!companies) return null;

  if (Array.isArray(companies)) {
    return companies[0] ?? null;
  }

  return companies;
}

// ============================================================
// COUNTRY DETECTION
// ============================================================

/**
 * Detect the visitor's country from deployment/proxy headers.
 *
 * Priority:
 *
 * 1. Vercel
 * 2. Cloudflare
 * 3. Generic country header
 *
 * Returns an ISO country code such as:
 *
 * US
 * NG
 * GB
 * CA
 */
async function detectUserCountry(): Promise<
  string | null
> {
  const requestHeaders = await headers();

  const detected =
    requestHeaders.get(
      'x-vercel-ip-country',
    ) ||
    requestHeaders.get(
      'cf-ipcountry',
    ) ||
    requestHeaders.get(
      'x-country-code',
    );

  if (!detected) {
    return null;
  }

  const code = detected
    .trim()
    .toUpperCase();

  if (!/^[A-Z]{2}$/.test(code)) {
    return null;
  }

  return code;
}

// ============================================================
// COUNTRY CONTEXT
// ============================================================

async function resolveCountry(
  manualCountry?: string,
) {
  const detectedCountry =
    await detectUserCountry();

  const selectedCode =
    manualCountry?.trim().toUpperCase() ||
    detectedCountry;

  if (!selectedCode) {
    return {
      code: null,
      name: null,
      flag: null,
      slug: null,
      detected: false,
    };
  }

  const country =
    getCountryByCode(selectedCode);

  if (!country) {
    return {
      code: null,
      name: null,
      flag: null,
      slug: null,
      detected: false,
    };
  }

  return {
    code: country.code,
    name:
      getCountryName(country.code) ||
      country.name,
    flag:
      getCountryFlag(country.code) ||
      country.flag,
    slug: getCountrySlug(country.code),
    detected:
      !manualCountry &&
      Boolean(detectedCountry),
  };
}

// ============================================================
// URL BUILDER
// ============================================================

function buildQueryUrl(
  params: Record<
    string,
    string | undefined
  >,
): string {
  const urlParams =
    new URLSearchParams();

  Object.entries(params).forEach(
    ([key, value]) => {
      if (value) {
        urlParams.set(key, value);
      }
    },
  );

  const query =
    urlParams.toString();

  return query
    ? `/?${query}`
    : '/';
}

// ============================================================
// LOCATION BANNER
// ============================================================

function LocationBanner({
  countryCode,
  countryName,
  countryFlag,
  detected,
}: {
  countryCode: string | null;
  countryName: string | null;
  countryFlag: string | null;
  detected: boolean;
}) {
  if (!countryCode || !countryName) {
    return (
      <div className="mt-4 flex flex-col gap-2 rounded-xl border border-border/60 bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Globe className="h-4 w-4" />
          </div>

          <div>
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
              Global job discovery
            </span>

            <span className="text-sm font-extrabold">
              Showing worldwide opportunities
            </span>
          </div>
        </div>

        <Link
          href="/jobs"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border/60 bg-background px-3 py-1.5 text-[11px] font-bold hover:border-primary/40 hover:bg-primary/5"
        >
          <Globe className="h-3.5 w-3.5" />
          Browse all jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-col gap-2 rounded-xl border border-primary/15 bg-primary/[0.04] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-primary">
          <MapPin className="h-3.5 w-3.5" />
        </div>

        <div>
          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
            {detected
              ? 'Jobs detected for'
              : 'Jobs selected for'}
          </span>

          <span className="mt-0 flex items-center gap-1.5 text-sm font-extrabold text-foreground">
            <span className="text-base">
              {countryFlag}
            </span>

            {countryName}

            <span className="ml-1 text-[10px] font-bold text-muted-foreground">
              + worldwide
            </span>
          </span>
        </div>
      </div>

      <Link
        href={`/jobs/${countryCode.toLowerCase()}`}
        className="inline-flex items-center justify-center gap-1.5 self-start rounded-lg border border-primary/20 bg-background/80 px-3 py-1.5 text-[11px] font-bold text-primary transition-all hover:border-primary/40 hover:bg-primary/10 sm:self-auto"
      >
        <MapPin className="h-3.5 w-3.5" />
        View {countryName} jobs
      </Link>
    </div>
  );
}

// ============================================================
// SKELETON
// ============================================================

function JobFeedSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <div className="space-y-2">
          <div className="h-7 w-36 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-52 animate-pulse rounded-md bg-muted/70" />
        </div>

        <div className="h-10 w-32 animate-pulse rounded-xl bg-muted" />
      </div>

      {Array.from({
        length: 6,
      }).map((_, index) => (
        <div
          key={index}
          className="h-44 animate-pulse rounded-2xl border border-border/50 bg-card"
        />
      ))}
    </div>
  );
}

// ============================================================
// TALENT POOL
// ============================================================

function TalentPoolTeaser({
  count,
}: {
  count: number;
}) {
  return (
    <section className="border-y border-border/50 bg-muted/[0.12]">
      <div className="mx-auto max-w-5xl px-4 py-3">
        <div className="flex flex-col gap-2 rounded-xl border border-primary/15 bg-primary/[0.035] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-primary">
              <UserPlus className="h-4 w-4" />
            </div>

            <div>
              <h3 className="text-sm font-extrabold">
                Join the AI Talent Pool
              </h3>

              <p className="text-[11px] font-medium text-muted-foreground">
                <span className="font-extrabold text-primary">
                  {count.toLocaleString()}+
                </span>{' '}
                AI specialists already discovered
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/talent-pool">
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-lg px-3 text-[11px] font-bold"
              >
                Browse Talent
              </Button>
            </Link>

            <Link href="/dashboard/talent-pool">
              <Button
                size="sm"
                className="h-8 rounded-lg px-3.5 text-[11px] font-bold shadow-sm shadow-primary/20"
              >
                <UserPlus className="mr-1.5 h-3.5 w-3.5" />
                Join Pool
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// JOB FEED
// ============================================================

async function JobFeed({
  searchParams,
  countryCode,
  newJobsToday,
}: {
  searchParams?: PageProps['searchParams'];
  countryCode: string | null;
  newJobsToday: number;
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

  const manualCountry =
    params.country?.trim().toUpperCase() ||
    '';

  const effectiveCountry =
    manualCountry ||
    countryCode;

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

  // ==========================================================
  // BASE QUERY
  // ==========================================================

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
        is_worldwide,
        countries,
        companies (
          id,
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
    .eq('status', 'published')
    .is('deleted_at', null);

  // ==========================================================
  // COUNTRY ELIGIBILITY
  //
  // Country job:
  // countries contains country code
  //
  // OR:
  //
  // Worldwide job:
  // is_worldwide = true
  // ==========================================================

  if (effectiveCountry) {
    jobsQuery = jobsQuery.or(
      `countries.cs.{${effectiveCountry}},is_worldwide.eq.true`,
    );
  } else {
    // No country detected:
    // only worldwide jobs are guaranteed
    // to be globally eligible.
    jobsQuery = jobsQuery.eq(
      'is_worldwide',
      true,
    );
  }

  // ==========================================================
  // CATEGORY
  // ==========================================================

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

    if (matchedCategory) {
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
            (item) => item.job_id,
          )
          .filter(Boolean) || [];

      if (jobIds.length > 0) {
        jobsQuery =
          jobsQuery.in(
            'id',
            jobIds,
          );
      } else {
        jobsQuery =
          jobsQuery.eq(
            'id',
            EMPTY_UUID,
          );
      }
    } else {
      jobsQuery =
        jobsQuery.eq(
          'id',
          EMPTY_UUID,
        );
    }
  }

  // ==========================================================
  // TYPE
  // ==========================================================

  if (currentType) {
    jobsQuery =
      jobsQuery.eq(
        'employment_type',
        currentType,
      );
  }

  // ==========================================================
  // REMOTE
  // ==========================================================

  if (
    currentRemote ===
    'true'
  ) {
    jobsQuery =
      jobsQuery.eq(
        'is_remote',
        true,
      );
  }

  // ==========================================================
  // SEARCH
  // ==========================================================

  if (currentQuery.trim()) {
    const safeQuery =
      currentQuery
        .trim()
        .replace(/[%_]/g, '')
        .replace(/,/g, ' ')
        .slice(0, 100);

    if (safeQuery) {
      jobsQuery =
        jobsQuery.or(
          `title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`,
        );
    }
  }

  // ==========================================================
  // SORT
  // ==========================================================

  if (
    currentSort ===
    'latest'
  ) {
    jobsQuery =
      jobsQuery.order(
        'posted_at',
        {
          ascending: false,
        },
      );
  } else if (
    currentSort ===
    'salary'
  ) {
    jobsQuery =
      jobsQuery.order(
        'salary_max',
        {
          ascending: false,
          nullsFirst: false,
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

  // ==========================================================
  // PAGINATION
  // ==========================================================

  const from =
    (currentPage - 1) *
    ITEMS_PER_PAGE;

  const to =
    from +
    ITEMS_PER_PAGE -
    1;

  jobsQuery =
    jobsQuery.range(
      from,
      to,
    );

  // ==========================================================
  // EXECUTE
  // ==========================================================

  const {
    data: jobsList,
    count: totalFilteredJobs,
    error,
  } = await jobsQuery;

  if (error) {
    console.error(
      'Country-aware homepage jobs query error:',
      error,
    );
  }

  const jobs =
    (jobsList ||
      []) as unknown as JobRow[];

  const totalJobs =
    totalFilteredJobs || 0;

  const totalPages =
    Math.ceil(
      totalJobs /
        ITEMS_PER_PAGE,
    );

  // ==========================================================
  // URL BUILDER
  // ==========================================================

  const buildUrl = (
    overrideParams: Record<
      string,
      string | undefined
    >,
  ) => {
    const urlParams =
      new URLSearchParams();

    if (currentCategory) {
      urlParams.set(
        'category',
        currentCategory,
      );
    }

    if (currentType) {
      urlParams.set(
        'type',
        currentType,
      );
    }

    if (currentQuery) {
      urlParams.set(
        'q',
        currentQuery,
      );
    }

    if (
      currentSort &&
      currentSort !==
        'featured'
    ) {
      urlParams.set(
        'sort',
        currentSort,
      );
    }

    if (currentRemote) {
      urlParams.set(
        'remote',
        currentRemote,
      );
    }

    if (manualCountry) {
      urlParams.set(
        'country',
        manualCountry,
      );
    }

    Object.entries(
      overrideParams,
    ).forEach(
      ([key, value]) => {
        if (value) {
          urlParams.set(
            key,
            value,
          );
        } else {
          urlParams.delete(
            key,
          );
        }
      },
    );

    const query =
      urlParams.toString();

    return query
      ? `/?${query}`
      : '/';
  };

  // ==========================================================
  // TRANSFORM
  // ==========================================================

  const transformedJobs =
    jobs.map((job) => {
      const company =
        getCompany(
          job.companies,
        );

      const salaryCurrency =
        job.salary_currency ||
        '$';

      const salary =
        formatSalary(
          salaryCurrency,
          job.salary_min,
          job.salary_max,
          job.salary_type,
        );

      return {
        id: job.id,

        title:
          job.title ||
          'Untitled Position',

        slug: job.slug,

        company:
          company?.name ||
          'Partner Company',

        companyLogo:
          company?.logo_url ||
          undefined,

        companyVerified:
          company?.is_verified ||
          false,

        location:
          job.location ||
          'Remote',

        salary,

        salaryMin:
          job.salary_min ??
          undefined,

        salaryMax:
          job.salary_max ??
          undefined,

        salaryCurrency,

        salaryType:
          job.salary_type as
            | 'hourly'
            | 'yearly'
            | 'monthly'
            | 'per-project'
            | 'per-task'
            | undefined,

        postedAt:
          job.posted_at,

        postedTime:
          formatPostedDate(
            job.posted_at,
          ) || 'Recently',

        type:
          job.employment_type as
            | 'contract'
            | 'full-time'
            | 'one-time-gig'
            | 'part-time'
            | 'freelance',

        category: [
          'AI Training',
        ],

        isFeatured:
          job.is_featured,

        isRemote:
          job.is_remote,

        isUrgent:
          job.is_urgent,

        isWorldwide:
          job.is_worldwide,

        countries:
          job.countries || [],

        experienceLevel:
          undefined,
      };
    });

  // ==========================================================
  // EMPTY STATE
  // ==========================================================

  const countryName =
    effectiveCountry
      ? getCountryName(
          effectiveCountry,
        )
      : null;

  const countryFlag =
    effectiveCountry
      ? getCountryFlag(
          effectiveCountry,
        )
      : null;

  return (
    <div>
      {/* ======================================================
          FEED HEADER
      ====================================================== */}

      <div className="mb-5 flex flex-col gap-3 border-b border-border/50 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href={
              effectiveCountry
                ? `/jobs/${effectiveCountry.toLowerCase()}`
                : '/jobs'
            }
            className="group flex items-center gap-2.5"
          >
            <h2 className="text-xl font-black tracking-tight sm:text-2xl group-hover:text-primary">
              {countryName
                ? `${countryFlag} Jobs for ${countryName}`
                : 'Active Jobs'}
            </h2>

            <Badge className="rounded-lg border-primary/15 bg-primary/10 px-2.5 py-0.5 text-xs font-extrabold text-primary">
              {totalJobs.toLocaleString()}
            </Badge>
          </Link>

          <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
            {countryName
              ? `Eligible in ${countryName}, plus worldwide opportunities`
              : 'Worldwide opportunities available globally'}

            {newJobsToday >
              0 && (
              <span className="ml-2 font-extrabold text-emerald-500">
                • {newJobsToday}{' '}
                new today
              </span>
            )}
          </p>
        </div>

        {/* SORT */}
        <div className="flex items-center gap-1 rounded-xl border border-border/60 bg-card p-1">
          {[
            [
              'featured',
              'Featured',
            ],
            [
              'latest',
              'Latest',
            ],
            [
              'salary',
              'Top Pay',
            ],
          ].map(
            ([
              value,
              label,
            ]) => (
              <Link
                key={value}
                href={buildUrl(
                  {
                    sort: value,
                    page: '1',
                  },
                )}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all',
                  currentSort ===
                    value
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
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

      {transformedJobs.length >
      0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {transformedJobs.map(
            (job) => (
              <JobCard
                key={job.id}
                job={job}
                viewMode="list"
                className="h-full shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
                showSave
                showEligibility
              />
            ),
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-border/60 bg-card p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-2xl">
            {countryFlag ||
              '🌍'}
          </div>

          <h3 className="text-lg font-black">
            No matching jobs
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {countryName
              ? `We couldn't find any published AI jobs currently eligible for ${countryName}. Try another filter or browse worldwide opportunities.`
              : 'We could not find any worldwide opportunities matching your current filters.'}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/jobs/worldwide">
              <Button
                variant="outline"
                className="rounded-xl font-bold"
              >
                <Globe className="mr-2 h-4 w-4" />
                Browse Worldwide
              </Button>
            </Link>

            <Link href="/">
              <Button className="rounded-xl font-bold">
                Reset Filters
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* ======================================================
          PAGINATION
      ====================================================== */}

      {totalPages > 1 && (
        <div className="mt-6 flex flex-col gap-4 border-t border-border/50 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">
            Showing{' '}
            <span className="font-extrabold text-foreground">
              {Math.min(
                (currentPage - 1) *
                  ITEMS_PER_PAGE +
                  1,
                totalJobs,
              )}
              –
              {Math.min(
                currentPage *
                  ITEMS_PER_PAGE,
                totalJobs,
              )}
            </span>{' '}
            of{' '}
            <span className="font-extrabold text-foreground">
              {totalJobs.toLocaleString()}
            </span>
          </p>

          <div className="flex items-center gap-2">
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
              className={cn(
                'rounded-lg border px-3.5 py-2 text-xs font-bold',
                currentPage <= 1
                  ? 'pointer-events-none opacity-40'
                  : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5',
              )}
            >
              Previous
            </Link>

            {Array.from({
              length: Math.min(
                5,
                totalPages,
              ),
            }).map(
              (_, index) => {
                let pageNumber =
                  index + 1;

                if (
                  totalPages >
                  5
                ) {
                  if (
                    currentPage <=
                    3
                  ) {
                    pageNumber =
                      index + 1;
                  } else if (
                    currentPage >=
                    totalPages -
                      2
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
                }

                return (
                  <Link
                    key={
                      pageNumber
                    }
                    href={buildUrl(
                      {
                        page: String(
                          pageNumber,
                        ),
                      },
                    )}
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-black',
                      currentPage ===
                        pageNumber
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5',
                    )}
                  >
                    {
                      pageNumber
                    }
                  </Link>
                );
              },
            )}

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
              className={cn(
                'rounded-lg border px-3.5 py-2 text-xs font-bold',
                currentPage >=
                  totalPages
                  ? 'pointer-events-none opacity-40'
                  : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5',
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

// ============================================================
// HOMEPAGE
// ============================================================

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

  // ==========================================================
  // COUNTRY
  // ==========================================================

  const country =
    await resolveCountry(
      params.country,
    );

  // ==========================================================
  // GLOBAL STATS
  //
  // These are platform-level statistics.
  // The actual job feed below is country-aware.
  // ==========================================================

  const [
    totalJobsResult,
    featuredJobsCountResult,
    urgentJobsCountResult,
    remoteJobsCountResult,
    oneTimeGigsCountResult,
    totalCompaniesResult,
    totalApplicationsResult,
    totalUsersResult,
    talentPoolResult,
    newJobsTodayResult,
  ] = await Promise.all([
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
      .is(
        'deleted_at',
        null,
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
      )
      .is(
        'deleted_at',
        null,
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
      )
      .is(
        'deleted_at',
        null,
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
      )
      .is(
        'deleted_at',
        null,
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
      )
      .is(
        'deleted_at',
        null,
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
        .is(
          'deleted_at',
          null,
        )
        .gte(
          'posted_at',
          today.toISOString(),
        );
    })(),
  ]);

  // ==========================================================
  // ACTIVE COMPANIES
  // ==========================================================

  const {
    data: activeCompaniesData,
  } = await supabase
    .from('jobs')
    .select(
      'company_id',
    )
    .eq(
      'is_active',
      true,
    )
    .eq(
      'status',
      'published',
    )
    .is(
      'deleted_at',
      null,
    )
    .limit(1000);

  const uniqueActiveCompanies =
    new Set(
      activeCompaniesData
        ?.map(
          (job) =>
            job.company_id,
        )
        .filter(Boolean),
    ).size;

  // ==========================================================
  // COUNTRIES
  // ==========================================================

  const {
    data: countriesData,
  } = await supabase
    .from('jobs')
    .select(
      'countries',
    )
    .eq(
      'is_active',
      true,
    )
    .eq(
      'status',
      'published',
    )
    .is(
      'deleted_at',
      null,
    )
    .limit(1000);

  const uniqueCountries =
    new Set<string>();

  countriesData?.forEach(
    (job: {
      countries:
        | string[]
        | null;
    }) => {
      if (
        Array.isArray(
          job.countries,
        )
      ) {
        job.countries.forEach(
          (code) =>
            uniqueCountries.add(
              code,
            ),
        );
      }
    },
  );

  // ==========================================================
  // STATS
  // ==========================================================

  const stats: Stats = {
    total_jobs:
      totalJobsResult.count ||
      0,

    active_companies:
      uniqueActiveCompanies,

    featured_jobs:
      featuredJobsCountResult.count ||
      0,

    urgent_jobs:
      urgentJobsCountResult.count ||
      0,

    total_companies:
      totalCompaniesResult.count ||
      0,

    total_applications:
      totalApplicationsResult.count ||
      0,

    total_users:
      totalUsersResult.count ||
      0,

    new_jobs_today:
      newJobsTodayResult.count ||
      0,

    one_time_gigs:
      oneTimeGigsCountResult.count ||
      0,

    remote_jobs:
      remoteJobsCountResult.count ||
      0,

    countries:
      uniqueCountries.size,

    talent_pool_count:
      talentPoolResult.count ||
      0,
  };

  // ==========================================================
  // CATEGORIES
  // ==========================================================

  const {
    data: allCategoriesData,
  } = await supabase
    .from('categories')
    .select(
      'id, name, slug, icon, is_featured, sort_order',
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

  const {
    data: jobCategoryData,
  } = await supabase
    .from('job_categories')
    .select(
      `
        category_id,
        jobs!inner (
          id
        )
      `,
    )
    .eq(
      'jobs.is_active',
      true,
    )
    .eq(
      'jobs.status',
      'published',
    )
    .is(
      'jobs.deleted_at',
      null,
    );

  const jobCountMap: Record<
    string,
    number
  > = {};

  jobCategoryData?.forEach(
    (item: {
      category_id: string;
    }) => {
      jobCountMap[
        item.category_id
      ] =
        (jobCountMap[
          item.category_id
        ] || 0) + 1;
    },
  );

  const displayCategories: Category[] =
    (
      allCategoriesData ||
      []
    )
      .map(
        (category) => ({
          id: category.id,
          name: category.name,
          slug: category.slug,
          icon:
            category.icon ||
            '📋',
          count:
            jobCountMap[
              category.id
            ] || 0,
          is_featured:
            category.is_featured ||
            false,
          sort_order:
            category.sort_order ||
            0,
        }),
      )
      .sort(
        (a, b) => {
          if (
            a.is_featured &&
            !b.is_featured
          ) {
            return -1;
          }

          if (
            !a.is_featured &&
            b.is_featured
          ) {
            return 1;
          }

          return (
            a.sort_order -
            b.sort_order
          );
        },
      )
      .slice(0, 10);

  // ==========================================================
  // VERIFIED COMPANIES
  // ==========================================================

  const {
    data: companiesData,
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

  const companiesWithCounts =
    await Promise.all(
      (
        companiesData || []
      ).map(
        async (
          company,
        ) => {
          const {
            count,
          } = await supabase
            .from('jobs')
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
            )
            .is(
              'deleted_at',
              null,
            );

          return {
            ...company,
            job_count:
              count || 0,
          };
        },
      ),
    );

  const companies =
    companiesWithCounts
      .sort(
        (a, b) =>
          (b.job_count || 0) -
          (a.job_count || 0),
      )
      .slice(0, 12);

  // ==========================================================
  // FEATURED JOBS
  //
  // IMPORTANT:
  // Featured section ALSO respects country eligibility.
  // ==========================================================

  let featuredQuery =
    supabase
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
      )
      .is(
        'deleted_at',
        null,
      );

  if (country.code) {
    featuredQuery =
      featuredQuery.or(
        `countries.cs.{${country.code}},is_worldwide.eq.true`,
      );
  } else {
    featuredQuery =
      featuredQuery.eq(
        'is_worldwide',
        true,
      );
  }

  const {
    data: featuredJobs,
  } =
    await featuredQuery
      .order(
        'posted_at',
        {
          ascending: false,
        },
      )
      .limit(6);

  // ==========================================================
  // URL BUILDER
  // ==========================================================

  const buildUrl = (
    overrideParams: Record<
      string,
      string | undefined
    >,
  ) => {
    return buildQueryUrl({
      category:
        params.category,
      type:
        params.type,
      q:
        params.q,
      sort:
        params.sort,
      remote:
        params.remote,
      country:
        params.country,
      ...overrideParams,
    });
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <main className="min-h-screen overflow-hidden bg-background font-sans text-foreground">
      {/* ======================================================
          BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-260px] h-[600px] w-[1000px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[150px]" />

        <div className="absolute -left-48 top-[420px] h-[420px] w-[420px] rounded-full bg-primary/[0.045] blur-[130px]" />

        <div className="absolute -right-48 top-[700px] h-[420px] w-[420px] rounded-full bg-blue-500/[0.04] blur-[130px]" />
      </div>

      {/* ======================================================
          ANNOUNCEMENT
      ====================================================== */}

      <div className="border-b border-primary/10 bg-primary/[0.035] px-4 py-2.5 text-center">
        <span className="mr-2 inline-flex rounded-md bg-primary px-2 py-0.5 text-xs font-black uppercase tracking-wider text-primary-foreground">
          Live
        </span>

        <span className="text-xs font-bold text-muted-foreground sm:text-sm">
          {stats.new_jobs_today >
          0
            ? `${stats.new_jobs_today} new AI opportunities were posted today.`
            : 'Discover verified remote AI opportunities.'}
        </span>

        <Link
          href="/jobs"
          className="ml-2 text-xs font-extrabold text-primary hover:underline sm:text-sm"
        >
          Explore jobs
        </Link>
      </div>

      {/* ======================================================
          MAIN CONTAINER
      ====================================================== */}

      <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:pt-10">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <header className="flex items-start justify-between gap-6">
          <div className="min-w-0">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-primary">
              AI TRAINING JOB BOARD
            </span>

            <h1 className="mt-2 text-3xl font-black leading-tight tracking-[-0.035em] sm:text-4xl">
              Remote AI Training &
              <br className="sm:hidden" />{' '}
              Data Annotation Jobs
            </h1>

            <p className="mt-2 text-sm font-semibold text-muted-foreground sm:text-base">
              {country.name
                ? `AI opportunities for ${country.name} + worldwide roles`
                : `${stats.total_jobs.toLocaleString()} active roles from ${stats.active_companies} platforms`}
            </p>
          </div>

          <Link
            href="/jobs"
            className="hidden shrink-0 items-center gap-2 rounded-xl border border-border/70 bg-card px-4 py-2.5 text-xs font-extrabold shadow-sm transition-all hover:border-primary/30 hover:bg-primary/5 sm:inline-flex"
          >
            View jobs
            <ArrowRight className="h-4 w-4 text-primary" />
          </Link>
        </header>

        {/* ====================================================
            LOCATION
        ==================================================== */}

        <LocationBanner
          countryCode={
            country.code
          }
          countryName={
            country.name
          }
          countryFlag={
            country.flag
          }
          detected={
            country.detected
          }
        />

        {/* ====================================================
            JOB TYPE TABS
        ==================================================== */}

        <div className="mt-4 flex overflow-x-auto border-b border-border/60 scrollbar-none">
          {[
            ['All', ''],
            ['Contract', 'contract'],
            [
              'One-Time Gigs',
              'one-time-gig',
            ],
            ['Full-Time', 'full-time'],
          ].map(
            ([label, value]) => {
              const active =
                currentType ===
                value;

              return (
                <Link
                  key={label}
                  href={buildUrl({
                    type:
                      value ||
                      undefined,
                    page: '1',
                  })}
                  className="relative mr-6 shrink-0 pb-3"
                >
                  <span
                    className={cn(
                      'text-xs font-black transition-colors sm:text-sm',
                      active
                        ? 'text-primary'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {label}

                    {value ===
                      'one-time-gig' &&
                      stats.one_time_gigs >
                        0 && (
                        <span className="ml-1.5 rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-black text-primary">
                          {stats.one_time_gigs}
                        </span>
                      )}
                  </span>

                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary" />
                  )}
                </Link>
              );
            },
          )}
        </div>

        {/* ====================================================
            SEARCH CONSOLE
        ==================================================== */}

        <section className="mt-5 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
          <div className="p-4 sm:p-5">
            <div className="flex gap-2.5">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <div className="min-w-0">
                  <JobSearch />
                </div>
              </div>

              <Link
                href={
                  country.code
                    ? `/jobs/${country.code.toLowerCase()}`
                    : '/jobs'
                }
                className="hidden shrink-0 sm:block"
              >
                <Button
                  variant="outline"
                  className="h-10 rounded-xl border-border/70 px-4 text-xs font-bold"
                >
                  <SlidersHorizontal className="mr-2 h-4 w-4 text-primary" />
                  Filters
                </Button>
              </Link>
            </div>

            {/* =================================================
                CATEGORIES
            ================================================= */}

            <div className="mt-4 flex items-center gap-2 overflow-x-auto scrollbar-none">
              <span className="mr-1 flex shrink-0 items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
                <Layers className="h-3.5 w-3.5 text-primary" />
                Popular
              </span>

              {displayCategories.map(
                (
                  category,
                ) => {
                  const selected =
                    currentCategory ===
                    category.slug;

                  return (
                    <Link
                      key={
                        category.id
                      }
                      href={buildUrl(
                        {
                          category:
                            selected
                              ? undefined
                              : category.slug,
                          page: '1',
                        },
                      )}
                      className={cn(
                        'inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-all',
                        selected
                          ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                          : 'border-border/60 bg-background hover:border-primary/30 hover:bg-primary/5',
                      )}
                    >
                      <span>
                        {
                          category.icon
                        }
                      </span>

                      <span>
                        {
                          category.name
                        }
                      </span>

                      <span
                        className={cn(
                          'rounded-md px-1.5 py-0.5 text-[10px]',
                          selected
                            ? 'bg-primary-foreground/15'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {
                          category.count
                        }
                      </span>
                    </Link>
                  );
                },
              )}
            </div>

            {/* =================================================
                PLATFORMS
            ================================================= */}

            <div className="mt-4 border-t border-border/50 pt-3.5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-muted-foreground">
                  <Cpu className="h-3.5 w-3.5 text-primary" />
                  Top Platforms
                </span>

                <Link
                  href="/companies"
                  className="flex items-center gap-1 text-xs font-extrabold text-primary hover:underline"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="flex gap-2 overflow-x-auto scrollbar-none">
                {companies.map(
                  (
                    company,
                  ) => (
                    <Link
                      key={
                        company.id
                      }
                      href={`/companies/${company.slug}`}
                      className="group flex shrink-0 items-center gap-2 rounded-lg border border-border/60 bg-background px-3 py-1.5 transition-all hover:border-primary/30 hover:bg-primary/5"
                    >
                      <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-md border border-primary/10 bg-primary/5 text-xs font-black text-primary">
                        {company.logo_url ? (
                          <img
                            src={
                              company.logo_url
                            }
                            alt={
                              company.name
                            }
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          company.name
                            ?.charAt(
                              0,
                            )
                            ?.toUpperCase()
                        )}
                      </span>

                      <span className="text-xs font-extrabold group-hover:text-primary">
                        {
                          company.name
                        }
                      </span>

                      {company.is_verified && (
                        <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />
                      )}

                      <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-black text-muted-foreground">
                        {
                          company.job_count
                        }
                      </span>
                    </Link>
                  ),
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ======================================================
          TALENT POOL
      ====================================================== */}

      <TalentPoolTeaser
        count={
          stats.talent_pool_count
        }
      />

      {/* ======================================================
          FEATURED JOBS
      ====================================================== */}

      {featuredJobs &&
        featuredJobs.length >
          0 && (
          <section className="border-b border-border/50 bg-muted/[0.14]">
            <div className="mx-auto max-w-5xl px-4 py-8">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-primary">
                    <Star className="h-4 w-4 fill-current" />
                  </div>

                  <div>
                    <h2 className="text-base font-black tracking-tight sm:text-lg">
                      Featured Roles
                    </h2>

                    <p className="text-xs font-semibold text-muted-foreground">
                      {country.name
                        ? `Featured for ${country.name} + worldwide`
                        : 'Worldwide featured opportunities'}
                    </p>
                  </div>
                </div>

                <Link
                  href={
                    country.code
                      ? `/jobs/${country.code.toLowerCase()}?sort=featured`
                      : '/jobs?sort=featured'
                  }
                  className="flex items-center gap-1 text-xs font-extrabold text-primary hover:underline"
                >
                  View all
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {featuredJobs
                  .slice(0, 3)
                  .map(
                    (
                      job: any,
                    ) => {
                      const company =
                        getCompany(
                          job.companies,
                        );

                      return (
                        <Link
                          key={
                            job.id
                          }
                          href={`/jobs/${job.slug}`}
                          className="group"
                        >
                          <article className="relative h-full overflow-hidden rounded-2xl border border-border/60 bg-card p-4 transition-all hover:border-primary/35 hover:shadow-lg hover:shadow-primary/5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40 text-sm font-black text-primary">
                                  {company?.logo_url ? (
                                    <img
                                      src={
                                        company.logo_url
                                      }
                                      alt={
                                        company.name
                                      }
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    company?.name
                                      ?.charAt(
                                        0,
                                      )
                                      ?.toUpperCase() ||
                                    'C'
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <h3 className="line-clamp-2 text-sm font-black leading-tight group-hover:text-primary">
                                    {
                                      job.title
                                    }
                                  </h3>

                                  <p className="mt-0.5 truncate text-xs font-bold text-muted-foreground">
                                    {company?.name ||
                                      'Partner Company'}
                                  </p>
                                </div>
                              </div>

                              <Badge className="shrink-0 rounded-md border-primary/15 bg-primary/10 px-2 py-0.5 text-[10px] font-black text-primary">
                                Featured
                              </Badge>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3">
                              <span className="text-xs font-bold text-muted-foreground">
                                {job.is_remote
                                  ? '🌍 Remote'
                                  : `📍 ${
                                      job.location ||
                                      'On-site'
                                    }`}
                              </span>

                              <span className="text-xs font-black text-primary">
                                {formatSalary(
                                  job.salary_currency,
                                  job.salary_min,
                                  job.salary_max,
                                  job.salary_type,
                                )}
                              </span>
                            </div>
                          </article>
                        </Link>
                      );
                    },
                  )}
              </div>
            </div>
          </section>
        )}

      {/* ======================================================
          MAIN JOB FEED
      ====================================================== */}

      <section className="py-8">
        <div className="mx-auto max-w-5xl px-4">
          <Suspense
            fallback={
              <JobFeedSkeleton />
            }
          >
            <JobFeed
              searchParams={
                searchParams
              }
              countryCode={
                country.code
              }
              newJobsToday={
                stats.new_jobs_today
              }
            />
          </Suspense>
        </div>
      </section>

      {/* ======================================================
          STATS
      ====================================================== */}

      <section className="border-t border-border/50 bg-muted/[0.12]">
        <div className="mx-auto max-w-5xl px-4 py-10">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              {
                value:
                  stats.total_jobs,
                label:
                  'Active Jobs',
                icon: Briefcase,
              },
              {
                value:
                  stats.active_companies,
                label:
                  'Platforms',
                icon: Building2,
              },
              {
                value:
                  stats.remote_jobs,
                label:
                  'Remote Roles',
                icon: Globe,
              },
              {
                value:
                  stats.one_time_gigs,
                label:
                  'One-Time Gigs',
                icon: Zap,
              },
            ].map(
              ({
                value,
                label,
                icon: Icon,
              }) => (
                <div
                  key={
                    label
                  }
                  className="rounded-2xl border border-border/60 bg-card p-5 text-center"
                >
                  <div className="mx-auto mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="text-2xl font-black tracking-tight sm:text-3xl">
                    {value.toLocaleString()}
                  </div>

                  <div className="mt-1 text-xs font-black uppercase tracking-wider text-muted-foreground">
                    {
                      label
                    }
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* ======================================================
          WHY AI SEEKER
      ====================================================== */}

      <section className="border-t border-border/50">
        <div className="mx-auto max-w-5xl px-4 py-10">
          <div className="mb-6 text-center">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-primary">
              WHY USE AI SEEKER
            </span>

            <h2 className="mt-1.5 text-2xl font-black tracking-tight sm:text-3xl">
              Built for the modern AI workforce
            </h2>

            <p className="mx-auto mt-2 max-w-xl text-xs font-medium leading-relaxed text-muted-foreground sm:text-sm">
              One focused place to discover verified AI training, data annotation, evaluation, and expert opportunities.
            </p>
          </div>

          <div className="grid gap-3.5 md:grid-cols-3">
            {[
              {
                icon: Globe,
                title:
                  'Location-aware discovery',
                text: country.name
                  ? `Find opportunities eligible in ${country.name}, plus worldwide roles that accept applicants everywhere.`
                  : 'Find worldwide opportunities that accept applicants regardless of country.',
              },
              {
                icon: Shield,
                title:
                  'Verified employers',
                text: 'Discover listings from vetted companies and established AI platforms.',
              },
              {
                icon: Zap,
                title:
                  'Fresh opportunities',
                text: 'Our job feed continuously surfaces new roles from multiple AI networks.',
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
                  className="rounded-2xl border border-border/60 bg-card p-6"
                >
                  <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>

                  <h3 className="text-base font-black">
                    {
                      title
                    }
                  </h3>

                  <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground sm:text-sm">
                    {
                      text
                    }
                  </p>
                </div>
              ),
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 border-t border-border/50 pt-6 text-xs font-bold text-muted-foreground sm:text-sm">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Verified Companies
            </span>

            <span className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Secure Applications
            </span>

            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Fresh Job Sync
            </span>

            <span className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              {stats.total_users.toLocaleString()}
              + Community
            </span>
          </div>
        </div>
      </section>

      {/* ======================================================
          NEWSLETTER
      ====================================================== */}

      <section className="border-t border-border/50">
        <div className="mx-auto max-w-5xl px-4 py-10">
          <div className="overflow-hidden rounded-2xl border border-primary/15 bg-primary/[0.04] p-6 sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-primary">
                  <Mail className="h-3.5 w-3.5" />
                  AI Intelligence Dispatch
                </div>

                <h2 className="text-xl font-black tracking-tight sm:text-2xl">
                  Get high-paying AI jobs in your inbox
                </h2>

                <p className="mt-1.5 text-xs font-medium leading-relaxed text-muted-foreground sm:text-sm">
                  New opportunities, salary insights, and useful AI job resources delivered directly to you.
                </p>
              </div>

              <div className="flex w-full max-w-md gap-2.5">
                <input
                  type="email"
                  placeholder="name@domain.com"
                  aria-label="Email address"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-border/70 bg-background px-4 text-xs font-semibold outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10 sm:text-sm"
                />

                <Button className="h-11 shrink-0 rounded-xl px-5 text-xs font-black shadow-md shadow-primary/20 sm:text-sm">
                  <Rocket className="mr-2 h-4 w-4" />
                  Subscribe
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}