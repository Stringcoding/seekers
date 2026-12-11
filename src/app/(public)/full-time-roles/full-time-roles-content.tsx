// src/app/(public)/full-time-roles/full-time-roles-content.tsx

'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Briefcase,
  Search,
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
  Users as UsersIcon,
  Briefcase as BriefcaseIcon,
  Building2 as Building2Icon,
  DollarSign as DollarSignIcon,
  Globe as GlobeIcon,
  Layers as LayersIcon,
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
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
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
  categoryArray: string[];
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
// SALARY HELPERS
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

const formatSalaryDisplay = (
  min: number | null,
  max: number | null,
  currency: string,
  salaryType?: string | null,
): string => {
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
// LOCAL SEEDED SHUFFLE
// =============================================

function seededHash(value: string, seed: number): number {
  let hash = (2166136261 ^ seed) >>> 0;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// =============================================
// CONTENT COMPONENT
// =============================================

function FullTimeRolesContent() {
  const { user } = useAuth();
  const { selectedCountry } = useCountry();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = createClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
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

  const fetchedRef = useRef(false);

  const ITEMS_PER_PAGE = 12;
  const countryCode = selectedCountry;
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
  // FETCH JOBS
  // ============================================

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);

    try {
      // 1. Fetch global settings for shuffle
      const { data: settings } = await supabase
        .from('site_settings')
        .select('job_arrangement, shuffle_seed')
        .eq('id', 1)
        .single();

      const globalArrangement = settings?.job_arrangement || 'latest';
      const shuffleSeed = settings?.shuffle_seed || 1;

      // 2. Build Query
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
            id, name, slug, logo_url, is_verified, countries_accepted, referral_program, headquarters, description
          )
        `, { count: 'exact' })
        .eq('employment_type', 'full-time')
        .eq('status', 'published')
        .eq('is_active', true)
        .is('deleted_at', null)
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

      if (debouncedSearch) {
        const searchTerm = debouncedSearch.trim();
        query = query.or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,companies.name.ilike.%${searchTerm}%,required_skills.cs.{${searchTerm}}`);
      }

      if (selectedExperience.length > 0) {
        query = query.in('experience_level', selectedExperience);
      }
      if (isRemoteOnly) query = query.eq('is_remote', true);
      if (isUrgentOnly) query = query.eq('is_urgent', true);
      if (isFeaturedOnly) query = query.eq('is_featured', true);

      // 3. Fetch data
      const { data, count, error } = await query;
      if (error) throw error;

      let jobsList = data || [];
      setTotalCount(count || 0);

      // 4. Apply Local Shuffle/Sort
      if (globalArrangement === 'random') {
        jobsList.sort((a, b) => seededHash(a.id, shuffleSeed) - seededHash(b.id, shuffleSeed));
      } else {
        switch (sortBy) {
          case 'salary-high': jobsList.sort((a, b) => (b.salary_max || 0) - (a.salary_max || 0)); break;
          case 'salary-low': jobsList.sort((a, b) => (a.salary_min || 0) - (b.salary_min || 0)); break;
          case 'popular': jobsList.sort((a, b) => (b.views_count || 0) - (a.views_count || 0)); break;
          case 'urgent': jobsList.sort((a, b) => (b.is_urgent ? 1 : 0) - (a.is_urgent ? 1 : 0)); break;
          case 'featured': jobsList.sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0)); break;
          case 'expiring': jobsList.sort((a, b) => new Date(a.expires_at || Infinity).getTime() - new Date(b.expires_at || Infinity).getTime()); break;
          default: jobsList.sort((a, b) => new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime());
        }
      }

      // 5. Apply Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const paginatedJobs = jobsList.slice(from, from + ITEMS_PER_PAGE);

      const jobsWithDetails = await Promise.all(
        paginatedJobs.map(async (job: any) => {
          const { data: catData } = await supabase
            .from('job_categories')
            .select(`categories ( name )`)
            .eq('job_id', job.id)
            .eq('categories.is_active', true);

          const categories = catData?.map((item: any) => item.categories?.name).filter(Boolean) || ['General'];
          const categoryArray = job.category || [];
          const company = job.companies || {};

          const salaryTypeMap: Record<string, 'yearly' | 'hourly' | 'monthly' | 'per-project' | 'per-task'> = {
            'yearly': 'yearly', 'hourly': 'hourly', 'monthly': 'monthly', 'per-project': 'per-project', 'per-task': 'per-task',
          };

          const expMap: Record<string, 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined> = {
            'entry': 'entry', 'mid': 'mid', 'senior': 'senior', 'lead': 'lead', 'director': 'director',
          };
          const experienceLevel = job.experience_level ? expMap[job.experience_level] : undefined;

          const salaryDisplay = formatSalaryDisplay(job.salary_min, job.salary_max, job.salary_currency || '$', job.salary_type);

          const postedDate = new Date(job.posted_at);
          const now = new Date();
          const diffMs = now.getTime() - postedDate.getTime();
          const diffMins = Math.floor(diffMs / 60000);
          let postedTime = 'Just now';
          if (diffMins >= 60) {
            const hours = Math.floor(diffMins / 60);
            postedTime = `${hours}h ago`;
            if (hours >= 24) postedTime = `${Math.floor(hours / 24)}d ago`;
          } else if (diffMins > 0) postedTime = `${diffMins}m ago`;

          const isAvailableInCountry = countryCode ?
            job.countries?.some((c: string) => c.toLowerCase() === countryCode.toLowerCase()) || false : false;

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
            postedTime,
            type: 'full-time' as const,
            category: categories,
            categoryArray,
            isFeatured: job.is_featured || false,
            isRemote: job.is_remote || false,
            isUrgent: job.is_urgent || false,
            experienceLevel,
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
            isAvailableInCountry,
          };
        })
      );

      setJobs(jobsWithDetails);

      // 6. Stats
      const total = jobsList.length;
      const featured = jobsList.filter(j => j.is_featured).length;
      const urgent = jobsList.filter(j => j.is_urgent).length;
      const remote = jobsList.filter(j => j.is_remote).length;
      const avgSalary = total > 0 ? Math.round(jobsList.reduce((sum, j) => sum + (j.salary_max || 0), 0) / total) : 0;
      
      const now = new Date();
      const expiringSoon = jobsList.filter(j => {
        if (!j.expires_at) return false;
        const diff = Math.floor((new Date(j.expires_at).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return diff <= 7 && diff >= 0;
      }).length;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const newToday = jobsList.filter(j => new Date(j.posted_at) >= today).length;

      setStats({ total, featured, urgent, remote, avgSalary, expiringSoon, newToday });

    } catch (error: any) {
      console.error('Error fetching full-time jobs:', error);
      addError(`Failed to load jobs: ${error.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, addError, debouncedSearch, selectedExperience, isRemoteOnly, isUrgentOnly, isFeaturedOnly, sortBy, currentPage, countryCode]);

  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      const timer = setTimeout(() => { fetchJobs(); }, 0);
      return () => clearTimeout(timer);
    }
  }, [fetchJobs]);

  useEffect(() => {
    if (!user || jobs.length === 0) return;
    const checkSaved = async () => {
      const jobIds = jobs.map(j => j.id);
      const { data, error } = await supabase.from('saved_jobs').select('job_id').eq('user_id', user.id).in('job_id', jobIds);
      if (error) return;
      setSavedJobs(new Set(data?.map(item => item.job_id) || []));
    };
    checkSaved();
  }, [user, jobs, supabase]);

  const trackView = async (job: Job) => {
    if (recentlyViewed.includes(job.id)) return;
    try {
      await supabase.from('user_activity').insert({
        user_id: user?.id || null, action_type: 'view', entity_type: 'job', entity_id: job.id,
        metadata: { source: 'full-time-roles', timestamp: new Date().toISOString(), country: countryCode },
      });
      setRecentlyViewed([job.id, ...recentlyViewed.filter(id => id !== job.id)].slice(0, 10));
    } catch (error) { console.warn('Failed to track view:', error); }
  };

  const trackReferralClick = async (job: Job) => {
    if (!job.referralUrl) return;
    try {
      await supabase.from('referral_clicks').insert({
        job_id: job.id, user_id: user?.id || null, country: countryCode || null,
        user_agent: navigator.userAgent, clicked_at: new Date().toISOString(),
      });
      addInfo('Applying via referral link - supports this platform');
    } catch (error) { console.warn('Failed to track referral click:', error); }
  };

  const handleApply = async (job: Job) => {
    try {
      await supabase.from('user_activity').insert({
        user_id: user?.id || null, action_type: 'application_click', entity_type: 'job', entity_id: job.id,
        metadata: { has_referral: !!job.referralUrl, url: job.referralUrl || job.applicationUrl, source: 'full-time-roles', timestamp: new Date().toISOString(), country: countryCode },
      });
      if (job.referralUrl) await trackReferralClick(job);
      const targetUrl = job.referralUrl || job.applicationUrl;
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
        addSuccess(`Opening application for ${job.title}`);
      } else { addError('No application URL available'); }
    } catch (error) { console.error('Error applying to job:', error); addError('Failed to open application'); }
  };

  const handleShare = async (job: Job) => {
    const url = `${window.location.origin}/jobs/${job.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: job.title, text: `Check out this ${job.type} role: ${job.title} at ${job.company}`, url });
      } else { setShareJob(job); setIsShareDialogOpen(true); }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Error sharing:', error);
        await navigator.clipboard.writeText(url);
        addSuccess('Job link copied to clipboard');
      }
    }
  };

  const createJobAlert = async (job: Job) => {
    if (!user) { addError('Please sign in to create job alerts'); return; }
    try {
      const { error } = await supabase.from('job_alerts').insert({
        user_id: user.id, keywords: [job.title, ...job.category, ...(job.requiredSkills || [])],
        categories: job.category, countries: job.countries || [], employment_types: [job.type],
        experience_levels: job.experienceLevel ? [job.experienceLevel] : [],
        salary_min: job.salaryMin || undefined, salary_max: job.salaryMax || undefined,
        salary_currency: job.salaryCurrency || 'USD', frequency: 'daily', is_active: true,
      });
      if (error) throw error;
      addSuccess(`Job alert created for "${job.title}"`);
      setIsAlertDialogOpen(false);
    } catch (error: any) { console.error('Error creating job alert:', error); addError('Failed to create job alert'); }
  };

  const toggleSaveJob = async (jobId: string) => {
    if (!user) { addError('Please sign in to save jobs'); return; }
    const isSaved = savedJobs.has(jobId);
    setIsSaving(true);
    try {
      if (isSaved) {
        const { error } = await supabase.from('saved_jobs').delete().eq('user_id', user.id).eq('job_id', jobId);
        if (error) throw error;
        setSavedJobs(prev => { const next = new Set(prev); next.delete(jobId); return next; });
        addSuccess('Job removed from saved list');
      } else {
        const { error } = await supabase.from('saved_jobs').insert({ user_id: user.id, job_id: jobId });
        if (error) throw error;
        setSavedJobs(prev => { const next = new Set(prev); next.add(jobId); return next; });
        addSuccess('Job saved successfully');
      }
    } catch (error: any) { console.error('Error toggling saved job:', error); addError('Failed to update saved status'); }
    finally { setIsSaving(false); }
  };

  const toggleFilter = (type: 'types' | 'categories' | 'experience', value: string) => {
    const setStateMap = { types: setSelectedTypes, categories: setSelectedCategories, experience: setSelectedExperience };
    const currentStateMap = { types: selectedTypes, categories: selectedCategories, experience: selectedExperience };
    const setState = setStateMap[type];
    const currentState = currentStateMap[type];
    if (currentState.includes(value)) { setState(currentState.filter((v) => v !== value)); } else { setState([...currentState, value]); }
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSelectedTypes(['full-time']); setSelectedCategories([]); setSelectedExperience([]);
    setIsRemoteOnly(false); setIsFeaturedOnly(false); setIsUrgentOnly(false);
    setSearchQuery(''); setSelectedSalaryRange([0, 250000]); setCurrentPage(1);
  };

  const activeFiltersCount =
    (selectedTypes.length > 0 && selectedTypes.length > 1 ? selectedTypes.length - 1 : 0) +
    selectedCategories.length + selectedExperience.length +
    (isRemoteOnly ? 1 : 0) + (isFeaturedOnly ? 1 : 0) + (isUrgentOnly ? 1 : 0) + (searchQuery ? 1 : 0);

  const transformJobForCard = (job: Job) => {
    return {
      id: job.id, title: job.title, slug: job.slug, company: job.company,
      companyLogo: job.companyLogo || undefined, companySlug: job.companySlug, companyVerified: job.companyVerified,
      location: job.location || 'Remote', salary: job.salary, salaryMin: job.salaryMin, salaryMax: job.salaryMax,
      salaryCurrency: job.salaryCurrency, salaryType: job.salaryType,
      postedAt: job.postedAt, postedTime: job.postedTime, type: job.type, category: job.category,
      isFeatured: job.isFeatured, isRemote: job.isRemote, isUrgent: job.isUrgent, experienceLevel: job.experienceLevel,
      views: undefined, // 🟢 REMOVED
      applicationCount: undefined, // 🟢 REMOVED
      requiredSkills: job.requiredSkills, countries: job.countries, referralUrl: job.referralUrl,
      applicationUrl: job.applicationUrl, saved: savedJobs.has(job.id), expiresAt: job.expiresAt,
      estimatedApplicationTime: job.estimatedApplicationTime, isAvailableInCountry: job.isAvailableInCountry,
    };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/5 to-transparent border-b border-border/40 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <Skeleton className="h-6 w-36 mx-auto rounded-full" />
              <Skeleton className="h-14 w-full max-w-lg mx-auto rounded-xl" />
              <Skeleton className="h-6 w-3/4 mx-auto rounded-lg" />
            </div>
          </div>
        </section>
        <section className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-3xl border border-border/40 shadow-xs" />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 transition-colors duration-300">
        {/* Ambient Glass Glow Background Effect */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[450px] bg-gradient-to-tr from-primary/15 via-blue-500/10 to-purple-500/5 rounded-full blur-[140px] opacity-70" />
          <div className="absolute top-1/3 -right-32 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 -left-32 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px]" />
        </div>

        {/* Enhanced Glass Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/15 via-primary/5 to-transparent border-b border-border/40 py-16 md:py-24 backdrop-blur-md">
          <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/25 text-xs font-semibold mb-6 shadow-sm backdrop-blur-xl animate-fade-in">
                <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                <span>{jobs.length}+ Verified Full-Time Opportunities</span>
                {stats?.urgent > 0 && (
                  <Badge className="bg-rose-500/20 text-rose-500 border-rose-500/30 text-[10px] px-2 py-0.5 ml-1">
                    {stats.urgent} urgent
                  </Badge>
                )}
                {stats?.newToday > 0 && (
                  <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] px-2 py-0.5">
                    +{stats.newToday} today
                  </Badge>
                )}
              </div>

              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 font-heading leading-tight">
                Full-Time <span className="bg-gradient-to-r from-primary via-primary/80 to-blue-600 bg-clip-text text-transparent">AI Careers</span>
              </h1>

              <p className="text-muted-foreground text-base md:text-xl leading-relaxed max-w-2xl mx-auto font-normal">
                Discover permanent, high-impact roles in AI training, advanced prompt engineering, and core machine learning at leading global enterprises.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 mt-8 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground/80 flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-amber-500" /> Trending:
                </span>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    onClick={() => { setSearchQuery(term); setCurrentPage(1); }}
                    className="px-3 py-1.5 rounded-full bg-card/60 hover:bg-card border border-border/70 hover:border-primary/50 text-foreground transition-all duration-200 shadow-2xs hover:shadow-sm"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <div className="mt-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground/70 px-3 py-1 rounded-md bg-muted/40 border border-border/30">
                <span>Quick search</span>
                <kbd className="px-1.5 py-0.5 rounded bg-card text-[10px] font-mono border border-border/60 shadow-2xs">Ctrl + K</kbd>
              </div>
            </div>
          </div>
        </section>

        {/* Enterprise Stats Bar */}
        {stats && showStats && (
          <section className="border-b border-border/40 bg-card/40 backdrop-blur-xl">
            <div className="container mx-auto px-4 py-4">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-center divide-x-0 md:divide-x divide-border/50">
                <div className="p-2 hover:bg-card/80 rounded-xl transition-all duration-200">
                  <div className="text-base font-bold text-foreground flex items-center justify-center gap-1.5">
                    <BriefcaseIcon className="h-4 w-4 text-primary" /> {stats.total}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Total Positions</div>
                </div>
                <div className="p-2 hover:bg-card/80 rounded-xl transition-all duration-200">
                  <div className="text-base font-bold text-amber-500 flex items-center justify-center gap-1.5">
                    <Star className="h-4 w-4 fill-amber-500" /> {stats.featured}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Featured Roles</div>
                </div>
                <div className="p-2 hover:bg-card/80 rounded-xl transition-all duration-200">
                  <div className="text-base font-bold text-rose-500 flex items-center justify-center gap-1.5">
                    <Flame className="h-4 w-4" /> {stats.urgent}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Urgent Hiring</div>
                </div>
                <div className="p-2 hover:bg-card/80 rounded-xl transition-all duration-200">
                  <div className="text-base font-bold text-emerald-500 flex items-center justify-center gap-1.5">
                    <GlobeIcon className="h-4 w-4" /> {stats.remote}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Remote Global</div>
                </div>
                <div className="p-2 hover:bg-card/80 rounded-xl transition-all duration-200">
                  <div className="text-base font-bold text-blue-500 flex items-center justify-center gap-1.5">
                    <DollarSignIcon className="h-4 w-4" /> ${stats.avgSalary?.toLocaleString()}+
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Average Salary</div>
                </div>
                <div className="p-2 hover:bg-card/80 rounded-xl transition-all duration-200">
                  <div className="text-base font-bold text-purple-500 flex items-center justify-center gap-1.5">
                    <EyeIcon className="h-4 w-4" /> {stats.totalViews?.toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Total Views</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Sticky Control & Search Bar */}
        <section className="sticky top-16 z-40 bg-background/80 backdrop-blur-xl border-b border-border/60 transition-all duration-300 shadow-xs">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search by job title, company name, required skills... (Ctrl+K)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-11 pr-10 h-12 bg-card/60 hover:bg-card focus:bg-background border-border/80 focus:border-primary transition-all text-sm rounded-xl shadow-2xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/85 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="hidden lg:flex items-center gap-1.5 border-r border-border/60 pr-3">
                  <Button
                    variant={isRemoteOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => { setIsRemoteOnly(!isRemoteOnly); setCurrentPage(1); }}
                    className={cn('h-10 text-xs rounded-xl gap-1.5 transition-all duration-200', isRemoteOnly ? 'shadow-sm' : 'bg-card/60 hover:bg-card border-border/70')}
                  >
                    <GlobeIcon className="h-3.5 w-3.5" /> Remote
                  </Button>
                  <Button
                    variant={isFeaturedOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => { setIsFeaturedOnly(!isFeaturedOnly); setCurrentPage(1); }}
                    className={cn('h-10 text-xs rounded-xl gap-1.5 transition-all duration-200', isFeaturedOnly ? 'shadow-sm' : 'bg-card/60 hover:bg-card border-border/70')}
                  >
                    <Star className="h-3.5 w-3.5" /> Featured
                  </Button>
                  <Button
                    variant={isUrgentOnly ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => { setIsUrgentOnly(!isUrgentOnly); setCurrentPage(1); }}
                    className={cn('h-10 text-xs rounded-xl gap-1.5 transition-all duration-200', isUrgentOnly ? 'shadow-sm' : 'bg-card/60 hover:bg-card border-border/70')}
                  >
                    <Flame className="h-3.5 w-3.5 text-amber-500" /> Urgent
                  </Button>
                </div>

                <Button
                  variant={filterOpen || activeFiltersCount > 0 ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterOpen(!filterOpen)}
                  className={cn('hidden md:inline-flex items-center gap-2 h-10 px-4 rounded-xl transition-all duration-200', !(filterOpen || activeFiltersCount > 0) && 'bg-card/60 hover:bg-card border-border/70')}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Filters</span>
                  {activeFiltersCount > 0 && (<Badge variant="secondary" className="ml-1 px-1.5 py-0.2 text-xs font-bold shadow-2xs">{activeFiltersCount}</Badge>)}
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-300', filterOpen && 'rotate-180')} />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => { setIsRefreshing(true); await fetchJobs(); addSuccess('Jobs refreshed'); }}
                  disabled={isRefreshing}
                  className="h-10 w-10 p-0 rounded-xl bg-card/60 hover:bg-card border-border/70 transition-all duration-200 flex items-center justify-center"
                >
                  {isRefreshing ? (<Loader2 className="h-4 w-4 animate-spin text-primary" />) : (<RefreshCw className="h-4 w-4" />)}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="md:hidden flex-1 h-10 flex items-center justify-center gap-2 rounded-xl bg-card/60 border-border/70"
                >
                  <SlidersHorizontal className="h-4 w-4" /><span>Filters</span>
                  {activeFiltersCount > 0 && (<Badge variant="default" className="px-1.5 py-0.2 text-xs">{activeFiltersCount}</Badge>)}
                </Button>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[150px] h-10 rounded-xl bg-card/60 hover:bg-card border-border/70 text-xs font-medium shadow-2xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-border/80 shadow-xl backdrop-blur-2xl">
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value} className="text-xs py-2.5">
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {filterOpen && (
              <div className="mt-4 p-6 bg-card/90 backdrop-blur-2xl rounded-2xl border border-border/80 shadow-2xl animate-in fade-in-50 slide-in-from-top-3 duration-300">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-primary" /> Employment Type
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {JOB_TYPES.map((type) => {
                        const isSelected = selectedTypes.includes(type.value);
                        return (
                          <button
                            key={type.value}
                            onClick={() => toggleFilter('types', type.value)}
                            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200', isSelected ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-background/60 hover:bg-muted/80 text-muted-foreground hover:text-foreground border-border/70')}
                          >
                            <span className="mr-1.5">{type.icon}</span>{type.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5 text-blue-500" /> Specialization
                    </h4>
                    <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                      {CATEGORIES.map((cat) => {
                        const isSelected = selectedCategories.includes(cat);
                        return (
                          <button
                            key={cat}
                            onClick={() => toggleFilter('categories', cat)}
                            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200', isSelected ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-background/60 hover:bg-muted/80 text-muted-foreground hover:text-foreground border-border/70')}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                      <Award className="h-3.5 w-3.5 text-amber-500" /> Experience Level
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {EXPERIENCE_LEVELS.map((level) => {
                        const isSelected = selectedExperience.includes(level.value);
                        return (
                          <button
                            key={level.value}
                            onClick={() => toggleFilter('experience', level.value)}
                            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200', isSelected ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-background/60 hover:bg-muted/80 text-muted-foreground hover:text-foreground border-border/70')}
                          >
                            <span className="mr-1.5">{level.icon}</span>{level.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                      <DollarSign className="h-3.5 w-3.5 text-emerald-500" /> Salary Range ($/yr)
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Input type="number" value={selectedSalaryRange[0]} onChange={(e) => setSelectedSalaryRange([Number(e.target.value), selectedSalaryRange[1]])} className="h-9 text-xs rounded-lg bg-background/60 border-border/70" placeholder="Min" />
                        <span className="text-xs text-muted-foreground font-medium">to</span>
                        <Input type="number" value={selectedSalaryRange[1]} onChange={(e) => setSelectedSalaryRange([selectedSalaryRange[0], Number(e.target.value)])} className="h-9 text-xs rounded-lg bg-background/60 border-border/70" placeholder="Max" />
                      </div>
                      <div className="flex justify-between text-[11px] text-muted-foreground font-mono">
                        <span>${selectedSalaryRange[0].toLocaleString()}</span>
                        <span>${selectedSalaryRange[1].toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {activeFiltersCount > 0 && (
                  <div className="flex justify-end items-center mt-6 pt-4 border-t border-border/50">
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-muted-foreground hover:text-destructive gap-1.5 h-9 rounded-lg">
                      <RotateCcw className="h-3.5 w-3.5" /> Reset all filters
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {countryCode && (
          <div className="container mx-auto px-4 pt-4">
            <div className="flex items-center gap-2.5 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-4 py-3 rounded-xl border border-emerald-500/20 backdrop-blur-md">
              <Globe className="h-4 w-4" />
              <span>Showing roles optimized for your location: <strong className="font-semibold underline underline-offset-2">{countryCode}</strong></span>
            </div>
          </div>
        )}

        {activeFiltersCount > 0 && (
          <div className="container mx-auto px-4 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground font-medium mr-1">Active Filters:</span>

              {isRemoteOnly && (<Badge variant="secondary" className="gap-1.5 pr-1.5 text-xs py-1 px-2.5 rounded-lg bg-card border border-border/70"><GlobeIcon className="h-3 w-3 text-emerald-500" /> Remote<button onClick={() => { setIsRemoteOnly(false); setCurrentPage(1); }} className="hover:text-destructive ml-1"><X className="h-3 w-3" /></button></Badge>)}
              {isFeaturedOnly && (<Badge variant="secondary" className="gap-1.5 pr-1.5 text-xs py-1 px-2.5 rounded-lg bg-card border border-border/70"><Star className="h-3 w-3 text-amber-500" /> Featured<button onClick={() => { setIsFeaturedOnly(false); setCurrentPage(1); }} className="hover:text-destructive ml-1"><X className="h-3 w-3" /></button></Badge>)}
              {isUrgentOnly && (<Badge variant="secondary" className="gap-1.5 pr-1.5 text-xs py-1 px-2.5 rounded-lg bg-card border border-border/70"><Flame className="h-3 w-3 text-rose-500" /> Urgent<button onClick={() => { setIsUrgentOnly(false); setCurrentPage(1); }} className="hover:text-destructive ml-1"><X className="h-3 w-3" /></button></Badge>)}

              {selectedTypes.map((type) => {
                if (type === 'full-time' && selectedTypes.length === 1) return null;
                const label = JOB_TYPES.find((t) => t.value === type)?.label || type;
                return (<Badge key={type} variant="secondary" className="gap-1.5 pr-1.5 text-xs py-1 px-2.5 rounded-lg bg-card border border-border/70">{label}<button onClick={() => toggleFilter('types', type)} className="hover:text-destructive ml-1"><X className="h-3 w-3" /></button></Badge>);
              })}
              {selectedCategories.map((cat) => (<Badge key={cat} variant="secondary" className="gap-1.5 pr-1.5 text-xs py-1 px-2.5 rounded-lg bg-card border border-border/70">{cat}<button onClick={() => toggleFilter('categories', cat)} className="hover:text-destructive ml-1"><X className="h-3 w-3" /></button></Badge>))}
              {selectedExperience.map((exp) => (<Badge key={exp} variant="secondary" className="gap-1.5 pr-1.5 text-xs py-1 px-2.5 rounded-lg bg-card border border-border/70">{EXPERIENCE_LEVELS.find((e) => e.value === exp)?.label || exp}<button onClick={() => toggleFilter('experience', exp)} className="hover:text-destructive ml-1"><X className="h-3 w-3" /></button></Badge>))}
              {searchQuery && (<Badge variant="secondary" className="gap-1.5 pr-1.5 text-xs py-1 px-2.5 rounded-lg bg-card border border-border/70">&quot;{searchQuery}&quot;<button onClick={() => setSearchQuery('')} className="hover:text-destructive ml-1"><X className="h-3 w-3" /></button></Badge>)}

              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-7 px-3 text-muted-foreground hover:text-foreground rounded-lg">
                Clear All
              </Button>
            </div>
          </div>
        )}

        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground font-medium">
              Showing <span className="font-bold text-foreground">{jobs.length}</span> full-time opportunity{jobs.length === 1 ? '' : 'ies'}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium bg-card/60 px-3 py-1.5 rounded-lg border border-border/50">
              <Clock className="h-3.5 w-3.5 text-primary" /><span>Synced live</span>
            </div>
          </div>

          {jobs.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {jobs.map((job) => (
                <div key={job.id} className="transition-all duration-300 hover:-translate-y-0.5">
                  <JobCard
                    job={transformJobForCard(job)}
                    viewMode="list"
                    onSave={() => toggleSaveJob(job.id)}
                    onShare={() => handleShare(job)}
                    onApply={() => handleApply(job)}
                    onAlert={() => { setSelectedJobForAlert(job); setIsAlertDialogOpen(true); }}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 px-4 bg-card/40 backdrop-blur-xl rounded-3xl border border-dashed border-border/80 my-8 shadow-sm">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-5 text-primary shadow-inner">
                <Briefcase className="h-10 w-10 animate-bounce" />
              </div>
              <h3 className="text-2xl font-bold tracking-tight mb-2 font-heading">No matching positions found</h3>
              <p className="text-muted-foreground text-sm max-w-md mx-auto mb-8 leading-relaxed">
                We couldn&apos;t find any full-time roles matching your exact search parameters. Try broadening your filter selection or search keywords.
              </p>
              <Button variant="default" onClick={clearFilters} className="gap-2 rounded-xl px-6 shadow-md">
                <RotateCcw className="h-4 w-4" /> Reset All Filters
              </Button>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-12 flex justify-center">
              <div className="flex items-center gap-2 p-1.5 bg-card/60 backdrop-blur-xl rounded-2xl border border-border/80 shadow-md">
                <Button variant="ghost" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="rounded-xl text-xs h-9 px-4 font-medium">Previous</Button>
                <div className="flex items-center gap-1 px-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) pageNum = i + 1;
                    else if (currentPage <= 3) pageNum = i + 1;
                    else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                    else pageNum = currentPage - 2 + i;
                    return (
                      <Button key={pageNum} variant={currentPage === pageNum ? 'default' : 'ghost'} size="sm" onClick={() => setCurrentPage(pageNum)} className={cn('w-9 h-9 rounded-xl text-xs font-bold transition-all duration-200', currentPage === pageNum ? 'shadow-md scale-105' : 'text-muted-foreground hover:text-foreground')}>{pageNum}</Button>
                    );
                  })}
                </div>
                <Button variant="ghost" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="rounded-xl text-xs h-9 px-4 font-medium">Next</Button>
              </div>
            </div>
          )}

          <section className="mt-20 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/70 text-center hover:border-primary/50 transition-all duration-300 hover:shadow-xl group">
              <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-inner"><DollarSign className="h-6 w-6" /></div>
              <div className="text-3xl font-extrabold tracking-tight font-heading">${stats?.avgSalary?.toLocaleString() || 0}+</div>
              <div className="text-xs text-muted-foreground mt-1 font-medium">Average Annual Compensation</div>
            </div>

            <div className="p-6 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/70 text-center hover:border-emerald-500/50 transition-all duration-300 hover:shadow-xl group">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-inner"><Users className="h-6 w-6" /></div>
              <div className="text-3xl font-extrabold tracking-tight font-heading">{stats?.remote || 0}%</div>
              <div className="text-xs text-muted-foreground mt-1 font-medium">Remote Flexibility</div>
            </div>

            <div className="p-6 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/70 text-center hover:border-amber-500/50 transition-all duration-300 hover:shadow-xl group">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-inner"><Building2 className="h-6 w-6" /></div>
              <div className="text-3xl font-extrabold tracking-tight font-heading">Top Tier</div>
              <div className="text-xs text-muted-foreground mt-1 font-medium">Vetted AI Enterprises</div>
            </div>

            <div className="p-6 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/70 text-center hover:border-sky-500/50 transition-all duration-300 hover:shadow-xl group">
              <div className="w-12 h-12 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-inner"><Award className="h-6 w-6" /></div>
              <div className="text-3xl font-extrabold tracking-tight font-heading">Direct</div>
              <div className="text-xs text-muted-foreground mt-1 font-medium">Fast-track Applications</div>
            </div>
          </section>
        </main>

        {/* Job Preview Dialog - REMOVED */}

        {/* Share Dialog */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent className="rounded-3xl border border-border/80 bg-card/95 backdrop-blur-2xl shadow-2xl p-6">
            <DialogHeader className="space-y-1.5">
              <DialogTitle className="text-lg font-bold font-heading">Share this role</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">Share {shareJob?.title} at {shareJob?.company} with your professional network</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="flex gap-2">
                <Input value={`${window.location.origin}/jobs/${shareJob?.slug}`} readOnly className="flex-1 rounded-xl h-10 text-xs bg-muted/50 font-mono" />
                <Button variant="outline" className="rounded-xl h-10 px-4" onClick={async () => { await navigator.clipboard.writeText(`${window.location.origin}/jobs/${shareJob?.slug}`); addSuccess('Link copied to clipboard'); setIsShareDialogOpen(false); }}><Copy className="h-4 w-4" /></Button>
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1 gap-2 rounded-xl h-10 text-xs bg-background/60" onClick={() => { window.open(`https://twitter.com/intent/tweet?text=Check out this ${shareJob?.type} role: ${shareJob?.title} at ${shareJob?.company}&url=${window.location.origin}/jobs/${shareJob?.slug}`, '_blank'); }}><FaTwitter className="h-4 w-4 text-sky-500" /> Twitter</Button>
                <Button variant="outline" className="flex-1 gap-2 rounded-xl h-10 text-xs bg-background/60" onClick={() => { window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/jobs/${shareJob?.slug}`, '_blank'); }}><FaLinkedin className="h-4 w-4 text-blue-600" /> LinkedIn</Button>
                <Button variant="outline" className="flex-1 gap-2 rounded-xl h-10 text-xs bg-background/60" onClick={() => { window.open(`mailto:?subject=${shareJob?.title} at ${shareJob?.company}&body=Check out this job: ${window.location.origin}/jobs/${shareJob?.slug}`, '_blank'); }}><Mail className="h-4 w-4 text-primary" /> Email</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Job Alert Dialog */}
        <Dialog open={isAlertDialogOpen} onOpenChange={setIsAlertDialogOpen}>
          <DialogContent className="rounded-3xl border border-border/80 bg-card/95 backdrop-blur-2xl shadow-2xl p-6">
            <DialogHeader className="space-y-1.5">
              <DialogTitle className="text-lg font-bold font-heading">Create Job Alert</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">Get instant notifications when new roles matching &quot;{selectedJobForAlert?.title}&quot; are published.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="p-4 bg-muted/40 rounded-2xl border border-border/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0"><Bell className="h-5 w-5" /></div>
                  <div className="overflow-hidden"><p className="font-semibold text-sm truncate">{selectedJobForAlert?.title}</p><p className="text-xs text-muted-foreground truncate">{selectedJobForAlert?.company}</p></div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">We will send you instant email updates whenever similar full-time opportunities open up.</p>
            </div>
            <DialogFooter className="gap-2 pt-4 border-t border-border/60">
              <Button variant="outline" onClick={() => setIsAlertDialogOpen(false)} className="rounded-xl h-10 px-5">Cancel</Button>
              <Button className="rounded-xl h-10 px-6 font-bold shadow-md" onClick={() => { if (selectedJobForAlert) { createJobAlert(selectedJobForAlert); } }}>Create Alert</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Mobile Filter Drawer */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in" onClick={() => setIsMobileFilterOpen(false)}>
            <div className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-card backdrop-blur-3xl rounded-t-3xl border-t border-border/80 shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-bottom duration-300" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-border/60">
                <h3 className="font-bold text-base font-heading flex items-center gap-2"><SlidersHorizontal className="h-4 w-4 text-primary" /> Filter Roles</h3>
                <button onClick={() => setIsMobileFilterOpen(false)} className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground bg-muted/50 transition-colors"><X className="h-5 w-5" /></button>
              </div>
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Quick Filters</h4>
                  <div className="flex flex-wrap gap-2">
                    <Button variant={isRemoteOnly ? 'default' : 'outline'} size="sm" onClick={() => { setIsRemoteOnly(!isRemoteOnly); setCurrentPage(1); }} className="text-xs gap-1.5 rounded-xl h-9"><GlobeIcon className="h-3.5 w-3.5" /> Remote</Button>
                    <Button variant={isFeaturedOnly ? 'default' : 'outline'} size="sm" onClick={() => { setIsFeaturedOnly(!isFeaturedOnly); setCurrentPage(1); }} className="text-xs gap-1.5 rounded-xl h-9"><Star className="h-3.5 w-3.5" /> Featured</Button>
                    <Button variant={isUrgentOnly ? 'default' : 'outline'} size="sm" onClick={() => { setIsUrgentOnly(!isUrgentOnly); setCurrentPage(1); }} className="text-xs gap-1.5 rounded-xl h-9"><Flame className="h-3.5 w-3.5" /> Urgent</Button>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Employment Type</h4>
                  <div className="flex flex-wrap gap-2">
                    {JOB_TYPES.map((type) => (<button key={type.value} onClick={() => toggleFilter('types', type.value)} className={cn('px-3.5 py-2 rounded-xl text-xs font-medium border transition-all', selectedTypes.includes(type.value) ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-background/60 border-border/70 text-muted-foreground')}><span className="mr-1.5">{type.icon}</span>{type.label}</button>))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Specialization</h4>
                  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
                    {CATEGORIES.map((cat) => (<button key={cat} onClick={() => toggleFilter('categories', cat)} className={cn('px-3.5 py-2 rounded-xl text-xs font-medium border transition-all', selectedCategories.includes(cat) ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-background/60 border-border/70 text-muted-foreground')}>{cat}</button>))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Experience Level</h4>
                  <div className="flex flex-wrap gap-2">
                    {EXPERIENCE_LEVELS.map((level) => (<button key={level.value} onClick={() => toggleFilter('experience', level.value)} className={cn('px-3.5 py-2 rounded-xl text-xs font-medium border transition-all', selectedExperience.includes(level.value) ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-background/60 border-border/70 text-muted-foreground')}><span className="mr-1.5">{level.icon}</span>{level.label}</button>))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Salary Range ($/yr)</h4>
                  <div className="flex items-center gap-2">
                    <Input type="number" value={selectedSalaryRange[0]} onChange={(e) => setSelectedSalaryRange([Number(e.target.value), selectedSalaryRange[1]])} className="h-10 text-xs rounded-xl bg-background/60 border-border/70" placeholder="Min" />
                    <span className="text-xs text-muted-foreground font-medium">to</span>
                    <Input type="number" value={selectedSalaryRange[1]} onChange={(e) => setSelectedSalaryRange([selectedSalaryRange[0], Number(e.target.value)])} className="h-10 text-xs rounded-xl bg-background/60 border-border/70" placeholder="Max" />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-6 mt-6 border-t border-border/60">
                <Button variant="outline" onClick={clearFilters} className="flex-1 rounded-xl h-11">Reset All</Button>
                <Button onClick={() => setIsMobileFilterOpen(false)} className="flex-1 rounded-xl h-11 font-bold shadow-md">Show Results</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}

// =============================================
// EXPORT — kept ErrorBoundary wrapping
// =============================================

export default function FullTimeRolesContentWrapper() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Full-time roles page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <FullTimeRolesContent />
    </ErrorBoundary>
  );
}
