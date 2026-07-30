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
  Award,
  Crown,
  Flame,
  Target,
  Layers,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  Eye,
  Bookmark,
  Share2,
  Link2,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  X,
  Search,
  Menu,
  Home,
  Info,
  Settings,
  User,
  LogIn,
  LogOut,
  Bell,
  MessageSquare,
  Heart,
  ThumbsUp,
  TrendingDown,
  LineChart,
  Radar,
  Sparkle,
  Wand2,
  RefreshCw,
  Calendar as CalendarIcon,
  Award as AwardIcon,
  Crown as CrownIcon,
  Flame as FlameIcon,
  Target as TargetIcon,
  Layers as LayersIcon,
  BarChart3 as BarChartIcon,
  PieChart as PieChartIcon,
  Activity as ActivityIcon,
} from 'lucide-react';
import Link from 'next/link';

export const revalidate = 60;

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
}

// ============================================
// LOCATION BANNER CLIENT COMPONENT
// ============================================

function LocationBannerClient({ countryCode, countryName, countryFlag }: { 
  countryCode: string; 
  countryName: string; 
  countryFlag: string;
}) {
  return (
    <div className="mt-4 p-3 rounded-2xl bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border border-primary/15 flex items-center justify-between backdrop-blur-md">
      <div className="flex items-center gap-2 text-xs md:text-sm font-medium">
        <div className="p-1.5 rounded-full bg-primary/10">
          <MapPinIcon className="h-3.5 w-3.5 text-primary" />
        </div>
        <span suppressHydrationWarning className="font-semibold">
          {countryFlag} {countryName}
        </span>
        <span className="text-muted-foreground text-[10px] hidden sm:inline">• Based on your IP</span>
      </div>
      <button className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 bg-primary/5 px-3 py-1 rounded-full hover:bg-primary/10 transition-all">
        <GlobeIcon className="h-3 w-3" />
        Change
      </button>
    </div>
  );
}

// ============================================
// STATS CARD COMPONENT
// ============================================

