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
  Filter,
  Globe,
  CheckCircle2,
  Layers,
  Cpu,
  ChevronRight,
  DollarSign,
  GraduationCap,
  UserPlus,
  Search,
  Zap,
  TrendingUp,
  CircleCheck,
  ExternalLink,
} from 'lucide-react';

import Link from 'next/link';
import { Suspense } from 'react';

// ============================================
// CONFIG
// ============================================

export const revalidate = 300;

// ============================================
// TYPES
// ============================================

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

// ============================================
// HELPERS
// ============================================

const SALARY_TYPE_SUFFIX: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const getSalarySuffix = (salaryType?: string | null): string => {
  if (!salaryType) return '';
  return SALARY_TYPE_SUFFIX[salaryType] || '';
};

// ============================================
// LOCATION BANNER
// ============================================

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
    <div className="mt-8 rounded-[2rem] border border-primary/20 bg-primary/[0.06] p-5 sm:p-6 shadow-xl shadow-primary/5 backdrop-blur-xl">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
            <MapPin className="h-6 w-6" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Jobs for your region
            </p>

            <div
              className="mt-1 flex items-center gap-2 text-lg font-black text-foreground sm:text-xl"
              suppressHydrationWarning
            >
              <span className="text-2xl">{countryFlag}</span>
              {countryName}
            </div>
          </div>
        </div>

        <button className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-primary/25 bg-primary/10 px-5 text-sm font-bold text-primary transition-all hover:bg-primary hover:text-primary-foreground">
          <Globe className="h-4 w-4" />
          Change Location
        </button>
      </div>
    </div>
  );
}

// ============================================
// JOB FEED SKELETON
// ============================================

function JobFeedSkeleton() {
  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-col gap-4 border-b border-border/50 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <div className="h-9 w-56 animate-pulse rounded-xl bg-muted/60" />
          <div className="h-5 w-72 animate-pulse rounded-lg bg-muted/40" />
        </div>

        <div className="h-12 w-64 animate-pulse rounded-2xl bg-muted/50" />
      </div>

      <div className="space-y-5">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-48 animate-pulse rounded-[2rem] border border-border/40 bg-card/50"
          />
        ))}
      </div>
    </div>
  );
}

// ============================================
// TALENT POOL
// ============================================

