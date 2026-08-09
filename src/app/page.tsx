// app/page.tsx

import { createClient } from '@/lib/supabase/server';
import { JobSearch } from '@/components/jobs/job-search';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { getUserCountry, getCountryName, getCountryFlag } from '@/lib/utils/country';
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
  Clock as ClockIcon,
  Users as UsersIcon,
  Briefcase as BriefcaseIcon,
  Mail as MailIcon,
  MapPin as MapPinIcon,
  Star as StarIcon,
  Filter as FilterIcon,
  Globe as GlobeIcon,
  Shield as ShieldIcon,
  CheckCircle2 as CheckCircleIcon,
  Zap as ZapIcon,
  TrendingUp,
  Cpu,
  Layers,
  ChevronRight,
  Loader2,
  DollarSign,
  GraduationCap,
  UserPlus,
  Search,
  SlidersHorizontal,
  HelpCircle,
} from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { ErrorBoundary } from '@/components/shared/error-boundary';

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
// HELPER FUNCTIONS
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
// LOCATION BANNER CLIENT COMPONENT
// ============================================

function LocationBannerClient({ countryCode, countryName, countryFlag }: { 
  countryCode: string; 
  countryName: string; 
  countryFlag: string;
}) {
  return (
    <div className="mt-8 p-5 rounded-3xl bg-gradient-to-r from-primary/10 via-card/60 to-primary/5 border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-2xl shadow-xl shadow-primary/5 transition-all duration-300 hover:border-primary/40">
      <div className="flex items-center gap-3.5 text-xs md:text-sm font-medium">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary/25 to-primary/10 flex items-center justify-center text-primary shrink-0 shadow-inner border border-primary/20">
          <MapPinIcon className="h-5 w-5" />
        </div>
        <div>
          <span className="text-muted-foreground block text-[10px] uppercase tracking-wider font-bold">Detected Region</span>
          <span className="font-extrabold text-foreground text-sm sm:text-base flex items-center gap-2 mt-0.5" suppressHydrationWarning>
            <span className="text-lg">{countryFlag}</span> {countryName}
          </span>
        </div>
      </div>
      <button className="text-xs font-semibold text-primary hover:text-primary-foreground transition-all duration-300 flex items-center gap-2 bg-primary/10 hover:bg-primary px-4 py-2.5 rounded-2xl border border-primary/25 shadow-sm">
        <GlobeIcon className="h-4 w-4" />
        Change Location
      </button>
    </div>
  );
}

// ============================================
// JOB FEED LOADING SKELETON
// ============================================

function JobFeedSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="p-5 rounded-2xl bg-card/40 border border-border/40 h-28 flex items-center justify-between backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-muted/60" />
            <div className="space-y-2.5">
              <div className="h-4 w-52 bg-muted/60 rounded-lg" />
              <div className="h-3 w-36 bg-muted/40 rounded-lg" />
              <div className="h-3 w-28 bg-muted/30 rounded-lg" />
            </div>
          </div>
          <div className="h-10 w-32 bg-muted/50 rounded-2xl" />
        </div>
      ))}
    </div>
  );
}

// ============================================
// TALENT POOL TEASER BANNER
// ============================================

