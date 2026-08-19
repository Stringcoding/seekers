import { createClient } from '@/lib/supabase/server';
import { JobCard } from '@/components/jobs/job-card';
import { JobFilters } from '@/components/jobs/job-filters';
import { Pagination } from '@/components/shared/pagination';
import { CountrySelector } from '@/components/country/country-selector';
import { ErrorBoundary } from '@/components/shared/error-boundary';

import { getCountryPreference } from '@/lib/actions/country/get-country-preference';
import {
  getCountryName,
  getCountryFlag,
  getCountrySlug,
} from '@/lib/utils/country';

import {
  Globe,
  MapPin,
  Briefcase,
  Building2,
  Zap,
  TrendingUp,
  Users,
  Award,
  Filter,
  SlidersHorizontal,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

import Link from 'next/link';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Metadata } from 'next';
import { headers } from 'next/headers';

// ============================================================
// TYPES
// ============================================================

interface WorldwideJobsPageProps {
  searchParams: Promise<{
    page?: string;
    category?: string;
    sort?: string;
    remote?: string;
    type?: string;
    q?: string;
  }>;
}

type SalaryType =
  | 'hourly'
  | 'yearly'
  | 'monthly'
  | 'per-project'
  | 'per-task';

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
  countries: string[];
  companies: {
    name: string;
    slug: string;
    logo_url: string | null;
    is_verified: boolean;
  } | null;
}

// ============================================================
// CONSTANTS
// ============================================================

const ITEMS_PER_PAGE = 12;

const SALARY_TYPE_SUFFIX: Record<SalaryType, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const VALID_SALARY_TYPES: SalaryType[] = [
  'hourly',
  'yearly',
  'monthly',
  'per-project',
  'per-task',
];

const VALID_EMPLOYMENT_TYPES = [
  'contract',
  'full-time',
  'one-time-gig',
  'part-time',
  'freelance',
] as const;

// ============================================================
// HELPERS
// ============================================================

function normalizeSalaryType(
  value: string | null | undefined,
): SalaryType | undefined {
  if (!value) return undefined;

  return VALID_SALARY_TYPES.includes(value as SalaryType)
    ? (value as SalaryType)
    : undefined;
}

function getSalarySuffix(
  salaryType?: string | null,
): string {
  const normalized = normalizeSalaryType(salaryType);

  if (!normalized) return '';

  return SALARY_TYPE_SUFFIX[normalized];
}

