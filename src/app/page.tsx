// app/page.tsx

import { createClient } from '@/lib/supabase/server';
import { JobSearch } from '@/components/jobs/job-search';
import { JobCard } from '@/components/jobs/job-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import {
  getUserCountry,
  getCountryName,
  getCountryFlag,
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
  Filter,
  Globe,
  Layers,
  Mail,
  MapPin,
  Rocket,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';

import Link from 'next/link';
import { Suspense } from 'react';

export const revalidate = 120; // 2 minutes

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

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  count: number;
  is_featured: boolean;
  sort_order: number;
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

/* ============================================================
HELPERS
============================================================ */

const SALARY_TYPE_SUFFIX: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

function getSalarySuffix(salaryType?: string | null): string {
  if (!salaryType) return '';
  return SALARY_TYPE_SUFFIX[salaryType] || '';
}

function formatSalary(
  currency?: string | null,
  min?: number | null,
  max?: number | null,
  type?: string | null,
) {
  if (min == null || max == null) return null;

  return (
    <>
      {currency || '$'} {Number(min).toLocaleString()} -{' '}
      {Number(max).toLocaleString()}
      {type && (
        <span className="ml-1 text-[10px] font-bold opacity-70">
          {getSalarySuffix(type)}
        </span>
      )}
    </>
  );
}

function formatPostedDate(date?: string | null) {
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

function buildQueryUrl(
  params: Record<string, string | undefined>,
): string {
  const urlParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      urlParams.set(key, value);
    }
  });

  const query = urlParams.toString();
  return query ? `/?${query}` : '/';
}

/* ============================================================
LOCATION BANNER
============================================================ */

function LocationBanner({
  countryName,
  countryFlag,
}: {
  countryCode: string;
  countryName: string;
  countryFlag: string;
}) {
  return (
    <div
      className="
        mt-4 flex flex-col gap-3
        rounded-xl border border-primary/10
        bg-primary/[0.035] px-3.5 py-3
        sm:flex-row sm:items-center sm:justify-between
        sm:px-4
        lg:mt-6 lg:rounded-2xl lg:px-5 lg:py-3.5
      "
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 lg:h-9 lg:w-9 lg:rounded-xl">
          <MapPin className="h-4 w-4 text-primary lg:h-4.5 lg:w-4.5" />
        </div>

        <div>
          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
            Jobs detected for
          </span>

          <span className="mt-0 flex items-center gap-1.5 text-sm font-extrabold text-foreground lg:text-sm">
            <span className="text-base">{countryFlag}</span>
            {countryName}
          </span>
        </div>
      </div>

      <Link
        href="/jobs"
        className="
          inline-flex items-center justify-center gap-1.5
          self-start rounded-lg border border-primary/20
          bg-background/80 px-3 py-1.5
          text-[11px] font-bold text-primary
          transition-all
          hover:border-primary/40 hover:bg-primary/10
          sm:self-auto
          lg:px-3.5 lg:py-2 lg:text-xs
        "
      >
        <Globe className="h-3.5 w-3.5" />
        Browse all locations
      </Link>
    </div>
  );
}

/* ============================================================
JOB FEED SKELETON
============================================================ */

function JobFeedSkeleton() {
  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="h-7 w-36 animate-pulse rounded-xl bg-muted" />
        <div className="h-10 w-32 animate-pulse rounded-xl bg-muted" />
      </div>

      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="
            h-40 animate-pulse rounded-2xl
            border border-border/50 bg-card
            lg:h-44
          "
        />
      ))}
    </div>
  );
}

/* ============================================================
TALENT POOL TEASER
============================================================ */

