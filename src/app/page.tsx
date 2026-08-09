// app/page.tsx

import { createClient } from '@/lib/supabase/server';
import { JobSearch } from '@/components/jobs/job-search';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import {
  Sparkles,
  ArrowRight,
  Shield,
  Clock,
  Users,
  Briefcase,
  Building2,
  MapPin,
  Mail,
  Rocket,
  Star,
  BadgeCheck,
  Globe,
  CheckCircle2,
  Filter,
  Zap,
  Cpu,
  Layers,
  ChevronRight,
  DollarSign,
  GraduationCap,
  UserPlus,
  Search,
  TrendingUp,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  getUserCountry,
  getCountryName,
  getCountryFlag,
} from '@/lib/utils/country';

export const revalidate = 300;

// ============================================================
// TYPES
// ============================================================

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

// ============================================================
// HELPERS
// ============================================================

const SALARY_TYPE_SUFFIX: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const getSalarySuffix = (salaryType?: string | null) => {
  if (!salaryType) return '';
  return SALARY_TYPE_SUFFIX[salaryType] || '';
};

// ============================================================
// LOCATION
// ============================================================

function LocationBannerClient({
  countryCode,
  countryName,
  countryFlag,
}: {
  countryCode: string;
  countryName: string;
  countryFlag: string;
}) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/60 px-4 py-3 backdrop-blur-xl">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <MapPin className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Showing jobs for
          </p>

          <p
            className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-bold text-foreground sm:text-sm"
            suppressHydrationWarning
          >
            <span>{countryFlag}</span>
            {countryName}
          </p>
        </div>
      </div>

      <button className="flex shrink-0 items-center gap-1.5 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-[10px] font-bold text-primary transition-colors hover:bg-primary/10 sm:text-xs">
        <Globe className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Change</span>
      </button>
    </div>
  );
}

// ============================================================
// LOADING
// ============================================================

