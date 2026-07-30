'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import {

  Briefcase,
  Sparkles,
  Clock,
  Zap,
  X,
  Flame,
  Globe,
  ChevronDown,
  SlidersHorizontal,
  Sliders,
  Search,
  Grid3x3,
  List,
  Star,
  Award,
  Target,
  Crown,
  BadgeCheck,
  Rocket,
  Wand2,
  Sparkle,
  ZapIcon,
  Settings,
  Bookmark,
  Tag,
  AlertCircle,
  HelpCircle,
  Info,
  PlusCircle,
  MinusCircle,
  ChevronUp,
  ExternalLink,
  MoreVertical,
  Copy,
  ArrowUp,
  ArrowDown,
  TrendingDown,
  BarChart3,
  LineChart,
  PieChart as PieChartIcon,
  Radar,
  Activity as ActivityIcon,
  Calendar as CalendarIcon,
  Clock as ClockIcon,
  Users as UsersIcon,
  Briefcase as BriefcaseIcon,
  Building2 as Building2Icon,
  DollarSign as DollarSignIcon,
  Globe as GlobeIcon,
  Layers as LayersIcon,
  Eye as EyeIcon,
  Percent as PercentIcon,
  Filter,
  ArrowUpRight,
  CalendarDays,
  Hourglass,
  TrendingUp,
  CheckCircle2,
  RotateCcw,
  Loader2,
  RefreshCw,
  FileText,
  ListChecks,
  Gift,
  TrendingUp as TrendingUpIcon,
  Eye as EyeIcon2,
  Bookmark as BookmarkIcon,
  Share2 as Share2Icon,
  Link2,
  Mail,
  Phone,
  Award as AwardIcon,
  Target as TargetIcon,
  UsersRound,
  BriefcaseBusiness,
  Coins,
  CalendarDays as CalendarDaysIcon,
  Hourglass as HourglassIcon,
  Sparkle as SparkleIcon,
  Crown as CrownIcon,
  Flame as FlameIcon,
  Award as AwardIcon2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

// ✅ COMPONENT IMPORTS
import { JobCard } from '@/components/jobs/job-card';
import { JobSearch } from '@/components/jobs/job-search';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import { Breadcrumb } from '@/components/shared/breadcrumb';

// ============================================
// TYPES - MATCHING YOUR SCHEMA
// ============================================

interface Job {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  company: string;
  company_logo: string | null;
  company_slug?: string;
  company_verified?: boolean;
  location: string | null;
  salary: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;
  posted_at: string;
  employment_type: string;
  categories: string[];
  is_featured: boolean;
  is_remote: boolean;
  is_urgent: boolean;
  experience_level: string | null;
  views: number;
  application_count: number;
  countries?: string[];
  required_skills?: string[];
  referral_url?: string | null;
  application_url?: string | null;
  expires_at?: string | null;
  payment_type?: string | null;
  estimated_application_time?: number | null;
}

interface JobStats {
  total: number;
  featured: number;
  urgent: number;
  remote: number;
  contract: number;
  fullTime: number;
  oneTimeGig: number;
  avgSalary: number;
  totalViews: number;
  totalApplications: number;
}

// ============================================
// CONSTANTS
// ============================================

const JOB_TYPES = [
  { value: 'contract', label: 'Contract', icon: '📄', color: 'sky' },
  { value: 'full-time', label: 'Full-Time', icon: '💼', color: 'emerald' },
  { value: 'one-time-gig', label: 'One-Time Gig', icon: '⚡', color: 'amber' },
  { value: 'part-time', label: 'Part-Time', icon: '⏰', color: 'purple' },
  { value: 'freelance', label: 'Freelance', icon: '🎯', color: 'fuchsia' },
];

