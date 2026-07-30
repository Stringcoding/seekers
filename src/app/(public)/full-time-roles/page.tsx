'use client';

'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Briefcase,
  Search,
  Grid3x3,
  List,
  ChevronDown,
  Clock,
  X,
  SlidersHorizontal,
  DollarSign,
  Users,
  Building2,
  Award,
  Sparkles,
  RotateCcw,
  Check,
  Loader2,
  Star,
  Flame,
  Globe,
  TrendingUp,
  Eye,
  Bookmark,
  Share2,
  Filter,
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
  RefreshCw,
  AlertCircle,
  HelpCircle,
  Info,
  Tag,
  BadgeCheck,
  Crown,
  Target,
  Rocket,
  Wand2,
  ZapIcon,
  Settings,
  Bookmark as BookmarkIcon,
  Mail,
  Phone,
  Bell,
  Gift,
  Hash,
  MapPin,
  CheckCircle2,
} from 'lucide-react';

// ✅ REACT-ICONS FOR SOCIAL MEDIA
import { FaTwitter, FaLinkedin, FaFacebook } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { JobCard } from '@/components/jobs/job-card';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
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
import { useDebounce } from '@/lib/hooks/use-debounce';

// =============================================
// TYPES - FULLY MATCHING YOUR SCHEMA
// =============================================

