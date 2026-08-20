// src/app/(public)/jobs/[country]/page.tsx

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
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { CountrySelector } from '@/components/country/country-selector';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import {
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  Filter,
  Globe,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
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
// HELPERS
// ============================================================

const SALARY_TYPE_SUFFIX: Record<SalaryType, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

function normalizeSalaryType(
  value: string | null | undefined,
): SalaryType | undefined {
  if (!value) return undefined;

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
    return `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}${suffix ? ` ${suffix}` : ''}`;
  }

  if (min != null) {
    return `${currency}${min.toLocaleString()}+${suffix ? ` ${suffix}` : ''}`;
  }

  if (max != null) {
    return `Up to ${currency}${max.toLocaleString()}${suffix ? ` ${suffix}` : ''}`;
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
      description: 'The requested country could not be found.',
    };
  }

  const countryName = countryObj.name;
  const countryFlag = countryObj.flag;

  return {
    title: `${countryFlag} AI Jobs in ${countryName} | AI Seeker`,

    description:
      `Find remote AI training, data annotation, and machine learning jobs available in ${countryName}. ${countryName}-eligible AI opportunities from top platforms.`,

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
        `Discover remote AI training, data annotation, and machine learning jobs available in ${countryName}.`,
      url: `https://aiseeker.com/jobs/${country}`,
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
        `Find remote AI training, data annotation, and machine learning jobs available in ${countryName}.`,
      images: ['/Seekers.jpg'],
    },

    alternates: {
      canonical: `https://aiseeker.com/jobs/${country}`,
    },
  };
}

// ============================================================
// REVALIDATION
// ============================================================

export const revalidate = 120;

// ============================================================
// LOADING SKELETON
// ============================================================

function JobsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-2 h-4 w-32" />
        </div>

        <Skeleton className="h-10 w-32" />
      </div>

      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border/60 bg-card p-5"
        >
          <div className="flex gap-4">
            <Skeleton className="h-12 w-12 rounded-xl" />

            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />

              <div className="flex gap-2 pt-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-16" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// STAT BADGE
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
        <div className="text-sm font-black">
          {typeof value === 'number'
            ? value.toLocaleString()
            : value}
        </div>

        <div className="truncate text-[10px] font-black uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// EMPTY STATE COMPONENT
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
    <div className="rounded-2xl border border-border/60 bg-card p-12 text-center lg:p-16">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-4xl">
        {countryFlag}
      </div>

      <h3 className="text-lg font-black text-foreground">
        No jobs found in {countryName}
        {category ? ` for "${category}"` : ''}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {category
          ? `We couldn't find any AI jobs for the category "${category}" in ${countryName}. Try adjusting your filters.`
          : `We couldn't find any AI jobs currently available in ${countryName}. Try adjusting your filters or explore worldwide opportunities.`}
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/jobs/worldwide">
          <Button
            variant="outline"
            className="rounded-xl text-sm font-bold"
          >
            <Globe className="mr-2 h-4 w-4" />
            Browse Worldwide
          </Button>
        </Link>

        <Link href={`/jobs/country/${countrySlug}`}>
          <Button className="rounded-xl text-sm font-bold">
            Reset Filters
          </Button>
        </Link>
      </div>
    </div>
  );
}