function StatsCard({ icon: Icon, label, value, color = 'primary', trend }: { 
  icon: any; 
  label: string; 
  value: string | number; 
  color?: 'primary' | 'emerald' | 'amber' | 'sky' | 'purple' | 'rose';
  trend?: { value: number; label: string };
}) {
  const colorClasses = {
    primary: 'bg-primary/10 text-primary border-primary/20',
    emerald: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    sky: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
    purple: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    rose: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  };

  return (
    <div className="group relative p-4 rounded-2xl bg-card/50 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 backdrop-blur-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold mt-1.5 font-heading">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-1">
              <span className={cn(
                'text-[10px] font-medium',
                trend.value > 0 ? 'text-emerald-500' : 'text-rose-500'
              )}>
                {trend.value > 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
              <span className="text-[10px] text-muted-foreground">{trend.label}</span>
            </div>
          )}
        </div>
        <div className={cn(
          'p-2.5 rounded-xl border transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg',
          colorClasses[color]
        )}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

export default async function HomePage({ searchParams }: { searchParams?: Promise<any> | any }) {
  const params = await searchParams || {};
  const currentCategory = params.category || '';
  const currentType = params.type || '';
  const currentQuery = params.q || '';
  const currentSort = params.sort || 'featured';
  const currentRemote = params.remote || '';
  const currentCountry = params.country || '';
  const currentPage = parseInt(params.page || '1');

  const supabase = await createClient();

  // ============================================
  // 1. GET USER COUNTRY
  // ============================================
  
  const userCountryCode = await getUserCountry();
  const userCountryName = getCountryName(userCountryCode);
  const userCountryFlag = getCountryFlag(userCountryCode);

  // ============================================
  // 2. FETCH ALL STATS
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
  };

  // ============================================
  // 3. FETCH CATEGORIES
  // ============================================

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

  // ============================================
  // 4. FETCH COMPANIES
  // ============================================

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

  // ============================================
  // 5. FETCH FEATURED JOBS
  // ============================================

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

  // ============================================
  // 6. BUILD MAIN JOBS QUERY & PAGINATION
  // ============================================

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
    `, { count: 'exact' })
    .eq('is_active', true);

  // Category filter
  let resolvedCategoryId: string | null = null;
  if (currentCategory) {
    const { data: matchedCat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', currentCategory)
      .single();

    if (matchedCat) {
      resolvedCategoryId = matchedCat.id;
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

  // Sorting
  if (currentSort === 'latest') {
    jobsQuery = jobsQuery.order('posted_at', { ascending: false });
  } else if (currentSort === 'salary') {
    jobsQuery = jobsQuery.order('salary_max', { ascending: false, nullsFirst: false });
  } else {
    jobsQuery = jobsQuery.order('is_featured', { ascending: false }).order('posted_at', { ascending: false });
  }

  // Pagination Range
  const ITEMS_PER_PAGE = 7;
  const from = (currentPage - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;
  jobsQuery = jobsQuery.range(from, to);

  const { data: jobsList, count: totalFilteredJobs, error: jobsError } = await jobsQuery;
  const totalPages = Math.ceil((totalFilteredJobs || 0) / ITEMS_PER_PAGE);

  // ============================================
  // 7. URL BUILDER
  // ============================================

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

  // ============================================
  // 8. RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/10">

      {/* ==================== HERO SECTION ==================== */}
      <section className="relative pt-8 pb-10 md:pt-16 md:pb-16 overflow-hidden">
        {/* Premium Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-primary/10 rounded-full blur-[150px] opacity-60" />
          <div className="absolute top-40 -left-40 w-96 h-96 bg-primary/15 rounded-full blur-[120px]" />
          <div className="absolute top-60 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px]" />
          
          {/* Grid Pattern Overlay */}
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        </div>

        <div className="container mx-auto px-4 max-w-6xl">

          {/* Badge */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase backdrop-blur-md shadow-sm animate-pulse">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Training Job Board</span>
              {stats.new_jobs_today > 0 && (
                <Badge className="bg-destructive/20 text-destructive border-destructive/30 text-[9px] animate-pulse">
                  🔥 {stats.new_jobs_today} new today
                </Badge>
              )}
            </div>
          </div>

          {/* Hero Title */}
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight font-heading leading-tight">
              Find Your Next{' '}
              <span className="bg-gradient-to-r from-primary via-primary-400 to-blue-500 bg-clip-text text-transparent">
                AI Training
              </span>
              <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-blue-500 via-primary-400 to-primary bg-clip-text text-transparent">
                & Data Annotation Job
              </span>
            </h1>

            <p className="text-base md:text-lg text-muted-foreground font-medium mt-4 max-w-2xl mx-auto">
              <span className="font-semibold text-foreground">{stats.total_jobs}</span> active roles from{' '}
              <span className="font-semibold text-foreground">{stats.active_companies}+</span> leading platforms
              <span className="inline-block ml-2 text-xs bg-emerald-500/10 text-emerald-500 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                🌍 {stats.countries} countries
              </span>
            </p>
          </div>

          {/* Search Bar - Enhanced */}
          <div className="mt-8 max-w-3xl mx-auto">
            <div className="relative">
              <JobSearch variant="hero" />
            </div>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            <span className="text-xs text-muted-foreground font-medium mr-2">Quick:</span>
            {['Remote', 'Contract', 'Full-Time', 'One-Time Gigs', 'Featured'].map((label) => {
              const slug = label.toLowerCase().replace(/\s/g, '-');
              return (
                <Link key={label} href={buildUrl({ type: slug === 'remote' ? '' : slug === 'featured' ? '' : slug })}>
                  <Badge variant="outline" className="hover:bg-primary/10 hover:border-primary/30 cursor-pointer transition-all text-[11px] px-3 py-1">
                    {label}
                    {label === 'One-Time Gigs' && stats.one_time_gigs > 0 && (
                      <span className="ml-1 text-destructive font-bold">{stats.one_time_gigs}</span>
                    )}
                  </Badge>
                </Link>
              );
            })}
          </div>

          {/* Location Banner */}
          <LocationBannerClient 
            countryCode={userCountryCode}
            countryName={userCountryName}
            countryFlag={userCountryFlag}
          />

        </div>
      </section>

      {/* ==================== STATS CARDS ==================== */}
      <section className="py-4">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            <StatsCard
              icon={BriefcaseIcon}
              label="Active Jobs"
              value={stats.total_jobs}
              color="primary"
              trend={{ value: 12, label: 'vs last month' }}
            />
            <StatsCard
              icon={Building2}
              label="Companies"
              value={stats.active_companies}
              color="emerald"
              trend={{ value: 8, label: 'vs last month' }}
            />
            <StatsCard
              icon={UsersIcon}
              label="Total Users"
              value={stats.total_users}
              color="sky"
            />
            <StatsCard
              icon={ActivityIcon}
              label="Applications"
              value={stats.total_applications}
              color="purple"
            />
            <StatsCard
              icon={GlobeIcon}
              label="Remote Jobs"
              value={stats.remote_jobs}
              color="amber"
            />
            <StatsCard
              icon={StarIcon}
              label="Featured"
              value={stats.featured_jobs}
              color="rose"
            />
          </div>
        </div>
      </section>

      {/* ==================== CATEGORIES & COMPANIES ==================== */}
      <section className="py-6">
        <div className="container mx-auto px-4 max-w-6xl">

          {/* Categories */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <LayersIcon className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold font-heading">Browse by Category</h2>
              </div>
              <Link href="/categories" className="text-xs text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Link key={cat.id} href={buildUrl({ category: cat.slug, page: '1' })}>
                  <Badge 
                    variant={currentCategory === cat.slug ? 'default' : 'outline'}
                    className={cn(
                      'px-4 py-2 text-xs font-medium rounded-full transition-all hover:scale-105',
                      currentCategory === cat.slug 
                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                        : 'hover:bg-primary/10 hover:border-primary/30 cursor-pointer'
                    )}
                  >
                    <span className="mr-1.5">{cat.icon || '📋'}</span>
                    {cat.name}
                    <span className="ml-1.5 text-[10px] opacity-70">({cat.count})</span>
                  </Badge>
                </Link>
              ))}
            </div>
          </div>

          {/* Top Companies */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-emerald-500" />
                <h2 className="text-lg font-bold font-heading">Top Hiring Companies</h2>
              </div>
              <Link href="/companies" className="text-xs text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-3">
              {companies.map((comp: any) => (
                <Link key={comp.id} href={`/companies/${comp.slug}`}>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-card/50 border border-border/50 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all group">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary font-bold text-xs flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform">
                      {comp.logo_url ? (
                        <img src={comp.logo_url} alt={comp.name} className="w-full h-full object-cover" />
                      ) : (
                        comp.name.charAt(0)
                      )}
                    </div>
                    <span className="text-sm font-semibold">{comp.name}</span>
                    {comp.is_verified && (
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                    )}
                    <span className="text-[10px] text-muted-foreground bg-muted/30 px-2 py-0.5 rounded-full">
                      {comp.job_count} jobs
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ==================== FEATURED JOBS ==================== */}
      {featuredJobs && featuredJobs.length > 0 && (
        <section className="py-8 bg-gradient-to-b from-muted/20 to-transparent">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-amber-500/5 border border-amber-500/20">
                  <StarIcon className="h-5 w-5 text-amber-500 fill-amber-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold font-heading">Featured Opportunities</h2>
                  <p className="text-xs text-muted-foreground">Top picks from partner companies</p>
                </div>
              </div>
              <Link href="/jobs?featured=true" className="text-xs text-primary hover:underline flex items-center gap-1 bg-primary/5 px-4 py-2 rounded-full hover:bg-primary/10 transition-all">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredJobs.slice(0, 3).map((job: any) => (
                <Link key={job.id} href={`/jobs/${job.slug}`}>
                  <div className="group p-5 rounded-2xl bg-card/60 border border-amber-500/20 hover:border-amber-500/40 transition-all hover:shadow-xl hover:shadow-amber-500/5 backdrop-blur-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full blur-2xl group-hover:scale-150 transition-transform" />
                    <div className="relative">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold group-hover:text-primary transition-colors line-clamp-1">
                            {job.title}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">{job.companies?.name || 'Unknown'}</p>
                        </div>
                        <Badge className="bg-gradient-to-r from-amber-500/20 to-amber-500/10 text-amber-600 border-amber-500/30 text-[10px]">
                          <StarIcon className="h-2.5 w-2.5 mr-0.5 fill-amber-500" />
                          Featured
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1 bg-muted/30 px-2 py-0.5 rounded-full">
                          {job.is_remote ? '🌍 Remote' : '📍 On-site'}
                        </span>
                        {job.salary_min && job.salary_max && (
                          <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full font-medium">
                            💰 {job.salary_currency} {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== JOB FEED ==================== */}
      <section className="py-8">
        <div className="container mx-auto px-4 max-w-6xl">

          {/* Feed Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-border/50">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold font-heading">Active Feed</h2>
                <Badge variant="outline" className="text-[10px] bg-primary/5">
                  {totalFilteredJobs || 0} available
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Updated continuously from partner platforms
                {stats.new_jobs_today > 0 && (
                  <Badge className="bg-emerald-500/20 text-emerald-600 border-emerald-500/30 text-[9px]">
                    {stats.new_jobs_today} new today
                  </Badge>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-muted-foreground font-medium">Sort:</span>
              {[
                { label: 'Featured', value: 'featured' },
                { label: 'Latest', value: 'latest' },
                { label: 'Highest Pay', value: 'salary' },
              ].map((option) => (
                <Link
                  key={option.value}
                  href={buildUrl({ sort: option.value, page: '1' })}
                  className={cn(
                    'text-xs font-medium px-3 py-1.5 rounded-full border transition-all hover:scale-105',
                    currentSort === option.value
                      ? 'bg-primary/10 border-primary text-primary shadow-sm'
                      : 'border-border/60 hover:border-primary/40 hover:bg-primary/5'
                  )}
                >
                  {option.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Job Cards */}
          {jobsList && jobsList.length > 0 ? (
            <div className="space-y-3">
              {jobsList.map((job: any, index: number) => (
                <Link key={job.id} href={`/jobs/${job.slug}`}>
                  <div className={cn(
                    "group p-5 rounded-2xl bg-card/50 border border-border/50 hover:border-primary/40 transition-all hover:shadow-xl hover:shadow-primary/5 backdrop-blur-sm relative overflow-hidden",
                    job.is_featured && "border-amber-500/20 bg-gradient-to-r from-amber-500/[0.03] to-transparent"
                  )}>
                    {/* Premium Accent Line */}
                    {job.is_featured && (
                      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-500 to-amber-500/20" />
                    )}
                    {job.is_urgent && (
                      <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-destructive to-destructive/20" />
                    )}

                    <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        {/* Company Logo */}
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 flex items-center justify-center font-bold text-primary text-sm shrink-0 overflow-hidden group-hover:scale-105 transition-transform">
                          {job.companies?.logo_url ? (
                            <img src={job.companies.logo_url} alt={job.companies.name} className="w-full h-full object-cover" />
                          ) : (
                            job.companies?.name?.charAt(0) || '🏢'
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-sm sm:text-base group-hover:text-primary transition-colors">
                              {job.title}
                            </h3>
                            <div className="flex items-center gap-1">
                              {job.is_featured && (
                                <Badge className="bg-amber-500/15 text-amber-600 border-amber-500/30 text-[9px]">
                                  <StarIcon className="h-2.5 w-2.5 mr-0.5 fill-amber-500" />
                                  Featured
                                </Badge>
                              )}
                              {job.is_urgent && (
                                <Badge className="bg-destructive/15 text-destructive border-destructive/30 text-[9px]">
                                  🔥 Urgent
                                </Badge>
                              )}
                              {job.companies?.is_verified && (
                                <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground font-medium">
                            {job.companies?.name || 'Partner Company'}
                          </p>
                          
                          <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1 bg-muted/40 px-2.5 py-0.5 rounded-full">
                              {job.is_remote ? '🌍 Remote' : `📍 ${job.location || 'On-site'}`}
                            </span>
                            <span className="inline-flex items-center gap-1 bg-muted/40 px-2.5 py-0.5 rounded-full capitalize">
                              💼 {job.employment_type?.replace(/-/g, ' ') || 'Contract'}
                            </span>
                            {job.salary_min && job.salary_max && (
                              <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                                💰 {job.salary_currency || '$'} {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()}
                              </span>
                            )}
                            <span className="text-[10px] text-muted-foreground/60">
                              • {new Date(job.posted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button 
                          size="sm" 
                          className="rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground shadow-lg shadow-primary/20 transition-all group-hover:shadow-xl group-hover:shadow-primary/30 text-xs font-semibold px-4"
                        >
                          <span>Apply Now</span>
                          <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-0.5 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-16 text-center rounded-3xl bg-card/40 border border-border/50 backdrop-blur-sm">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4 text-3xl">
                🔍
              </div>
              <h3 className="font-bold text-lg mb-2">No jobs found</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
                We couldn't find any positions matching your selected filters. Try clearing your search or filters.
              </p>
              <Link href="/">
                <Button variant="outline" className="rounded-xl gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Reset Filters
                </Button>
              </Link>
            </div>
          )}

          {/* ==================== PAGINATION ==================== */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 mt-4 border-t border-border/40">
              <div className="text-xs text-muted-foreground">
                Page <span className="font-semibold text-foreground">{currentPage}</span> of{' '}
                <span className="font-semibold text-foreground">{totalPages}</span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={buildUrl({ page: String(Math.max(1, currentPage - 1)) })}
                  className={cn(
                    'px-4 py-2 rounded-xl text-sm font-medium border transition-all hover:scale-105',
                    currentPage <= 1
                      ? 'border-border/30 text-muted-foreground cursor-not-allowed pointer-events-none opacity-50'
                      : 'border-border/60 hover:border-primary/40 hover:bg-primary/5'
                  )}
                >
                  <ArrowRight className="h-4 w-4 rotate-180" />
                </Link>
                <div className="flex items-center gap-1">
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
                          'w-9 h-9 rounded-xl text-sm font-medium border transition-all flex items-center justify-center hover:scale-105',
                          currentPage === pageNum
                            ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                            : 'border-border/60 hover:border-primary/40 hover:bg-primary/5'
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
                    'px-4 py-2 rounded-xl text-sm font-medium border transition-all hover:scale-105',
                    currentPage >= totalPages
                      ? 'border-border/30 text-muted-foreground cursor-not-allowed pointer-events-none opacity-50'
                      : 'border-border/60 hover:border-primary/40 hover:bg-primary/5'
                  )}
                >
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}

          {/* Job Counter */}
          <div className="text-center text-xs text-muted-foreground mt-4">
            Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, totalFilteredJobs || 0)} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, totalFilteredJobs || 0)} of {totalFilteredJobs || 0} jobs
          </div>

          {/* ==================== NEWSLETTER ==================== */}
          <div className="my-10 p-8 rounded-3xl bg-gradient-to-br from-primary/5 via-card to-primary/5 border border-primary/20 shadow-xl backdrop-blur-xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="max-w-md">
                <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-2">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <MailIcon className="h-4 w-4" />
                  </div>
                  <span>Weekly AI Training Intelligence</span>
                </div>
                <h3 className="text-xl font-bold font-heading">Get high-paying AI jobs in your inbox</h3>
                <p className="text-sm text-muted-foreground mt-1">Trending jobs + guides + real pay data every Tuesday.</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="px-4 py-3 rounded-xl border border-border/70 bg-background/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary w-full sm:w-64 placeholder:text-muted-foreground/50"
                />
                <Button className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground rounded-xl font-semibold px-6 shrink-0 shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30">
                  <Rocket className="h-4 w-4 mr-2" />
                  Subscribe
                </Button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ==================== FEATURES ==================== */}
      <section className="py-12 bg-muted/20 border-t border-border/40">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-10">
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[10px] mb-3">
              Why AI Seeker
            </Badge>
            <h2 className="text-2xl font-bold font-heading">Built for AI Professionals</h2>
            <p className="text-sm text-muted-foreground mt-1">Everything you need to find your next AI role</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="group p-6 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-sm hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <GlobeIcon className="h-6 w-6 text-primary" />
              </div>
              <h4 className="font-bold text-base mb-2">Country Prioritization</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Automatically filter jobs that accept candidates from your specific region.
              </p>
            </div>

            <div className="group p-6 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-sm hover:border-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/5 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <ShieldIcon className="h-6 w-6 text-emerald-500" />
              </div>
              <h4 className="font-bold text-base mb-2">100% Free & Verified</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Direct links to official company applications. No middleman fees ever.
              </p>
            </div>

            <div className="group p-6 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-sm hover:border-amber-500/30 hover:shadow-xl hover:shadow-amber-500/5 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-500/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <ZapIcon className="h-6 w-6 text-amber-500" />
              </div>
              <h4 className="font-bold text-base mb-2">Real-Time Aggregation</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Fresh postings from {stats.active_companies}+ platforms updated daily.
              </p>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center gap-8 mt-10 pt-8 border-t border-border/30">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircleIcon className="h-5 w-5 text-emerald-500" />
              <span>Verified Companies</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldIcon className="h-5 w-5 text-primary" />
              <span>Secure Applications</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ClockIcon className="h-5 w-5 text-amber-500" />
              <span>Real-time Updates</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <UsersIcon className="h-5 w-5 text-sky-500" />
              <span>{stats.total_users}+ Community</span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}