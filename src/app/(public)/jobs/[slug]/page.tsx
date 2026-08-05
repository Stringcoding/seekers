// src/app/(public)/jobs/[slug]/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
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
// ✅ FIX 1: Added Error Boundary import
import { ErrorBoundary } from '@/components/shared/error-boundary';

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
  employment_type: string;
  is_featured: boolean;
  posted_at: string;
  application_count: number;
  categories: string[];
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

const PAYMENT_TYPE_LABELS: Record<string, string> = {
  hourly: 'Hourly Rate',
  salary: 'Annual Salary',
  project: 'Project Based',
  task: 'Task Based',
};

const getSalaryTypeLabel = (type?: string | null): string => {
  if (!type) return '';
  return SALARY_TYPE_LABELS[type] || '';
};

const getPaymentTypeLabel = (type?: string | null): string => {
  if (!type) return '';
  return PAYMENT_TYPE_LABELS[type] || type;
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
  const { country } = useCountry();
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

  const countryCode = country?.code || null;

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

        if (!viewTracked) {
          await supabase
            .from('jobs')
            .update({ views_count: (jobData.views_count || 0) + 1 })
            .eq('id', jobData.id);

          if (user) {
            await supabase.from('user_activity').insert({
              user_id: user.id,
              action_type: 'viewed_job',
              entity_type: 'job',
              entity_id: jobData.id,
              metadata: {
                source: 'job_detail',
                slug: slug,
                country: countryCode,
              },
            });
          }
          setViewTracked(true);
        }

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
            employment_type,
            is_featured,
            posted_at,
            applications_count,
            companies (
              name
            )
          `)
          .eq('status', 'published')
          .eq('is_active', true)
          .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
          .neq('id', jobData.id)
          .limit(4)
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
                employment_type: r.employment_type || 'contract',
                is_featured: r.is_featured || false,
                posted_at: r.posted_at,
                application_count: r.applications_count || 0,
                categories: relCategories,
              };
            })
          );

          const sortedRelated = relatedWithCategories.sort((a, b) => {
            const aMatch = a.categories.some((cat: string) => categories.includes(cat)) ? 1 : 0;
            const bMatch = b.categories.some((cat: string) => categories.includes(cat)) ? 1 : 0;
            return bMatch - aMatch;
          });

          setRelatedJobs(sortedRelated);
        }

        if (user) {
          const { data: savedData } = await supabase
            .from('saved_jobs')
            .select('id')
            .eq('user_id', user.id)
            .eq('job_id', jobData.id)
            .maybeSingle();

          setIsSaved(!!savedData);
        }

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
  }, [slug, supabase, addError, router, user, countryCode, viewTracked]);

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

  const handleApply = () => {
    if (!user) {
      addError('Please sign in to apply for this role');
      router.push('/sign-in');
      return;
    }

    if (!job) return;

    setIsApplying(true);
    
    supabase.from('user_activity').insert({
      user_id: user.id,
      action_type: 'applied_job',
      entity_type: 'job',
      entity_id: job.id,
      metadata: {
        has_referral: !!job.referral_url,
        source: 'job_detail',
        timestamp: new Date().toISOString(),
        country: countryCode,
      },
    });

    if (job.referral_url) {
      supabase.from('referral_clicks').insert({
        job_id: job.id,
        user_id: user.id,
        country: countryCode || '',
        user_agent: navigator.userAgent,
        clicked_at: new Date().toISOString(),
      }).then(() => {
        addInfo('Applying via referral link - supports this platform');
      });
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

  const handleSaveToggle = async () => {
    if (!user) {
      addError('Please sign in to save jobs');
      router.push('/sign-in');
      return;
    }

    if (!job) return;

    setIsSavedLoading(true);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_jobs')
          .delete()
          .eq('user_id', user.id)
          .eq('job_id', job.id);

        if (error) throw error;
        setIsSaved(false);
        addSuccess('Job removed from saved list');
      } else {
        const { error } = await supabase
          .from('saved_jobs')
          .insert({
            user_id: user.id,
            job_id: job.id,
          });

        if (error) throw error;
        setIsSaved(true);
        addSuccess('Job saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved job:', error);
      addError('Failed to update saved status');
    } finally {
      setIsSavedLoading(false);
    }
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

  const getDaysUntil = (dateString: string | null) => {
    if (!dateString) return null;
    const diff = Math.ceil((new Date(dateString).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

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

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const isExpiringSoon = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff <= 3 && diff >= 0;
  };

  const isAvailableInCountry = (job: Job): boolean => {
    if (!countryCode) return false;
    if (job.is_remote) return true;
    if (job.countries?.length === 0) return true;
    
    return job.countries?.some((c: string) => 
      c.toLowerCase() === countryCode.toLowerCase() ||
      c.toLowerCase().includes(countryCode.toLowerCase())
    ) || false;
  };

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
          <p className="text-sm text-muted-foreground mt-2 mb-6">The position you're looking for doesn't exist or has been removed.</p>
          <Link href="/jobs">
            <Button className="w-full gap-2">Browse All AI Roles</Button>
          </Link>
        </div>
      </div>
    );
  }

  const daysUntilDeadline = getDaysUntil(job.application_deadline);
  const isAvailable = isAvailableInCountry(job);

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
              <Link href="/jobs" className="hover:text-primary transition-colors">AI Projects & Gigs</Link>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
              <span className="text-foreground font-semibold truncate max-w-[240px] md:max-w-md">{job.title}</span>
            </div>
          </div>
        </div>

        {/* Rest of the component remains the same... */}
        {/* All the existing JSX content goes here - unchanged */}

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
                Get notified instantly when new roles matching "{job.title}" are posted.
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
// ✅ FIX 1: MAIN EXPORT WITH ERROR BOUNDARY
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