// ============================================================
// MAIN CONTENT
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

  // ============================================================
  // COUNTRY
  // ============================================================

  const countryObj = getCountryBySlug(country);

  if (!countryObj) {
    notFound();
  }

  const countryCode = countryObj.code;
  const countryName =
    getCountryName(countryCode) || countryObj.name;
  const countryFlag =
    getCountryFlag(countryCode) || countryObj.flag;
  const countrySlug = getCountrySlug(countryCode);

  // ============================================================
  // PAGINATION
  // ============================================================

  const currentPage = Math.max(
    1,
    parseInt(page, 10) || 1,
  );

  const ITEMS_PER_PAGE = 12;

  const from =
    (currentPage - 1) * ITEMS_PER_PAGE;

  const to =
    from + ITEMS_PER_PAGE - 1;

  // ============================================================
  // SUPABASE
  // ============================================================

  const supabase = await createClient();

  // ============================================================
  // BASE QUERY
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
      {
        count: 'exact',
      },
    )
    .eq('is_active', true)
    .eq('status', 'published')
    .or(
      `countries.cs.{${countryCode}},is_worldwide.eq.true`,
    );

  // ============================================================
  // CATEGORY FILTER - FIXED
  // ============================================================

  if (category) {
    // ✅ FIX: Use .maybeSingle() instead of .single()
    const { data: categoryData, error: categoryError } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', category)
      .maybeSingle();

    // ✅ Handle case where category doesn't exist
    if (categoryError || !categoryData) {
      return (
        <EmptyState
          countryFlag={countryFlag}
          countryName={countryName}
          countrySlug={countrySlug}
          category={category}
        />
      );
    }

    const { data: jobCategories } = await supabase
      .from('job_categories')
      .select('job_id')
      .eq('category_id', categoryData.id);

    const jobIds = jobCategories?.map((item) => item.job_id) || [];

    if (jobIds.length > 0) {
      query = query.in('id', jobIds);
    } else {
      return (
        <EmptyState
          countryFlag={countryFlag}
          countryName={countryName}
          countrySlug={countrySlug}
          category={category}
        />
      );
    }
  }

  // ============================================================
  // REMOTE FILTER
  // ============================================================

  if (remote === 'true') {
    query = query.eq('is_remote', true);
  }

  // ============================================================
  // EMPLOYMENT TYPE
  // ============================================================

  if (type) {
    query = query.eq(
      'employment_type',
      type,
    );
  }

  // ============================================================
  // SEARCH
  // ============================================================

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

  // ============================================================
  // SORT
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
      .order('is_featured', {
        ascending: false,
      })
      .order('posted_at', {
        ascending: false,
      });
  }

  // ============================================================
  // PAGINATION
  // ============================================================

  query = query.range(from, to);

  // ============================================================
  // EXECUTE
  // ============================================================

  const {
    data: jobs,
    count,
    error,
  } = await query;

  if (error) {
    console.error(
      '❌ Country jobs query error:',
      error,
    );

    throw new Error(
      'Failed to load country jobs',
    );
  }

  const totalJobs = count || 0;

  const totalPages = Math.ceil(
    totalJobs / ITEMS_PER_PAGE,
  );

  // ============================================================
  // CURRENT PAGE STATS
  // ============================================================

  const countryEligibleOnPage =
    jobs?.filter(
      (job: any) =>
        !job.is_worldwide &&
        job.countries?.includes(countryCode),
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
          const company = getCompany(
            job.companies,
          );

          return company?.slug;
        })
        .filter(Boolean),
    ).size;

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

    const company =
      getCompany(job.companies);

    const salaryCurrency =
      job.salary_currency || '$';

    const salaryDisplay =
      formatJobSalary(
        salaryCurrency,
        job.salary_min,
        job.salary_max,
        job.salary_type,
      );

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

      salary: salaryDisplay,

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

  // ============================================================
  // URL BUILDER
  // ============================================================

  const buildUrl = (
    overrideParams: Record<
      string,
      string | undefined
    >,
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

    if (remote) {
      urlParams.set(
        'remote',
        remote,
      );
    }

    if (type) {
      urlParams.set(
        'type',
        type,
      );
    }

    if (q) {
      urlParams.set(
        'q',
        q,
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
          urlParams.delete(key);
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

      <section className="border-b border-border/50 bg-muted/[0.06]">
        <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">

          {/* Back */}
          <Link
            href="/jobs"
            className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to all jobs
          </Link>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

            <div className="flex items-start gap-4">

              {/* Country Icon */}
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-3xl lg:h-16 lg:w-16">
                {countryFlag}
              </div>

              <div className="min-w-0">

                <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                  AI Jobs in {countryName}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-2.5 text-sm text-muted-foreground">

                  <span className="font-bold text-foreground">
                    {totalJobs.toLocaleString()}
                    {' '}
                    opportunities
                  </span>

                  <span className="text-border">
                    •
                  </span>

                  <span>
                    {countryFlag}
                    {' '}
                    {countryName}-eligible
                  </span>

                  <span className="text-border">
                    •
                  </span>

                  <span>
                    🌍 Worldwide included
                  </span>

                  <Badge
                    className="border-primary/20 bg-primary/10 text-[10px] font-bold text-primary"
                  >
                    <MapPin className="mr-1 h-3 w-3" />
                    Location-aware
                  </Badge>

                </div>

              </div>
            </div>

            {/* Desktop Country Selector */}
            <div className="hidden lg:flex lg:items-center lg:gap-3">
              <span className="text-xs font-medium text-muted-foreground">
                Browse by:
              </span>

              <CountrySelector
                variant="default"
              />
            </div>

          </div>

          {/* Mobile Country Selector */}
          <div className="mt-5 flex items-center gap-2 lg:hidden">
            <span className="text-xs font-medium text-muted-foreground">
              Browse by:
            </span>

            <CountrySelector
              variant="compact"
            />
          </div>

        </div>
      </section>

      {/* ======================================================
          QUICK STATS
      ====================================================== */}

      <section className="border-b border-border/50 bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-4 lg:px-8">

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">

            <StatBadge
              icon={Briefcase}
              label="Jobs"
              value={totalJobs}
            />

            <StatBadge
              icon={Building2}
              label="Companies"
              value={companiesOnPage}
            />

            <StatBadge
              icon={Globe}
              label="Worldwide"
              value={worldwideOnPage}
            />

            <StatBadge
              icon={Zap}
              label="Urgent"
              value={urgentOnPage}
            />

          </div>
        </div>
      </section>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">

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

              {/* Country Snapshot */}
              <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">

                <div className="mb-4 flex items-center gap-2">

                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                    <MapPin className="h-4 w-4 text-primary" />
                  </div>

                  <div>
                    <h4 className="text-sm font-black">
                      {countryFlag}
                      {' '}
                      {countryName}
                    </h4>

                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Job snapshot
                    </p>
                  </div>

                </div>

                <div className="space-y-3">

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Country eligible
                    </span>

                    <span className="font-black text-foreground">
                      {countryEligibleOnPage}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Worldwide
                    </span>

                    <span className="font-black text-blue-600">
                      {worldwideOnPage}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Remote
                    </span>

                    <span className="font-black text-foreground">
                      {remoteOnPage}
                    </span>
                  </div>

                </div>

              </div>

              {/* Eligibility */}
              <div className="rounded-2xl border border-blue-500/10 bg-blue-500/[0.035] p-5">

                <div className="flex items-center gap-2">

                  <Globe className="h-4 w-4 text-blue-500" />

                  <span className="text-xs font-black uppercase tracking-wider text-blue-600">
                    Worldwide included
                  </span>

                </div>

                <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground">
                  Jobs marked worldwide are included because they accept applicants regardless of country.
                </p>

              </div>

              {/* Verified */}
              <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">

                <div className="flex items-center gap-2">

                  <Award className="h-4 w-4 text-primary" />

                  <span className="text-xs font-black uppercase tracking-wider text-primary">
                    Verified
                  </span>

                </div>

                <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground">
                  Opportunities are sourced from vetted AI platforms and companies.
                </p>

              </div>

            </div>

          </aside>

          {/* ==================================================
              JOB CONTENT
          ================================================== */}

          <div className="min-w-0">

            {/* Mobile Filters */}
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

                {(category ||
                  remote ||
                  type) && (
                  <Badge
                    variant="secondary"
                    className="text-[10px] font-bold"
                  >
                    Filters active
                  </Badge>
                )}

              </div>

              <div className="text-xs text-muted-foreground">
                <span className="font-black text-foreground">
                  {totalJobs}
                </span>
                {' '}
                jobs found
              </div>

            </div>

            {/* Sort */}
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
                jobs
              </div>

            </div>

            {/* Jobs */}
            <Suspense
              fallback={
                <JobsSkeleton />
              }
            >

              {transformedJobs.length > 0 ? (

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

                <EmptyState
                  countryFlag={countryFlag}
                  countryName={countryName}
                  countrySlug={countrySlug}
                />

              )}

            </Suspense>

            {/* Pagination */}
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
                  jobs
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
                    className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${
                      currentPage <= 1
                        ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
                        : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5'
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

                  <Link
                    href={buildUrl({
                      page: String(
                        Math.min(
                          totalPages,
                          currentPage + 1,
                        ),
                      ),
                    })}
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

          </div>
        </div>
      </main>

      {/* ======================================================
          WHY AI SEEKER
      ====================================================== */}

      <section className="border-t border-border/50 bg-muted/[0.08]">

        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8 lg:py-16">

          <div className="mx-auto max-w-2xl text-center">

            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="h-6 w-6" />
            </div>

            <h2 className="text-2xl font-black tracking-tight">
              Why Use AI Seeker?
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Find AI opportunities that are relevant to where you can actually work.
            </p>

          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                icon: MapPin,
                title: 'Location-Aware',
                description:
                  `See AI jobs eligible in ${countryName}, plus worldwide opportunities.`,
              },
              {
                icon: Globe,
                title: 'Worldwide Access',
                description:
                  'Global jobs are included when employers accept applicants everywhere.',
              },
              {
                icon: TrendingUp,
                title: 'Fresh Opportunities',
                description:
                  'Discover new AI training, data annotation, and AI work opportunities.',
              },
              {
                icon: Award,
                title: 'Verified Employers',
                description:
                  'Opportunities are sourced from vetted AI platforms and companies.',
              },
            ].map(
              (item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border/60 bg-card p-6 text-center"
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

export default function CountryJobsPage({
  params,
  searchParams,
}: CountryJobsPageProps) {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'Country Jobs page error:',
          error,
        );
      }}
      onReset={() => {
        if (
          typeof window !== 'undefined'
        ) {
          window.location.reload();
        }
      }}
    >
      <CountryJobsContent
        params={params}
        searchParams={searchParams}
      />
    </ErrorBoundary>
  );
}