'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client'; // Use client-side Supabase
import { JobSearch } from '@/components/jobs/job-search';
import { JobCard } from '@/components/jobs/job-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { getUserCountry, getCountryName, getCountryFlag } from '@/lib/utils/country';
import {
  TrendingUp,
  Zap,
  Globe,
  Briefcase,
  ArrowRight,
  Shield,
  Clock,
  Users,
  Award,
  Sparkles,
  Building2,
  SlidersHorizontal,
  MapPin,
  Mail,
  CheckCircle2,
  Rocket,
  Star,
  Flame,
  Crown,
  BadgeCheck,
  Calendar,
  Eye,
  Bookmark,
  Share2,
  Link2,
  Filter,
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
  BarChart3,
  PieChart,
  Layers,
  Target,
  Award as AwardIcon,
  Crown as CrownIcon,
  Zap as ZapIcon,
  Flame as FlameIcon,
  Sparkle,
  Wand2,
  RefreshCw,
  Clock as ClockIcon,
  Calendar as CalendarIcon,
  Users as UsersIcon,
  Briefcase as BriefcaseIcon,
  Building2 as Building2Icon,
  Globe as GlobeIcon,
  Shield as ShieldIcon,
  CheckCircle2 as CheckCircleIcon,
  ArrowRight as ArrowRightIcon,
  Mail as MailIcon,
  MapPin as MapPinIcon,
  Star as StarIcon,
  Eye as EyeIcon,
  Bookmark as BookmarkIcon,
  Share2 as Share2Icon,
  Link2 as Link2Icon,
  Filter as FilterIcon,
  ChevronDown as ChevronDownIcon,
  ChevronUp as ChevronUpIcon,
  Plus as PlusIcon,
  Minus as MinusIcon,
  X as XIcon,
  Search as SearchIcon,
  DollarSign as DollarSignIcon, // ✅ ADD THIS
  Tag as TagIcon, // ✅ ADD THIS
  SlidersHorizontal as SlidersHorizontalIcon,
  RotateCcw,
  Grid3x3,
  List,
  ArrowUpDown,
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

interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  is_verified: boolean;
  job_count?: number;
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

interface Job {
  id: string;
  title: string;
  slug: string;
  company: string;
  companyLogo?: string;
  companyId?: string;
  companySlug?: string;
  companyVerified?: boolean;
  location: string;
  salary: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  salaryType?: string;
  postedAt: string;
  postedTime: string;
  type: string;
  category: string[];
  isFeatured?: boolean;
  isRemote?: boolean;
  isUrgent?: boolean;
  experienceLevel?: string;
  views?: number;
  applicationCount?: number;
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
    <div className="mt-4 p-3 rounded-2xl bg-primary/5 border border-primary/15 flex items-center justify-between backdrop-blur-md">
      <div className="flex items-center gap-2 text-xs md:text-sm font-medium">
        <MapPinIcon className="h-4 w-4 text-primary shrink-0" />
        <span suppressHydrationWarning>
          {countryFlag} {countryName}
        </span>
      </div>
      <button className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
        <GlobeIcon className="h-3 w-3" />
        Change Location
      </button>
    </div>
  );
}

// ============================================
// JOB LIST CLIENT COMPONENT (Integrated)
// ============================================