function TalentPoolTeaser({ count }: { count: number }) {
  return (
    <section className="border-y border-border/50 bg-gradient-to-r from-primary/[0.07] via-background to-blue-500/[0.06] py-10 sm:py-12">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-primary/20 bg-card/70 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
                <UserPlus className="h-8 w-8" />
              </div>

              <div>
                <p className="mb-1 text-xs font-black uppercase tracking-[0.18em] text-primary">
                  Talent Network
                </p>

                <h3 className="text-2xl font-black tracking-tight sm:text-3xl">
                  Join the AI Talent Pool
                </h3>

                <p className="mt-2 max-w-xl text-base font-medium leading-relaxed text-muted-foreground">
                  <span className="font-black text-primary">{count}+</span>{' '}
                  AI specialists are already discoverable by employers.
                </p>
              </div>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
              <Link href="/talent-pool" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  className="h-14 w-full rounded-2xl border-primary/25 px-6 text-base font-black sm:w-auto"
                >
                  <Users className="mr-2 h-5 w-5" />
                  Browse Talent
                </Button>
              </Link>

              <Link href="/dashboard/talent-pool" className="w-full sm:w-auto">
                <Button className="h-14 w-full rounded-2xl bg-primary px-7 text-base font-black shadow-xl shadow-primary/25 sm:w-auto">
                  <UserPlus className="mr-2 h-5 w-5" />
                  Join Talent Pool
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================
// JOB FEED
// ============================================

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
      const resolvedCategoryId = matchedCat.id;

      const { data: categoryJobs } = await supabase
        .from('job_categories')
        .select('job_id')
        .eq('category_id', resolvedCategoryId);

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
    jobsQuery = jobsQuery.order('posted_at', { ascending: false });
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

  const { data: jobsList, count: totalFilteredJobs } = await jobsQuery;

  const totalPages = Math.ceil(
    (totalFilteredJobs || 0) / ITEMS_PER_PAGE
  );

  const buildUrl = (overrideParams: Record<string, string>) => {
    const urlParams = new URLSearchParams();

    if (currentCategory) urlParams.set('category', currentCategory);
    if (currentType) urlParams.set('type', currentType);
    if (currentQuery) urlParams.set('q', currentQuery);
    if (currentSort) urlParams.set('sort', currentSort);
    if (currentRemote) urlParams.set('remote', currentRemote);
    if (currentCountry) urlParams.set('country', currentCountry);

    Object.entries(overrideParams).forEach(([key, value]) => {
      if (value) {
        urlParams.set(key, value);
      } else {
        urlParams.delete(key);
      }
    });

    return `/?${urlParams.toString()}`;
  };

  return (
    <div>
      {/* HEADER */}
      <div className="mb-7 flex flex-col gap-5 border-b border-border/50 pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              Active Job Feed
            </h2>

            <Badge className="rounded-xl bg-primary/10 px-3 py-1.5 text-sm font-black text-primary ring-1 ring-primary/20">
              {totalFilteredJobs || 0} Jobs
            </Badge>
          </div>

          <p className="mt-2 text-base font-medium text-muted-foreground">
            Fresh AI opportunities matched for your next move.
          </p>

          {newJobsToday > 0 && (
            <div className="mt-3 inline-flex items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm font-bold text-emerald-400">
              <Zap className="mr-1.5 h-4 w-4" />
              {newJobsToday} new jobs today
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-2xl border border-border/60 bg-card/70 p-1.5 shadow-lg backdrop-blur-xl">
          <span className="px-3 text-xs font-black uppercase tracking-wider text-muted-foreground">
            Sort
          </span>

          {[
            ['featured', 'Featured'],
            ['latest', 'Latest'],
            ['salary', 'Top Pay'],
          ].map(([value, label]) => (
            <Link
              key={value}
              href={buildUrl({ sort: value, page: '1' })}
            >
              <button
                className={cn(
                  'rounded-xl px-4 py-2.5 text-sm font-bold transition-all',
                  currentSort === value
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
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
        <div className="space-y-5">
          {jobsList.map((job: any) => (
            <Link key={job.id} href={`/jobs/${job.slug}`} className="block">
              <article className="group relative overflow-hidden rounded-[2rem] border border-border/60 bg-card/70 p-5 shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10 sm:p-7">
                <div className="absolute left-0 top-0 h-full w-1 bg-transparent transition-all group-hover:bg-primary" />

                <div className="flex flex-col gap-6">
                  <div className="flex items-start gap-4 sm:gap-5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-primary/20 bg-primary/10 text-lg font-black text-primary shadow-md sm:h-16 sm:w-16">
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

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start gap-2">
                        <h3 className="text-lg font-black leading-tight tracking-tight transition-colors group-hover:text-primary sm:text-xl">
                          {job.title}
                        </h3>

                        {job.is_featured && (
                          <Badge className="rounded-lg bg-amber-500/10 px-2.5 py-1 font-bold text-amber-400 ring-1 ring-amber-500/20">
                            Featured
                          </Badge>
                        )}

                        {job.is_urgent && (
                          <Badge className="rounded-lg bg-destructive/10 px-2.5 py-1 font-bold text-destructive ring-1 ring-destructive/20">
                            Urgent
                          </Badge>
                        )}
                      </div>

                      <div className="mt-2 flex items-center gap-2 text-sm font-bold text-muted-foreground">
                        <Building2 className="h-4 w-4 text-primary" />
                        {job.companies?.name || 'Partner Company'}

                        {job.companies?.is_verified && (
                          <BadgeCheck className="h-4 w-4 text-emerald-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <span className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border/60 bg-muted/50 px-3.5 text-sm font-bold text-muted-foreground">
                      <Globe className="h-4 w-4 text-primary" />
                      {job.is_remote
                        ? 'Remote'
                        : job.location || 'On-site'}
                    </span>

                    <span className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border/60 bg-muted/50 px-3.5 text-sm font-bold capitalize text-muted-foreground">
                      <Briefcase className="h-4 w-4 text-primary" />
                      {job.employment_type?.replace(/-/g, ' ') ||
                        'Contract'}
                    </span>

                    {job.salary_min && job.salary_max && (
                      <span className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 text-sm font-black text-emerald-400">
                        <DollarSign className="h-4 w-4" />
                        {job.salary_currency || '$'}{' '}
                        {job.salary_min.toLocaleString()} -{' '}
                        {job.salary_max.toLocaleString()}
                        {job.salary_type && (
                          <span className="font-bold text-muted-foreground">
                            {getSalarySuffix(job.salary_type)}
                          </span>
                        )}
                      </span>
                    )}
                  </div>

                  {job.job_categories &&
                    job.job_categories.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {job.job_categories
                          .slice(0, 3)
                          .map((jc: any) => (
                            <span
                              key={jc.categories.id}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary"
                            >
                              {jc.categories.icon && (
                                <span>{jc.categories.icon}</span>
                              )}
                              {jc.categories.name}
                            </span>
                          ))}

                        {job.job_categories.length > 3 && (
                          <span className="px-2 py-1.5 text-xs font-bold text-muted-foreground">
                            +{job.job_categories.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                  <div className="flex flex-col gap-4 border-t border-border/50 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      Posted{' '}
                      {new Date(job.posted_at).toLocaleDateString()}
                    </div>

                    <Button
                      size="lg"
                      className="h-12 rounded-2xl bg-primary px-6 text-sm font-black shadow-lg shadow-primary/20"
                    >
                      View & Apply
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-[2.5rem] border border-border/60 bg-card/60 px-6 py-20 text-center shadow-xl">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <Search className="h-9 w-9" />
          </div>

          <h3 className="text-2xl font-black">
            No matching roles found
          </h3>

          <p className="mx-auto mt-3 max-w-lg text-base font-medium leading-relaxed text-muted-foreground">
            Try changing your search or clearing one of your active filters.
          </p>

          <Link href="/" className="mt-7 inline-block">
            <Button
              variant="outline"
              className="h-12 rounded-2xl px-6 font-bold"
            >
              Reset Filters
            </Button>
          </Link>
        </div>
      )}

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="mt-8 flex flex-col gap-4 border-t border-border/50 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-bold text-muted-foreground">
            Page{' '}
            <span className="text-foreground">{currentPage}</span> of{' '}
            <span className="text-foreground">{totalPages}</span>
          </p>

          <div className="flex items-center gap-2">
            <Link
              href={buildUrl({
                page: String(Math.max(1, currentPage - 1)),
              })}
              className={cn(
                'rounded-xl border px-4 py-3 text-sm font-bold',
                currentPage <= 1
                  ? 'pointer-events-none opacity-40'
                  : 'border-border/60 hover:border-primary/50'
              )}
            >
              Previous
            </Link>

            <div className="flex gap-1.5">
              {Array.from(
                { length: Math.min(5, totalPages) },
                (_, i) => {
                  let pageNum;

                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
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
                        'flex h-11 w-11 items-center justify-center rounded-xl border text-sm font-black',
                        currentPage === pageNum
                          ? 'border-primary bg-primary text-primary-foreground shadow-lg'
                          : 'border-border/60 bg-card hover:border-primary/40'
                      )}
                    >
                      {pageNum}
                    </Link>
                  );
                }
              )}
            </div>

            <Link
              href={buildUrl({
                page: String(
                  Math.min(totalPages, currentPage + 1)
                ),
              })}
              className={cn(
                'rounded-xl border px-4 py-3 text-sm font-bold',
                currentPage >= totalPages
                  ? 'pointer-events-none opacity-40'
                  : 'border-border/60 hover:border-primary/50'
              )}
            >
              Next
            </Link>
          </div>
        </div>
      )}

      <p className="mt-5 text-center text-sm font-semibold text-muted-foreground">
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
        of {totalFilteredJobs || 0} roles
      </p>

      {/* NEWSLETTER */}
      <div className="relative mt-14 overflow-hidden rounded-[2.5rem] border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-blue-500/10 p-7 shadow-2xl sm:p-10">
        <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-black uppercase tracking-wider text-primary">
              <Mail className="h-4 w-4" />
              AI Intelligence Dispatch
            </div>

            <h3 className="text-2xl font-black tracking-tight sm:text-3xl">
              Get the best AI jobs in your inbox.
            </h3>

            <p className="mt-3 text-base font-medium leading-relaxed text-muted-foreground">
              Trending remote roles, salary insights, and AI career
              opportunities delivered every Tuesday.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
            <input
              type="email"
              placeholder="name@domain.com"
              className="h-14 w-full rounded-2xl border border-border/70 bg-background px-5 text-base font-medium outline-none focus:ring-2 focus:ring-primary sm:w-80"
            />

            <Button className="h-14 rounded-2xl px-7 text-base font-black shadow-xl shadow-primary/20">
              <Rocket className="mr-2 h-5 w-5" />
              Subscribe
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// MAIN PAGE
// ============================================

export default async function HomePage({
  searchParams,
}: {
  searchParams?: Promise<any> | any;
}) {
  const params = (await searchParams) || {};

  const currentCategory = params.category || '';
  const currentType = params.type || '';

  const supabase = await createClient();

  // ============================================
  // USER COUNTRY
  // ============================================

  const userCountryCode = await getUserCountry();
  const userCountryName = getCountryName(userCountryCode);
  const userCountryFlag = getCountryFlag(userCountryCode);

  // ============================================
  // STATS
  // ============================================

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
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .gte('posted_at', today.toISOString());

  const { count: totalCompaniesCount } = await supabase
    .from('companies')
    .select('*', { count: 'exact', head: true });

  const { data: activeCompaniesData } = await supabase
    .from('jobs')
    .select('company_id')
    .eq('is_active', true)
    .limit(500);

  const uniqueActiveCompanies = activeCompaniesData
    ? new Set(activeCompaniesData.map((j) => j.company_id)).size
    : 0;

  const { count: totalApplicationsCount } = await supabase
    .from('applications')
    .select('*', { count: 'exact', head: true });

  const { count: totalUsersCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true });

  const { data: countriesData } = await supabase
    .from('jobs')
    .select('countries')
    .eq('is_active', true)
    .limit(500);

  const uniqueCountries = new Set<string>();

  countriesData?.forEach((job: any) => {
    if (job.countries && Array.isArray(job.countries)) {
      job.countries.forEach((c: string) =>
        uniqueCountries.add(c)
      );
    }
  });

  const { count: talentPoolCount } = await supabase
    .from('talent_pool_entries')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);

  const stats: Stats = {
    total_jobs: totalJobsCount || 0,
    active_jobs: totalJobsCount || 0,
    featured_jobs: featuredJobsCount || 0,
    urgent_jobs: urgentJobsCount || 0,
    total_companies: totalCompaniesCount || 0,
    active_companies: uniqueActiveCompanies || 0,
    total_applications: totalApplicationsCount || 0,
    total_users: totalUsersCount || 0,
    new_jobs_today: newJobsToday || 0,
    one_time_gigs: oneTimeGigsCount || 0,
    remote_jobs: remoteJobsCount || 0,
    countries: uniqueCountries.size || 0,
    talent_pool_count: talentPoolCount || 0,
  };

  // ============================================
  // CATEGORIES
  // ============================================

  const { data: categoryData } = await supabase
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

  const categoryCounts: Record<string, number> = {};
  const categoryMap: Record<string, Category> = {};

  if (categoryData) {
    categoryData.forEach((item: any) => {
      const cat = item.categories;

      if (cat && cat.is_active !== false) {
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

  for (const [id, count] of Object.entries(categoryCounts)) {
    if (categoryMap[id]) {
      categoryMap[id].count = count;
    }
  }

  const categories = Object.values(categoryMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // ============================================
  // COMPANIES
  // ============================================

  const { data: companiesData } = await supabase
    .from('companies')
    .select(
      'id, name, slug, logo_url, is_verified'
    )
    .eq('is_verified', true)
    .limit(20);

  const companiesWithCounts = await Promise.all(
    (companiesData || []).map(async (company: any) => {
      const { count } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('company_id', company.id)
        .eq('is_active', true);

      return {
        ...company,
        job_count: count || 0,
      };
    })
  );

  const companies = companiesWithCounts
    .sort(
      (a, b) =>
        (b.job_count || 0) - (a.job_count || 0)
    )
    .slice(0, 12);

  // ============================================
  // FEATURED JOBS
  // ============================================

  const { data: featuredJobs } = await supabase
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
    .order('posted_at', { ascending: false })
    .limit(6);

  // ============================================
  // URL BUILDER
  // ============================================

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

  // ============================================
  // UI
  // ============================================

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      {/* BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-180px] h-[600px] w-[1000px] -translate-x-1/2 rounded-full bg-primary/10 blur-[160px]" />
        <div className="absolute left-[-200px] top-[500px] h-[500px] w-[500px] rounded-full bg-primary/[0.06] blur-[140px]" />
        <div className="absolute right-[-200px] top-[800px] h-[500px] w-[500px] rounded-full bg-blue-500/[0.06] blur-[140px]" />
      </div>

      {/* ========================================
          HERO
      ======================================== */}

      <section className="relative px-4 pb-10 pt-10 sm:pb-14 sm:pt-16 lg:pt-20">
        <div className="container mx-auto max-w-6xl">
          <div className="mx-auto max-w-5xl text-center">
            {/* EYEBROW */}
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2.5 text-xs font-black uppercase tracking-[0.16em] text-primary shadow-lg shadow-primary/10 sm:text-sm">
              <Sparkles className="h-4 w-4" />
              AI Career Intelligence
              {stats.new_jobs_today > 0 && (
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-black text-emerald-400">
                  +{stats.new_jobs_today} today
                </span>
              )}
            </div>

            {/* TITLE */}
            <h1 className="text-5xl font-black leading-[0.98] tracking-[-0.04em] sm:text-6xl md:text-7xl lg:text-[5.5rem]">
              Find Your Next
              <span className="mt-2 block bg-gradient-to-r from-primary via-primary-400 to-blue-400 bg-clip-text text-transparent">
                AI Remote Career
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-3xl text-lg font-medium leading-relaxed text-muted-foreground sm:text-xl">
              Discover verified remote AI, data annotation, evaluation,
              training, and machine learning opportunities from leading
              companies around the world.
            </p>

            {/* QUICK STATS */}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-lg backdrop-blur-xl">
                <div className="text-2xl font-black text-primary sm:text-3xl">
                  {stats.total_jobs}+
                </div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Active Jobs
                </div>
              </div>

              <div className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-lg backdrop-blur-xl">
                <div className="text-2xl font-black text-emerald-400 sm:text-3xl">
                  {stats.active_companies}+
                </div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Platforms
                </div>
              </div>

              <div className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-lg backdrop-blur-xl">
                <div className="text-2xl font-black text-blue-400 sm:text-3xl">
                  {stats.countries}+
                </div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Countries
                </div>
              </div>

              <div className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-lg backdrop-blur-xl">
                <div className="text-2xl font-black text-amber-400 sm:text-3xl">
                  {stats.talent_pool_count}+
                </div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  AI Specialists
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link href="/jobs">
                <Button
                  size="lg"
                  className="h-14 w-full rounded-2xl px-8 text-base font-black shadow-2xl shadow-primary/25 sm:w-auto"
                >
                  <Search className="mr-2 h-5 w-5" />
                  Explore AI Jobs
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>

              <Link href="/academy">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-14 w-full rounded-2xl border-2 border-primary/20 bg-card/60 px-8 text-base font-black sm:w-auto"
                >
                  <GraduationCap className="mr-2 h-5 w-5" />
                  AI Job Training
                </Button>
              </Link>
            </div>

            {/* TRUST */}
            <div className="mt-7 flex flex-wrap justify-center gap-x-7 gap-y-3 text-sm font-bold text-muted-foreground">
              <span className="flex items-center gap-2">
                <CircleCheck className="h-4 w-4 text-emerald-400" />
                Free Access
              </span>

              <span className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                Verified Employers
              </span>

              <span className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-400" />
                Fresh Opportunities
              </span>
            </div>
          </div>

          {/* ========================================
              SEARCH APP PANEL
          ======================================== */}

          <div className="mt-12 rounded-[2.5rem] border border-border/60 bg-card/75 p-5 shadow-2xl shadow-primary/10 backdrop-blur-2xl sm:mt-14 sm:p-8">
            {/* TYPE TABS */}
            <div className="mb-7 overflow-x-auto">
              <div className="mx-auto flex min-w-max rounded-2xl border border-border/60 bg-muted/50 p-1.5 sm:max-w-3xl">
                {[
                  ['', 'All Roles'],
                  ['contract', 'Contract'],
                  ['one-time-gig', 'Gigs'],
                  ['full-time', 'Full-Time'],
                ].map(([value, label]) => (
                  <Link
                    key={label}
                    href={buildUrl({ type: value })}
                    className="flex-1"
                  >
                    <button
                      className={cn(
                        'min-w-[110px] rounded-xl px-5 py-3.5 text-sm font-black transition-all sm:min-w-0',
                        currentType === value
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {label}

                      {value === 'one-time-gig' &&
                        stats.one_time_gigs > 0 && (
                          <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-400">
                            {stats.one_time_gigs}
                          </span>
                        )}
                    </button>
                  </Link>
                ))}
              </div>
            </div>

            {/* SEARCH */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="min-w-0 flex-1">
                <JobSearch />
              </div>

              <Link href="/jobs">
                <Button
                  variant="outline"
                  className="h-14 w-full rounded-2xl px-6 text-base font-black sm:w-auto"
                >
                  <Filter className="mr-2 h-5 w-5 text-primary" />
                  Filters
                </Button>
              </Link>
            </div>

            {/* CATEGORIES */}
            <div className="mt-8">
              <div className="mb-4 flex items-center gap-2 text-sm font-black uppercase tracking-wider text-muted-foreground">
                <Layers className="h-5 w-5 text-primary" />
                Browse Categories
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2">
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
                      className="shrink-0"
                    >
                      <button
                        className={cn(
                          'flex h-12 items-center gap-2 rounded-2xl border px-4 text-sm font-black transition-all',
                          isSelected
                            ? 'border-primary bg-primary text-primary-foreground shadow-lg'
                            : 'border-border/60 bg-background/50 hover:border-primary/40 hover:bg-primary/5'
                        )}
                      >
                        <span className="text-base">
                          {cat.icon || '📋'}
                        </span>

                        {cat.name}

                        <span
                          className={cn(
                            'rounded-lg px-2 py-0.5 text-xs',
                            isSelected
                              ? 'bg-primary-foreground/20'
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

            {/* PLATFORMS */}
            <div className="mt-8 border-t border-border/50 pt-7">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-muted-foreground">
                  <Cpu className="h-5 w-5 text-primary" />
                  Top AI Platforms
                </div>

                <Link
                  href="/companies"
                  className="flex items-center gap-1 text-sm font-bold text-primary"
                >
                  View all
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2">
                {companies.map((comp: any) => (
                  <Link
                    key={comp.id}
                    href={`/companies/${comp.slug}`}
                    className="shrink-0"
                  >
                    <div className="flex h-14 items-center gap-3 rounded-2xl border border-border/60 bg-background/50 px-4 transition-all hover:border-primary/40 hover:bg-primary/5">
                      <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-sm font-black text-primary">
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

                      <span className="text-sm font-black">
                        {comp.name}
                      </span>

                      {comp.is_verified && (
                        <BadgeCheck className="h-4 w-4 text-emerald-400" />
                      )}

                      <span className="rounded-lg bg-muted px-2 py-1 text-xs font-black text-muted-foreground">
                        {comp.job_count || 0}
                      </span>
                    </div>
                  </Link>
                ))}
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

      {/* TALENT */}
      <TalentPoolTeaser count={stats.talent_pool_count} />

      {/* ========================================
          FEATURED JOBS
      ======================================== */}

      {featuredJobs && featuredJobs.length > 0 && (
        <section className="border-b border-border/50 bg-muted/[0.15] py-12 sm:py-16">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-black uppercase tracking-wider text-amber-400">
                  <Star className="h-5 w-5 fill-current" />
                  Premium Opportunities
                </div>

                <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                  Featured AI Roles
                </h2>

                <p className="mt-2 text-base font-medium text-muted-foreground">
                  Hand-picked opportunities worth your attention.
                </p>
              </div>

              <Link href="/jobs?featured=true">
                <Button
                  variant="ghost"
                  className="rounded-xl font-black"
                >
                  View all
                  <ChevronRight className="ml-1 h-5 w-5" />
                </Button>
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredJobs.slice(0, 3).map((job: any) => (
                <Link
                  key={job.id}
                  href={`/jobs/${job.slug}`}
                  className="group"
                >
                  <article className="flex h-full flex-col justify-between rounded-[2rem] border border-amber-500/20 bg-card/70 p-6 shadow-xl backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-amber-500/50 hover:shadow-2xl">
                    <div>
                      <div className="mb-5 flex items-center justify-between">
                        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-amber-500/20 bg-amber-500/10 text-lg font-black text-amber-400">
                          {job.companies?.logo_url ? (
                            <img
                              src={job.companies.logo_url}
                              alt={job.companies.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            job.companies?.name?.charAt(0) ||
                            '🏢'
                          )}
                        </div>

                        <Badge className="rounded-xl bg-amber-500/10 px-3 py-1.5 font-black text-amber-400 ring-1 ring-amber-500/20">
                          <Star className="mr-1.5 h-3.5 w-3.5 fill-current" />
                          Featured
                        </Badge>
                      </div>

                      <h3 className="line-clamp-2 text-xl font-black leading-tight transition-colors group-hover:text-primary">
                        {job.title}
                      </h3>

                      <p className="mt-2 text-sm font-bold text-muted-foreground">
                        {job.companies?.name ||
                          'Partner Company'}
                      </p>
                    </div>

                    <div className="mt-7 flex flex-col gap-3 border-t border-border/50 pt-5">
                      <div className="flex items-center justify-between gap-3 text-sm font-bold">
                        <span className="text-muted-foreground">
                          {job.is_remote
                            ? '🌍 Remote'
                            : '📍 On-site'}
                        </span>

                        {job.salary_min &&
                        job.salary_max ? (
                          <span className="rounded-xl bg-emerald-500/10 px-3 py-1.5 font-black text-emerald-400">
                            {job.salary_currency || '$'}{' '}
                            {job.salary_min.toLocaleString()} -
                            {job.salary_max.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">
                            Competitive
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================
          JOB FEED
      ======================================== */}

      <section className="py-12 sm:py-16">
        <div className="container mx-auto max-w-6xl px-4">
          <Suspense fallback={<JobFeedSkeleton />}>
            <JobFeed
              searchParams={searchParams}
              newJobsToday={stats.new_jobs_today}
            />
          </Suspense>
        </div>
      </section>

      {/* ========================================
          PLATFORM BENEFITS
      ======================================== */}

      <section className="border-t border-border/50 bg-muted/[0.15] py-14 sm:py-20">
        <div className="container mx-auto max-w-6xl px-4">
          {/* STATS */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-[2rem] border border-border/60 bg-card/70 p-6 text-center shadow-xl">
              <Briefcase className="mx-auto mb-4 h-7 w-7 text-primary" />
              <div className="text-3xl font-black sm:text-4xl">
                {stats.total_jobs}+
              </div>
              <p className="mt-1 text-xs font-black uppercase tracking-wider text-muted-foreground">
                Active Jobs
              </p>
            </div>

            <div className="rounded-[2rem] border border-border/60 bg-card/70 p-6 text-center shadow-xl">
              <Building2 className="mx-auto mb-4 h-7 w-7 text-emerald-400" />
              <div className="text-3xl font-black sm:text-4xl">
                {stats.active_companies}+
              </div>
              <p className="mt-1 text-xs font-black uppercase tracking-wider text-muted-foreground">
                Platforms
              </p>
            </div>

            <div className="rounded-[2rem] border border-border/60 bg-card/70 p-6 text-center shadow-xl">
              <TrendingUp className="mx-auto mb-4 h-7 w-7 text-amber-400" />
              <div className="text-3xl font-black sm:text-4xl">
                {stats.total_applications}+
              </div>
              <p className="mt-1 text-xs font-black uppercase tracking-wider text-muted-foreground">
                Applications
              </p>
            </div>

            <div className="rounded-[2rem] border border-border/60 bg-card/70 p-6 text-center shadow-xl">
              <Zap className="mx-auto mb-4 h-7 w-7 text-blue-400" />
              <div className="text-3xl font-black sm:text-4xl">
                {stats.one_time_gigs}
              </div>
              <p className="mt-1 text-xs font-black uppercase tracking-wider text-muted-foreground">
                One-Time Gigs
              </p>
            </div>
          </div>

          {/* FEATURES */}
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <div className="rounded-[2rem] border border-border/60 bg-card/70 p-7 shadow-xl">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Globe className="h-7 w-7" />
              </div>

              <h3 className="text-xl font-black">
                Global Opportunities
              </h3>

              <p className="mt-3 text-base font-medium leading-relaxed text-muted-foreground">
                Find remote AI work based on your country,
                eligibility, and available opportunities.
              </p>
            </div>

            <div className="rounded-[2rem] border border-border/60 bg-card/70 p-7 shadow-xl">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                <Shield className="h-7 w-7" />
              </div>

              <h3 className="text-xl font-black">
                Verified & Direct
              </h3>

              <p className="mt-3 text-base font-medium leading-relaxed text-muted-foreground">
                Apply directly through employer platforms without
                unnecessary middlemen or placement fees.
              </p>
            </div>

            <div className="rounded-[2rem] border border-border/60 bg-card/70 p-7 shadow-xl">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400">
                <Zap className="h-7 w-7" />
              </div>

              <h3 className="text-xl font-black">
                Fresh AI Jobs
              </h3>

              <p className="mt-3 text-base font-medium leading-relaxed text-muted-foreground">
                Discover new AI training, evaluation, annotation,
                and remote opportunities as they become available.
              </p>
            </div>
          </div>

          {/* FINAL TRUST BAR */}
          <div className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-4 border-t border-border/50 pt-9 text-sm font-bold text-muted-foreground">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              Verified Companies
            </span>

            <span className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Secure Applications
            </span>

            <span className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-400" />
              Fresh Job Sync
            </span>

            <span className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-400" />
              {stats.total_users}+ Community
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}