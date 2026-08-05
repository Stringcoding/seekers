'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Clock,
  Search,
  RefreshCw,
  Grid3x3,
  List,
  ChevronDown,
  Sparkles,
  Zap,
  X,
  SlidersHorizontal,
  DollarSign,
  Briefcase,
  Layers,
  RotateCcw,
  CheckCircle2,
  TrendingUp,
  Globe,
  Loader2,
  Star,
  Award,
  Target,
  Flame,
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
  Sparkle as SparkleIcon,
  Crown as CrownIcon,
  Flame as FlameIcon,
  Target as TargetIcon,
  Award as AwardIcon,
  Bell,
  Share2,
  Mail,
  Gift,
  Hash,
  User,
  Building2,
  MapPin,
} from 'lucide-react';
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
// ✅ ADDED: Error Boundary import
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES - FULLY MATCHING YOUR SCHEMA
// =============================================

export interface OneTimeGig {
  id: string;
  title: string;
  slug: string;
  company: string;
  companyLogo?: string;
  companyId?: string;
  companyVerified?: boolean;
  location: string;
  salary: string;
  salaryMin: number;
  salaryMax: number;
  salaryCurrency: string;
  salaryType: 'per-project' | 'hourly' | 'yearly' | 'monthly' | 'per-task';
  postedAt: string;
  postedTime: string;
  type: 'one-time-gig';
  category: string[];
  categoryArray: string[]; // From jobs.category column
  isFeatured: boolean;
  isRemote: boolean;
  isUrgent: boolean;
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined;
  views: number;
  applicationCount: number;
  description: string;
  duration: string | null; // From schema
  projectType: string | null; // From schema
  requiredSkills?: string[];
  countries?: string[];
  referralUrl?: string | null;
  applicationUrl?: string | null;
  expiresAt?: string | null;
  paymentType?: string | null; // From schema
  estimatedTime?: number | null;
  applicationDeadline?: string | null; // From schema
  postedBy?: string | null; // From schema
  referenceId?: string | null; // From schema
  isAvailableInCountry?: boolean;
  saved?: boolean;
}

interface GigStats {
  total: number;
  avgPayout: number;
  maxPayout: number;
  minPayout: number;
  projectTypesCount: number;
  remoteCount: number;
  featuredCount: number;
  urgentCount: number;
  totalViews: number;
  totalApplications: number;
  expiringSoon: number;
  newToday: number;
}

// =============================================
// CONSTANTS
// =============================================

