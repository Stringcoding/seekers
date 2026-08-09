// app/page.tsx

import { createClient } from '@/lib/supabase/server';
import { JobSearch } from '@/components/jobs/job-search';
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
  DollarSign,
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
  Zap,
} from 'lucide-react';

import Link from 'next/link';
import { Suspense } from 'react';

export const revalidate = 300;

/* ============================================================
   TYPES
============================================================ */

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  count: number;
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

const getSalarySuffix = (
  salaryType?: string | null,
): string => {
  if (!salaryType) return '';
  return SALARY_TYPE_SUFFIX[salaryType] || '';
};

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
    <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-primary/15 bg-primary/[0.04] p-4 transition-all duration-300 hover:border-primary/30 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary">
          <MapPin className="h-4.5 w-4.5" />
        </div>

        <div>
          <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
            Jobs detected for
          </span>

          <span className="mt-0.5 flex items-center gap-1.5 text-sm font-extrabold text-foreground sm:text-[15px]">
            <span className="text-base">
              {countryFlag}
            </span>
            {countryName}
          </span>
        </div>
      </div>

      <Link
        href="/jobs"
        className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-primary/20 bg-background/70 px-3.5 py-2 text-[11px] font-bold text-primary transition-all hover:border-primary/40 hover:bg-primary/10 sm:self-auto"
      >
        <Globe className="h-3.5 w-3.5" />
        Browse all locations
      </Link>
    </div>
  );
}

/* ============================================================
   LOADING SKELETON
============================================================ */

function JobFeedSkeleton() {
  return (
    <div className="space-y-3 py-2">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="space-y-2">
          <div className="h-6 w-32 animate-pulse rounded-lg bg-muted" />
          <div className="h-3.5 w-48 animate-pulse rounded-md bg-muted/70" />
        </div>

        <div className="h-9 w-28 animate-pulse rounded-xl bg-muted" />
      </div>

      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="h-36 animate-pulse rounded-2xl border border-border/50 bg-card"
        />
      ))}
    </div>
  );
}

/* ============================================================
   TALENT POOL
============================================================ */