const CATEGORIES = [
  'AI Training', 'Software Engineering', 'Writing', 'Languages', 'STEM',
  'Data Annotation', 'Prompt Engineering', 'Finance', 'Business', 'Machine Learning',
  'Deep Learning', 'NLP', 'Computer Vision', 'Cybersecurity', 'Healthcare',
  'Legal', 'Education', 'Marketing', 'Sales', 'Customer Support'
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level', icon: '🌱' },
  { value: 'mid', label: 'Mid Level', icon: '🌿' },
  { value: 'senior', label: 'Senior Level', icon: '🌳' },
  { value: 'lead', label: 'Lead', icon: '👑' },
  { value: 'director', label: 'Director', icon: '🎯' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'salary-high', label: 'Salary: High to Low' },
  { value: 'salary-low', label: 'Salary: Low to High' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'featured', label: 'Featured First' },
  { value: 'urgent', label: 'Urgent First' },
];

const POPULAR_SEARCHES = ['AI Training', 'Prompt Engineering', 'Mercor', 'Remote', 'Writing', 'Python', 'Data Annotation'];

const ITEMS_PER_PAGE = 12;

// ============================================
// SALARY HELPER FUNCTIONS - FIXED
// ============================================

const SALARY_TYPE_LABELS: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const getSalaryTypeLabel = (type: string | null): string => {
  if (!type) return '';
  return SALARY_TYPE_LABELS[type] || '';
};

const getSalaryType = (type: string | null): 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task' => {
  const validTypes = ['hourly', 'yearly', 'monthly', 'per-project', 'per-task'];
  if (type && validTypes.includes(type)) {
    return type as any;
  }
  return 'hourly'; // Default fallback
};

const formatSalaryDisplay = (job: Job): string => {
  let salaryDisplay = 'Competitive';
  
  if (job.salary_min && job.salary_max) {
    const currency = job.salary_currency || '$';
    salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
  } else if (job.salary_min) {
    const currency = job.salary_currency || '$';
    salaryDisplay = `${currency}${job.salary_min.toLocaleString()}+`;
  } else if (job.salary_max) {
    const currency = job.salary_currency || '$';
    salaryDisplay = `Up to ${currency}${job.salary_max.toLocaleString()}`;
  }
  
  const suffix = getSalaryTypeLabel(job.salary_type);
  return suffix ? `${salaryDisplay} ${suffix}` : salaryDisplay;
};

// ============================================
// COMPONENT
// ============================================