function JobFeedSkeleton() {
  return (
    <div className="space-y-3 py-4">
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-2xl border border-border/50 bg-card/50 p-4"
        >
          <div className="flex gap-3">
            <div className="h-11 w-11 shrink-0 rounded-xl bg-muted/60" />

            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/3 rounded bg-muted/60" />
              <div className="h-3 w-1/3 rounded bg-muted/40" />
              <div className="h-3 w-1/2 rounded bg-muted/30" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// TALENT POOL
// ============================================================

function TalentPoolTeaser({ count }: { count: number }) {
  return (
    <section className="border-y border-border/40 bg-gradient-to-r from-primary/[0.07] via-transparent to-blue-500/[0.05]">
      <div className="mx-auto max-w-6xl px-4 py-5">
        <div className="flex flex-col gap-4 rounded-2xl border border-primary/15 bg-card/50 p-4 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserPlus className="h-5 w-5" />
            </div>

            <div>
              <h3 className="text-sm font-extrabold sm:text-base">
                Join the AI Talent Pool
              </h3>

              <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">
                <span className="font-bold text-primary">
                  {count}+
                </span>{' '}
                specialists discovered by employers
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Link href="/talent-pool" className="flex-1 sm:flex-none">
              <Button
                variant="outline"
                className="h-10 w-full rounded-xl px-4 text-xs font-bold"
              >
                Browse Talent
              </Button>
            </Link>

            <Link href="/dashboard/talent-pool" className="flex-1 sm:flex-none">
              <Button className="h-10 w-full rounded-xl bg-primary px-4 text-xs font-bold shadow-lg shadow-primary/20">
                Join Pool
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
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
  newJobsToday,
}: {
  searchParams: Promise<any> | any;
  newJobsToday: number;
}) {
  const params = (await searchParams) || {};

  const currentCategory = params.category || '';
  const currentType = params.type || '';
  const currentQuery = params.q || '';
  const currentSort = params.sort || 'featured';
  const currentRemote = params.remote || '';
  const currentCountry = params.country || '';
  const currentPage = parseInt(params.page || '1');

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
      ),
      job_categories (
        categories (
          id,
          name,
          slug,
          icon
        )
      )
    `,
      { count: 'exact' }
    )
    .eq('is_active', true);

  if (currentCategory) {
    const { data: matchedCat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', currentCategory)
      .single();

    if (matchedCat) {
      const { data: categoryJobs } = await supabase
        .from('job_categories')
        .select('job_id')
        .eq('category_id', matchedCat.id);

      const jobIds = categoryJobs?.map((j) => j.job_id) || [];

      if (jobIds.length > 0) {
        jobsQuery = jobsQuery.in('id', jobIds);
      } else {
        jobsQuery = jobsQuery.eq('id', 'none');
      }
    } else {
      jobsQuery = jobsQuery.eq('id', 'none');
    }
  }

  if (currentType) {
    jobsQuery = jobsQuery.eq('employment_type', currentType);
  }

  if (currentQuery) {
    jobsQuery = jobsQuery.or(
      `title.ilike.%${currentQuery}%,description.ilike.%${currentQuery}%`
    );
  }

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
      .order('is_featured', { ascending: false })
      .order('posted_at', { ascending: false });
  }

  const ITEMS_PER_PAGE = 7;

  const from = (currentPage - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  jobsQuery = jobsQuery.range(from, to);

  const { data: jobsList, count: totalFilteredJobs } =
    await jobsQuery;

  const totalPages = Math.ceil(
    (totalFilteredJobs || 0) / ITEMS_PER_PAGE
  );

  const buildUrl = (overrideParams: Record<string, string>) => {
    const urlParams = new URLSearchParams();

    if (currentCategory)
      urlParams.set('category', currentCategory);

    if (currentType)
      urlParams.set('type', currentType);

    if (currentQuery)
      urlParams.set('q', currentQuery);

    if (currentSort)
      urlParams.set('sort', currentSort);

    if (currentRemote)
      urlParams.set('remote', currentRemote);

    if (currentCountry)
      urlParams.set('country', currentCountry);

    Object.entries(overrideParams).forEach(
      ([key, value]) => {
        if (value) {
          urlParams.set(key, value);
        } else {
          urlParams.delete(key);
        }
      }
    );

    return `/?${urlParams.toString()}`;
  };

  return (
    <div>
      {/* Feed toolbar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              Recommended jobs
            </h2>

            <Badge className="rounded-lg border-primary/20 bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary">
              {totalFilteredJobs || 0}
            </Badge>
          </div>

          <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">
            Fresh AI, data annotation and remote opportunities
            {newJobsToday > 0 && (
              <span className="ml-2 font-bold text-emerald-400">
                • {newJobsToday} new today
              </span>
            )}
          </p>
        </div>

        <div className="flex w-full gap-1 rounded-xl border border-border/60 bg-card/60 p-1 sm:w-auto">
          {[
            ['featured', 'Featured'],
            ['latest', 'Latest'],
            ['salary', 'Top Pay'],
          ].map(([value, label]) => (
            <Link
              key={value}
              href={buildUrl({
                sort: value,
                page: '1',
              })}
              className="flex-1 sm:flex-none"
            >
              <button
                className={cn(
                  'w-full rounded-lg px-3 py-2 text-[10px] font-bold transition-all sm:px-4 sm:text-xs',
                  currentSort === value
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {label}
              </button>
            </Link>
          ))}
        </div>
      </div>

      {/* JOB CARDS */}
      {jobsList && jobsList.length > 0 ? (
        <div className="space-y-3">
          {jobsList.map((job: any) => (
            <Link
              key={job.id}
              href={`/jobs/${job.slug}`}
              className="block"
            >
              <article className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/60 p-4 backdrop-blur-xl transition-all duration-200 hover:border-primary/40 hover:bg-card/80 hover:shadow-xl hover:shadow-primary/5 sm:p-5">
                <div className="flex gap-3.5 sm:gap-4">
                  {/* Logo */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-primary/15 bg-primary/5 text-sm font-extrabold text-primary sm:h-12 sm:w-12">
                    {job.companies?.logo_url ? (
                      <img
                        src={job.companies.logo_url}
                        alt={job.companies.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      job.companies?.name?.charAt(0) || '🏢'
                    )}
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                          <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-base">
                            {job.title}
                          </h3>

                          {job.is_featured && (
                            <Badge className="shrink-0 rounded-md border-amber-500/20 bg-amber-500/10 px-1.5 py-0 text-[8px] font-bold text-amber-400">
                              Featured
                            </Badge>
                          )}

                          {job.is_urgent && (
                            <Badge className="shrink-0 rounded-md border-destructive/20 bg-destructive/10 px-1.5 py-0 text-[8px] font-bold text-destructive">
                              Urgent
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground sm:text-xs">
                          <Building2 className="h-3 w-3 text-primary/70" />
                          <span className="truncate">
                            {job.companies?.name ||
                              'Partner Company'}
                          </span>

                          {job.companies?.is_verified && (
                            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          )}
                        </div>
                      </div>

                      <ChevronRight className="mt-1 hidden h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary sm:block" />
                    </div>

                    {/* Metadata */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="rounded-lg border border-border/50 bg-muted/50 px-2.5 py-1 text-[9px] font-bold text-muted-foreground">
                        {job.is_remote
                          ? '🌍 Remote'
                          : `📍 ${job.location || 'On-site'}`}
                      </span>

                      <span className="rounded-lg border border-border/50 bg-muted/50 px-2.5 py-1 text-[9px] font-bold capitalize text-muted-foreground">
                        💼{' '}
                        {job.employment_type?.replace(
                          /-/g,
                          ' '
                        ) || 'Contract'}
                      </span>

                      {job.salary_min && job.salary_max && (
                        <span className="flex items-center gap-1 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[9px] font-extrabold text-emerald-400">
                          <DollarSign className="h-3 w-3" />

                          {job.salary_currency || '$'}{' '}
                          {job.salary_min.toLocaleString()} -{' '}
                          {job.salary_max.toLocaleString()}

                          {job.salary_type && (
                            <span className="font-normal text-muted-foreground">
                              {getSalarySuffix(
                                job.salary_type
                              )}
                            </span>
                          )}
                        </span>
                      )}
                    </div>

                    {/* Categories */}
                    {job.job_categories &&
                      job.job_categories.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {job.job_categories
                            .slice(0, 3)
                            .map((jc: any) => (
                              <span
                                key={jc.categories.id}
                                className="rounded-md bg-primary/5 px-2 py-0.5 text-[8px] font-bold text-primary"
                              >
                                {jc.categories.icon}{' '}
                                {jc.categories.name}
                              </span>
                            ))}
                        </div>
                      )}

                    {/* Mobile footer */}
                    <div className="mt-3 flex items-center justify-between border-t border-border/40 pt-3 sm:hidden">
                      <span className="text-[9px] font-medium text-muted-foreground">
                        {new Date(
                          job.posted_at
                        ).toLocaleDateString()}
                      </span>

                      <span className="flex items-center gap-1 text-[9px] font-bold text-primary">
                        View job
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>

                  {/* Desktop action */}
                  <div className="hidden shrink-0 flex-col items-end justify-between sm:flex">
                    <span className="text-[9px] font-medium text-muted-foreground">
                      {new Date(
                        job.posted_at
                      ).toLocaleDateString()}
                    </span>

                    <span className="flex items-center gap-1 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-[10px] font-bold text-primary transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                      View job
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border/60 bg-card/50 px-5 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-2xl">
            🔍
          </div>

          <h3 className="text-lg font-extrabold">
            No matching jobs
          </h3>

          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
            Try clearing your search or changing the active
            filters.
          </p>

          <Link href="/" className="mt-5 inline-block">
            <Button
              variant="outline"
              className="rounded-xl text-xs font-bold"
            >
              Reset filters
            </Button>
          </Link>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-border/40 pt-6 sm:flex-row">
          <p className="text-[10px] font-semibold text-muted-foreground">
            Page{' '}
            <span className="text-foreground">
              {currentPage}
            </span>{' '}
            of{' '}
            <span className="text-foreground">
              {totalPages}
            </span>
          </p>

          <div className="flex items-center gap-1.5">
            <Link
              href={buildUrl({
                page: String(
                  Math.max(1, currentPage - 1)
                ),
              })}
              className={cn(
                'rounded-xl border px-3 py-2 text-[10px] font-bold',
                currentPage <= 1
                  ? 'pointer-events-none opacity-30'
                  : 'border-border/60 bg-card hover:border-primary/40'
              )}
            >
              Previous
            </Link>

            {Array.from(
              {
                length: Math.min(5, totalPages),
              },
              (_, i) => {
                let pageNum;

                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (
                  currentPage >=
                  totalPages - 2
                ) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <Link
                    key={pageNum}
                    href={buildUrl({
                      page: String(pageNum),
                    })}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-xl border text-[10px] font-extrabold',
                      currentPage === pageNum
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border/60 bg-card hover:border-primary/40'
                    )}
                  >
                    {pageNum}
                  </Link>
                );
              }
            )}

            <Link
              href={buildUrl({
                page: String(
                  Math.min(
                    totalPages,
                    currentPage + 1
                  )
                ),
              })}
              className={cn(
                'rounded-xl border px-3 py-2 text-[10px] font-bold',
                currentPage >= totalPages
                  ? 'pointer-events-none opacity-30'
                  : 'border-border/60 bg-card hover:border-primary/40'
              )}
            >
              Next
            </Link>
          </div>
        </div>
      )}

      <p className="mt-3 text-center text-[9px] font-medium text-muted-foreground">
        Showing{' '}
        {Math.min(
          (currentPage - 1) * ITEMS_PER_PAGE + 1,
          totalFilteredJobs || 0
        )}
        –
        {Math.min(
          currentPage * ITEMS_PER_PAGE,
          totalFilteredJobs || 0
        )}{' '}
        of {totalFilteredJobs || 0} jobs
      </p>

      {/* Newsletter */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card/70 to-blue-500/5 p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-lg">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-primary">
              <Mail className="h-3 w-3" />
              AI Intelligence Dispatch
            </div>

            <h3 className="text-lg font-extrabold sm:text-xl">
              Get better AI jobs in your inbox.
            </h3>

            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
              New remote roles, salary insights and AI
              career opportunities every Tuesday.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <input
              type="email"
              placeholder="name@domain.com"
              className="h-11 w-full rounded-xl border border-border/70 bg-background/80 px-4 text-xs outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 sm:w-64"
            />

            <Button className="h-11 rounded-xl px-5 text-xs font-bold shadow-lg shadow-primary/20">
              <Rocket className="mr-2 h-3.5 w-3.5" />
              Subscribe
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN PAGE
// ============================================================

export default async function HomePage({
  searchParams,
}: {
  searchParams?: Promise<any> | any;
}) {
  const params = (await searchParams) || {};

  const currentCategory = params.category || '';
  const currentType = params.type || '';

  const supabase = await createClient();

  // ==========================================================
  // USER COUNTRY
  // ==========================================================

  const userCountryCode = await getUserCountry();
  const userCountryName =
    getCountryName(userCountryCode);
  const userCountryFlag =
    getCountryFlag(userCountryCode);

  // ==========================================================
  // STATS
  // ==========================================================

  const { count: totalJobsCount } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);

  const { count: featuredJobsCount } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('is_featured', true);

  const { count: urgentJobsCount } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('is_urgent', true);

  const { count: remoteJobsCount } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('is_remote', true);

  const { count: oneTimeGigsCount } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('employment_type', 'one-time-gig');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { count: newJobsToday } = await supabase
    .from('jobs')
    .select('*', {
      count: 'exact',
      head: true,
    })
    .eq('is_active', true)
    .gte('posted_at', today.toISOString());

  const { count: totalCompaniesCount } =
    await supabase
      .from('companies')
      .select('*', {
        count: 'exact',
        head: true,
      });

  const { data: activeCompaniesData } =
    await supabase
      .from('jobs')
      .select('company_id')
      .eq('is_active', true)
      .limit(500);

  const uniqueActiveCompanies =
    activeCompaniesData
      ? new Set(
          activeCompaniesData.map(
            (j) => j.company_id
          )
        ).size
      : 0;

  const { count: totalApplicationsCount } =
    await supabase
      .from('applications')
      .select('*', {
        count: 'exact',
        head: true,
      });

  const { count: totalUsersCount } =
    await supabase
      .from('profiles')
      .select('*', {
        count: 'exact',
        head: true,
      });

  const { data: countriesData } =
    await supabase
      .from('jobs')
      .select('countries')
      .eq('is_active', true)
      .limit(500);

  const uniqueCountries = new Set<string>();

  countriesData?.forEach((job: any) => {
    if (
      job.countries &&
      Array.isArray(job.countries)
    ) {
      job.countries.forEach((c: string) =>
        uniqueCountries.add(c)
      );
    }
  });

  const { count: talentPoolCount } =
    await supabase
      .from('talent_pool_entries')
      .select('*', {
        count: 'exact',
        head: true,
      })
      .eq('is_active', true);

  const stats: Stats = {
    total_jobs: totalJobsCount || 0,
    active_jobs: totalJobsCount || 0,
    featured_jobs:
      featuredJobsCount || 0,
    urgent_jobs: urgentJobsCount || 0,
    total_companies:
      totalCompaniesCount || 0,
    active_companies:
      uniqueActiveCompanies || 0,
    total_applications:
      totalApplicationsCount || 0,
    total_users: totalUsersCount || 0,
    new_jobs_today:
      newJobsToday || 0,
    one_time_gigs:
      oneTimeGigsCount || 0,
    remote_jobs:
      remoteJobsCount || 0,
    countries:
      uniqueCountries.size || 0,
    talent_pool_count:
      talentPoolCount || 0,
  };

  // ==========================================================
  // CATEGORIES
  // ==========================================================

  const { data: categoryData } =
    await supabase
      .from('job_categories')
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
      `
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
    categoryData.forEach((item: any) => {
      const cat = item.categories;

      if (
        cat &&
        cat.is_active !== false
      ) {
        const catId = cat.id;

        categoryCounts[catId] =
          (categoryCounts[catId] || 0) + 1;

        if (!categoryMap[catId]) {
          categoryMap[catId] = {
            id: cat.id,
            name: cat.name,
            slug: cat.slug,
            icon: cat.icon || '📋',
            count: 0,
          };
        }
      }
    });
  }

  for (const [id, count] of Object.entries(
    categoryCounts
  )) {
    if (categoryMap[id]) {
      categoryMap[id].count = count;
    }
  }

  const categories = Object.values(
    categoryMap
  )
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // ==========================================================
  // COMPANIES
  // ==========================================================

  const { data: companiesData } =
    await supabase
      .from('companies')
      .select(
        'id, name, slug, logo_url, is_verified'
      )
      .eq('is_verified', true)
      .limit(20);

  const companiesWithCounts =
    await Promise.all(
      (companiesData || []).map(
        async (company: any) => {
          const { count } = await supabase
            .from('jobs')
            .select('*', {
              count: 'exact',
              head: true,
            })
            .eq(
              'company_id',
              company.id
            )
            .eq('is_active', true);

          return {
            ...company,
            job_count: count || 0,
          };
        }
      )
    );

  const companies =
    companiesWithCounts
      .sort(
        (a, b) =>
          (b.job_count || 0) -
          (a.job_count || 0)
      )
      .slice(0, 12);

  // ==========================================================
  // FEATURED JOBS
  // ==========================================================

  const { data: featuredJobs } =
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
      `
      )
      .eq('is_active', true)
      .eq('is_featured', true)
      .order('posted_at', {
        ascending: false,
      })
      .limit(6);

  const buildUrl = (
    overrideParams: Record<string, string>
  ) => {
    const urlParams = new URLSearchParams();

    Object.entries(overrideParams).forEach(
      ([key, value]) => {
        if (value) {
          urlParams.set(key, value);
        }
      }
    );

    return `/?${urlParams.toString()}`;
  };

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[650px] w-[900px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[150px]" />

        <div className="absolute left-[-250px] top-[500px] h-[500px] w-[500px] rounded-full bg-blue-500/[0.05] blur-[130px]" />

        <div className="absolute right-[-250px] top-[800px] h-[500px] w-[500px] rounded-full bg-purple-500/[0.05] blur-[130px]" />
      </div>

      {/* ======================================================
          HERO / APP HEADER
      ====================================================== */}

      <section className="relative">
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-7 sm:pb-12 sm:pt-12">
          {/* Top status */}
          <div className="mb-6 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-primary sm:text-[10px]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              AI Career Intelligence
            </div>

            <Link
              href="/jobs"
              className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground transition-colors hover:text-primary sm:text-xs"
            >
              Explore jobs
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Hero */}
          <div className="max-w-4xl">
            <h1 className="max-w-3xl text-4xl font-black leading-[1.04] tracking-[-0.04em] sm:text-6xl md:text-7xl">
              Find your next{' '}
              <span className="bg-gradient-to-r from-primary via-primary to-indigo-400 bg-clip-text text-transparent">
                AI opportunity.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              Discover verified remote jobs in AI,
              data annotation, model evaluation and
              emerging technology — matched to your
              region.
            </p>

            {/* Mini stats */}
            <div className="mt-6 flex flex-wrap gap-2">
              <div className="rounded-xl border border-border/60 bg-card/60 px-3 py-2 backdrop-blur-xl">
                <span className="text-sm font-extrabold">
                  {stats.total_jobs}+
                </span>
                <span className="ml-1.5 text-[9px] font-semibold text-muted-foreground">
                  active jobs
                </span>
              </div>

              <div className="rounded-xl border border-border/60 bg-card/60 px-3 py-2 backdrop-blur-xl">
                <span className="text-sm font-extrabold">
                  {stats.active_companies}+
                </span>
                <span className="ml-1.5 text-[9px] font-semibold text-muted-foreground">
                  platforms
                </span>
              </div>

              <div className="rounded-xl border border-border/60 bg-card/60 px-3 py-2 backdrop-blur-xl">
                <span className="text-sm font-extrabold">
                  {stats.countries}
                </span>
                <span className="ml-1.5 text-[9px] font-semibold text-muted-foreground">
                  countries
                </span>
              </div>

              {stats.new_jobs_today > 0 && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
                  <span className="text-sm font-extrabold text-emerald-400">
                    +{stats.new_jobs_today}
                  </span>
                  <span className="ml-1.5 text-[9px] font-semibold text-muted-foreground">
                    today
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ==================================================
              SEARCH APP PANEL
          ================================================== */}

          <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-border/70 bg-card/70 shadow-2xl shadow-primary/[0.06] backdrop-blur-2xl sm:mt-10">
            {/* Search header */}
            <div className="border-b border-border/50 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Search className="h-3.5 w-3.5" />
                </div>

                <div>
                  <p className="text-xs font-extrabold">
                    Find your next role
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    Search across verified AI opportunities
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5">
              {/* Employment tabs */}
              <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-border/50 bg-muted/40 p-1 scrollbar-none">
                {[
                  ['All Roles', ''],
                  ['Contract', 'contract'],
                  ['Gigs', 'one-time-gig'],
                  ['Full-Time', 'full-time'],
                ].map(([label, value]) => (
                  <Link
                    key={label}
                    href={buildUrl({
                      type: value,
                    })}
                    className="min-w-fit flex-1"
                  >
                    <button
                      className={cn(
                        'w-full whitespace-nowrap rounded-lg px-3 py-2 text-[10px] font-bold transition-all sm:px-4 sm:text-xs',
                        currentType === value
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {label}
                      {value ===
                        'one-time-gig' &&
                        stats.one_time_gigs >
                          0 && (
                          <span className="ml-1.5 rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[8px] text-amber-400">
                            {stats.one_time_gigs}
                          </span>
                        )}
                    </button>
                  </Link>
                ))}
              </div>

              {/* Search */}
              <div className="flex gap-2">
                <div className="min-w-0 flex-1">
                  <JobSearch />
                </div>

                <Link
                  href="/jobs"
                  className="hidden shrink-0 sm:block"
                >
                  <Button
                    variant="outline"
                    className="h-12 rounded-xl border-border/70 px-4 text-xs font-bold"
                  >
                    <Filter className="mr-2 h-3.5 w-3.5 text-primary" />
                    Filters
                  </Button>
                </Link>
              </div>

              {/* Categories */}
              <div className="mt-5">
                <div className="mb-2.5 flex items-center gap-2">
                  <Layers className="h-3.5 w-3.5 text-primary" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                    Browse by category
                  </span>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {categories.map((cat) => {
                    const isSelected =
                      currentCategory === cat.slug;

                    return (
                      <Link
                        key={cat.id}
                        href={buildUrl({
                          category: isSelected
                            ? ''
                            : cat.slug,
                          page: '1',
                          type: currentType,
                        })}
                      >
                        <button
                          className={cn(
                            'flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-[9px] font-bold transition-all',
                            isSelected
                              ? 'border-primary bg-primary text-primary-foreground shadow-md'
                              : 'border-border/60 bg-background/40 text-foreground hover:border-primary/40 hover:bg-primary/5'
                          )}
                        >
                          <span>
                            {cat.icon || '📋'}
                          </span>

                          {cat.name}

                          <span
                            className={cn(
                              'rounded-md px-1.5 py-0.5 text-[8px]',
                              isSelected
                                ? 'bg-primary-foreground/15'
                                : 'bg-muted text-muted-foreground'
                            )}
                          >
                            {cat.count}
                          </span>
                        </button>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Platforms */}
              <div className="mt-5 border-t border-border/40 pt-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Cpu className="h-3.5 w-3.5 text-primary" />
                    <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                      Popular platforms
                    </span>
                  </div>

                  <Link
                    href="/companies"
                    className="flex items-center gap-1 text-[9px] font-bold text-primary"
                  >
                    View all
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {companies.map((comp: any) => (
                    <Link
                      key={comp.id}
                      href={`/companies/${comp.slug}`}
                    >
                      <div className="flex shrink-0 items-center gap-2 rounded-xl border border-border/50 bg-background/30 px-3 py-2 transition-colors hover:border-primary/30 hover:bg-primary/5">
                        <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg bg-primary/10 text-[10px] font-extrabold text-primary">
                          {comp.logo_url ? (
                            <img
                              src={comp.logo_url}
                              alt={comp.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            comp.name.charAt(0)
                          )}
                        </div>

                        <span className="text-[9px] font-bold">
                          {comp.name}
                        </span>

                        {comp.is_verified && (
                          <BadgeCheck className="h-3 w-3 text-emerald-400" />
                        )}

                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[8px] font-bold text-muted-foreground">
                          {comp.job_count || 0}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <LocationBannerClient
            countryCode={userCountryCode}
            countryName={userCountryName}
            countryFlag={userCountryFlag}
          />
        </div>
      </section>

      {/* ======================================================
          TALENT POOL
      ====================================================== */}

      <TalentPoolTeaser
        count={stats.talent_pool_count}
      />

      {/* ======================================================
          FEATURED
      ====================================================== */}

      {featuredJobs &&
        featuredJobs.length > 0 && (
          <section className="py-8">
            <div className="mx-auto max-w-6xl px-4">
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                      <Star className="h-4 w-4 fill-current" />
                    </div>

                    <h2 className="text-lg font-extrabold tracking-tight">
                      Featured roles
                    </h2>
                  </div>

                  <p className="mt-1 text-[10px] text-muted-foreground">
                    Hand-picked opportunities worth checking
                  </p>
                </div>

                <Link
                  href="/jobs?featured=true"
                  className="flex items-center gap-1 text-[10px] font-bold text-primary"
                >
                  See all
                  <ChevronRight className="h-3 w-3" />
                </Link>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-none lg:grid lg:grid-cols-3">
                {featuredJobs
                  .slice(0, 3)
                  .map((job: any) => (
                    <Link
                      key={job.id}
                      href={`/jobs/${job.slug}`}
                      className="min-w-[285px] lg:min-w-0"
                    >
                      <article className="h-full rounded-2xl border border-amber-500/20 bg-card/60 p-4 backdrop-blur-xl transition-all hover:border-amber-500/40 hover:shadow-xl">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-amber-500/10 text-xs font-bold text-amber-400">
                            {job.companies
                              ?.logo_url ? (
                              <img
                                src={
                                  job.companies
                                    .logo_url
                                }
                                alt={
                                  job.companies.name
                                }
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              job.companies?.name?.charAt(
                                0
                              ) || '🏢'
                            )}
                          </div>

                          <Badge className="rounded-lg border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[8px] font-bold text-amber-400">
                            <Star className="mr-1 h-2.5 w-2.5 fill-current" />
                            Featured
                          </Badge>
                        </div>

                        <h3 className="mt-4 line-clamp-2 text-sm font-extrabold leading-snug">
                          {job.title}
                        </h3>

                        <p className="mt-1.5 truncate text-[10px] font-semibold text-muted-foreground">
                          {job.companies?.name ||
                            'Partner Company'}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3">
                          <span className="text-[9px] font-bold text-muted-foreground">
                            {job.is_remote
                              ? '🌍 Remote'
                              : '📍 On-site'}
                          </span>

                          {job.salary_min &&
                          job.salary_max ? (
                            <span className="text-[9px] font-extrabold text-emerald-400">
                              {job.salary_currency ||
                                '$'}{' '}
                              {job.salary_min.toLocaleString()}{' '}
                              -{' '}
                              {job.salary_max.toLocaleString()}
                              {job.salary_type && (
                                <span className="ml-1 font-normal text-muted-foreground">
                                  {getSalarySuffix(
                                    job.salary_type
                                  )}
                                </span>
                              )}
                            </span>
                          ) : (
                            <span className="text-[9px] italic text-muted-foreground">
                              Competitive
                            </span>
                          )}
                        </div>
                      </article>
                    </Link>
                  ))}
              </div>
            </div>
          </section>
        )}

      {/* ======================================================
          MAIN JOB FEED
      ====================================================== */}

      <section className="border-t border-border/40 py-8">
        <div className="mx-auto max-w-6xl px-4">
          <Suspense
            fallback={<JobFeedSkeleton />}
          >
            <JobFeed
              searchParams={searchParams}
              newJobsToday={
                stats.new_jobs_today
              }
            />
          </Suspense>
        </div>
      </section>

      {/* ======================================================
          TRUST / FEATURES
      ====================================================== */}

      <section className="border-t border-border/40 bg-muted/[0.15] py-10">
        <div className="mx-auto max-w-6xl px-4">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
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
                stats.total_applications,
                'Applications',
                TrendingUp,
              ],
              [
                stats.one_time_gigs,
                'One-Time Gigs',
                Zap,
              ],
            ].map(
              ([value, label, Icon]: any) => (
                <div
                  key={label}
                  className="rounded-2xl border border-border/60 bg-card/50 p-4"
                >
                  <Icon className="mb-3 h-4 w-4 text-primary" />

                  <div className="text-xl font-black sm:text-2xl">
                    {value}+
                  </div>

                  <p className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                    {label}
                  </p>
                </div>
              )
            )}
          </div>

          {/* Benefits */}
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-border/60 bg-card/50 p-5">
              <Globe className="mb-3 h-5 w-5 text-primary" />

              <h3 className="text-sm font-extrabold">
                Region-aware jobs
              </h3>

              <p className="mt-1.5 text-[10px] leading-5 text-muted-foreground">
                Find opportunities relevant to
                your country and eligibility.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-card/50 p-5">
              <Shield className="mb-3 h-5 w-5 text-emerald-400" />

              <h3 className="text-sm font-extrabold">
                Direct applications
              </h3>

              <p className="mt-1.5 text-[10px] leading-5 text-muted-foreground">
                Connect directly with employers
                without unnecessary middlemen.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-card/50 p-5">
              <Zap className="mb-3 h-5 w-5 text-amber-400" />

              <h3 className="text-sm font-extrabold">
                Fresh opportunities
              </h3>

              <p className="mt-1.5 text-[10px] leading-5 text-muted-foreground">
                New AI and data opportunities
                are continuously added.
              </p>
            </div>
          </div>

          {/* Trust row */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-border/40 pt-6 text-[9px] font-bold text-muted-foreground sm:text-[10px]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Verified Companies
            </span>

            <span className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-primary" />
              Secure Applications
            </span>

            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              Real-time Sync
            </span>

            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-sky-400" />
              {stats.total_users}+ Community
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}