export interface Job {
  id: string;
  title: string;
  slug: string;
  company: string;
  companyLogo: string;
  companyId?: string;
  companySlug?: string;
  companyVerified?: boolean;
  location: string;
  salary: string;
  salaryMin: number;
  salaryMax: number;
  salaryCurrency: string;
  salaryType: 'yearly' | 'hourly' | 'monthly' | 'per-project' | 'per-task';
  postedAt: string;
  postedTime: string;
  type: 'full-time' | 'contract' | 'part-time' | 'freelance' | 'one-time-gig';
  category: string[];
  categoryArray: string[]; // From jobs.category column
  isFeatured: boolean;
  isRemote: boolean;
  isUrgent: boolean;
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined;
  views: number;
  applicationCount: number;
  description: string;
  requirements?: string[];
  countries?: string[];
  requiredSkills?: string[];
  referralUrl?: string | null;
  applicationUrl?: string | null;
  expiresAt?: string | null;
  applicationDeadline?: string | null;
  estimatedApplicationTime?: number | null;
  projectType?: string | null;
  duration?: string | null;
  paymentType?: string | null;
  referenceId?: string | null;
  postedBy?: string | null;
  isAvailableInCountry?: boolean;
  saved?: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const JOB_TYPES = [
  { value: 'full-time', label: 'Full-Time', icon: '💼', color: 'emerald' },
  { value: 'contract', label: 'Contract', icon: '📄', color: 'sky' },
  { value: 'part-time', label: 'Part-Time', icon: '⏰', color: 'purple' },
  { value: 'freelance', label: 'Freelance', icon: '🎯', color: 'fuchsia' },
  { value: 'one-time-gig', label: 'One-Time Gig', icon: '⚡', color: 'amber' },
];

const CATEGORIES = [
  'AI Training', 'Machine Learning', 'Data Annotation', 'Prompt Engineering',
  'Languages', 'Writing', 'STEM', 'Business', 'AI Safety', 'Software Engineering',
  'Deep Learning', 'NLP', 'Computer Vision', 'Cybersecurity', 'Healthcare AI',
  'Legal AI', 'Finance AI', 'Education AI', 'Marketing AI', 'Sales AI'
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
  { value: 'salary-high', label: 'Salary: High to Low' },
  { value: 'salary-low', label: 'Salary: Low to High' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'featured', label: 'Featured First' },
  { value: 'urgent', label: 'Urgent First' },
  { value: 'expiring', label: 'Expiring Soon' },
];

const POPULAR_SEARCHES = ['AI Training', 'Python', 'Remote', 'Machine Learning', 'Full-Stack'];

// =============================================
// SALARY HELPER FUNCTIONS
// =============================================

const SALARY_TYPE_LABELS: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const getSalaryTypeLabel = (type?: string | null): string => {
  if (!type) return '';
  return SALARY_TYPE_LABELS[type] || '';
};

const formatSalaryDisplay = (min: number | null, max: number | null, currency: string, salaryType?: string | null): string => {
  let display = 'Competitive';
  if (min && max) {
    display = `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}`;
  } else if (min) {
    display = `${currency}${min.toLocaleString()}+`;
  } else if (max) {
    display = `Up to ${currency}${max.toLocaleString()}`;
  }
  
  const suffix = getSalaryTypeLabel(salaryType);
  return suffix ? `${display} ${suffix}` : display;
};

// =============================================
// COMPONENT
// =============================================

export default function FullTimeRolesPage() {
  const { user } = useAuth();
  const { country } = useCountry();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = createClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['full-time']);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [isRemoteOnly, setIsRemoteOnly] = useState(false);
  const [isFeaturedOnly, setIsFeaturedOnly] = useState(false);
  const [isUrgentOnly, setIsUrgentOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewJob, setPreviewJob] = useState<Job | null>(null);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [selectedJobForAlert, setSelectedJobForAlert] = useState<Job | null>(null);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareJob, setShareJob] = useState<Job | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showStats, setShowStats] = useState(true);
  const [selectedSalaryRange, setSelectedSalaryRange] = useState<[number, number]>([0, 250000]);
  const [userCountry, setUserCountry] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);

  const ITEMS_PER_PAGE = 12;
  const countryCode = country?.code || null;
  const debouncedSearch = useDebounce(searchQuery, 300);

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
  // FETCH JOBS - FULLY ENHANCED
  // ============================================

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);

    try {
      // ✅ FIX: Removed 'salary' column, added status and expires_at filters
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
          views_count,
          applications_count,
          required_skills,
          countries,
          referral_url,
          application_url,
          expires_at,
          application_deadline,
          estimated_application_time,
          project_type,
          duration,
          payment_type,
          reference_id,
          posted_by,
          category,
          status,
          companies (
            id,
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
        .eq('employment_type', 'full-time')
        .eq('status', 'published') // ✅ FIX: Only published
        .eq('is_active', true)
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`) // ✅ FIX: Not expired
        .order('posted_at', { ascending: false });

      // Apply search
      if (debouncedSearch) {
        const searchTerm = debouncedSearch.trim();
        query = query.or(
          `title.ilike.%${searchTerm}%,` +
          `description.ilike.%${searchTerm}%,` +
          `companies.name.ilike.%${searchTerm}%,` +
          `required_skills.cs.{${searchTerm}}`
        );
      }

      // Apply filters
      if (selectedTypes.length > 0 && !selectedTypes.includes('full-time')) {
        query = query.in('employment_type', selectedTypes);
      }

      if (selectedExperience.length > 0) {
        query = query.in('experience_level', selectedExperience);
      }

      if (isRemoteOnly) {
        query = query.eq('is_remote', true);
      }

      if (isUrgentOnly) {
        query = query.eq('is_urgent', true);
      }

      if (isFeaturedOnly) {
        query = query.eq('is_featured', true);
      }

      // Apply sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('posted_at', { ascending: false });
          break;
        case 'salary-high':
          query = query.order('salary_max', { ascending: false, nullsFirst: false });
          break;
        case 'salary-low':
          query = query.order('salary_min', { ascending: true, nullsFirst: false });
          break;
        case 'popular':
          query = query.order('views_count', { ascending: false });
          break;
        case 'urgent':
          query = query.order('is_urgent', { ascending: false });
          break;
        case 'featured':
          query = query.order('is_featured', { ascending: false });
          break;
        case 'expiring':
          query = query.order('expires_at', { ascending: true, nullsFirst: false });
          break;
        default:
          query = query.order('posted_at', { ascending: false });
      }

      // Apply pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      // ✅ FIX: Handle null count
      setTotalCount(count || 0);

      // ✅ FIX: Fetch categories with is_active filter
      const jobsWithDetails = await Promise.all(
        (data || []).map(async (job: any) => {
          // Get categories from junction table
          const { data: catData, error: catError } = await supabase
            .from('job_categories')
            .select(`
              categories (
                name
              )
            `)
            .eq('job_id', job.id)
            .eq('categories.is_active', true);

          if (catError) {
            console.warn('Category fetch error for job:', job.id, catError);
          }

          const categories = catData?.map((item: any) => item.categories?.name).filter(Boolean) || ['General'];
          const categoryArray = job.category || [];

          // Format salary with suffix
          const salaryTypeMap: Record<string, 'yearly' | 'hourly' | 'monthly' | 'per-project' | 'per-task'> = {
            'yearly': 'yearly',
            'hourly': 'hourly',
            'monthly': 'monthly',
            'per-project': 'per-project',
            'per-task': 'per-task',
          };

          const expMap: Record<string, 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined> = {
            'entry': 'entry',
            'mid': 'mid',
            'senior': 'senior',
            'lead': 'lead',
            'director': 'director',
          };

          const experienceLevel = job.experience_level ? expMap[job.experience_level] : undefined;

          // Format salary display using helper
          const salaryDisplay = formatSalaryDisplay(
            job.salary_min,
            job.salary_max,
            job.salary_currency || '$',
            job.salary_type
          );

          // Calculate posted time
          const postedDate = new Date(job.posted_at);
          const now = new Date();
          const diffMs = now.getTime() - postedDate.getTime();
          const diffMins = Math.floor(diffMs / 60000);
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

          const company = job.companies || {};

          // Check if available in user's country
          const isAvailableInCountry = countryCode ? 
            job.countries?.some((c: string) => 
              c.toLowerCase() === countryCode.toLowerCase() ||
              c.toLowerCase().includes(countryCode.toLowerCase())
            ) || false : false;

          return {
            id: job.id,
            title: job.title,
            slug: job.slug,
            company: company.name || 'Unknown Company',
            companyLogo: company.logo_url || '',
            companyId: company.id,
            companySlug: company.slug,
            companyVerified: company.is_verified || false,
            location: job.location || 'Remote',
            salary: salaryDisplay,
            salaryMin: job.salary_min || 0,
            salaryMax: job.salary_max || 0,
            salaryCurrency: job.salary_currency || 'USD',
            salaryType: salaryTypeMap[job.salary_type] || 'yearly',
            postedAt: job.posted_at,
            postedTime: postedTime,
            type: 'full-time' as const,
            category: categories,
            categoryArray: categoryArray,
            isFeatured: job.is_featured || false,
            isRemote: job.is_remote || false,
            isUrgent: job.is_urgent || false,
            experienceLevel: experienceLevel,
            views: job.views_count || 0,
            applicationCount: job.applications_count || 0,
            description: job.description || `Join ${company.name || 'a leading AI company'} as a ${job.title}.`,
            requirements: job.required_skills || [],
            countries: job.countries || [],
            requiredSkills: job.required_skills || [],
            referralUrl: job.referral_url,
            applicationUrl: job.application_url,
            expiresAt: job.expires_at,
            applicationDeadline: job.application_deadline,
            estimatedApplicationTime: job.estimated_application_time,
            projectType: job.project_type,
            duration: job.duration,
            paymentType: job.payment_type,
            referenceId: job.reference_id,
            postedBy: job.posted_by,
            isAvailableInCountry: isAvailableInCountry,
          };
        })
      );

      setJobs(jobsWithDetails);

      // Calculate stats
      const total = jobsWithDetails.length;
      const featured = jobsWithDetails.filter(j => j.isFeatured).length;
      const urgent = jobsWithDetails.filter(j => j.isUrgent).length;
      const remote = jobsWithDetails.filter(j => j.isRemote).length;
      const avgSalary = jobsWithDetails.length > 0 
        ? Math.round(jobsWithDetails.reduce((sum, j) => sum + j.salaryMax, 0) / jobsWithDetails.length)
        : 0;
      const totalViews = jobsWithDetails.reduce((sum, j) => sum + j.views, 0);
      const totalApplications = jobsWithDetails.reduce((sum, j) => sum + j.applicationCount, 0);
      
      const now = new Date();
      const expiringSoon = jobsWithDetails.filter(j => {
        if (!j.expiresAt) return false;
        const diff = Math.floor((new Date(j.expiresAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return diff <= 7 && diff >= 0;
      }).length;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const newToday = jobsWithDetails.filter(j => 
        new Date(j.postedAt) >= today
      ).length;

      setStats({ 
        total, 
        featured, 
        urgent, 
        remote, 
        avgSalary, 
        totalViews, 
        totalApplications,
        expiringSoon,
        newToday,
      });

    } catch (error: any) {
      console.error('Error fetching full-time jobs:', error);
      addError(`Failed to load jobs: ${error.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, addError, debouncedSearch, selectedTypes, selectedExperience, isRemoteOnly, isUrgentOnly, isFeaturedOnly, sortBy, currentPage, countryCode]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Fetch saved jobs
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
          source: 'full-time-roles',
          timestamp: new Date().toISOString(),
          country: countryCode,
        },
      });

      const updated = [job.id, ...recentlyViewed.filter(id => id !== job.id)].slice(0, 10);
      setRecentlyViewed(updated);
    } catch (error) {
      console.warn('Failed to track view:', error);
    }
  };

  // ============================================
  // TRACK REFERRAL CLICK
  // ============================================

  const trackReferralClick = async (job: Job) => {
    if (!job.referralUrl) return;

    try {
      await supabase.from('referral_clicks').insert({
        job_id: job.id,
        user_id: user?.id || null,
        country: countryCode || null,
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
          has_referral: !!job.referralUrl,
          url: job.referralUrl || job.applicationUrl,
          source: 'full-time-roles',
          timestamp: new Date().toISOString(),
          country: countryCode,
        },
      });

      if (job.referralUrl) {
        await trackReferralClick(job);
      }

      const targetUrl = job.referralUrl || job.applicationUrl;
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
  // SHARE JOB
  // ============================================

  const handleShare = async (job: Job) => {
    const url = `${window.location.origin}/jobs/${job.slug}`;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: job.title,
          text: `Check out this ${job.type} role: ${job.title} at ${job.company}`,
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
          keywords: [job.title, ...job.category, ...(job.requiredSkills || [])],
          categories: job.category,
          countries: job.countries || [],
          employment_types: [job.type],
          experience_levels: job.experienceLevel ? [job.experienceLevel] : [],
          salary_min: job.salaryMin || undefined,
          salary_max: job.salaryMax || undefined,
          salary_currency: job.salaryCurrency || 'USD',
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
  // TOGGLE SAVE JOB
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
  // FILTER HANDLERS
  // ============================================

  const toggleFilter = (type: 'types' | 'categories' | 'experience', value: string) => {
    const setStateMap = {
      types: setSelectedTypes,
      categories: setSelectedCategories,
      experience: setSelectedExperience,
    };

    const currentStateMap = {
      types: selectedTypes,
      categories: selectedCategories,
      experience: selectedExperience,
    };

    const setState = setStateMap[type];
    const currentState = currentStateMap[type];

    if (currentState.includes(value)) {
      setState(currentState.filter((v) => v !== value));
    } else {
      setState([...currentState, value]);
    }
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSelectedTypes(['full-time']);
    setSelectedCategories([]);
    setSelectedExperience([]);
    setIsRemoteOnly(false);
    setIsFeaturedOnly(false);
    setIsUrgentOnly(false);
    setSearchQuery('');
    setSelectedSalaryRange([0, 250000]);
    setCurrentPage(1);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchJobs();
    addSuccess('Jobs refreshed');
  };

  // ============================================
  // FILTERED & SORTED JOBS
  // ============================================

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      // Search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          job.title.toLowerCase().includes(query) ||
          job.company.toLowerCase().includes(query) ||
          job.category.some((cat) => cat.toLowerCase().includes(query)) ||
          job.categoryArray.some((cat) => cat.toLowerCase().includes(query)) ||
          job.requiredSkills?.some((skill) => skill.toLowerCase().includes(query)) ||
          job.description?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Quick Toggles
      if (isRemoteOnly && !job.isRemote) return false;
      if (isFeaturedOnly && !job.isFeatured) return false;
      if (isUrgentOnly && !job.isUrgent) return false;

      // Types
      if (selectedTypes.length > 0) {
        if (!selectedTypes.includes(job.type)) return false;
      }

      // Categories - check both sources
      if (selectedCategories.length > 0) {
        const allCategories = [...job.category, ...job.categoryArray];
        const hasMatchingCategory = selectedCategories.some((cat) =>
          allCategories.includes(cat)
        );
        if (!hasMatchingCategory) return false;
      }

      // Experience
      if (selectedExperience.length > 0) {
        if (!job.experienceLevel || !selectedExperience.includes(job.experienceLevel)) return false;
      }

      // Salary Range
      if (job.salaryMax && (job.salaryMax < selectedSalaryRange[0] || job.salaryMax > selectedSalaryRange[1])) {
        return false;
      }

      return true;
    });
  }, [jobs, searchQuery, isRemoteOnly, isFeaturedOnly, isUrgentOnly, selectedTypes, selectedCategories, selectedExperience, selectedSalaryRange]);

  const sortedJobs = useMemo(() => {
    return [...filteredJobs].sort((a, b) => {
      // Country priority
      if (countryCode) {
        const aAvailable = a.isAvailableInCountry || false;
        const bAvailable = b.isAvailableInCountry || false;
        if (aAvailable && !bAvailable) return -1;
        if (!aAvailable && bAvailable) return 1;
      }

      switch (sortBy) {
        case 'newest':
          return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
        case 'salary-high':
          return (b.salaryMax || 0) - (a.salaryMax || 0);
        case 'salary-low':
          return (a.salaryMin || 0) - (b.salaryMin || 0);
        case 'popular':
          return (b.views || 0) - (a.views || 0);
        case 'featured':
          return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
        case 'urgent':
          return (b.isUrgent ? 1 : 0) - (a.isUrgent ? 1 : 0);
        case 'expiring':
          const aExpiry = a.expiresAt ? new Date(a.expiresAt).getTime() : Infinity;
          const bExpiry = b.expiresAt ? new Date(b.expiresAt).getTime() : Infinity;
          return aExpiry - bExpiry;
        default:
          return 0;
      }
    });
  }, [filteredJobs, sortBy, countryCode]);

  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return sortedJobs.slice(start, end);
  }, [sortedJobs, currentPage]);

  const totalPages = Math.ceil(sortedJobs.length / ITEMS_PER_PAGE);
  const activeFiltersCount =
    (selectedTypes.length > 0 && selectedTypes.length > 1 ? selectedTypes.length - 1 : 0) +
    selectedCategories.length +
    selectedExperience.length +
    (isRemoteOnly ? 1 : 0) +
    (isFeaturedOnly ? 1 : 0) +
    (isUrgentOnly ? 1 : 0) +
    (searchQuery ? 1 : 0);

  // ============================================
  // TRANSFORM JOB FOR CARD
  // ============================================

  const transformJobForCard = (job: Job) => {
    return {
      id: job.id,
      title: job.title,
      slug: job.slug,
      company: job.company,
      companyLogo: job.companyLogo || undefined,
      companySlug: job.companySlug,
      companyVerified: job.companyVerified,
      location: job.location || 'Remote',
      salary: job.salary,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      salaryCurrency: job.salaryCurrency,
      salaryType: job.salaryType as 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task',
      postedAt: job.postedAt,
      postedTime: job.postedTime,
      type: job.type,
      category: job.category,
      isFeatured: job.isFeatured,
      isRemote: job.isRemote,
      isUrgent: job.isUrgent,
      experienceLevel: job.experienceLevel,
      views: job.views,
      applicationCount: job.applicationCount,
      requiredSkills: job.requiredSkills,
      countries: job.countries,
      referralUrl: job.referralUrl,
      applicationUrl: job.applicationUrl,
      saved: savedJobs.has(job.id),
      expiresAt: job.expiresAt,
      estimatedApplicationTime: job.estimatedApplicationTime,
      isAvailableInCountry: job.isAvailableInCountry,
    };
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/5 to-transparent border-b border-border/40 py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <Skeleton className="h-6 w-32 mx-auto mb-4" />
              <Skeleton className="h-12 w-96 mx-auto mb-4" />
              <Skeleton className="h-6 w-72 mx-auto" />
            </div>
          </div>
        </section>
        <section className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">
        {/* Background Ambient Glow */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary/5 rounded-full blur-[120px]" />
          <div className="absolute top-60 -right-20 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-20 -left-20 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px]" />
        </div>

        {/* Page Header */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/5 to-transparent border-b border-border/40 py-12 md:py-16">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none overflow-hidden opacity-30">
            <div className="absolute -top-[20%] left-[20%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-4">
                <Briefcase className="h-3.5 w-3.5" />
                <span>{jobs.length}+ Verified Positions</span>
                {stats?.urgent > 0 && (
                  <Badge className="bg-rose-500/20 text-rose-500 border-rose-500/30 text-[9px]">
                    {stats.urgent} urgent
                  </Badge>
                )}
                {stats?.newToday > 0 && (
                  <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[9px]">
                    +{stats.newToday} new
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4 font-heading">
                Full-Time <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">AI Careers</span>
              </h1>

              <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
                Discover permanent roles in AI training, prompt engineering, and machine learning at top global tech companies.
              </p>

              {/* Popular Searches */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-6 text-xs text-muted-foreground">
                <span className="font-medium">Trending:</span>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setSearchQuery(term);
                      setCurrentPage(1);
                    }}
                    className="px-2.5 py-1 rounded-full bg-muted/60 hover:bg-muted border border-border/50 transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Keyboard Shortcut Hint */}
              <p className="text-xs text-muted-foreground/60 mt-2">
                Press <kbd className="px-1.5 py-0.5 rounded bg-muted/60 text-[10px] font-mono border border-border/50">Ctrl+K</kbd> to search
              </p>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        {stats && showStats && (
          <section className="border-b bg-muted/20">
            <div className="container mx-auto px-4 py-3">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 divide-x-0 md:divide-x divide-border/60 text-center">
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-foreground flex items-center justify-center gap-1">
                    <BriefcaseIcon className="h-3.5 w-3.5 text-primary" />
                    {stats.total}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Total Roles</div>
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
              </div>
            </div>
          </section>
        )}

        {/* Sticky Control Bar */}
        <section className="sticky top-16 z-40 bg-background/80 backdrop-blur-md border-b border-border/50 transition-all duration-200">
          <div className="container mx-auto px-4 py-3">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              {/* Search Input */}
              <div className="flex-1 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search job titles, companies, or skills... (Ctrl+K)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-9 h-10 bg-muted/40 hover:bg-muted/60 focus:bg-background border-border/60 transition-all text-sm rounded-lg"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Desktop Actions */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Quick Toggles */}
                <div className="hidden lg:flex items-center gap-1 border-r border-border/60 pr-2">
                  <Button
                    variant={isRemoteOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setIsRemoteOnly(!isRemoteOnly);
                      setCurrentPage(1);
                    }}
                    className="h-9 text-xs rounded-lg gap-1"
                  >
                    <GlobeIcon className="h-3.5 w-3.5" />
                    Remote
                  </Button>
                  <Button
                    variant={isFeaturedOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setIsFeaturedOnly(!isFeaturedOnly);
                      setCurrentPage(1);
                    }}
                    className="h-9 text-xs rounded-lg gap-1"
                  >
                    <Star className="h-3.5 w-3.5" />
                    Featured
                  </Button>
                  <Button
                    variant={isUrgentOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setIsUrgentOnly(!isUrgentOnly);
                      setCurrentPage(1);
                    }}
                    className="h-9 text-xs rounded-lg gap-1"
                  >
                    <Flame className="h-3.5 w-3.5 text-amber-500" />
                    Urgent
                  </Button>
                </div>

                <Button
                  variant={filterOpen || activeFiltersCount > 0 ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterOpen(!filterOpen)}
                  className="hidden md:inline-flex items-center gap-2 h-10 px-4"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Filters</span>
                  {activeFiltersCount > 0 && (
                    <Badge variant="secondary" className="ml-1 px-1.5 py-0.2 text-xs font-semibold">
                      {activeFiltersCount}
                    </Badge>
                  )}
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', filterOpen && 'rotate-180')} />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="h-10 rounded-lg gap-1"
                >
                  {isRefreshing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                </Button>

                {/* Mobile Filter Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="md:hidden flex-1 h-10 flex items-center justify-center gap-2"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Filters</span>
                  {activeFiltersCount > 0 && (
                    <Badge variant="default" className="px-1.5 py-0.2 text-xs">
                      {activeFiltersCount}
                    </Badge>
                  )}
                </Button>

                {/* View Toggle */}
                <div className="hidden sm:flex items-center p-1 bg-muted/60 rounded-lg border border-border/40">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-1.5 rounded-md text-xs font-medium transition-all',
                      viewMode === 'grid' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    )}
                    aria-label="Grid view"
                  >
                    <Grid3x3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-1.5 rounded-md text-xs font-medium transition-all',
                      viewMode === 'list' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    )}
                    aria-label="List view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>

                {/* Sort Dropdown */}
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[130px] h-10 rounded-lg bg-muted/40 border-muted-foreground/20 text-xs">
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
              </div>
            </div>

            {/* Desktop Collapsible Filter Panel */}
            {filterOpen && (
              <div className="mt-3 p-5 bg-card/90 rounded-xl border border-border/60 shadow-lg animate-in slide-in-from-top-2 duration-200">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Job Types */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Employment Type</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {JOB_TYPES.map((type) => {
                        const isSelected = selectedTypes.includes(type.value);
                        return (
                          <button
                            key={type.value}
                            onClick={() => toggleFilter('types', type.value)}
                            className={cn(
                              'px-3 py-1 rounded-md text-xs font-medium border transition-all',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                            )}
                          >
                            <span className="mr-1">{type.icon}</span>
                            {type.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Categories */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Specialization</h4>
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                      {CATEGORIES.map((cat) => {
                        const isSelected = selectedCategories.includes(cat);
                        return (
                          <button
                            key={cat}
                            onClick={() => toggleFilter('categories', cat)}
                            className={cn(
                              'px-3 py-1 rounded-md text-xs font-medium border transition-all',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                            )}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Experience Level */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Experience Level</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {EXPERIENCE_LEVELS.map((level) => {
                        const isSelected = selectedExperience.includes(level.value);
                        return (
                          <button
                            key={level.value}
                            onClick={() => toggleFilter('experience', level.value)}
                            className={cn(
                              'px-3 py-1 rounded-md text-xs font-medium border transition-all',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                            )}
                          >
                            <span className="mr-1">{level.icon}</span>
                            {level.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Salary Range */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Salary Range</h4>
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

                {/* Reset Actions */}
                {activeFiltersCount > 0 && (
                  <div className="flex justify-end items-center mt-4 pt-3 border-t border-border/40">
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-muted-foreground hover:text-destructive gap-1.5 h-8">
                      <RotateCcw className="h-3 w-3" />
                      Reset all filters
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Country Detection Banner */}
        {countryCode && (
          <div className="container mx-auto px-4 pt-4">
            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20">
              <Globe className="h-3.5 w-3.5" />
              <span>Showing jobs available in <strong>{countryCode}</strong></span>
            </div>
          </div>
        )}

        {/* Active Filter Pills Bar */}
        {activeFiltersCount > 0 && (
          <div className="container mx-auto px-4 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground mr-1">Active Filters:</span>

              {isRemoteOnly && (
                <Badge variant="secondary" className="gap-1 pr-1 text-xs">
                  <GlobeIcon className="h-3 w-3" /> Remote
                  <button onClick={() => { setIsRemoteOnly(false); setCurrentPage(1); }} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              {isFeaturedOnly && (
                <Badge variant="secondary" className="gap-1 pr-1 text-xs">
                  <Star className="h-3 w-3" /> Featured
                  <button onClick={() => { setIsFeaturedOnly(false); setCurrentPage(1); }} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              {isUrgentOnly && (
                <Badge variant="secondary" className="gap-1 pr-1 text-xs">
                  <Flame className="h-3 w-3" /> Urgent
                  <button onClick={() => { setIsUrgentOnly(false); setCurrentPage(1); }} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              {selectedTypes.map((type) => {
                if (type === 'full-time' && selectedTypes.length === 1) return null;
                const label = JOB_TYPES.find((t) => t.value === type)?.label || type;
                return (
                  <Badge key={type} variant="secondary" className="gap-1 pr-1 text-xs">
                    {label}
                    <button onClick={() => toggleFilter('types', type)} className="hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                );
              })}

              {selectedCategories.map((cat) => (
                <Badge key={cat} variant="secondary" className="gap-1 pr-1 text-xs">
                  {cat}
                  <button onClick={() => toggleFilter('categories', cat)} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}

              {selectedExperience.map((exp) => (
                <Badge key={exp} variant="secondary" className="gap-1 pr-1 text-xs">
                  {EXPERIENCE_LEVELS.find((e) => e.value === exp)?.label || exp}
                  <button onClick={() => toggleFilter('experience', exp)} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}

              {searchQuery && (
                <Badge variant="secondary" className="gap-1 pr-1 text-xs">
                  &quot;{searchQuery}&quot;
                  <button onClick={() => setSearchQuery('')} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-6 px-2 text-muted-foreground hover:text-foreground">
                Clear All
              </Button>
            </div>
          </div>
        )}

        {/* Main Jobs Section */}
        <main className="container mx-auto px-4 py-8">
          {/* Results Metadata */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{sortedJobs.length}</span> full-time opportunity
              {sortedJobs.length === 1 ? '' : 'ies'}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              <span>Updated live</span>
            </div>
          </div>

          {/* Job Cards */}
          {paginatedJobs.length > 0 ? (
            <div
              className={cn(
                'grid gap-4',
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
            /* Empty State */
            <div className="text-center py-16 px-4 bg-card/40 rounded-2xl border border-dashed border-border/80 my-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground">
                <Briefcase className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">No matching positions found</h3>
              <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-6">
                We couldn&apos;t find any roles matching your current search parameters. Try broadening your filter selection.
              </p>
              <Button variant="outline" onClick={clearFilters} className="gap-2">
                <RotateCcw className="h-4 w-4" />
                Reset Filters
              </Button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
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
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className={cn(
                          'w-9 h-9',
                          currentPage === pageNum && 'bg-primary text-primary-foreground'
                        )}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}

          {/* Bento Quick-Stats Summary */}
          <section className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-card border border-border/50 text-center hover:border-primary/30 transition-all">
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mx-auto mb-2">
                <DollarSign className="h-4 w-4" />
              </div>
              <div className="text-2xl font-bold tracking-tight">${stats?.avgSalary.toLocaleString() || 0}+</div>
              <div className="text-xs text-muted-foreground mt-0.5">Average Annual Compensation</div>
            </div>

            <div className="p-5 rounded-xl bg-card border border-border/50 text-center hover:border-emerald-500/30 transition-all">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-2">
                <Users className="h-4 w-4" />
              </div>
              <div className="text-2xl font-bold tracking-tight">{stats?.remote || 0}%</div>
              <div className="text-xs text-muted-foreground mt-0.5">Remote Flexibility</div>
            </div>

            <div className="p-5 rounded-xl bg-card border border-border/50 text-center hover:border-amber-500/30 transition-all">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-2">
                <Building2 className="h-4 w-4" />
              </div>
              <div className="text-2xl font-bold tracking-tight">Top Tier</div>
              <div className="text-xs text-muted-foreground mt-0.5">Vetted AI Enterprises</div>
            </div>

            <div className="p-5 rounded-xl bg-card border border-border/50 text-center hover:border-sky-500/30 transition-all">
              <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center mx-auto mb-2">
                <Award className="h-4 w-4" />
              </div>
              <div className="text-2xl font-bold tracking-tight">Direct</div>
              <div className="text-xs text-muted-foreground mt-0.5">Fast-track Applications</div>
            </div>
          </section>
        </main>

        {/* Job Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            {previewJob && (
              <>
                <DialogHeader>
                  <DialogTitle>{previewJob.title}</DialogTitle>
                  <DialogDescription>
                    <div className="flex items-center gap-2 mt-1">
                      <Building2Icon className="h-4 w-4" />
                      {previewJob.company}
                      {previewJob.companyVerified && (
                        <BadgeCheck className="h-4 w-4 text-blue-500" />
                      )}
                    </div>
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Location</p>
                      <p>{previewJob.isRemote ? 'Remote' : previewJob.location || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Type</p>
                      <p className="capitalize">{previewJob.type}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Salary</p>
                      <p className="font-medium text-emerald-600 dark:text-emerald-400">
                        {previewJob.salary}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Posted</p>
                      <p>{previewJob.postedTime}</p>
                    </div>
                    {previewJob.description && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Description</p>
                        <p className="text-sm line-clamp-3">{previewJob.description}</p>
                      </div>
                    )}
                    {previewJob.countries && previewJob.countries.length > 0 && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Available In</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {previewJob.countries.map((country) => (
                            <Badge
                              key={country}
                              variant={countryCode && country.toLowerCase() === countryCode.toLowerCase() ? 'default' : 'outline'}
                            >
                              {country}
                              {countryCode && country.toLowerCase() === countryCode.toLowerCase() && (
                                <CheckCircle2 className="h-3 w-3 ml-1" />
                              )}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {previewJob.requiredSkills && previewJob.requiredSkills.length > 0 && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Required Skills</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {previewJob.requiredSkills.map((skill) => (
                            <Badge key={skill} variant="secondary">{skill}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {previewJob.referralUrl && (
                      <div className="col-span-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                          <Gift className="h-4 w-4" />
                          Applying through this link helps support our platform at no additional cost to you.
                        </p>
                      </div>
                    )}
                    {previewJob.estimatedApplicationTime && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Estimated Application Time</p>
                        <p className="text-sm">~{previewJob.estimatedApplicationTime} minutes</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      className="flex-1 gap-2"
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
                      className="flex-1"
                      onClick={() => toggleSaveJob(previewJob.id)}
                      disabled={isSaving}
                    >
                      {savedJobs.has(previewJob.id) ? (
                        <>
                          <BookmarkIcon className="h-4 w-4 fill-primary text-primary mr-2" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-4 w-4 mr-2" />
                          Save
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleShare(previewJob)}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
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
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share this job</DialogTitle>
              <DialogDescription>
                Share {shareJob?.title} at {shareJob?.company} with your network
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={`${window.location.origin}/jobs/${shareJob?.slug}`}
                  readOnly
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard.writeText(`${window.location.origin}/jobs/${shareJob?.slug}`);
                    addSuccess('Link copied to clipboard');
                    setIsShareDialogOpen(false);
                  }}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `https://twitter.com/intent/tweet?text=Check out this ${shareJob?.type} role: ${shareJob?.title} at ${shareJob?.company}&url=${window.location.origin}/jobs/${shareJob?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <Share2 className="h-4 w-4" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/jobs/${shareJob?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <Share2 className="h-4 w-4" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `mailto:?subject=${shareJob?.title} at ${shareJob?.company}&body=Check out this job: ${window.location.origin}/jobs/${shareJob?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <Mail className="h-4 w-4" />
                  Email
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Job Alert Dialog */}
        <Dialog open={isAlertDialogOpen} onOpenChange={setIsAlertDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Job Alert</DialogTitle>
              <DialogDescription>
                Get notified when new jobs matching "{selectedJobForAlert?.title}" are posted.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">{selectedJobForAlert?.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedJobForAlert?.company}
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                We'll send you an email when new jobs match these criteria.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAlertDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedJobForAlert) {
                    createJobAlert(selectedJobForAlert);
                  }
                }}
              >
                Create Alert
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Mobile Filter Drawer */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity" onClick={() => setIsMobileFilterOpen(false)}>
            <div
              className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-background rounded-t-2xl border-t border-border shadow-2xl p-5 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-border/50">
                <h3 className="font-semibold text-base">Filter Roles</h3>
                <button onClick={() => setIsMobileFilterOpen(false)} className="p-1 rounded-md text-muted-foreground hover:text-foreground">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Quick Toggles */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Quick Filters</h4>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant={isRemoteOnly ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => { setIsRemoteOnly(!isRemoteOnly); setCurrentPage(1); }}
                      className="text-xs gap-1"
                    >
                      <GlobeIcon className="h-3.5 w-3.5" /> Remote
                    </Button>
                    <Button
                      variant={isFeaturedOnly ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => { setIsFeaturedOnly(!isFeaturedOnly); setCurrentPage(1); }}
                      className="text-xs gap-1"
                    >
                      <Star className="h-3.5 w-3.5" /> Featured
                    </Button>
                    <Button
                      variant={isUrgentOnly ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => { setIsUrgentOnly(!isUrgentOnly); setCurrentPage(1); }}
                      className="text-xs gap-1"
                    >
                      <Flame className="h-3.5 w-3.5" /> Urgent
                    </Button>
                  </div>
                </div>

                {/* Types */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Employment Type</h4>
                  <div className="flex flex-wrap gap-2">
                    {JOB_TYPES.map((type) => (
                      <button
                        key={type.value}
                        onClick={() => toggleFilter('types', type.value)}
                        className={cn(
                          'px-3 py-1.5 rounded-md text-xs font-medium border',
                          selectedTypes.includes(type.value)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-muted/40 border-border/60'
                        )}
                      >
                        <span className="mr-1">{type.icon}</span>
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Specialization</h4>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => toggleFilter('categories', cat)}
                        className={cn(
                          'px-3 py-1.5 rounded-md text-xs font-medium border',
                          selectedCategories.includes(cat)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-muted/40 border-border/60'
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Experience */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Experience Level</h4>
                  <div className="flex flex-wrap gap-2">
                    {EXPERIENCE_LEVELS.map((level) => (
                      <button
                        key={level.value}
                        onClick={() => toggleFilter('experience', level.value)}
                        className={cn(
                          'px-3 py-1.5 rounded-md text-xs font-medium border',
                          selectedExperience.includes(level.value)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-muted/40 border-border/60'
                        )}
                      >
                        <span className="mr-1">{level.icon}</span>
                        {level.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Salary Range */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Salary Range</h4>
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

              <div className="flex items-center gap-3 pt-4 mt-4 border-t border-border/50">
                <Button variant="outline" onClick={clearFilters} className="flex-1">
                  Reset
                </Button>
                <Button onClick={() => setIsMobileFilterOpen(false)} className="flex-1">
                  Show Results
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}