const CATEGORIES = [
  { value: 'AI Training', label: 'AI Training' },
  { value: 'Data Annotation', label: 'Data Annotation' },
  { value: 'Prompt Engineering', label: 'Prompt Engineering' },
  { value: 'Linguistics', label: 'Linguistics' },
  { value: 'Translation', label: 'Translation' },
  { value: 'Writing', label: 'Writing' },
  { value: 'Coding', label: 'Coding' },
  { value: 'Research', label: 'Research' },
  { value: 'STEM', label: 'STEM' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Legal', label: 'Legal' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'Business', label: 'Business' },
];

const PROJECT_TYPES = [
  { value: 'Interview', label: 'Interviews', icon: '🎤' },
  { value: 'Survey', label: 'Surveys', icon: '📊' },
  { value: 'Modeling', label: 'Modeling', icon: '📐' },
  { value: 'Walkthrough', label: 'Walkthroughs', icon: '🚶' },
  { value: 'Diary Study', label: 'Diary Studies', icon: '📔' },
  { value: 'Feedback', label: 'Feedback', icon: '💬' },
  { value: 'Project', label: 'Projects', icon: '📋' },
  { value: 'Assessment', label: 'Assessments', icon: '📝' },
  { value: 'Review', label: 'Reviews', icon: '⭐' },
  { value: 'Consultation', label: 'Consultations', icon: '💡' },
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
  { value: 'salary-high', label: 'Pay: High to Low' },
  { value: 'salary-low', label: 'Pay: Low to High' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'urgent', label: 'Urgent First' },
  { value: 'featured', label: 'Featured First' },
  { value: 'expiring', label: 'Expiring Soon' },
];

const DURATION_OPTIONS = [
  { value: '15-30-min', label: '15-30 minutes' },
  { value: '30-60-min', label: '30-60 minutes' },
  { value: '60-90-min', label: '60-90 minutes' },
  { value: '90-120-min', label: '90-120 minutes' },
  { value: '2-4-hours', label: '2-4 hours' },
  { value: '1-2-days', label: '1-2 days' },
  { value: '3-5-days', label: '3-5 days' },
];

const POPULAR_SEARCHES = ['AI Training', 'Data Annotation', 'Survey', 'Interview', 'Prompt Engineering', 'Remote'];

// =============================================
// SALARY HELPER FUNCTIONS - FIXED
// =============================================

const SALARY_TYPE_SUFFIX: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const getSalarySuffix = (salaryType?: string | null): string => {
  if (!salaryType) return '';
  return SALARY_TYPE_SUFFIX[salaryType] || '/project';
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
  
  const suffix = getSalarySuffix(salaryType);
  return suffix ? `${display} ${suffix}` : display;
};

// =============================================
// ONE-TIME GIGS CONTENT COMPONENT
// =============================================

function OneTimeGigsContent() {
  const { user } = useAuth();
  const { country } = useCountry();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = createClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // URL State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedProjectTypes, setSelectedProjectTypes] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [selectedDuration, setSelectedDuration] = useState<string[]>([]);
  const [isRemoteOnly, setIsRemoteOnly] = useState(false);
  const [isUrgentOnly, setIsUrgentOnly] = useState(false);
  const [isFeaturedOnly, setIsFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  // UI State
  const [gigs, setGigs] = useState<OneTimeGig[]>([]);
  const [stats, setStats] = useState<GigStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterOpen, setFilterOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewGig, setPreviewGig] = useState<OneTimeGig | null>(null);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [selectedGigForAlert, setSelectedGigForAlert] = useState<OneTimeGig | null>(null);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareGig, setShareGig] = useState<OneTimeGig | null>(null);
  const [showStats, setShowStats] = useState(true);
  const [userCountry, setUserCountry] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);

  const debouncedSearch = useDebounce(searchQuery, 300);

  // Get country code
  const countryCode = country?.code || null;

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
  // FETCH ONE-TIME GIGS - FULLY ENHANCED
  // ============================================

  const fetchGigs = useCallback(async () => {
    setIsLoading(true);

    try {
      // ✅ FIX: Changed from employment_type to project_type
      // ✅ FIX: Added deleted_at filter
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
          posted_by,
          reference_id,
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
        .eq('project_type', 'one-time')  // ✅ FIXED: Changed from employment_type to project_type
        .eq('status', 'published')
        .eq('is_active', true)
        .is('deleted_at', null)  // ✅ ADDED: Soft delete filter
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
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
      if (selectedCategories.length > 0) {
        // Will be filtered client-side using category array
      }

      if (selectedProjectTypes.length > 0) {
        query = query.in('project_type', selectedProjectTypes);
      }

      if (selectedExperience.length > 0) {
        query = query.in('experience_level', selectedExperience);
      }

      if (selectedDuration.length > 0) {
        // Will be filtered client-side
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
      const ITEMS_PER_PAGE = 12;
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      // Get total count
      if (count !== undefined && count !== null) {
        setTotalCount(count);
      }

      // ✅ FIX: Fetch categories with is_active filter
      const gigsWithDetails = await Promise.all(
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

          const categories = catData?.map((item: any) => item.categories?.name).filter(Boolean) || [];
          const categoryArray = job.category || [];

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
            .eq('entity_type', 'job')
            .eq('action_type', 'view');

          if (viewError) {
            console.warn('View count error for job:', job.id, viewError);
          }

          // Get referral click count
          const { count: referralCount } = await supabase
            .from('referral_clicks')
            .select('*', { count: 'exact', head: true })
            .eq('job_id', job.id);

          const company = job.companies || {};
          const companyVerified = company.is_verified || false;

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

          // Format salary using helper
          const salaryDisplay = formatSalaryDisplay(
            job.salary_min,
            job.salary_max,
            job.salary_currency || '$',
            job.salary_type || 'per-project'
          );

          // ✅ FIX: Use project_type from schema
          const projectType = job.project_type || 'Project';

          // ✅ FIX: Use duration from schema
          const duration = job.duration || 'Not specified';

          // Experience level mapping
          const expMap: Record<string, 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined> = {
            'entry': 'entry',
            'mid': 'mid',
            'senior': 'senior',
            'lead': 'lead',
            'director': 'director',
          };

          const experienceLevel = job.experience_level ? expMap[job.experience_level] : undefined;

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
            companyVerified: companyVerified,
            location: job.location || 'Remote',
            salary: salaryDisplay,
            salaryMin: job.salary_min || 0,
            salaryMax: job.salary_max || 0,
            salaryCurrency: job.salary_currency || 'USD',
            salaryType: job.salary_type || 'per-project',
            postedAt: job.posted_at,
            postedTime: postedTime,
            type: 'one-time-gig' as const,
            category: categories.length > 0 ? categories : ['General'],
            categoryArray: categoryArray,
            isFeatured: job.is_featured || false,
            isRemote: job.is_remote || false,
            isUrgent: job.is_urgent || false,
            experienceLevel: experienceLevel,
            views: viewCount || 0,
            applicationCount: appCount || 0,
            description: job.description || `Participate in a ${projectType.toLowerCase()} project with ${company.name || 'a leading AI company'}.`,
            duration: duration,
            projectType: projectType,
            requiredSkills: job.required_skills || [],
            countries: job.countries || [],
            referralUrl: job.referral_url,
            applicationUrl: job.application_url,
            expiresAt: job.expires_at,
            paymentType: job.payment_type || 'fixed',
            estimatedTime: job.estimated_application_time || undefined,
            applicationDeadline: job.application_deadline,
            postedBy: job.posted_by,
            referenceId: job.reference_id,
            isAvailableInCountry: isAvailableInCountry,
          };
        })
      );

      setGigs(gigsWithDetails);

      // Calculate stats
      const total = gigsWithDetails.length;
      const salaries = gigsWithDetails.map(g => g.salaryMin).filter(s => s > 0);
      const avgPayout = salaries.length > 0 ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length) : 0;
      const maxPayout = salaries.length > 0 ? Math.max(...salaries) : 0;
      const minPayout = salaries.length > 0 ? Math.min(...salaries) : 0;
      const uniqueTypes = new Set(gigsWithDetails.map(g => g.projectType)).size;
      const remoteCount = gigsWithDetails.filter(g => g.isRemote).length;
      const featuredCount = gigsWithDetails.filter(g => g.isFeatured).length;
      const urgentCount = gigsWithDetails.filter(g => g.isUrgent).length;
      const totalViews = gigsWithDetails.reduce((sum, g) => sum + g.views, 0);
      const totalApplications = gigsWithDetails.reduce((sum, g) => sum + g.applicationCount, 0);
      
      const now = new Date();
      const expiringSoon = gigsWithDetails.filter(g => {
        if (!g.expiresAt) return false;
        const diff = Math.floor((new Date(g.expiresAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return diff <= 7 && diff >= 0;
      }).length;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const newToday = gigsWithDetails.filter(g => 
        new Date(g.postedAt) >= today
      ).length;

      setStats({
        total,
        avgPayout,
        maxPayout,
        minPayout,
        projectTypesCount: uniqueTypes,
        remoteCount,
        featuredCount,
        urgentCount,
        totalViews,
        totalApplications,
        expiringSoon,
        newToday,
      });

    } catch (error: any) {
      console.error('Error fetching one-time gigs:', error);
      addError(`Failed to load gigs: ${error.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, addError, debouncedSearch, selectedCategories, selectedProjectTypes, selectedExperience, selectedDuration, isRemoteOnly, isUrgentOnly, isFeaturedOnly, sortBy, currentPage, countryCode]);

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
    fetchGigs();
  }, [fetchGigs]);

  useEffect(() => {
    fetchSavedJobs();
  }, [fetchSavedJobs]);

  // ============================================
  // TRACK VIEW
  // ============================================

  const trackView = async (gig: OneTimeGig) => {
    if (recentlyViewed.includes(gig.id)) return;

    try {
      await supabase.from('user_activity').insert({
        user_id: user?.id || null,
        action_type: 'view',
        entity_type: 'job',
        entity_id: gig.id,
        metadata: {
          source: 'one-time-gigs',
          timestamp: new Date().toISOString(),
          country: countryCode,
        },
      });

      const updated = [gig.id, ...recentlyViewed.filter(id => id !== gig.id)].slice(0, 10);
      setRecentlyViewed(updated);
    } catch (error) {
      console.warn('Failed to track view:', error);
    }
  };

  // ============================================
  // TRACK REFERRAL CLICK
  // ============================================

  const trackReferralClick = async (gig: OneTimeGig) => {
    if (!gig.referralUrl) return;

    try {
      await supabase.from('referral_clicks').insert({
        job_id: gig.id,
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

  const handleApply = async (gig: OneTimeGig) => {
    try {
      await supabase.from('user_activity').insert({
        user_id: user?.id || null,
        action_type: 'application_click',
        entity_type: 'job',
        entity_id: gig.id,
        metadata: {
          has_referral: !!gig.referralUrl,
          url: gig.referralUrl || gig.applicationUrl,
          source: 'one-time-gigs',
          timestamp: new Date().toISOString(),
          country: countryCode,
        },
      });

      if (gig.referralUrl) {
        await trackReferralClick(gig);
      }

      const targetUrl = gig.referralUrl || gig.applicationUrl;
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
        addSuccess(`Opening application for ${gig.title}`);
      } else {
        addError('No application URL available');
      }
    } catch (error) {
      console.error('Error applying to gig:', error);
      addError('Failed to open application');
    }
  };

  // ============================================
  // SHARE GIG
  // ============================================

  const handleShare = async (gig: OneTimeGig) => {
    const url = `${window.location.origin}/jobs/${gig.slug}`;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: gig.title,
          text: `Check out this ${gig.projectType} gig: ${gig.title} at ${gig.company}`,
          url,
        });
      } else {
        setShareGig(gig);
        setIsShareDialogOpen(true);
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Error sharing:', error);
        await navigator.clipboard.writeText(url);
        addSuccess('Gig link copied to clipboard');
      }
    }
  };

  // ============================================
  // CREATE JOB ALERT
  // ============================================

  const createJobAlert = async (gig: OneTimeGig) => {
    if (!user) {
      addError('Please sign in to create job alerts');
      return;
    }

    try {
      const { error } = await supabase
        .from('job_alerts')
        .insert({
          user_id: user.id,
          keywords: [gig.title, ...gig.category, ...(gig.requiredSkills || [])],
          categories: gig.category,
          countries: gig.countries || [],
          employment_types: ['one-time-gig'],
          experience_levels: gig.experienceLevel ? [gig.experienceLevel] : [],
          salary_min: gig.salaryMin || undefined,
          salary_max: gig.salaryMax || undefined,
          salary_currency: gig.salaryCurrency || 'USD',
          frequency: 'daily',
          is_active: true,
        });

      if (error) throw error;

      addSuccess(`Job alert created for "${gig.title}"`);
      setIsAlertDialogOpen(false);
    } catch (error: any) {
      console.error('Error creating job alert:', error);
      addError('Failed to create job alert');
    }
  };

  // ============================================
  // SAVE/UNSAVE GIG
  // ============================================

  const toggleSaveJob = async (jobId: string) => {
    if (!user) {
      addError('Please sign in to save gigs');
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
        addSuccess('Gig removed from saved list');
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
        addSuccess('Gig saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved gig:', error);
      addError('Failed to update saved status');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // FILTER HANDLERS
  // ============================================

  const toggleFilter = (type: 'categories' | 'projectTypes' | 'experience' | 'duration', value: string) => {
    const setters = {
      categories: setSelectedCategories,
      projectTypes: setSelectedProjectTypes,
      experience: setSelectedExperience,
      duration: setSelectedDuration,
    };
    const states = {
      categories: selectedCategories,
      projectTypes: selectedProjectTypes,
      experience: selectedExperience,
      duration: selectedDuration,
    };

    const currentState = states[type];
    const setState = setters[type];

    if (currentState.includes(value)) {
      setState(currentState.filter(v => v !== value));
    } else {
      setState([...currentState, value]);
    }
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedProjectTypes([]);
    setSelectedExperience([]);
    setSelectedDuration([]);
    setIsRemoteOnly(false);
    setIsUrgentOnly(false);
    setIsFeaturedOnly(false);
    setSearchQuery('');
    setCurrentPage(1);
  };

  // ============================================
  // FILTERED & SORTED GIGS
  // ============================================

  const filteredGigs = useMemo(() => {
    return gigs.filter(gig => {
      // Search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          gig.title.toLowerCase().includes(query) ||
          gig.company.toLowerCase().includes(query) ||
          gig.description.toLowerCase().includes(query) ||
          gig.category.some(cat => cat.toLowerCase().includes(query)) ||
          gig.categoryArray.some(cat => cat.toLowerCase().includes(query)) ||
          gig.requiredSkills?.some(skill => skill.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // Quick Toggles
      if (isRemoteOnly && !gig.isRemote) return false;
      if (isUrgentOnly && !gig.isUrgent) return false;
      if (isFeaturedOnly && !gig.isFeatured) return false;

      // Categories - check both sources
      if (selectedCategories.length > 0) {
        const allCategories = [...gig.category, ...gig.categoryArray];
        const hasMatchingCategory = selectedCategories.some(cat =>
          allCategories.includes(cat)
        );
        if (!hasMatchingCategory) return false;
      }

      // Project Types
      if (selectedProjectTypes.length > 0) {
        if (!gig.projectType || !selectedProjectTypes.includes(gig.projectType)) return false;
      }

      // Experience Level
      if (selectedExperience.length > 0) {
        if (!gig.experienceLevel || !selectedExperience.includes(gig.experienceLevel)) return false;
      }

      // Duration
      if (selectedDuration.length > 0) {
        if (!selectedDuration.some(d => gig.duration?.includes(d) || false)) return false;
      }

      return true;
    });
  }, [gigs, searchQuery, isRemoteOnly, isUrgentOnly, isFeaturedOnly, selectedCategories, selectedProjectTypes, selectedExperience, selectedDuration]);

  const sortedGigs = useMemo(() => {
    return [...filteredGigs].sort((a, b) => {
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
        case 'urgent':
          return (b.isUrgent ? 1 : 0) - (a.isUrgent ? 1 : 0);
        case 'featured':
          return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
        case 'expiring':
          const aExpiry = a.expiresAt ? new Date(a.expiresAt).getTime() : Infinity;
          const bExpiry = b.expiresAt ? new Date(b.expiresAt).getTime() : Infinity;
          return aExpiry - bExpiry;
        default:
          return 0;
      }
    });
  }, [filteredGigs, sortBy, countryCode]);

  const activeFiltersCount = selectedCategories.length + selectedProjectTypes.length + selectedExperience.length + selectedDuration.length + (isRemoteOnly ? 1 : 0) + (isUrgentOnly ? 1 : 0) + (isFeaturedOnly ? 1 : 0);

  // ============================================
  // TRANSFORM GIG FOR JOB CARD
  // ============================================

  const transformGigForCard = (gig: OneTimeGig) => {
    return {
      id: gig.id,
      title: gig.title,
      slug: gig.slug,
      company: gig.company,
      companyLogo: gig.companyLogo || undefined,
      companySlug: gig.companyId,
      companyVerified: gig.companyVerified,
      location: gig.location || 'Remote',
      salary: gig.salary,
      salaryMin: gig.salaryMin,
      salaryMax: gig.salaryMax,
      salaryCurrency: gig.salaryCurrency,
      salaryType: gig.salaryType as 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task',
      postedAt: gig.postedAt,
      postedTime: gig.postedTime,
      type: 'one-time-gig' as const,
      category: gig.category,
      isFeatured: gig.isFeatured,
      isRemote: gig.isRemote,
      isUrgent: gig.isUrgent,
      experienceLevel: gig.experienceLevel,
      views: gig.views,
      applicationCount: gig.applicationCount,
      requiredSkills: gig.requiredSkills,
      countries: gig.countries,
      referralUrl: gig.referralUrl,
      applicationUrl: gig.applicationUrl,
      saved: savedJobs.has(gig.id),
      expiresAt: gig.expiresAt,
      estimatedApplicationTime: gig.estimatedTime,
      isAvailableInCountry: gig.isAvailableInCountry,
    };
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background pt-10 pb-12 md:pt-16 md:pb-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex flex-col items-start gap-4 max-w-3xl">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-12 w-96" />
              <Skeleton className="h-6 w-72" />
            </div>
          </div>
        </section>
        <section className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
      <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">

        {/* Hero Header */}
        <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background pt-10 pb-12 md:pt-16 md:pb-20">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl" />

          <div className="container relative mx-auto px-4 max-w-6xl">
            <div className="flex flex-col items-start gap-4 max-w-3xl">
              <Badge variant="outline" className="gap-1.5 py-1.5 px-4 text-sm font-medium rounded-full bg-primary/10 text-primary border-primary/20 backdrop-blur-sm">
                <Zap className="h-3.5 w-3.5 fill-primary" />
                <span>Paid Research & AI Training Micro-Tasks</span>
                {stats && stats.urgentCount > 0 && (
                  <Badge className="bg-rose-500/20 text-rose-500 border-rose-500/30 text-[9px]">
                    {stats.urgentCount} urgent
                  </Badge>
                )}
                {stats && stats.newToday > 0 && (
                  <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[9px]">
                    +{stats.newToday} new
                  </Badge>
                )}
              </Badge>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight font-heading">
                One-Time <span className="bg-gradient-to-r from-primary via-indigo-500 to-blue-600 bg-clip-text text-transparent">Gigs & Studies</span>
              </h1>

              <p className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-2xl">
                High-paying interviews, surveys, and expert tasks from top AI development platforms. Get paid for your domain knowledge in hours, not weeks.
              </p>

              {/* Popular Search Pills */}
              <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium">Quick filters:</span>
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
              <p className="text-xs text-muted-foreground/60 mt-1">
                Press <kbd className="px-1.5 py-0.5 rounded bg-muted/60 text-[10px] font-mono border border-border/50">Ctrl+K</kbd> to search
              </p>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        {stats && showStats && (
          <section className="border-b bg-muted/30">
            <div className="container mx-auto px-4 max-w-6xl py-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-x-0 md:divide-x divide-border/60 text-center">
                <div className="p-2 hover:bg-muted/50 rounded-xl transition-colors">
                  <div className="text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                    <BriefcaseIcon className="h-4 w-4 text-primary" />
                    {stats.total}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">Active Opportunities</div>
                </div>
                <div className="p-2 hover:bg-muted/50 rounded-xl transition-colors">
                  <div className="text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                    <DollarSignIcon className="h-4 w-4 text-emerald-500" />
                    ${stats.avgPayout}+
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">Average Payout</div>
                </div>
                <div className="p-2 hover:bg-muted/50 rounded-xl transition-colors">
                  <div className="text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                    <LayersIcon className="h-4 w-4 text-indigo-500" />
                    {stats.projectTypesCount} Types
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">Task Modalities</div>
                </div>
                <div className="p-2 hover:bg-muted/50 rounded-xl transition-colors">
                  <div className="text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                    <GlobeIcon className="h-4 w-4 text-blue-500" />
                    {Math.round((stats.remoteCount / stats.total) * 100)}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">Fully Remote</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Main Content Area */}
        <section className="container mx-auto px-4 py-8 max-w-6xl">
          {/* Filter Controls Bar */}
          <div className="sticky top-16 z-30 bg-background/80 backdrop-blur-md rounded-2xl border shadow-sm mb-6">
            <div className="p-3">
              <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search by title, domain, skills... (Ctrl+K)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-8 bg-muted/40 border-muted-foreground/20 focus-visible:ring-primary h-10 text-sm rounded-xl"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Filter Buttons & Layout Toggle */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    variant={filterOpen ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilterOpen(!filterOpen)}
                    className="hidden md:flex gap-2 h-10 rounded-xl"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    <span>Filters</span>
                    {activeFiltersCount > 0 && (
                      <Badge variant="secondary" className="ml-1 px-1.5 py-0.2 text-xs rounded-full">
                        {activeFiltersCount}
                      </Badge>
                    )}
                    <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', filterOpen && 'rotate-180')} />
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="md:hidden flex-1 gap-2 h-10 rounded-xl"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    <span>Filters</span>
                    {activeFiltersCount > 0 && (
                      <Badge variant="default" className="ml-1 px-1.5 py-0.2 text-xs rounded-full">
                        {activeFiltersCount}
                      </Badge>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      setIsRefreshing(true);
                      await fetchGigs();
                      addSuccess('Gigs refreshed');
                    }}
                    disabled={isRefreshing}
                    className="h-10 rounded-xl gap-1"
                  >
                    {isRefreshing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                  </Button>

                  <div className="flex items-center p-1 bg-muted/50 rounded-xl border">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={cn(
                        'p-1.5 rounded-lg transition-all',
                        viewMode === 'grid' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                      )}
                      aria-label="Grid view"
                    >
                      <Grid3x3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={cn(
                        'p-1.5 rounded-lg transition-all',
                        viewMode === 'list' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                      )}
                      aria-label="List view"
                    >
                      <List className="h-4 w-4" />
                    </button>
                  </div>

                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[140px] h-10 rounded-xl bg-muted/50 border-muted-foreground/20">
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
            </div>

            {/* Collapsible Filter Panel (Desktop) */}
            {filterOpen && (
              <div className="px-3 pb-4 pt-2 border-t animate-in fade-in-50 duration-200">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Category Filter */}
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                      Domain / Category
                    </label>
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                      {CATEGORIES.map(cat => {
                        const isSelected = selectedCategories.includes(cat.value);
                        return (
                          <button
                            key={cat.value}
                            onClick={() => toggleFilter('categories', cat.value)}
                            className={cn(
                              'px-2.5 py-1 rounded-lg text-xs font-medium transition-all border',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-background hover:bg-muted border-border text-muted-foreground'
                            )}
                          >
                            {cat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Project Type Filter */}
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                      Project Modality
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {PROJECT_TYPES.map(type => {
                        const isSelected = selectedProjectTypes.includes(type.value);
                        return (
                          <button
                            key={type.value}
                            onClick={() => toggleFilter('projectTypes', type.value)}
                            className={cn(
                              'px-2.5 py-1 rounded-lg text-xs font-medium transition-all border',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-background hover:bg-muted border-border text-muted-foreground'
                            )}
                          >
                            <span className="mr-1">{type.icon}</span>
                            {type.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Experience Filter */}
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                      Required Experience
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {EXPERIENCE_LEVELS.map(level => {
                        const isSelected = selectedExperience.includes(level.value);
                        return (
                          <button
                            key={level.value}
                            onClick={() => toggleFilter('experience', level.value)}
                            className={cn(
                              'px-2.5 py-1 rounded-lg text-xs font-medium transition-all border',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-background hover:bg-muted border-border text-muted-foreground'
                            )}
                          >
                            <span className="mr-1">{level.icon}</span>
                            {level.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Duration Filter */}
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                      Estimated Duration
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {DURATION_OPTIONS.map(dur => {
                        const isSelected = selectedDuration.includes(dur.value);
                        return (
                          <button
                            key={dur.value}
                            onClick={() => toggleFilter('duration', dur.value)}
                            className={cn(
                              'px-2.5 py-1 rounded-lg text-xs font-medium transition-all border',
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-background hover:bg-muted border-border text-muted-foreground'
                            )}
                          >
                            {dur.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Quick Toggles Row */}
                <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-border/40">
                  <Button
                    variant={isRemoteOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setIsRemoteOnly(!isRemoteOnly);
                      setCurrentPage(1);
                    }}
                    className="h-8 text-xs gap-1.5 rounded-lg"
                  >
                    <GlobeIcon className="h-3.5 w-3.5" />
                    Remote Only
                  </Button>
                  <Button
                    variant={isUrgentOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setIsUrgentOnly(!isUrgentOnly);
                      setCurrentPage(1);
                    }}
                    className="h-8 text-xs gap-1.5 rounded-lg"
                  >
                    <Flame className="h-3.5 w-3.5" />
                    Urgent
                  </Button>
                  <Button
                    variant={isFeaturedOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setIsFeaturedOnly(!isFeaturedOnly);
                      setCurrentPage(1);
                    }}
                    className="h-8 text-xs gap-1.5 rounded-lg"
                  >
                    <Star className="h-3.5 w-3.5" />
                    Featured
                  </Button>
                </div>

                {/* Clear All Actions */}
                {(activeFiltersCount > 0 || searchQuery) && (
                  <div className="flex justify-end pt-3 mt-3 border-t border-border/40">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="h-8 text-xs text-muted-foreground hover:text-destructive gap-1"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset all filters
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Active Filter Chips Bar */}
          {(activeFiltersCount > 0 || searchQuery) && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="text-xs text-muted-foreground font-medium">Active Filters:</span>

              {searchQuery && (
                <Badge variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                  Query: <span className="font-semibold">{searchQuery}</span>
                  <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => setSearchQuery('')} />
                </Badge>
              )}

              {isRemoteOnly && (
                <Badge variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                  <GlobeIcon className="h-3 w-3" /> Remote
                  <X className="h-3 w-3 cursor-pointer" onClick={() => { setIsRemoteOnly(false); setCurrentPage(1); }} />
                </Badge>
              )}

              {isUrgentOnly && (
                <Badge variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                  <Flame className="h-3 w-3" /> Urgent
                  <X className="h-3 w-3 cursor-pointer" onClick={() => { setIsUrgentOnly(false); setCurrentPage(1); }} />
                </Badge>
              )}

              {isFeaturedOnly && (
                <Badge variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                  <Star className="h-3 w-3" /> Featured
                  <X className="h-3 w-3 cursor-pointer" onClick={() => { setIsFeaturedOnly(false); setCurrentPage(1); }} />
                </Badge>
              )}

              {selectedCategories.map(cat => {
                const label = CATEGORIES.find(c => c.value === cat)?.label || cat;
                return (
                  <Badge key={cat} variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                    {label}
                    <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => toggleFilter('categories', cat)} />
                  </Badge>
                );
              })}

              {selectedProjectTypes.map(type => {
                const label = PROJECT_TYPES.find(t => t.value === type)?.label || type;
                return (
                  <Badge key={type} variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                    {label}
                    <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => toggleFilter('projectTypes', type)} />
                  </Badge>
                );
              })}

              {selectedExperience.map(exp => {
                const label = EXPERIENCE_LEVELS.find(e => e.value === exp)?.label || exp;
                return (
                  <Badge key={exp} variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                    {label}
                    <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => toggleFilter('experience', exp)} />
                  </Badge>
                );
              })}

              {selectedDuration.map(dur => {
                const label = DURATION_OPTIONS.find(d => d.value === dur)?.label || dur;
                return (
                  <Badge key={dur} variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                    {label}
                    <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => toggleFilter('duration', dur)} />
                  </Badge>
                );
              })}

              <button
                onClick={clearFilters}
                className="text-xs text-primary underline underline-offset-4 hover:text-primary/80 ml-1"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Country Detection Banner */}
          {countryCode && (
            <div className="flex items-center gap-2 mb-4 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20">
              <Globe className="h-3.5 w-3.5" />
              <span>Showing gigs available in <strong>{countryCode}</strong></span>
            </div>
          )}

          {/* Results Info */}
          <div className="flex items-center justify-between mb-4 px-1">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{sortedGigs.length}</span> verified gigs
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>Updated hourly</span>
            </div>
          </div>

          {/* Gig Cards Grid/List */}
          {sortedGigs.length > 0 ? (
            <div
              className={cn(
                'grid gap-4',
                viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              )}
            >
              {sortedGigs.map(gig => (
                <JobCard
                  key={gig.id}
                  job={transformGigForCard(gig)}
                  viewMode={viewMode}
                  onSave={() => toggleSaveJob(gig.id)}
                  onShare={() => handleShare(gig)}
                  onApply={() => handleApply(gig)}
                  onPreview={() => {
                    setPreviewGig(gig);
                    setIsPreviewOpen(true);
                    trackView(gig);
                  }}
                  onAlert={() => {
                    setSelectedGigForAlert(gig);
                    setIsAlertDialogOpen(true);
                  }}
                />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-16 px-4 rounded-2xl border bg-card/50 my-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                <Clock className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-2">No matching gigs found</h3>
              <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
                We couldn't find any one-time opportunities matching your filter criteria. Try resetting your active filters or query.
              </p>
              <Button variant="outline" onClick={clearFilters} className="rounded-xl gap-2">
                <RotateCcw className="h-4 w-4" />
                Reset All Filters
              </Button>
            </div>
          )}
        </section>

        {/* Mobile Filter Drawer / Sheet Modal */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end md:hidden animate-in fade-in-50">
            <div className="w-full max-w-xs bg-background h-full shadow-2xl flex flex-col p-6 overflow-y-auto">
              <div>
                <div className="flex items-center justify-between pb-4 border-b">
                  <h3 className="font-bold text-lg">Filter Gigs</h3>
                  <button
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-muted"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-6 mt-6">
                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">Quick Toggles</h4>
                    <div className="flex flex-col gap-2">
                      <Button
                        variant={isRemoteOnly ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => { setIsRemoteOnly(!isRemoteOnly); setCurrentPage(1); }}
                        className="justify-start gap-2"
                      >
                        <GlobeIcon className="h-4 w-4" /> Remote Only
                      </Button>
                      <Button
                        variant={isUrgentOnly ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => { setIsUrgentOnly(!isUrgentOnly); setCurrentPage(1); }}
                        className="justify-start gap-2"
                      >
                        <Flame className="h-4 w-4" /> Urgent Only
                      </Button>
                      <Button
                        variant={isFeaturedOnly ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => { setIsFeaturedOnly(!isFeaturedOnly); setCurrentPage(1); }}
                        className="justify-start gap-2"
                      >
                        <Star className="h-4 w-4" /> Featured Only
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">Categories</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {CATEGORIES.map(cat => (
                        <button
                          key={cat.value}
                          onClick={() => toggleFilter('categories', cat.value)}
                          className={cn(
                            'px-2.5 py-1 rounded-lg text-xs border font-medium',
                            selectedCategories.includes(cat.value)
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-background border-border text-muted-foreground'
                          )}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">Project Modality</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {PROJECT_TYPES.map(type => (
                        <button
                          key={type.value}
                          onClick={() => toggleFilter('projectTypes', type.value)}
                          className={cn(
                            'px-2.5 py-1 rounded-lg text-xs border font-medium',
                            selectedProjectTypes.includes(type.value)
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-background border-border text-muted-foreground'
                          )}
                        >
                          {type.icon} {type.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">Experience</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {EXPERIENCE_LEVELS.map(level => (
                        <button
                          key={level.value}
                          onClick={() => toggleFilter('experience', level.value)}
                          className={cn(
                            'px-2.5 py-1 rounded-lg text-xs border font-medium',
                            selectedExperience.includes(level.value)
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-background border-border text-muted-foreground'
                          )}
                        >
                          {level.icon} {level.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">Duration</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {DURATION_OPTIONS.map(dur => (
                        <button
                          key={dur.value}
                          onClick={() => toggleFilter('duration', dur.value)}
                          className={cn(
                            'px-2.5 py-1 rounded-lg text-xs border font-medium',
                            selectedDuration.includes(dur.value)
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-background border-border text-muted-foreground'
                          )}
                        >
                          {dur.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t flex gap-2">
                <Button variant="outline" onClick={clearFilters} className="flex-1 rounded-xl">
                  Reset
                </Button>
                <Button onClick={() => setIsMobileFilterOpen(false)} className="flex-1 rounded-xl">
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Gig Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            {previewGig && (
              <>
                <DialogHeader>
                  <DialogTitle>{previewGig.title}</DialogTitle>
                  <DialogDescription>
                    <div className="flex items-center gap-2 mt-1">
                      <Building2 className="h-4 w-4" />
                      {previewGig.company}
                      {previewGig.companyVerified && (
                        <BadgeCheck className="h-4 w-4 text-blue-500" />
                      )}
                    </div>
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Project Type</p>
                      <p>{previewGig.projectType || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Duration</p>
                      <p>{previewGig.duration || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Location</p>
                      <p>{previewGig.isRemote ? 'Remote' : previewGig.location || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Payment</p>
                      <p className="font-medium text-emerald-600 dark:text-emerald-400">
                        {previewGig.salary}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Posted</p>
                      <p>{previewGig.postedTime}</p>
                    </div>
                    {previewGig.estimatedTime && (
                      <div>
                        <p className="text-muted-foreground">Est. Time</p>
                        <p>~{previewGig.estimatedTime} minutes</p>
                      </div>
                    )}
                    {previewGig.description && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Description</p>
                        <p className="text-sm line-clamp-3">{previewGig.description}</p>
                      </div>
                    )}
                    {previewGig.countries && previewGig.countries.length > 0 && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Available In</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {previewGig.countries.map((country) => (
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
                    {previewGig.requiredSkills && previewGig.requiredSkills.length > 0 && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Required Skills</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {previewGig.requiredSkills.map((skill) => (
                            <Badge key={skill} variant="secondary">{skill}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {previewGig.referralUrl && (
                      <div className="col-span-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                          <Gift className="h-4 w-4" />
                          Applying through this link helps support our platform at no additional cost to you.
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      className="flex-1 gap-2"
                      onClick={() => {
                        handleApply(previewGig);
                        setIsPreviewOpen(false);
                      }}
                    >
                      <ExternalLink className="h-4 w-4" />
                      Apply Now
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => toggleSaveJob(previewGig.id)}
                      disabled={isSaving}
                    >
                      {savedJobs.has(previewGig.id) ? (
                        <>
                          <Bookmark className="h-4 w-4 fill-primary text-primary mr-2" />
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
                      onClick={() => handleShare(previewGig)}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedGigForAlert(previewGig);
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
              <DialogTitle>Share this gig</DialogTitle>
              <DialogDescription>
                Share {shareGig?.title} at {shareGig?.company} with your network
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={`${window.location.origin}/jobs/${shareGig?.slug}`}
                  readOnly
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard.writeText(`${window.location.origin}/jobs/${shareGig?.slug}`);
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
                      `https://twitter.com/intent/tweet?text=Check out this ${shareGig?.projectType} gig: ${shareGig?.title} at ${shareGig?.company}&url=${window.location.origin}/jobs/${shareGig?.slug}`,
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
                      `https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/jobs/${shareGig?.slug}`,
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
                      `mailto:?subject=${shareGig?.title} at ${shareGig?.company}&body=Check out this gig: ${window.location.origin}/jobs/${shareGig?.slug}`,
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
                Get notified when new gigs matching "{selectedGigForAlert?.title}" are posted.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">{selectedGigForAlert?.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedGigForAlert?.company}
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                We'll send you an email when new gigs match these criteria.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAlertDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedGigForAlert) {
                    createJobAlert(selectedGigForAlert);
                  }
                }}
              >
                Create Alert
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

// =============================================
// ✅ EXPORT WITH ERROR BOUNDARY
// =============================================

export default function OneTimeGigsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('One-time gigs page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <OneTimeGigsContent />
    </ErrorBoundary>
  );
}