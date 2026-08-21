// src/app/(public)/jobs/country/[country]/page.tsx

import { createClient } from '@/lib/supabase/server';

import {
  getCountryBySlug,
  getCountryName,
  getCountryFlag,
  getCountrySlug,
} from '@/lib/utils/country';

import { JobCard } from '@/components/jobs/job-card';
import { JobFilters } from '@/components/jobs/job-filters';
import { Pagination } from '@/components/shared/pagination';
import { CountrySelector } from '@/components/country/country-selector';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import {
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  Filter,
  Globe2,
  MapPin,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

// ============================================================
// TYPES
// ============================================================

interface CountryJobsPageProps {
  params: Promise<{
    country: string;
  }>;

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

interface CompanyInfo {
  name: string;
  slug: string;
  logo_url: string | null;
  is_verified: boolean;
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

  companies: CompanyInfo | CompanyInfo[] | null;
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

// ============================================================
// HELPERS
// ============================================================

function normalizeSalaryType(
  value: string | null | undefined,
): SalaryType | undefined {
  if (
    value === 'hourly' ||
    value === 'yearly' ||
    value === 'monthly' ||
    value === 'per-project' ||
    value === 'per-task'
  ) {
    return value;
  }

  return undefined;
}

function getSalarySuffix(
  salaryType?: string | null,
): string {
  if (!salaryType) return '';

  if (
    salaryType === 'hourly' ||
    salaryType === 'yearly' ||
    salaryType === 'monthly' ||
    salaryType === 'per-project' ||
    salaryType === 'per-task'
  ) {
    return SALARY_TYPE_SUFFIX[salaryType];
  }

  return '';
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

function getCompany(
  companies: CompanyInfo | CompanyInfo[] | null | undefined,
): CompanyInfo | null {
  if (!companies) return null;

  if (Array.isArray(companies)) {
    return companies[0] ?? null;
  }

  return companies;
}

function formatJobSalary(
  currency: string,
  min: number | null,
  max: number | null,
  salaryType: string | null,
): string {
  const suffix = getSalarySuffix(salaryType);

  if (min != null && max != null) {
    return `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}${
      suffix ? ` ${suffix}` : ''
    }`;
  }

  if (min != null) {
    return `${currency}${min.toLocaleString()}+${
      suffix ? ` ${suffix}` : ''
    }`;
  }

  if (max != null) {
    return `Up to ${currency}${max.toLocaleString()}${
      suffix ? ` ${suffix}` : ''
    }`;
  }

  return 'Competitive';
}

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata({
  params,
}: CountryJobsPageProps): Promise<Metadata> {
  const { country } = await params;

  const countryObj = getCountryBySlug(country);

  if (!countryObj) {
    return {
      title: 'Country Not Found | AI Seeker',
      description:
        'The requested country could not be found.',
    };
  }

  const countryName = countryObj.name;
  const countryFlag = countryObj.flag;

  return {
    title: `${countryFlag} AI Jobs in ${countryName} | AI Seeker`,

    description:
      `Discover AI training, data annotation, machine learning and remote AI jobs available in ${countryName}.`,

    keywords: [
      `${countryName} AI jobs`,
      `remote AI jobs ${countryName}`,
      `AI training ${countryName}`,
      `data annotation ${countryName}`,
      `machine learning jobs ${countryName}`,
      `AI careers ${countryName}`,
      `work from home ${countryName}`,
    ],

    openGraph: {
      title: `${countryFlag} AI Jobs in ${countryName}`,
      description:
        `Discover AI jobs and remote opportunities available in ${countryName}.`,
      url: `https://aiseeker.com/jobs/country/${country}`,
      type: 'website',
      images: [
        {
          url: '/Seekers.jpg',
          width: 1200,
          height: 630,
          alt: `AI Jobs in ${countryName}`,
        },
      ],
    },

    twitter: {
      card: 'summary_large_image',
      title: `${countryFlag} AI Jobs in ${countryName}`,
      description:
        `Find AI jobs available in ${countryName}.`,
      images: ['/Seekers.jpg'],
    },

    alternates: {
      canonical: `https://aiseeker.com/jobs/country/${country}`,
    },
  };
}

// ============================================================
// REVALIDATION
// ============================================================

export const revalidate = 120;

// ============================================================
// SKELETON
// ============================================================

function JobsSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border/60 bg-card p-5"
        >
          <div className="flex gap-4">
            <Skeleton className="h-14 w-14 rounded-xl" />

            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />

              <div className="flex gap-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-20" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================

function StatCard({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: typeof Briefcase;
  label: string;
  value: number | string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
            {label}
          </p>

          <p className="mt-1 text-2xl font-black tracking-tight">
            {typeof value === 'number'
              ? value.toLocaleString()
              : value}
          </p>

          <p className="mt-1 text-[11px] font-medium text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

function EmptyState({
  countryFlag,
  countryName,
  countrySlug,
  category,
}: {
  countryFlag: string;
  countryName: string;
  countrySlug: string;
  category?: string;
}) {
  return (
    <div className="rounded-3xl border border-border/60 bg-card px-6 py-16 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-4xl">
        {countryFlag}
      </div>

      <h2 className="mt-5 text-xl font-black tracking-tight">
        No jobs found in {countryName}
      </h2>

      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
        {category
          ? `We couldn't find any jobs matching "${category}" in ${countryName}. Try changing your filters or explore worldwide opportunities.`
          : `There are currently no matching AI opportunities in ${countryName}. Try changing your filters or explore worldwide opportunities.`}
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/jobs/worldwide">
          <Button
            variant="outline"
            className="rounded-xl font-bold"
          >
            <Globe2 className="mr-2 h-4 w-4" />
            Worldwide Jobs
          </Button>
        </Link>

        <Link href={`/jobs/country/${countrySlug}`}>
          <Button className="rounded-xl font-bold">
            Clear Filters
          </Button>
        </Link>
      </div>
    </div>
  );
}

// ============================================================
// PAGE CONTENT
// ============================================================

async function CountryJobsContent({
  params,
  searchParams,
}: CountryJobsPageProps) {
  const { country } = await params;

  const {
    page = '1',
    category,
    sort = 'featured',
    remote,
    type,
    q,
  } = await searchParams;

  // ==========================================================
  // COUNTRY
  // ==========================================================

  const countryObj = getCountryBySlug(country);

  if (!countryObj) {
    notFound();
  }

  const countryCode = countryObj.code;

  const countryName =
    getCountryName(countryCode) ||
    countryObj.name;

  const countryFlag =
    getCountryFlag(countryCode) ||
    countryObj.flag;

  const countrySlug =
    getCountrySlug(countryCode);

  // ==========================================================
  // PAGINATION
  // ==========================================================

  const currentPage = Math.max(
    1,
    parseInt(page, 10) || 1,
  );

  const from =
    (currentPage - 1) *
    ITEMS_PER_PAGE;

  const to =
    from +
    ITEMS_PER_PAGE -
    1;

  // ==========================================================
  // SUPABASE
  // ==========================================================

  const supabase =
    await createClient();

  // ==========================================================
  // JOB QUERY
  // ==========================================================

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
      {
        count: 'exact',
      },
    )
    .eq('is_active', true)
    .eq('status', 'published')
    .or(
      `countries.cs.{${countryCode}},is_worldwide.eq.true`,
    );

  // ==========================================================
  // CATEGORY
  // ==========================================================

  if (category) {
    const {
      data: categoryData,
      error: categoryError,
    } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', category)
      .maybeSingle();

    if (
      categoryError ||
      !categoryData
    ) {
      return (
        <EmptyState
          countryFlag={countryFlag}
          countryName={countryName}
          countrySlug={countrySlug}
          category={category}
        />
      );
    }

    const {
      data: jobCategories,
    } = await supabase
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

    if (jobIds.length === 0) {
      return (
        <EmptyState
          countryFlag={countryFlag}
          countryName={countryName}
          countrySlug={countrySlug}
          category={category}
        />
      );
    }

    query = query.in(
      'id',
      jobIds,
    );
  }

  // ==========================================================
  // REMOTE
  // ==========================================================

  if (remote === 'true') {
    query = query.eq(
      'is_remote',
      true,
    );
  }

  // ==========================================================
  // TYPE
  // ==========================================================

  if (type) {
    query = query.eq(
      'employment_type',
      type,
    );
  }

  // ==========================================================
  // SEARCH
  // ==========================================================

  if (q?.trim()) {
    const safeQuery = q
      .trim()
      .replace(/[%_]/g, '')
      .slice(0, 100);

    if (safeQuery) {
      query = query.or(
        `title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`,
      );
    }
  }

  // ==========================================================
  // SORT
  // ==========================================================

  if (sort === 'latest') {
    query = query.order(
      'posted_at',
      {
        ascending: false,
      },
    );
  } else if (
    sort === 'salary'
  ) {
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

  // ==========================================================
  // RANGE
  // ==========================================================

  query = query.range(
    from,
    to,
  );

  // ==========================================================
  // EXECUTE
  // ==========================================================

  const {
    data: jobs,
    count,
    error,
  } = await query;

  if (error) {
    console.error(
      'Country jobs query error:',
      error,
    );

    throw new Error(
      'Failed to load country jobs',
    );
  }

  const totalJobs =
    count || 0;

  const totalPages =
    Math.ceil(
      totalJobs /
        ITEMS_PER_PAGE,
    );

  // ==========================================================
  // PAGE STATS
  // ==========================================================

  const countryEligibleOnPage =
    jobs?.filter(
      (job: any) =>
        !job.is_worldwide &&
        job.countries?.includes(
          countryCode,
        ),
    ).length || 0;

  const worldwideOnPage =
    jobs?.filter(
      (job: any) =>
        job.is_worldwide,
    ).length || 0;

  const remoteOnPage =
    jobs?.filter(
      (job: any) =>
        job.is_remote,
    ).length || 0;

  const urgentOnPage =
    jobs?.filter(
      (job: any) =>
        job.is_urgent,
    ).length || 0;

  const companiesOnPage =
    new Set(
      jobs
        ?.map((job: any) => {
          const company =
            getCompany(
              job.companies,
            );

          return company?.slug;
        })
        .filter(Boolean),
    ).size;

  // ==========================================================
  // TRANSFORM JOBS
  // ==========================================================

  const transformedJobs =
    ((jobs || []) as unknown as JobRow[])
      .map((job) => {
        const salaryType =
          normalizeSalaryType(
            job.salary_type,
          );

        const company =
          getCompany(
            job.companies,
          );

        const salaryCurrency =
          job.salary_currency ||
          '$';

        return {
          id: job.id,

          title: job.title,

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

          salary:
            formatJobSalary(
              salaryCurrency,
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

          salaryCurrency,

          salaryType,

          postedAt:
            job.posted_at,

          postedTime:
            formatPostedDate(
              job.posted_at,
            ),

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
  // URL BUILDER
  // ==========================================================

  const buildUrl = (
    overrides: Record<
      string,
      string | undefined
    >,
  ) => {
    const params =
      new URLSearchParams();

    if (category) {
      params.set(
        'category',
        category,
      );
    }

    if (
      sort &&
      sort !== 'featured'
    ) {
      params.set(
        'sort',
        sort,
      );
    }

    if (remote) {
      params.set(
        'remote',
        remote,
      );
    }

    if (type) {
      params.set(
        'type',
        type,
      );
    }

    if (q) {
      params.set(
        'q',
        q,
      );
    }

    Object.entries(
      overrides,
    ).forEach(
      ([key, value]) => {
        if (
          value !== undefined &&
          value !== ''
        ) {
          params.set(
            key,
            value,
          );
        } else {
          params.delete(key);
        }
      },
    );

    const queryString =
      params.toString();

    return queryString
      ? `?${queryString}`
      : '';
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-background">

      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-primary/[0.07] via-background to-background">

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -left-24 top-32 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">

          {/* Breadcrumb */}

          <div className="mb-7 flex flex-wrap items-center gap-2 text-xs font-bold text-muted-foreground">

            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Jobs
            </Link>

            <ChevronRight className="h-3.5 w-3.5 opacity-50" />

            <span className="text-foreground">
              {countryName}
            </span>

          </div>

          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

            {/* Country */}

            <div className="flex min-w-0 items-start gap-4">

              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-primary/10 bg-card text-4xl shadow-sm sm:h-20 sm:w-20 sm:text-5xl">
                {countryFlag}
              </div>

              <div className="min-w-0">

                <div className="mb-2 flex flex-wrap items-center gap-2">

                  <Badge
                    variant="secondary"
                    className="rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider"
                  >
                    <MapPin className="mr-1 h-3 w-3" />
                    Location-aware
                  </Badge>

                  <Badge
                    className="rounded-full bg-primary/10 text-[10px] font-black text-primary hover:bg-primary/10"
                  >
                    AI Opportunities
                  </Badge>

                </div>

                <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                  AI Jobs in{' '}
                  <span className="text-primary">
                    {countryName}
                  </span>
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Discover AI training, data annotation,
                  evaluation, machine learning and remote
                  opportunities available to people in{' '}
                  <span className="font-bold text-foreground">
                    {countryName}
                  </span>
                  .
                </p>

              </div>
            </div>

            {/* Country selector */}

            <div className="shrink-0">

              <div className="mb-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Browse another country
              </div>

              <CountrySelector
                variant="default"
              />

            </div>

          </div>

          {/* Hero eligibility */}

          <div className="mt-8 flex flex-wrap gap-2">

            <div className="inline-flex items-center gap-2 rounded-xl border border-border/60 bg-card px-3 py-2 text-xs font-bold shadow-sm">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              {countryName}-eligible jobs
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl border border-border/60 bg-card px-3 py-2 text-xs font-bold shadow-sm">
              <Globe2 className="h-4 w-4 text-primary" />
              Worldwide opportunities included
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl border border-border/60 bg-card px-3 py-2 text-xs font-bold shadow-sm">
              <Zap className="h-4 w-4 text-primary" />
              Fresh AI opportunities
            </div>

          </div>

        </div>
      </section>

      {/* ======================================================
          STATS
      ====================================================== */}

      <section className="border-b border-border/60 bg-muted/[0.035]">

        <div className="mx-auto max-w-7xl px-4 py-5 lg:px-8">

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

            <StatCard
              icon={Briefcase}
              label="Available jobs"
              value={totalJobs}
              description={`Opportunities for ${countryName}`}
            />

            <StatCard
              icon={Building2}
              label="Companies"
              value={companiesOnPage}
              description="Companies on this page"
            />

            <StatCard
              icon={Globe2}
              label="Worldwide"
              value={worldwideOnPage}
              description="Global opportunities"
            />

            <StatCard
              icon={Zap}
              label="Urgent"
              value={urgentOnPage}
              description="Hiring urgently"
            />

          </div>

        </div>
      </section>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <main className="mx-auto max-w-7xl px-4 py-7 lg:px-8 lg:py-10">

        <div className="lg:grid lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[290px_minmax(0,1fr)] xl:gap-10">

          {/* ==================================================
              SIDEBAR
              ================================================== */}

          <aside className="hidden lg:block">

            <div className="sticky top-6 space-y-4">

              {/* Filter card */}

              <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">

                <div className="mb-5 flex items-center justify-between">

                  <div className="flex items-center gap-2">

                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                      <Filter className="h-4 w-4 text-primary" />
                    </div>

                    <div>
                      <h2 className="text-sm font-black">
                        Filter Jobs
                      </h2>

                      <p className="text-[10px] text-muted-foreground">
                        Refine opportunities
                      </p>
                    </div>

                  </div>

                </div>

                <JobFilters />

              </div>

              {/* Country snapshot */}

              <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-xl">
                    {countryFlag}
                  </div>

                  <div>
                    <h3 className="text-sm font-black">
                      {countryName}
                    </h3>

                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Current snapshot
                    </p>
                  </div>

                </div>

                <div className="mt-5 space-y-3">

                  <div className="flex items-center justify-between text-xs">

                    <span className="text-muted-foreground">
                      Country eligible
                    </span>

                    <span className="font-black">
                      {countryEligibleOnPage}
                    </span>

                  </div>

                  <div className="flex items-center justify-between text-xs">

                    <span className="text-muted-foreground">
                      Worldwide
                    </span>

                    <span className="font-black text-primary">
                      {worldwideOnPage}
                    </span>

                  </div>

                  <div className="flex items-center justify-between text-xs">

                    <span className="text-muted-foreground">
                      Remote
                    </span>

                    <span className="font-black">
                      {remoteOnPage}
                    </span>

                  </div>

                </div>

              </div>

              {/* Worldwide info */}

              <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">

                <div className="flex items-center gap-2">

                  <Globe2 className="h-4 w-4 text-primary" />

                  <span className="text-xs font-black">
                    Worldwide included
                  </span>

                </div>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Jobs marked worldwide accept applicants
                  regardless of their country.
                </p>

                <Link
                  href="/jobs/worldwide"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-black text-primary hover:underline"
                >
                  View all worldwide jobs
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>

              </div>

            </div>

          </aside>

          {/* ==================================================
              JOB AREA
              ================================================== */}

          <section className="min-w-0">

            {/* Search / mobile filters */}

            <div className="mb-5 rounded-2xl border border-border/60 bg-card p-3 shadow-sm">

              <div className="flex flex-col gap-3 sm:flex-row">

                <form
                  action={`/jobs/country/${countrySlug}`}
                  className="relative min-w-0 flex-1"
                >

                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <input
                    name="q"
                    defaultValue={q || ''}
                    placeholder={`Search jobs in ${countryName}...`}
                    className="h-11 w-full rounded-xl border border-border/60 bg-background pl-10 pr-4 text-sm font-medium outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                  />

                  {category && (
                    <input
                      type="hidden"
                      name="category"
                      value={category}
                    />
                  )}

                  {sort && (
                    <input
                      type="hidden"
                      name="sort"
                      value={sort}
                    />
                  )}

                  <button
                    type="submit"
                    className="absolute right-1.5 top-1.5 h-8 rounded-lg bg-primary px-3 text-xs font-black text-primary-foreground"
                  >
                    Search
                  </button>

                </form>

                <Link
                  href="/jobs/worldwide"
                  className="hidden sm:flex"
                >
                  <Button
                    variant="outline"
                    className="h-11 rounded-xl font-bold"
                  >
                    <Globe2 className="mr-2 h-4 w-4" />
                    Worldwide
                  </Button>
                </Link>

              </div>

            </div>

            {/* Results header */}

            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <div className="flex items-center gap-2">

                  <h2 className="text-lg font-black tracking-tight">
                    {q
                      ? `Results for "${q}"`
                      : 'Latest opportunities'}
                  </h2>

                  <Badge
                    variant="secondary"
                    className="rounded-full text-[10px] font-black"
                  >
                    {totalJobs}
                  </Badge>

                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  AI opportunities available to applicants
                  in {countryName}
                </p>

              </div>

              {/* Sort */}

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
                  ([value, label]) => {
                    const active =
                      sort === value;

                    return (
                      <Link
                        key={value}
                        href={buildUrl({
                          sort: value,
                          page: '1',
                        })}
                        className={`rounded-lg px-3 py-2 text-[11px] font-black transition ${
                          active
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

            </div>

            {/* Mobile filter */}

            <div className="mb-5 flex items-center justify-between lg:hidden">

              <Button
                variant="outline"
                size="sm"
                className="rounded-xl font-bold"
              >
                <Filter className="mr-2 h-4 w-4" />
                Filters
              </Button>

              <span className="text-xs text-muted-foreground">
                <strong className="font-black text-foreground">
                  {totalJobs}
                </strong>{' '}
                jobs
              </span>

            </div>

            {/* Jobs */}

            {transformedJobs.length > 0 ? (

              <div className="space-y-4">

                {transformedJobs.map(
                  (job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      viewMode="list"
                      className="rounded-2xl border-border/60 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg"
                      showSave
                      showEligibility
                    />
                  ),
                )}

              </div>

            ) : (

              <EmptyState
                countryFlag={countryFlag}
                countryName={countryName}
                countrySlug={countrySlug}
                category={category}
              />

            )}

            {/* Pagination */}

            {totalPages > 1 && (
              <div className="mt-8 flex flex-col gap-4 border-t border-border/60 pt-6 sm:flex-row sm:items-center sm:justify-between">

                <p className="text-xs text-muted-foreground">

                  Showing{' '}

                  <span className="font-black text-foreground">
                    {Math.min(
                      from + 1,
                      totalJobs,
                    )}
                    –
                    {Math.min(
                      to + 1,
                      totalJobs,
                    )}
                  </span>

                  {' '}of{' '}

                  <span className="font-black text-foreground">
                    {totalJobs.toLocaleString()}
                  </span>

                </p>

                <div className="flex items-center gap-2">

                  <Link
                    href={buildUrl({
                      page: String(
                        Math.max(
                          1,
                          currentPage - 1,
                        ),
                      ),
                    })}
                    className={`rounded-xl border px-4 py-2.5 text-xs font-black ${
                      currentPage <= 1
                        ? 'pointer-events-none opacity-40'
                        : 'border-border/60 bg-card hover:border-primary/40'
                    }`}
                  >
                    Previous
                  </Link>

                  {Array.from(
                    {
                      length: Math.min(
                        5,
                        totalPages,
                      ),
                    },
                    (_, index) => {

                      let pageNumber =
                        index + 1;

                      if (
                        totalPages > 5 &&
                        currentPage > 3 &&
                        currentPage <
                          totalPages - 2
                      ) {
                        pageNumber =
                          currentPage -
                          2 +
                          index;
                      } else if (
                        totalPages > 5 &&
                        currentPage >=
                          totalPages - 2
                      ) {
                        pageNumber =
                          totalPages -
                          4 +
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
                          className={`flex h-10 w-10 items-center justify-center rounded-xl border text-xs font-black ${
                            currentPage ===
                            pageNumber
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border/60 bg-card hover:border-primary/40'
                          }`}
                        >
                          {pageNumber}
                        </Link>
                      );
                    },
                  )}

                  <Link
                    href={buildUrl({
                      page: String(
                        Math.min(
                          totalPages,
                          currentPage + 1,
                        ),
                      ),
                    })}
                    className={`rounded-xl border px-4 py-2.5 text-xs font-black ${
                      currentPage >=
                      totalPages
                        ? 'pointer-events-none opacity-40'
                        : 'border-border/60 bg-card hover:border-primary/40'
                    }`}
                  >
                    Next
                  </Link>

                </div>

              </div>
            )}

          </section>

        </div>
      </main>

      {/* ======================================================
          WHY AI SEEKER
          ====================================================== */}

      <section className="border-t border-border/60 bg-muted/[0.035]">

        <div className="mx-auto max-w-7xl px-4 py-14 lg:px-8 lg:py-20">

          <div className="mx-auto max-w-2xl text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles className="h-6 w-6" />
            </div>

            <h2 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">
              Your AI Career Starts Here
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              AI Seeker connects you with AI opportunities
              based on where you can actually work.
            </p>

          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                icon: MapPin,
                title: 'Location-aware',
                description:
                  `See opportunities eligible in ${countryName}.`,
              },
              {
                icon: Globe2,
                title: 'Worldwide',
                description:
                  'Access global jobs that accept applicants everywhere.',
              },
              {
                icon: TrendingUp,
                title: 'Fresh opportunities',
                description:
                  'Discover new AI work as opportunities become available.',
              },
              {
                icon: Award,
                title: 'Quality opportunities',
                description:
                  'Find opportunities sourced from AI platforms and employers.',
              },
            ].map(
              (item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border/60 bg-card p-6 text-center shadow-sm"
                >

                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <item.icon className="h-5 w-5" />
                  </div>

                  <h3 className="mt-4 text-sm font-black">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>

                </div>
              ),
            )}

          </div>

        </div>
      </section>

      {/* ======================================================
          BOTTOM CTA
          ====================================================== */}

      <section className="border-t border-border/60">

        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">

          <div className="relative overflow-hidden rounded-3xl border border-primary/15 bg-primary/[0.045] p-7 sm:p-10">

            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />

            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

              <div className="max-w-xl">

                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary">
                  <Users className="h-4 w-4" />
                  AI Seeker
                </div>

                <h2 className="mt-2 text-2xl font-black tracking-tight">
                  Looking beyond {countryName}?
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Explore worldwide AI opportunities or
                  build your profile so employers can discover
                  your skills.
                </p>

              </div>

              <div className="flex flex-wrap gap-3">

                <Link href="/jobs/worldwide">
                  <Button className="rounded-xl font-black">
                    <Globe2 className="mr-2 h-4 w-4" />
                    Worldwide Jobs
                  </Button>
                </Link>

                <Link href="/talent-pool">
                  <Button
                    variant="outline"
                    className="rounded-xl font-black"
                  >
                    Join Talent Pool
                  </Button>
                </Link>

              </div>

            </div>

          </div>

        </div>

      </section>

    </div>
  );
}

// ============================================================
// PAGE
// ============================================================

export default async function CountryJobsPage({
  params,
  searchParams,
}: CountryJobsPageProps) {
  return (
    <CountryJobsContent
      params={params}
      searchParams={searchParams}
    />
  );
}