function TalentPoolTeaser({ count }: { count: number }) {
  return (
    <section className="py-8 bg-gradient-to-r from-primary/5 via-sky-500/5 to-purple-500/5 border-y border-border/40">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 rounded-3xl bg-card/50 backdrop-blur-2xl border border-border/60 shadow-xl">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-sky-500/20 flex items-center justify-center text-primary shadow-inner border border-primary/30 shrink-0">
              <UserPlus className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold font-heading tracking-tight">Join the AI Talent Pool</h3>
              <p className="text-sm text-muted-foreground">
                <span className="font-bold text-primary">{count}+</span> AI specialists already discovered by top employers
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/talent-pool">
              <Button 
                variant="outline" 
                className="gap-2 rounded-2xl border-primary/30 hover:bg-primary/10 text-primary-foreground font-semibold px-6 py-6"
              >
                <Users className="h-5 w-5" />
                Browse Talent
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/dashboard/talent-pool">
              <Button className="gap-2.5 rounded-2xl bg-gradient-to-r from-primary to-sky-600 hover:from-primary/90 hover:to-sky-700 text-primary-foreground font-bold shadow-xl shadow-primary/30 transition-all duration-300 hover:scale-[1.02] px-8 py-6">
                <UserPlus className="h-5 w-5" />
                Opt In Now
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================
// ISOLATED JOB FEED SERVER COMPONENT
// ============================================

async function JobFeed({ searchParams, newJobsToday }: { searchParams: Promise<any> | any; newJobsToday: number }) {
  const params = await searchParams || {};
  const currentCategory = params.category || '';
  const currentType = params.type || '';
  const currentQuery = params.q || '';
  const currentSort = params.sort || 'featured';
  const currentRemote = params.remote || '';
  const currentCountry = params.country || '';
  const currentPage = parseInt(params.page || '1');

  const supabase = await createClient();

  // ✅ FIX: Added job_categories join with nested categories
  let jobsQuery = supabase
    .from('jobs')
    .select(`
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
    `, { count: 'exact' })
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

      const jobIds = categoryJobs?.map(j => j.job_id) || [];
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
    jobsQuery = jobsQuery.or(`title.ilike.%${currentQuery}%,description.ilike.%${currentQuery}%`);
  }

  if (currentSort === 'latest') {
    jobsQuery = jobsQuery.order('posted_at', { ascending: false });
  } else if (currentSort === 'salary') {
    jobsQuery = jobsQuery.order('salary_max', { ascending: false, nullsFirst: false });
  } else {
    jobsQuery = jobsQuery.order('is_featured', { ascending: false }).order('posted_at', { ascending: false });
  }

  const ITEMS_PER_PAGE = 7;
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
      if (value) {
        urlParams.set(key, value);
      } else {
        urlParams.delete(key);
      }
    });
    return `/?${urlParams.toString()}`;
  };

  return (
    <div className="mt-6 space-y-4">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/40 pb-3">
        <div>
          <h2 className="text-xl font-black text-foreground sm:text-2xl">
            {totalFilteredJobs || 0} {totalFilteredJobs === 1 ? 'Job' : 'Jobs'}
          </h2>
          <p className="text-xs font-semibold text-muted-foreground">
            {totalFilteredJobs || 0} of {totalFilteredJobs || 0} total roles • showing{' '}
            {newJobsToday > 0 && (
              <span className="text-emerald-500">{newJobsToday} new today</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground">Sort:</span>
          <Link href={buildUrl({ sort: 'featured', page: '1' })}>
            <button className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all duration-300 ${currentSort === 'featured' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'text-muted-foreground hover:text-foreground'}`}>
              Featured
            </button>
          </Link>
          <Link href={buildUrl({ sort: 'latest', page: '1' })}>
            <button className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all duration-300 ${currentSort === 'latest' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'text-muted-foreground hover:text-foreground'}`}>
              Latest
            </button>
          </Link>
          <Link href={buildUrl({ sort: 'salary', page: '1' })}>
            <button className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all duration-300 ${currentSort === 'salary' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'text-muted-foreground hover:text-foreground'}`}>
              Top Pay
            </button>
          </Link>
        </div>
      </div>

      {/* JOB CARDS WITH CATEGORIES */}
      {jobsList && jobsList.length > 0 ? (
        <div className="space-y-3.5">
          {jobsList.map((job: any) => (
            <Link key={job.id} href={`/jobs/${job.slug}`}>
              <article className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/50 backdrop-blur-sm p-4 sm:p-5 transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
                {/* Primary Accent Bar */}
                <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-primary to-sky-600 rounded-l-2xl opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex gap-3">
                    {/* Company Logo */}
                    <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-muted/40 text-base sm:text-lg font-black overflow-hidden">
                      {job.companies?.logo_url ? (
                        <img src={job.companies.logo_url} alt={job.companies.name} className="w-full h-full object-cover" />
                      ) : (
                        job.companies?.name?.charAt(0) || '🏢'
                      )}
                    </div>

                    {/* Job Details */}
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-extrabold leading-snug tracking-tight text-foreground group-hover:text-primary transition-colors">
                        {job.title}
                      </h3>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                        <span className="font-bold text-foreground">{job.companies?.name || 'Partner Company'}</span>
                        {job.companies?.is_verified && (
                          <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
                        )}
                        <span>•</span>
                        <span className="bg-muted/80 px-1.5 py-0.5 rounded text-[10px] font-bold text-foreground">
                          {new Date(job.posted_at).toLocaleDateString()}
                        </span>
                      </div>

                      {/* ✅ CATEGORY TAGS - DISPLAYED HERE */}
                      {job.job_categories && job.job_categories.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {job.job_categories.slice(0, 3).map((jc: any) => (
                            <span 
                              key={jc.categories.id} 
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-primary/10 border border-primary/20 text-[10px] font-semibold text-primary"
                            >
                              {jc.categories.icon && <span>{jc.categories.icon}</span>}
                              {jc.categories.name}
                            </span>
                          ))}
                          {job.job_categories.length > 3 && (
                            <span className="text-[10px] text-muted-foreground font-medium">
                              +{job.job_categories.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Salary Tag */}
                  {job.salary_min && job.salary_max && (
                    <div className="text-right shrink-0">
                      <div className="flex items-center justify-end text-sm font-black text-emerald-500">
                        <span>
                          {job.salary_currency || '$'} {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()}
                        </span>
                        <HelpCircle className="ml-1 h-3.5 w-3.5 text-muted-foreground/60" />
                      </div>
                      <span className="text-[10px] font-bold text-muted-foreground">
                        {job.salary_type && getSalarySuffix(job.salary_type)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Badges */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  <span className="rounded-xl border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-extrabold text-primary">
                    {job.is_remote ? '🌍 Remote' : `📍 ${job.location || 'On-site'}`}
                  </span>

                  <span className="rounded-xl border border-border/70 bg-muted/30 px-2.5 py-1 text-[10px] font-extrabold text-muted-foreground capitalize">
                    {job.employment_type?.replace(/-/g, ' ') || 'Contract'}
                  </span>

                  {job.is_featured && (
                    <span className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-extrabold text-amber-500">
                      ⭐ Featured
                    </span>
                  )}

                  {job.is_urgent && (
                    <span className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-[10px] font-extrabold text-rose-500 animate-pulse">
                      🔥 Urgent
                    </span>
                  )}
                </div>
              </article>
            </Link>
          ))}
        </div>
      ) : (
        <div className="p-16 text-center rounded-3xl bg-card/40 border border-border/50 backdrop-blur-2xl shadow-xl">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5 text-3xl shadow-inner border border-primary/20">
            🔍
          </div>
          <h3 className="font-extrabold text-xl mb-2 font-heading">No matching roles found</h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto mb-8 leading-relaxed">
            We couldn't find any positions matching your active filters. Try clearing your search query or adjusting your filters.
          </p>
          <Link href="/">
            <Button variant="outline" size="sm" className="rounded-2xl font-bold px-6 py-3 border-border/80 bg-card/60 hover:bg-primary/10">
              Reset All Filters
            </Button>
          </Link>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 mt-8 border-t border-border/40">
          <div className="text-xs text-muted-foreground font-semibold">
            Page <span className="font-bold text-foreground">{currentPage}</span> of{' '}
            <span className="font-bold text-foreground">{totalPages}</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={buildUrl({ page: String(Math.max(1, currentPage - 1)) })}
              className={cn(
                'px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all duration-300 backdrop-blur-xl',
                currentPage <= 1
                  ? 'border-border/20 text-muted-foreground cursor-not-allowed pointer-events-none opacity-40'
                  : 'border-border/60 bg-card/60 hover:border-primary/50 hover:bg-primary/10 text-foreground shadow-sm'
              )}
            >
              Previous
            </Link>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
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
                    href={buildUrl({ page: String(pageNum) })}
                    className={cn(
                      'w-10 h-10 rounded-2xl text-xs font-extrabold border transition-all duration-300 flex items-center justify-center shadow-lg',
                      currentPage === pageNum
                        ? 'bg-primary text-primary-foreground border-primary shadow-primary/30 scale-110'
                        : 'border-border/60 bg-card/50 hover:border-primary/40 hover:bg-primary/10 text-foreground'
                    )}
                  >
                    {pageNum}
                  </Link>
                );
              })}
            </div>
            <Link
              href={buildUrl({ page: String(Math.min(totalPages, currentPage + 1)) })}
              className={cn(
                'px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all duration-300 backdrop-blur-xl',
                currentPage >= totalPages
                  ? 'border-border/20 text-muted-foreground cursor-not-allowed pointer-events-none opacity-40'
                  : 'border-border/60 bg-card/60 hover:border-primary/50 hover:bg-primary/10 text-foreground shadow-sm'
              )}
            >
              Next
            </Link>
          </div>
        </div>
      )}

      <div className="text-center text-xs text-muted-foreground mt-4 font-semibold">
        Showing results {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, totalFilteredJobs || 0)}–
        {Math.min(currentPage * ITEMS_PER_PAGE, totalFilteredJobs || 0)} of {totalFilteredJobs || 0} total roles
      </div>
    </div>
  );
}

// ============================================
// MAIN PAGE COMPONENT
// ============================================

export default async function HomePage({ searchParams }: { searchParams?: Promise<any> | any }) {
  const params = await searchParams || {};
  const currentCategory = params.category || '';
  const currentType = params.type || '';

  const supabase = await createClient();

  // 1. GET USER COUNTRY
  const userCountryCode = await getUserCountry();
  const userCountryName = getCountryName(userCountryCode);
  const userCountryFlag = getCountryFlag(userCountryCode);

  // 2. FETCH ALL STATS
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
    ? new Set(activeCompaniesData.map(j => j.company_id)).size 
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
      job.countries.forEach((c: string) => uniqueCountries.add(c));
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

  // 3. FETCH CATEGORIES WITH COUNTS
  const { data: categoryData } = await supabase
    .from('job_categories')
    .select(`
      category_id,
      categories (
        id,
        name,
        slug,
        icon,
        is_active
      )
    `);

  const categoryCounts: Record<string, number> = {};
  const categoryMap: Record<string, Category> = {};

  if (categoryData) {
    categoryData.forEach((item: any) => {
      const cat = item.categories;
      if (cat && cat.is_active !== false) {
        const catId = cat.id;
        categoryCounts[catId] = (categoryCounts[catId] || 0) + 1;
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

  // 4. FETCH COMPANIES WITH JOB COUNTS
  const { data: companiesData } = await supabase
    .from('companies')
    .select('id, name, slug, logo_url, is_verified')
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
    .sort((a, b) => (b.job_count || 0) - (a.job_count || 0))
    .slice(0, 12);

  const buildUrl = (overrideParams: Record<string, string>) => {
    const urlParams = new URLSearchParams();
    Object.entries(overrideParams).forEach(([key, value]) => {
      if (value) urlParams.set(key, value);
    });
    return `/?${urlParams.toString()}`;
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground relative overflow-hidden">
      {/* AMBIENT BACKGROUND GLOWS */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[550px] bg-gradient-to-b from-primary/20 via-primary/5 to-transparent rounded-full blur-[160px] opacity-90" />
        <div className="absolute top-64 -left-32 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[140px]" />
        <div className="absolute top-96 -right-32 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[150px]" />
      </div>

      <div className="container mx-auto px-4 max-w-4xl pt-6 pb-12">
        {/* Top Banner - New Certification */}
        <div className="border-b border-primary/20 bg-primary/10 px-4 py-2 text-center text-xs font-bold text-primary dark:text-primary mb-4 rounded-2xl">
          <span className="mr-2 rounded bg-primary px-1.5 py-0.5 text-[10px] font-black text-white">
            NEW
          </span>
          Prove what you know with the Certified AI Training Fundamentals exam.{' '}
          <Link href="/academy" className="underline font-extrabold hover:text-primary/80">
            Get certified
          </Link>
        </div>

        {/* Header */}
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-primary">
            AI TRAINING JOB BOARD
          </span>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Remote AI Training & <br className="sm:hidden" />
            <span className="bg-gradient-to-r from-primary via-primary-400 to-sky-400 bg-clip-text text-transparent">
              Data Annotation Jobs
            </span>
          </h1>
          <p className="text-xs font-semibold text-muted-foreground">
            {stats.total_jobs} roles from {stats.active_companies} platforms •{' '}
            {stats.new_jobs_today > 0 && (
              <span className="text-emerald-500">{stats.new_jobs_today} new today</span>
            )}
          </p>
        </div>

        {/* Employment Type Tabs */}
        <div className="mt-6 flex border-b border-border/60 overflow-x-auto scrollbar-none gap-6">
          <Link href={buildUrl({ type: '', page: '1' })} className="relative shrink-0 pb-3">
            <span className={cn(
              'text-xs font-extrabold transition-colors sm:text-sm',
              !currentType ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}>
              All Roles
            </span>
            {!currentType && <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary" />}
          </Link>
          <Link href={buildUrl({ type: 'contract', page: '1' })} className="relative shrink-0 pb-3">
            <span className={cn(
              'text-xs font-extrabold transition-colors sm:text-sm',
              currentType === 'contract' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}>
              Contract
            </span>
            {currentType === 'contract' && <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary" />}
          </Link>
          <Link href={buildUrl({ type: 'one-time-gig', page: '1' })} className="relative shrink-0 pb-3">
            <span className={cn(
              'text-xs font-extrabold transition-colors sm:text-sm',
              currentType === 'one-time-gig' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}>
              One-Time Gigs
              {stats.one_time_gigs > 0 && (
                <span className="ml-1 text-[9px] font-black uppercase text-amber-500">NEW!</span>
              )}
            </span>
            {currentType === 'one-time-gig' && <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary" />}
          </Link>
          <Link href={buildUrl({ type: 'full-time', page: '1' })} className="relative shrink-0 pb-3">
            <span className={cn(
              'text-xs font-extrabold transition-colors sm:text-sm',
              currentType === 'full-time' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}>
              Full-Time
            </span>
            {currentType === 'full-time' && <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary" />}
          </Link>
        </div>

        {/* Search Bar */}
        <div className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <JobSearch />
          </div>
          <Link href="/jobs">
            <Button variant="outline" className="h-11 w-11 shrink-0 rounded-xl border-border/70 bg-card/70 hover:bg-primary/10 hover:border-primary/40 gap-2.5 font-bold transition-all backdrop-blur-md shadow-sm">
              <FilterIcon className="h-4 w-4 text-primary" />
            </Button>
          </Link>
        </div>

        {/* Popular Categories */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-muted-foreground shrink-0">Popular:</span>
          {categories.slice(0, 6).map((cat) => (
            <Link key={cat.id} href={buildUrl({ category: cat.slug, page: '1', type: currentType })}>
              <button className="flex shrink-0 items-center gap-1.5 rounded-full border border-border/80 bg-card px-3 py-1 text-xs font-bold hover:border-primary/40 hover:bg-primary/5 transition-all">
                <span>{cat.icon || '📋'}</span>
                <span>{cat.name}</span>
                <span className="text-[10px] text-muted-foreground">({cat.count})</span>
              </button>
            </Link>
          ))}
        </div>

        {/* Top Partner Platforms */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {companies.slice(0, 8).map((comp: any) => (
            <Link key={comp.id} href={`/companies/${comp.slug}`}>
              <div className="flex shrink-0 items-center gap-2 rounded-xl border border-border/70 bg-card px-3 py-1.5 text-xs font-extrabold shadow-xs hover:border-primary/40 hover:bg-primary/5 transition-all">
                <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-[10px] font-bold overflow-hidden">
                  {comp.logo_url ? (
                    <img src={comp.logo_url} alt={comp.name} className="w-full h-full object-cover" />
                  ) : (
                    comp.name.charAt(0)
                  )}
                </div>
                <span>{comp.name}</span>
                {comp.is_verified && <BadgeCheck className="h-3 w-3 text-emerald-400" />}
              </div>
            </Link>
          ))}
        </div>

        {/* Location Banner */}
        <LocationBannerClient 
          countryCode={userCountryCode}
          countryName={userCountryName}
          countryFlag={userCountryFlag}
        />

        {/* Talent Pool Teaser */}
        <TalentPoolTeaser count={stats.talent_pool_count} />

        {/* Job Feed */}
        <Suspense fallback={<JobFeedSkeleton />}>
          <JobFeed searchParams={searchParams} newJobsToday={stats.new_jobs_today} />
        </Suspense>

        {/* Features & Stats */}
        <section className="py-16 mt-8 border-t border-border/50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-14">
            <div className="p-6 rounded-3xl bg-card/60 border border-border/60 text-center backdrop-blur-2xl shadow-xl shadow-primary/5 hover:border-primary/50 transition-all">
              <div className="text-3xl sm:text-4xl font-extrabold text-primary mb-1.5">{stats.total_jobs}+</div>
              <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Active Jobs</div>
            </div>
            <div className="p-6 rounded-3xl bg-card/60 border border-border/60 text-center backdrop-blur-2xl shadow-xl shadow-emerald-500/5 hover:border-emerald-500/50 transition-all">
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 mb-1.5">{stats.active_companies}+</div>
              <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Top Platforms</div>
            </div>
            <div className="p-6 rounded-3xl bg-card/60 border border-border/60 text-center backdrop-blur-2xl shadow-xl shadow-amber-500/5 hover:border-amber-500/50 transition-all">
              <div className="text-3xl sm:text-4xl font-extrabold text-amber-400 mb-1.5">{stats.total_applications}+</div>
              <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Placements</div>
            </div>
            <div className="p-6 rounded-3xl bg-card/60 border border-border/60 text-center backdrop-blur-2xl shadow-xl shadow-sky-500/5 hover:border-sky-500/50 transition-all">
              <div className="text-3xl sm:text-4xl font-extrabold text-sky-400 mb-1.5">{stats.one_time_gigs}</div>
              <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider">One-Time Gigs</div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-8 rounded-[2.5rem] bg-card/50 border border-border/60 backdrop-blur-2xl hover:border-primary/50 transition-all duration-300 shadow-2xl group">
              <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mb-5 text-primary group-hover:scale-110 transition-transform shadow-inner border border-primary/30">
                <GlobeIcon className="h-7 w-7" />
              </div>
              <h4 className="font-extrabold text-lg mb-2">Country Prioritization</h4>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Automatically filtered and matched for regional compliance and eligibility in your territory.
              </p>
            </div>

            <div className="p-8 rounded-[2.5rem] bg-card/50 border border-border/60 backdrop-blur-2xl hover:border-emerald-500/50 transition-all duration-300 shadow-2xl group">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-5 text-emerald-400 group-hover:scale-110 transition-transform shadow-inner border border-emerald-500/30">
                <ShieldIcon className="h-7 w-7" />
              </div>
              <h4 className="font-extrabold text-lg mb-2">100% Free & Direct Links</h4>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Connect straight to official employer applications with zero placement fees or middlemen.
              </p>
            </div>

            <div className="p-8 rounded-[2.5rem] bg-card/50 border border-border/60 backdrop-blur-2xl hover:border-amber-500/50 transition-all duration-300 shadow-2xl group">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 flex items-center justify-center mb-5 text-amber-400 group-hover:scale-110 transition-transform shadow-inner border border-amber-500/30">
                <ZapIcon className="h-7 w-7" />
              </div>
              <h4 className="font-extrabold text-lg mb-2">Real-Time Aggregation</h4>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Fresh opportunities indexed continuously from {stats.active_companies}+ top-tier AI platforms.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 mt-12 pt-10 border-t border-border/50 text-xs sm:text-sm text-muted-foreground font-bold">
            <div className="flex items-center gap-2.5">
              <CheckCircleIcon className="h-4 w-4 text-emerald-400" />
              <span>Verified Companies</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldIcon className="h-4 w-4 text-primary" />
              <span>Secure Applications</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ClockIcon className="h-4 w-4 text-amber-400" />
              <span>Real-time Sync</span>
            </div>
            <div className="flex items-center gap-2.5">
              <UsersIcon className="h-4 w-4 text-sky-400" />
              <span>{stats.total_users}+ Community</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
