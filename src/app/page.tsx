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
  Globe,
  Layers,
  Mail,
  MapPin,
  Rocket,
  Search,
  Shield,
  SlidersHorizontal,
  Star,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';

import Link from 'next/link';
import { Suspense } from 'react';

export const revalidate = 120;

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

interface JobCompany {
  name?: string | null;
  slug?: string | null;
  logo_url?: string | null;
  is_verified?: boolean | null;
}

interface JobRow {
  id: string;
  title?: string | null;
  slug?: string | null;
  employment_type?: string | null;
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
  salary_type?: string | null;
  is_remote?: boolean | null;
  location?: string | null;
  is_featured?: boolean | null;
  is_urgent?: boolean | null;
  posted_at?: string | null;
  companies?: JobCompany | JobCompany[] | null;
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

function getSalarySuffix(value?: string | null) {
  if (!value) return '';
  return SALARY_TYPE_SUFFIX[value] || '';
}

function formatSalary(
  currency?: string | null,
  min?: number | null,
  max?: number | null,
  type?: string | null,
) {
  if (min == null && max == null) return null;

  const symbol = currency || '$';

  let text = 'Competitive';

  if (min != null && max != null) {
    text = `${symbol}${Number(min).toLocaleString()} - ${symbol}${Number(
      max,
    ).toLocaleString()}`;
  } else if (min != null) {
    text = `${symbol}${Number(min).toLocaleString()}+`;
  } else if (max != null) {
    text = `Up to ${symbol}${Number(max).toLocaleString()}`;
  }

  return (
    <>
      {text}
      {type && (
        <span className="ml-1 text-xs font-medium text-muted-foreground">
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

function getCompanyObject(
  company?: JobCompany | JobCompany[] | null,
): JobCompany | null {
  if (!company) return null;

  if (Array.isArray(company)) {
    return company[0] || null;
  }

  return company;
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
    <div className="mt-4 flex flex-col gap-2 rounded-xl border border-primary/15 bg-primary/[0.04] px-4 py-2.5 transition-all duration-300 hover:border-primary/30 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-primary">
          <MapPin className="h-3.5 w-3.5" />
        </div>

        <div>
          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
            Jobs detected for
          </span>

          <span className="mt-0 flex items-center gap-1.5 text-sm font-extrabold text-foreground">
            <span className="text-base">{countryFlag}</span>
            {countryName}
          </span>
        </div>
      </div>

      <Link
        href="/jobs"
        className="inline-flex items-center justify-center gap-1.5 self-start rounded-lg border border-primary/20 bg-background/80 px-3 py-1.5 text-[11px] font-bold text-primary transition-all hover:border-primary/40 hover:bg-primary/10 sm:self-auto"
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
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <div className="space-y-2">
          <div className="h-7 w-36 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-52 animate-pulse rounded-md bg-muted/70" />
        </div>

        <div className="h-10 w-32 animate-pulse rounded-xl bg-muted" />
      </div>

      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="h-40 animate-pulse rounded-2xl border border-border/50 bg-card"
        />
      ))}
    </div>
  );
}

/* ============================================================
   TALENT POOL
============================================================ */

function TalentPoolTeaser({ count }: { count: number }) {
  return (
    <section className="border-y border-border/50 bg-muted/[0.12]">
      <div className="mx-auto max-w-5xl px-4 py-3">
        <div className="flex flex-col gap-2 rounded-xl border border-primary/15 bg-primary/[0.035] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-primary">
              <UserPlus className="h-4 w-4" />
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-foreground">
                Join the AI Talent Pool
              </h3>

              <p className="text-[11px] font-medium text-muted-foreground">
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
                className="h-8 rounded-lg border-border/70 px-3 text-[11px] font-bold"
              >
                Browse Talent
              </Button>
            </Link>

            <Link href="/dashboard/talent-pool">
              <Button
                size="sm"
                className="h-8 rounded-lg bg-primary px-3.5 text-[11px] font-bold shadow-sm shadow-primary/20"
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
   JOB CARD
============================================================ */

function HomeJobCard({ job }: { job: any }) {
  const company = job.company || 'Partner Company';

  const categories = Array.isArray(job.category)
    ? job.category
    : ['AI Training'];

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <div className="absolute inset-y-0 left-0 w-1 bg-primary opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="flex flex-1 flex-col gap-3 p-4 pl-5 sm:p-5 sm:pl-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted/40 text-base font-black text-primary">
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={company}
                className="h-full w-full object-cover"
                onError={(event) => {
                  const target = event.currentTarget;
                  target.style.display = 'none';
                }}
              />
            ) : (
              company.charAt(0).toUpperCase() || 'C'
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="line-clamp-2 text-base font-black leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-lg">
                {job.title || 'Untitled Position'}
              </h3>

              {job.isFeatured && (
                <Badge className="shrink-0 rounded-md border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-black text-amber-500">
                  Featured
                </Badge>
              )}

              {job.isUrgent && (
                <Badge className="shrink-0 rounded-md border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[10px] font-black text-red-500">
                  Urgent
                </Badge>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground sm:text-sm">
              <Building2 className="h-3.5 w-3.5 text-primary/70" />

              <span className="font-bold text-foreground">
                {company}
              </span>

              {job.companyVerified && (
                <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />
              )}

              <span className="text-border">•</span>

              <span>{job.postedTime || 'Recently'}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-lg border border-primary/15 bg-primary/5 px-2.5 py-1 text-xs font-extrabold text-primary">
            {job.isRemote ? (
              <>
                <Globe className="h-3.5 w-3.5" />
                Remote
              </>
            ) : (
              <>
                <MapPin className="h-3.5 w-3.5" />
                {job.location || 'On-site'}
              </>
            )}
          </span>

          <span className="inline-flex items-center rounded-lg border border-border/60 bg-muted/40 px-2.5 py-1 text-xs font-extrabold capitalize text-muted-foreground">
            <Briefcase className="mr-1.5 h-3.5 w-3.5" />
            {String(job.type || 'contract').replace(/-/g, ' ')}
          </span>

          {categories.slice(0, 2).map((category: string) => (
            <span
              key={category}
              className="inline-flex items-center rounded-lg border border-border/60 bg-muted/40 px-2.5 py-1 text-xs font-extrabold text-muted-foreground"
            >
              {category}
            </span>
          ))}
        </div>

        <div className="mt-auto flex flex-col justify-between gap-3 border-t border-border/40 pt-3 sm:flex-row sm:items-center">
          <div className="flex flex-col">
            {job.salaryMin != null || job.salaryMax != null ? (
              <>
                <span className="text-base font-black text-primary sm:text-lg">
                  {job.salary}
                </span>

                <span className="text-[10px] font-medium text-muted-foreground">
                  Estimated compensation
                </span>
              </>
            ) : (
              <span className="text-sm font-bold text-muted-foreground">
                Competitive
              </span>
            )}
          </div>

          <Link href={`/jobs/${job.slug || job.id}`}>
            <Button
              size="sm"
              className="w-full cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-black text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90 sm:w-auto"
            >
              View & Apply
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   JOB FEED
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
  const currentPageRaw = Number.parseInt(params.page || '1', 10);

  const currentPage =
    Number.isFinite(currentPageRaw) && currentPageRaw > 0
      ? currentPageRaw
      : 1;

  const currentRemote = params.remote || '';
  const currentCountry = params.country || '';

  let jobsList: JobRow[] = [];
  let totalFilteredJobs = 0;

  try {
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

    /* CATEGORY */

    if (currentCategory) {
      const { data: matchedCategory } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', currentCategory)
        .maybeSingle();

      if (matchedCategory?.id) {
        const { data: categoryJobs } = await supabase
          .from('job_categories')
          .select('job_id')
          .eq('category_id', matchedCategory.id);

        const jobIds =
          categoryJobs
            ?.map((item: any) => item.job_id)
            .filter(Boolean) || [];

        if (jobIds.length > 0) {
          jobsQuery = jobsQuery.in('id', jobIds);
        } else {
          jobsQuery = jobsQuery.limit(0);
        }
      } else {
        jobsQuery = jobsQuery.limit(0);
      }
    }

    /* EMPLOYMENT TYPE */

    if (currentType) {
      jobsQuery = jobsQuery.eq(
        'employment_type',
        currentType,
      );
    }

    /* REMOTE */

    if (currentRemote === 'true') {
      jobsQuery = jobsQuery.eq('is_remote', true);
    }

    /* COUNTRY */

    if (currentCountry) {
      jobsQuery = jobsQuery.contains('countries', [
        currentCountry,
      ]);
    }

    /* SEARCH */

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

    /* SORT */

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

    /* PAGINATION */

    const ITEMS_PER_PAGE = 7;

    const from =
      (currentPage - 1) * ITEMS_PER_PAGE;

    const to =
      from + ITEMS_PER_PAGE - 1;

    jobsQuery = jobsQuery.range(from, to);

    const result = await jobsQuery;

    if (!result.error) {
      jobsList = (result.data || []) as JobRow[];
      totalFilteredJobs = result.count || 0;
    }
  } catch (error) {
    console.error(
      '[HOME] Job feed failed:',
      error,
    );

    jobsList = [];
    totalFilteredJobs = 0;
  }

  const ITEMS_PER_PAGE = 7;

  const totalPages = Math.ceil(
    totalFilteredJobs / ITEMS_PER_PAGE,
  );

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
    ).forEach(([key, value]) => {
      if (value) {
        urlParams.set(key, value);
      } else {
        urlParams.delete(key);
      }
    });

    const query =
      urlParams.toString();

    return query
      ? `/?${query}`
      : '/';
  };

  const transformedJobs =
    jobsList.map((job) => {
      const company =
        getCompanyObject(job.companies);

      const salaryMin =
        job.salary_min ?? null;

      const salaryMax =
        job.salary_max ?? null;

      const currency =
        job.salary_currency || '$';

      const salaryType =
        job.salary_type || '';

      let salary = 'Competitive';

      if (
        salaryMin != null &&
        salaryMax != null
      ) {
        salary = `${currency}${Number(
          salaryMin,
        ).toLocaleString()} - ${currency}${Number(
          salaryMax,
        ).toLocaleString()}`;
      } else if (
        salaryMin != null
      ) {
        salary = `${currency}${Number(
          salaryMin,
        ).toLocaleString()}+`;
      } else if (
        salaryMax != null
      ) {
        salary = `Up to ${currency}${Number(
          salaryMax,
        ).toLocaleString()}`;
      }

      if (salaryType) {
        salary += ` ${
          getSalarySuffix(salaryType)
        }`;
      }

      return {
        id: job.id,
        title:
          job.title ||
          'Untitled Position',
        slug: job.slug || job.id,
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
          salaryMin ??
          undefined,
        salaryMax:
          salaryMax ??
          undefined,
        salaryCurrency:
          currency,
        salaryType:
          salaryType ||
          'hourly',
        postedAt:
          job.posted_at ||
          new Date().toISOString(),
        postedTime:
          formatPostedDate(
            job.posted_at,
          ) || 'Recently',
        type:
          job.employment_type ||
          'contract',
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
      };
    });

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 border-b border-border/50 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/jobs"
            className="group flex items-center gap-2.5"
          >
            <h2 className="text-xl font-black tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-2xl">
              Active Jobs
            </h2>

            <Badge className="rounded-lg border-primary/15 bg-primary/10 px-2.5 py-0.5 text-xs font-extrabold text-primary group-hover:bg-primary/20">
              {totalFilteredJobs}
            </Badge>
          </Link>

          <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
            Real jobs from verified AI training and data
            platforms

            {newJobsToday > 0 && (
              <span className="ml-2 font-extrabold text-emerald-500">
                • {newJobsToday} new today
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-border/60 bg-card p-1">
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
                  'rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all sm:px-3.5',
                  currentSort === value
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

      {transformedJobs.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {transformedJobs.map(
            (job) => (
              <div
                key={job.id}
              >
                <HomeJobCard
                  job={job}
                />
              </div>
            ),
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-border/60 bg-card p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Search className="h-6 w-6" />
          </div>

          <h3 className="text-lg font-black text-foreground">
            No matching jobs
          </h3>

          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
            We couldn't find positions matching your
            current filters. Try changing your search,
            category, or job type.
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

      {totalPages > 1 && (
        <div className="mt-6 flex flex-col gap-4 border-t border-border/50 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">
            Showing{' '}
            <span className="font-extrabold text-foreground">
              {Math.min(
                (currentPage - 1) *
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
            </span>{' '}
            of{' '}
            <span className="font-extrabold text-foreground">
              {totalFilteredJobs}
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
              className={cn(
                'rounded-lg border px-3.5 py-2 text-xs font-bold transition-all',
                currentPage <= 1
                  ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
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
                  totalPages > 5
                ) {
                  if (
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

  /* ==========================================================
     DEFAULT SAFE VALUES
  ========================================================== */

  let userCountryCode = 'NG';
  let userCountryName = 'Nigeria';
  let userCountryFlag = '🇳🇬';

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

  let displayCategories: Category[] =
    [];

  let companies: any[] = [];

  let featuredJobs: JobRow[] = [];

  /* ==========================================================
     COUNTRY
  ========================================================== */

  try {
    const code =
      await getUserCountry();

    if (code) {
      userCountryCode = code;
      userCountryName =
        getCountryName(code) ||
        'Nigeria';
      userCountryFlag =
        getCountryFlag(code) ||
        '🌍';
    }
  } catch (error) {
    console.error(
      '[HOME] Country detection failed:',
      error,
    );
  }

  /* ==========================================================
     DATABASE
  ========================================================== */

  try {
    const supabase =
      await createClient();

    /* ========================================================
       CORE COUNTS
    ======================================================== */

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

      supabase
        .from('jobs')
        .select('*', {
          count: 'exact',
          head: true,
        })
        .eq('is_active', true)
        .gte(
          'posted_at',
          new Date(
            new Date().setHours(
              0,
              0,
              0,
              0,
            ),
          ).toISOString(),
        ),
    ]);

    const totalJobs =
      totalJobsResult.error
        ? 0
        : totalJobsResult.count ||
          0;

    const featuredCount =
      featuredJobsCountResult.error
        ? 0
        : featuredJobsCountResult.count ||
          0;

    const urgentCount =
      urgentJobsCountResult.error
        ? 0
        : urgentJobsCountResult.count ||
          0;

    const remoteCount =
      remoteJobsCountResult.error
        ? 0
        : remoteJobsCountResult.count ||
          0;

    const oneTimeCount =
      oneTimeGigsCountResult.error
        ? 0
        : oneTimeGigsCountResult.count ||
          0;

    const companiesCount =
      totalCompaniesResult.error
        ? 0
        : totalCompaniesResult.count ||
          0;

    const applicationsCount =
      totalApplicationsResult.error
        ? 0
        : totalApplicationsResult.count ||
          0;

    const usersCount =
      totalUsersResult.error
        ? 0
        : totalUsersResult.count ||
          0;

    const talentCount =
      talentPoolResult.error
        ? 0
        : talentPoolResult.count ||
          0;

    const newToday =
      newJobsTodayResult.error
        ? 0
        : newJobsTodayResult.count ||
          0;

    /* ========================================================
       ACTIVE COMPANIES
    ======================================================== */

    let activeCompanyCount =
      0;

    try {
      const {
        data: activeCompanyRows,
      } = await supabase
        .from('jobs')
        .select(
          'company_id',
        )
        .eq(
          'is_active',
          true,
        )
        .limit(1000);

      activeCompanyCount =
        new Set(
          (activeCompanyRows ||
            [])
            .map(
              (job: any) =>
                job.company_id,
            )
            .filter(Boolean),
        ).size;
    } catch {
      activeCompanyCount = 0;
    }

    /* ========================================================
       COUNTRIES
    ======================================================== */

    let countryCount = 0;

    try {
      const {
        data: countriesData,
      } = await supabase
        .from('jobs')
        .select('countries')
        .eq(
          'is_active',
          true,
        )
        .limit(1000);

      const uniqueCountries =
        new Set<string>();

      (
        countriesData || []
      ).forEach(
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
                if (
                  country
                ) {
                  uniqueCountries.add(
                    country,
                  );
                }
              },
            );
          }
        },
      );

      countryCount =
        uniqueCountries.size;
    } catch {
      countryCount = 0;
    }

    stats = {
      total_jobs:
        totalJobs,
      active_jobs:
        totalJobs,
      featured_jobs:
        featuredCount,
      urgent_jobs:
        urgentCount,
      total_companies:
        companiesCount,
      active_companies:
        activeCompanyCount,
      total_applications:
        applicationsCount,
      total_users:
        usersCount,
      new_jobs_today:
        newToday,
      one_time_gigs:
        oneTimeCount,
      remote_jobs:
        remoteCount,
      countries:
        countryCount,
      talent_pool_count:
        talentCount,
    };

    /* ========================================================
       CATEGORIES
       
       IMPORTANT:
       We deliberately DO NOT use:
       
       jobs!inner(...)
       
       here.
       
       That relationship query was one of the most likely
       causes of the server crash.
    ======================================================== */

    try {
      const {
        data: categoryRows,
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

      const categoryList =
        categoryRows || [];

      /* Get job/category mappings separately. */
      const {
        data: mappings,
      } = await supabase
        .from(
          'job_categories',
        )
        .select(
          'category_id, job_id',
        )
        .limit(5000);

      const jobIds = Array.from(
        new Set(
          (mappings || [])
            .map(
              (row: any) =>
                row.job_id,
            )
            .filter(Boolean),
        ),
      );

      const activeJobIds =
        new Set<string>();

      if (
        jobIds.length > 0
      ) {
        const {
          data: activeJobs,
        } = await supabase
          .from('jobs')
          .select('id')
          .in(
            'id',
            jobIds,
          )
          .eq(
            'is_active',
            true,
          );

        (
          activeJobs || []
        ).forEach(
          (job: any) => {
            if (job.id) {
              activeJobIds.add(
                job.id,
              );
            }
          },
        );
      }

      const countMap: Record<
        string,
        number
      > = {};

      (
        mappings || []
      ).forEach(
        (mapping: any) => {
          if (
            !mapping.category_id ||
            !mapping.job_id
          ) {
            return;
          }

          if (
            !activeJobIds.has(
              mapping.job_id,
            )
          ) {
            return;
          }

          countMap[
            mapping.category_id
          ] =
            (countMap[
              mapping.category_id
            ] || 0) + 1;
        },
      );

      displayCategories =
        categoryList
          .map(
            (category: any) => ({
              id:
                category.id,
              name:
                category.name,
              slug:
                category.slug,
              icon:
                category.icon ||
                '📋',
              count:
                countMap[
                  category.id
                ] || 0,
              is_featured:
                Boolean(
                  category.is_featured,
                ),
              sort_order:
                Number(
                  category.sort_order ||
                    0,
                ),
            }),
          )
          .sort(
            (
              a,
              b,
            ) => {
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
    } catch (error) {
      console.error(
        '[HOME] Categories failed:',
        error,
      );

      displayCategories =
        [];
    }

    /* ========================================================
       VERIFIED COMPANIES
    ======================================================== */

    try {
      const {
        data: companyRows,
      } = await supabase
        .from('companies')
        .select(
          'id, name, slug, logo_url, is_verified',
        )
        .eq(
          'is_verified',
          true,
        )
        .limit(20);

      companies =
        await Promise.all(
          (
            companyRows ||
            []
          ).map(
            async (
              company: any,
            ) => {
              try {
                const {
                  count,
                  error,
                } = await supabase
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
                    error
                      ? 0
                      : count ||
                        0,
                };
              } catch {
                return {
                  ...company,
                  job_count: 0,
                };
              }
            },
          ),
        );

      companies =
        companies
          .sort(
            (
              a,
              b,
            ) =>
              (b.job_count ||
                0) -
              (a.job_count ||
                0),
          )
          .slice(0, 12);
    } catch (error) {
      console.error(
        '[HOME] Companies failed:',
        error,
      );

      companies = [];
    }

    /* ========================================================
       FEATURED JOBS
    ======================================================== */

    try {
      const {
        data,
        error,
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

      if (!error) {
        featuredJobs =
          (data ||
            []) as JobRow[];
      }
    } catch (error) {
      console.error(
        '[HOME] Featured jobs failed:',
        error,
      );

      featuredJobs = [];
    }
  } catch (error) {
    console.error(
      '[HOME] Database initialization failed:',
      error,
    );
  }

  /* ==========================================================
     URL BUILDER
  ========================================================== */

  const buildUrl = (
    overrideParams: Record<
      string,
      string
    >,
  ) => {
    const urlParams =
      new URLSearchParams();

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

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen overflow-hidden bg-background font-sans text-foreground">
      {/* PREMIUM BACKGROUND */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-260px] h-[600px] w-[1000px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[150px]" />

        <div className="absolute -left-48 top-[420px] h-[420px] w-[420px] rounded-full bg-primary/[0.045] blur-[130px]" />

        <div className="absolute -right-48 top-[700px] h-[420px] w-[420px] rounded-full bg-blue-500/[0.04] blur-[130px]" />
      </div>

      {/* ANNOUNCEMENT */}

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

      {/* MAIN */}

      <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:pt-10">
        {/* HEADER */}

        <header className="flex items-start justify-between gap-6">
          <div className="min-w-0">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-primary">
              AI TRAINING JOB BOARD
            </span>

            <h1 className="mt-2 text-3xl font-black leading-tight tracking-[-0.035em] text-foreground sm:text-4xl">
              Remote AI Training &
              <br className="sm:hidden" />{' '}
              Data Annotation Jobs
            </h1>

            <p className="mt-2 text-sm font-semibold text-muted-foreground sm:text-base">
              {stats.total_jobs.toLocaleString()}{' '}
              active roles from{' '}
              {stats.active_companies.toLocaleString()}{' '}
              platforms
            </p>
          </div>

          <Link
            href="/jobs"
            className="hidden shrink-0 items-center gap-2 rounded-xl border border-border/70 bg-card px-4 py-2.5 text-xs font-extrabold text-foreground shadow-sm transition-all hover:border-primary/30 hover:bg-primary/5 sm:inline-flex"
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

        <div className="mt-4 flex overflow-x-auto border-b border-border/60 scrollbar-none">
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
                  href={buildUrl(
                    {
                      type: value,
                      page: '1',
                    },
                  )}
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

        {/* SEARCH */}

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
                href="/jobs"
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

            {/* CATEGORIES */}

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
                              ? ''
                              : category.slug,
                          page: '1',
                        },
                      )}
                      className={cn(
                        'inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-all',
                        selected
                          ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                          : 'border-border/60 bg-background text-foreground hover:border-primary/30 hover:bg-primary/5',
                      )}
                    >
                      <span>
                        {category.icon ||
                          '📋'}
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

            {/* PLATFORMS */}

            {companies.length >
              0 && (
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
                        href={`/companies/${company.slug || company.id}`}
                        className="group flex shrink-0 items-center gap-2 rounded-lg border border-border/60 bg-background px-3 py-1.5 transition-all hover:border-primary/30 hover:bg-primary/5"
                      >
                        <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-md border border-primary/10 bg-primary/5 text-xs font-black text-primary">
                          {company.logo_url ? (
                            <img
                              src={
                                company.logo_url
                              }
                              alt={
                                company.name ||
                                'Company'
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            company.name
                              ?.charAt(
                                0,
                              )
                              ?.toUpperCase() ||
                            'C'
                          )}
                        </span>

                        <span className="text-xs font-extrabold text-foreground group-hover:text-primary">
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
            )}
          </div>
        </section>
      </div>

      {/* TALENT POOL */}

      <TalentPoolTeaser
        count={
          stats.talent_pool_count
        }
      />

      {/* FEATURED JOBS */}

      {featuredJobs.length >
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

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {featuredJobs
                .slice(0, 3)
                .map(
                  (
                    job,
                  ) => {
                    const company =
                      getCompanyObject(
                        job.companies,
                      );

                    return (
                      <Link
                        key={
                          job.id
                        }
                        href={`/jobs/${job.slug || job.id}`}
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
                                      company.name ||
                                      'Company'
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
                                  {job.title ||
                                    'Untitled Position'}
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

                            {job.salary_min !=
                              null ||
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
                    );
                  },
                )}
            </div>
          </div>
        </section>
      )}

      {/* MAIN FEED */}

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
              newJobsToday={
                stats.new_jobs_today
              }
            />
          </Suspense>
        </div>
      </section>

      {/* STATS */}

      <section className="border-t border-border/50 bg-muted/[0.12]">
        <div className="mx-auto max-w-5xl px-4 py-10">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              {
                value:
                  stats.total_jobs,
                label:
                  'Active Jobs',
                icon:
                  Briefcase,
              },
              {
                value:
                  stats.active_companies,
                label:
                  'Platforms',
                icon:
                  Building2,
              },
              {
                value:
                  stats.remote_jobs,
                label:
                  'Remote Roles',
                icon:
                  Globe,
              },
              {
                value:
                  stats.one_time_gigs,
                label:
                  'One-Time Gigs',
                icon:
                  Zap,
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

                  <div className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                    {value.toLocaleString()}
                  </div>

                  <div className="mt-1 text-xs font-black uppercase tracking-wider text-muted-foreground">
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
        <div className="mx-auto max-w-5xl px-4 py-10">
          <div className="mb-6 text-center">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-primary">
              WHY USE AI SEEKER
            </span>

            <h2 className="mt-1.5 text-2xl font-black tracking-tight sm:text-3xl">
              Built for the modern AI workforce
            </h2>

            <p className="mx-auto mt-2 max-w-xl text-xs font-medium leading-relaxed text-muted-foreground sm:text-sm">
              One focused place to discover verified AI
              training, data annotation, evaluation, and
              expert opportunities.
            </p>
          </div>

          <div className="grid gap-3.5 md:grid-cols-3">
            {[
              {
                icon:
                  Globe,
                title:
                  'Location-aware discovery',
                text:
                  'Find opportunities based on regional eligibility and where you can actually work.',
              },
              {
                icon:
                  Shield,
                title:
                  'Verified employers',
                text:
                  'Discover listings from vetted companies and established AI platforms.',
              },
              {
                icon:
                  Zap,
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
                  key={
                    title
                  }
                  className="rounded-2xl border border-border/60 bg-card p-6"
                >
                  <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>

                  <h3 className="text-base font-black">
                    {title}
                  </h3>

                  <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground sm:text-sm">
                    {text}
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
              {stats.total_users.toLocaleString()}+
              Community
            </span>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}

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
                  New opportunities, salary insights, and
                  useful AI job resources delivered directly
                  to you.
                </p>
              </div>

              <div className="flex w-full max-w-md gap-2.5">
                <input
                  type="email"
                  placeholder="name@domain.com"
                  aria-label="Email address"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-border/70 bg-background px-4 text-xs font-semibold text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10 sm:text-sm"
                />

                <Button className="h-11 shrink-0 rounded-xl bg-primary px-5 text-xs font-black shadow-md shadow-primary/20 sm:text-sm">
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
```