function JobsListClient({ 
  initialJobs, 
  totalCount, 
  currentPage, 
  totalPages, 
  itemsPerPage,
  currentSort,
  currentType,
  currentCategory,
  currentQuery,
}: { 
  initialJobs: Job[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  currentSort: string;
  currentType: string;
  currentCategory: string;
  currentQuery: string;
  itemsPerPage: number;
}) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState(currentSort || 'featured');
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [loading, setLoading] = useState(false);

  // Build URL for navigation
  const buildUrl = (params: Record<string, string>) => {
    const urlParams = new URLSearchParams();
    if (currentCategory) urlParams.set('category', currentCategory);
    if (currentType) urlParams.set('type', currentType);
    if (currentQuery) urlParams.set('q', currentQuery);
    if (currentSort) urlParams.set('sort', currentSort);
    Object.entries(params).forEach(([key, value]) => {
      if (value) urlParams.set(key, value);
    });
    return `/?${urlParams.toString()}`;
  };

  // Format salary
  const formatSalary = (job: Job) => {
    if (job.salaryMin && job.salaryMax) {
      const currency = job.salaryCurrency || '$';
      return `${currency}${job.salaryMin.toLocaleString()} - ${currency}${job.salaryMax.toLocaleString()}`;
    }
    return job.salary || 'Competitive';
  };

  // Get type color
  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'contract': 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
      'full-time': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      'one-time-gig': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
      'part-time': 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
      'freelance': 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/30',
    };
    return colors[type] || 'bg-muted/50 text-muted-foreground border-border/50';
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'contract': 'Contract',
      'full-time': 'Full-Time',
      'one-time-gig': 'One-Time Gig',
      'part-time': 'Part-Time',
      'freelance': 'Freelance',
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center p-3 bg-muted/30 rounded-2xl">
          <div className="h-8 w-24 bg-muted/50 rounded-xl animate-pulse" />
          <div className="h-8 w-32 bg-muted/50 rounded-xl animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="border border-border/60 rounded-2xl p-5 space-y-4 bg-card/60">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-2/3 bg-muted/50 rounded-md animate-pulse" />
                  <div className="h-4 w-1/3 bg-muted/50 rounded-md animate-pulse" />
                </div>
                <div className="h-8 w-8 bg-muted/50 rounded-full animate-pulse" />
              </div>
              <div className="flex gap-2">
                <div className="h-5 w-16 bg-muted/50 rounded-full animate-pulse" />
                <div className="h-5 w-20 bg-muted/50 rounded-full animate-pulse" />
              </div>
              <div className="h-10 w-full bg-muted/50 rounded-xl animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="text-center py-16 px-4 bg-card/40 border border-dashed border-border/80 rounded-2xl my-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-muted/80 flex items-center justify-center mb-3">
          <Briefcase className="h-7 w-7 text-muted-foreground/60" />
        </div>
        <h3 className="text-base font-bold text-foreground mb-1">No roles matched your search</h3>
        <p className="text-xs text-muted-foreground max-w-xs mx-auto mb-5 leading-relaxed">
          Try adjusting your filters or search terms
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls Toolbar */}
      <div className="p-2.5 bg-card/70 backdrop-blur-md rounded-2xl border border-border/60 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-0.5 p-1 bg-muted/60 rounded-xl border border-border/40">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-1.5 rounded-lg transition-all duration-150',
                viewMode === 'grid'
                  ? 'bg-background text-foreground shadow-xs font-medium'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Grid3x3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-1.5 rounded-lg transition-all duration-150',
                viewMode === 'list'
                  ? 'bg-background text-foreground shadow-xs font-medium'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <div className="relative inline-flex items-center text-xs">
            <ArrowUpDown className="absolute left-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                // Navigate to new sort
                window.location.href = buildUrl({ sort: e.target.value, page: '1' });
              }}
              className="pl-8 pr-7 py-1.5 h-9 bg-background border border-border/60 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest First</option>
              <option value="salary">Highest Pay</option>
            </select>
            <ChevronDown className="absolute right-2.5 h-3 w-3 text-muted-foreground pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-1 pt-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span>
            Showing <strong className="font-semibold text-foreground">{jobs.length}</strong> positions
          </span>
          {totalCount > jobs.length && (
            <span className="text-muted-foreground">of {totalCount}</span>
          )}
          <Badge variant="outline" className="gap-1.5 rounded-full text-[11px] font-normal py-0 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {jobs.filter(j => j.isRemote).length} Remote
          </Badge>
        </div>
        {jobs.length > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>{Math.round((jobs.filter(j => j.isRemote).length / jobs.length) * 100)}% remote</span>
          </div>
        )}
      </div>

      {/* Main Job Listing */}
      <div
        className={cn(
          'grid gap-4 transition-all duration-200',
          viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2' : 'grid-cols-1'
        )}
      >
        {jobs.map((job) => (
          <div
            key={job.id}
            className={cn(
              'group relative rounded-3xl bg-card/40 backdrop-blur-xl border transition-all duration-300 p-5 flex flex-col justify-between shadow-lg hover:shadow-2xl',
              'border-white/10 dark:border-white/5 hover:border-primary/40 hover:bg-card/50 hover:shadow-primary/5'
            )}
          >
            <div className="space-y-3">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary text-sm flex-shrink-0">
                    {job.company.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <Link href={`/jobs/${job.slug}`}>
                      <h3 className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-1">
                        {job.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-muted-foreground line-clamp-1 flex items-center gap-1">
                      <Building2Icon className="h-3 w-3" />
                      {job.company}
                      {job.companyVerified && (
                        <BadgeCheck className="h-3 w-3 text-emerald-500" />
                      )}
                    </p>
                  </div>
                </div>
                {job.isFeatured && (
                  <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/30 text-[9px]">
                    <StarIcon className="h-2.5 w-2.5 mr-0.5 fill-amber-500" />
                    Featured
                  </Badge>
                )}
              </div>

              {/* Badges */}
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge className={cn('text-[11px] font-medium border rounded-lg px-2 py-0.5', getTypeColor(job.type))}>
                  {getTypeLabel(job.type)}
                </Badge>
                {job.isRemote && (
                  <Badge variant="outline" className="text-[11px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20 rounded-lg px-2 py-0.5 gap-1">
                    <GlobeIcon className="h-3 w-3" />
                    Remote
                  </Badge>
                )}
                {job.experienceLevel && (
                  <Badge variant="outline" className="text-[11px] rounded-lg px-2 py-0.5">
                    {job.experienceLevel}
                  </Badge>
                )}
                {job.isUrgent && (
                  <Badge className="text-[11px] bg-rose-500/10 text-rose-500 border-rose-500/20 rounded-lg px-2 py-0.5">
                    <ZapIcon className="h-3 w-3" />
                    Urgent
                  </Badge>
                )}
              </div>

              {/* Meta Info */}
              <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5 truncate">
                  <MapPinIcon className="h-3.5 w-3.5 text-primary/70 flex-shrink-0" />
                  <span className="truncate">{job.location}</span>
                </div>
                <div className="flex items-center gap-1.5 truncate">
                  <DollarSignIcon className="h-3.5 w-3.5 text-emerald-500/70 flex-shrink-0" />
                  <span className="truncate">{formatSalary(job)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ClockIcon className="h-3.5 w-3.5 text-amber-500/70 flex-shrink-0" />
                  <span>{job.postedTime}</span>
                </div>
                {job.category && job.category.length > 0 && (
                  <div className="flex items-center gap-1.5 col-span-2">
                    <Tag className="h-3.5 w-3.5 text-purple-500/70 flex-shrink-0" />
                    <span className="truncate">{job.category.slice(0, 2).join(', ')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-3 mt-2 border-t border-white/10 dark:border-white/5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {job.views && (
                  <span className="flex items-center gap-1">
                    <EyeIcon className="h-3 w-3" />
                    {job.views}
                  </span>
                )}
                {job.applicationCount && (
                  <span className="flex items-center gap-1">
                    <UsersIcon className="h-3 w-3" />
                    {job.applicationCount}
                  </span>
                )}
              </div>
              <Link href={`/jobs/${job.slug}`}>
                <Button size="sm" className="rounded-xl text-xs gap-1">
                  <ArrowRightIcon className="h-3 w-3" />
                  View
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

export default async function HomePage({ searchParams }: { searchParams?: any }) {
  // Extract search/filter params
  const currentCategory = searchParams?.category || '';
  const currentType = searchParams?.type || '';
  const currentQuery = searchParams?.q || '';
  const currentSort = searchParams?.sort || 'featured';
  const currentRemote = searchParams?.remote || '';
  const currentCountry = searchParams?.country || '';
  const currentPage = parseInt(searchParams?.page || '1');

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
  // 6. FETCH JOBS FOR THE FEED
  // ============================================

  const ITEMS_PER_PAGE = 7;
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  let jobsQuery = supabase
    .from('jobs')
    .select(`
      id,
      title,
      slug,
      company_id,
      location,
      salary_min,
      salary_max,
      salary_currency,
      salary_type,
      posted_at,
      employment_type,
      is_featured,
      is_remote,
      is_urgent,
      experience_level,
      views_count,
      applications_count,
      companies (
        name,
        slug,
        logo_url,
        is_verified
      )
    `, { count: 'exact' })
    .eq('is_active', true);

  // Apply filters
  if (currentCategory) {
    const { data: categoryJobs } = await supabase
      .from('job_categories')
      .select('job_id')
      .eq('category_id', currentCategory);
    const jobIds = categoryJobs?.map(j => j.job_id) || [];
    if (jobIds.length > 0) {
      jobsQuery = jobsQuery.in('id', jobIds);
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

  // Apply sorting
  switch (currentSort) {
    case 'featured':
      jobsQuery = jobsQuery.order('is_featured', { ascending: false }).order('posted_at', { ascending: false });
      break;
    case 'newest':
      jobsQuery = jobsQuery.order('posted_at', { ascending: false });
      break;
    case 'salary':
      jobsQuery = jobsQuery.order('salary_max', { ascending: false });
      break;
    default:
      jobsQuery = jobsQuery.order('posted_at', { ascending: false });
  }

  // Apply pagination
  jobsQuery = jobsQuery.range(offset, offset + ITEMS_PER_PAGE - 1);

  const { data: jobsData, count: totalFilteredJobs } = await jobsQuery;

  // Transform jobs
  const transformedJobs: Job[] = (jobsData || []).map((job: any) => {
    const postedDate = new Date(job.posted_at);
    const now = new Date();
    const diffMins = Math.floor((now.getTime() - postedDate.getTime()) / 60000);
    let postedTime = 'Just now';
    if (diffMins >= 60) {
      const hours = Math.floor(diffMins / 60);
      postedTime = `${hours}h ago`;
      if (hours >= 24) {
        const days = Math.floor(hours / 24);
        postedTime = `${days}d ago`;
      }
    } else if (diffMins > 0) {
      postedTime = `${diffMins}m ago`;
    }

    let salaryDisplay = 'Competitive';
    if (job.salary_min && job.salary_max) {
      const currency = job.salary_currency || '$';
      salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
    }

    return {
      id: job.id,
      title: job.title,
      slug: job.slug,
      company: job.companies?.name || 'Unknown Company',
      companyLogo: job.companies?.logo_url || undefined,
      companyId: job.company_id,
      companySlug: job.companies?.slug,
      companyVerified: job.companies?.is_verified || false,
      location: job.location || 'Remote',
      salary: salaryDisplay,
      salaryMin: job.salary_min,
      salaryMax: job.salary_max,
      salaryCurrency: job.salary_currency || 'USD',
      postedAt: job.posted_at,
      postedTime: postedTime,
      type: job.employment_type || 'contract',
      category: [],
      isFeatured: job.is_featured || false,
      isRemote: job.is_remote || false,
      isUrgent: job.is_urgent || false,
      experienceLevel: job.experience_level || undefined,
      views: job.views_count || 0,
      applicationCount: job.applications_count || 0,
    };
  });

  // Fetch categories for each job
  for (let i = 0; i < transformedJobs.length; i++) {
    const job = transformedJobs[i];
    const { data: categoryData } = await supabase
      .from('job_categories')
      .select(`
        categories (
          name
        )
      `)
      .eq('job_id', job.id);

    const categoryNames: string[] = [];
    if (categoryData) {
      for (const item of categoryData) {
        const rawCategories = item.categories as unknown as { name?: string } | { name?: string }[];
        const cats = Array.isArray(rawCategories) ? rawCategories : [rawCategories];
        for (const cat of cats) {
          if (cat?.name && typeof cat.name === 'string') {
            categoryNames.push(cat.name);
          }
        }
      }
    }
    job.category = categoryNames.length > 0 ? categoryNames : ['General AI'];
  }

  const totalPages = Math.ceil((totalFilteredJobs || 0) / ITEMS_PER_PAGE);

  // Build URL helper
  const buildUrl = (params: Record<string, string>) => {
    const urlParams = new URLSearchParams();
    if (currentCategory) urlParams.set('category', currentCategory);
    if (currentType) urlParams.set('type', currentType);
    if (currentQuery) urlParams.set('q', currentQuery);
    if (currentSort) urlParams.set('sort', currentSort);
    Object.entries(params).forEach(([key, value]) => {
      if (value) urlParams.set(key, value);
    });
    return `/?${urlParams.toString()}`;
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">

      {/* ==================== HERO SECTION ==================== */}
      <section className="relative pt-6 pb-8 md:pt-12 md:pb-12 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-primary/10 rounded-full blur-[120px] opacity-70" />
          <div className="absolute top-40 -left-20 w-72 h-72 bg-primary/15 rounded-full blur-[90px]" />
          <div className="absolute top-60 -right-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-purple-500/5 rounded-full blur-[100px]" />
        </div>

        <div className="container mx-auto px-4 max-w-5xl">

          {/* Hero Header */}
          <div className="text-center max-w-3xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase mb-4 backdrop-blur-md shadow-sm">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              <span>AI Training Job Board</span>
              {stats.new_jobs_today > 0 && (
                <Badge className="bg-destructive/20 text-destructive border-destructive/30 text-[9px]">
                  {stats.new_jobs_today} new today
                </Badge>
              )}
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3 font-heading leading-tight">
              Remote AI Training & <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-primary via-primary-400 to-primary-600 bg-clip-text text-transparent">
                Data Annotation Jobs
              </span>
            </h1>

            <p className="text-sm md:text-base text-muted-foreground font-medium">
              <span className="font-semibold text-foreground">{stats.total_jobs}</span> active roles from{' '}
              <span className="font-semibold text-foreground">{stats.active_companies}+</span> leading global platforms
              <span className="inline-block ml-2 text-xs bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full">
                {stats.countries} countries
              </span>
            </p>

            <div className="flex flex-wrap justify-center gap-4 mt-4 text-xs">
              <div className="flex items-center gap-1.5">
                <ClockIcon className="h-3.5 w-3.5 text-primary" />
                <span className="text-muted-foreground">Updated</span>
                <span className="font-medium text-foreground">Today</span>
              </div>
              <div className="flex items-center gap-1.5">
                <UsersIcon className="h-3.5 w-3.5 text-primary" />
                <span className="text-muted-foreground">{stats.total_users}+</span>
                <span className="text-muted-foreground">job seekers</span>
              </div>
              <div className="flex items-center gap-1.5">
                <BriefcaseIcon className="h-3.5 w-3.5 text-primary" />
                <span className="text-muted-foreground">{stats.total_applications}+</span>
                <span className="text-muted-foreground">applications</span>
              </div>
            </div>
          </div>

          {/* Glass Card Container */}
          <div className="p-4 sm:p-6 rounded-3xl bg-card/60 border border-border/60 shadow-xl shadow-primary/5 backdrop-blur-xl transition-all">

            {/* Segmented Navigation */}
            <div className="flex items-center bg-muted/60 p-1.5 rounded-2xl border border-border/50 mb-5 max-w-lg mx-auto">
              <Link href="/" className="flex-1">
                <button className={`w-full py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all text-center ${!currentType ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                  All
                </button>
              </Link>
              <Link href={buildUrl({ type: 'contract' })} className="flex-1">
                <button className={`w-full py-2 text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1.5 rounded-xl ${currentType === 'contract' ? 'bg-background text-foreground shadow-sm font-semibold' : 'text-muted-foreground hover:text-foreground'}`}>
                  Contract
                </button>
              </Link>
              <Link href={buildUrl({ type: 'one-time-gig' })} className="flex-1">
                <button className={`w-full py-2 text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1.5 rounded-xl ${currentType === 'one-time-gig' ? 'bg-background text-foreground shadow-sm font-semibold' : 'text-muted-foreground hover:text-foreground'}`}>
                  One-Time Gigs
                  {stats.one_time_gigs > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold bg-destructive/15 text-destructive rounded-full uppercase tracking-wider">
                      {stats.one_time_gigs}
                    </span>
                  )}
                </button>
              </Link>
              <Link href={buildUrl({ type: 'full-time' })} className="flex-1">
                <button className={`w-full py-2 text-xs sm:text-sm font-medium transition-all text-center rounded-xl ${currentType === 'full-time' ? 'bg-background text-foreground shadow-sm font-semibold' : 'text-muted-foreground hover:text-foreground'}`}>
                  Full-Time
                </button>
              </Link>
            </div>

            {/* Search */}
            <div className="flex gap-2 mb-5">
              <div className="flex-1 relative">
                <JobSearch />
              </div>
            </div>

            {/* Categories */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-4 text-xs">
              <span className="text-muted-foreground shrink-0 font-medium mr-1">Popular:</span>
              {categories.length > 0 ? (
                categories.map((cat) => {
                  const isSelected = currentCategory === cat.slug;
                  return (
                    <Link key={cat.id} href={buildUrl({ category: cat.slug, page: '1' })}>
                      <button className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all shrink-0 ${isSelected ? 'bg-primary/15 border-primary text-primary font-semibold' : 'border-border/60 bg-background/80 hover:bg-primary/10 hover:border-primary/40 text-foreground'}`}>
                        <span>{cat.icon || '📋'}</span>
                        <span>{cat.name}</span>
                        <span className="text-[10px] text-muted-foreground">({cat.count})</span>
                      </button>
                    </Link>
                  );
                })
              ) : (
                <>
                  {['Generalist', 'Tech', 'Writing', 'STEM', 'Languages', 'Prompt Engineering'].map((name, i) => {
                    const icons = ['📋', '💻', '✍️', '🧪', '🌐', '⚡'];
                    const slugs = ['general-ai', 'programming', 'ai-writing', 'machine-learning', 'linguistics', 'prompt-engineering'];
                    return (
                      <Link key={i} href={buildUrl({ category: slugs[i], page: '1' })}>
                        <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/60 bg-background/80 hover:bg-primary/10 hover:border-primary/40 text-foreground transition-all shrink-0">
                          <span>{icons[i]}</span>
                          <span>{name}</span>
                        </button>
                      </Link>
                    );
                  })}
                </>
              )}
            </div>

            {/* Companies */}
            <div className="pt-2 border-t border-border/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground">Top Platforms</span>
                <Link href="/companies" className="text-xs text-primary hover:underline flex items-center gap-1">
                  View all <ArrowRightIcon className="h-3 w-3" />
                </Link>
              </div>
              <div className="flex items-center gap-3 overflow-x-auto py-2 scrollbar-none">
                {companies.length > 0 ? (
                  companies.map((comp: any) => (
                    <Link key={comp.id} href={`/companies/${comp.slug}`}>
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-background/60 border border-border/50 hover:border-primary/50 hover:shadow-sm transition-all shrink-0 cursor-pointer group">
                        <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary font-bold text-xs flex items-center justify-center group-hover:scale-105 transition-transform overflow-hidden">
                          {comp.logo_url ? (
                            <img src={comp.logo_url} alt={comp.name} className="w-full h-full object-cover" />
                          ) : (
                            comp.name.charAt(0)
                          )}
                        </div>
                        <span className="text-xs font-semibold text-foreground">{comp.name}</span>
                        {comp.is_verified && (
                          <BadgeCheck className="h-3 w-3 text-emerald-500" />
                        )}
                        <span className="text-[10px] text-muted-foreground">({comp.job_count || 0})</span>
                      </div>
                    </Link>
                  ))
                ) : (
                  <>
                    {['Alignerr', 'Mercor', 'Micro1', 'Turing', 'Scale AI', 'Outlier'].map((name, i) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-background/60 border border-border/50 cursor-pointer shrink-0">
                        <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
                          {name.charAt(0)}
                        </div>
                        <span className="text-xs font-semibold text-foreground">{name}</span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

          </div>

          {/* Location Banner */}
          <LocationBannerClient 
            countryCode={userCountryCode}
            countryName={userCountryName}
            countryFlag={userCountryFlag}
          />

        </div>
      </section>

      {/* ==================== FEATURED JOBS SECTION ==================== */}
      {featuredJobs && featuredJobs.length > 0 && (
        <section className="py-6 bg-muted/10 border-y border-border/30">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <StarIcon className="h-5 w-5 text-amber-500 fill-amber-500" />
                <h2 className="text-lg font-bold font-heading">Featured Opportunities</h2>
                <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20">
                  Top Picks
                </Badge>
              </div>
              <Link href="/jobs?featured=true" className="text-xs text-primary hover:underline flex items-center gap-1">
                View all <ArrowRightIcon className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredJobs.slice(0, 3).map((job: any) => (
                <Link key={job.id} href={`/jobs/${job.slug}`}>
                  <div className="p-4 rounded-2xl bg-card/60 border border-amber-500/20 hover:border-amber-500/40 transition-all hover:shadow-lg hover:shadow-amber-500/5 group">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-sm group-hover:text-primary transition-colors line-clamp-1">
                          {job.title}
                        </h3>
                        <p className="text-xs text-muted-foreground">{job.companies?.name || 'Unknown'}</p>
                      </div>
                      <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/30 text-[9px]">
                        <StarIcon className="h-2.5 w-2.5 mr-0.5 fill-amber-500" />
                        Featured
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        {job.is_remote ? '🌍 Remote' : '📍 On-site'}
                      </span>
                      {job.salary_min && job.salary_max && (
                        <span className="flex items-center gap-1">
                          💰 {job.salary_currency} {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== MAIN CONTENT & JOB FEED ==================== */}
      <section className="py-6">
        <div className="container mx-auto px-4 max-w-5xl">

          {/* Feed Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-border/50">
            <div>
              <h2 className="text-2xl font-bold font-heading flex items-center gap-2">
                <span>Active Feed</span>
                <span className="text-xs font-normal text-muted-foreground">({totalFilteredJobs || 0} available)</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                <span>Updated continuously from partner platforms</span>
                {stats.new_jobs_today > 0 && (
                  <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30 text-[9px]">
                    {stats.new_jobs_today} new today
                  </Badge>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-medium">Sort by:</span>
              <Link href={buildUrl({ sort: 'featured', page: '1' })} className={`text-xs font-medium px-3 py-1.5 rounded-xl border transition-all ${currentSort === 'featured' ? 'bg-primary/10 border-primary text-primary' : 'border-border/60 hover:border-primary/40'}`}>
                Featured
              </Link>
              <Link href={buildUrl({ sort: 'newest', page: '1' })} className={`text-xs font-medium px-3 py-1.5 rounded-xl border transition-all ${currentSort === 'newest' ? 'bg-primary/10 border-primary text-primary' : 'border-border/60 hover:border-primary/40'}`}>
                Latest
              </Link>
              <Link href={buildUrl({ sort: 'salary', page: '1' })} className={`text-xs font-medium px-3 py-1.5 rounded-xl border transition-all ${currentSort === 'salary' ? 'bg-primary/10 border-primary text-primary' : 'border-border/60 hover:border-primary/40'}`}>
                Highest Pay
              </Link>
            </div>
          </div>

          {/* Jobs List - Integrated */}
          <JobsListClient
            initialJobs={transformedJobs}
            totalCount={totalFilteredJobs || 0}
            currentPage={currentPage}
            totalPages={totalPages}
            itemsPerPage={ITEMS_PER_PAGE}
            currentSort={currentSort}
            currentType={currentType}
            currentCategory={currentCategory}
            currentQuery={currentQuery}
          />

          {/* ==================== PAGINATION ==================== */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-6 mt-4 border-t border-border/40">
              <div className="text-xs text-muted-foreground">
                Showing page <span className="font-semibold text-foreground">{currentPage}</span> of{' '}
                <span className="font-semibold text-foreground">{totalPages}</span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={buildUrl({ page: String(Math.max(1, currentPage - 1)) })}
                  className={cn(
                    'px-4 py-2 rounded-xl text-sm font-medium border transition-all',
                    currentPage <= 1
                      ? 'border-border/30 text-muted-foreground cursor-not-allowed pointer-events-none opacity-50'
                      : 'border-border/60 hover:border-primary/40 hover:bg-primary/5'
                  )}
                >
                  Previous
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
                          'w-9 h-9 rounded-xl text-sm font-medium border transition-all flex items-center justify-center',
                          currentPage === pageNum
                            ? 'bg-primary text-primary-foreground border-primary shadow-sm'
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
                    'px-4 py-2 rounded-xl text-sm font-medium border transition-all',
                    currentPage >= totalPages
                      ? 'border-border/30 text-muted-foreground cursor-not-allowed pointer-events-none opacity-50'
                      : 'border-border/60 hover:border-primary/40 hover:bg-primary/5'
                  )}
                >
                  Next
                </Link>
              </div>
            </div>
          )}

          {/* Job Counter */}
          <div className="text-center text-xs text-muted-foreground mt-4">
            Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, totalFilteredJobs || 0)} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, totalFilteredJobs || 0)} of {totalFilteredJobs || 0} jobs
          </div>

          {/* Newsletter */}
          <div className="my-8 p-6 rounded-3xl bg-gradient-to-br from-primary/10 via-card to-primary/5 border border-primary/20 shadow-lg backdrop-blur-xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="max-w-md">
                <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-2">
                  <MailIcon className="h-4 w-4" />
                  <span>Weekly AI Training Intelligence</span>
                </div>
                <h3 className="text-lg font-bold">Get high-paying AI jobs directly in your inbox</h3>
                <p className="text-xs text-muted-foreground mt-1">Trending jobs + new guides + real pay data every Tuesday.</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="px-4 py-2.5 rounded-xl border border-border/70 bg-background/80 text-sm focus:outline-none focus:ring-2 focus:ring-primary w-full sm:w-64"
                />
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-semibold px-6 shrink-0">
                  <Rocket className="h-4 w-4 mr-2" />
                  Subscribe
                </Button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ==================== APP FEATURES & PROOF STATS ==================== */}
      <section className="py-12 bg-muted/20 border-t border-border/40">
        <div className="container mx-auto px-4 max-w-5xl">

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <div className="p-4 rounded-2xl bg-card/60 border border-border/50 text-center backdrop-blur-md">
              <div className="text-2xl sm:text-3xl font-extrabold text-primary">{stats.total_jobs}+</div>
              <div className="text-xs text-muted-foreground mt-1 font-medium">Active Jobs</div>
            </div>
            <div className="p-4 rounded-2xl bg-card/60 border border-border/50 text-center backdrop-blur-md">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-500">{stats.active_companies}+</div>
              <div className="text-xs text-muted-foreground mt-1 font-medium">Top Platforms</div>
            </div>
            <div className="p-4 rounded-2xl bg-card/60 border border-border/50 text-center backdrop-blur-md">
              <div className="text-2xl sm:text-3xl font-extrabold text-amber-500">{stats.total_applications}+</div>
              <div className="text-xs text-muted-foreground mt-1 font-medium">Placed Candidates</div>
            </div>
            <div className="p-4 rounded-2xl bg-card/60 border border-border/50 text-center backdrop-blur-md">
              <div className="text-2xl sm:text-3xl font-extrabold text-sky-500">{stats.one_time_gigs}</div>
              <div className="text-xs text-muted-foreground mt-1 font-medium">One-Time Gigs</div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-md hover:border-primary/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                <GlobeIcon className="h-5 w-5 text-primary" />
              </div>
              <h4 className="font-bold text-sm mb-1">Country Prioritization</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Automatically filter jobs that accept candidates from your specific region.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-md hover:border-emerald-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-3">
                <ShieldIcon className="h-5 w-5 text-emerald-500" />
              </div>
              <h4 className="font-bold text-sm mb-1">100% Free & Verified</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Direct links to official company applications. No middleman fees ever.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-md hover:border-amber-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center mb-3">
                <ZapIcon className="h-5 w-5 text-amber-500" />
              </div>
              <h4 className="font-bold text-sm mb-1">Real-Time Aggregation</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Fresh postings from {stats.active_companies}+ platforms updated daily.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 mt-8 pt-6 border-t border-border/30">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircleIcon className="h-4 w-4 text-emerald-500" />
              <span>Verified Companies</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldIcon className="h-4 w-4 text-primary" />
              <span>Secure Applications</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ClockIcon className="h-4 w-4 text-amber-500" />
              <span>Real-time Updates</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <UsersIcon className="h-4 w-4 text-sky-500" />
              <span>{stats.total_users}+ Community</span>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}