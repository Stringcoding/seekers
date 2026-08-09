import { createClient } from '@/lib/supabase/server';
import { JobSearch } from '@/components/jobs/job-search';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import {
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
  UserPlus,
  Search,
  TrendingUp,
  Sparkles,
  Radio,
  SlidersHorizontal,
  Flame,
  CircleDot,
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

const formatNumber = (value: number) => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }

  return value.toLocaleString();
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
    <div className="group relative mt-5 overflow-hidden rounded-[1.35rem] border border-primary/15 bg-card/80 shadow-[0_15px_50px_-30px_rgba(37,99,235,0.35)] backdrop-blur-xl">
      <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary via-indigo-500 to-sky-400" />

      <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
            <MapPin className="h-5 w-5" />

            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-400" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                Opportunities near you
              </p>

              <span className="hidden items-center gap-1 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-wider text-emerald-500 sm:inline-flex">
                <CircleDot className="h-2 w-2" />
                Live
              </span>
            </div>

            <p
              className="mt-1 flex items-center gap-1.5 truncate text-sm font-black text-foreground sm:text-base"
              suppressHydrationWarning
            >
              <span className="text-base">{countryFlag}</span>
              {countryName}
            </p>
          </div>
        </div>

        <button className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-primary/15 bg-primary/[0.06] px-3 text-[10px] font-extrabold text-primary transition-all hover:border-primary/30 hover:bg-primary/10 sm:px-4 sm:text-xs">
          <Globe className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Change</span>
        </button>
      </div>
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
          className="animate-pulse overflow-hidden rounded-[1.35rem] border border-border/50 bg-card/70 p-5"
        >
          <div className="flex gap-4">
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-muted/70" />

            <div className="flex-1 space-y-3">
              <div className="h-4 w-2/3 rounded-full bg-muted/60" />
              <div className="h-3 w-1/3 rounded-full bg-muted/40" />

              <div className="flex gap-2">
                <div className="h-6 w-20 rounded-lg bg-muted/40" />
                <div className="h-6 w-24 rounded-lg bg-muted/40" />
                <div className="h-6 w-28 rounded-lg bg-muted/40" />
              </div>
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
    <section className="relative overflow-hidden border-y border-border/40">
      <div className="absolute inset-0 bg-gradient-to-r from-primary/[0.08] via-indigo-500/[0.03] to-emerald-500/[0.06]" />

      <div className="relative mx-auto max-w-6xl px-4 py-5 sm:py-6">
        <div className="relative overflow-hidden rounded-[1.5rem] border border-primary/15 bg-card/75 p-4 shadow-xl shadow-primary/[0.04] backdrop-blur-xl sm:p-5">
          <div className="absolute right-[-60px] top-[-80px] h-40 w-40 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-indigo-500/10 text-primary ring-1 ring-primary/10">
                <UserPlus className="h-5 w-5" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black sm:text-base">
                    Join the AI Talent Pool
                  </h3>

                  <span className="hidden rounded-full bg-primary/10 px-2 py-0.5 text-[7px] font-black uppercase tracking-wider text-primary sm:inline">
                    New
                  </span>
                </div>

                <p className="mt-1 text-[10px] text-muted-foreground sm:text-xs">
                  <span className="font-black text-primary">
                    {formatNumber(count)}+
                  </span>{' '}
                  specialists available to employers
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Link href="/talent-pool" className="flex-1 sm:flex-none">
                <Button
                  variant="outline"
                  className="h-10 w-full rounded-xl border-border/70 px-4 text-[10px] font-extrabold sm:text-xs"
                >
                  Browse Talent
                </Button>
              </Link>

              <Link
                href="/dashboard/talent-pool"
                className="flex-1 sm:flex-none"
              >
                <Button className="h-10 w-full rounded-xl bg-primary px-4 text-[10px] font-extrabold shadow-lg shadow-primary/20 sm:text-xs">
                  Join Pool
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// PREMIUM JOB CARD
// ============================================================