function formatPostedDate(
  date?: string | null,
): string {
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

function formatSalary(
  currency: string | null,
  min: number | null,
  max: number | null,
  type: string | null,
): string {
  const symbol = currency || '$';
  const suffix = getSalarySuffix(type);

  if (min != null && max != null) {
    return `${symbol}${min.toLocaleString()} - ${symbol}${max.toLocaleString()}${suffix ? ` ${suffix}` : ''}`;
  }

  if (min != null) {
    return `${symbol}${min.toLocaleString()}+${suffix ? ` ${suffix}` : ''}`;
  }

  if (max != null) {
    return `Up to ${symbol}${max.toLocaleString()}${suffix ? ` ${suffix}` : ''}`;
  }

  return 'Competitive';
}

function isValidEmploymentType(
  value: string,
): value is (typeof VALID_EMPLOYMENT_TYPES)[number] {
  return VALID_EMPLOYMENT_TYPES.includes(
    value as (typeof VALID_EMPLOYMENT_TYPES)[number],
  );
}

// ============================================================
// METADATA
// ============================================================

export const metadata: Metadata = {
  title: '🌍 Worldwide AI Jobs | AI Seeker',
  description:
    'Discover remote AI training, data annotation, and machine learning jobs available worldwide. Global AI opportunities from top platforms with no country restrictions.',
  keywords: [
    'worldwide AI jobs',
    'global remote jobs',
    'AI training worldwide',
    'data annotation global',
    'machine learning jobs',
    'remote AI careers',
    'international AI jobs',
    'work from anywhere',
  ],
  openGraph: {
    title: '🌍 Worldwide AI Jobs | AI Seeker',
    description:
      'Discover remote AI training, data annotation, and machine learning jobs available worldwide.',
    url: 'https://aiseeker.com/jobs/worldwide',
    type: 'website',
    images: [
      {
        url: '/Seekers.jpg',
        width: 1200,
        height: 630,
        alt: 'Worldwide AI Jobs',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '🌍 Worldwide AI Jobs | AI Seeker',
    description:
      'Discover remote AI training, data annotation, and machine learning jobs available worldwide.',
    images: ['/Seekers.jpg'],
  },
  alternates: {
    canonical: 'https://aiseeker.com/jobs/worldwide',
  },
};

// ============================================================
// REVALIDATION
// ============================================================

export const revalidate = 120;

// ============================================================
// LOADING SKELETON
// ============================================================

function JobsSkeleton() {
  return (
    <div className="space-y-3.5 lg:space-y-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm"
        >
          <div className="flex gap-4">
            <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />

            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />

              <div className="flex gap-2 pt-2">
                <Skeleton className="h-6 w-16 rounded-lg" />
                <Skeleton className="h-6 w-20 rounded-lg" />
                <Skeleton className="h-6 w-16 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// STATS BADGE
// ============================================================

function StatBadge({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Briefcase;
  label: string;
  value: number | string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-background px-3 py-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="h-4 w-4 text-primary" />
      </div>

      <div className="min-w-0">
        <div className="text-sm font-black leading-none">
          {typeof value === 'number'
            ? value.toLocaleString()
            : value}
        </div>

        <div className="mt-1 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN CONTENT
// ============================================================

async function WorldwideJobsContent({
  searchParams,
}: WorldwideJobsPageProps) {
  const params = await searchParams;

  const {
    page = '1',
    category,
    sort = 'featured',
  } = params;

  const currentPage = Math.max(
    1,
    Number.parseInt(page, 10) || 1,
  );

  const from = (currentPage - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  const supabase = await createClient();

  // ============================================================
  // USER / BOT DETECTION
  // ============================================================

  const headersList = await headers();

  const userAgent =
    headersList.get('user-agent') || '';

  const isBot =
    /bot|crawl|spider|facebook|twitter|googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot/i.test(
      userAgent,
    );

  let userCountry = 'US';
  let userCountryName = 'United States';
  let userCountryFlag = '🇺🇸';

  if (!isBot) {
    try {
      const preference =
        await getCountryPreference();

      if (
        preference &&
        !preference.isWorldwide
      ) {
        userCountry =
          preference.countryCode;

        userCountryName =
          getCountryName(
            preference.countryCode,
          ) || 'United States';

        userCountryFlag =
          getCountryFlag(
            preference.countryCode,
          ) || '🇺🇸';
      }
    } catch (error) {
      console.error(
        'Error getting country preference:',
        error,
      );
    }
  }

  // Keep these values available for future
  // personalization / awareness logic.
  void userCountry;
  void userCountryName;
  void userCountryFlag;

  // ============================================================
  // WORLDWIDE JOB QUERY
  // ============================================================

  let query = supabase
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
      { count: 'exact' },
    )
    .eq('is_active', true)
    .eq('status', 'published')
    .eq('is_worldwide', true);

  // ============================================================
  // CATEGORY FILTER
  // ============================================================

  if (category) {
    const { data: categoryData } =
      await supabase
        .from('categories')
        .select('id')
        .eq('slug', category)
        .single();

    if (categoryData) {
      const { data: jobCategories } =
        await supabase
          .from('job_categories')
          .select('job_id')
          .eq(
            'category_id',
            categoryData.id,
          );

      const jobIds =
        jobCategories?.map(
          (item) => item.job_id,
        ) || [];

      if (jobIds.length > 0) {
        query = query.in(
          'id',
          jobIds,
        );
      } else {
        query = query.eq(
          'id',
          '00000000-0000-0000-0000-000000000000',
        );
      }
    }
  }

  // ============================================================
  // SORTING
  // ============================================================

  if (sort === 'latest') {
    query = query.order(
      'posted_at',
      {
        ascending: false,
      },
    );
  } else if (sort === 'salary') {
    query = query.order(
      'salary_max',
      {
        ascending: false,
        nullsFirst: false,
      },
    );
  } else {
    query = query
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

  // ============================================================
  // PAGINATION
  // ============================================================

  query = query.range(from, to);

  // ============================================================
  // EXECUTE QUERY
  // ============================================================

  const {
    data: jobs,
    count,
    error,
  } = await query;

  if (error) {
    console.error(
      'Worldwide jobs query error:',
      error,
    );

    throw new Error(
      'Failed to load worldwide jobs',
    );
  }

  const totalJobs = count || 0;

  const totalPages = Math.ceil(
    totalJobs / ITEMS_PER_PAGE,
  );

  // ============================================================
  // GLOBAL JOB STATS
  // ============================================================

  const {
    count: totalWorldwideJobs,
  } = await supabase
    .from('jobs')
    .select('*', {
      count: 'exact',
      head: true,
    })
    .eq('is_active', true)
    .eq('status', 'published')
    .eq('is_worldwide', true);

  const {
    data: companyJobs,
  } = await supabase
    .from('jobs')
    .select('company_id')
    .eq('is_active', true)
    .eq('status', 'published')
    .eq('is_worldwide', true);

  const uniqueCompanies =
    new Set(
      companyJobs
        ?.map(
          (job) => job.company_id,
        )
        .filter(Boolean) || [],
    );

  // ============================================================
  // TRANSFORM JOBS
  // ============================================================

  const transformedJobs = (
  (jobs || []) as unknown as JobRow[]
).map((job) => {
  const salaryType =
    normalizeSalaryType(
      job.salary_type,
    );


    const employmentType =
      isValidEmploymentType(
        job.employment_type,
      )
        ? job.employment_type
        : 'contract';

const company = Array.isArray(job.companies)
  ? job.companies[0]
  : job.companies;

    return {
      id: job.id,
      title: job.title,
      slug: job.slug,

      company:
        job.companies?.name ||
        'Partner Company',

      companyLogo:
        job.companies?.logo_url ||
        undefined,

      companyVerified:
        job.companies?.is_verified ||
        false,

      location:
        job.location ||
        'Remote',

      salary: formatSalary(
        job.salary_currency,
        job.salary_min,
        job.salary_max,
        job.salary_type,
      ),

      salaryMin:
        job.salary_min ??
        undefined,

      salaryMax:
        job.salary_max ??
        undefined,

      salaryCurrency:
        job.salary_currency ||
        '$',

      // ⭐ IMPORTANT FIX
      // Never pass null to JobCard.
      salaryType,

      postedAt:
        job.posted_at,

      postedTime:
        formatPostedDate(
          job.posted_at,
        ),

      type: employmentType,

      category: [
        'AI Training',
      ],

      isFeatured:
        job.is_featured || false,

      isRemote:
        job.is_remote || false,

      isUrgent:
        job.is_urgent || false,

      isWorldwide: true,

      countries:
        job.countries || [],

      experienceLevel:
        undefined,
    };
  });

  // ============================================================
  // URL BUILDER
  // ============================================================

  const buildUrl = (
    overrides: Record<
      string,
      string | undefined
    > = {},
  ) => {
    const urlParams =
      new URLSearchParams();

    if (category) {
      urlParams.set(
        'category',
        category,
      );
    }

    if (
      sort &&
      sort !== 'featured'
    ) {
      urlParams.set(
        'sort',
        sort,
      );
    }

    Object.entries(
      overrides,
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

    const queryString =
      urlParams.toString();

    return queryString
      ? `?${queryString}`
      : '';
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-background">

      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="border-b border-border/50 bg-muted/[0.05]">
        <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">

          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">

            <div className="flex items-start gap-4">

              {/* Icon */}
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-3xl lg:h-16 lg:w-16">
                🌍
              </div>

              {/* Heading */}
              <div className="min-w-0">

                <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                  Worldwide AI Jobs
                </h1>

                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">

                  <span className="font-bold text-foreground">
                    {(
                      totalWorldwideJobs ||
                      0
                    ).toLocaleString()}{' '}
                    global opportunities
                  </span>

                  <span className="text-border">
                    •
                  </span>

                  <span>
                    🌍 Open to applicants worldwide
                  </span>

                  <span className="text-border">
                    •
                  </span>

                  <Badge className="border-primary/20 bg-primary/10 text-[10px] font-bold text-primary">
                    <Globe className="mr-1 h-3 w-3" />
                    No country restrictions
                  </Badge>

                </div>
              </div>
            </div>

            {/* Country selector */}
            <div className="hidden lg:flex lg:items-center lg:gap-3">
              <span className="text-xs font-medium text-muted-foreground">
                Browse by:
              </span>

              <CountrySelector variant="default" />
            </div>

          </div>

          {/* Mobile country selector */}
          <div className="mt-4 flex items-center gap-2 lg:hidden">
            <span className="text-xs font-medium text-muted-foreground">
              Browse by:
            </span>

            <CountrySelector variant="compact" />
          </div>

        </div>
      </section>

      {/* ======================================================
          QUICK STATS
      ====================================================== */}

      <div className="border-b border-border/50 bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-4 lg:px-8">

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">

            <StatBadge
              icon={Briefcase}
              label="Total Jobs"
              value={
                totalWorldwideJobs ||
                0
              }
            />

            <StatBadge
              icon={Building2}
              label="Companies"
              value={
                uniqueCompanies.size
              }
            />

            <StatBadge
              icon={Globe}
              label="Worldwide"
              value={
                totalWorldwideJobs ||
                0
              }
            />

            <StatBadge
              icon={Zap}
              label="Urgent"
              value={
                jobs?.filter(
                  (job) =>
                    job.is_urgent,
                ).length || 0
              }
            />

          </div>
        </div>
      </div>

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">

        <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-8 xl:gap-10">

          {/* ==================================================
              SIDEBAR
          ================================================== */}

          <aside className="hidden lg:block">

            <div className="sticky top-6 space-y-4">

              {/* Filters */}
              <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">

                <div className="mb-4 flex items-center gap-2">

                  <Filter className="h-4 w-4 text-primary" />

                  <h3 className="text-sm font-black">
                    Filters
                  </h3>

                </div>

                <JobFilters />

              </div>

              {/* Worldwide info */}
              <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">

                <div className="mb-3 flex items-center gap-2">

                  <Globe className="h-4 w-4 text-primary" />

                  <h4 className="text-sm font-black">
                    Global Opportunities
                  </h4>

                </div>

                <ul className="space-y-2 text-xs text-muted-foreground">

                  {[
                    'No country restrictions',
                    'Remote-first positions',
                    'Global timezone friendly',
                    'International teams',
                  ].map(
                    (item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2"
                      >
                        <span className="mt-0.5 text-primary">
                          •
                        </span>

                        <span>
                          {item}
                        </span>
                      </li>
                    ),
                  )}

                </ul>

              </div>

              {/* Verification */}
              <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">

                <div className="flex items-center gap-2">

                  <Award className="h-4 w-4 text-primary" />

                  <span className="text-xs font-black uppercase tracking-wider text-primary">
                    Verified
                  </span>

                </div>

                <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground">
                  All worldwide jobs are verified and open to international applicants.
                </p>

              </div>

            </div>
          </aside>

          {/* ==================================================
              JOBS AREA
          ================================================== */}

          <main className="min-w-0">

            {/* Mobile filters */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:hidden">

              <div className="flex items-center gap-2">

                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 text-xs font-bold"
                >
                  <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
                  Filters
                </Button>

                {category && (
                  <Badge
                    variant="secondary"
                    className="text-[10px] font-bold"
                  >
                    Filters active
                  </Badge>
                )}

              </div>

              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">

                <span className="font-bold text-foreground">
                  {totalJobs}
                </span>

                jobs found

              </div>

            </div>

            {/* ==================================================
                SORT BAR
            ================================================== */}

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">

              <div className="flex items-center gap-1 rounded-xl border border-border/60 bg-card p-1">

                {[
                  ['featured', 'Featured'],
                  ['latest', 'Latest'],
                  ['salary', 'Top Pay'],
                ].map(
                  ([value, label]) => {

                    const isActive =
                      sort === value;

                    return (
                      <Link
                        key={value}
                        href={buildUrl({
                          sort: value,
                          page: '1',
                        })}
                        className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all ${
                          isActive
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                      >
                        {label}
                      </Link>
                    );
                  },
                )}

              </div>

              <div className="hidden text-sm text-muted-foreground lg:block">

                Showing{' '}

                <span className="font-bold text-foreground">
                  {Math.min(
                    totalJobs,
                    ITEMS_PER_PAGE,
                  )}
                </span>{' '}

                of{' '}

                <span className="font-bold text-foreground">
                  {totalJobs.toLocaleString()}
                </span>{' '}

                worldwide jobs

              </div>

            </div>

            {/* ==================================================
                JOB LIST
            ================================================== */}

            <Suspense
              fallback={
                <JobsSkeleton />
              }
            >

              {transformedJobs.length >
              0 ? (

                <div className="space-y-3.5 lg:space-y-4">

                  {transformedJobs.map(
                    (job) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        viewMode="list"
                        className="shadow-sm transition-all lg:rounded-2xl lg:shadow-[0_8px_30px_rgba(0,0,0,0.035)] lg:hover:-translate-y-0.5 lg:hover:shadow-lg"
                        showSave
                        showEligibility
                      />
                    ),
                  )}

                </div>

              ) : (

                /* ==================================================
                   EMPTY STATE
                   ================================================== */

                <div className="rounded-2xl border border-border/60 bg-card p-12 text-center lg:p-16">

                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-4xl">
                    🌍
                  </div>

                  <h3 className="text-lg font-black text-foreground">
                    No worldwide jobs found
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                    We couldn&apos;t find any global AI opportunities right now. Check back later or explore country-specific jobs.
                  </p>

                  <div className="mt-6 flex flex-wrap justify-center gap-3">

                    <Link href="/jobs">
                      <Button
                        variant="outline"
                        className="rounded-xl text-sm font-bold"
                      >
                        <Briefcase className="mr-2 h-4 w-4" />
                        Browse All Jobs
                      </Button>
                    </Link>

                    <Link href="/categories">
                      <Button className="rounded-xl text-sm font-bold">
                        <Filter className="mr-2 h-4 w-4" />
                        Browse Categories
                      </Button>
                    </Link>

                  </div>

                </div>

              )}

            </Suspense>

            {/* ==================================================
                PAGINATION
            ================================================== */}

            {totalPages > 1 && (
              <div className="mt-8 flex flex-col gap-4 border-t border-border/50 pt-6 sm:flex-row sm:items-center sm:justify-between">

                <p className="text-sm text-muted-foreground">

                  Showing{' '}

                  <span className="font-bold text-foreground">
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

                  <span className="font-bold text-foreground">
                    {totalJobs.toLocaleString()}
                  </span>{' '}

                  worldwide jobs

                </p>

                <div className="flex items-center gap-2">

                  {/* Previous */}
                  <Link
                    href={buildUrl({
                      page: String(
                        Math.max(
                          1,
                          currentPage - 1,
                        ),
                      ),
                    })}
                    aria-disabled={
                      currentPage <= 1
                    }
                    className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${
                      currentPage <= 1
                        ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
                        : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5'
                    }`}
                  >
                    Previous
                  </Link>

                  {/* Page numbers */}
                  {Array.from(
                    {
                      length: Math.min(
                        5,
                        totalPages,
                      ),
                    },
                    (_, index) => {

                      let pageNumber: number;

                      if (
                        totalPages <= 5
                      ) {
                        pageNumber =
                          index + 1;
                      } else if (
                        currentPage <= 3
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
                          key={pageNumber}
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
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-black transition-all ${
                            currentPage ===
                            pageNumber
                              ? 'border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                              : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5'
                          }`}
                        >
                          {pageNumber}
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
                          currentPage + 1,
                        ),
                      ),
                    })}
                    aria-disabled={
                      currentPage >=
                      totalPages
                    }
                    className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${
                      currentPage >=
                      totalPages
                        ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
                        : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5'
                    }`}
                  >
                    Next
                  </Link>

                </div>

              </div>
            )}

          </main>
        </div>
      </div>

      {/* ======================================================
          WHY AI SEEKER
      ====================================================== */}

      <section className="border-t border-border/50 bg-muted/[0.08]">

        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8 lg:py-16">

          <div className="mx-auto mb-8 max-w-2xl text-center">

            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>

            <h2 className="text-2xl font-black tracking-tight">
              Why Choose Worldwide AI Jobs?
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Explore global opportunities without worrying about country restrictions.
            </p>

          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                icon: Globe,
                title: 'No Location Limits',
                description:
                  'Apply from anywhere in the world with no country restrictions.',
              },
              {
                icon: TrendingUp,
                title: 'Global Opportunities',
                description:
                  'Access AI opportunities from companies around the world.',
              },
              {
                icon: Users,
                title: 'International Teams',
                description:
                  'Work with diverse teams across different countries and timezones.',
              },
              {
                icon: Award,
                title: 'Verified Employers',
                description:
                  'All opportunities are from vetted AI platforms and companies.',
              },
            ].map(
              (item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border/60 bg-card p-6 text-center transition-all hover:-translate-y-0.5 hover:shadow-md"
                >

                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <item.icon className="h-6 w-6" />
                  </div>

                  <h3 className="mt-3 text-sm font-black">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>

                </div>
              ),
            )}

          </div>

        </div>
      </section>

    </div>
  );
}

// ============================================================
// MAIN EXPORT
// ============================================================

export default function WorldwideJobsPage({
  searchParams,
}: WorldwideJobsPageProps) {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
    >
      <WorldwideJobsContent
        searchParams={searchParams}
      />
    </ErrorBoundary>
  );
}