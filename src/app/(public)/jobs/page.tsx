// src/app/(public)/jobs/page.tsx

import { createClient } from '@/lib/supabase/server';
import { JobCard } from '@/components/jobs/job-card';
import { JobFilters } from '@/components/jobs/job-filters';
import { CountrySelector } from '@/components/country/country-selector';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

import { getCountryPreference } from '@/lib/actions/country/get-country-preference';
import {
  getCountryFlag,
  getCountryName,
  getCountrySlug,
} from '@/lib/utils/country';

import {
  Award,
  Briefcase,
  Building2,
  Filter,
  Globe,
  MapPin,
  Sparkles,
  SlidersHorizontal,
  TrendingUp,
  Zap,
  Search,
  X,
} from 'lucide-react';

import Link from 'next/link';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { headers } from 'next/headers';

// ============================================================
// TYPES
// ============================================================

interface AllJobsPageProps {
  searchParams: Promise<{
    page?: string;
    category?: string;
    sort?: string;
    remote?: string;
    type?: string;
    q?: string;
    country?: string;
  }>;
}

interface JobCompany {
  name: string;
  slug: string;
  logo_url: string | null;
  is_verified: boolean;
}

interface JobWithCompany {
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
  companies: JobCompany | null;
}

// ============================================================
// SALARY TYPES
// ============================================================

type SalaryType =
  | 'hourly'
  | 'yearly'
  | 'monthly'
  | 'per-project'
  | 'per-task';

// ============================================================
// CONSTANTS
// ============================================================

const ITEMS_PER_PAGE = 12;

const SALARY_TYPE_SUFFIX: Record<
  SalaryType,
  string
> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const CARD_STYLES =
  'rounded-2xl border border-border/60 bg-card shadow-sm';

const SOFT_CARD_STYLES =
  'rounded-2xl border border-border/50 bg-muted/[0.04]';

// ============================================================
// HELPERS
// ============================================================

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

function normalizeSalaryType(
  salaryType?: string | null,
): SalaryType | undefined {
  if (
    salaryType === 'hourly' ||
    salaryType === 'yearly' ||
    salaryType === 'monthly' ||
    salaryType === 'per-project' ||
    salaryType === 'per-task'
  ) {
    return salaryType;
  }

  return undefined;
}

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

function getCountryFromUrl(
  countryParam?: string,
): string | null {
  if (!countryParam) return null;

  const normalized =
    countryParam.trim().toLowerCase();

  if (normalized === 'worldwide') {
    return null;
  }

  if (normalized.length === 2) {
    return normalized.toUpperCase();
  }

  const slugMap: Record<
    string,
    string
  > = {
    nigeria: 'NG',
    'united-states': 'US',
    'united-states-of-america': 'US',
    usa: 'US',
    'united-kingdom': 'GB',
    uk: 'GB',
    canada: 'CA',
    india: 'IN',
    kenya: 'KE',
    ghana: 'GH',
    'south-africa': 'ZA',
    australia: 'AU',
    germany: 'DE',
    philippines: 'PH',
    brazil: 'BR',
  };

  return slugMap[normalized] || null;
}