function JobCard({ job, index }: { job: any; index: number }) {
  return (
    <Link
      href={`/jobs/${job.slug}`}
      className="group block"
    >
      <article
        className={cn(
          'relative overflow-hidden rounded-[1.45rem] border bg-card/75 p-4 shadow-sm backdrop-blur-xl transition-all duration-300 sm:p-5',
          job.is_featured
            ? 'border-amber-500/25 hover:border-amber-500/50 hover:shadow-[0_20px_60px_-30px_rgba(245,158,11,0.35)]'
            : 'border-border/60 hover:border-primary/30 hover:shadow-[0_20px_60px_-30px_rgba(37,99,235,0.3)]'
        )}
      >
        {job.is_featured && (
          <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-amber-400/10 blur-2xl" />
        )}

        <div className="relative flex gap-3.5 sm:gap-4">
          {/* Logo */}
          <div
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border text-sm font-black shadow-sm sm:h-14 sm:w-14',
              job.is_featured
                ? 'border-amber-500/20 bg-amber-500/[0.08] text-amber-500'
                : 'border-primary/10 bg-primary/[0.06] text-primary'
            )}
          >
            {job.companies?.logo_url ? (
              <img
                src={job.companies.logo_url}
                alt={job.companies.name || 'Company'}
                className="h-full w-full object-cover"
              />
            ) : (
              job.companies?.name?.charAt(0) || '🏢'
            )}
          </div>

          {/* Main */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                  {index === 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[7px] font-black uppercase tracking-wider text-primary">
                      <Flame className="h-2.5 w-2.5" />
                      Trending
                    </span>
                  )}

                  {job.is_featured && (
                    <Badge className="rounded-full border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[7px] font-black text-amber-500">
                      <Star className="mr-1 h-2.5 w-2.5 fill-current" />
                      Featured
                    </Badge>
                  )}

                  {job.is_urgent && (
                    <Badge className="rounded-full border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[7px] font-black text-red-500">
                      Urgent
                    </Badge>
                  )}
                </div>

                <h3 className="line-clamp-2 text-[14px] font-black leading-[1.3] tracking-[-0.01em] text-foreground transition-colors group-hover:text-primary sm:text-base">
                  {job.title}
                </h3>

                <div className="mt-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground sm:text-xs">
                  <Building2 className="h-3.5 w-3.5 text-primary/70" />

                  <span className="truncate">
                    {job.companies?.name || 'Partner Company'}
                  </span>

                  {job.companies?.is_verified && (
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  )}
                </div>
              </div>

              <ChevronRight className="mt-1 hidden h-5 w-5 shrink-0 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary sm:block" />
            </div>

            {/* Metadata */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="rounded-lg border border-border/50 bg-muted/50 px-2.5 py-1.5 text-[8px] font-bold text-muted-foreground sm:text-[9px]">
                {job.is_remote
                  ? '🌍 Remote'
                  : `📍 ${job.location || 'On-site'}`}
              </span>

              <span className="rounded-lg border border-border/50 bg-muted/50 px-2.5 py-1.5 text-[8px] font-bold capitalize text-muted-foreground sm:text-[9px]">
                💼{' '}
                {job.employment_type?.replace(
                  /-/g,
                  ' '
                ) || 'Contract'}
              </span>

              {job.salary_min && job.salary_max && (
                <span className="flex items-center gap-1 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.08] px-2.5 py-1.5 text-[8px] font-black text-emerald-500 sm:text-[9px]">
                  <DollarSign className="h-3 w-3" />

                  {job.salary_currency || '$'}{' '}
                  {job.salary_min.toLocaleString()} -{' '}
                  {job.salary_max.toLocaleString()}

                  {job.salary_type && (
                    <span className="font-medium text-muted-foreground">
                      {getSalarySuffix(job.salary_type)}
                    </span>
                  )}
                </span>
              )}
            </div>

            {/* Categories */}
            {job.job_categories &&
              job.job_categories.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {job.job_categories
                    .slice(0, 3)
                    .map((jc: any) => (
                      <span
                        key={jc.categories.id}
                        className="rounded-md bg-primary/[0.06] px-2 py-1 text-[7px] font-bold text-primary sm:text-[8px]"
                      >
                        {jc.categories.icon}{' '}
                        {jc.categories.name}
                      </span>
                    ))}
                </div>
              )}

            {/* Footer */}
            <div className="mt-3 flex items-center justify-between border-t border-border/40 pt-3">
              <span className="text-[8px] font-semibold text-muted-foreground sm:text-[9px]">
                {new Date(job.posted_at).toLocaleDateString()}
              </span>

              <span className="flex items-center gap-1 text-[8px] font-black text-primary sm:text-[9px]">
                View opportunity
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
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

      const jobIds =
        categoryJobs?.map((j) => j.job_id) || [];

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
    jobsQuery = jobsQuery.eq(
      'employment_type',
      currentType
    );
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

  const buildUrl = (
    overrideParams: Record<string, string>
  ) => {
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

    const query = urlParams.toString();

    return query ? `/?${query}` : '/';
  };

  return (
    <div>
      {/* =====================================================
          FEED HEADER
      ===================================================== */}

      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Briefcase className="h-4 w-4" />
            </div>

            <h2 className="text-xl font-black tracking-tight sm:text-2xl">
              Latest opportunities
            </h2>

            <Badge className="rounded-full border-primary/15 bg-primary/10 px-2 py-0.5 text-[8px] font-black text-primary">
              {totalFilteredJobs || 0}
            </Badge>
          </div>

          <p className="mt-2 text-[10px] text-muted-foreground sm:text-xs">
            Fresh AI, data annotation and remote opportunities
            {newJobsToday > 0 && (
              <span className="ml-2 font-black text-emerald-500">
                • {newJobsToday} new today
              </span>
            )}
          </p>
        </div>

        {/* Sort */}
        <div className="flex w-full items-center gap-1 rounded-xl border border-border/60 bg-card/70 p-1 shadow-sm sm:w-auto">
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
                  'w-full rounded-lg px-3 py-2 text-[9px] font-black transition-all sm:px-4 sm:text-[10px]',
                  currentSort === value
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                )}
              >
                {label}
              </button>
            </Link>
          ))}
        </div>
      </div>

      {/* =====================================================
          JOBS
      ===================================================== */}

      {jobsList && jobsList.length > 0 ? (
        <div className="space-y-3">
          {jobsList.map((job: any, index: number) => (
            <JobCard
              key={job.id}
              job={job}
              index={index}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[1.5rem] border border-border/60 bg-card/70 px-5 py-16 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <Search className="h-7 w-7" />
          </div>

          <h3 className="text-lg font-black">
            No matching opportunities
          </h3>

          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
            Try clearing your search or changing the
            active filters to discover more opportunities.
          </p>

          <Link href="/" className="mt-6 inline-block">
            <Button
              variant="outline"
              className="h-10 rounded-xl px-5 text-xs font-black"
            >
              Reset filters
            </Button>
          </Link>
        </div>
      )}

      {/* =====================================================
          PAGINATION
      ===================================================== */}

      {totalPages > 1 && (
        <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-border/40 pt-6 sm:flex-row">
          <p className="text-[9px] font-bold text-muted-foreground">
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
                'rounded-xl border px-3 py-2 text-[9px] font-black transition-colors',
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
                      'flex h-8 w-8 items-center justify-center rounded-xl border text-[9px] font-black transition-all',
                      currentPage === pageNum
                        ? 'border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20'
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
                'rounded-xl border px-3 py-2 text-[9px] font-black transition-colors',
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

      <p className="mt-3 text-center text-[8px] font-semibold text-muted-foreground">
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
        of {totalFilteredJobs || 0} opportunities
      </p>

      {/* =====================================================
          NEWSLETTER
      ===================================================== */}

      <div className="relative mt-10 overflow-hidden rounded-[1.6rem] border border-primary/20 bg-gradient-to-br from-primary/[0.12] via-card/80 to-indigo-500/[0.06] p-5 shadow-xl shadow-primary/[0.04] sm:p-7">
        <div className="absolute right-[-80px] top-[-100px] h-60 w-60 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-lg">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-primary">
              <Mail className="h-3 w-3" />
              AI Intelligence Dispatch
            </div>

            <h3 className="text-lg font-black tracking-tight sm:text-xl">
              Get better AI jobs in your inbox.
            </h3>

            <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground sm:text-xs">
              New remote roles, salary insights and AI
              career opportunities delivered every Tuesday.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <input
              type="email"
              placeholder="name@domain.com"
              className="h-11 w-full rounded-xl border border-border/70 bg-background/80 px-4 text-xs font-medium outline-none transition-all placeholder:text-muted-foreground/60 focus:border-primary/50 focus:ring-4 focus:ring-primary/10 sm:w-64"
            />

            <Button className="h-11 rounded-xl px-5 text-xs font-black shadow-lg shadow-primary/20">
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
  // COUNTRY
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
    .select('*', {
      count: 'exact',
      head: true,
    })
    .eq('is_active', true);

  const { count: featuredJobsCount } =
    await supabase
      .from('jobs')
      .select('*', {
        count: 'exact',
        head: true,
      })
      .eq('is_active', true)
      .eq('is_featured', true);

  const { count: urgentJobsCount } =
    await supabase
      .from('jobs')
      .select('*', {
        count: 'exact',
        head: true,
      })
      .eq('is_active', true)
      .eq('is_urgent', true);

  const { count: remoteJobsCount } =
    await supabase
      .from('jobs')
      .select('*', {
        count: 'exact',
        head: true,
      })
      .eq('is_active', true)
      .eq('is_remote', true);

  const { count: oneTimeGigsCount } =
    await supabase
      .from('jobs')
      .select('*', {
        count: 'exact',
        head: true,
      })
      .eq('is_active', true)
      .eq('employment_type', 'one-time-gig');

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const { count: newJobsToday } =
    await supabase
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
    featured_jobs: featuredJobsCount || 0,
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

  const categoryCounts: Record<string, number> =
    {};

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

  // ==========================================================
  // URL BUILDER
  // ==========================================================

  const buildUrl = (
    overrideParams: Record<string, string>
  ) => {
    const urlParams = new URLSearchParams();

    if (currentCategory) {
      urlParams.set(
        'category',
        currentCategory
      );
    }

    if (currentType) {
      urlParams.set('type', currentType);
    }

    Object.entries(overrideParams).forEach(
      ([key, value]) => {
        if (value) {
          urlParams.set(key, value);
        } else {
          urlParams.delete(key);
        }
      }
    );

    const query = urlParams.toString();

    return query ? `/?${query}` : '/';
  };

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* ====================================================
          PREMIUM BACKGROUND
      ==================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-420px] h-[720px] w-[1100px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[170px]" />

        <div className="absolute left-[-300px] top-[500px] h-[550px] w-[550px] rounded-full bg-indigo-500/[0.055] blur-[150px]" />

        <div className="absolute right-[-300px] top-[850px] h-[600px] w-[600px] rounded-full bg-sky-500/[0.05] blur-[160px]" />

        <div className="absolute left-1/2 top-[1500px] h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-emerald-500/[0.035] blur-[150px]" />
      </div>

      {/* ====================================================
          HERO
      ==================================================== */}

      <section className="relative">
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-7 sm:pb-12 sm:pt-12">
          {/* Status bar */}
          <div className="mb-7 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/70 px-3 py-1.5 shadow-sm backdrop-blur-xl">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>

              <span className="text-[8px] font-black uppercase tracking-[0.17em] text-primary sm:text-[9px]">
                AI Career Intelligence
              </span>
            </div>

            <Link
              href="/jobs"
              className="group flex items-center gap-1.5 text-[9px] font-black text-muted-foreground transition-colors hover:text-primary sm:text-xs"
            >
              Explore all jobs
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Hero content */}
          <div className="max-w-4xl">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-lg bg-primary/[0.07] px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.16em] text-primary">
              <Sparkles className="h-3 w-3" />
              Built for the AI economy
            </div>

            <h1 className="max-w-4xl text-[2.75rem] font-black leading-[0.98] tracking-[-0.055em] sm:text-6xl md:text-7xl lg:text-[5.2rem]">
              Find your next
              <br />
              <span className="bg-gradient-to-r from-primary via-indigo-500 to-blue-400 bg-clip-text text-transparent">
                AI opportunity.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              Discover verified remote jobs in AI, data
              annotation, model evaluation and emerging
              technology — intelligently matched to your
              region.
            </p>

            {/* Stats */}
            <div className="mt-6 flex flex-wrap gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-card/70 px-3 py-2.5 shadow-sm backdrop-blur-xl">
                <Briefcase className="h-3.5 w-3.5 text-primary" />

                <span className="text-sm font-black">
                  {formatNumber(stats.total_jobs)}
                </span>

                <span className="text-[8px] font-bold text-muted-foreground sm:text-[9px]">
                  active jobs
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-card/70 px-3 py-2.5 shadow-sm backdrop-blur-xl">
                <Cpu className="h-3.5 w-3.5 text-indigo-500" />

                <span className="text-sm font-black">
                  {formatNumber(
                    stats.active_companies
                  )}
                </span>

                <span className="text-[8px] font-bold text-muted-foreground sm:text-[9px]">
                  platforms
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-card/70 px-3 py-2.5 shadow-sm backdrop-blur-xl">
                <Globe className="h-3.5 w-3.5 text-sky-500" />

                <span className="text-sm font-black">
                  {stats.countries}
                </span>

                <span className="text-[8px] font-bold text-muted-foreground sm:text-[9px]">
                  countries
                </span>
              </div>

              {stats.new_jobs_today > 0 && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2.5">
                  <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-500" />

                  <span className="text-sm font-black text-emerald-500">
                    +{stats.new_jobs_today}
                  </span>

                  <span className="text-[8px] font-bold text-muted-foreground sm:text-[9px]">
                    today
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ==================================================
              SEARCH APP
          ================================================== */}

          <div className="relative mt-8 overflow-hidden rounded-[1.75rem] border border-border/70 bg-card/80 shadow-[0_30px_100px_-45px_rgba(37,99,235,0.4)] backdrop-blur-2xl sm:mt-10">
            {/* top accent */}
            <div className="h-1 w-full bg-gradient-to-r from-primary via-indigo-500 to-sky-400" />

            {/* Search heading */}
            <div className="border-b border-border/50 bg-gradient-to-r from-primary/[0.035] via-transparent to-indigo-500/[0.035] px-4 py-4 sm:px-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                    <Search className="h-5 w-5" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-black sm:text-base">
                        Find your next role
                      </p>

                      <span className="hidden rounded-full bg-emerald-500/10 px-2 py-0.5 text-[7px] font-black uppercase tracking-wider text-emerald-500 sm:inline">
                        Smart Search
                      </span>
                    </div>

                    <p className="mt-0.5 text-[9px] font-medium text-muted-foreground sm:text-[10px]">
                      Search across verified AI opportunities
                    </p>
                  </div>
                </div>

                <div className="hidden items-center gap-1.5 rounded-full border border-emerald-500/15 bg-emerald-500/[0.06] px-2.5 py-1 text-[8px] font-black text-emerald-500 sm:flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  LIVE
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6">
              {/* Employment tabs */}
              <div className="mb-4 flex gap-1 overflow-x-auto rounded-[1rem] border border-border/60 bg-muted/40 p-1.5 scrollbar-none">
                {[
                  ['All Roles', ''],
                  ['Contract', 'contract'],
                  ['One-Time Gigs', 'one-time-gig'],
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
                        'flex w-full items-center justify-center whitespace-nowrap rounded-xl px-3 py-2.5 text-[9px] font-black transition-all sm:px-5 sm:text-[10px]',
                        currentType === value
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                          : 'text-muted-foreground hover:bg-background/70 hover:text-foreground'
                      )}
                    >
                      {label}

                      {value ===
                        'one-time-gig' &&
                        stats.one_time_gigs > 0 && (
                          <span
                            className={cn(
                              'ml-1.5 rounded-full px-1.5 py-0.5 text-[7px]',
                              currentType === value
                                ? 'bg-primary-foreground/15 text-primary-foreground'
                                : 'bg-amber-500/10 text-amber-500'
                            )}
                          >
                            {stats.one_time_gigs}
                          </span>
                        )}
                    </button>
                  </Link>
                ))}
              </div>

              {/* Search */}
              <div className="relative">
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
                      className="h-12 rounded-xl border-border/70 bg-background/60 px-4 text-[10px] font-black shadow-sm"
                    >
                      <SlidersHorizontal className="mr-2 h-3.5 w-3.5 text-primary" />
                      Filters
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Popular */}
              {categories.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-primary" />

                      <span className="text-[8px] font-black uppercase tracking-[0.15em] text-muted-foreground sm:text-[9px]">
                        Popular
                      </span>
                    </div>

                    <span className="text-[8px] font-semibold text-muted-foreground">
                      Quick search
                    </span>
                  </div>

                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {categories
                      .slice(0, 7)
                      .map((cat) => {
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
                            })}
                          >
                            <div
                              className={cn(
                                'flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[9px] font-black transition-all',
                                isSelected
                                  ? 'border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/15'
                                  : 'border-border/70 bg-background/70 text-muted-foreground hover:border-primary/30 hover:bg-primary/[0.04] hover:text-foreground'
                              )}
                            >
                              <span className="text-sm">
                                {cat.icon || '📋'}
                              </span>

                              {cat.name}
                            </div>
                          </Link>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Platform rail */}
              <div className="mt-5 border-t border-border/40 pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Cpu className="h-3.5 w-3.5 text-primary" />

                    <span className="text-[8px] font-black uppercase tracking-[0.15em] text-muted-foreground sm:text-[9px]">
                      Popular platforms
                    </span>
                  </div>

                  <Link
                    href="/companies"
                    className="group flex items-center gap-1 text-[8px] font-black text-primary sm:text-[9px]"
                  >
                    View all
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>

                <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                  {companies.map((comp: any) => (
                    <Link
                      key={comp.id}
                      href={`/companies/${comp.slug}`}
                    >
                      <div className="group/platform flex h-[58px] min-w-[145px] shrink-0 items-center gap-2.5 rounded-xl border border-border/60 bg-background/60 px-3 transition-all hover:border-primary/30 hover:bg-primary/[0.04]">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-card text-[10px] font-black text-primary shadow-sm">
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

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <span className="truncate text-[9px] font-black sm:text-[10px]">
                              {comp.name}
                            </span>

                            {comp.is_verified && (
                              <BadgeCheck className="h-3 w-3 shrink-0 text-emerald-500" />
                            )}
                          </div>

                          <span className="mt-0.5 block text-[7px] font-semibold text-muted-foreground sm:text-[8px]">
                            {comp.job_count || 0} active jobs
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Location */}
          <LocationBannerClient
            countryCode={userCountryCode}
            countryName={userCountryName}
            countryFlag={userCountryFlag}
          />
        </div>
      </section>

      {/* ====================================================
          TALENT POOL
      ==================================================== */}

      <TalentPoolTeaser
        count={stats.talent_pool_count}
      />

      {/* ====================================================
          FEATURED JOBS
      ==================================================== */}

      {featuredJobs &&
        featuredJobs.length > 0 && (
          <section className="relative py-9 sm:py-11">
            <div className="mx-auto max-w-6xl px-4">
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/10">
                      <Star className="h-4 w-4 fill-current" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-black tracking-tight sm:text-xl">
                          Featured roles
                        </h2>

                        <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[7px] font-black uppercase tracking-wider text-amber-500">
                          Premium
                        </span>
                      </div>

                      <p className="mt-0.5 text-[9px] text-muted-foreground sm:text-[10px]">
                        Hand-picked opportunities worth checking
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/jobs?featured=true"
                  className="group flex items-center gap-1 text-[9px] font-black text-primary sm:text-[10px]"
                >
                  See all
                  <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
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
                      <article className="group relative h-full overflow-hidden rounded-[1.4rem] border border-amber-500/20 bg-gradient-to-br from-amber-500/[0.07] via-card/80 to-card/80 p-4 shadow-sm transition-all duration-300 hover:border-amber-500/40 hover:shadow-[0_25px_70px_-35px_rgba(245,158,11,0.45)]">
                        <div className="absolute right-[-40px] top-[-40px] h-32 w-32 rounded-full bg-amber-400/10 blur-3xl" />

                        <div className="relative flex items-start justify-between gap-3">
                          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-amber-500/15 bg-amber-500/10 text-xs font-black text-amber-500">
                            {job.companies?.logo_url ? (
                              <img
                                src={
                                  job.companies
                                    .logo_url
                                }
                                alt={
                                  job.companies
                                    ?.name ||
                                  'Company'
                                }
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              job.companies?.name?.charAt(
                                0
                              ) || '🏢'
                            )}
                          </div>

                          <Badge className="rounded-full border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[7px] font-black text-amber-500">
                            <Star className="mr-1 h-2.5 w-2.5 fill-current" />
                            Featured
                          </Badge>
                        </div>

                        <h3 className="relative mt-4 line-clamp-2 text-sm font-black leading-snug">
                          {job.title}
                        </h3>

                        <div className="relative mt-2 flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground">
                          <Building2 className="h-3 w-3" />

                          <span className="truncate">
                            {job.companies?.name ||
                              'Partner Company'}
                          </span>

                          <BadgeCheck className="h-3 w-3 shrink-0 text-emerald-500" />
                        </div>

                        <div className="relative mt-4 flex flex-wrap gap-1.5">
                          <span className="rounded-lg border border-border/50 bg-background/50 px-2.5 py-1.5 text-[8px] font-bold text-muted-foreground">
                            {job.is_remote
                              ? '🌍 Remote'
                              : '📍 On-site'}
                          </span>

                          <span className="rounded-lg border border-border/50 bg-background/50 px-2.5 py-1.5 text-[8px] font-bold capitalize text-muted-foreground">
                            💼{' '}
                            {job.employment_type?.replace(
                              /-/g,
                              ' '
                            ) || 'Contract'}
                          </span>
                        </div>

                        <div className="relative mt-4 flex items-center justify-between border-t border-border/40 pt-3">
                          {job.salary_min &&
                          job.salary_max ? (
                            <span className="text-[9px] font-black text-emerald-500">
                              {job.salary_currency ||
                                '$'}{' '}
                              {job.salary_min.toLocaleString()}{' '}
                              -{' '}
                              {job.salary_max.toLocaleString()}
                              {job.salary_type && (
                                <span className="ml-1 font-medium text-muted-foreground">
                                  {getSalarySuffix(
                                    job.salary_type
                                  )}
                                </span>
                              )}
                            </span>
                          ) : (
                            <span className="text-[9px] font-semibold italic text-muted-foreground">
                              Competitive
                            </span>
                          )}

                          <ArrowRight className="h-4 w-4 text-amber-500 transition-transform group-hover:translate-x-1" />
                        </div>
                      </article>
                    </Link>
                  ))}
              </div>
            </div>
          </section>
        )}

      {/* ====================================================
          MAIN JOB FEED
      ==================================================== */}

      <section className="border-t border-border/40 py-9 sm:py-11">
        <div className="mx-auto max-w-6xl px-4">
          <Suspense fallback={<JobFeedSkeleton />}>
            <JobFeed
              searchParams={searchParams}
              newJobsToday={
                stats.new_jobs_today
              }
            />
          </Suspense>
        </div>
      </section>

      {/* ====================================================
          TRUST / FEATURES
      ==================================================== */}

      <section className="relative overflow-hidden border-t border-border/40 bg-muted/[0.12] py-10 sm:py-12">
        <div className="absolute left-1/2 top-0 h-60 w-[600px] -translate-x-1/2 rounded-full bg-primary/[0.035] blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4">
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
                  className="group rounded-[1.25rem] border border-border/60 bg-card/60 p-4 shadow-sm backdrop-blur-xl transition-all hover:border-primary/20 hover:shadow-lg"
                >
                  <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="text-xl font-black tracking-tight sm:text-2xl">
                    {formatNumber(value)}
                  </div>

                  <p className="mt-1 text-[8px] font-black uppercase tracking-[0.14em] text-muted-foreground">
                    {label}
                  </p>
                </div>
              )
            )}
          </div>

          {/* Benefits */}
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="group rounded-[1.4rem] border border-border/60 bg-card/60 p-5 shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Globe className="h-5 w-5" />
              </div>

              <h3 className="text-sm font-black">
                Region-aware jobs
              </h3>

              <p className="mt-1.5 text-[10px] leading-5 text-muted-foreground">
                Find opportunities relevant to your
                country and eligibility.
              </p>
            </div>

            <div className="group rounded-[1.4rem] border border-border/60 bg-card/60 p-5 shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-emerald-500/20 hover:shadow-lg">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                <Shield className="h-5 w-5" />
              </div>

              <h3 className="text-sm font-black">
                Direct applications
              </h3>

              <p className="mt-1.5 text-[10px] leading-5 text-muted-foreground">
                Connect directly with employers without
                unnecessary middlemen.
              </p>
            </div>

            <div className="group rounded-[1.4rem] border border-border/60 bg-card/60 p-5 shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-amber-500/20 hover:shadow-lg">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
                <Zap className="h-5 w-5" />
              </div>

              <h3 className="text-sm font-black">
                Fresh opportunities
              </h3>

              <p className="mt-1.5 text-[10px] leading-5 text-muted-foreground">
                New AI and data opportunities are
                continuously added.
              </p>
            </div>
          </div>

          {/* Trust row */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-border/40 pt-6 text-[8px] font-black text-muted-foreground sm:text-[9px]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Verified Companies
            </span>

            <span className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-primary" />
              Secure Applications
            </span>

            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-amber-500" />
              Real-time Sync
            </span>

            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-sky-500" />
              {formatNumber(stats.total_users)}+
              Community
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}