function TalentPoolTeaser({
  count,
}: {
  count: number;
}) {
  return (
    <section className="border-y border-border/50 bg-muted/[0.18]">
      <div className="mx-auto max-w-5xl px-4 py-5">
        <div className="flex flex-col gap-4 rounded-2xl border border-primary/15 bg-primary/[0.035] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary">
              <UserPlus className="h-5 w-5" />
            </div>

            <div>
              <h3 className="text-[15px] font-extrabold text-foreground">
                Join the AI Talent Pool
              </h3>

              <p className="mt-0.5 text-[12px] text-muted-foreground">
                <span className="font-extrabold text-primary">
                  {count}+
                </span>{' '}
                AI specialists already discovered by employers.
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Link href="/talent-pool">
              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-xl border-border/70 px-3.5 text-[11px] font-bold"
              >
                Browse Talent
              </Button>
            </Link>

            <Link href="/dashboard/talent-pool">
              <Button
                size="sm"
                className="h-9 rounded-xl bg-primary px-4 text-[11px] font-bold shadow-md shadow-primary/20"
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
  searchParams?: Promise<any> | any;
  newJobsToday: number;
}) {
  const params = (await searchParams) || {};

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

  const parsedPage = parseInt(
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
      {
        count: 'exact',
      },
    )
    .eq('is_active', true);

  /* CATEGORY */

  if (currentCategory) {
    const { data: matchedCat } =
      await supabase
        .from('categories')
        .select('id')
        .eq(
          'slug',
          currentCategory,
        )
        .single();

    if (matchedCat) {
      const {
        data: categoryJobs,
      } = await supabase
        .from('job_categories')
        .select('job_id')
        .eq(
          'category_id',
          matchedCat.id,
        );

      const jobIds =
        categoryJobs?.map(
          (job) => job.job_id,
        ) || [];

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
            'none',
          );
      }
    } else {
      jobsQuery =
        jobsQuery.eq(
          'id',
          'none',
        );
    }
  }

  /* TYPE */

  if (currentType) {
    jobsQuery =
      jobsQuery.eq(
        'employment_type',
        currentType,
      );
  }

  /* SEARCH */

  if (currentQuery) {
    jobsQuery =
      jobsQuery.or(
        `title.ilike.%${currentQuery}%,description.ilike.%${currentQuery}%`,
      );
  }

  /* SORT */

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

  /* PAGINATION */

  const ITEMS_PER_PAGE =
    7;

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

  const {
    data: jobsList,
    count: totalFilteredJobs,
  } =
    await jobsQuery;

  const totalPages =
    Math.ceil(
      (totalFilteredJobs ||
        0) /
        ITEMS_PER_PAGE,
    );

  /* URL BUILDER */

  const buildUrl = (
    overrideParams: Record<
      string,
      string
    >,
  ) => {
    const urlParams =
      new URLSearchParams();

    if (currentCategory)
      urlParams.set(
        'category',
        currentCategory,
      );

    if (currentType)
      urlParams.set(
        'type',
        currentType,
      );

    if (currentQuery)
      urlParams.set(
        'q',
        currentQuery,
      );

    if (currentSort)
      urlParams.set(
        'sort',
        currentSort,
      );

    if (currentRemote)
      urlParams.set(
        'remote',
        currentRemote,
      );

    if (currentCountry)
      urlParams.set(
        'country',
        currentCountry,
      );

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

    return `/?${urlParams.toString()}`;
  };

  return (
    <div className="mt-6 space-y-4">

      {/* FEED HEADER */}

      <div className="flex flex-col gap-3 border-b border-border/50 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-foreground sm:text-2xl">
              Active Jobs
            </h2>

            <Badge className="rounded-lg border-primary/15 bg-primary/10 px-2 py-0.5 text-[10px] font-extrabold text-primary">
              {totalFilteredJobs ||
                0}
            </Badge>
          </div>

          <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground sm:text-xs">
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
                  'rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition-all sm:px-3 sm:text-xs',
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

      {jobsList &&
      jobsList.length >
        0 ? (
        <div className="space-y-3">
          {jobsList.map(
            (job: any) => (
              <Link
                key={job.id}
                href={`/jobs/${job.slug}`}
                className="block"
              >
                <article className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-4 transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 sm:p-5">

                  <div className="absolute inset-y-0 left-0 w-1 bg-primary opacity-0 transition-opacity group-hover:opacity-100" />

                  <div className="flex items-start justify-between gap-3 pl-1">

                    <div className="flex min-w-0 gap-3">

                      {/* LOGO */}

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted/40 text-base font-black text-primary sm:h-11 sm:w-11">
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
                          job
                            .companies
                            ?.name
                            ?.charAt(
                              0,
                            )
                            ?.toUpperCase() ||
                          'C'
                        )}
                      </div>

                      {/* DETAILS */}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">

                          <h3 className="line-clamp-2 text-sm font-black leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-[15px]">
                            {
                              job.title
                            }
                          </h3>

                          {job.is_featured && (
                            <Badge className="rounded-md border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-black text-amber-500">
                              Featured
                            </Badge>
                          )}

                          {job.is_urgent && (
                            <Badge className="rounded-md border-red-500/20 bg-red-500/10 px-1.5 py-0.5 text-[9px] font-black text-red-500">
                              Urgent
                            </Badge>
                          )}
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-muted-foreground sm:text-xs">
                          <Building2 className="h-3 w-3 text-primary/70" />

                          <span className="font-bold text-foreground">
                            {job
                              .companies
                              ?.name ||
                              'Partner Company'}
                          </span>

                          {job
                            .companies
                            ?.is_verified && (
                            <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* SALARY */}

                    <div className="hidden shrink-0 text-right sm:block">
                      {job.salary_min !=
                        null &&
                      job.salary_max !=
                        null ? (
                        <>
                          <div className="text-xs font-black text-primary">
                            {job.salary_currency ||
                              '$'}{' '}
                            {job.salary_min.toLocaleString()}{' '}
                            -{' '}
                            {job.salary_max.toLocaleString()}
                            {job.salary_type && (
                              <span className="ml-1 text-[10px] font-medium text-muted-foreground">
                                {getSalarySuffix(
                                  job.salary_type,
                                )}
                              </span>
                            )}
                          </div>

                          <span className="text-[10px] font-semibold text-muted-foreground">
                            Compensation
                          </span>
                        </>
                      ) : (
                        <span className="text-[11px] font-bold text-muted-foreground">
                          Competitive
                        </span>
                      )}
                    </div>
                  </div>

                  {/* BADGES */}

                  <div className="mt-3 flex flex-wrap gap-1.5 pl-1">
                    <span className="inline-flex items-center gap-1 rounded-xl border border-primary/15 bg-primary/5 px-2.5 py-1.5 text-[10px] font-extrabold text-primary">
                      {job.is_remote
                        ? '🌍 Remote'
                        : `📍 ${
                            job.location ||
                            'On-site'
                          }`}
                    </span>

                    <span className="inline-flex items-center rounded-xl border border-border/70 bg-muted/30 px-2.5 py-1.5 text-[10px] font-extrabold capitalize text-muted-foreground">
                      💼{' '}
                      {job.employment_type?.replace(
                        /-/g,
                        ' ',
                      ) ||
                        'Contract'}
                    </span>

                    {job.salary_min !=
                      null &&
                    job.salary_max !=
                      null && (
                      <span className="inline-flex items-center gap-1 rounded-xl border border-blue-500/15 bg-blue-500/5 px-2.5 py-1.5 text-[10px] font-extrabold text-blue-500 sm:hidden">
                        <DollarSign className="h-3 w-3" />

                        {job.salary_currency ||
                          '$'}{' '}
                        {job.salary_min.toLocaleString()}{' '}
                        -{' '}
                        {job.salary_max.toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* FOOTER */}

                  <div className="mt-3 flex items-center justify-between border-t border-border/40 pt-3">
                    <span className="text-[10px] font-semibold text-muted-foreground">
                      {job.posted_at
                        ? new Date(
                            job.posted_at,
                          ).toLocaleDateString()
                        : ''}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-primary sm:text-[11px]">
                      View & Apply
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              </Link>
            ),
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-border/60 bg-card p-10 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Search className="h-5 w-5" />
          </div>

          <h3 className="text-base font-black">
            No matching jobs
          </h3>

          <p className="mx-auto mt-1.5 max-w-md text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
            We couldn't find positions
            matching your current
            filters. Try changing your
            search, category, or job type.
          </p>

          <Link
            href="/"
            className="mt-5 inline-flex"
          >
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl text-[11px] font-bold"
            >
              Reset filters
            </Button>
          </Link>
        </div>
      )}

      {/* PAGINATION */}

      {totalPages > 1 && (
        <div className="flex flex-col gap-3 border-t border-border/50 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] font-semibold text-muted-foreground">
            Page{' '}
            <span className="font-extrabold text-foreground">
              {currentPage}
            </span>{' '}
            of{' '}
            <span className="font-extrabold text-foreground">
              {totalPages}
            </span>
          </p>

          <div className="flex items-center gap-1.5">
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
                'rounded-lg border px-3 py-2 text-[11px] font-bold transition-all',
                currentPage <= 1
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
              (_, i) => {
                let pageNum: number;

                if (
                  totalPages <=
                  5
                ) {
                  pageNum =
                    i + 1;
                } else if (
                  currentPage <=
                  3
                ) {
                  pageNum =
                    i + 1;
                } else if (
                  currentPage >=
                  totalPages -
                    2
                ) {
                  pageNum =
                    totalPages -
                    4 +
                    i;
                } else {
                  pageNum =
                    currentPage -
                    2 +
                    i;
                }

                return (
                  <Link
                    key={
                      pageNum
                    }
                    href={buildUrl(
                      {
                        page: String(
                          pageNum,
                        ),
                      },
                    )}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg border text-[11px] font-black transition-all',
                      currentPage ===
                        pageNum
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                        : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5',
                    )}
                  >
                    {
                      pageNum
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
                'rounded-lg border px-3 py-2 text-[11px] font-bold transition-all',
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
}: {
  searchParams?: Promise<any> | any;
}) {
  const params =
    (await searchParams) || {};

  const currentCategory =
    params.category || '';

  const currentType =
    params.type || '';

  const supabase =
    await createClient();

  /* USER COUNTRY */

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

  /* STATS */

  const {
    count: totalJobsCount,
  } = await supabase
    .from('jobs')
    .select('*', {
      count: 'exact',
      head: true,
    })
    .eq(
      'is_active',
      true,
    );

  const {
    count: featuredJobsCount,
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
      'is_featured',
      true,
    );

  const {
    count: urgentJobsCount,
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
      'is_urgent',
      true,
    );

  const {
    count: remoteJobsCount,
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
      'is_remote',
      true,
    );

  const {
    count: oneTimeGigsCount,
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
      'employment_type',
      'one-time-gig',
    );

  const today =
    new Date();

  today.setHours(
    0,
    0,
    0,
    0,
  );

  const {
    count: newJobsToday,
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
    .gte(
      'posted_at',
      today.toISOString(),
    );

  const {
    count: totalCompaniesCount,
  } = await supabase
    .from('companies')
    .select('*', {
      count: 'exact',
      head: true,
    });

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
          activeCompaniesData.map(
            (j) =>
              j.company_id,
          ),
        ).size
      : 0;

  const {
    count: totalApplicationsCount,
  } =
    await supabase
      .from('applications')
      .select('*', {
        count: 'exact',
        head: true,
      });

  const {
    count: totalUsersCount,
  } =
    await supabase
      .from('profiles')
      .select('*', {
        count: 'exact',
        head: true,
      });

  const {
    data: countriesData,
  } =
    await supabase
      .from('jobs')
      .select('countries')
      .eq(
        'is_active',
        true,
      )
      .limit(500);

  const uniqueCountries =
    new Set<string>();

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

  const {
    count: talentPoolCount,
  } =
    await supabase
      .from(
        'talent_pool_entries',
      )
      .select('*', {
        count: 'exact',
        head: true,
      })
      .eq(
        'is_active',
        true,
      );

  const stats: Stats = {
    total_jobs:
      totalJobsCount || 0,
    active_jobs:
      totalJobsCount || 0,
    featured_jobs:
      featuredJobsCount || 0,
    urgent_jobs:
      urgentJobsCount || 0,
    total_companies:
      totalCompaniesCount || 0,
    active_companies:
      uniqueActiveCompanies ||
      0,
    total_applications:
      totalApplicationsCount ||
      0,
    total_users:
      totalUsersCount || 0,
    new_jobs_today:
      newJobsToday || 0,
    one_time_gigs:
      oneTimeGigsCount || 0,
    remote_jobs:
      remoteJobsCount || 0,
    countries:
      uniqueCountries.size ||
      0,
    talent_pool_count:
      talentPoolCount || 0,
  };

  /* CATEGORIES */

  const {
    data: categoryData,
  } =
    await supabase
      .from(
        'job_categories',
      )
      .select(
        `
          category_id,
          categories (
            id,
            name,
            slug,
            icon,
            is_active
          )
        `,
      );

  const categoryCounts: Record<
    string,
    number
  > = {};

  const categoryMap: Record<
    string,
    Category
  > = {};

  if (categoryData) {
    categoryData.forEach(
      (item: any) => {
        const cat =
          item.categories;

        if (
          cat &&
          cat.is_active !==
            false
        ) {
          const catId =
            cat.id;

          categoryCounts[
            catId
          ] =
            (categoryCounts[
              catId
            ] || 0) + 1;

          if (
            !categoryMap[
              catId
            ]
          ) {
            categoryMap[
              catId
            ] = {
              id: cat.id,
              name: cat.name,
              slug: cat.slug,
              icon:
                cat.icon ||
                '📋',
              count: 0,
            };
          }
        }
      },
    );
  }

  Object.entries(
    categoryCounts,
  ).forEach(
    ([id, count]) => {
      if (
        categoryMap[id]
      ) {
        categoryMap[
          id
        ].count = count;
      }
    },
  );

  const categories =
    Object.values(
      categoryMap,
    )
      .sort(
        (a, b) =>
          b.count -
          a.count,
      )
      .slice(0, 10);

  /* COMPANIES */

  const {
    data: companiesData,
  } =
    await supabase
      .from('companies')
      .select(
        'id, name, slug, logo_url, is_verified',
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
              );

          return {
            ...company,
            job_count:
              count ||
              0,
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

  /* FEATURED JOBS */

  const {
    data: featuredJobs,
  } =
    await supabase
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

  /* URL */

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

    return `/?${urlParams.toString()}`;
  };

  return (
    <main className="min-h-screen overflow-hidden bg-background font-sans text-foreground">

      {/* TOP BANNER */}

      <div className="border-b border-primary/10 bg-primary/[0.035] px-4 py-2 text-center">
        <span className="mr-2 inline-flex rounded-md bg-primary px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-primary-foreground">
          Live
        </span>

        <span className="text-[11px] font-bold text-muted-foreground sm:text-xs">
          {stats.new_jobs_today >
          0
            ? `${stats.new_jobs_today} new AI opportunities were posted today.`
            : 'Discover verified remote AI opportunities.'}
        </span>

        <Link
          href="/jobs"
          className="ml-2 text-[11px] font-extrabold text-primary hover:underline sm:text-xs"
        >
          Explore jobs
        </Link>
      </div>

      <div className="mx-auto max-w-4xl px-4 pt-6 pb-12">

        {/* HEADER */}

        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-primary">
            AI TRAINING JOB BOARD
          </span>

          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Remote AI Training &
            Data Annotation Jobs
          </h1>

          <p className="text-[11px] font-semibold text-muted-foreground sm:text-xs">
            {stats.total_jobs.toLocaleString()}{' '}
            active roles from{' '}
            {stats.active_companies}{' '}
            platforms
          </p>
        </div>

        {/* TABS */}

        <div className="mt-6 flex overflow-x-auto border-b border-border/60 scrollbar-none">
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
              'One-Time Gigs',
              'one-time-gig',
            ],
            [
              'Full-Time',
              'full-time',
            ],
          ].map(
            ([
              label,
              value,
            ]) => {
              const active =
                currentType ===
                value;

              return (
                <Link
                  key={label}
                  href={buildUrl(
                    {
                      type: value,
                    },
                  )}
                  className="relative mr-6 shrink-0 pb-3"
                >
                  <span
                    className={cn(
                      'text-[11px] font-extrabold transition-colors sm:text-xs',
                      active
                        ? 'text-primary'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {label}

                    {value ===
                      'one-time-gig' && (
                      <span className="ml-1 text-[10px] font-black uppercase text-amber-500">
                        NEW
                      </span>
                    )}
                  </span>

                  {active && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary" />
                  )}
                </Link>
              );
            },
          )}
        </div>

        {/* SEARCH */}

        <div className="mt-4 flex gap-2">
          <div className="relative flex-1 min-w-0">
            <JobSearch />
          </div>

          <Link
            href="/jobs"
            className="shrink-0"
          >
            <Button
              variant="outline"
              className="hidden h-11 rounded-xl border-border/70 bg-card px-3.5 text-[11px] font-bold sm:flex"
            >
              <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5 text-primary" />
              Filters
            </Button>
          </Link>
        </div>

        {/* POPULAR CATEGORIES */}

        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="shrink-0 text-[11px] font-bold text-muted-foreground">
            Popular:
          </span>

          {categories.map(
            (cat) => {
              const active =
                currentCategory ===
                cat.slug;

              return (
                <Link
                  key={cat.id}
                  href={buildUrl(
                    {
                      category:
                        active
                          ? ''
                          : cat.slug,
                      page: '1',
                    },
                  )}
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-all',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border/80 bg-card hover:border-primary/40 hover:bg-primary/5',
                  )}
                >
                  <span className="text-sm">
                    {cat.icon ||
                      '📋'}
                  </span>

                  <span>
                    {cat.name}
                  </span>

                  <span
                    className={cn(
                      'rounded-md px-1.5 py-0.5 text-[9px] font-black',
                      active
                        ? 'bg-primary-foreground/15 text-primary-foreground'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {
                      cat.count
                    }
                  </span>
                </Link>
              );
            },
          )}
        </div>

        {/* PLATFORMS */}

        <div className="mt-3 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {companies.map(
            (company: any) => (
              <Link
                key={
                  company.id
                }
                href={`/companies/${company.slug}`}
                className="flex shrink-0 items-center gap-2 rounded-xl border border-border/70 bg-card px-3 py-2 text-[11px] font-extrabold shadow-sm transition-all hover:border-primary/30 hover:bg-primary/5"
              >
                <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-lg border border-primary/10 bg-primary/5 text-[9px] font-black text-primary">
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

                <span>
                  {
                    company.name
                  }
                </span>

                {company.is_verified && (
                  <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />
                )}

                <span className="rounded-md bg-muted px-1.5 py-0.5 text-[9px] font-black text-muted-foreground">
                  {
                    company.job_count
                  }
                </span>
              </Link>
            ),
          )}
        </div>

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
      </div>

      {/* TALENT POOL */}

      <TalentPoolTeaser
        count={
          stats.talent_pool_count
        }
      />

      {/* FEATURED JOBS */}

      {featuredJobs &&
        featuredJobs.length >
          0 && (
          <section className="border-b border-border/50 bg-muted/[0.14]">
            <div className="mx-auto max-w-4xl px-4 py-6">

              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/15 bg-amber-500/10 text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-current" />
                  </div>

                  <div>
                    <h2 className="text-[15px] font-black tracking-tight">
                      Featured Roles
                    </h2>

                    <p className="text-[10px] font-semibold text-muted-foreground">
                      Hand-picked opportunities
                    </p>
                  </div>
                </div>

                <Link
                  href="/jobs?featured=true"
                  className="flex items-center gap-1 text-[10px] font-extrabold text-primary hover:underline"
                >
                  View all
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {featuredJobs
                  .slice(0, 3)
                  .map(
                    (job: any) => (
                      <Link
                        key={
                          job.id
                        }
                        href={`/jobs/${job.slug}`}
                        className="group"
                      >
                        <article className="h-full rounded-2xl border border-border/60 bg-card p-4 transition-all hover:border-primary/35 hover:shadow-lg hover:shadow-primary/5">

                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex min-w-0 items-center gap-2.5">

                              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40 text-xs font-black text-primary">
                                {job
                                  .companies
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
                                  job
                                    .companies
                                    ?.name
                                    ?.charAt(
                                      0,
                                    )
                                    ?.toUpperCase() ||
                                  'C'
                                )}
                              </div>

                              <div className="min-w-0">
                                <h3 className="line-clamp-2 text-[12px] font-black leading-tight group-hover:text-primary">
                                  {
                                    job.title
                                  }
                                </h3>

                                <p className="mt-0.5 truncate text-[10px] font-bold text-muted-foreground">
                                  {job
                                    .companies
                                    ?.name ||
                                    'Partner Company'}
                                </p>
                              </div>
                            </div>

                            <Badge className="shrink-0 rounded-md border-primary/15 bg-primary/10 px-1.5 py-0.5 text-[8px] font-black text-primary">
                              Featured
                            </Badge>
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-border/40 pt-2.5">
                            <span className="text-[10px] font-bold text-muted-foreground">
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
                              <span className="text-[10px] font-black text-primary">
                                {job.salary_currency ||
                                  '$'}{' '}
                                {job.salary_min.toLocaleString()}{' '}
                                -{' '}
                                {job.salary_max.toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-[9px] font-semibold text-muted-foreground">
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

      {/* JOB FEED */}

      <section className="py-6">
        <div className="mx-auto max-w-4xl px-4">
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
      </section>

      {/* STATS */}

      <section className="border-t border-border/50 bg-muted/[0.12]">
        <div className="mx-auto max-w-4xl px-4 py-8">

          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {[
              [
                stats.total_jobs,
                'Active Jobs',
                Briefcase,
              ],
              [
                stats.active_companies,
                'Platforms',
                Building2,
              ],
              [
                stats.remote_jobs,
                'Remote Roles',
                Globe,
              ],
              [
                stats.one_time_gigs,
                'One-Time Gigs',
                Zap,
              ],
            ].map(
              ([
                value,
                label,
                Icon,
              ]) => (
                <div
                  key={
                    label as string
                  }
                  className="rounded-2xl border border-border/60 bg-card p-4 text-center"
                >
                  <div className="mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-3.5 w-3.5" />
                  </div>

                  <div className="text-xl font-black tracking-tight text-foreground sm:text-2xl">
                    {Number(
                      value,
                    ).toLocaleString()}
                  </div>

                  <div className="mt-0.5 text-[9px] font-black uppercase tracking-wider text-muted-foreground">
                    {label}
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* VALUE PROPOSITION */}

      <section className="border-t border-border/50">
        <div className="mx-auto max-w-4xl px-4 py-8">

          <div className="mb-5 text-center">
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-primary">
              WHY USE AI SEEKER
            </span>

            <h2 className="mt-1 text-xl font-black tracking-tight">
              Built for the modern AI workforce
            </h2>

            <p className="mx-auto mt-1.5 max-w-xl text-[11px] font-medium leading-relaxed text-muted-foreground sm:text-xs">
              One focused place to discover verified AI
              training, data annotation, evaluation, and
              expert opportunities.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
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
                  className="rounded-2xl border border-border/60 bg-card p-5"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>

                  <h3 className="text-[14px] font-black">
                    {title}
                  </h3>

                  <p className="mt-1.5 text-[11px] font-medium leading-relaxed text-muted-foreground sm:text-xs">
                    {text}
                  </p>
                </div>
              ),
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t border-border/50 pt-5 text-[10px] font-bold text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Verified Companies
            </span>

            <span className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-primary" />
              Secure Applications
            </span>

            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-primary" />
              Fresh Job Sync
            </span>

            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-primary" />
              {stats.total_users.toLocaleString()}+
              Community
            </span>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}

      <section className="border-t border-border/50">
        <div className="mx-auto max-w-4xl px-4 py-8">
          <div className="overflow-hidden rounded-2xl border border-primary/15 bg-primary/[0.04] p-5 sm:p-6">

            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

              <div className="max-w-xl">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-primary">
                  <Mail className="h-3 w-3" />
                  AI Intelligence Dispatch
                </div>

                <h2 className="text-lg font-black tracking-tight sm:text-xl">
                  Get high-paying AI jobs in your inbox
                </h2>

                <p className="mt-1 text-[11px] font-medium leading-relaxed text-muted-foreground sm:text-xs">
                  New opportunities, salary insights, and
                  useful AI job resources delivered directly
                  to you.
                </p>
              </div>

              <div className="flex w-full max-w-md gap-2">
                <input
                  type="email"
                  placeholder="name@domain.com"
                  aria-label="Email address"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-border/70 bg-background px-3.5 text-[11px] font-semibold text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10"
                />

                <Button className="h-10 shrink-0 rounded-xl bg-primary px-4 text-[11px] font-black shadow-md shadow-primary/20">
                  <Rocket className="mr-1.5 h-3.5 w-3.5" />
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