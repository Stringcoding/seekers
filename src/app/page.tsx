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
  SlidersHorizontal,
  Zap,
  Cpu,
  Layers,
  ChevronRight,
  DollarSign,
  UserPlus,
  Search,
  TrendingUp,
  HelpCircle,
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
// TYPES & HELPERS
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
// JOB FEED COMPONENT (Cards & List)
// ============================================================

async function JobFeed({
  searchParams,
  newJobsToday,
  userCountryName,
}: {
  searchParams: Promise<any> | any;
  newJobsToday: number;
  userCountryName: string;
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
      jobsQuery = jobIds.length > 0 ? jobsQuery.in('id', jobIds) : jobsQuery.eq('id', 'none');
    } else {
      jobsQuery = jobsQuery.eq('id', 'none');
    }
  }

  if (currentType) jobsQuery = jobsQuery.eq('employment_type', currentType);

  if (currentQuery) {
    jobsQuery = jobsQuery.or(`title.ilike.%${currentQuery}%,description.ilike.%${currentQuery}%`);
  }

  if (currentSort === 'latest') {
    jobsQuery = jobsQuery.order('posted_at', { ascending: false });
  } else if (currentSort === 'salary') {
    jobsQuery = jobsQuery.order('salary_max', { ascending: false, nullsFirst: false });
  } else {
    jobsQuery = jobsQuery
      .order('is_featured', { ascending: false })
      .order('posted_at', { ascending: false });
  }

  const ITEMS_PER_PAGE = 10;
  const from = (currentPage - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  jobsQuery = jobsQuery.range(from, to);

  const { data: jobsList, count: totalFilteredJobs } = await jobsQuery;
  const totalPages = Math.ceil((totalFilteredJobs || 0) / ITEMS_PER_PAGE);

  const buildUrl = (overrideParams: Record<string, string>) => {
    const urlParams = new URLSearchParams();
    if (currentCategory) urlParams.set('category', currentCategory);
    if (currentType) urlParams.set('type', currentType);
    if (currentQuery) urlParams.set('q', currentQuery);
    if (currentSort) urlParams.set('sort', currentSort);
    if (currentRemote) urlParams.set('remote', currentRemote);
    if (currentCountry) urlParams.set('country', currentCountry);

    Object.entries(overrideParams).forEach(([key, value]) => {
      if (value) urlParams.set(key, value);
      else urlParams.delete(key);
    });

    return `/?${urlParams.toString()}`;
  };

  return (
    <div className="mt-6 space-y-4">
      {/* Feed Status & Sort Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-3">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground">
            {totalFilteredJobs || 0} Jobs
          </h2>
          <p className="text-xs font-semibold text-muted-foreground">
            of {totalFilteredJobs || 0} total • showing {userCountryName} only
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground">Sort by:</span>
          <div className="relative">
            <select
              value={currentSort}
              onChange={(e) => {
                window.location.href = buildUrl({ sort: e.target.value, page: '1' });
              }}
              className="h-9 rounded-xl border border-border/80 bg-card px-3 pr-8 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="featured">Featured</option>
              <option value="latest">Latest</option>
              <option value="salary">Top Pay</option>
            </select>
          </div>
        </div>
      </div>

      {/* JOB CARDS - AI TRAINER STYLE */}
      {jobsList && jobsList.length > 0 ? (
        <div className="space-y-3.5">
          {jobsList.map((job: any) => (
            <Link key={job.id} href={`/jobs/${job.slug}`} className="block">
              <article className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/80 p-4 transition-all duration-200 hover:border-emerald-500/40 hover:bg-card hover:shadow-lg hover:shadow-emerald-500/5 sm:p-5">
                {/* Left Colored Accent Bar (App Style) */}
                <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-emerald-400 via-teal-500 to-emerald-600 rounded-l-2xl" />

                <div className="flex items-start justify-between gap-3 pl-2">
                  <div className="flex gap-3">
                    {/* Company Logo Icon Box */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/40 font-black text-foreground shadow-sm">
                      {job.companies?.logo_url ? (
                        <img
                          src={job.companies.logo_url}
                          alt={job.companies.name}
                          className="h-full w-full rounded-xl object-cover"
                        />
                      ) : (
                        <span className="text-sm">
                          {job.companies?.name?.charAt(0) || '⚡'}
                        </span>
                      )}
                    </div>

                    {/* Title & Metadata */}
                    <div className="min-w-0">
                      <h3 className="text-base font-black leading-snug tracking-tight text-foreground transition-colors group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                        {job.title}
                      </h3>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                        <span className="font-bold text-foreground">
                          {job.companies?.name || 'Partner Company'}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          🎓 Any
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 rounded bg-muted/80 px-1.5 py-0.5 text-[10px] font-bold text-foreground">
                          🆕 Today
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Salary Display (Top Right - App Style) */}
                  {job.salary_min && job.salary_max && (
                    <div className="text-right shrink-0">
                      <div className="flex items-center justify-end text-sm font-black text-amber-600 dark:text-amber-400">
                        <span>
                          {job.salary_currency || '$'}{job.salary_min}-{job.salary_max}
                        </span>
                        <HelpCircle className="ml-1 h-3.5 w-3.5 text-muted-foreground/60" />
                      </div>
                      <span className="text-[10px] font-bold text-muted-foreground">
                        {getSalarySuffix(job.salary_type) || '/hr'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Pill Badges Row */}
                <div className="mt-3.5 flex flex-wrap gap-1.5 pl-2">
                  <span className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400">
                    {job.is_remote ? 'Remote' : job.location || 'On-site'}
                  </span>

                  <span className="rounded-xl border border-border/70 bg-muted/30 px-2.5 py-1 text-[10px] font-extrabold text-muted-foreground capitalize">
                    {job.employment_type?.replace(/-/g, ' ') || 'Contract'}
                  </span>

                  {job.job_categories?.slice(0, 2).map((jc: any) => (
                    <span
                      key={jc.categories.id}
                      className="rounded-xl border border-sky-500/20 bg-sky-500/10 px-2.5 py-1 text-[10px] font-extrabold text-sky-600 dark:text-sky-400"
                    >
                      {jc.categories.name}
                    </span>
                  ))}
                </div>
              </article>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <p className="text-base font-bold text-foreground">No roles matching your criteria.</p>
          <p className="mt-1 text-xs text-muted-foreground">Try adjusting your category or search terms.</p>
          <Link href="/" className="mt-4 inline-block">
            <Button variant="outline" className="rounded-xl text-xs font-bold">
              Clear All Filters
            </Button>
          </Link>
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between border-t border-border/40 pt-4">
          <p className="text-xs font-bold text-muted-foreground">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Link
              href={buildUrl({ page: String(Math.max(1, currentPage - 1)) })}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-bold',
                currentPage <= 1 ? 'pointer-events-none opacity-40' : 'bg-card hover:bg-muted'
              )}
            >
              Previous
            </Link>
            <Link
              href={buildUrl({ page: String(Math.min(totalPages, currentPage + 1)) })}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-bold',
                currentPage >= totalPages ? 'pointer-events-none opacity-40' : 'bg-card hover:bg-muted'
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

// ============================================================
// MAIN HOME PAGE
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

  // User Country
  const userCountryCode = await getUserCountry();
  const userCountryName = getCountryName(userCountryCode);
  const userCountryFlag = getCountryFlag(userCountryCode);

  // Statistics
  const { count: totalJobsCount } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);

  const { count: oneTimeGigsCount } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('employment_type', 'one-time-gig');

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

  // Categories Fetching
  const { data: categoryData } = await supabase
    .from('job_categories')
    .select(`category_id, categories (id, name, slug, icon, is_active)`);

  const categoryCounts: Record<string, number> = {};
  const categoryMap: Record<string, Category> = {};

  if (categoryData) {
    categoryData.forEach((item: any) => {
      const cat = item.categories;
      if (cat && cat.is_active !== false) {
        categoryCounts[cat.id] = (categoryCounts[cat.id] || 0) + 1;
        if (!categoryMap[cat.id]) {
          categoryMap[cat.id] = {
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
    if (categoryMap[id]) categoryMap[id].count = count;
  }

  const categories = Object.values(categoryMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Companies / Platforms
  const { data: companiesData } = await supabase
    .from('companies')
    .select('id, name, slug, logo_url, is_verified')
    .limit(10);

  const buildUrl = (overrideParams: Record<string, string>) => {
    const urlParams = new URLSearchParams();
    Object.entries(overrideParams).forEach(([key, value]) => {
      if (value) urlParams.set(key, value);
    });
    return `/?${urlParams.toString()}`;
  };

  return (
    <main className="min-h-screen bg-background font-sans text-foreground pb-12">
      {/* Announcement Banner */}
      <div className="border-b border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-center text-xs font-bold text-emerald-700 dark:text-emerald-300">
        <span className="mr-2 rounded-md bg-emerald-500 px-1.5 py-0.5 text-[10px] font-black text-white">
          NEW
        </span>
        Prove what you know with the Certified AI Training Exam.{' '}
        <Link href="/certify" className="underline hover:text-emerald-800">
          Get certified →
        </Link>
      </div>

      <div className="mx-auto max-w-5xl px-4 pt-6">
        {/* Header Title Section */}
        <div className="space-y-1">
          <span className="text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            AI TRAINING JOB BOARD
          </span>
          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            Remote AI Training & Data Annotation Jobs
          </h1>
          <p className="text-sm font-semibold text-muted-foreground pt-1">
            <span className="font-bold text-foreground">{totalJobsCount || 0} roles</span> from{' '}
            <span className="font-bold text-foreground">{uniqueActiveCompanies || 10} platforms</span>
          </p>
        </div>

        {/* Dynamic Segment Underline Tabs (Green Accent Style) */}
        <div className="mt-6 flex border-b border-border/60 overflow-x-auto scrollbar-none">
          {[
            ['All', ''],
            ['Contract', 'contract'],
            ['One-Time Gigs', 'one-time-gig'],
            ['Full-Time', 'full-time'],
          ].map(([label, value]) => {
            const isActive = currentType === value;
            return (
              <Link key={label} href={buildUrl({ type: value })} className="relative mr-6 shrink-0 pb-3">
                <span
                  className={cn(
                    'text-sm font-extrabold transition-colors',
                    isActive
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {label}
                  {value === 'one-time-gig' && (
                    <span className="ml-1.5 text-[9px] font-black uppercase text-amber-500">
                      NEW!
                    </span>
                  )}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-emerald-500" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Search & Filter Trigger Bar */}
        <div className="mt-5 flex gap-2">
          <div className="min-w-0 flex-1">
            <JobSearch />
          </div>
          <Button
            variant="outline"
            className="h-12 w-12 shrink-0 rounded-2xl border-emerald-500/30 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
          >
            <SlidersHorizontal className="h-5 w-5" />
          </Button>
        </div>

        {/* Popular Categories (Modern Pill Scroller) */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs font-bold text-muted-foreground shrink-0">Popular:</span>
          {categories.map((cat) => {
            const isSelected = currentCategory === cat.slug;
            return (
              <Link
                key={cat.id}
                href={buildUrl({
                  category: isSelected ? '' : cat.slug,
                  type: currentType,
                })}
              >
                <button
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 rounded-2xl border px-3.5 py-1.5 text-xs font-bold transition-all',
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                      : 'border-border/80 bg-card text-foreground hover:border-emerald-500/40'
                  )}
                >
                  <span>{cat.icon || '📋'}</span>
                  <span>{cat.name}</span>
                </button>
              </Link>
            );
          })}
        </div>

        {/* Platforms Scroller (App Style Cards) */}
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2 scrollbar-none">
          {companiesData?.map((comp: any) => (
            <Link key={comp.id} href={`/companies/${comp.slug}`}>
              <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-border/70 bg-card px-3.5 py-2 shadow-xs hover:border-emerald-500/40">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted font-black text-xs">
                  {comp.logo_url ? (
                    <img src={comp.logo_url} alt={comp.name} className="h-full w-full rounded-lg object-cover" />
                  ) : (
                    comp.name.charAt(0)
                  )}
                </div>
                <span className="text-xs font-extrabold text-foreground">{comp.name}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Main Jobs Feed */}
        <Suspense fallback={<div className="p-8 text-center text-xs font-bold">Loading roles...</div>}>
          <JobFeed
            searchParams={searchParams}
            newJobsToday={totalJobsCount || 0}
            userCountryName={userCountryName}
          />
        </Suspense>
      </div>
    </main>
  );
}