export default function JobsPage() {
  const { user } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<JobStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [isRemoteOnly, setIsRemoteOnly] = useState(false);
  const [isUrgentOnly, setIsUrgentOnly] = useState(false);
  const [isFeaturedOnly, setIsFeaturedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [showStats, setShowStats] = useState(true);
  const [selectedSalaryRange, setSelectedSalaryRange] = useState<[number, number]>([0, 200000]);

  // ============================================
  // FETCH JOBS - FULLY FIXED
  // ============================================

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);

    try {
      // ✅ FIX: Added 'description' to the query
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select(`
          id,
          title,
          slug,
          company_id,
          location,
          description,
          salary,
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
          countries,
          required_skills,
          referral_url,
          application_url,
          expires_at,
          payment_type,
          estimated_application_time,
          companies (
            name,
            slug,
            logo_url,
            is_verified
          )
        `)
        .eq('is_active', true)
        .order('posted_at', { ascending: false });

      if (jobsError) {
        console.error('Jobs query error:', jobsError);
        throw jobsError;
      }

      // ✅ FIX: Added is_active filter for categories
      const jobsWithCategories = await Promise.all(
        (jobsData || []).map(async (job: any) => {
          const { data: categoryData, error: categoryError } = await supabase
            .from('job_categories')
            .select(`
              categories (
                name
              )
            `)
            .eq('job_id', job.id)
            .eq('categories.is_active', true); // ✅ ADDED

          if (categoryError) {
            console.warn('Category fetch error for job:', job.id, categoryError);
          }

          const categories = categoryData?.map((item: any) => item.categories?.name).filter(Boolean) || [];

          // Get application count
          const { count: appCount, error: appError } = await supabase
            .from('applications')
            .select('*', { count: 'exact', head: true })
            .eq('job_id', job.id);

          if (appError) {
            console.warn('App count error for job:', job.id, appError);
          }

          // Get view count from user_activity
          const { count: viewCount, error: viewError } = await supabase
            .from('user_activity')
            .select('*', { count: 'exact', head: true })
            .eq('entity_id', job.id)
            .eq('entity_type', 'job');

          if (viewError) {
            console.warn('View count error for job:', job.id, viewError);
          }

          return {
            id: job.id,
            title: job.title,
            slug: job.slug,
            description: job.description || null,
            company: job.companies?.name || 'Unknown Company',
            company_logo: job.companies?.logo_url || null,
            company_slug: job.companies?.slug,
            company_verified: job.companies?.is_verified || false,
            location: job.location || 'Remote',
            salary: job.salary || null,
            salary_min: job.salary_min || null,
            salary_max: job.salary_max || null,
            salary_currency: job.salary_currency || 'USD',
            salary_type: job.salary_type || null,
            posted_at: job.posted_at,
            employment_type: job.employment_type || 'contract',
            categories: categories.length > 0 ? categories : ['General'],
            is_featured: job.is_featured || false,
            is_remote: job.is_remote || false,
            is_urgent: job.is_urgent || false,
            experience_level: job.experience_level || null,
            views: viewCount || 0,
            application_count: appCount || 0,
            countries: job.countries || [],
            required_skills: job.required_skills || [],
            referral_url: job.referral_url,
            application_url: job.application_url,
            expires_at: job.expires_at,
            payment_type: job.payment_type || null,
            estimated_application_time: job.estimated_application_time || null,
          };
        })
      );

      setJobs(jobsWithCategories);

      // Calculate stats
      const total = jobsWithCategories.length;
      const featured = jobsWithCategories.filter(j => j.is_featured).length;
      const urgent = jobsWithCategories.filter(j => j.is_urgent).length;
      const remote = jobsWithCategories.filter(j => j.is_remote).length;
      const contract = jobsWithCategories.filter(j => j.employment_type === 'contract').length;
      const fullTime = jobsWithCategories.filter(j => j.employment_type === 'full-time').length;
      const oneTimeGig = jobsWithCategories.filter(j => j.employment_type === 'one-time-gig').length;
      
      const salaries = jobsWithCategories.map(j => j.salary_max).filter(s => s !== null) as number[];
      const avgSalary = salaries.length > 0 ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length) : 0;
      
      const totalViews = jobsWithCategories.reduce((sum, j) => sum + j.views, 0);
      const totalApplications = jobsWithCategories.reduce((sum, j) => sum + j.application_count, 0);

      setStats({
        total,
        featured,
        urgent,
        remote,
        contract,
        fullTime,
        oneTimeGig,
        avgSalary,
        totalViews,
        totalApplications,
      });

    } catch (error: any) {
      console.error('Error fetching jobs:', error);
      addError(`Failed to load jobs: ${error.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, addError]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Check saved jobs
  useEffect(() => {
    if (!user || jobs.length === 0) return;

    const checkSaved = async () => {
      const jobIds = jobs.map(j => j.id);
      const { data, error } = await supabase
        .from('saved_jobs')
        .select('job_id')
        .eq('user_id', user.id)
        .in('job_id', jobIds);

      if (error) {
        console.warn('Saved jobs fetch error:', error);
        return;
      }

      const savedSet = new Set(data?.map(item => item.job_id) || []);
      setSavedJobs(savedSet);
    };

    checkSaved();
  }, [user, jobs, supabase]);

  // Save/Unsave job handler
  const toggleSaveJob = async (jobId: string) => {
    if (!user) {
      addError('Please sign in to save jobs');
      return;
    }

    const isSaved = savedJobs.has(jobId);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_jobs')
          .delete()
          .eq('user_id', user.id)
          .eq('job_id', jobId);

        if (error) throw error;

        setSavedJobs(prev => {
          const next = new Set(prev);
          next.delete(jobId);
          return next;
        });
        addSuccess('Job removed from saved list');
      } else {
        const { error } = await supabase
          .from('saved_jobs')
          .insert({
            user_id: user.id,
            job_id: jobId,
          });

        if (error) throw error;

        setSavedJobs(prev => {
          const next = new Set(prev);
          next.add(jobId);
          return next;
        });
        addSuccess('Job saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved job:', error);
      addError('Failed to update saved status');
    }
  };

  // Filtered & Sorted jobs pipeline using useMemo
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          job.title.toLowerCase().includes(query) ||
          job.company.toLowerCase().includes(query) ||
          job.categories.some((cat) => cat.toLowerCase().includes(query)) ||
          job.required_skills?.some((skill) => skill.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // Quick Toggles
      if (isRemoteOnly && !job.is_remote) return false;
      if (isUrgentOnly && !job.is_urgent) return false;
      if (isFeaturedOnly && !job.is_featured) return false;

      // Type filter
      if (selectedTypes.length > 0 && !selectedTypes.includes(job.employment_type)) {
        return false;
      }

      // Category filter
      if (
        selectedCategories.length > 0 &&
        !job.categories.some((cat) => selectedCategories.includes(cat))
      ) {
        return false;
      }

      // Experience filter
      if (
        selectedExperience.length > 0 &&
        (!job.experience_level || !selectedExperience.includes(job.experience_level))
      ) {
        return false;
      }

      // Salary range filter
      if (job.salary_max && (job.salary_max < selectedSalaryRange[0] || job.salary_max > selectedSalaryRange[1])) {
        return false;
      }

      return true;
    });
  }, [jobs, searchQuery, isRemoteOnly, isUrgentOnly, isFeaturedOnly, selectedTypes, selectedCategories, selectedExperience, selectedSalaryRange]);

  const sortedJobs = useMemo(() => {
    return [...filteredJobs].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime();
        case 'oldest':
          return new Date(a.posted_at).getTime() - new Date(b.posted_at).getTime();
        case 'salary-high':
          return (b.salary_max || 0) - (a.salary_max || 0);
        case 'salary-low':
          return (a.salary_min || 0) - (b.salary_min || 0);
        case 'popular':
          return (b.views || 0) - (a.views || 0);
        case 'featured':
          return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
        case 'urgent':
          return (b.is_urgent ? 1 : 0) - (a.is_urgent ? 1 : 0);
        default:
          return 0;
      }
    });
  }, [filteredJobs, sortBy]);

  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return sortedJobs.slice(start, end);
  }, [sortedJobs, currentPage]);

  const totalPages = Math.ceil(sortedJobs.length / ITEMS_PER_PAGE);

  const toggleFilter = (type: 'types' | 'categories' | 'experience', value: string) => {
    const handlers = {
      types: [selectedTypes, setSelectedTypes] as const,
      categories: [selectedCategories, setSelectedCategories] as const,
      experience: [selectedExperience, setSelectedExperience] as const,
    };

    const [state, setState] = handlers[type];
    if (state.includes(value)) {
      setState(state.filter((v) => v !== value));
    } else {
      setState([...state, value]);
    }
  };

  const clearFilters = () => {
    setSelectedTypes([]);
    setSelectedCategories([]);
    setSelectedExperience([]);
    setIsRemoteOnly(false);
    setIsUrgentOnly(false);
    setIsFeaturedOnly(false);
    setSearchQuery('');
    setSelectedSalaryRange([0, 200000]);
    setCurrentPage(1);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchJobs();
    addSuccess('Jobs refreshed');
  };

  const totalFilters =
    selectedTypes.length +
    selectedCategories.length +
    selectedExperience.length +
    (isRemoteOnly ? 1 : 0) +
    (isUrgentOnly ? 1 : 0) +
    (isFeaturedOnly ? 1 : 0);

  // Transform job data for JobCard component
  const transformJobForCard = (job: Job) => {
    return {
      id: job.id,
      title: job.title,
      slug: job.slug,
      company: job.company,
      companyLogo: job.company_logo ?? undefined,
      companySlug: job.company_slug,
      companyVerified: job.company_verified,
      location: job.location || 'Remote',
      salary: job.salary || formatSalaryDisplay(job),
      salaryMin: job.salary_min ?? undefined,
      salaryMax: job.salary_max ?? undefined,
      salaryCurrency: job.salary_currency || 'USD',
      salaryType: getSalaryType(job.salary_type),
      postedAt: job.posted_at,
      postedTime: getTimeAgo(job.posted_at),
      type: job.employment_type as 'contract' | 'full-time' | 'one-time-gig' | 'part-time' | 'freelance',
      category: job.categories,
      isFeatured: job.is_featured,
      isRemote: job.is_remote,
      isUrgent: job.is_urgent,
      experienceLevel: job.experience_level as 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined ?? undefined,
      views: job.views,
      applicationCount: job.application_count,
      requiredSkills: job.required_skills,
      countries: job.countries,
      referralUrl: job.referral_url,
      applicationUrl: job.application_url,
      saved: savedJobs.has(job.id),
    };
  };

  const getTimeAgo = (dateString: string) => {
    const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Loading state with better skeleton
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Loading opportunities...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
        {/* Visual Ambient Background Effects */}
        <div className="pointer-events-none fixed inset-0 flex justify-center overflow-hidden">
          <div className="h-[400px] w-[600px] bg-gradient-to-tr from-primary/10 via-sky-500/10 to-purple-500/10 blur-[120px] rounded-full opacity-60 dark:opacity-30" />
        </div>

        {/* Breadcrumb */}
        <div className="container mx-auto px-4 pt-4">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Jobs', href: '/jobs', isCurrent: true },
            ]}
            variant="compact"
          />
        </div>

        {/* Hero Header Section */}
        <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-primary/5 via-transparent to-background pt-8 pb-12">
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <Badge variant="outline" className="px-3 py-1 rounded-full border-primary/30 bg-primary/10 text-primary text-xs font-medium inline-flex items-center gap-1.5 shadow-sm backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                {jobs.length}+ Active Opportunities
              </Badge>

              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight font-heading">
                Discover Next-Gen <span className="bg-gradient-to-r from-primary via-indigo-500 to-sky-500 bg-clip-text text-transparent">AI Roles</span>
              </h1>

              <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                Explore curated remote positions in AI training, prompt engineering, data evaluation, and machine learning from leading global tech companies.
              </p>

              {/* Popular Search Pills */}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium">Trending:</span>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    onClick={() => setSearchQuery(term)}
                    className="px-2.5 py-1 rounded-full bg-muted/60 hover:bg-muted border border-border/50 transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        {stats && showStats && (
          <section className="border-b bg-muted/20">
            <div className="container mx-auto px-4 py-3">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 divide-x-0 md:divide-x divide-border/60 text-center">
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-foreground flex items-center justify-center gap-1">
                    <BriefcaseIcon className="h-3.5 w-3.5 text-primary" />
                    {stats.total}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Total Jobs</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-amber-500 flex items-center justify-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    {stats.featured}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Featured</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-rose-500 flex items-center justify-center gap-1">
                    <Flame className="h-3.5 w-3.5" />
                    {stats.urgent}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Urgent</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-emerald-500 flex items-center justify-center gap-1">
                    <GlobeIcon className="h-3.5 w-3.5" />
                    {stats.remote}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Remote</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-blue-500 flex items-center justify-center gap-1">
                    <DollarSignIcon className="h-3.5 w-3.5" />
                    ${stats.avgSalary.toLocaleString()}+
                  </div>
                  <div className="text-[10px] text-muted-foreground">Avg Salary</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-purple-500 flex items-center justify-center gap-1">
                    <EyeIcon className="h-3.5 w-3.5" />
                    {stats.totalViews.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Total Views</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-indigo-500 flex items-center justify-center gap-1">
                    <UsersIcon className="h-3.5 w-3.5" />
                    {stats.totalApplications}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Applications</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Sticky Search & Control Bar */}
        <section className="sticky top-14 z-30 bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-xs">
          <div className="container mx-auto px-4 py-3">
            <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
              <div className="relative flex-1 w-full">
                <JobSearch
                  onSearch={(query) => setSearchQuery(query)}
                  placeholder="Search by job title, company, or keyword..."
                  variant="default"
                  className="w-full"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end flex-wrap">
                {/* Quick Filter Chips (Desktop) */}
                <div className="hidden lg:flex items-center gap-1.5 border-r border-border/60 pr-2 mr-1">
                  <Button
                    variant={isRemoteOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsRemoteOnly(!isRemoteOnly)}
                    className="h-9 text-xs rounded-lg gap-1.5"
                  >
                    <GlobeIcon className="h-3.5 w-3.5" />
                    Remote
                  </Button>
                  <Button
                    variant={isUrgentOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsUrgentOnly(!isUrgentOnly)}
                    className="h-9 text-xs rounded-lg gap-1.5"
                  >
                    <Flame className="h-3.5 w-3.5 text-amber-500" />
                    Urgent
                  </Button>
                  <Button
                    variant={isFeaturedOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsFeaturedOnly(!isFeaturedOnly)}
                    className="h-9 text-xs rounded-lg gap-1.5"
                  >
                    <Star className="h-3.5 w-3.5" />
                    Featured
                  </Button>
                </div>

                {/* Advanced Filter Drawer Trigger */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilterOpen(!filterOpen)}
                  className={cn('hidden md:flex h-9 gap-2 text-xs font-medium rounded-lg', filterOpen && 'bg-muted border-primary/40')}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Filters
                  {totalFilters > 0 && (
                    <Badge className="bg-primary text-primary-foreground h-4 w-4 p-0 flex items-center justify-center text-[10px] rounded-full">
                      {totalFilters}
                    </Badge>
                  )}
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', filterOpen && 'rotate-180')} />
                </Button>

                {/* Mobile Filter Trigger */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="md:hidden flex-1 h-9 gap-2 text-xs font-medium rounded-lg"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  Filters
                  {totalFilters > 0 && (
                    <Badge className="bg-primary text-primary-foreground h-4 w-4 p-0 flex items-center justify-center text-[10px] rounded-full">
                      {totalFilters}
                    </Badge>
                  )}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="h-9 rounded-lg gap-1"
                >
                  {isRefreshing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                </Button>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[130px] h-9 rounded-lg bg-muted/40 border-muted-foreground/20 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* View Mode Toggle */}
                <div className="flex items-center gap-0.5 bg-muted/50 p-0.5 rounded-lg border border-border/50">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-1.5 rounded-md text-muted-foreground transition-all',
                      viewMode === 'grid' && 'bg-background text-foreground shadow-xs'
                    )}
                    title="Grid view"
                  >
                    <Grid3x3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-1.5 rounded-md text-muted-foreground transition-all',
                      viewMode === 'list' && 'bg-background text-foreground shadow-xs'
                    )}
                    title="List view"
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Expanded Filter Panel (Desktop Drawer) */}
            {filterOpen && (
              <div className="mt-3 pt-3 pb-2 border-t border-border/40 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Job Types */}
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Job Type</label>
                    <div className="flex flex-wrap gap-1.5">
                      {JOB_TYPES.map((type) => {
                        const isSelected = selectedTypes.includes(type.value);
                        return (
                          <button
                            key={type.value}
                            onClick={() => toggleFilter('types', type.value)}
                            className={cn(
                              'px-2.5 py-1 rounded-md text-xs font-medium transition-all border',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-background hover:bg-muted border-border/60 text-muted-foreground'
                            )}
                          >
                            {type.icon} {type.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Categories */}
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Categories</label>
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                      {CATEGORIES.map((cat) => {
                        const isSelected = selectedCategories.includes(cat);
                        return (
                          <button
                            key={cat}
                            onClick={() => toggleFilter('categories', cat)}
                            className={cn(
                              'px-2.5 py-1 rounded-md text-xs font-medium transition-all border',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-background hover:bg-muted border-border/60 text-muted-foreground'
                            )}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Experience Levels */}
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Experience Level</label>
                    <div className="flex flex-wrap gap-1.5">
                      {EXPERIENCE_LEVELS.map((level) => {
                        const isSelected = selectedExperience.includes(level.value);
                        return (
                          <button
                            key={level.value}
                            onClick={() => toggleFilter('experience', level.value)}
                            className={cn(
                              'px-2.5 py-1 rounded-md text-xs font-medium transition-all border',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-background hover:bg-muted border-border/60 text-muted-foreground'
                            )}
                          >
                            {level.icon} {level.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Salary Range */}
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Salary Range</label>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={selectedSalaryRange[0]}
                          onChange={(e) => setSelectedSalaryRange([Number(e.target.value), selectedSalaryRange[1]])}
                          className="h-8 text-xs rounded-md"
                          placeholder="Min"
                        />
                        <span className="text-xs text-muted-foreground">to</span>
                        <Input
                          type="number"
                          value={selectedSalaryRange[1]}
                          onChange={(e) => setSelectedSalaryRange([selectedSalaryRange[0], Number(e.target.value)])}
                          className="h-8 text-xs rounded-md"
                          placeholder="Max"
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-muted-foreground">
                        <span>${selectedSalaryRange[0].toLocaleString()}</span>
                        <span>${selectedSalaryRange[1].toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {totalFilters > 0 && (
                  <div className="flex justify-end pt-2 border-t border-border/30">
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-8 text-muted-foreground hover:text-foreground">
                      <X className="h-3 w-3 mr-1" /> Clear all filters
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Main Results Container */}
        <main className="container mx-auto px-4 py-8">
          {/* Active Filter Badges Bar */}
          {totalFilters > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-6 pb-2 border-b border-border/40">
              <span className="text-xs text-muted-foreground mr-1">Active filters:</span>
              {isRemoteOnly && (
                <Badge variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                  <GlobeIcon className="h-3 w-3" /> Remote
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setIsRemoteOnly(false)} />
                </Badge>
              )}
              {isUrgentOnly && (
                <Badge variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                  <Flame className="h-3 w-3" /> Urgent
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setIsUrgentOnly(false)} />
                </Badge>
              )}
              {isFeaturedOnly && (
                <Badge variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                  <Star className="h-3 w-3" /> Featured
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setIsFeaturedOnly(false)} />
                </Badge>
              )}
              {selectedTypes.map((t) => {
                const label = JOB_TYPES.find((item) => item.value === t)?.label || t;
                return (
                  <Badge key={t} variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                    {label}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => toggleFilter('types', t)} />
                  </Badge>
                );
              })}
              {selectedCategories.map((c) => (
                <Badge key={c} variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                  {c}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => toggleFilter('categories', c)} />
                </Badge>
              ))}
              {selectedExperience.map((e) => {
                const label = EXPERIENCE_LEVELS.find((item) => item.value === e)?.label || e;
                return (
                  <Badge key={e} variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                    {label}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => toggleFilter('experience', e)} />
                  </Badge>
                );
              })}
              <button onClick={clearFilters} className="text-xs text-primary hover:underline ml-2 font-medium">
                Clear All
              </button>
            </div>
          )}

          {/* Results Counter Header */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{sortedJobs.length}</span> {sortedJobs.length === 1 ? 'position' : 'positions'} available
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              <span>Updated hourly</span>
            </div>
          </div>

          {/* Job Listings Layout */}
          {paginatedJobs.length > 0 ? (
            <div
              className={cn(
                'grid gap-4 transition-all duration-300',
                viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2' : 'grid-cols-1'
              )}
            >
              {paginatedJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={transformJobForCard(job)}
                  viewMode={viewMode}
                  onSave={() => toggleSaveJob(job.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No matching jobs found"
              description="We couldn't find any positions matching your search criteria. Try removing some filters or searching for something else."
              icon={<Briefcase className="h-12 w-12 text-muted-foreground" />}
              action={{
                label: "Reset All Filters",
                onClick: clearFilters,
                variant: "outline"
              }}
            />
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </main>

        {/* Mobile Drawer Filter */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
            <div className="w-full max-w-xs bg-background h-full p-5 overflow-y-auto flex flex-col justify-between animate-in slide-in-from-right duration-200">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-border/50 mb-4">
                  <h3 className="font-bold text-lg">Filter Jobs</h3>
                  <button onClick={() => setIsMobileFilterOpen(false)} className="p-1 rounded-md hover:bg-muted">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Toggles */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Quick Toggles</label>
                    <div className="flex flex-col gap-2">
                      <Button
                        variant={isRemoteOnly ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setIsRemoteOnly(!isRemoteOnly)}
                        className="justify-start gap-2"
                      >
                        <GlobeIcon className="h-4 w-4" /> Remote Only
                      </Button>
                      <Button
                        variant={isUrgentOnly ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setIsUrgentOnly(!isUrgentOnly)}
                        className="justify-start gap-2"
                      >
                        <Flame className="h-4 w-4 text-amber-500" /> Urgent Only
                      </Button>
                      <Button
                        variant={isFeaturedOnly ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setIsFeaturedOnly(!isFeaturedOnly)}
                        className="justify-start gap-2"
                      >
                        <Star className="h-4 w-4" /> Featured Only
                      </Button>
                    </div>
                  </div>

                  {/* Job Types */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Job Type</label>
                    <div className="flex flex-wrap gap-1.5">
                      {JOB_TYPES.map((type) => (
                        <button
                          key={type.value}
                          onClick={() => toggleFilter('types', type.value)}
                          className={cn(
                            'px-2.5 py-1 rounded-md text-xs font-medium border',
                            selectedTypes.includes(type.value) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border/60'
                          )}
                        >
                          {type.icon} {type.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Categories */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Categories</label>
                    <div className="flex flex-wrap gap-1.5">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => toggleFilter('categories', cat)}
                          className={cn(
                            'px-2.5 py-1 rounded-md text-xs font-medium border',
                            selectedCategories.includes(cat) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border/60'
                          )}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Experience */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Experience</label>
                    <div className="flex flex-wrap gap-1.5">
                      {EXPERIENCE_LEVELS.map((level) => (
                        <button
                          key={level.value}
                          onClick={() => toggleFilter('experience', level.value)}
                          className={cn(
                            'px-2.5 py-1 rounded-md text-xs font-medium border',
                            selectedExperience.includes(level.value) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border/60'
                          )}
                        >
                          {level.icon} {level.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Salary Range */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Salary Range</label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={selectedSalaryRange[0]}
                        onChange={(e) => setSelectedSalaryRange([Number(e.target.value), selectedSalaryRange[1]])}
                        className="h-8 text-xs rounded-md"
                        placeholder="Min"
                      />
                      <span className="text-xs text-muted-foreground">to</span>
                      <Input
                        type="number"
                        value={selectedSalaryRange[1]}
                        onChange={(e) => setSelectedSalaryRange([selectedSalaryRange[0], Number(e.target.value)])}
                        className="h-8 text-xs rounded-md"
                        placeholder="Max"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border/50 flex gap-2">
                <Button variant="outline" size="sm" onClick={clearFilters} className="flex-1">
                  Clear All
                </Button>
                <Button size="sm" onClick={() => setIsMobileFilterOpen(false)} className="flex-1">
                  Apply
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}