function TalentPoolTeaser({ count }: { count: number }) {
  return (
    <section className="border-y border-border/50 bg-muted/[0.12]">
      <div
        className="
          mx-auto max-w-5xl px-4 py-4
          lg:max-w-7xl lg:px-8 lg:py-5
          xl:px-10
        "
      >
        <div
          className="
            flex flex-col gap-4
            sm:flex-row sm:items-center sm:justify-between
            lg:rounded-2xl lg:border lg:border-primary/10
            lg:bg-card lg:px-5 lg:py-4
          "
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary lg:h-10 lg:w-10">
              <Users className="h-4 w-4 lg:h-5 lg:w-5" />
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-foreground lg:text-base">
                Join the AI Talent Pool
              </h3>

              <p className="text-[11px] font-medium text-muted-foreground lg:text-xs">
                <span className="font-extrabold text-primary">
                  {count}+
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
                className="
                  h-8 rounded-lg border-border/70
                  px-3 text-[11px] font-bold
                  lg:h-9 lg:rounded-xl lg:px-4 lg:text-xs
                "
              >
                Browse Talent
              </Button>
            </Link>

            <Link href="/dashboard/talent-pool">
              <Button
                size="sm"
                className="
                  h-8 rounded-lg bg-primary
                  px-3.5 text-[11px] font-bold
                  shadow-sm shadow-primary/20
                  lg:h-9 lg:rounded-xl lg:px-4 lg:text-xs
                "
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

/* ============================================================
PRODUCTION JOB FEED
============================================================ */

async function JobFeed({
  searchParams,
  newJobsToday,
}: {
  searchParams?: PageProps['searchParams'];
  newJobsToday: number;
}) {
  const params = (await searchParams) || {};

  const currentCategory = params.category || '';
  const currentType = params.type || '';
  const currentQuery = params.q || '';
  const currentSort = params.sort || 'featured';
  const currentRemote = params.remote || '';
  const currentCountry = params.country || '';

  const parsedPage = Number.parseInt(params.page || '1', 10);

  const currentPage =
    Number.isFinite(parsedPage) && parsedPage > 0
      ? parsedPage
      : 1;

  const supabase = await createClient();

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
        companies (
          name,
          slug,
          logo_url,
          is_verified
        )
      `,
      { count: 'exact' },
    )
    .eq('is_active', true);

  /* ----------------------------------------------------------
  CATEGORY FILTER
  ---------------------------------------------------------- */

  if (currentCategory) {
    const { data: matchedCategory } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', currentCategory)
      .single();

    if (matchedCategory) {
      const { data: categoryJobs } = await supabase
        .from('job_categories')
        .select('job_id')
        .eq('category_id', matchedCategory.id);

      const jobIds =
        categoryJobs
          ?.map((job) => job.job_id)
          .filter(Boolean) || [];

      if (jobIds.length > 0) {
        jobsQuery = jobsQuery.in('id', jobIds);
      } else {
        jobsQuery = jobsQuery.eq(
          'id',
          '00000000-0000-0000-0000-000000000000',
        );
      }
    } else {
      jobsQuery = jobsQuery.eq(
        'id',
        '00000000-0000-0000-0000-000000000000',
      );
    }
  }

  /* ----------------------------------------------------------
  EMPLOYMENT TYPE
  ---------------------------------------------------------- */

  if (currentType) {
    jobsQuery = jobsQuery.eq(
      'employment_type',
      currentType,
    );
  }

  /* ----------------------------------------------------------
  SEARCH
  ---------------------------------------------------------- */

  if (currentQuery.trim()) {
    const safeQuery = currentQuery
      .trim()
      .replace(/[%_]/g, '')
      .replace(/,/g, ' ')
      .slice(0, 100);

    if (safeQuery) {
      jobsQuery = jobsQuery.or(
        `title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`,
      );
    }
  }

  /* ----------------------------------------------------------
  SORT
  ---------------------------------------------------------- */

  if (currentSort === 'latest') {
    jobsQuery = jobsQuery.order('posted_at', {
      ascending: false,
    });
  } else if (currentSort === 'salary') {
    jobsQuery = jobsQuery.order('salary_max', {
      ascending: false,
      nullsFirst: false,
    });
  } else {
    jobsQuery = jobsQuery
      .order('is_featured', {
        ascending: false,
      })
      .order('posted_at', {
        ascending: false,
      });
  }

  /* ----------------------------------------------------------
  PAGINATION
  ---------------------------------------------------------- */

  const ITEMS_PER_PAGE = 7;

  const from =
    (currentPage - 1) * ITEMS_PER_PAGE;

  const to =
    from + ITEMS_PER_PAGE - 1;

  jobsQuery = jobsQuery.range(from, to);

  const {
    data: jobsList,
    count: totalFilteredJobs,
  } = await jobsQuery;

  const totalPages = Math.ceil(
    (totalFilteredJobs || 0) /
      ITEMS_PER_PAGE,
  );

  /* ----------------------------------------------------------
  URL BUILDER
  ---------------------------------------------------------- */

  const buildUrl = (
    overrideParams: Record<string, string>,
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

    if (currentSort) {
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

    if (currentCountry) {
      urlParams.set(
        'country',
        currentCountry,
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

    const query =
      urlParams.toString();

    return query
      ? `/?${query}`
      : '/';
  };

  /* ----------------------------------------------------------
  TRANSFORM JOB DATA
  ---------------------------------------------------------- */

  const transformJobForCard = (
    job: any,
  ) => {
    const salaryMin =
      job.salary_min;

    const salaryMax =
      job.salary_max;

    const salaryCurrency =
      job.salary_currency || '$';

    const salaryType =
      job.salary_type as
        | 'hourly'
        | 'yearly'
        | 'monthly'
        | 'per-project'
        | 'per-task'
        | undefined;

    let salaryDisplay =
      'Competitive';

    if (
      salaryMin &&
      salaryMax
    ) {
      salaryDisplay = `${salaryCurrency}${salaryMin.toLocaleString()} - ${salaryCurrency}${salaryMax.toLocaleString()}`;
    } else if (salaryMin) {
      salaryDisplay = `${salaryCurrency}${salaryMin.toLocaleString()}+`;
    } else if (salaryMax) {
      salaryDisplay = `Up to ${salaryCurrency}${salaryMax.toLocaleString()}`;
    }

    if (salaryType) {
      const suffix =
        SALARY_TYPE_SUFFIX[
          salaryType
        ] || '';

      salaryDisplay = `${salaryDisplay} ${suffix}`;
    }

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
        job.companies
          ?.is_verified ||
        false,
      location:
        job.location ||
        'Remote',
      salary:
        salaryDisplay,
      salaryMin:
        salaryMin ||
        undefined,
      salaryMax:
        salaryMax ||
        undefined,
      salaryCurrency:
        salaryCurrency,
      salaryType:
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
        job.is_featured ||
        false,
      isRemote:
        job.is_remote ||
        false,
      isUrgent:
        job.is_urgent ||
        false,
      experienceLevel:
        undefined,
      saved: false,
    };
  };

  const transformedJobs =
    jobsList?.map(
      transformJobForCard,
    ) || [];

  return (
    <div>
      {/* FEED HEADER */}

      <div
        className="
          mb-4 flex flex-col gap-4
          sm:flex-row sm:items-end sm:justify-between
          lg:mb-5 lg:items-center
        "
      >
        <div>
          <Link
            href="/jobs"
            className="group inline-flex items-center gap-2"
          >
            <h2 className="text-lg font-black tracking-tight text-foreground sm:text-xl lg:text-2xl">
              Active Jobs
            </h2>

            <Badge
              className="
                rounded-lg border-primary/15
                bg-primary/10 px-2.5 py-0.5
                text-xs font-extrabold
                text-primary
                transition-colors
                group-hover:bg-primary/20
              "
            >
              {totalFilteredJobs ||
                0}
            </Badge>
          </Link>

          <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
            Real jobs from verified AI training and data platforms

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

        <div className="flex items-center gap-1 rounded-xl border border-border/60 bg-card p-1 lg:rounded-2xl lg:p-1.5">
          {[
            ['featured', 'Featured'],
            ['latest', 'Latest'],
            ['salary', 'Top Pay'],
          ].map(
            ([value, label]) => (
              <Link
                key={value}
                href={buildUrl({
                  sort: value,
                  page: '1',
                })}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all sm:px-3.5 sm:text-xs lg:rounded-xl lg:px-4 lg:py-2',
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

      {/* JOB CARDS */}

      {transformedJobs.length >
      0 ? (
        <div className="space-y-3.5 lg:space-y-4">
          {transformedJobs.map(
            (job) => (
              <JobCard
                key={job.id}
                job={job}
                viewMode="list"
                className="
                  shadow-sm
                  lg:rounded-2xl
                  lg:shadow-[0_8px_30px_rgba(0,0,0,0.035)]
                  lg:transition-all
                  lg:hover:-translate-y-0.5
                  lg:hover:shadow-lg
                "
              />
            ),
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-border/60 bg-card p-12 text-center lg:p-16">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Search className="h-6 w-6" />
          </div>

          <h3 className="text-lg font-black text-foreground">
            No matching jobs
          </h3>

          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
            We couldn't find positions matching your current filters. Try changing your search, category, or job type.
          </p>

          <Link
            href="/"
            className="mt-6 inline-flex"
          >
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl text-xs font-bold sm:text-sm"
            >
              Reset filters
            </Button>
          </Link>
        </div>
      )}

      {/* PAGINATION */}

      {totalPages >
        1 && (
        <div className="mt-6 flex flex-col gap-4 border-t border-border/50 pt-6 sm:flex-row sm:items-center sm:justify-between lg:mt-8 lg:pt-7">
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">
            Showing{' '}
            <span className="font-extrabold text-foreground">
              {Math.min(
                (currentPage -
                  1) *
                  ITEMS_PER_PAGE +
                  1,
                totalFilteredJobs ||
                  0,
              )}
              –
              {Math.min(
                currentPage *
                  ITEMS_PER_PAGE,
                totalFilteredJobs ||
                  0,
              )}
            </span>{' '}
            of{' '}
            <span className="font-extrabold text-foreground">
              {totalFilteredJobs ||
                0}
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
                'rounded-lg border px-3.5 py-2 text-xs font-bold transition-all',
                currentPage <=
                  1
                  ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
                  : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5',
              )}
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
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-black transition-all',
                      currentPage ===
                        pageNumber
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/20'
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
                'rounded-lg border px-3.5 py-2 text-xs font-bold transition-all',
                currentPage >=
                  totalPages
                  ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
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

/* ============================================================
MAIN HOMEPAGE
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

  /* ----------------------------------------------------------
  USER COUNTRY
  ---------------------------------------------------------- */

  const userCountryCode =
    await getUserCountry();

  const userCountryName =
    getCountryName(
      userCountryCode,
    );

  const userCountryFlag =
    getCountryFlag(
      userCountryCode,
    );

  /* ----------------------------------------------------------
  CORE STATISTICS
  ---------------------------------------------------------- */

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
      .eq('is_active', true),

    supabase
      .from('jobs')
      .select('*', {
        count: 'exact',
        head: true,
      })
      .eq('is_active', true)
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
    .eq(
      'is_active',
      true,
    )
    .limit(500);

  const uniqueActiveCompanies =
    activeCompaniesData
      ? new Set(
          activeCompaniesData
            .map(
              (job) =>
                job.company_id,
            )
            .filter(Boolean),
        ).size
      : 0;

  /* ----------------------------------------------------------
  COUNTRIES
  ---------------------------------------------------------- */

  const {
    data: countriesData,
  } = await supabase
    .from('jobs')
    .select('countries')
    .eq(
      'is_active',
      true,
    )
    .limit(500);

  const uniqueCountries =
    new Set();

  countriesData?.forEach(
    (job: any) => {
      if (
        job.countries &&
        Array.isArray(
          job.countries,
        )
      ) {
        job.countries.forEach(
          (
            country: string,
          ) =>
            uniqueCountries.add(
              country,
            ),
        );
      }
    },
  );

  /* ----------------------------------------------------------
  FINAL STATS OBJECT
  ---------------------------------------------------------- */

  const stats: Stats = {
    total_jobs:
      totalJobsResult.count ||
      0,

    active_jobs:
      totalJobsResult.count ||
      0,

    featured_jobs:
      featuredJobsCountResult.count ||
      0,

    urgent_jobs:
      urgentJobsCountResult.count ||
      0,

    total_companies:
      totalCompaniesResult.count ||
      0,

    active_companies:
      uniqueActiveCompanies,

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

  /* ==========================================================
  CATEGORIES
  ========================================================== */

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
        jobs!inner (id)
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
    (item: any) => {
      jobCountMap[
        item.category_id
      ] =
        (jobCountMap[
          item.category_id
        ] || 0) + 1;
    },
  );

  const categories: Category[] =
    allCategoriesData?.map(
      (cat: any) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        icon:
          cat.icon ||
          '📋',
        count:
          jobCountMap[
            cat.id
          ] || 0,
        is_featured:
          cat.is_featured ||
          false,
        sort_order:
          cat.sort_order ||
          0,
      }),
    ) || [];

  const displayCategories =
    categories
      .sort((a, b) => {
        if (
          a.is_featured &&
          !b.is_featured
        )
          return -1;

        if (
          !a.is_featured &&
          b.is_featured
        )
          return 1;

        return (
          (a.sort_order ||
            0) -
          (b.sort_order ||
            0)
        );
      })
      .slice(0, 10);

  /* ----------------------------------------------------------
  VERIFIED COMPANIES + JOB COUNTS
  ---------------------------------------------------------- */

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
        companiesData ||
        []
      ).map(
        async (
          company: any,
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
          (b.job_count ||
            0) -
          (a.job_count ||
            0),
      )
      .slice(0, 12);

  /* ----------------------------------------------------------
  FEATURED JOBS
  ---------------------------------------------------------- */

  const {
    data: featuredJobs,
  } = await supabase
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
        posted_at,
        companies (
          name,
          slug,
          logo_url
        )
      `,
    )
    .eq(
      'is_active',
      true,
    )
    .eq(
      'is_featured',
      true,
    )
    .order(
      'posted_at',
      {
        ascending:
          false,
      },
    )
    .limit(6);

  /* ----------------------------------------------------------
  HOME URL BUILDER
  ---------------------------------------------------------- */

  const buildUrl = (
    overrideParams: Record<
      string,
      string
    >,
  ) => {
    const urlParams =
      new URLSearchParams();

    if (
      params.category
    ) {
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

  return (
    <main className="min-h-screen">
      {/* =====================================================
      PREMIUM BACKGROUND
      ===================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-260px] h-[600px] w-[1000px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[150px]" />

        <div className="absolute -left-48 top-[420px] h-[420px] w-[420px] rounded-full bg-primary/[0.045] blur-[130px]" />

        <div className="absolute -right-48 top-[700px] h-[420px] w-[420px] rounded-full bg-blue-500/[0.04] blur-[130px]" />
      </div>

      {/* =====================================================
      TOP ANNOUNCEMENT
      ===================================================== */}

      <div className="border-b border-primary/10 bg-primary/[0.035] px-4 py-2.5 text-center lg:px-8 lg:py-3">
        <span className="mr-2 inline-flex rounded-md bg-primary px-2 py-0.5 text-xs font-black uppercase tracking-wider text-primary-foreground lg:px-2.5">
          Live
        </span>

        <span className="text-xs font-bold text-muted-foreground sm:text-sm lg:text-sm">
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

      {/* =====================================================
      MAIN HERO / SEARCH AREA
      ===================================================== */}

      <div
        className="
          mx-auto max-w-5xl px-4 pb-10 pt-8
          sm:pt-10
          lg:max-w-7xl lg:px-8 lg:pb-12 lg:pt-12
          xl:px-10
        "
      >
        {/* HEADER */}

        <header
          className="
            flex items-start justify-between gap-6
            lg:grid lg:grid-cols-[1fr_auto]
            lg:items-center lg:gap-12
          "
        >
          <div className="min-w-0">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-primary lg:text-sm">
              AI TRAINING JOB BOARD
            </span>

            <h1
              className="
                mt-2 text-3xl font-black
                leading-tight tracking-[-0.035em]
                text-foreground
                sm:text-4xl
                lg:max-w-3xl
                lg:text-5xl
                lg:leading-[1.05]
                xl:text-6xl
              "
            >
              Remote AI Training &
              <br className="sm:hidden lg:block" />{' '}
              Data Annotation Jobs
            </h1>

            <p className="mt-2 text-sm font-semibold text-muted-foreground sm:text-base lg:mt-4 lg:max-w-2xl lg:text-base">
              {stats.total_jobs.toLocaleString()}{' '}
              active roles from{' '}
              {stats.active_companies}{' '}
              platforms
            </p>
          </div>

          {/* DESKTOP HERO ACTIONS */}

          <div className="hidden lg:flex lg:flex-col lg:items-end lg:gap-3">
            <Link
              href="/jobs"
              className="
                inline-flex items-center gap-2
                rounded-2xl border border-border/70
                bg-card px-5 py-3
                text-sm font-extrabold
                text-foreground
                shadow-sm
                transition-all
                hover:border-primary/30
                hover:bg-primary/5
                hover:shadow-md
              "
            >
              View all jobs
              <ArrowRight className="h-4 w-4 text-primary" />
            </Link>

            <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
              Live job feed
            </div>
          </div>

          {/* MOBILE VIEW JOB ACTION */}

          <Link
            href="/jobs"
            className="
              hidden shrink-0 items-center gap-2
              rounded-xl border border-border/70
              bg-card px-4 py-2.5
              text-xs font-extrabold
              text-foreground shadow-sm
              transition-all hover:border-primary/30
              hover:bg-primary/5
              sm:inline-flex
              lg:hidden
            "
          >
            View jobs
            <ArrowRight className="h-4 w-4 text-primary" />
          </Link>
        </header>

        {/* LOCATION */}

        <LocationBanner
          countryCode={
            userCountryCode
          }
          countryName={
            userCountryName
          }
          countryFlag={
            userCountryFlag
          }
        />

        {/* JOB TYPE TABS */}

        <div className="mt-4 flex overflow-x-auto border-b border-border/60 scrollbar-none lg:mt-7">
          {[
            ['All', ''],
            [
              'Contract',
              'contract',
            ],
            [
              'One-Time Gigs',
              'one-time-gig',
            ],
            [
              'Full-Time',
              'full-time',
            ],
          ].map(
            ([label, value]) => {
              const active =
                currentType ===
                value;

              return (
                <Link
                  key={label}
                  href={buildUrl({
                    type: value,
                    page: '1',
                  })}
                  className="
                    relative mr-6 shrink-0 pb-3
                    lg:mr-8 lg:pb-4
                  "
                >
                  <span
                    className={cn(
                      'text-xs font-black transition-colors sm:text-sm lg:text-sm',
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
                          {
                            stats.one_time_gigs
                          }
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

        {/* ===================================================
        SEARCH CONSOLE
        =================================================== */}

        <section
          className="
            mt-5 overflow-hidden
            rounded-2xl border border-border/60
            bg-card shadow-sm
            lg:mt-6 lg:rounded-3xl
            lg:shadow-[0_20px_60px_rgba(0,0,0,0.055)]
          "
        >
          <div className="p-4 sm:p-5 lg:p-7">
            {/* SEARCH */}

            <div className="flex gap-2.5 lg:gap-3">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground lg:left-4 lg:h-5 lg:w-5" />

                <div className="min-w-0">
                  <JobSearch />
                </div>
              </div>

              <Link
                href="/jobs"
                className="hidden shrink-0 sm:block"
              >
                <Button
                  variant="outline"
                  className="
                    h-10 rounded-xl
                    border-border/70 px-4
                    text-xs font-bold
                    lg:h-12 lg:rounded-2xl
                    lg:px-5 lg:text-sm
                  "
                >
                  <SlidersHorizontal className="mr-2 h-4 w-4 text-primary" />
                  Filters
                </Button>
              </Link>
            </div>

            {/* CATEGORIES */}

            <div className="mt-4 flex items-center gap-2 overflow-x-auto scrollbar-none lg:mt-6 lg:flex-wrap lg:overflow-visible">
              <span className="mr-1 flex shrink-0 items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-muted-foreground lg:mr-2">
                <Layers className="h-3.5 w-3.5 text-primary" />
                Popular
              </span>

              {displayCategories.map(
                (category) => {
                  const selected =
                    currentCategory ===
                    category.slug;

                  return (
                    <Link
                      key={
                        category.id
                      }
                      href={buildUrl({
                        category:
                          selected
                            ? ''
                            : category.slug,
                        page: '1',
                      })}
                      className={cn(
                        'inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-all lg:rounded-xl lg:px-3.5 lg:py-2',
                        selected
                          ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                          : 'border-border/60 bg-background text-foreground hover:border-primary/30 hover:bg-primary/5',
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
                            ? 'bg-primary-foreground/15 text-primary-foreground'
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

            {/* PLATFORM STRIP */}

            <div className="mt-4 border-t border-border/50 pt-3.5 lg:mt-6 lg:pt-5">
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

              <div className="flex gap-2 overflow-x-auto scrollbar-none lg:grid lg:grid-cols-4 lg:gap-2.5 lg:overflow-visible xl:grid-cols-6">
                {companies.map(
                  (
                    company: any,
                  ) => (
                    <Link
                      key={
                        company.id
                      }
                      href={`/companies/${company.slug}`}
                      className="
                        group flex shrink-0
                        items-center gap-2
                        rounded-lg border
                        border-border/60
                        bg-background px-3 py-1.5
                        transition-all
                        hover:border-primary/30
                        hover:bg-primary/5
                        lg:min-w-0
                        lg:rounded-xl
                        lg:px-3.5
                        lg:py-2
                      "
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md border border-primary/10 bg-primary/5 text-xs font-black text-primary lg:h-7 lg:w-7">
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

                      <span className="min-w-0 truncate text-xs font-extrabold text-foreground group-hover:text-primary">
                        {
                          company.name
                        }
                      </span>

                      {company.is_verified && (
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                      )}

                      <span className="ml-auto rounded bg-muted px-1.5 py-0.5 text-[10px] font-black text-muted-foreground">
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

        {/* DESKTOP QUICK STATS */}

        <div className="mt-5 hidden grid-cols-4 gap-3 lg:grid">
          {[
            {
              icon: Briefcase,
              value:
                stats.total_jobs,
              label:
                'Active Jobs',
            },
            {
              icon: Building2,
              value:
                stats.active_companies,
              label:
                'Platforms',
            },
            {
              icon: Globe,
              value:
                stats.remote_jobs,
              label:
                'Remote Roles',
            },
            {
              icon: Zap,
              value:
                stats.one_time_gigs,
              label:
                'One-Time Gigs',
            },
          ].map(
            ({
              icon: Icon,
              value,
              label,
            }) => (
              <div
                key={label}
                className="
                  flex items-center gap-3
                  rounded-2xl border
                  border-border/60
                  bg-card px-4 py-3.5
                  shadow-sm
                "
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  <div className="text-lg font-black tracking-tight text-foreground">
                    {value.toLocaleString()}
                  </div>

                  <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                    {label}
                  </div>
                </div>
              </div>
            ),
          )}
        </div>
      </div>

      {/* =====================================================
      TALENT POOL
      ===================================================== */}

      <TalentPoolTeaser
        count={
          stats.talent_pool_count
        }
      />

      {/* =====================================================
      FEATURED JOBS
      ===================================================== */}

      {featuredJobs &&
        featuredJobs.length >
          0 && (
          <section className="border-b border-border/50 bg-muted/[0.14]">
            <div
              className="
                mx-auto max-w-5xl px-4 py-8
                lg:max-w-7xl lg:px-8 lg:py-12
                xl:px-10
              "
            >
              <div className="mb-4 flex items-center justify-between lg:mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-primary lg:h-11 lg:w-11 lg:rounded-xl">
                    <Star className="h-4 w-4 fill-current lg:h-5 lg:w-5" />
                  </div>

                  <div>
                    <h2 className="text-base font-black tracking-tight sm:text-lg lg:text-xl">
                      Featured Roles
                    </h2>

                    <p className="text-xs font-semibold text-muted-foreground">
                      Hand-picked opportunities
                    </p>
                  </div>
                </div>

                <Link
                  href="/jobs?featured=true"
                  className="flex items-center gap-1 text-xs font-extrabold text-primary hover:underline"
                >
                  View all
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {featuredJobs
                  .slice(0, 3)
                  .map(
                    (
                      job: any,
                    ) => (
                      <Link
                        key={
                          job.id
                        }
                        href={`/jobs/${job.slug}`}
                        className="group"
                      >
                        <article
                          className="
                            relative h-full
                            overflow-hidden
                            rounded-2xl
                            border border-border/60
                            bg-card p-4
                            transition-all
                            hover:border-primary/35
                            hover:shadow-lg
                            hover:shadow-primary/5
                            lg:rounded-3xl
                            lg:p-5
                            lg:hover:-translate-y-1
                          "
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40 text-sm font-black text-primary lg:h-11 lg:w-11 lg:rounded-xl">
                                {job.companies
                                  ?.logo_url ? (
                                  <img
                                    src={
                                      job
                                        .companies
                                        .logo_url
                                    }
                                    alt={
                                      job
                                        .companies
                                        .name ||
                                      'Company'
                                    }
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  job.companies?.name
                                    ?.charAt(
                                      0,
                                    )
                                    ?.toUpperCase() ||
                                  'C'
                                )}
                              </div>

                              <div className="min-w-0">
                                <h3 className="line-clamp-2 text-sm font-black leading-tight group-hover:text-primary lg:text-base">
                                  {
                                    job.title
                                  }
                                </h3>

                                <p className="mt-0.5 truncate text-xs font-bold text-muted-foreground">
                                  {job
                                    .companies
                                    ?.name ||
                                    'Partner Company'}
                                </p>
                              </div>
                            </div>

                            <Badge className="shrink-0 rounded-md border-primary/15 bg-primary/10 px-2 py-0.5 text-[10px] font-black text-primary">
                              Featured
                            </Badge>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3 lg:mt-5 lg:pt-4">
                            <span className="text-xs font-bold text-muted-foreground">
                              {job.is_remote
                                ? '🌍 Remote'
                                : `📍 ${
                                    job.location ||
                                    'On-site'
                                  }`}
                            </span>

                            {job.salary_min !=
                              null &&
                            job.salary_max !=
                              null ? (
                              <span className="text-xs font-black text-primary">
                                {formatSalary(
                                  job.salary_currency,
                                  job.salary_min,
                                  job.salary_max,
                                  job.salary_type,
                                )}
                              </span>
                            ) : (
                              <span className="text-xs font-semibold text-muted-foreground">
                                Competitive
                              </span>
                            )}
                          </div>
                        </article>
                      </Link>
                    ),
                  )}
              </div>
            </div>
          </section>
        )}

      {/* =====================================================
      MAIN PRODUCTION FEED
      ===================================================== */}

      <section className="py-8 lg:py-12">
        <div
          className="
            mx-auto max-w-5xl px-4
            lg:max-w-7xl lg:px-8
            xl:px-10
          "
        >
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-10">
            {/* MAIN FEED */}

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
                />
              </Suspense>
            </div>

            {/* DESKTOP SIDEBAR */}

            <aside className="hidden lg:block">
              <div className="sticky top-6 space-y-4">
                <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Sparkles className="h-4 w-4" />
                    </div>

                    <h3 className="text-sm font-black">
                      AI Seeker
                    </h3>
                  </div>

                  <p className="text-xs font-medium leading-relaxed text-muted-foreground">
                    Find AI training, evaluation, data annotation and expert opportunities from leading platforms.
                  </p>

                  <Link
                    href="/jobs"
                    className="
                      mt-4 flex items-center
                      justify-center gap-2
                      rounded-xl bg-primary
                      px-4 py-2.5
                      text-xs font-black
                      text-primary-foreground
                      shadow-sm shadow-primary/20
                      transition-all
                      hover:shadow-md
                    "
                  >
                    Explore jobs
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-black">
                      Job Snapshot
                    </h3>

                    <Briefcase className="h-4 w-4 text-primary" />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground">
                        Active jobs
                      </span>

                      <span className="text-sm font-black text-foreground">
                        {stats.total_jobs.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground">
                        Remote roles
                      </span>

                      <span className="text-sm font-black text-foreground">
                        {stats.remote_jobs.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground">
                        Platforms
                      </span>

                      <span className="text-sm font-black text-foreground">
                        {stats.active_companies.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground">
                        New today
                      </span>

                      <span className="text-sm font-black text-emerald-500">
                        {stats.new_jobs_today.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />

                    <span className="text-xs font-black uppercase tracking-wider text-primary">
                      Trusted discovery
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground">
                    Browse opportunities designed around AI work and remote talent.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* =====================================================
      STATS
      ===================================================== */}

      <section className="border-t border-border/50 bg-muted/[0.12]">
        <div
          className="
            mx-auto max-w-5xl px-4 py-10
            lg:max-w-7xl lg:px-8 lg:py-14
            xl:px-10
          "
        >
          <div className="mb-7 hidden lg:block">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-primary">
              MARKETPLACE SNAPSHOT
            </span>

            <h2 className="mt-1.5 text-2xl font-black tracking-tight">
              AI work happening right now
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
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
                  key={label}
                  className="
                    rounded-2xl
                    border border-border/60
                    bg-card p-5
                    text-center
                    lg:rounded-3xl
                    lg:p-7
                    lg:text-left
                    lg:transition-all
                    lg:hover:-translate-y-1
                    lg:hover:shadow-lg
                  "
                >
                  <div className="mx-auto mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary lg:mx-0 lg:mb-5 lg:h-11 lg:w-11 lg:rounded-2xl">
                    <Icon className="h-4 w-4 lg:h-5 lg:w-5" />
                  </div>

                  <div className="text-2xl font-black tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                    {value.toLocaleString()}
                  </div>

                  <div className="mt-1 text-xs font-black uppercase tracking-wider text-muted-foreground lg:mt-2">
                    {label}
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
      VALUE PROPOSITION
      ===================================================== */}

      <section className="border-t border-border/50">
        <div
          className="
            mx-auto max-w-5xl px-4 py-10
            lg:max-w-7xl lg:px-8 lg:py-14
            xl:px-10
          "
        >
          <div className="mb-6 text-center lg:mb-10">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-primary">
              WHY USE AI SEEKER
            </span>

            <h2 className="mt-1.5 text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
              Built for the modern AI workforce
            </h2>

            <p className="mx-auto mt-2 max-w-xl text-xs font-medium leading-relaxed text-muted-foreground sm:text-sm lg:max-w-2xl lg:text-base">
              One focused place to discover verified AI training, data annotation, evaluation, and expert opportunities.
            </p>
          </div>

          <div className="grid gap-3.5 md:grid-cols-3 lg:gap-5">
            {[
              {
                icon: Globe,
                title:
                  'Location-aware discovery',
                text:
                  'Find opportunities based on regional eligibility and where you can actually work.',
              },
              {
                icon: Shield,
                title:
                  'Verified employers',
                text:
                  'Discover listings from vetted companies and established AI platforms.',
              },
              {
                icon: Zap,
                title:
                  'Fresh opportunities',
                text:
                  'Our job feed continuously surfaces new roles from multiple AI networks.',
              },
            ].map(
              ({
                icon: Icon,
                title,
                text,
              }) => (
                <div
                  key={title}
                  className="
                    rounded-2xl
                    border border-border/60
                    bg-card p-6
                    lg:rounded-3xl
                    lg:p-7
                    lg:transition-all
                    lg:hover:-translate-y-1
                    lg:hover:border-primary/25
                    lg:hover:shadow-xl
                  "
                >
                  <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary lg:h-12 lg:w-12 lg:rounded-2xl">
                    <Icon className="h-5 w-5 lg:h-6 lg:w-6" />
                  </div>

                  <h3 className="text-base font-black lg:text-lg">
                    {title}
                  </h3>

                  <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground sm:text-sm">
                    {text}
                  </p>
                </div>
              ),
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 border-t border-border/50 pt-6 text-xs font-bold text-muted-foreground sm:text-sm lg:mt-10 lg:pt-8">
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
              {stats.total_users.toLocaleString()}+
              Community
            </span>
          </div>
        </div>
      </section>

      {/* =====================================================
      NEWSLETTER
      ===================================================== */}

      <section className="border-t border-border/50">
        <div
          className="
            mx-auto max-w-5xl px-4 py-10
            lg:max-w-7xl lg:px-8 lg:py-14
            xl:px-10
          "
        >
          <div
            className="
              overflow-hidden rounded-2xl
              border border-primary/15
              bg-primary/[0.04]
              p-6
              sm:p-8
              lg:rounded-3xl
              lg:p-10
            "
          >
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between lg:gap-12">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-primary">
                  <Mail className="h-3.5 w-3.5" />
                  AI Intelligence Dispatch
                </div>

                <h2 className="text-xl font-black tracking-tight sm:text-2xl lg:text-3xl">
                  Get high-paying AI jobs in your inbox
                </h2>

                <p className="mt-1.5 text-xs font-medium leading-relaxed text-muted-foreground sm:text-sm lg:text-base">
                  New opportunities, salary insights, and useful AI job resources delivered directly to you.
                </p>
              </div>

              <div className="flex w-full max-w-md gap-2.5 lg:max-w-lg">
                <input
                  type="email"
                  placeholder="name@domain.com"
                  aria-label="Email address"
                  className="
                    h-11 min-w-0 flex-1
                    rounded-xl border border-border/70
                    bg-background px-4
                    text-xs font-semibold
                    text-foreground outline-none
                    transition-all
                    placeholder:text-muted-foreground
                    focus:border-primary
                    focus:ring-2
                    focus:ring-primary/10
                    sm:text-sm
                    lg:h-12 lg:rounded-2xl
                  "
                />

                <Button
                  className="
                    h-11 shrink-0
                    rounded-xl bg-primary
                    px-5 text-xs font-black
                    shadow-md shadow-primary/20
                    sm:text-sm
                    lg:h-12 lg:rounded-2xl
                  "
                >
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