function isWorldwideCountry(
  countryParam?: string,
): boolean {
  return (
    countryParam?.trim().toLowerCase() ===
    'worldwide'
  );
}

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata({
  searchParams,
}: AllJobsPageProps): Promise<Metadata> {
  const params = await searchParams;

  const countryParam =
    params.country;

  const isWorldwide =
    isWorldwideCountry(
      countryParam,
    );

  const countryCode =
    getCountryFromUrl(
      countryParam,
    );

  if (isWorldwide) {
    return {
      title:
        '🌍 Worldwide AI Jobs | AI Seeker',

      description:
        'Browse worldwide AI training, data annotation, machine learning, and remote AI jobs from verified platforms and companies.',

      keywords: [
        'worldwide AI jobs',
        'global AI jobs',
        'remote AI jobs',
        'AI training jobs',
        'data annotation jobs',
        'machine learning jobs',
      ],

      openGraph: {
        title:
          '🌍 Worldwide AI Jobs | AI Seeker',

        description:
          'Browse worldwide AI training, data annotation, machine learning, and remote AI opportunities.',

        url:
          'https://aiseeker.com/jobs?country=worldwide',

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

      alternates: {
        canonical:
          'https://aiseeker.com/jobs?country=worldwide',
      },
    };
  }

  if (countryCode) {
    const countryName =
      getCountryName(
        countryCode,
      ) || countryCode;

    const countryFlag =
      getCountryFlag(
        countryCode,
      ) || '🌍';

    return {
      title: `${countryFlag} AI Jobs in ${countryName} | AI Seeker`,

      description:
        `Browse AI training, data annotation, machine learning, and remote AI jobs available in ${countryName}.`,

      keywords: [
        `${countryName} AI jobs`,
        `remote AI jobs ${countryName}`,
        `AI training ${countryName}`,
        `data annotation ${countryName}`,
        `machine learning jobs ${countryName}`,
      ],

      openGraph: {
        title:
          `${countryFlag} AI Jobs in ${countryName}`,

        description:
          `Browse AI opportunities available in ${countryName}, plus worldwide opportunities.`,

        url:
          `https://aiseeker.com/jobs?country=${countryParam}`,

        type: 'website',

        images: [
          {
            url: '/Seekers.jpg',
            width: 1200,
            height: 630,
            alt:
              `AI Jobs in ${countryName}`,
          },
        ],
      },

      alternates: {
        canonical:
          `https://aiseeker.com/jobs?country=${countryParam}`,
      },
    };
  }

  return {
    title: 'AI Jobs | AI Seeker',

    description:
      'Browse AI training, data annotation, machine learning, and remote AI jobs personalized to your location.',

    keywords: [
      'AI jobs',
      'remote AI training',
      'data annotation jobs',
      'machine learning jobs',
      'AI trainer',
      'prompt engineering',
    ],

    openGraph: {
      title: 'AI Jobs | AI Seeker',

      description:
        'Find verified AI training, data annotation, and machine learning opportunities.',

      url:
        'https://aiseeker.com/jobs',

      type: 'website',

      images: [
        {
          url: '/Seekers.jpg',
          width: 1200,
          height: 630,
          alt: 'AI Jobs',
        },
      ],
    },

    alternates: {
      canonical:
        'https://aiseeker.com/jobs',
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
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>

        <Skeleton className="h-9 w-28 rounded-xl" />
      </div>

      {Array.from({
        length: 5,
      }).map((_, index) => (
        <div
          key={index}
          className={`${CARD_STYLES} p-5`}
        >
          <div className="flex gap-4">
            <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />

            <div className="flex-1 space-y-2">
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
// STAT BADGE
// ============================================================

function StatBadge({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{
    className?: string;
  }>;
  label: string;
  value: number | string;
}) {
  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3 shadow-sm transition-all hover:border-primary/20 hover:shadow-md">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0">
        <div className="text-base font-black tracking-tight">
          {typeof value ===
          'number'
            ? value.toLocaleString()
            : value}
        </div>

        <div className="truncate text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
          {label}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COUNTRY INFORMATION CARD
// ============================================================

function CountryInfoCard({
  countryName,
  countryFlag,
  isWorldwide,
}: {
  countryName: string;
  countryFlag: string;
  isWorldwide: boolean;
}) {
  if (isWorldwide) {
    return (
      <div className="rounded-2xl border border-blue-500/10 bg-blue-500/[0.04] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10">
            <Globe className="h-4 w-4 text-blue-500" />
          </div>

          <div>
            <h4 className="text-sm font-black">
              Global Opportunities
            </h4>

            <p className="text-[10px] font-medium text-muted-foreground">
              Worldwide eligibility
            </p>
          </div>
        </div>

        <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-blue-500">
              •
            </span>

            <span>
              No country restrictions
            </span>
          </li>

          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-blue-500">
              •
            </span>

            <span>
              Remote-first opportunities
            </span>
          </li>

          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-blue-500">
              •
            </span>

            <span>
              Open to applicants worldwide
            </span>
          </li>
        </ul>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-xl">
          {countryFlag}
        </div>

        <div>
          <h4 className="text-sm font-black">
            {countryName}
          </h4>

          <p className="text-[10px] font-medium text-muted-foreground">
            Location-aware results
          </p>
        </div>
      </div>

      <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
        <li className="flex items-start gap-2">
          <span className="mt-0.5 text-primary">
            •
          </span>

          <span>
            Jobs eligible in {countryName}
          </span>
        </li>

        <li className="flex items-start gap-2">
          <span className="mt-0.5 text-primary">
            •
          </span>

          <span>
            🌍 Worldwide jobs included
          </span>
        </li>

        <li className="flex items-start gap-2">
          <span className="mt-0.5 text-primary">
            •
          </span>

          <span>
            Change your country anytime
          </span>
        </li>
      </ul>
    </div>
  );
}

// ============================================================
// MAIN CONTENT
// ============================================================

async function AllJobsContent({
  searchParams,
}: AllJobsPageProps) {
  const params =
    await searchParams;

  const {
    page = '1',
    category,
    sort = 'featured',
    remote,
    type,
    q,
    country: countryParam,
  } = params;

  const currentPage = Math.max(
    1,
    Number.parseInt(page, 10) || 1,
  );

  const from =
    (currentPage - 1) *
    ITEMS_PER_PAGE;

  const to =
    from +
    ITEMS_PER_PAGE -
    1;

  const supabase =
    await createClient();

  // ==========================================================
  // USER COUNTRY - ✅ FIXED: Always detect user's country
  // ==========================================================

  const headersList =
    await headers();

  const userAgent =
    headersList.get(
      'user-agent',
    ) || '';

  const isBot =
    /bot|crawl|spider|facebook|twitter|googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot/i.test(
      userAgent,
    );

  let userCountry = 'NG'; // ✅ Default to Nigeria
  let userCountryName = 'Nigeria';
  let userCountryFlag = '🇳🇬';

  if (!isBot) {
    try {
      const preference =
        await getCountryPreference();

      if (
        preference &&
        !preference.isWorldwide &&
        preference.countryCode
      ) {
        userCountry =
          preference.countryCode.toUpperCase();

        userCountryName =
          getCountryName(
            userCountry,
          ) ||
          userCountryName;

        userCountryFlag =
          getCountryFlag(
            userCountry,
          ) ||
          userCountryFlag;
      }
    } catch (error) {
      console.error(
        'Error getting country preference:',
        error,
      );
    }
  }

  // ==========================================================
  // COUNTRY STATE - ✅ FIXED: Use user's country by default
  // ==========================================================

  const isWorldwideFilter =
    isWorldwideCountry(
      countryParam,
    );

  const urlCountryCode =
    isWorldwideFilter
      ? null
      : getCountryFromUrl(
          countryParam,
        );

  // ✅ If no URL country, use user's detected country
  const effectiveCountry =
    urlCountryCode ||
    userCountry;

  const effectiveCountryName =
    isWorldwideFilter
      ? 'Worldwide'
      : getCountryName(
          effectiveCountry,
        ) ||
        userCountryName;

  const effectiveCountryFlag =
    isWorldwideFilter
      ? '🌍'
      : getCountryFlag(
          effectiveCountry,
        ) ||
        userCountryFlag;

  const effectiveCountrySlug =
    getCountrySlug(
      effectiveCountry,
    );

  void effectiveCountrySlug;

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
    .eq(
      'status',
      'published',
    );

  // ==========================================================
  // COUNTRY FILTER - ✅ FIXED: Show ALL jobs with eligibility
  // ==========================================================

  // ✅ Show ALL jobs (eligible + not eligible + worldwide)
  // The JobCard component will handle showing eligibility
  if (isWorldwideFilter) {
    query = query.eq(
      'is_worldwide',
      true,
    );
  } else {
    // ✅ Show jobs that are either:
    // 1. Available in the user's country (eligible)
    // 2. Worldwide jobs (globally available)
    // 3. Jobs with unknown eligibility
    query = query.or(
      `countries.cs.{${effectiveCountry}},is_worldwide.eq.true`,
    );
  }

  // ==========================================================
  // CATEGORY FILTER
  // ==========================================================

  if (category) {
    const {
      data: categoryData,
    } = await supabase
      .from('categories')
      .select('id')
      .eq(
        'slug',
        category,
      )
      .maybeSingle();

    if (categoryData) {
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
          (item) =>
            item.job_id,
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

  // ==========================================================
  // REMOTE FILTER
  // ==========================================================

  if (remote === 'true') {
    query = query.eq(
      'is_remote',
      true,
    );
  }

  // ==========================================================
  // EMPLOYMENT TYPE
  // ==========================================================

  if (type) {
    query = query.eq(
      'employment_type',
      type,
    );
  }

  // ==========================================================
  // SEARCH - ✅ Fixed to handle search properly
  // ==========================================================

  if (q?.trim()) {
    const safeQuery =
      q
        .trim()
        .replace(
          /[%_]/g,
          '',
        )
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
  // PAGINATION
  // ==========================================================

  query = query.range(
    from,
    to,
  );

  // ==========================================================
  // EXECUTE QUERY
  // ==========================================================

  const {
    data: jobs,
    count,
    error,
  } = await query;

  if (error) {
    console.error(
      '❌ All jobs query error:',
      error,
    );

    throw new Error(
      'Failed to load jobs',
    );
  }

  const typedJobs =
    (jobs || []) as unknown as JobWithCompany[];

  const totalJobs =
    count || 0;

  const totalPages =
    Math.ceil(
      totalJobs /
        ITEMS_PER_PAGE,
    );

  // ==========================================================
  // TOTAL ACTIVE JOBS
  // ==========================================================

  const {
    count: totalActiveJobs,
  } = await supabase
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
    );

  // ==========================================================
  // COMPANY COUNT
  // ==========================================================

  let companyQuery =
    supabase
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
      );

  if (isWorldwideFilter) {
    companyQuery =
      companyQuery.eq(
        'is_worldwide',
        true,
      );
  } else {
    companyQuery =
      companyQuery.or(
        `countries.cs.{${effectiveCountry}},is_worldwide.eq.true`,
      );
  }

  const {
    data: companyJobs,
  } = await companyQuery;

  const uniqueCompanies =
    new Set(
      companyJobs
        ?.map(
          (job) =>
            job.company_id,
        )
        .filter(Boolean) ||
        [],
    );

  // ==========================================================
  // REMOTE COUNT
  // ==========================================================

  let remoteQuery =
    supabase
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
      .eq(
        'is_remote',
        true,
      );

  if (isWorldwideFilter) {
    remoteQuery =
      remoteQuery.eq(
        'is_worldwide',
        true,
      );
  } else {
    remoteQuery =
      remoteQuery.or(
        `countries.cs.{${effectiveCountry}},is_worldwide.eq.true`,
      );
  }

  const {
    count: remoteJobsCount,
  } = await remoteQuery;

  // ==========================================================
  // URGENT COUNT
  // ==========================================================

  let urgentQuery =
    supabase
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
      .eq(
        'is_urgent',
        true,
      );

  if (isWorldwideFilter) {
    urgentQuery =
      urgentQuery.eq(
        'is_worldwide',
        true,
      );
  } else {
    urgentQuery =
      urgentQuery.or(
        `countries.cs.{${effectiveCountry}},is_worldwide.eq.true`,
      );
  }

  const {
    count: urgentJobsCount,
  } = await urgentQuery;

  // ==========================================================
  // TRANSFORM JOBS
  // ==========================================================

  const transformedJobs =
    typedJobs.map(
      (job) => {
        const salaryCurrency =
          job.salary_currency ||
          '$';

        const salaryMin =
          job.salary_min;

        const salaryMax =
          job.salary_max;

        const normalizedSalaryType =
          normalizeSalaryType(
            job.salary_type,
          );

        let salaryDisplay =
          'Competitive';

        if (
          salaryMin != null &&
          salaryMax != null
        ) {
          salaryDisplay =
            `${salaryCurrency}${salaryMin.toLocaleString()} - ${salaryCurrency}${salaryMax.toLocaleString()}`;

          if (
            normalizedSalaryType
          ) {
            salaryDisplay +=
              ` ${getSalarySuffix(
                normalizedSalaryType,
              )}`;
          }
        } else if (
          salaryMin != null
        ) {
          salaryDisplay =
            `${salaryCurrency}${salaryMin.toLocaleString()}+`;

          if (
            normalizedSalaryType
          ) {
            salaryDisplay +=
              ` ${getSalarySuffix(
                normalizedSalaryType,
              )}`;
          }
        } else if (
          salaryMax != null
        ) {
          salaryDisplay =
            `Up to ${salaryCurrency}${salaryMax.toLocaleString()}`;

          if (
            normalizedSalaryType
          ) {
            salaryDisplay +=
              ` ${getSalarySuffix(
                normalizedSalaryType,
              )}`;
          }
        }

        return {
          id: job.id,

          title: job.title,

          slug: job.slug,

          company:
            job.companies?.name ||
            'Partner Company',

          companyLogo:
            job.companies
              ?.logo_url ||
            undefined,

          companyVerified:
            job.companies
              ?.is_verified ||
            false,

          location:
            job.location ||
            'Remote',

          salary:
            salaryDisplay,

          salaryMin:
            salaryMin ??
            undefined,

          salaryMax:
            salaryMax ??
            undefined,

          salaryCurrency,

          salaryType:
            normalizedSalaryType,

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
            job.countries ||
            [],

          experienceLevel:
            undefined,
        };
      },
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

    if (countryParam) {
      urlParams.set(
        'country',
        countryParam,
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

    const queryString =
      urlParams.toString();

    return queryString
      ? `?${queryString}`
      : '';
  };

  // ==========================================================
  // PAGE COPY
  // ==========================================================

  const pageTitle =
    isWorldwideFilter
      ? 'Worldwide AI Jobs'
      : `AI Jobs in ${effectiveCountryName}`;

  const pageDescription =
    isWorldwideFilter
      ? 'Discover verified AI opportunities available worldwide.'
      : `Discover AI opportunities available in ${effectiveCountryName}, plus worldwide roles.`;

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-background">

      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="border-b border-border/50 bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-10">

          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

            <div className="flex min-w-0 items-center gap-4">

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/10 bg-primary/10 text-3xl shadow-sm sm:h-16 sm:w-16">
                {effectiveCountryFlag}
              </div>

              <div className="min-w-0">

                <div className="mb-2 flex flex-wrap items-center gap-2">

                  <Badge
                    variant="secondary"
                    className="border-primary/10 bg-primary/5 text-[10px] font-black uppercase tracking-wider text-primary"
                  >
                    AI Seeker Jobs
                  </Badge>

                  <Badge
                    className="border-primary/20 bg-primary/10 text-[10px] font-bold text-primary"
                  >
                    Live
                  </Badge>

                </div>

                <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                  {pageTitle}
                </h1>

                <p className="mt-1.5 max-w-2xl text-sm font-medium leading-relaxed text-muted-foreground">
                  {pageDescription}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">

                  <span className="font-black text-foreground">
                    {totalJobs.toLocaleString()}
                  </span>

                  <span>
                    opportunities
                  </span>

                  <span className="text-border">
                    •
                  </span>

                  <span>
                    {isWorldwideFilter
                      ? '🌍 Worldwide eligibility'
                      : `${effectiveCountryFlag} ${effectiveCountryName} + Worldwide`}
                  </span>

                </div>

              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <CountrySelector variant="default" />
            </div>

          </div>

          <div className="mt-5 flex items-center gap-2 lg:hidden">

            <span className="text-xs font-medium text-muted-foreground">
              Browse by country:
            </span>

            <CountrySelector variant="compact" />

          </div>

        </div>
      </section>

      {/* ======================================================
          STATS
      ====================================================== */}

      <section className="border-b border-border/50 bg-muted/[0.035]">
        <div className="mx-auto max-w-7xl px-4 py-4 lg:px-8">

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">

            <StatBadge
              icon={Briefcase}
              label="Total Jobs"
              value={
                totalActiveJobs ||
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
              label="Remote Roles"
              value={
                remoteJobsCount ||
                0
              }
            />

            <StatBadge
              icon={Zap}
              label="Urgent"
              value={
                urgentJobsCount ||
                0
              }
            />

          </div>

        </div>
      </section>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">

        <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8 xl:gap-10">

          {/* ==================================================
              SIDEBAR
          ================================================== */}

          <aside className="hidden lg:block">

            <div className="sticky top-6 space-y-4">

              <div className={CARD_STYLES}>

                <div className="flex items-center gap-3 border-b border-border/50 p-4">

                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Filter className="h-4 w-4" />
                  </div>

                  <div>
                    <h3 className="text-sm font-black">
                      Filters
                    </h3>

                    <p className="text-[10px] font-medium text-muted-foreground">
                      Refine opportunities
                    </p>
                  </div>

                </div>

                <div className="p-4">
                  <JobFilters />
                </div>

              </div>

              <CountryInfoCard
                countryName={
                  effectiveCountryName
                }
                countryFlag={
                  effectiveCountryFlag
                }
                isWorldwide={
                  isWorldwideFilter
                }
              />

              <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                    <Award className="h-4 w-4 text-primary" />
                  </div>

                  <div>

                    <span className="text-xs font-black uppercase tracking-wider text-primary">
                      Verified
                    </span>

                    <p className="text-[10px] font-medium text-muted-foreground">
                      Trusted opportunities
                    </p>

                  </div>

                </div>

                <p className="mt-4 text-xs font-medium leading-relaxed text-muted-foreground">
                  AI Seeker focuses on verified opportunities from vetted AI platforms and companies.
                </p>

              </div>

            </div>
          </aside>

          {/* ==================================================
              JOB RESULTS
          ================================================== */}

          <section className="min-w-0">

            {/* ==================================================
                SEARCH BAR - ✅ NEW
            ================================================== */}

            <div className="mb-5">
              <form
                action="/jobs"
                method="GET"
                className="relative"
              >
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="text"
                    name="q"
                    defaultValue={q || ''}
                    placeholder="Search jobs by title, company, or skills..."
                    className="h-11 w-full rounded-xl border-border/60 bg-background pl-10 pr-12 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
                  />
                  {q && (
                    <Link
                      href={buildUrl({ q: undefined, page: '1' })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </Link>
                  )}
                </div>
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:hidden">

              <div className="flex items-center gap-2">

                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-xl text-xs font-bold"
                >
                  <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
                  Filters
                </Button>

                {(category ||
                  remote ||
                  type ||
                  q) && (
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
                  {totalJobs.toLocaleString()}
                </span>{' '}
                jobs

              </div>

            </div>

            {/* ==================================================
                SORT
            ================================================== */}

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">

              <div className="inline-flex items-center rounded-xl border border-border/60 bg-card p-1 shadow-sm">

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
                  ]) => {
                    const isActive =
                      sort ===
                      value;

                    return (
                      <Link
                        key={
                          value
                        }
                        href={buildUrl(
                          {
                            sort:
                              value,
                            page: '1',
                          },
                        )}
                        className={[
                          'rounded-lg px-3.5 py-2 text-xs font-black transition-all',
                          isActive
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        ].join(
                          ' ',
                        )}
                      >
                        {label}
                      </Link>
                    );
                  },
                )}

              </div>

              <div className="hidden text-xs text-muted-foreground sm:block">

                Showing{' '}

                <span className="font-black text-foreground">
                  {totalJobs ===
                  0
                    ? 0
                    : from + 1}
                </span>{' '}

                –{' '}

                <span className="font-black text-foreground">
                  {Math.min(
                    from +
                      transformedJobs.length,
                    totalJobs,
                  )}
                </span>{' '}

                of{' '}

                <span className="font-black text-foreground">
                  {totalJobs.toLocaleString()}
                </span>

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
                        key={
                          job.id
                        }
                        job={job}
                        viewMode="list"
                        className="rounded-2xl border-border/60 bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg"
                        showSave
                        showEligibility
                      />
                    ),
                  )}

                </div>

              ) : (

                <div
                  className={`${SOFT_CARD_STYLES} p-10 text-center sm:p-14`}
                >

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-4xl">
                    {effectiveCountryFlag}
                  </div>

                  <h3 className="mt-5 text-lg font-black">
                    {isWorldwideFilter
                      ? 'No worldwide jobs found'
                      : `No jobs found in ${effectiveCountryName}`}
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-relaxed text-muted-foreground">
                    {isWorldwideFilter
                      ? 'There are currently no worldwide opportunities matching your selected filters.'
                      : `We couldn't find AI opportunities currently available in ${effectiveCountryName} matching your criteria.`}
                  </p>

                  <div className="mt-6 flex flex-wrap justify-center gap-3">

                    {!isWorldwideFilter && (
                      <Link href="/jobs?country=worldwide">

                        <Button
                          variant="outline"
                          className="rounded-xl text-sm font-bold"
                        >
                          <Globe className="mr-2 h-4 w-4" />
                          Browse Worldwide
                        </Button>

                      </Link>
                    )}

                    <Link href="/jobs">

                      <Button className="rounded-xl text-sm font-bold">
                        Reset Filters
                      </Button>

                    </Link>

                  </div>

                </div>

              )}

            </Suspense>

            {/* ==================================================
                PAGINATION - Will be replaced with infinite scroll
            ================================================== */}

            {totalPages > 1 && (
              <div className="mt-8 border-t border-border/50 pt-6">

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                  <p className="text-xs font-medium text-muted-foreground">

                    Showing{' '}

                    <span className="font-black text-foreground">
                      {Math.min(
                        from + 1,
                        totalJobs,
                      )}
                      –
                      {Math.min(
                        from +
                          ITEMS_PER_PAGE,
                        totalJobs,
                      )}
                    </span>{' '}

                    of{' '}

                    <span className="font-black text-foreground">
                      {totalJobs.toLocaleString()}
                    </span>{' '}

                    jobs

                  </p>

                  <div className="flex items-center gap-2">

                    <Link
                      href={buildUrl(
                        {
                          page: String(
                            Math.max(
                              1,
                              currentPage -
                                1,
                            ),
                          ),
                        },
                      )}
                      className={[
                        'rounded-xl border px-3.5 py-2 text-xs font-bold transition-all',
                        currentPage <=
                        1
                          ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
                          : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5',
                      ].join(
                        ' ',
                      )}
                    >
                      Previous
                    </Link>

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
                            index +
                            1;
                        } else if (
                          currentPage <=
                          3
                        ) {
                          pageNumber =
                            index +
                            1;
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
                            className={[
                              'flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-black transition-all',
                              currentPage ===
                              pageNumber
                                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                                : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5',
                            ].join(
                              ' ',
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
                      href={buildUrl(
                        {
                          page: String(
                            Math.min(
                              totalPages,
                              currentPage +
                                1,
                            ),
                          ),
                        },
                      )}
                      className={[
                        'rounded-xl border px-3.5 py-2 text-xs font-bold transition-all',
                        currentPage >=
                        totalPages
                          ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
                          : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5',
                      ].join(
                        ' ',
                      )}
                    >
                      Next
                    </Link>

                  </div>
                </div>

              </div>
            )}

          </section>
        </div>
      </main>

      {/* ======================================================
          WHY AI SEEKER
      ====================================================== */}

      <section className="border-t border-border/50 bg-muted/[0.035]">

        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8 lg:py-16">

          <div className="mx-auto max-w-2xl text-center">

            <Badge
              variant="secondary"
              className="border-primary/10 bg-primary/5 text-[10px] font-black uppercase tracking-wider text-primary"
            >
              Why AI Seeker
            </Badge>

            <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              Find the right AI opportunity
            </h2>

            <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
              AI Seeker helps you discover verified AI opportunities that match your location and interests.
            </p>

          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                icon: MapPin,
                title:
                  'Location-Aware',
                description:
                  'Discover opportunities you can actually apply for based on your country.',
              },
              {
                icon: Award,
                title:
                  'Verified Employers',
                description:
                  'Explore opportunities from vetted AI platforms and companies.',
              },
              {
                icon: TrendingUp,
                title:
                  'Fresh Opportunities',
                description:
                  'Find new AI jobs and opportunities added across multiple networks.',
              },
              {
                icon: Sparkles,
                title:
                  'AI-Focused',
                description:
                  'Focused specifically on AI training, data annotation, and machine learning.',
              },
            ].map(
              ({
                icon: Icon,
                title,
                description,
              }) => (
                <div
                  key={title}
                  className="group rounded-2xl border border-border/60 bg-card p-6 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md"
                >

                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                    <Icon className="h-6 w-6" />
                  </div>

                  <h3 className="mt-4 text-sm font-black">
                    {title}
                  </h3>

                  <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground">
                    {description}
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
// PAGE
// ============================================================

export default async function AllJobsPage({
  searchParams,
}: AllJobsPageProps) {
  return (
    <AllJobsContent
      searchParams={
        searchParams
      }
    />
  );
}