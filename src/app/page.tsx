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
// JOB FEED LOADING SKELETON SPINNER
// ============================================

function JobFeedSkeleton() {
  return (
    <div className="space-y-6 animate-pulse py-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-border/50">
        <div className="space-y-2">
          <div className="h-7 w-48 bg-muted/60 rounded-2xl" />
          <div className="h-4 w-64 bg-muted/40 rounded-xl" />
        </div>
        <div className="h-11 w-52 bg-muted/50 rounded-2xl" />
      </div>

      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="p-6 rounded-3xl bg-card/40 border border-border/40 h-32 flex items-center justify-between backdrop-blur-xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-muted/60" />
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
    <div>
      {/* Feed Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-border/40">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading tracking-tight">Active Job Feed</h2>
            <Badge className="bg-primary/20 text-primary border-primary/30 text-xs font-bold px-3 py-1 shadow-sm">
              {totalFilteredJobs || 0} Available
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 flex items-center gap-2 font-medium">
            <span>Real-time aggregated listings from vetted networks</span>
            {newJobsToday > 0 && (
              <span className="inline-flex items-center text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-lg text-xs font-bold shadow-sm">
                🔥 {newJobsToday} posted today
              </span>
            )}
          </p>
        </div>

        {/* Sorting Tabs */}
        <div className="flex items-center gap-1.5 bg-card/60 p-1.5 rounded-2xl border border-border/60 backdrop-blur-2xl shadow-lg">
          <span className="text-[11px] text-muted-foreground font-bold px-2 uppercase tracking-wider">Sort:</span>
          <Link href={buildUrl({ sort: 'featured', page: '1' })}>
            <button className={`text-xs font-semibold px-3.5 py-2 rounded-xl transition-all duration-300 ${currentSort === 'featured' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-105' : 'text-muted-foreground hover:text-foreground'}`}>
              Featured
            </button>
          </Link>
          <Link href={buildUrl({ sort: 'latest', page: '1' })}>
            <button className={`text-xs font-semibold px-3.5 py-2 rounded-xl transition-all duration-300 ${currentSort === 'latest' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-105' : 'text-muted-foreground hover:text-foreground'}`}>
              Latest
            </button>
          </Link>
          <Link href={buildUrl({ sort: 'salary', page: '1' })}>
            <button className={`text-xs font-semibold px-3.5 py-2 rounded-xl transition-all duration-300 ${currentSort === 'salary' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-105' : 'text-muted-foreground hover:text-foreground'}`}>
              Top Pay
            </button>
          </Link>
        </div>
      </div>

      {/* JOB FEED CARDS */}
      {jobsList && jobsList.length > 0 ? (
        <div className="space-y-4">
          {jobsList.map((job: any) => (
            <Link key={job.id} href={`/jobs/${job.slug}`}>
              <div className="p-5 sm:p-6 rounded-3xl bg-card/50 border border-border/60 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 group backdrop-blur-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary/0 group-hover:bg-primary transition-all duration-300" />
                
                <div className="flex items-start gap-4 sm:gap-5">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 text-primary font-extrabold text-base flex items-center justify-center shrink-0 overflow-hidden group-hover:scale-105 transition-transform border border-primary/20 shadow-lg">
                    {job.companies?.logo_url ? (
                      <img src={job.companies.logo_url} alt={job.companies.name} className="w-full h-full object-cover" />
                    ) : (
                      job.companies?.name?.charAt(0) || '🏢'
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                      <h3 className="font-bold text-base sm:text-lg text-foreground group-hover:text-primary transition-colors">
                        {job.title}
                      </h3>
                      {job.is_featured && (
                        <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-[10px] font-bold px-2.5 py-0.5">
                          Featured
                        </Badge>
                      )}
                      {job.is_urgent && (
                        <Badge className="bg-destructive/20 text-destructive border-destructive/30 text-[10px] font-bold px-2.5 py-0.5 animate-pulse">
                          Urgent
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium mb-3.5 flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-primary/70" />
                      <span>{job.companies?.name || 'Partner Company'}</span>
                      {job.companies?.is_verified && <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />}
                    </p>
                    
                    <div className="flex items-center gap-2 flex-wrap text-xs font-semibold">
                      <span className="inline-flex items-center gap-1.5 bg-muted/60 text-muted-foreground px-3 py-1.5 rounded-xl border border-border/50">
                        {job.is_remote ? '🌍 Remote' : `📍 ${job.location || 'On-site'}`}
                      </span>
                      <span className="inline-flex items-center gap-1.5 bg-muted/60 text-muted-foreground px-3 py-1.5 rounded-xl border border-border/50 capitalize">
                        💼 {job.employment_type?.replace(/-/g, ' ') || 'Contract'}
                      </span>
                      {job.salary_min && job.salary_max && (
                        <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/25 shadow-sm">
                          <DollarSign className="h-3.5 w-3.5" />
                          {job.salary_currency || '$'} {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()}
                          {job.salary_type && (
                            <span className="text-[10px] font-normal text-muted-foreground">
                              {getSalarySuffix(job.salary_type)}
                            </span>
                          )}
                        </span>
                      )}
                    </div>

                    {/* ✅ FIX: Added Categories Display */}
                    {job.job_categories && job.job_categories.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                        {job.job_categories.slice(0, 3).map((jc: any) => (
                          <span 
                            key={jc.categories.id} 
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-[10px] font-semibold text-primary"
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

                <div className="flex items-center justify-between sm:justify-end gap-4 pt-4 sm:pt-0 border-t sm:border-t-0 border-border/40 shrink-0">
                  <span className="text-xs text-muted-foreground font-medium">
                    {new Date(job.posted_at).toLocaleDateString()}
                  </span>
                  <Button size="sm" className="rounded-2xl bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/30 transition-all duration-300 text-xs font-bold gap-2 px-5 py-5 shadow-lg group-hover:scale-105">
                    <span>View & Apply</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="p-16 text-center rounded-[2.5rem] bg-card/40 border border-border/50 backdrop-blur-2xl shadow-xl">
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

      {/* ==================== PAGINATION ==================== */}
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

      {/* Newsletter Card */}
      <div className="my-12 p-8 sm:p-10 rounded-[2.5rem] bg-gradient-to-br from-primary/15 via-card/90 to-indigo-500/10 border border-primary/30 shadow-2xl backdrop-blur-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="max-w-lg">
            <div className="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-3 bg-primary/20 border border-primary/30 px-3.5 py-1.5 rounded-full shadow-sm">
              <MailIcon className="h-4 w-4" />
              <span>AI Intelligence Dispatch</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold font-heading tracking-tight">Get high-paying AI jobs directly in your inbox</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed">Trending remote listings, salary benchmarks, and platform guides delivered every Tuesday.</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <input
              type="email"
              placeholder="name@domain.com"
              className="px-5 py-3.5 rounded-2xl border border-border/80 bg-background/90 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary w-full sm:w-80 shadow-inner"
            />
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl font-bold px-8 h-12 shrink-0 shadow-xl shadow-primary/30 transition-all hover:scale-105">
              <Rocket className="h-4 w-4 mr-2" />
              Subscribe Free
            </Button>
          </div>
        </div>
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

  // ✅ FETCH TALENT POOL COUNT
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

  // 5. FETCH FEATURED JOBS FOR HERO
  const { data: featuredJobs } = await supabase
    .from('jobs')
    .select(`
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
    `)
    .eq('is_active', true)
    .eq('is_featured', true)
    .order('posted_at', { ascending: false })
    .limit(6);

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

      {/* HERO SECTION */}
      <section className="relative pt-12 pb-12 md:pt-20 md:pb-16">
        <div className="container mx-auto px-4 max-w-6xl">

          <div className="text-center max-w-4xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2.5 bg-primary/10 border border-primary/30 text-primary px-4.5 py-2 rounded-full text-xs font-bold tracking-wider uppercase mb-6 backdrop-blur-2xl shadow-xl shadow-primary/15 animate-fade-in">
              <Sparkles className="h-4 w-4 animate-pulse text-primary" />
              <span>Next-Gen AI Training Intelligence</span>
              {stats.new_jobs_today > 0 && (
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] px-2.5 py-0.5 ml-1 font-bold">
                  +{stats.new_jobs_today} today
                </Badge>
              )}
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 font-heading leading-[1.1]">
              High-Paying Remote AI & <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-primary via-primary-400 to-indigo-400 bg-clip-text text-transparent drop-shadow-sm">
                Data Annotation Careers
              </span>
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground font-medium max-w-3xl mx-auto leading-relaxed">
              Curated verified positions from <span className="font-bold text-foreground">{stats.active_companies}+</span> elite global AI labs and platforms. Filtered for <span className="text-primary font-bold">{stats.countries} countries</span>.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-6 mt-6 text-xs font-semibold">
              <div className="flex items-center gap-2 bg-card/60 border border-border/60 px-4 py-2 rounded-2xl backdrop-blur-md shadow-sm">
                <BriefcaseIcon className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Open Roles:</span>
                <span className="font-bold text-foreground">{stats.total_jobs} available</span>
              </div>
              <div className="flex items-center gap-2 bg-card/60 border border-border/60 px-4 py-2 rounded-2xl backdrop-blur-md shadow-sm">
                <UserPlus className="h-4 w-4 text-sky-400" />
                <span className="text-muted-foreground">Talent Pool:</span>
                <Link 
                  href="/talent-pool" 
                  className="font-bold text-foreground hover:text-primary transition-colors cursor-pointer"
                >
                  {stats.talent_pool_count}+ specialists
                </Link>
              </div>
            </div>

            {/* AI Job Training & Browse Buttons */}
            <div className="flex flex-wrap justify-center items-center gap-4 mt-8">
              <Link href="/academy">
                <Button 
                  size="lg" 
                  className="gap-3 rounded-2xl bg-gradient-to-r from-primary via-primary/95 to-indigo-500 hover:from-primary/90 hover:to-indigo-600 text-primary-foreground font-extrabold shadow-2xl shadow-primary/30 transition-all duration-300 hover:scale-[1.03] px-9 py-7 text-base"
                >
                  <GraduationCap className="h-5 w-5" />
                  Join AI Job Training
                  <Sparkles className="h-4 w-4 animate-pulse" />
                </Button>
              </Link>
              <Link href="/jobs">
                <Button 
                  variant="outline" 
                  size="lg"
                  className="gap-2.5 rounded-2xl border-2 border-primary/30 hover:border-primary/60 bg-card/50 backdrop-blur-md hover:bg-primary/10 font-bold px-9 py-7 text-base shadow-lg"
                >
                  Browse All Jobs
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center items-center gap-8 mt-8 text-xs text-muted-foreground font-bold">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>100% Free Access</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span>Verified Employers</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-sky-400" />
                <span>{stats.total_users}+ Community</span>
              </div>
            </div>
          </div>

          {/* GLASSMORPHIC SEARCH CONSOLE */}
          <div className="p-6 sm:p-9 rounded-[2.5rem] bg-card/50 border border-white/10 dark:border-white/5 shadow-2xl shadow-primary/15 backdrop-blur-3xl transition-all relative overflow-hidden">
            <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

            {/* Employment Type Tabs */}
            <div className="flex items-center bg-muted/60 p-1.5 rounded-2xl border border-border/50 mb-7 max-w-xl mx-auto backdrop-blur-xl relative z-10 shadow-inner">
              <Link href={buildUrl({ type: '' })} className="flex-1">
                <button className={`w-full py-3 text-xs sm:text-sm font-bold rounded-xl transition-all duration-300 text-center ${!currentType ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'text-muted-foreground hover:text-foreground'}`}>
                  All Roles
                </button>
              </Link>
              <Link href={buildUrl({ type: 'contract' })} className="flex-1">
                <button className={`w-full py-3 text-xs sm:text-sm font-bold transition-all duration-300 flex items-center justify-center gap-1.5 rounded-xl ${currentType === 'contract' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'text-muted-foreground hover:text-foreground'}`}>
                  Contract
                </button>
              </Link>
              <Link href={buildUrl({ type: 'one-time-gig' })} className="flex-1">
                <button className={`w-full py-3 text-xs sm:text-sm font-bold transition-all duration-300 flex items-center justify-center gap-1.5 rounded-xl ${currentType === 'one-time-gig' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'text-muted-foreground hover:text-foreground'}`}>
                  <span>Gigs</span>
                  {stats.one_time_gigs > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-extrabold bg-amber-500/25 text-amber-300 rounded-full">
                      {stats.one_time_gigs}
                    </span>
                  )}
                </button>
              </Link>
              <Link href={buildUrl({ type: 'full-time' })} className="flex-1">
                <button className={`w-full py-3 text-xs sm:text-sm font-bold transition-all duration-300 text-center rounded-xl ${currentType === 'full-time' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'text-muted-foreground hover:text-foreground'}`}>
                  Full-Time
                </button>
              </Link>
            </div>

            {/* Search Input Box */}
            <div className="flex gap-3 mb-7 relative z-10 w-full overflow-hidden">
              <div className="flex-1 relative w-full min-w-0">
                <JobSearch />
              </div>
              <Link href="/jobs" className="shrink-0">
                <Button variant="outline" className="h-12 px-6 rounded-2xl border-border/70 bg-card/70 hover:bg-primary/10 hover:border-primary/40 gap-2.5 font-bold transition-all hidden sm:flex backdrop-blur-md shadow-sm">
                  <FilterIcon className="h-4 w-4 text-primary" />
                  Advanced Filters
                </Button>
              </Link>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none mb-7 relative z-10">
              <span className="text-muted-foreground shrink-0 font-bold mr-1 flex items-center gap-1.5 text-xs">
                <Layers className="h-4 w-4 text-primary" /> Categories:
              </span>
              {categories.map((cat) => {
                const isSelected = currentCategory === cat.slug;
                return (
                  <Link 
                    key={cat.id} 
                    href={buildUrl({ category: isSelected ? '' : cat.slug, page: '1', type: currentType })}
                  >
                    <button className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border transition-all duration-300 shrink-0 font-bold text-xs ${isSelected ? 'bg-primary text-primary-foreground border-primary shadow-xl shadow-primary/30 scale-105' : 'border-border/60 bg-card/60 hover:bg-primary/10 hover:border-primary/40 text-foreground backdrop-blur-md'}`}>
                      <span className="text-sm">{cat.icon || '📋'}</span>
                      <span>{cat.name}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-lg font-extrabold ${isSelected ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                        {cat.count}
                      </span>
                    </button>
                  </Link>
                );
              })}
            </div>

            {/* Top Partner Platforms */}
            <div className="pt-5 border-t border-border/40 relative z-10">
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-primary" /> Top AI Platforms
                </span>
                <Link href="/companies" className="text-xs text-primary hover:underline font-bold flex items-center gap-1">
                  View all platforms <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="flex items-center gap-3 overflow-x-auto py-1.5 scrollbar-none">
                {companies.map((comp: any) => (
                  <Link key={comp.id} href={`/companies/${comp.slug}`}>
                    <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-card/60 border border-border/60 hover:border-primary/50 hover:bg-primary/5 hover:shadow-lg transition-all shrink-0 cursor-pointer group backdrop-blur-md">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary font-bold text-xs flex items-center justify-center group-hover:scale-110 transition-transform overflow-hidden shadow-sm border border-primary/20">
                        {comp.logo_url ? (
                          <img src={comp.logo_url} alt={comp.name} className="w-full h-full object-cover" />
                        ) : (
                          comp.name.charAt(0)
                        )}
                      </div>
                      <span className="text-xs font-extrabold text-foreground group-hover:text-primary transition-colors">{comp.name}</span>
                      {comp.is_verified && (
                        <BadgeCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                      )}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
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

      {/* ✅ TALENT POOL TEASER BANNER - ADDED HERE */}
      <TalentPoolTeaser count={stats.talent_pool_count} />

      {/* FEATURED JOBS SECTION */}
      {featuredJobs && featuredJobs.length > 0 && (
        <section className="py-10 bg-gradient-to-b from-muted/30 via-muted/10 to-transparent border-y border-border/40 relative">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-400 shadow-inner border border-amber-500/30">
                  <StarIcon className="h-5 w-5 fill-amber-400" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold font-heading tracking-tight">Featured Elite Roles</h2>
                  <p className="text-xs text-muted-foreground font-medium">Hand-picked top tier AI training opportunities</p>
                </div>
              </div>
              <Link href="/jobs?featured=true">
                <Button variant="ghost" size="sm" className="text-xs text-primary hover:text-primary hover:bg-primary/10 font-bold gap-1.5 rounded-xl px-4 py-2">
                  View all <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredJobs.slice(0, 3).map((job: any) => (
                <Link key={job.id} href={`/jobs/${job.slug}`}>
                  <div className="p-6 rounded-3xl bg-card/60 border border-amber-500/30 hover:border-amber-500/60 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/15 group backdrop-blur-2xl flex flex-col justify-between h-full relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-extrabold text-sm shrink-0 overflow-hidden border border-amber-500/30 shadow-md">
                          {job.companies?.logo_url ? (
                            <img src={job.companies.logo_url} alt={job.companies.name} className="w-full h-full object-cover" />
                          ) : (
                            job.companies?.name?.charAt(0) || '🏢'
                          )}
                        </div>
                        <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40 text-[10px] px-3 py-1 font-bold shadow-sm">
                          <StarIcon className="h-3 w-3 mr-1 fill-amber-300" />
                          Featured
                        </Badge>
                      </div>
                      <h3 className="font-extrabold text-base text-foreground group-hover:text-primary transition-colors line-clamp-1 mb-1.5">
                        {job.title}
                      </h3>
                      <p className="text-xs text-muted-foreground font-bold mb-4">{job.companies?.name || 'Partner Company'}</p>
                    </div>

                    <div className="pt-4 border-t border-border/50 flex items-center justify-between text-xs font-semibold">
                      <span className="text-muted-foreground">
                        {job.is_remote ? '🌍 Remote' : '📍 On-site'}
                      </span>
                      {job.salary_min && job.salary_max ? (
                        <span className="font-extrabold text-emerald-400 bg-emerald-500/15 px-3 py-1 rounded-xl flex items-center gap-1 border border-emerald-500/30 shadow-sm">
                          {job.salary_currency || '$'} {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()}
                          {job.salary_type && (
                            <span className="text-[10px] font-normal text-muted-foreground">
                              {getSalarySuffix(job.salary_type)}
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="text-muted-foreground italic">Competitive</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MAIN JOB FEED SECTION WRAPPED IN SUSPENSE */}
      <section className="py-10">
        <div className="container mx-auto px-4 max-w-6xl">
          <Suspense fallback={<JobFeedSkeleton />}>
            <JobFeed searchParams={searchParams} newJobsToday={stats.new_jobs_today} />
          </Suspense>
        </div>
      </section>

      {/* FEATURES & STATS */}
      <section className="py-16 bg-gradient-to-t from-muted/40 to-transparent border-t border-border/50 relative">
        <div className="container mx-auto px-4 max-w-6xl">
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
        </div>
      </section>

    </div>
  );
}