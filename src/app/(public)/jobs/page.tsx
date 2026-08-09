'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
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
  Search,
  Grid3x3,
  List,
  Star,
  BadgeCheck,
  Rocket,
  Bookmark,
  Filter,
  ArrowUpRight,
  Loader2,
  RefreshCw,
  Bell,
  Share2,
  Building2,
  DollarSign,
  Users,
  MapPin,
  CheckCircle2,
  ExternalLink,
  Copy,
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

// COMPONENT IMPORTS
import { JobCard } from '@/components/jobs/job-card';
import { JobSearch } from '@/components/jobs/job-search';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import { Breadcrumb } from '@/components/shared/breadcrumb';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// TYPES
// ============================================

interface Job {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  company: string;
  company_id: string;
  company_logo: string | null;
  company_slug?: string;
  company_verified?: boolean;
  company_countries_accepted?: string[];
  company_referral_program?: string | null;
  company_headquarters?: string | null;
  company_description?: string | null;
  location: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;
  posted_at: string;
  employment_type: string;
  categories: string[];
  category_array: string[];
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
  project_type?: string | null;
  duration?: string | null;
  application_deadline?: string | null;
  status?: string;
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

interface SearchHistory {
  query: string;
  timestamp: string;
}

// ============================================
// CONSTANTS
// ============================================

const JOB_TYPES = [
  { value: 'contract', label: 'Contract', icon: '📄' },
  { value: 'full-time', label: 'Full-Time', icon: '💼' },
  { value: 'one-time-gig', label: 'One-Time Gig', icon: '⚡' },
  { value: 'part-time', label: 'Part-Time', icon: '⏰' },
  { value: 'freelance', label: 'Freelance', icon: '🎯' },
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
  { value: 'featured', label: 'Featured First' },
  { value: 'urgent', label: 'Urgent First' },
  { value: 'expiring', label: 'Expiring Soon' },
];

const POPULAR_SEARCHES = ['AI Training', 'Prompt Engineering', 'Mercor', 'Remote', 'Writing', 'Python', 'Data Annotation'];

const ITEMS_PER_PAGE = 12;
const RECENTLY_VIEWED_KEY = 'recently_viewed_jobs';
const SEARCH_HISTORY_KEY = 'job_search_history';

// ============================================
// HELPER FUNCTIONS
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
  return 'hourly';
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

// ============================================
// CONTENT COMPONENT
// ============================================

function JobsContent() {
  const { user } = useAuth();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = createClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [isRemoteOnly, setIsRemoteOnly] = useState(false);
  const [isUrgentOnly, setIsUrgentOnly] = useState(false);
  const [isFeaturedOnly, setIsFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  // UI State
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<JobStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [previewJob, setPreviewJob] = useState<Job | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedJobForAlert, setSelectedJobForAlert] = useState<Job | null>(null);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [selectedSalaryRange, setSelectedSalaryRange] = useState<[number, number]>([0, 200000]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [userCountry, setUserCountry] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareJob, setShareJob] = useState<Job | null>(null);

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape' && searchQuery) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery]);

  // Country Detection
  useEffect(() => {
    const detectCountry = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        if (data.country_code) {
          setUserCountry(data.country_code);
        }
      } catch (error) {
        console.warn('Country detection failed:', error);
      }
    };
    detectCountry();
  }, []);

  // Load localStorage data
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
      if (stored) setRecentlyViewed(JSON.parse(stored));
      const history = localStorage.getItem(SEARCH_HISTORY_KEY);
      if (history) setSearchHistory(JSON.parse(history));
    } catch (error) {
      console.warn('Failed to load from localStorage:', error);
    }
  }, []);

  // Fetch Jobs
  const fetchJobs = useCallback(async () => {
    setIsLoading(true);

    try {
      let query = supabase
        .from('jobs')
        .select(`
          id,
          title,
          slug,
          company_id,
          location,
          description,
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
          project_type,
          duration,
          application_deadline,
          companies (
            name,
            slug,
            logo_url,
            is_verified,
            countries_accepted,
            referral_program,
            headquarters,
            description
          )
        `)
        .eq('is_active', true)
        .order('posted_at', { ascending: false });

      if (searchQuery) {
        const searchTerm = searchQuery.trim();
        query = query.or(
          `title.ilike.%${searchTerm}%,` +
          `description.ilike.%${searchTerm}%,` +
          `location.ilike.%${searchTerm}%`
        );
      }

      if (selectedTypes.length > 0) {
        query = query.in('employment_type', selectedTypes);
      }

      if (selectedExperience.length > 0) {
        query = query.in('experience_level', selectedExperience);
      }

      if (isRemoteOnly) query = query.eq('is_remote', true);
      if (isUrgentOnly) query = query.eq('is_urgent', true);
      if (isFeaturedOnly) query = query.eq('is_featured', true);

      const { data: jobsData, error: jobsError } = await query;

      if (jobsError) throw jobsError;

      const jobIds = jobsData?.map(j => j.id) || [];
      let categoriesMap: Record<string, string[]> = {};

      if (jobIds.length > 0) {
        const { data: categoryData } = await supabase
          .from('job_categories')
          .select(`job_id, categories (name)`)
          .in('job_id', jobIds);

        if (categoryData) {
          categoriesMap = categoryData.reduce((acc: Record<string, string[]>, item: any) => {
            const jobId = item.job_id;
            const catName = item.categories?.name;
            if (!acc[jobId]) acc[jobId] = [];
            if (catName) acc[jobId].push(catName);
            return acc;
          }, {});
        }
      }

      const transformedJobs: Job[] = (jobsData || []).map((job: any) => {
        const companyData = job.companies;
        return {
          id: job.id,
          title: job.title,
          slug: job.slug,
          description: job.description || null,
          company: companyData?.name || 'Partner Company',
          company_id: job.company_id,
          company_logo: companyData?.logo_url || null,
          company_slug: companyData?.slug,
          company_verified: companyData?.is_verified || false,
          company_countries_accepted: companyData?.countries_accepted || [],
          company_referral_program: companyData?.referral_program || null,
          company_headquarters: companyData?.headquarters || null,
          company_description: companyData?.description || null,
          location: job.location || 'Remote',
          salary_min: job.salary_min || null,
          salary_max: job.salary_max || null,
          salary_currency: job.salary_currency || 'USD',
          salary_type: job.salary_type || null,
          posted_at: job.posted_at,
          employment_type: job.employment_type || 'contract',
          categories: categoriesMap[job.id] || ['General'],
          category_array: [],
          is_featured: job.is_featured || false,
          is_remote: job.is_remote || false,
          is_urgent: job.is_urgent || false,
          experience_level: job.experience_level || null,
          views: 0,
          application_count: 0,
          countries: job.countries || [],
          required_skills: job.required_skills || [],
          referral_url: job.referral_url,
          application_url: job.application_url,
          expires_at: job.expires_at,
          payment_type: job.payment_type || null,
          estimated_application_time: job.estimated_application_time || null,
          project_type: job.project_type || null,
          duration: job.duration || null,
          application_deadline: job.application_deadline || null,
          status: job.status,
        };
      });

      setJobs(transformedJobs);

      // Derive stats
      const total = transformedJobs.length;
      const featured = transformedJobs.filter(j => j.is_featured).length;
      const urgent = transformedJobs.filter(j => j.is_urgent).length;
      const remote = transformedJobs.filter(j => j.is_remote).length;
      const contract = transformedJobs.filter(j => j.employment_type === 'contract').length;
      const fullTime = transformedJobs.filter(j => j.employment_type === 'full-time').length;
      const oneTimeGig = transformedJobs.filter(j => j.employment_type === 'one-time-gig').length;
      
      const salaries = transformedJobs.map(j => j.salary_max).filter((s): s is number => s !== null);
      const avgSalary = salaries.length > 0 ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length) : 0;

      setStats({
        total,
        featured,
        urgent,
        remote,
        contract,
        fullTime,
        oneTimeGig,
        avgSalary,
        totalViews: 0,
        totalApplications: 0,
      });

    } catch (error: any) {
      console.error('Error fetching jobs:', error);
      addError(`Failed to load jobs: ${error.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, addError, searchQuery, selectedTypes, selectedExperience, isRemoteOnly, isUrgentOnly, isFeaturedOnly]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Saved Jobs
  const fetchSavedJobs = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('saved_jobs')
        .select('job_id')
        .eq('user_id', user.id);
      setSavedJobs(new Set(data?.map(i => i.job_id) || []));
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
    }
  }, [user, supabase]);

  useEffect(() => {
    fetchSavedJobs();
  }, [fetchSavedJobs]);

  const toggleSaveJob = async (jobId: string) => {
    if (!user) {
      addError('Please sign in to save jobs');
      return;
    }
    const isSaved = savedJobs.has(jobId);
    try {
      if (isSaved) {
        await supabase.from('saved_jobs').delete().eq('user_id', user.id).eq('job_id', jobId);
        setSavedJobs(prev => {
          const next = new Set(prev);
          next.delete(jobId);
          return next;
        });
        addSuccess('Job removed from saved list');
      } else {
        await supabase.from('saved_jobs').insert({ user_id: user.id, job_id: jobId });
        setSavedJobs(prev => new Set(prev).add(jobId));
        addSuccess('Job saved successfully');
      }
    } catch {
      addError('Failed to update saved status');
    }
  };

  const handleApply = (job: Job) => {
    const targetUrl = job.referral_url || job.application_url;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      addSuccess(`Opening application for ${job.title}`);
    } else {
      addError('No application URL available');
    }
  };

  const handleShare = async (job: Job) => {
    const url = `${window.location.origin}/jobs/${job.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: job.title, text: `Check out ${job.title} at ${job.company}`, url });
      } catch {
        // user cancelled
      }
    } else {
      setShareJob(job);
      setIsShareDialogOpen(true);
    }
  };

  const toggleFilter = (type: 'types' | 'categories' | 'experience', value: string) => {
    const map = {
      types: [selectedTypes, setSelectedTypes] as const,
      categories: [selectedCategories, setSelectedCategories] as const,
      experience: [selectedExperience, setSelectedExperience] as const,
    };
    const [state, setState] = map[type];
    if (state.includes(value)) {
      setState(state.filter(v => v !== value));
    } else {
      setState([...state, value]);
    }
    setCurrentPage(1);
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

  // Filtered & Sorted Jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matches =
          job.title.toLowerCase().includes(q) ||
          job.company.toLowerCase().includes(q) ||
          job.categories.some(cat => cat.toLowerCase().includes(q));
        if (!matches) return false;
      }

      if (isRemoteOnly && !job.is_remote) return false;
      if (isUrgentOnly && !job.is_urgent) return false;
      if (isFeaturedOnly && !job.is_featured) return false;

      if (selectedTypes.length > 0 && !selectedTypes.includes(job.employment_type)) return false;
      if (selectedCategories.length > 0 && !selectedCategories.some(c => job.categories.includes(c))) return false;
      if (selectedExperience.length > 0 && job.experience_level && !selectedExperience.includes(job.experience_level)) return false;

      return true;
    });
  }, [jobs, searchQuery, isRemoteOnly, isUrgentOnly, isFeaturedOnly, selectedTypes, selectedCategories, selectedExperience]);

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
    return sortedJobs.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedJobs, currentPage]);

  const totalPages = Math.ceil(sortedJobs.length / ITEMS_PER_PAGE);
  const totalFiltersCount = selectedTypes.length + selectedCategories.length + selectedExperience.length + (isRemoteOnly ? 1 : 0) + (isUrgentOnly ? 1 : 0) + (isFeaturedOnly ? 1 : 0);

  const transformJobForCard = (job: Job) => ({
    id: job.id,
    title: job.title,
    slug: job.slug,
    company: job.company,
    companyLogo: job.company_logo ?? undefined,
    companySlug: job.company_slug,
    companyVerified: job.company_verified,
    location: job.location || 'Remote',
    salary: formatSalaryDisplay(job),
    salaryMin: job.salary_min ?? undefined,
    salaryMax: job.salary_max ?? undefined,
    salaryCurrency: job.salary_currency || 'USD',
    salaryType: getSalaryType(job.salary_type),
    postedAt: job.posted_at,
    postedTime: getTimeAgo(job.posted_at),
    type: job.employment_type as any,
    category: job.categories,
    isFeatured: job.is_featured,
    isRemote: job.is_remote,
    isUrgent: job.is_urgent,
    experienceLevel: job.experience_level as any,
    views: job.views,
    applicationCount: job.application_count,
    requiredSkills: job.required_skills,
    countries: job.countries,
    referralUrl: job.referral_url,
    applicationUrl: job.application_url,
    saved: savedJobs.has(job.id),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm font-medium text-muted-foreground animate-pulse">Loading positions...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
        {/* HERO / HEADER SECTION */}
        <section className="border-b border-border/60 bg-gradient-to-b from-primary/[0.04] to-transparent py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Jobs' }]} />
            
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
                  Discover Remote AI Jobs
                </h1>
                <p className="mt-2 text-sm font-semibold text-muted-foreground sm:text-base">
                  {sortedJobs.length} active roles in AI training, data annotation, and prompt engineering
                </p>
              </div>

              <Button
                variant="outline"
                onClick={() => {
                  setIsRefreshing(true);
                  fetchJobs();
                }}
                disabled={isRefreshing}
                className="self-start rounded-xl text-xs font-bold sm:self-auto"
              >
                <RefreshCw className={cn('mr-2 h-4 w-4', isRefreshing && 'animate-spin')} />
                Refresh Feed
              </Button>
            </div>

            {/* QUICK STATS STRIP */}
            {stats && (
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-border/60 bg-card p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                    <Briefcase className="h-4 w-4 text-primary" />
                    Total Active
                  </div>
                  <div className="mt-1 text-2xl font-black">{stats.total}</div>
                </div>

                <div className="rounded-2xl border border-border/60 bg-card p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                    <Globe className="h-4 w-4 text-emerald-500" />
                    Remote Roles
                  </div>
                  <div className="mt-1 text-2xl font-black">{stats.remote}</div>
                </div>

                <div className="rounded-2xl border border-border/60 bg-card p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                    <Star className="h-4 w-4 text-amber-500" />
                    Featured
                  </div>
                  <div className="mt-1 text-2xl font-black">{stats.featured}</div>
                </div>

                <div className="rounded-2xl border border-border/60 bg-card p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                    <DollarSign className="h-4 w-4 text-blue-500" />
                    Avg Max Pay
                  </div>
                  <div className="mt-1 text-2xl font-black">${stats.avgSalary.toLocaleString()}</div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* MAIN FEED SECTION */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row">
            
            {/* SIDEBAR FILTERS (DESKTOP) */}
            <aside className="hidden w-64 shrink-0 space-y-6 lg:block">
              <div className="rounded-2xl border border-border/60 bg-card p-5">
                <div className="flex items-center justify-between border-b border-border/50 pb-4">
                  <h3 className="flex items-center gap-2 text-sm font-black">
                    <Filter className="h-4 w-4 text-primary" />
                    Filters
                  </h3>
                  {totalFiltersCount > 0 && (
                    <button
                      onClick={clearFilters}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Clear all ({totalFiltersCount})
                    </button>
                  )}
                </div>

                {/* EMPLOYMENT TYPE */}
                <div className="mt-5 space-y-3">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                    Job Type
                  </label>
                  <div className="space-y-2">
                    {JOB_TYPES.map((type) => {
                      const checked = selectedTypes.includes(type.value);
                      return (
                        <label
                          key={type.value}
                          className="flex items-center gap-2.5 text-xs font-bold text-foreground cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleFilter('types', type.value)}
                            className="rounded border-border text-primary focus:ring-primary/20"
                          />
                          <span>{type.icon}</span>
                          <span>{type.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* CATEGORIES */}
                <div className="mt-6 space-y-3 border-t border-border/50 pt-5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                    Category
                  </label>
                  <div className="max-h-48 space-y-2 overflow-y-auto pr-1 scrollbar-thin">
                    {CATEGORIES.map((cat) => {
                      const checked = selectedCategories.includes(cat);
                      return (
                        <label
                          key={cat}
                          className="flex items-center gap-2.5 text-xs font-bold text-foreground cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleFilter('categories', cat)}
                            className="rounded border-border text-primary focus:ring-primary/20"
                          />
                          <span>{cat}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* TOGGLES */}
                <div className="mt-6 space-y-3 border-t border-border/50 pt-5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                    Preferences
                  </label>
                  <div className="space-y-2.5">
                    <label className="flex items-center justify-between text-xs font-bold text-foreground cursor-pointer">
                      <span className="flex items-center gap-2">
                        <Globe className="h-3.5 w-3.5 text-primary" /> Remote Only
                      </span>
                      <input
                        type="checkbox"
                        checked={isRemoteOnly}
                        onChange={(e) => setIsRemoteOnly(e.target.checked)}
                        className="rounded border-border text-primary focus:ring-primary/20"
                      />
                    </label>

                    <label className="flex items-center justify-between text-xs font-bold text-foreground cursor-pointer">
                      <span className="flex items-center gap-2">
                        <Zap className="h-3.5 w-3.5 text-red-500" /> Urgent Roles
                      </span>
                      <input
                        type="checkbox"
                        checked={isUrgentOnly}
                        onChange={(e) => setIsUrgentOnly(e.target.checked)}
                        className="rounded border-border text-primary focus:ring-primary/20"
                      />
                    </label>

                    <label className="flex items-center justify-between text-xs font-bold text-foreground cursor-pointer">
                      <span className="flex items-center gap-2">
                        <Star className="h-3.5 w-3.5 text-amber-500" /> Featured Only
                      </span>
                      <input
                        type="checkbox"
                        checked={isFeaturedOnly}
                        onChange={(e) => setIsFeaturedOnly(e.target.checked)}
                        className="rounded border-border text-primary focus:ring-primary/20"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </aside>

            {/* MAIN LISTINGS AREA */}
            <main className="flex-1 space-y-6">
              
              {/* SEARCH & CONTROLS BAR */}
              <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    ref={searchInputRef}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title, skills, or platform... (Ctrl + K)"
                    className="h-10 border-none bg-transparent pl-10 text-xs font-medium focus-visible:ring-0"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 border-t border-border/40 pt-2 sm:border-0 sm:pt-0">
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="h-9 w-[160px] rounded-xl text-xs font-bold">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      {SORT_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value} className="text-xs font-bold">
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex items-center rounded-xl border border-border/60 bg-muted/30 p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={cn(
                        'rounded-lg p-1.5 transition-colors',
                        viewMode === 'grid' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <Grid3x3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={cn(
                        'rounded-lg p-1.5 transition-colors',
                        viewMode === 'list' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <List className="h-4 w-4" />
                    </button>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="rounded-xl text-xs font-bold lg:hidden"
                  >
                    <SlidersHorizontal className="mr-1.5 h-4 w-4" />
                    Filters {totalFiltersCount > 0 && `(${totalFiltersCount})`}
                  </Button>
                </div>
              </div>

              {/* POPULAR TAGS */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <span className="text-xs font-black uppercase text-muted-foreground shrink-0">Popular:</span>
                {POPULAR_SEARCHES.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(tag)}
                    className="shrink-0 rounded-lg border border-border/60 bg-card px-2.5 py-1 text-xs font-extrabold text-foreground transition-all hover:border-primary/40 hover:bg-primary/5"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* JOB CARDS */}
              {paginatedJobs.length > 0 ? (
                <div
                  className={cn(
                    'grid gap-4',
                    viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                  )}
                >
                  {paginatedJobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={transformJobForCard(job)}
                      onSave={() => toggleSaveJob(job.id)}
                      onApply={() => handleApply(job)}
                      onShare={() => handleShare(job)}
                      onPreview={() => {
                        setPreviewJob(job);
                        setIsPreviewOpen(true);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No positions match your criteria"
                  description="Try adjusting your filters, clearing your search term, or browsing all available categories."
                  actionLabel="Clear All Filters"
                  onAction={clearFilters}
                />
              )}

              {/* PAGINATION */}
              {totalPages > 1 && (
                <div className="mt-8">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => {
                      setCurrentPage(page);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </div>
              )}
            </main>
          </div>
        </div>

        {/* SHARE DIALOG */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-black">Share Job Listing</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Copy the direct link below to share this AI job opportunity.
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-2 pt-2">
              <Input
                readOnly
                value={shareJob ? `${window.location.origin}/jobs/${shareJob.slug}` : ''}
                className="h-10 text-xs font-semibold"
              />
              <Button
                onClick={() => {
                  if (shareJob) {
                    navigator.clipboard.writeText(`${window.location.origin}/jobs/${shareJob.slug}`);
                    addSuccess('Link copied to clipboard');
                    setIsShareDialogOpen(false);
                  }
                }}
                className="h-10 shrink-0 font-bold"
              >
                <Copy className="mr-1.5 h-4 w-4" /> Copy
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// EXPORT WRAPPED WITH ERROR BOUNDARY
// ============================================

export default function JobsPage() {
  return (
    <ErrorBoundary>
      <JobsContent />
    </ErrorBoundary>
  );
}