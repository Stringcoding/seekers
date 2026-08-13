// src/app/(public)/jobs/[slug]/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Users,
  Eye,
  Share2,
  Bookmark,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Copy,
  Check,
  Zap,
  Brain,
  Code2,
  ExternalLink,
  Building2,
  Globe,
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
  Tag,
  AlertCircle,
  HelpCircle,
  Info,
  PlusCircle,
  MinusCircle,
  ChevronDown,
  ChevronUp,
  Link as LinkIcon,
  Mail,
  Phone,
  UsersRound,
  BriefcaseBusiness,
  Coins,
  CalendarDays,
  Hourglass,
  TrendingUp,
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
  CalendarDays as CalendarDaysIcon,
  Hourglass as HourglassIcon,
  Sparkle as SparkleIcon,
  Crown as CrownIcon,
  Flame as FlameIcon,
  FileText,
  Loader2,
  Bell,
  BellOff,
  Gift,
  Calendar,
  Hash,
  User,
  MoreVertical,
} from 'lucide-react';

import { FaTwitter, FaLinkedin, FaFacebook } from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
import JobSaveButton from '@/components/jobs/job-save-button';
import { isJobEligibleForCountry, getJobEligibilityBadges, formatCountryDisplay } from '@/lib/utils/country';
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// ✅ FIX: Simple analytics helpers (no external dependency)
// ============================================

// Simple tracking functions that won't break anything
const trackJobView = async (params: any) => {
  console.log('📊 [Analytics] Job view tracked:', params?.jobId);
  return { success: true, eventId: 'mock-' + Date.now() };
};

const trackApplication = async (params: any) => {
  console.log('📊 [Analytics] Application tracked:', params?.jobId);
  return { success: true, eventId: 'mock-' + Date.now() };
};

// ============================================
// TYPES
// ============================================

interface Job {
  id: string;
  title: string;
  slug: string;
  description: string;
  requirements: string;
  responsibilities: string;
  benefits: string;
  location: string | null;
  is_remote: boolean;
  is_worldwide: boolean;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;
  experience_level: string | null;
  is_featured: boolean;
  is_urgent: boolean;
  posted_at: string;
  views: number;
  application_count: number;
  countries: string[];
  required_skills: string[];
  referral_url: string | null;
  application_url: string | null;
  expires_at: string | null;
  application_deadline: string | null;
  estimated_application_time: number | null;
  project_type: string | null;
  duration: string | null;
  payment_type: string | null;
  reference_id: string | null;
  posted_by: string | null;
  category_array: string[];
  status: string | null;
  company: {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
    description: string | null;
    website_url: string | null;
    is_verified: boolean;
    headquarters: string | null;
    company_size: string | null;
    founded_year: number | null;
    countries_accepted: string[];
    referral_program: string | null;
  } | null;
  categories: string[];
}

interface RelatedJob {
  id: string;
  title: string;
  slug: string;
  company: string;
  description: string | null;
  salary: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;
  is_remote: boolean;
  is_worldwide: boolean;
  employment_type: string;
  is_featured: boolean;
  posted_at: string;
  application_count: number;
  categories: string[];
  countries: string[];
}

interface ActivityLog {
  action_type: string;
  created_at: string;
}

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

const getSalaryTypeLabel = (type?: string | null): string => {
  if (!type) return '';
  return SALARY_TYPE_LABELS[type] || '';
};

