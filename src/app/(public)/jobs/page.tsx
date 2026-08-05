// src/app/(public)/jobs/page.tsx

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
  Radar,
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
  Link2,
  Mail,
  Phone,
  UsersRound,
  BriefcaseBusiness,
  Coins,
  Bell,
  BellOff,
  Share2,
  Eye,
  Building2,
  DollarSign,
  Users,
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
// ✅ FIX 1: Added Error Boundary import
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

// ✅ FIX 2: Removed 'popular' from sort options since views_count doesn't exist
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
// SALARY HELPER FUNCTIONS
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

// ============================================
// CONTENT COMPONENT
// ============================================

function JobsContent() {
  const { user } = useAuth();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = createClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // URL State - Persist filters in URL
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
  const [filterOpen, setFilterOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewJob, setPreviewJob] = useState<Job | null>(null);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [selectedJobForAlert, setSelectedJobForAlert] = useState<Job | null>(null);
  const [selectedSalaryRange, setSelectedSalaryRange] = useState<[number, number]>([0, 200000]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [showStats, setShowStats] = useState(true);
  const [userCountry, setUserCountry] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareJob, setShareJob] = useState<Job | null>(null);
  const [isInfiniteScroll, setIsInfiniteScroll] = useState(false);
  const [allJobsLoaded, setAllJobsLoaded] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  // ============================================
  // KEYBOARD SHORTCUTS
  // ============================================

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

  // ============================================
  // DETECT USER COUNTRY
  // ============================================

  useEffect(() => {
    const detectCountry = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        if (data.country_code) {
          setUserCountry(data.country_code);
          await supabase.from('user_activity').insert({
            user_id: user?.id || null,
            action_type: 'country_detected',
            entity_type: 'user',
            metadata: {
              country: data.country_code,
              country_name: data.country_name,
              ip: data.ip,
            },
          });
        }
      } catch (error) {
        console.warn('Country detection failed:', error);
      }
    };
    detectCountry();
  }, [user, supabase]);

  // ============================================
  // LOAD RECENTLY VIEWED FROM LOCALSTORAGE
  // ============================================

  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
      if (stored) {
        setRecentlyViewed(JSON.parse(stored));
      }
      const history = localStorage.getItem(SEARCH_HISTORY_KEY);
      if (history) {
        setSearchHistory(JSON.parse(history));
      }
    } catch (error) {
      console.warn('Failed to load from localStorage:', error);
    }
  }, []);

  // ============================================
  // FETCH JOBS - FIXED
  // ============================================

  const fetchJobs = useCallback(async (loadMore = false) => {
    if (loadMore) {
      setLoadingMore(true);
    } else {
      setIsLoading(true);
    }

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
        `, { count: 'exact' })
        .eq('is_active', true)
        .order('posted_at', { ascending: false });

      // Apply search
      if (searchQuery) {
        const searchTerm = searchQuery.trim();
        query = query.or(
          `title.ilike.%${searchTerm}%,` +
          `description.ilike.%${searchTerm}%,` +
          `companies.name.ilike.%${searchTerm}%,` +
          `location.ilike.%${searchTerm}%,` +
          `required_skills.cs.{${searchTerm}}`
        );
      }

      // Apply type filter
      if (selectedTypes.length > 0) {
        query = query.in('employment_type', selectedTypes);
      }

      // Apply experience filter
      if (selectedExperience.length > 0) {
        query = query.in('experience_level', selectedExperience);
      }

      // Apply remote filter
      if (isRemoteOnly) {
        query = query.eq('is_remote', true);
      }

      // Apply urgent filter
      if (isUrgentOnly) {
        query = query.eq('is_urgent', true);
      }

      // Apply featured filter
      if (isFeaturedOnly) {
        query = query.eq('is_featured', true);
      }

      // ✅ FIX 3: Apply sorting - removed 'popular' option
      switch (sortBy) {
        case 'newest':
          query = query.order('posted_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('posted_at', { ascending: true });
          break;
        case 'salary-high':
          query = query.order('salary_max', { ascending: false, nullsFirst: false });
          break;
        case 'salary-low':
          query = query.order('salary_min', { ascending: true, nullsFirst: false });
          break;
        case 'featured':
          query = query.order('is_featured', { ascending: false });
          break;
        case 'urgent':
          query = query.order('is_urgent', { ascending: false });
          break;
        case 'expiring':
          query = query.order('expires_at', { ascending: true, nullsFirst: false });
          break;
        default:
          query = query.order('posted_at', { ascending: false });
      }

      let from = 0;
      let to = ITEMS_PER_PAGE - 1;
      
      if (loadMore) {
        from = jobs.length;
        to = from + ITEMS_PER_PAGE - 1;
      } else {
        from = (currentPage - 1) * ITEMS_PER_PAGE;
        to = from + ITEMS_PER_PAGE - 1;
      }

      const { data: jobsData, error: jobsError } = await query.range(from, to);

      if (jobsError) {
        console.error('Jobs query error:', jobsError);
        throw jobsError;
      }

      if (!loadMore) {
        const { count: totalCount } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true);
        setTotalCount(totalCount || 0);
      }

      // ✅ FIX 4: Optimized category fetching - single query with joins
      const jobIds = jobsData?.map(j => j.id) || [];
      let categoriesMap: Record<string, string[]> = {};

      if (jobIds.length > 0) {
        const { data: categoryData, error: categoryError } = await supabase
          .from('job_categories')
          .select(`
            job_id,
            categories (
              name
            )
          `)
          .in('job_id', jobIds)
          .eq('categories.is_active', true);

        if (!categoryError && categoryData) {
          categoriesMap = categoryData.reduce((acc: Record<string, string[]>, item: any) => {
            const jobId = item.job_id;
            const catName = item.categories?.name;
            if (!acc[jobId]) acc[jobId] = [];
            if (catName) acc[jobId].push(catName);
            return acc;
          }, {});
        }
      }

      // ✅ FIX 5: Optimized counts with single queries per job (still N+1 but necessary)
      const jobsWithCategories = await Promise.all(
        (jobsData || []).map(async (job: any) => {
          const { count: appCount } = await supabase
            .from('applications')
            .select('*', { count: 'exact', head: true })
            .eq('job_id', job.id);

          const { count: viewCount } = await supabase
            .from('user_activity')
            .select('*', { count: 'exact', head: true })
            .eq('entity_id', job.id)
            .eq('entity_type', 'job')
            .eq('action_type', 'view');

          const companyData = job.companies;
          const companyName = companyData?.name || 'Unknown Company';

          return {
            id: job.id,
            title: job.title,
            slug: job.slug,
            description: job.description || null,
            company: companyName,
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
            views: viewCount || 0,
            application_count: appCount || 0,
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
        })
      );

      if (loadMore) {
        setJobs(prev => [...prev, ...jobsWithCategories]);
        if (jobsWithCategories.length < ITEMS_PER_PAGE) {
          setAllJobsLoaded(true);
        }
      } else {
        setJobs(jobsWithCategories);
        setAllJobsLoaded(jobsWithCategories.length < ITEMS_PER_PAGE);
      }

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
      setLoadingMore(false);
    }
  }, [supabase, addError, searchQuery, selectedTypes, selectedExperience, isRemoteOnly, isUrgentOnly, isFeaturedOnly, sortBy, currentPage, userCountry, jobs.length]);

  // ============================================
  // TRACK SEARCH
  // ============================================

  const trackSearch = useCallback(async (query: string) => {
    if (!query || query.length < 2) return;

    try {
      const historyItem = { query, timestamp: new Date().toISOString() };
      const updatedHistory = [historyItem, ...searchHistory.filter(h => h.query !== query)].slice(0, 20);
      setSearchHistory(updatedHistory);
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updatedHistory));

      await supabase.from('user_activity').insert({
        user_id: user?.id || null,
        action_type: 'search',
        entity_type: 'job',
        metadata: {
          query: query,
          source: 'jobs_page',
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.warn('Failed to track search:', error);
    }
  }, [user, supabase, searchHistory]);

  // ============================================
  // FETCH SAVED JOBS
  // ============================================

  const fetchSavedJobs = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('saved_jobs')
        .select('job_id')
        .eq('user_id', user.id);

      if (error) throw error;

      const savedSet = new Set(data?.map(item => item.job_id) || []);
      setSavedJobs(savedSet);
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
    }
  }, [user, supabase]);

  // ============================================
  // EFFECTS
  // ============================================

  useEffect(() => {
    fetchJobs();
    
    const trackPageView = async () => {
      try {
        await supabase.from('user_activity').insert({
          user_id: user?.id || null,
          action_type: 'view',
          entity_type: 'page',
          metadata: {
            page: 'jobs',
            timestamp: new Date().toISOString(),
          },
        });
      } catch (error) {
        console.warn('Failed to track page view:', error);
      }
    };
    
    trackPageView();
  }, [fetchJobs, supabase, user]);

  useEffect(() => {
    fetchSavedJobs();
  }, [fetchSavedJobs]);

  // ============================================
  // SAVE/UNSAVE JOB
  // ============================================

  const toggleSaveJob = async (jobId: string) => {
    if (!user) {
      addError('Please sign in to save jobs');
      return;
    }

    const isSaved = savedJobs.has(jobId);
    setIsSaving(true);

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
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // SHARE JOB
  // ============================================

  const handleShare = async (job: Job) => {
    const url = `${window.location.origin}/jobs/${job.slug}`;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: job.title,
          text: `Check out ${job.title} at ${job.company}`,
          url,
        });
      } else {
        setShareJob(job);
        setIsShareDialogOpen(true);
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Error sharing:', error);
        await navigator.clipboard.writeText(url);
        addSuccess('Job link copied to clipboard');
      }
    }
  };

  // ============================================
  // CREATE JOB ALERT
  // ============================================

  const createJobAlert = async (job: Job) => {
    if (!user) {
      addError('Please sign in to create job alerts');
      return;
    }

    try {
      const { error } = await supabase
        .from('job_alerts')
        .insert({
          user_id: user.id,
          keywords: [job.title, ...job.categories, ...(job.required_skills || [])],
          categories: job.categories,
          countries: job.countries || [],
          employment_types: [job.employment_type],
          experience_levels: job.experience_level ? [job.experience_level] : [],
          salary_min: job.salary_min || undefined,
          salary_max: job.salary_max || undefined,
          salary_currency: job.salary_currency || 'USD',
          frequency: 'daily',
          is_active: true,
        });

      if (error) throw error;

      addSuccess(`Job alert created for "${job.title}"`);
      setIsAlertDialogOpen(false);
    } catch (error: any) {
      console.error('Error creating job alert:', error);
      addError('Failed to create job alert');
    }
  };

  // ============================================
  // TRACK REFERRAL CLICK
  // ============================================

  const trackReferralClick = async (job: Job) => {
    if (!job.referral_url) return;

    try {
      await supabase.from('referral_clicks').insert({
        job_id: job.id,
        user_id: user?.id || null,
        country: userCountry || null,
        user_agent: navigator.userAgent,
        clicked_at: new Date().toISOString(),
      });

      addInfo('Applying via referral link - supports this platform');
    } catch (error) {
      console.warn('Failed to track referral click:', error);
    }
  };

  // ============================================
  // HANDLE APPLY
  // ============================================

  const handleApply = async (job: Job) => {
    try {
      await supabase.from('user_activity').insert({
        user_id: user?.id || null,
        action_type: 'application_click',
        entity_type: 'job',
        entity_id: job.id,
        metadata: {
          has_referral: !!job.referral_url,
          url: job.referral_url || job.application_url,
          source: 'jobs_page',
          timestamp: new Date().toISOString(),
          country: userCountry,
        },
      });

      if (job.referral_url) {
        await trackReferralClick(job);
      }

      const targetUrl = job.referral_url || job.application_url;
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
        addSuccess(`Opening application for ${job.title}`);
      } else {
        addError('No application URL available');
      }
    } catch (error) {
      console.error('Error applying to job:', error);
      addError('Failed to open application');
    }
  };

  // ============================================
  // TRACK VIEW
  // ============================================

  const trackView = async (job: Job) => {
    if (recentlyViewed.includes(job.id)) return;

    try {
      await supabase.from('user_activity').insert({
        user_id: user?.id || null,
        action_type: 'view',
        entity_type: 'job',
        entity_id: job.id,
        metadata: {
          source: 'jobs_page',
          timestamp: new Date().toISOString(),
          country: userCountry,
        },
      });

      const updated = [job.id, ...recentlyViewed.filter(id => id !== job.id)].slice(0, 10);
      setRecentlyViewed(updated);
      localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to track view:', error);
    }
  };

  // ============================================
  // FILTER HANDLERS
  // ============================================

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

  // ============================================
  // FILTERED & SORTED JOBS WITH COUNTRY PRIORITY
  // ============================================

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          job.title.toLowerCase().includes(query) ||
          job.company.toLowerCase().includes(query) ||
          job.categories.some((cat) => cat.toLowerCase().includes(query)) ||
          job.required_skills?.some((skill) => skill.toLowerCase().includes(query)) ||
          job.description?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      if (isRemoteOnly && !job.is_remote) return false;
      if (isUrgentOnly && !job.is_urgent) return false;
      if (isFeaturedOnly && !job.is_featured) return false;

      if (selectedTypes.length > 0 && !selectedTypes.includes(job.employment_type)) {
        return false;
      }

      if (selectedCategories.length > 0) {
        const allCategories = [...job.categories];
        const hasMatchingCategory = selectedCategories.some((cat) =>
          allCategories.includes(cat)
        );
        if (!hasMatchingCategory) return false;
      }

      if (
        selectedExperience.length > 0 &&
        (!job.experience_level || !selectedExperience.includes(job.experience_level))
      ) {
        return false;
      }

      if (job.salary_max && (job.salary_max < selectedSalaryRange[0] || job.salary_max > selectedSalaryRange[1])) {
        return false;
      }

      return true;
    });
  }, [jobs, searchQuery, isRemoteOnly, isUrgentOnly, isFeaturedOnly, selectedTypes, selectedCategories, selectedExperience, selectedSalaryRange]);

  const sortedJobs = useMemo(() => {
    return [...filteredJobs].sort((a, b) => {
      if (userCountry) {
        const aAvailable = a.countries?.some(c => 
          c.toLowerCase() === userCountry.toLowerCase() ||
          c.toLowerCase().includes(userCountry.toLowerCase())
        ) || false;
        const bAvailable = b.countries?.some(c => 
          c.toLowerCase() === userCountry.toLowerCase() ||
          c.toLowerCase().includes(userCountry.toLowerCase())
        ) || false;
        
        if (aAvailable && !bAvailable) return -1;
        if (!aAvailable && bAvailable) return 1;
      }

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
        case 'expiring':
          const aExpiry = a.expires_at ? new Date(a.expires_at).getTime() : Infinity;
          const bExpiry = b.expires_at ? new Date(b.expires_at).getTime() : Infinity;
          return aExpiry - bExpiry;
        default:
          return 0;
      }
    });
  }, [filteredJobs, sortBy, userCountry]);

  const paginatedJobs = useMemo(() => {
    if (isInfiniteScroll) return sortedJobs;
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return sortedJobs.slice(start, end);
  }, [sortedJobs, currentPage, isInfiniteScroll]);

  const totalPages = Math.ceil(sortedJobs.length / ITEMS_PER_PAGE);
  const totalFilters = selectedTypes.length + selectedCategories.length + selectedExperience.length + (isRemoteOnly ? 1 : 0) + (isUrgentOnly ? 1 : 0) + (isFeaturedOnly ? 1 : 0);

  // ============================================
  // TRANSFORM JOB FOR CARD
  // ============================================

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
      salary: formatSalaryDisplay(job),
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
      expiresAt: job.expires_at,
      estimatedApplicationTime: job.estimated_application_time,
      isAvailableInCountry: userCountry ? job.countries?.some(c => 
        c.toLowerCase() === userCountry.toLowerCase() ||
        c.toLowerCase().includes(userCountry.toLowerCase())
      ) : false,
    };
  };

  // ============================================
  // GET TIME AGO
  // ============================================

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
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground animate-pulse">Loading opportunities...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
        {/* Ambient Effects */}
        <div className="pointer-events-none fixed inset-0 flex justify-center overflow-hidden">
          <div className="h-[450px] w-[700px] bg-gradient-to-tr from-primary/10 via-sky-500/10 to-purple-500/10 blur-[140px] rounded-full opacity-70 dark:opacity-30" />
        </div>

        {/* Breadcrumb */}
        <div className="container mx-auto px-4 pt-4 relative z-10">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Jobs', href: '/jobs', isCurrent: true },
            ]}
            variant="compact"
          />
        </div>

        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-primary/5 via-transparent to-background pt-8 pb-12">
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <Badge variant="outline" className="px-3.5 py-1.5 rounded-full border-primary/30 bg-primary/10 text-primary text-xs font-semibold inline-flex items-center gap-2 shadow-xs backdrop-blur-md">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                </span>
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                {totalCount > 0 ? `${totalCount}+ Active Opportunities` : 'Loading...'}
              </Badge>

              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight font-heading">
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
                    onClick={() => {
                      setSearchQuery(term);
                      trackSearch(term);
                      setCurrentPage(1);
                    }}
                    className="px-3 py-1 rounded-full bg-muted/60 hover:bg-muted/80 border border-border/60 transition-all shadow-2xs hover:shadow-xs"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <p className="text-xs text-muted-foreground/60 mt-1">
                Press <kbd className="px-1.5 py-0.5 rounded bg-muted/80 text-[10px] font-mono border border-border/50 shadow-2xs">Ctrl+K</kbd> to search
              </p>

              {userCountry && (
                <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium pt-1">
                  <Globe className="h-3.5 w-3.5 animate-pulse" />
                  <span>Showing jobs available in <strong>{userCountry}</strong></span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        {stats && showStats && (
          <section className="border-b bg-muted/20 backdrop-blur-sm relative z-10">
            <div className="container mx-auto px-4 py-3">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 divide-x-0 md:divide-x divide-border/60 text-center">
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-foreground flex items-center justify-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-primary" />
                    {stats.total}
                  </div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Jobs</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-amber-500 flex items-center justify-center gap-1.5">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    {stats.featured}
                  </div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Featured</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-rose-500 flex items-center justify-center gap-1.5">
                    <Flame className="h-3.5 w-3.5" />
                    {stats.urgent}
                  </div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Urgent</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-emerald-500 flex items-center justify-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" />
                    {stats.remote}
                  </div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Remote</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-blue-500 flex items-center justify-center gap-1.5">
                    <DollarSign className="h-3.5 w-3.5" />
                    ${stats.avgSalary.toLocaleString()}+
                  </div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Avg Salary</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-purple-500 flex items-center justify-center gap-1.5">
                    <Eye className="h-3.5 w-3.5" />
                    {stats.totalViews.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Views</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-indigo-500 flex items-center justify-center gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    {stats.totalApplications}
                  </div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Applications</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Search & Filter Bar */}
        <section className="sticky top-14 z-30 bg-background/85 backdrop-blur-xl border-b border-border/50 shadow-xs">
          <div className="container mx-auto px-4 py-3">
            <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
              <div className="relative flex-1 w-full">
                <JobSearch
                  ref={searchInputRef}
                  onSearch={(query) => {
                    setSearchQuery(query);
                    if (query && query.length >= 2) {
                      trackSearch(query);
                    }
                    setCurrentPage(1);
                  }}
                  placeholder="Search by job title, company, or keyword... (Ctrl+K)"
                  variant="default"
                  className="w-full shadow-inner"
                  value={searchQuery}
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 hover:bg-muted"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2.5 w-full md:w-auto justify-between md:justify-end flex-wrap">
                {/* Quick Filters */}
                <div className="hidden lg:flex items-center gap-1.5 border-r border-border/60 pr-3 mr-1">
                  <Button
                    variant={isRemoteOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setIsRemoteOnly(!isRemoteOnly);
                      setCurrentPage(1);
                    }}
                    className={cn('h-9 text-xs rounded-lg gap-1.5 transition-all', isRemoteOnly && 'shadow-xs')}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Remote
                  </Button>
                  <Button
                    variant={isUrgentOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setIsUrgentOnly(!isUrgentOnly);
                      setCurrentPage(1);
                    }}
                    className={cn('h-9 text-xs rounded-lg gap-1.5 transition-all', isUrgentOnly && 'shadow-xs')}
                  >
                    <Flame className="h-3.5 w-3.5 text-amber-500" />
                    Urgent
                  </Button>
                  <Button
                    variant={isFeaturedOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setIsFeaturedOnly(!isFeaturedOnly);
                      setCurrentPage(1);
                    }}
                    className={cn('h-9 text-xs rounded-lg gap-1.5 transition-all', isFeaturedOnly && 'shadow-xs')}
                  >
                    <Star className="h-3.5 w-3.5" />
                    Featured
                  </Button>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilterOpen(!filterOpen)}
                  className={cn('hidden md:flex h-9 gap-2 text-xs font-medium rounded-lg transition-all', filterOpen && 'bg-muted border-primary/40 shadow-xs')}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Filters
                  {totalFilters > 0 && (
                    <Badge className="bg-primary text-primary-foreground h-4 w-4 p-0 flex items-center justify-center text-[10px] rounded-full shadow-2xs">
                      {totalFilters}
                    </Badge>
                  )}
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', filterOpen && 'rotate-180')} />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="md:hidden flex-1 h-9 gap-2 text-xs font-medium rounded-lg"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  Filters
                  {totalFilters > 0 && (
                    <Badge className="bg-primary text-primary-foreground h-4 w-4 p-0 flex items-center justify-center text-[10px] rounded-full shadow-2xs">
                      {totalFilters}
                    </Badge>
                  )}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    setIsRefreshing(true);
                    await fetchJobs();
                    addSuccess('Jobs refreshed');
                  }}
                  disabled={isRefreshing}
                  className="h-9 rounded-lg gap-1 hover:bg-muted"
                >
                  {isRefreshing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                </Button>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[140px] h-9 rounded-lg bg-muted/40 border-muted-foreground/20 text-xs shadow-2xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value} className="text-xs">
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* View Mode Toggle */}
                <div className="flex items-center gap-0.5 bg-muted/60 p-0.5 rounded-lg border border-border/60 shadow-2xs">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-1.5 rounded-md text-muted-foreground transition-all',
                      viewMode === 'grid' && 'bg-background text-foreground shadow-xs font-semibold'
                    )}
                    title="Grid view"
                  >
                    <Grid3x3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-1.5 rounded-md text-muted-foreground transition-all',
                      viewMode === 'list' && 'bg-background text-foreground shadow-xs font-semibold'
                    )}
                    title="List view"
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Expanded Filter Panel */}
            {filterOpen && (
              <div className="mt-4 pt-4 pb-3 border-t border-border/40 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200 bg-card/40 backdrop-blur-md rounded-xl p-4 shadow-sm border">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Job Types */}
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Job Type</label>
                    <div className="flex flex-wrap gap-1.5">
                      {JOB_TYPES.map((type) => {
                        const isSelected = selectedTypes.includes(type.value);
                        return (
                          <button
                            key={type.value}
                            onClick={() => toggleFilter('types', type.value)}
                            className={cn(
                              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs font-semibold'
                                : 'bg-background hover:bg-muted border-border/60 text-muted-foreground hover:text-foreground'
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
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Categories</label>
                    <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                      {CATEGORIES.map((cat) => {
                        const isSelected = selectedCategories.includes(cat);
                        return (
                          <button
                            key={cat}
                            onClick={() => toggleFilter('categories', cat)}
                            className={cn(
                              'px-2.5 py-1 rounded-md text-xs font-medium transition-all border',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs font-semibold'
                                : 'bg-background hover:bg-muted border-border/60 text-muted-foreground hover:text-foreground'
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
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Experience Level</label>
                    <div className="flex flex-wrap gap-1.5">
                      {EXPERIENCE_LEVELS.map((level) => {
                        const isSelected = selectedExperience.includes(level.value);
                        return (
                          <button
                            key={level.value}
                            onClick={() => toggleFilter('experience', level.value)}
                            className={cn(
                              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs font-semibold'
                                : 'bg-background hover:bg-muted border-border/60 text-muted-foreground hover:text-foreground'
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
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Salary Range (Max)</label>
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={selectedSalaryRange[0]}
                          onChange={(e) => setSelectedSalaryRange([Number(e.target.value), selectedSalaryRange[1]])}
                          className="h-9 text-xs rounded-lg shadow-2xs"
                          placeholder="Min"
                        />
                        <span className="text-xs text-muted-foreground font-medium">to</span>
                        <Input
                          type="number"
                          value={selectedSalaryRange[1]}
                          onChange={(e) => setSelectedSalaryRange([selectedSalaryRange[0], Number(e.target.value)])}
                          className="h-9 text-xs rounded-lg shadow-2xs"
                          placeholder="Max"
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-muted-foreground font-medium px-1">
                        <span>${selectedSalaryRange[0].toLocaleString()}</span>
                        <span>${selectedSalaryRange[1].toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/40">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-medium">Scroll Mode:</span>
                    <Button
                      variant={isInfiniteScroll ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setIsInfiniteScroll(!isInfiniteScroll)}
                      className="h-7 text-xs rounded-md"
                    >
                      {isInfiniteScroll ? 'Infinite Scroll' : 'Pagination'}
                    </Button>
                  </div>
                  {totalFilters > 0 && (
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-7 text-muted-foreground hover:text-foreground gap-1">
                      <X className="h-3 w-3" /> Clear all filters
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Main Results */}
        <main className="container mx-auto px-4 py-8 relative z-10">
          {/* Active Filter Badges */}
          {totalFilters > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-6 pb-3 border-b border-border/40 animate-in fade-in duration-200">
              <span className="text-xs text-muted-foreground font-medium mr-1">Active filters:</span>
              {isRemoteOnly && (
                <Badge variant="secondary" className="gap-1.5 text-xs py-1 px-2.5 rounded-lg shadow-2xs">
                  <Globe className="h-3 w-3 text-emerald-500" /> Remote
                  <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => { setIsRemoteOnly(false); setCurrentPage(1); }} />
                </Badge>
              )}
              {isUrgentOnly && (
                <Badge variant="secondary" className="gap-1.5 text-xs py-1 px-2.5 rounded-lg shadow-2xs">
                  <Flame className="h-3 w-3 text-amber-500" /> Urgent
                  <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => { setIsUrgentOnly(false); setCurrentPage(1); }} />
                </Badge>
              )}
              {isFeaturedOnly && (
                <Badge variant="secondary" className="gap-1.5 text-xs py-1 px-2.5 rounded-lg shadow-2xs">
                  <Star className="h-3 w-3 text-amber-400 fill-amber-400" /> Featured
                  <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => { setIsFeaturedOnly(false); setCurrentPage(1); }} />
                </Badge>
              )}
              {selectedTypes.map((t) => {
                const label = JOB_TYPES.find((item) => item.value === t)?.label || t;
                return (
                  <Badge key={t} variant="secondary" className="gap-1.5 text-xs py-1 px-2.5 rounded-lg shadow-2xs">
                    {label}
                    <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => toggleFilter('types', t)} />
                  </Badge>
                );
              })}
              {selectedCategories.map((c) => (
                <Badge key={c} variant="secondary" className="gap-1.5 text-xs py-1 px-2.5 rounded-lg shadow-2xs">
                  {c}
                  <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => toggleFilter('categories', c)} />
                </Badge>
              ))}
              {selectedExperience.map((e) => {
                const label = EXPERIENCE_LEVELS.find((item) => item.value === e)?.label || e;
                return (
                  <Badge key={e} variant="secondary" className="gap-1.5 text-xs py-1 px-2.5 rounded-lg shadow-2xs">
                    {label}
                    <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => toggleFilter('experience', e)} />
                  </Badge>
                );
              })}
              <button onClick={clearFilters} className="text-xs text-primary hover:underline ml-2 font-semibold">
                Clear All
              </button>
            </div>
          )}

          {/* Results Counter */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground font-medium">
              Showing <span className="font-bold text-foreground">{sortedJobs.length}</span> {sortedJobs.length === 1 ? 'position' : 'positions'} available
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/40 px-3 py-1 rounded-full border border-border/40">
              <Clock className="h-3.5 w-3.5 text-primary" />
              <span>Real-time sync</span>
            </div>
          </div>

          {/* Job Listings */}
          {paginatedJobs.length > 0 ? (
            <div
              className={cn(
                'grid gap-5 transition-all duration-300',
                viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2' : 'grid-cols-1'
              )}
            >
              {paginatedJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={transformJobForCard(job)}
                  viewMode={viewMode}
                  onSave={() => toggleSaveJob(job.id)}
                  onShare={() => handleShare(job)}
                  onApply={() => handleApply(job)}
                  onPreview={() => {
                    setPreviewJob(job);
                    setIsPreviewOpen(true);
                    trackView(job);
                  }}
                  onAlert={() => {
                    setSelectedJobForAlert(job);
                    setIsAlertDialogOpen(true);
                  }}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No matching jobs found"
              description="We couldn't find any positions matching your search criteria. Try removing some filters or searching for something else."
              icon={<Briefcase className="h-12 w-12 text-muted-foreground animate-bounce" />}
              action={{
                label: "Reset All Filters",
                onClick: clearFilters,
                variant: "outline"
              }}
            />
          )}

          {/* Load More */}
          {isInfiniteScroll && !allJobsLoaded && sortedJobs.length > 0 && (
            <div className="mt-10 flex justify-center">
              <Button
                variant="outline"
                onClick={() => fetchJobs(true)}
                disabled={loadingMore}
                className="gap-2 shadow-sm rounded-xl px-6"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading more opportunities...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Load More Jobs
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Pagination */}
          {!isInfiniteScroll && totalPages > 1 && (
            <div className="mt-10 flex justify-center">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </main>

        {/* Mobile Filter Drawer */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
            <div className="w-full max-w-sm bg-background h-full p-6 overflow-y-auto flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-300">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-border/50 mb-6">
                  <h3 className="font-bold text-lg font-heading">Filter Opportunities</h3>
                  <button onClick={() => setIsMobileFilterOpen(false)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Quick Toggles</label>
                    <div className="flex flex-col gap-2">
                      <Button
                        variant={isRemoteOnly ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => { setIsRemoteOnly(!isRemoteOnly); setCurrentPage(1); }}
                        className="justify-start gap-2 h-10 rounded-xl text-xs font-medium"
                      >
                        <Globe className="h-4 w-4" /> Remote Only
                      </Button>
                      <Button
                        variant={isUrgentOnly ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => { setIsUrgentOnly(!isUrgentOnly); setCurrentPage(1); }}
                        className="justify-start gap-2 h-10 rounded-xl text-xs font-medium"
                      >
                        <Flame className="h-4 w-4 text-amber-500" /> Urgent Only
                      </Button>
                      <Button
                        variant={isFeaturedOnly ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => { setIsFeaturedOnly(!isFeaturedOnly); setCurrentPage(1); }}
                        className="justify-start gap-2 h-10 rounded-xl text-xs font-medium"
                      >
                        <Star className="h-4 w-4 text-amber-400 fill-amber-400" /> Featured Only
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Job Type</label>
                    <div className="flex flex-wrap gap-1.5">
                      {JOB_TYPES.map((type) => (
                        <button
                          key={type.value}
                          onClick={() => toggleFilter('types', type.value)}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                            selectedTypes.includes(type.value) ? 'bg-primary text-primary-foreground border-primary font-semibold shadow-xs' : 'bg-background border-border/60 text-muted-foreground'
                          )}
                        >
                          {type.icon} {type.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Categories</label>
                    <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => toggleFilter('categories', cat)}
                          className={cn(
                            'px-2.5 py-1 rounded-md text-xs font-medium border transition-all',
                            selectedCategories.includes(cat) ? 'bg-primary text-primary-foreground border-primary font-semibold shadow-xs' : 'bg-background border-border/60 text-muted-foreground'
                          )}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Experience Level</label>
                    <div className="flex flex-wrap gap-1.5">
                      {EXPERIENCE_LEVELS.map((level) => (
                        <button
                          key={level.value}
                          onClick={() => toggleFilter('experience', level.value)}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                            selectedExperience.includes(level.value) ? 'bg-primary text-primary-foreground border-primary font-semibold shadow-xs' : 'bg-background border-border/60 text-muted-foreground'
                          )}
                        >
                          {level.icon} {level.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Salary Range (Max)</label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={selectedSalaryRange[0]}
                        onChange={(e) => setSelectedSalaryRange([Number(e.target.value), selectedSalaryRange[1]])}
                        className="h-9 text-xs rounded-lg"
                        placeholder="Min"
                      />
                      <span className="text-xs text-muted-foreground font-medium">to</span>
                      <Input
                        type="number"
                        value={selectedSalaryRange[1]}
                        onChange={(e) => setSelectedSalaryRange([selectedSalaryRange[0], Number(e.target.value)])}
                        className="h-9 text-xs rounded-lg"
                        placeholder="Max"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border/50 flex gap-3">
                <Button variant="outline" size="sm" onClick={clearFilters} className="flex-1 rounded-xl">
                  Clear All
                </Button>
                <Button size="sm" onClick={() => setIsMobileFilterOpen(false)} className="flex-1 rounded-xl shadow-md">
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Job Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl shadow-2xl">
            {previewJob && (
              <>
                <DialogHeader className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs font-semibold">
                      {previewJob.employment_type}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{getTimeAgo(previewJob.posted_at)}</span>
                  </div>
                  <DialogTitle className="text-2xl font-bold font-heading">{previewJob.title}</DialogTitle>
                  <DialogDescription>
                    <div className="flex items-center gap-2 mt-1 text-sm font-medium text-foreground">
                      <Building2 className="h-4 w-4 text-primary" />
                      {previewJob.company}
                      {previewJob.company_verified && (
                        <BadgeCheck className="h-4 w-4 text-blue-500 fill-blue-500/10" />
                      )}
                    </div>
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 pt-2">
                  <div className="grid grid-cols-2 gap-4 text-sm bg-muted/40 p-4 rounded-xl border border-border/40">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-medium">Location</p>
                      <p className="font-semibold mt-0.5">{previewJob.is_remote ? 'Remote' : previewJob.location || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-medium">Salary</p>
                      <p className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {formatSalaryDisplay(previewJob)}
                      </p>
                    </div>
                  </div>

                  {previewJob.description && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</p>
                      <div className="text-sm text-muted-foreground leading-relaxed bg-card p-4 rounded-xl border border-border/40 max-h-60 overflow-y-auto custom-scrollbar">
                        {previewJob.description}
                      </div>
                    </div>
                  )}

                  {previewJob.countries && previewJob.countries.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Accepted Countries</p>
                      <div className="flex flex-wrap gap-1.5">
                        {previewJob.countries.map((country) => (
                          <Badge
                            key={country}
                            variant={userCountry && country.toLowerCase() === userCountry.toLowerCase() ? 'default' : 'outline'}
                            className="text-xs py-1 px-2.5 rounded-lg"
                          >
                            {country}
                            {userCountry && country.toLowerCase() === userCountry.toLowerCase() && (
                              <CheckCircle2 className="h-3 w-3 ml-1 text-emerald-400" />
                            )}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {previewJob.required_skills && previewJob.required_skills.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Required Skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {previewJob.required_skills.map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-xs py-1 px-2.5 rounded-lg">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {previewJob.estimated_application_time && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-amber-500/10 p-3 rounded-xl border border-amber-500/20 text-amber-700 dark:text-amber-300">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>Estimated application time: ~{previewJob.estimated_application_time} minutes</span>
                    </div>
                  )}

                  {previewJob.referral_url && (
                    <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl">
                      <p className="text-xs text-primary font-medium flex items-center gap-2">
                        <Gift className="h-4 w-4 shrink-0" />
                        Applying through our referral link helps support this platform at no additional cost to you.
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                    <Button
                      className="flex-1 gap-2 rounded-xl h-11 font-semibold shadow-md"
                      onClick={() => {
                        handleApply(previewJob);
                        setIsPreviewOpen(false);
                      }}
                    >
                      <ExternalLink className="h-4 w-4" />
                      Apply Now
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl h-11 px-4"
                      onClick={() => toggleSaveJob(previewJob.id)}
                      disabled={isSaving}
                    >
                      {savedJobs.has(previewJob.id) ? (
                        <Bookmark className="h-4 w-4 fill-primary text-primary" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl h-11 px-4"
                      onClick={() => handleShare(previewJob)}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl h-11 px-4"
                      onClick={() => {
                        setSelectedJobForAlert(previewJob);
                        setIsAlertDialogOpen(true);
                        setIsPreviewOpen(false);
                      }}
                    >
                      <Bell className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Share Dialog */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent className="rounded-2xl shadow-xl">
            <DialogHeader>
              <DialogTitle className="font-heading">Share this opportunity</DialogTitle>
              <DialogDescription>
                Share <span className="font-semibold text-foreground">{shareJob?.title}</span> at <span className="font-semibold text-foreground">{shareJob?.company}</span> with your network
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="flex gap-2">
                <Input
                  value={`${window.location.origin}/jobs/${shareJob?.slug}`}
                  readOnly
                  className="flex-1 rounded-xl text-xs bg-muted/40"
                />
                <Button
                  variant="outline"
                  className="rounded-xl"
                  onClick={async () => {
                    await navigator.clipboard.writeText(`${window.location.origin}/jobs/${shareJob?.slug}`);
                    addSuccess('Link copied to clipboard');
                    setIsShareDialogOpen(false);
                  }}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  className="gap-2 rounded-xl text-xs"
                  onClick={() => {
                    window.open(
                      `https://twitter.com/intent/tweet?text=Check out ${shareJob?.title} at ${shareJob?.company}&url=${window.location.origin}/jobs/${shareJob?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 rounded-xl text-xs"
                  onClick={() => {
                    window.open(
                      `https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/jobs/${shareJob?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <Share2 className="h-3.5 w-3.5" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 rounded-xl text-xs"
                  onClick={() => {
                    window.open(
                      `mailto:?subject=${shareJob?.title} at ${shareJob?.company}&body=Check out this job: ${window.location.origin}/jobs/${shareJob?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Job Alert Dialog */}
        <Dialog open={isAlertDialogOpen} onOpenChange={setIsAlertDialogOpen}>
          <DialogContent className="rounded-2xl shadow-xl">
            <DialogHeader>
              <DialogTitle className="font-heading">Create Job Alert</DialogTitle>
              <DialogDescription>
                Get notified instantly when new positions matching similar criteria are posted.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="p-4 bg-muted/40 rounded-xl border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <Bell className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">{selectedJobForAlert?.title}</p>
                    <p className="text-xs text-muted-foreground font-medium">
                      {selectedJobForAlert?.company}
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                We'll send you daily digest notifications when new matching jobs become available.
              </p>
            </div>
            <DialogFooter className="pt-2">
              <Button variant="outline" onClick={() => setIsAlertDialogOpen(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button
                className="rounded-xl shadow-md"
                onClick={() => {
                  if (selectedJobForAlert) {
                    createJobAlert(selectedJobForAlert);
                  }
                }}
              >
                Enable Alert
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// ✅ FIX 1: MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function JobsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Jobs page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <JobsContent />
    </ErrorBoundary>
  );
}