const formatSalaryDisplay = (job: Job | null) => {
  if (!job) return 'Competitive';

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

const formatRelatedSalary = (job: RelatedJob) => {
  if (job.salary) return job.salary;

  let salaryDisplay = 'Competitive';
  if (job.salary_min && job.salary_max) {
    const currency = job.salary_currency || '$';
    salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
  } else if (job.salary_min) {
    const currency = job.salary_currency || '$';
    salaryDisplay = `${currency}${job.salary_min.toLocaleString()}+`;
  }

  const suffix = getSalaryTypeLabel(job.salary_type);
  return suffix ? `${salaryDisplay} ${suffix}` : salaryDisplay;
};

// ============================================
// CONTENT COMPONENT
// ============================================

function JobDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const { selectedCountry, isWorldwide: userIsWorldwide } = useCountry();
  const supabase = createClient();
  const slug = params.slug as string;

  const [job, setJob] = useState<Job | null>(null);
  const [relatedJobs, setRelatedJobs] = useState<RelatedJob[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [isSavedLoading, setIsSavedLoading] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showAlertDialog, setShowAlertDialog] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isAlertCreated, setIsAlertCreated] = useState(false);
  const [skillMatchScore, setSkillMatchScore] = useState<number | null>(null);
  const [viewTracked, setViewTracked] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [isReporting, setIsReporting] = useState(false);
  const [eligibilityBadges, setEligibilityBadges] = useState<{ code: string; name: string; flag: string }[]>([]);
  const [isEligible, setIsEligible] = useState(false);

  // Use a stable current date reference
  const currentDate = useMemo(() => new Date(), []);

  // Determine user's country for eligibility
  const userCountry = userIsWorldwide ? 'WW' : selectedCountry;

  // Helper functions with stable date
  const getTimeAgo = useCallback((dateString: string) => {
    const diff = Math.floor((currentDate.getTime() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [currentDate]);

  const getDaysUntil = useCallback((dateString: string | null) => {
    if (!dateString) return null;
    const diff = Math.ceil((new Date(dateString).getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  }, [currentDate]);

  const isExpired = useCallback((expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < currentDate;
  }, [currentDate]);

  const isExpiringSoon = useCallback((expiresAt: string | null) => {
    if (!expiresAt) return false;
    const diff = Math.floor((new Date(expiresAt).getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    return diff <= 3 && diff >= 0;
  }, [currentDate]);

  // ============================================
  // FETCH JOB DATA
  // ============================================

  useEffect(() => {
    const fetchJob = async () => {
      setIsLoading(true);

      try {
        const { data: jobData, error: jobError } = await supabase
          .from('jobs')
          .select(`
            id,
            title,
            slug,
            description,
            requirements,
            responsibilities,
            benefits,
            location,
            is_remote,
            is_worldwide,
            employment_type,
            salary_min,
            salary_max,
            salary_currency,
            salary_type,
            experience_level,
            is_featured,
            is_urgent,
            posted_at,
            views_count,
            applications_count,
            countries,
            required_skills,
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
            company_id,
            companies (
              id,
              name,
              slug,
              logo_url,
              description,
              website_url,
              is_verified,
              headquarters,
              company_size,
              founded_year,
              countries_accepted,
              referral_program
            )
          `)
          .eq('slug', slug)
          .eq('status', 'published')
          .eq('is_active', true)
          .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
          .single();

        if (jobError) throw jobError;

        if (!jobData) {
          router.push('/jobs');
          return;
        }

        // Get categories
        const { data: categoryData, error: categoryError } = await supabase
          .from('job_categories')
          .select(`
            categories (
              name
            )
          `)
          .eq('job_id', jobData.id)
          .eq('categories.is_active', true);

        if (categoryError) throw categoryError;

        const categories = categoryData?.map((item: any) => item.categories?.name).filter(Boolean) || [];
        const categoryArray = jobData.category || [];

        // Get activity log
        const { data: activityData } = await supabase
          .from('user_activity')
          .select('action_type, created_at')
          .eq('entity_id', jobData.id)
          .eq('entity_type', 'job')
          .order('created_at', { ascending: false })
          .limit(5);

        if (activityData) {
          setActivityLog(activityData);
        }

        // Parse company
        const rawCompany = Array.isArray(jobData.companies)
          ? jobData.companies[0]
          : jobData.companies;

        const company = rawCompany ? {
          id: rawCompany.id,
          name: rawCompany.name,
          slug: rawCompany.slug,
          logo_url: rawCompany.logo_url || null,
          description: rawCompany.description || null,
          website_url: rawCompany.website_url || null,
          is_verified: rawCompany.is_verified || false,
          headquarters: rawCompany.headquarters || null,
          company_size: rawCompany.company_size || null,
          founded_year: rawCompany.founded_year || null,
          countries_accepted: rawCompany.countries_accepted || [],
          referral_program: rawCompany.referral_program || null,
        } : null;

        const jobWithDetails: Job = {
          id: jobData.id,
          title: jobData.title,
          slug: jobData.slug,
          description: jobData.description || '',
          requirements: jobData.requirements || '',
          responsibilities: jobData.responsibilities || '',
          benefits: jobData.benefits || '',
          location: jobData.location,
          is_remote: jobData.is_remote !== undefined ? jobData.is_remote : true,
          is_worldwide: jobData.is_worldwide || false,
          employment_type: jobData.employment_type || 'contract',
          salary_min: jobData.salary_min,
          salary_max: jobData.salary_max,
          salary_currency: jobData.salary_currency || 'USD',
          salary_type: jobData.salary_type || 'hourly',
          experience_level: jobData.experience_level,
          is_featured: jobData.is_featured || false,
          is_urgent: jobData.is_urgent || false,
          posted_at: jobData.posted_at,
          views: jobData.views_count || 0,
          application_count: jobData.applications_count || 0,
          countries: jobData.countries || [],
          required_skills: jobData.required_skills || [],
          referral_url: jobData.referral_url,
          application_url: jobData.application_url,
          expires_at: jobData.expires_at,
          application_deadline: jobData.application_deadline,
          estimated_application_time: jobData.estimated_application_time,
          project_type: jobData.project_type || null,
          duration: jobData.duration || null,
          payment_type: jobData.payment_type || null,
          reference_id: jobData.reference_id || null,
          posted_by: jobData.posted_by || null,
          category_array: categoryArray,
          status: jobData.status || null,
          company: company,
          categories: categories,
        };

        setJob(jobWithDetails);

        // Set eligibility badges
        const badges = getJobEligibilityBadges(jobWithDetails);
        setEligibilityBadges(badges);
        setIsEligible(isJobEligibleForCountry(jobWithDetails, userCountry));

        // Track view
        if (!viewTracked) {
          await supabase
            .from('jobs')
            .update({ views_count: (jobData.views_count || 0) + 1 })
            .eq('id', jobData.id);

          // ✅ Directly call trackJobView (no condition needed)
          await trackJobView({
            userId: user?.id,
            jobId: jobData.id,
            jobTitle: jobData.title,
            companyId: jobData.company_id,
            companyName: rawCompany?.name,
            countryCode: userCountry,
            category: categories[0] || categoryArray[0] || null,
            isWorldwide: jobData.is_worldwide || false,
            pageUrl: `/jobs/${slug}`,
          });

          if (user) {
            await supabase.from('user_activity').insert({
              user_id: user.id,
              action_type: 'viewed_job',
              entity_type: 'job',
              entity_id: jobData.id,
              metadata: {
                source: 'job_detail',
                slug: slug,
                country: userCountry,
              },
            });
          }
          setViewTracked(true);
        }

        // Fetch related jobs
        const { data: relatedData, error: relatedError } = await supabase
          .from('jobs')
          .select(`
            id,
            title,
            slug,
            description,
            salary_min,
            salary_max,
            salary_currency,
            salary_type,
            is_remote,
            is_worldwide,
            employment_type,
            is_featured,
            posted_at,
            applications_count,
            countries,
            companies (
              name
            )
          `)
          .eq('status', 'published')
          .eq('is_active', true)
          .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
          .neq('id', jobData.id)
          .limit(6)
          .order('posted_at', { ascending: false });

        if (!relatedError && relatedData) {
          const relatedWithCategories = await Promise.all(
            relatedData.map(async (r: any) => {
              const { data: relCatData } = await supabase
                .from('job_categories')
                .select(`categories(name)`)
                .eq('job_id', r.id)
                .eq('categories.is_active', true);

              const relCategories = relCatData?.map((item: any) => item.categories?.name).filter(Boolean) || [];
              const relCompany = Array.isArray(r.companies) ? r.companies[0] : r.companies;
              const companyName = relCompany?.name || 'Unknown';

              return {
                id: r.id,
                title: r.title,
                slug: r.slug,
                company: companyName,
                description: r.description || null,
                salary: formatRelatedSalary(r),
                salary_min: r.salary_min,
                salary_max: r.salary_max,
                salary_currency: r.salary_currency || 'USD',
                salary_type: r.salary_type || 'hourly',
                is_remote: r.is_remote || false,
                is_worldwide: r.is_worldwide || false,
                employment_type: r.employment_type || 'contract',
                is_featured: r.is_featured || false,
                posted_at: r.posted_at,
                application_count: r.applications_count || 0,
                categories: relCategories,
                countries: r.countries || [],
              };
            })
          );

          // Sort by relevance (matching categories first)
          const sortedRelated = relatedWithCategories.sort((a, b) => {
            const aMatch = a.categories.some((cat: string) => categories.includes(cat)) ? 1 : 0;
            const bMatch = b.categories.some((cat: string) => categories.includes(cat)) ? 1 : 0;
            return bMatch - aMatch;
          });

          setRelatedJobs(sortedRelated);
        }

        // Check if saved
        if (user) {
          const { data: savedData } = await supabase
            .from('saved_jobs')
            .select('id')
            .eq('user_id', user.id)
            .eq('job_id', jobData.id)
            .maybeSingle();

          setIsSaved(!!savedData);
        }

        // Skill match score
        if (user && jobData.required_skills?.length > 0) {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('skills')
            .eq('id', user.id)
            .single();

          if (profileData?.skills) {
            const userSkills = profileData.skills || [];
            const requiredSkills = jobData.required_skills || [];
            const matchedSkills = requiredSkills.filter((skill: string) =>
              userSkills.some((us: string) => us.toLowerCase() === skill.toLowerCase())
            );
            const score = Math.round((matchedSkills.length / requiredSkills.length) * 100);
            setSkillMatchScore(Math.min(score, 100));
          }
        }

      } catch (error: any) {
        console.error('Error fetching job:', error);
        addError('Failed to load job details');
        router.push('/jobs');
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) {
      fetchJob();
    }
  }, [slug, supabase, addError, router, user, userCountry, viewTracked]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleShare = () => {
    setShowShareDialog(true);
  };

  const handleCreateAlert = async () => {
    if (!user) {
      addError('Please sign in to create job alerts');
      router.push('/sign-in');
      return;
    }

    if (!job) return;

    try {
      const { error } = await supabase
        .from('job_alerts')
        .insert({
          user_id: user.id,
          keywords: [job.title, ...job.categories, ...job.category_array],
          categories: [...job.categories, ...job.category_array],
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

      setIsAlertCreated(true);
      setShowAlertDialog(false);
      addSuccess(`Job alert created for "${job.title}"`);
    } catch (error: any) {
      console.error('Error creating job alert:', error);
      addError('Failed to create job alert');
    }
  };

  const handleReportJob = async () => {
    if (!user) {
      addError('Please sign in to report a job');
      router.push('/sign-in');
      return;
    }

    if (!job || !reportReason) return;

    setIsReporting(true);

    try {
      await supabase.from('user_activity').insert({
        user_id: user.id,
        action_type: 'reported_job',
        entity_type: 'job',
        entity_id: job.id,
        metadata: {
          reason: reportReason,
          reported_at: new Date().toISOString(),
          country: userCountry,
        },
      });

      addSuccess('Job reported successfully. We will review it.');
      setShowReportDialog(false);
      setReportReason('');
    } catch (error) {
      console.error('Error reporting job:', error);
      addError('Failed to report job');
    } finally {
      setIsReporting(false);
    }
  };

  // No login required for apply
  const handleApply = () => {
    if (!job) return;

    setIsApplying(true);

    // Track activity only if logged in
    if (user) {
      // ✅ Directly call trackApplication (no condition needed)
      trackApplication({
        userId: user.id,
        jobId: job.id,
        jobTitle: job.title,
        companyId: job.company?.id,
        companyName: job.company?.name,
        countryCode: userCountry,
        category: job.categories[0] || job.category_array[0] || null,
        isWorldwide: job.is_worldwide || false,
        applicationType: job.referral_url ? 'referral' : 'direct',
        pageUrl: `/jobs/${job.slug}`,
      });

      // User activity
      supabase.from('user_activity').insert({
        user_id: user.id,
        action_type: 'applied_job',
        entity_type: 'job',
        entity_id: job.id,
        metadata: {
          has_referral: !!job.referral_url,
          source: 'job_detail',
          timestamp: new Date().toISOString(),
          country: userCountry,
        },
      });

      // Referral click tracking
      if (job.referral_url) {
        supabase.from('referral_clicks').insert({
          job_id: job.id,
          user_id: user.id,
          country: userCountry || '',
          user_agent: navigator.userAgent,
          clicked_at: new Date().toISOString(),
        }).then(() => {
          addInfo('Applying via referral link - supports this platform');
        });
      }
    }

    setTimeout(() => {
      setIsApplying(false);

      if (job?.referral_url) {
        window.open(job.referral_url, '_blank');
      } else if (job?.application_url) {
        window.open(job.application_url, '_blank');
      } else if (job?.company?.website_url) {
        window.open(job.company.website_url, '_blank');
        addInfo('Opening company website...');
      } else {
        addInfo('Application details not available. Please check the company website.');
      }
    }, 1200);
  };

  // ============================================
  // HELPERS
  // ============================================

  const formatList = (text: string) => {
    if (!text) return [];
    return text.split('\n').filter(line => line.trim());
  };

  const getExperienceLabel = (level: string | null) => {
    const labels: Record<string, string> = {
      'entry': 'Entry Level',
      'mid': 'Mid Level',
      'senior': 'Senior Level',
      'lead': 'Lead',
      'director': 'Director',
      'executive': 'Executive',
    };
    return labels[level || ''] || level || 'Not specified';
  };

  const getEmploymentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'contract': 'Contract',
      'full-time': 'Full-Time',
      'part-time': 'Part-Time',
      'freelance': 'Freelance',
      'one-time-gig': 'One-Time Gig',
    };
    return labels[type] || type;
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12 max-w-6xl">
          <Skeleton className="h-8 w-48 mb-8 rounded-lg bg-muted/50" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-72 w-full rounded-2xl bg-muted/40" />
              <Skeleton className="h-40 w-full rounded-2xl bg-muted/40" />
              <Skeleton className="h-40 w-full rounded-2xl bg-muted/40" />
            </div>
            <div className="lg:col-span-1 space-y-4">
              <Skeleton className="h-72 w-full rounded-2xl bg-muted/40" />
              <Skeleton className="h-40 w-full rounded-2xl bg-muted/40" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md p-8 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/50 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto mb-4">
            <Briefcase className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">Job not found</h2>
          <p className="text-sm text-muted-foreground mt-2 mb-6">The position you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Link href="/jobs">
            <Button className="w-full gap-2">Browse All AI Roles</Button>
          </Link>
        </div>
      </div>
    );
  }

  const daysUntilDeadline = getDaysUntil(job.application_deadline);

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary">

        {/* Ambient Glassmorphism Background Glows */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[900px] h-[350px] bg-primary/8 rounded-full blur-[140px]" />
          <div className="absolute top-1/3 -right-20 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px]" />
          <div className="absolute bottom-20 -left-20 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px]" />
        </div>

        {/* Top Breadcrumb Bar */}
        <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl sticky top-0 z-30">
          <div className="container mx-auto px-4 py-3.5 max-w-6xl">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
              <Link href="/" className="hover:text-primary transition-colors">Home</Link>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
              <Link href="/jobs" className="hover:text-primary transition-colors">AI Projects &amp; Gigs</Link>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
              <span className="text-foreground font-semibold truncate max-w-[240px] md:max-w-md">{job.title}</span>
            </div>
          </div>
        </div>

        {/* ==========================================
            MAIN JOB DETAIL CONTENT
        ========================================== */}

        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="grid lg:grid-cols-3 gap-8">

            {/* LEFT COLUMN - Job Details */}
            <div className="lg:col-span-2 space-y-8">

              {/* Job Header Card */}
              <div className="relative overflow-hidden rounded-3xl bg-card/60 backdrop-blur-2xl border border-border/50 shadow-2xl p-6 md:p-8">
                <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 relative z-10">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap mb-3">
                      {job.is_featured && (
                        <Badge className="bg-amber-500/20 text-amber-500 border border-amber-500/30 gap-1.5">
                          <Star className="h-3 w-3 fill-amber-500" />
                          Featured
                        </Badge>
                      )}
                      {job.is_urgent && (
                        <Badge className="bg-rose-500/20 text-rose-500 border border-rose-500/30 gap-1.5">
                          <Flame className="h-3 w-3 fill-rose-500" />
                          Urgent
                        </Badge>
                      )}
                      {isExpiringSoon(job.expires_at) && (
                        <Badge className="bg-orange-500/20 text-orange-500 border border-orange-500/30 gap-1.5">
                          <Clock className="h-3 w-3" />
                          Expiring Soon
                        </Badge>
                      )}
                      {isExpired(job.expires_at) && (
                        <Badge className="bg-destructive/20 text-destructive border border-destructive/30 gap-1.5">
                          <AlertCircle className="h-3 w-3" />
                          Expired
                        </Badge>
                      )}
                      {/* Eligibility Badge */}
                      {!job.is_worldwide && job.countries && job.countries.length > 0 && (
                        <Badge className={cn(
                          "gap-1.5",
                          isEligible
                            ? "bg-emerald-500/20 text-emerald-600 border-emerald-500/30"
                            : "bg-amber-500/20 text-amber-600 border-amber-500/30"
                        )}>
                          {isEligible ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <AlertCircle className="h-3 w-3" />
                          )}
                          {isEligible ? 'You can apply' : 'Check eligibility'}
                        </Badge>
                      )}
                      {job.is_worldwide && (
                        <Badge className="bg-blue-500/20 text-blue-600 border-blue-500/30 gap-1.5">
                          <Globe className="h-3 w-3" />
                          Worldwide
                        </Badge>
                      )}
                    </div>

                    <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold font-heading tracking-tight leading-tight">
                      {job.title}
                    </h1>

                    <div className="flex items-center gap-3 mt-2.5 flex-wrap">
                      <Link href={`/companies/${job.company?.slug}`} className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors group">
                        <Building2 className="h-4 w-4 text-muted-foreground/70 group-hover:text-primary transition-colors" />
                        {job.company?.name}
                        {job.company?.is_verified && (
                          <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                        )}
                      </Link>
                      <span className="text-muted-foreground/40">•</span>
                      <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.is_remote ? 'Remote' : job.location || 'Worldwide'}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <JobSaveButton
                      jobId={job.id}
                      jobTitle={job.title}
                      companyName={job.company?.name}
                      variant="icon"
                      size="default"
                      initialSaved={isSaved}
                    />

                    <Button
                      variant="outline"
                      size="icon"
                      className="h-10 w-10 rounded-xl bg-background/40 border-border/50 hover:bg-primary/10 hover:text-primary transition-all"
                      onClick={handleShare}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-10 w-10 rounded-xl bg-background/40 border-border/50 hover:bg-primary/10 hover:text-primary transition-all"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 rounded-2xl p-1.5 bg-popover/95 backdrop-blur-xl border-border/60 shadow-2xl">
                        <DropdownMenuItem onClick={() => setShowAlertDialog(true)} className="rounded-xl py-2.5 text-sm font-medium cursor-pointer">
                          <Bell className="h-4 w-4 mr-2.5 text-primary" />
                          Create Job Alert
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setShowReportDialog(true)} className="rounded-xl py-2.5 text-sm font-medium text-destructive focus:text-destructive cursor-pointer">
                          <AlertCircle className="h-4 w-4 mr-2.5" />
                          Report Job
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                {/* Eligibility Badges - Country Display */}
                {eligibilityBadges.length > 0 && !job.is_worldwide && (
                  <div className="mt-4 p-3 rounded-xl bg-muted/20 border border-border/30">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium text-muted-foreground">Eligible Countries:</span>
                      {eligibilityBadges.map((badge) => (
                        <Badge
                          key={badge.code}
                          className={cn(
                            "text-xs font-bold",
                            badge.code === userCountry && isEligible
                              ? "bg-emerald-500/20 text-emerald-600 border-emerald-500/30"
                              : "bg-muted/50 text-muted-foreground border-border/30"
                          )}
                        >
                          {badge.flag} {badge.code}
                        </Badge>
                      ))}
                      {isEligible && (
                        <Badge className="bg-emerald-500/20 text-emerald-600 border-emerald-500/30 ml-1">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          You can apply
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Job Stats Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border/40">
                  <div className="text-center p-3 rounded-xl bg-muted/20 backdrop-blur-sm border border-border/20">
                    <p className="text-lg font-bold">{formatSalaryDisplay(job)}</p>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Compensation</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-muted/20 backdrop-blur-sm border border-border/20">
                    <p className="text-lg font-bold">{getEmploymentTypeLabel(job.employment_type)}</p>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Employment</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-muted/20 backdrop-blur-sm border border-border/20">
                    <p className="text-lg font-bold">{getExperienceLabel(job.experience_level)}</p>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Experience</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-muted/20 backdrop-blur-sm border border-border/20">
                    <p className="text-lg font-bold">{getTimeAgo(job.posted_at)}</p>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Posted</p>
                  </div>
                </div>

                {/* Skill Match Score */}
                {skillMatchScore !== null && user && (
                  <div className="mt-4 p-4 rounded-2xl bg-primary/5 border border-primary/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-primary" />
                        <span className="text-sm font-semibold">Your Skill Match</span>
                      </div>
                      <span className="text-sm font-bold">{skillMatchScore}%</span>
                    </div>
                    <Progress value={skillMatchScore} className="h-1.5 mt-2" />
                    <p className="text-xs text-muted-foreground mt-1.5">
                      {skillMatchScore >= 80
                        ? 'Excellent match! You have most of the required skills.'
                        : skillMatchScore >= 50
                          ? 'Good match. Consider highlighting your relevant experience.'
                          : 'You may want to review the required skills and highlight your related experience.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Tabs Navigation */}
              <Tabs defaultValue="overview" className="w-full" onValueChange={setActiveTab}>
                <TabsList className="grid grid-cols-4 gap-2 p-1.5 bg-card/40 backdrop-blur-2xl rounded-2xl border border-border/40 shadow-xl w-full">
                  <TabsTrigger value="overview" className="rounded-xl gap-2 text-xs font-semibold py-2.5 transition-all">
                    <FileText className="h-4 w-4" />
                    <span>Overview</span>
                  </TabsTrigger>
                  <TabsTrigger value="requirements" className="rounded-xl gap-2 text-xs font-semibold py-2.5 transition-all">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Requirements</span>
                  </TabsTrigger>
                  <TabsTrigger value="skills" className="rounded-xl gap-2 text-xs font-semibold py-2.5 transition-all">
                    <Hash className="h-4 w-4" />
                    <span>Skills</span>
                  </TabsTrigger>
                  <TabsTrigger value="company" className="rounded-xl gap-2 text-xs font-semibold py-2.5 transition-all">
                    <Building2 className="h-4 w-4" />
                    <span>Company</span>
                  </TabsTrigger>
                </TabsList>

                {/* OVERVIEW TAB */}
                <TabsContent value="overview" className="mt-6 space-y-6 focus-visible:outline-none focus-visible:ring-0">
                  {job.description && (
                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                      <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        Job Description
                      </h3>
                      <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {job.description}
                      </div>
                    </Card>
                  )}

                  {job.responsibilities && (
                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                      <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                        <Target className="h-4 w-4 text-primary" />
                        Key Responsibilities
                      </h3>
                      <ul className="space-y-2.5">
                        {formatList(job.responsibilities).map((item, index) => (
                          <li key={index} className="flex items-start gap-3 text-sm text-muted-foreground">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  )}

                  {job.benefits && (
                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                      <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        Benefits &amp; Perks
                      </h3>
                      <ul className="space-y-2.5">
                        {formatList(job.benefits).map((item, index) => (
                          <li key={index} className="flex items-start gap-3 text-sm text-muted-foreground">
                            <Sparkle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  )}
                </TabsContent>

                {/* REQUIREMENTS TAB */}
                <TabsContent value="requirements" className="mt-6 space-y-6 focus-visible:outline-none focus-visible:ring-0">
                  {job.requirements && (
                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                      <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        Job Requirements
                      </h3>
                      <ul className="space-y-2.5">
                        {formatList(job.requirements).map((item, index) => (
                          <li key={index} className="flex items-start gap-3 text-sm text-muted-foreground">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  )}

                  {/* Additional Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {job.estimated_application_time && (
                      <Card className="p-4 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                        <div className="flex items-center gap-3">
                          <Clock className="h-4 w-4 text-primary" />
                          <div>
                            <p className="text-xs text-muted-foreground font-medium">Estimated Application Time</p>
                            <p className="text-sm font-bold">{job.estimated_application_time} minutes</p>
                          </div>
                        </div>
                      </Card>
                    )}
                    {job.application_deadline && (
                      <Card className="p-4 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                        <div className="flex items-center gap-3">
                          <Calendar className="h-4 w-4 text-primary" />
                          <div>
                            <p className="text-xs text-muted-foreground font-medium">Application Deadline</p>
                            <p className="text-sm font-bold">
                              {new Date(job.application_deadline).toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                              {daysUntilDeadline !== null && daysUntilDeadline > 0 && (
                                <span className="text-xs text-muted-foreground font-normal ml-1">({daysUntilDeadline} days left)</span>
                              )}
                            </p>
                          </div>
                        </div>
                      </Card>
                    )}
                    {job.reference_id && (
                      <Card className="p-4 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                        <div className="flex items-center gap-3">
                          <Hash className="h-4 w-4 text-primary" />
                          <div>
                            <p className="text-xs text-muted-foreground font-medium">Reference ID</p>
                            <p className="text-sm font-mono font-bold">{job.reference_id}</p>
                          </div>
                        </div>
                      </Card>
                    )}
                    {job.duration && (
                      <Card className="p-4 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                        <div className="flex items-center gap-3">
                          <Hourglass className="h-4 w-4 text-primary" />
                          <div>
                            <p className="text-xs text-muted-foreground font-medium">Expected Duration</p>
                            <p className="text-sm font-bold">{job.duration.replace(/-/g, ' ')}</p>
                          </div>
                        </div>
                      </Card>
                    )}
                  </div>
                </TabsContent>

                {/* SKILLS TAB */}
                <TabsContent value="skills" className="mt-6 space-y-6 focus-visible:outline-none focus-visible:ring-0">
                  {job.required_skills && job.required_skills.length > 0 && (
                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                      <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                        <Hash className="h-4 w-4 text-primary" />
                        Required Skills
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {job.required_skills.map((skill, index) => (
                          <Badge key={index} variant="secondary" className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-4">
                        {job.required_skills.length} skills required for this position
                      </p>
                    </Card>
                  )}

                  {[...job.categories, ...job.category_array].length > 0 && (
                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                      <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                        <Tag className="h-4 w-4 text-primary" />
                        Categories
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {[...job.categories, ...job.category_array].map((cat, index) => (
                          <Badge key={index} variant="outline" className="px-3 py-1.5 rounded-xl text-xs font-medium border-border/50">
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    </Card>
                  )}
                </TabsContent>

                {/* COMPANY TAB */}
                <TabsContent value="company" className="mt-6 focus-visible:outline-none focus-visible:ring-0">
                  {job.company && (
                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                      <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-secondary/40 flex items-center justify-center overflow-hidden border border-border/50 shrink-0">
                          {job.company.logo_url ? (
                            <Image
                              src={job.company.logo_url}
                              alt={job.company.name}
                              width={64}
                              height={64}
                              className="w-full h-full object-cover"
                              unoptimized
                            />
                          ) : (
                            <span className="text-2xl font-bold text-primary/60">{job.company.name?.charAt(0)}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-lg">{job.company.name}</h3>
                            {job.company.is_verified && (
                              <BadgeCheck className="h-4 w-4 text-emerald-500" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                            {job.company.description || 'No company description available.'}
                          </p>
                          <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted-foreground">
                            {job.company.headquarters && (
                              <span className="flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5" />
                                {job.company.headquarters}
                              </span>
                            )}
                            {job.company.company_size && (
                              <span className="flex items-center gap-1.5">
                                <Users className="h-3.5 w-3.5" />
                                {job.company.company_size} employees
                              </span>
                            )}
                            {job.company.founded_year && (
                              <span className="flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5" />
                                Founded {job.company.founded_year}
                              </span>
                            )}
                            {job.company.website_url && (
                              <Link href={job.company.website_url} target="_blank" className="flex items-center gap-1.5 text-primary hover:underline">
                                <ExternalLink className="h-3.5 w-3.5" />
                                Website
                              </Link>
                            )}
                          </div>
                          {job.company.countries_accepted && job.company.countries_accepted.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-border/30">
                              <p className="text-xs text-muted-foreground font-medium mr-1">Hiring from:</p>
                              {job.company.countries_accepted.map((country, idx) => (
                                <Badge key={idx} variant="outline" className="text-[10px] px-2 py-0.5 border-border/40">
                                  {country}
                                </Badge>
                              ))}
                            </div>
                          )}
                          {job.company.referral_program && (
                            <div className="mt-3 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                              <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                                <Gift className="h-3.5 w-3.5" />
                                <span className="font-medium">Referral Program:</span>
                                {job.company.referral_program}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>

              {/* Related Jobs */}
              {relatedJobs.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-primary" />
                      Similar AI Roles
                    </h3>
                    <Link href="/jobs" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
                      View all <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {relatedJobs.slice(0, 4).map((related) => (
                      <Link
                        key={related.id}
                        href={`/jobs/${related.slug}`}
                        className="group p-5 rounded-2xl bg-card/30 backdrop-blur-xl border border-border/40 hover:border-primary/30 transition-all hover:shadow-xl hover:-translate-y-0.5"
                      >
                        <div className="flex items-start justify-between">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">
                              {related.title}
                            </h4>
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">{related.company}</p>
                          </div>
                          {related.is_featured && (
                            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500 flex-shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-2.5 text-xs text-muted-foreground">
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {related.salary}
                          </span>
                          <span className="text-muted-foreground/40">•</span>
                          <span className="flex items-center gap-1">
                            {related.is_remote ? 'Remote' : 'On-site'}
                          </span>
                          <span className="text-muted-foreground/40">•</span>
                          <span>{getEmploymentTypeLabel(related.employment_type)}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {/* Show eligibility badge on related jobs */}
                          {related.is_worldwide && (
                            <Badge className="text-[9px] px-1.5 py-0 border-blue-500/20 bg-blue-500/10 text-blue-600">
                              🌍 Worldwide
                            </Badge>
                          )}
                          {!related.is_worldwide && related.countries && related.countries.length > 0 && (
                            <Badge className="text-[9px] px-1.5 py-0 border-border/30">
                              {related.countries.slice(0, 2).join(', ')}
                              {related.countries.length > 2 && ` +${related.countries.length - 2}`}
                            </Badge>
                          )}
                          {related.categories.slice(0, 2).map((cat, idx) => (
                            <Badge key={idx} variant="outline" className="text-[9px] px-1.5 py-0 border-border/30">
                              {cat}
                            </Badge>
                          ))}
                          {related.categories.length > 2 && (
                            <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-border/30">
                              +{related.categories.length - 2}
                            </Badge>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN - Sidebar */}
            <div className="lg:col-span-1 space-y-6">

              {/* Apply Card */}
              <Card className="p-6 rounded-3xl bg-card/60 backdrop-blur-2xl border border-border/50 shadow-2xl sticky top-24">
                <div className="space-y-4">
                  <div className="text-center space-y-1.5">
                    <p className="text-lg font-extrabold">{formatSalaryDisplay(job)}</p>
                    <p className="text-xs text-muted-foreground font-medium">
                      {job.is_remote ? 'Remote Position' : job.location || 'Location flexible'}
                    </p>
                  </div>

                  <Separator className="bg-border/30" />

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Applications
                    </span>
                    <span className="font-bold">{job.application_count || 0}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      Views
                    </span>
                    <span className="font-bold">{job.views || 0}</span>
                  </div>
                  {job.expires_at && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Expires
                      </span>
                      <span className="font-bold text-xs">
                        {new Date(job.expires_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  )}

                  <Separator className="bg-border/30" />

                  {/* Eligibility Message */}
                  {!job.is_worldwide && job.countries && job.countries.length > 0 && (
                    <div className={cn(
                      "p-3 rounded-xl text-xs font-medium",
                      isEligible
                        ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400"
                    )}>
                      <div className="flex items-center gap-2">
                        {isEligible ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <AlertCircle className="h-4 w-4" />
                        )}
                        <span>
                          {isEligible
                            ? `You're eligible to apply from ${formatCountryDisplay(userCountry)}`
                            : `This job may not be available in ${formatCountryDisplay(userCountry)}`}
                        </span>
                      </div>
                      {!isEligible && (
                        <p className="mt-1 text-[10px] opacity-70">
                          Check the eligibility badges above for accepted countries
                        </p>
                      )}
                    </div>
                  )}

                  {job.is_worldwide && (
                    <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-medium">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        <span>Open to applicants worldwide</span>
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={handleApply}
                    disabled={isApplying || isExpired(job.expires_at) || (!isEligible && !job.is_worldwide && job.countries && job.countries.length > 0)}
                    className={cn(
                      "w-full h-12 rounded-2xl font-bold text-sm gap-2 shadow-lg transition-all",
                      isEligible || job.is_worldwide || !job.countries || job.countries.length === 0
                        ? "shadow-primary/25 hover:shadow-primary/40"
                        : "opacity-60 cursor-not-allowed shadow-none"
                    )}
                  >
                    {isApplying ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Redirecting...
                      </>
                    ) : isExpired(job.expires_at) ? (
                      <>
                        <AlertCircle className="h-4 w-4" />
                        This Job Has Expired
                      </>
                    ) : !isEligible && !job.is_worldwide && job.countries && job.countries.length > 0 ? (
                      <>
                        <AlertCircle className="h-4 w-4" />
                        Not Eligible in Your Country
                      </>
                    ) : (
                      <>
                        <Rocket className="h-4 w-4" />
                        Apply Now
                      </>
                    )}
                  </Button>

                  {!isExpired(job.expires_at) && (
                    <div className="flex items-center justify-between gap-3">
                      <JobSaveButton
                        jobId={job.id}
                        jobTitle={job.title}
                        companyName={job.company?.name}
                        variant="outline"
                        size="default"
                        initialSaved={isSaved}
                        className="flex-1 h-10 rounded-xl text-xs font-semibold"
                        showLabel={true}
                        labelPosition="left"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-10 w-10 rounded-xl bg-background/40 border-border/50 hover:bg-primary/10 hover:text-primary transition-all"
                        onClick={handleShare}
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {job.referral_url && (
                    <p className="text-[10px] text-center text-emerald-500 font-medium flex items-center justify-center gap-1.5">
                      <Gift className="h-3 w-3" />
                      Applying via referral link supports this platform
                    </p>
                  )}
                </div>
              </Card>

              {/* Quick Info Card */}
              <Card className="p-5 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-xl">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                  Quick Facts
                </h4>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Employment</span>
                    <span className="font-semibold">{getEmploymentTypeLabel(job.employment_type)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Experience</span>
                    <span className="font-semibold">{getExperienceLabel(job.experience_level)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Work Type</span>
                    <span className="font-semibold">{job.is_remote ? 'Remote' : 'On-site'}</span>
                  </div>
                  {job.countries && job.countries.length > 0 && !job.is_worldwide && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Countries</span>
                      <span className="font-semibold text-xs max-w-[120px] text-right truncate">
                        {job.countries.join(', ')}
                      </span>
                    </div>
                  )}
                  {job.is_worldwide && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Availability</span>
                      <span className="font-semibold text-xs text-blue-600">🌍 Worldwide</span>
                    </div>
                  )}
                  {job.estimated_application_time && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Application Time</span>
                      <span className="font-semibold">{job.estimated_application_time} min</span>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* ==========================================
            DIALOGS
        ========================================== */}

        {/* Share Dialog */}
        <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
          <DialogContent className="sm:max-w-md backdrop-blur-2xl bg-card/95 border-border/50 shadow-2xl rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-bold">
                <Share2 className="h-5 w-5 text-primary" />
                Share this job
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Share this opportunity with your professional network
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center space-x-2 my-2">
              <div className="grid flex-1 gap-2">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/50 text-xs font-mono text-muted-foreground truncate">
                  <span className="truncate">{typeof window !== 'undefined' ? window.location.href : ''}</span>
                </div>
              </div>
              <Button size="sm" className="px-3.5 h-9" onClick={handleCopyLink}>
                {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-2">
              <div className="flex flex-wrap gap-2 justify-center w-full">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs font-semibold h-9 bg-card/50 border-border/50"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: job.title,
                        text: `Check out this AI role: ${job.title} at ${job.company?.name}`,
                        url: window.location.href,
                      });
                    }
                    setShowShareDialog(false);
                  }}
                >
                  <Share2 className="h-3.5 w-3.5 mr-1.5 text-primary" />
                  Share
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs font-semibold h-9 bg-card/50 border-border/50"
                  onClick={() => {
                    window.open(`https://twitter.com/intent/tweet?text=Check out this AI role: ${job.title} at ${job.company?.name}&url=${encodeURIComponent(window.location.href)}`, '_blank');
                    setShowShareDialog(false);
                  }}
                >
                  <FaTwitter className="h-3.5 w-3.5 mr-1.5 text-blue-400" />
                  Twitter/X
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs font-semibold h-9 bg-card/50 border-border/50"
                  onClick={() => {
                    window.open(`https://linkedin.com/sharing/share-offscreen/?url=${encodeURIComponent(window.location.href)}`, '_blank');
                    setShowShareDialog(false);
                  }}
                >
                  <FaLinkedin className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                  LinkedIn
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Job Alert Dialog */}
        <Dialog open={showAlertDialog} onOpenChange={setShowAlertDialog}>
          <DialogContent className="backdrop-blur-2xl bg-card/95 border-border/50 shadow-2xl rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-bold">
                <Bell className="h-5 w-5 text-primary" />
                Create Job Alert
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Get notified instantly when new roles matching &quot;{job.title}&quot; are posted.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 my-2">
              <div className="p-4 bg-muted/40 rounded-xl border border-border/50 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                    <Bell className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground">{job.title}</p>
                    <p className="text-xs text-muted-foreground font-medium mt-0.5">
                      {job.company?.name}
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">
                  We will send notifications when new jobs match these criteria:
                </p>
                <ul className="text-xs text-muted-foreground space-y-1.5 list-disc list-inside font-medium bg-muted/20 p-3 rounded-xl border border-border/40">
                  <li>Title: <span className="font-bold text-foreground">{job.title}</span></li>
                  <li>Categories: <span className="font-bold text-foreground">{[...job.categories, ...job.category_array].join(', ')}</span></li>
                  {job.countries && job.countries.length > 0 && (
                    <li>Countries: <span className="font-bold text-foreground">{job.countries.join(', ')}</span></li>
                  )}
                </ul>
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button variant="outline" size="sm" onClick={() => setShowAlertDialog(false)} className="text-xs font-semibold">
                Cancel
              </Button>
              <Button size="sm" onClick={handleCreateAlert} disabled={isAlertCreated} className="text-xs font-bold gap-2">
                {isAlertCreated ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Alert Created
                  </>
                ) : (
                  <>
                    <Bell className="h-4 w-4" />
                    Create Alert
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Report Job Dialog */}
        <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
          <DialogContent className="backdrop-blur-2xl bg-card/95 border-border/50 shadow-2xl rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-bold text-destructive">
                <AlertCircle className="h-5 w-5" />
                Report Job
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Help us keep our AI platform trustworthy by reporting inappropriate or misleading listings.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 my-2">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground">Why are you reporting this job?</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border/60 bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-sm"
                >
                  <option value="">Select a reason...</option>
                  <option value="spam">Spam or misleading</option>
                  <option value="scam">Potential scam</option>
                  <option value="inappropriate">Inappropriate content</option>
                  <option value="expired">Job is expired</option>
                  <option value="duplicate">Duplicate listing</option>
                  <option value="other">Other</option>
                </select>
              </div>
              {reportReason === 'other' && (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground">Additional details</label>
                  <textarea
                    placeholder="Please provide more details..."
                    className="w-full p-3 rounded-xl border border-border/60 bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[90px] shadow-sm"
                  />
                </div>
              )}
            </div>
            <DialogFooter className="pt-2">
              <Button variant="outline" size="sm" onClick={() => setShowReportDialog(false)} className="text-xs font-semibold">
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleReportJob}
                disabled={!reportReason || isReporting}
                className="text-xs font-bold gap-2 shadow-lg shadow-destructive/20"
              >
                {isReporting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Reporting...
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4" />
                    Report Job
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// ✅ MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function JobDetailPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Job Detail page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <JobDetailContent />
    </ErrorBoundary>
  );
}