'use client';

import { useState, useEffect, useCallback } from 'react';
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
  Bookmark as BookmarkIcon,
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
  Award as AwardIcon,
  Target as TargetIcon,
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
  Award as AwardIcon2,
  FileText,
  Loader2,
} from 'lucide-react';

// ✅ REACT-ICONS FOR SOCIAL MEDIA
import { FaTwitter, FaLinkedin, FaFacebook } from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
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

// ============================================
// TYPES - MATCHING YOUR SCHEMA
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
  } | null;
  categories: string[];
  posted_by: string | null;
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
// COMPONENT
// ============================================

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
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
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch job data
  useEffect(() => {
    const fetchJob = async () => {
      setIsLoading(true);

      try {
        // Fetch job with company details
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
            posted_by,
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
              founded_year
            )
          `)
          .eq('slug', slug)
          .eq('is_active', true)
          .single();

        if (jobError) throw jobError;

        if (!jobData) {
          router.push('/jobs');
          return;
        }

        // Fetch categories - ✅ FIXED: added is_active filter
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

        // Fetch activity log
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

        // Safely handle company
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
          posted_by: jobData.posted_by,
          company: company,
          categories: categories,
        };

        setJob(jobWithDetails);

        // Track view
        if (user) {
          await supabase.from('user_activity').insert({
            user_id: user.id,
            action_type: 'viewed_job',
            entity_type: 'job',
            entity_id: jobData.id,
          });
        }

        // Fetch related jobs - ✅ FIXED: added description and more fields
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
          .eq('is_active', true)
          .neq('id', jobData.id)
          .limit(3)
          .order('posted_at', { ascending: false });

        if (!relatedError && relatedData) {
          const related = relatedData.map((r: any) => {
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
            };
          });
          setRelatedJobs(related);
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
  }, [slug, supabase, addError, router, user]);

  // Copy link handler
  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  // Share handler
  const handleShare = () => {
    setShowShareDialog(true);
  };

  // Apply handler
  const handleApply = () => {
    if (!user) {
      addError('Please sign in to apply for this role');
      router.push('/sign-in');
      return;
    }

    setIsApplying(true);
    
    // Track application click
    if (job) {
      supabase.from('user_activity').insert({
        user_id: user.id,
        action_type: 'applied_job',
        entity_type: 'job',
        entity_id: job.id,
      });
    }

    setTimeout(() => {
      setIsApplying(false);
      
      // Use referral URL if available, otherwise application URL
      if (job?.referral_url) {
        window.open(job.referral_url, '_blank');
        addInfo('Opening referral link...');
      } else if (job?.application_url) {
        window.open(job.application_url, '_blank');
        addInfo('Opening application portal...');
      } else if (job?.company?.website_url) {
        window.open(job.company.website_url, '_blank');
        addInfo('Opening company website...');
      } else {
        addInfo('Application details not available. Please check the company website.');
      }
    }, 1200);
  };

  // Save/Unsave job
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

  // Helper functions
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

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
            <div className="lg:col-span-1 space-y-4">
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold">Job not found</h2>
          <p className="text-muted-foreground mt-2">The position you're looking for doesn't exist or has been removed.</p>
          <Link href="/jobs">
            <Button className="mt-4">Browse Jobs</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">

        {/* Background Ambient Glow */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary/5 rounded-full blur-[120px]" />
          <div className="absolute top-60 -right-20 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-20 -left-20 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px]" />
        </div>

        {/* Top Breadcrumb Bar */}
        <div className="border-b bg-muted/20 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-3 max-w-6xl">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Link href="/" className="hover:text-primary transition-colors">Home</Link>
              <ChevronRight className="h-3 w-3" />
              <Link href="/jobs" className="hover:text-primary transition-colors">AI Projects & Gigs</Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground font-medium truncate">{job.title}</span>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8 max-w-6xl">

          {/* Navigation Back */}
          <div className="mb-6">
            <Link href="/jobs" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors group">
              <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
              Back to All AI Roles
            </Link>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">

            {/* Main Content Area */}
            <div className="lg:col-span-2 space-y-6">

              {/* Header Project Card */}
              <div className="p-6 rounded-xl bg-background/60 backdrop-blur-sm border border-border/50 shadow-sm hover:shadow-md transition-all relative overflow-hidden">
                {job.is_featured && (
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                )}
                {job.is_urgent && (
                  <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />
                )}

                <div className="relative">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center font-extrabold text-xl text-primary shrink-0 shadow-sm">
                        {job.company?.logo_url ? (
                          <img src={job.company.logo_url} alt={job.company.name} className="w-10 h-10 object-contain" />
                        ) : (
                          job.company?.name?.charAt(0) || 'C'
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Link href={`/companies/${job.company?.slug}`} className="font-bold text-sm hover:text-primary transition-colors">
                            {job.company?.name || 'Unknown Company'}
                          </Link>
                          {job.company?.is_verified && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                              </TooltipTrigger>
                              <TooltipContent>Verified Company</TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          {job.is_remote ? (
                            <><GlobeIcon className="h-3 w-3" /> Remote</>
                          ) : (
                            <><MapPin className="h-3 w-3" /> {job.location || 'Not specified'}</>
                          )}
                          {job.company?.headquarters && !job.is_remote && (
                            <span className="text-muted-foreground/60">• {job.company.headquarters}</span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={handleSaveToggle}
                            disabled={isSavedLoading}
                            className={cn(
                              'p-2 rounded-lg border transition-colors disabled:opacity-50',
                              isSaved 
                                ? 'bg-primary/10 border-primary/30 text-primary' 
                                : 'hover:bg-muted text-muted-foreground'
                            )}
                            title={isSaved ? 'Bookmarked' : 'Bookmark Role'}
                          >
                            <Bookmark className={cn("h-4 w-4", isSaved && "fill-primary")} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>{isSaved ? 'Remove from saved' : 'Save job'}</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={handleShare}
                            className="p-2 rounded-lg border hover:bg-muted text-muted-foreground transition-colors"
                            title="Share Role"
                          >
                            <Share2 className="h-4 w-4" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Share this job</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  <div className="mt-3">
                    <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">{job.title}</h1>
                  </div>

                  {/* Badges & Tags */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {job.is_urgent && (
                      <Badge variant="destructive" className="text-[10px] px-2.5 py-0.5 gap-1 animate-pulse">
                        <Flame className="h-3 w-3" /> Urgent Role
                      </Badge>
                    )}
                    {job.is_featured && (
                      <Badge variant="secondary" className="text-[10px] px-2.5 py-0.5 bg-amber-500/10 text-amber-600 border-amber-500/20 gap-1">
                        <Star className="h-3 w-3 fill-amber-500" /> Featured Project
                      </Badge>
                    )}
                    {job.experience_level && (
                      <Badge variant="outline" className="text-[10px] px-2.5 py-0.5">
                        {getExperienceLabel(job.experience_level)}
                      </Badge>
                    )}
                    <Badge variant="outline" className="text-[10px] px-2.5 py-0.5 capitalize">
                      {getEmploymentTypeLabel(job.employment_type)}
                    </Badge>
                    {job.is_remote && (
                      <Badge variant="outline" className="text-[10px] px-2.5 py-0.5 text-emerald-500 border-emerald-500/30">
                        <GlobeIcon className="h-3 w-3 mr-1" /> Remote
                      </Badge>
                    )}
                    {isExpiringSoon(job.expires_at) && !isExpired(job.expires_at) && (
                      <Badge className="text-[10px] bg-orange-500/10 text-orange-500 border-orange-500/20 gap-1">
                        <AlertCircle className="h-3 w-3" /> Expiring Soon
                      </Badge>
                    )}
                    {isExpired(job.expires_at) && (
                      <Badge className="text-[10px] bg-destructive/10 text-destructive border-destructive/20 gap-1">
                        <AlertCircle className="h-3 w-3" /> Expired
                      </Badge>
                    )}
                  </div>

                  {/* Category Tag Chips */}
                  {job.categories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {job.categories.map((category) => (
                        <span key={category} className="text-[11px] bg-muted/60 text-muted-foreground px-2.5 py-1 rounded-md font-medium border border-border/30">
                          #{category}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Required Skills */}
                  {job.required_skills && job.required_skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="text-[11px] font-medium text-muted-foreground mr-1">Skills:</span>
                      {job.required_skills.map((skill) => (
                        <span key={skill} className="text-[11px] bg-primary/5 text-primary px-2.5 py-1 rounded-md border border-primary/10 font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Stats Footer */}
                  <div className="pt-4 mt-4 border-t border-border/30 flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-3">
                    <div className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                      <DollarSignIcon className="h-4 w-4" /> {formatSalaryDisplay(job)}
                    </div>
                    <div className="flex items-center gap-4 text-[11px]">
                      <span className="flex items-center gap-1"><ClockIcon className="h-3 w-3" /> Posted {getTimeAgo(job.posted_at)}</span>
                      <span className="flex items-center gap-1"><EyeIcon className="h-3 w-3" /> {job.views} views</span>
                      <span className="flex items-center gap-1"><UsersIcon className="h-3 w-3" /> {job.application_count} applied</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Project Details Sections with Tabs */}
              <div className="rounded-xl bg-background/60 backdrop-blur-sm border border-border/50 shadow-sm overflow-hidden">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid grid-cols-3 gap-2 p-2 bg-muted/20 rounded-none border-b border-border/30">
                    <TabsTrigger value="overview" className="rounded-lg gap-2 text-xs font-medium">
                      <BriefcaseIcon className="h-3.5 w-3.5" />
                      Overview
                    </TabsTrigger>
                    <TabsTrigger value="details" className="rounded-lg gap-2 text-xs font-medium">
                      <FileText className="h-3.5 w-3.5" />
                      Details
                    </TabsTrigger>
                    <TabsTrigger value="company" className="rounded-lg gap-2 text-xs font-medium">
                      <Building2Icon className="h-3.5 w-3.5" />
                      Company
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="p-6 space-y-4">
                    {/* Description */}
                    <div>
                      <h2 className="text-sm font-bold tracking-tight flex items-center gap-2 mb-3">
                        <Brain className="h-4 w-4 text-primary" /> Project Brief & Context
                      </h2>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {job.description || 'No description provided.'}
                      </p>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-border/30">
                      <div className="p-3 rounded-lg bg-muted/20 border border-border/30 text-center">
                        <div className="text-xs font-bold text-foreground">{job.application_count}</div>
                        <div className="text-[10px] text-muted-foreground">Applicants</div>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/20 border border-border/30 text-center">
                        <div className="text-xs font-bold text-foreground">{job.views}</div>
                        <div className="text-[10px] text-muted-foreground">Views</div>
                      </div>
                      {job.estimated_application_time && (
                        <div className="p-3 rounded-lg bg-muted/20 border border-border/30 text-center">
                          <div className="text-xs font-bold text-foreground">{job.estimated_application_time}m</div>
                          <div className="text-[10px] text-muted-foreground">Est. Apply Time</div>
                        </div>
                      )}
                      {job.expires_at && !isExpired(job.expires_at) && (
                        <div className="p-3 rounded-lg bg-muted/20 border border-border/30 text-center">
                          <div className="text-xs font-bold text-foreground">{getTimeAgo(job.expires_at)}</div>
                          <div className="text-[10px] text-muted-foreground">Expires</div>
                        </div>
                      )}
                    </div>

                    {/* Countries */}
                    {job.countries && job.countries.length > 0 && !job.is_remote && (
                      <div className="pt-3 border-t border-border/30">
                        <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Countries Hiring From</p>
                        <div className="flex flex-wrap gap-1.5">
                          {job.countries.map((country) => (
                            <Badge key={country} variant="outline" className="text-[10px]">
                              {country}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="details" className="p-6 space-y-4">
                    {/* Responsibilities */}
                    {formatList(job.responsibilities).length > 0 && (
                      <div>
                        <h2 className="text-sm font-bold tracking-tight flex items-center gap-2 mb-3">
                          <CheckCircle2 className="h-4 w-4 text-primary" /> Key Responsibilities
                        </h2>
                        <ul className="space-y-2">
                          {formatList(job.responsibilities).map((resp, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-muted-foreground">
                              <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                              <span>{resp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Requirements */}
                    {formatList(job.requirements).length > 0 && (
                      <div className="pt-3 border-t border-border/30">
                        <h2 className="text-sm font-bold tracking-tight flex items-center gap-2 mb-3">
                          <Code2 className="h-4 w-4 text-primary" /> Required Qualifications
                        </h2>
                        <ul className="space-y-2">
                          {formatList(job.requirements).map((req, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-muted-foreground">
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Benefits */}
                    {formatList(job.benefits).length > 0 && (
                      <div className="pt-3 border-t border-border/30">
                        <h2 className="text-sm font-bold tracking-tight flex items-center gap-2 mb-3">
                          <Sparkles className="h-4 w-4 text-primary" /> Perks & Benefits
                        </h2>
                        <ul className="space-y-2">
                          {formatList(job.benefits).map((benefit, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-muted-foreground">
                              <Sparkles className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="company" className="p-6 space-y-4">
                    {job.company && (
                      <>
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center font-extrabold text-xl text-primary shrink-0 shadow-sm">
                            {job.company.logo_url ? (
                              <img src={job.company.logo_url} alt={job.company.name} className="w-12 h-12 object-contain" />
                            ) : (
                              job.company.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <h2 className="text-base font-bold">{job.company.name}</h2>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              {job.company.is_verified && (
                                <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                              )}
                              {job.company.headquarters && (
                                <span className="flex items-center gap-0.5">
                                  <MapPin className="h-3 w-3" /> {job.company.headquarters}
                                </span>
                              )}
                              {job.company.founded_year && (
                                <span className="flex items-center gap-0.5">
                                  <CalendarIcon className="h-3 w-3" /> Est. {job.company.founded_year}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-border/30">
                          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                            {job.company.description || `${job.company.name} is a leading AI platform.`}
                          </p>
                        </div>

                        {job.company.company_size && (
                          <div className="pt-2">
                            <p className="text-[11px] text-muted-foreground">
                              <UsersIcon className="h-3 w-3 inline mr-1" />
                              Team Size: {job.company.company_size}
                            </p>
                          </div>
                        )}

                        {job.company.website_url && (
                          <a
                            href={job.company.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-medium"
                          >
                            <GlobeIcon className="h-3.5 w-3.5" />
                            Visit website
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}

                        <div className="pt-3 border-t border-border/30">
                          <Link href={`/companies/${job.company.slug}`}>
                            <Button variant="outline" size="sm" className="text-xs gap-1.5">
                              <Building2Icon className="h-3.5 w-3.5" />
                              View Company Profile
                              <ArrowRight className="h-3 w-3" />
                            </Button>
                          </Link>
                        </div>
                      </>
                    )}
                  </TabsContent>
                </Tabs>
              </div>

              {/* Activity Log */}
              {activityLog.length > 0 && (
                <div className="p-4 rounded-xl bg-background/40 backdrop-blur-sm border border-border/50 shadow-sm">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                    <ActivityIcon className="h-3.5 w-3.5" />
                    Recent Activity
                  </h3>
                  <div className="space-y-1.5">
                    {activityLog.map((log, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                        <span className="capitalize">{log.action_type.replace('_', ' ')}</span>
                        <span className="text-muted-foreground/60">• {getTimeAgo(log.created_at)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Right Sidebar - Sticky Action Panel */}
            <div className="lg:col-span-1 space-y-4">
              <div className="sticky top-20 space-y-4">

                {/* Application Callout */}
                <div className="p-5 rounded-xl bg-gradient-to-br from-primary/10 via-background to-background border border-primary/30 shadow-lg space-y-4 relative overflow-hidden">
                  <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
                  
                  <div>
                    <h3 className="font-bold text-base">Apply for this Role</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Quick platform qualification assessment required.</p>
                  </div>

                  <Button
                    onClick={handleApply}
                    className="w-full gap-2 text-xs font-bold"
                    disabled={isApplying || isExpired(job.expires_at)}
                    size="default"
                  >
                    {isApplying ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : isExpired(job.expires_at) ? (
                      <>Application Closed</>
                    ) : (
                      <>Start Qualification <ArrowRight className="h-3.5 w-3.5" /></>
                    )}
                  </Button>

                  {job.referral_url && (
                    <p className="text-[10px] text-emerald-500 flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-md">
                      <CheckCircle2 className="h-3 w-3" />
                      This link helps support the platform
                    </p>
                  )}

                  <div className="pt-2 border-t flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-primary" /> Verified Client</span>
                    <span>Avg response: &lt; 24h</span>
                  </div>
                </div>

                {/* Quick Specs */}
                <div className="p-4 rounded-xl bg-background/60 backdrop-blur-sm border border-border/50 shadow-sm space-y-3 text-xs">
                  <h4 className="font-bold text-foreground border-b pb-2 flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 text-primary" />
                    Project Summary
                  </h4>
                  <div className="space-y-2 text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Pay Rate:</span>
                      <span className="font-semibold text-foreground">{formatSalaryDisplay(job)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Location:</span>
                      <span className="font-semibold text-foreground">{job.is_remote ? 'Remote' : job.location || 'Not specified'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="font-semibold text-foreground capitalize">{getEmploymentTypeLabel(job.employment_type)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Applicants:</span>
                      <span className="font-semibold text-foreground">{job.application_count}</span>
                    </div>
                    {job.experience_level && (
                      <div className="flex justify-between">
                        <span>Experience:</span>
                        <span className="font-semibold text-foreground">{getExperienceLabel(job.experience_level)}</span>
                      </div>
                    )}
                    {job.estimated_application_time && (
                      <div className="flex justify-between">
                        <span>Est. Apply Time:</span>
                        <span className="font-semibold text-foreground">{job.estimated_application_time} min</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Application Links */}
                {(job.application_url || job.referral_url) && (
                  <div className="p-4 rounded-xl bg-background/60 backdrop-blur-sm border border-border/50 shadow-sm space-y-2">
                    <h4 className="font-bold text-xs text-foreground flex items-center gap-1.5">
                      <LinkIcon className="h-3.5 w-3.5 text-primary" />
                      Application Links
                    </h4>
                    <div className="flex flex-col gap-1.5">
                      {job.referral_url && (
                        <a
                          href={job.referral_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline flex items-center gap-1"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Apply via Referral
                        </a>
                      )}
                      {job.application_url && (
                        <a
                          href={job.application_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline flex items-center gap-1"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Apply Direct
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Share & Link Actions */}
                <div className="p-4 rounded-xl bg-background/60 backdrop-blur-sm border border-border/50 shadow-sm space-y-2">
                  <h4 className="font-bold text-xs text-foreground flex items-center gap-1.5">
                    <Share2 className="h-3.5 w-3.5 text-primary" />
                    Share Role
                  </h4>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopyLink} className="flex-1 text-xs gap-1.5 h-8">
                      {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                      {isCopied ? 'Copied' : 'Copy Link'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleShare} className="flex-1 text-xs gap-1.5 h-8">
                      <Share2 className="h-3.5 w-3.5" /> Share
                    </Button>
                  </div>
                </div>

                {/* Similar Roles */}
                {relatedJobs.length > 0 && (
                  <div className="p-4 rounded-xl bg-background/60 backdrop-blur-sm border border-border/50 shadow-sm space-y-3">
                    <h4 className="font-bold text-xs text-foreground flex items-center gap-1.5">
                      <TargetIcon className="h-3.5 w-3.5 text-primary" />
                      Similar Open Roles
                    </h4>
                    <div className="space-y-2.5">
                      {relatedJobs.map((rel) => {
                        return (
                          <Link
                            key={rel.id}
                            href={`/jobs/${rel.slug}`}
                            className="block p-2.5 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border group relative"
                          >
                            {rel.is_featured && (
                              <Star className="absolute top-1 right-1 h-3 w-3 text-amber-500 fill-amber-500" />
                            )}
                            <div className="font-semibold text-xs group-hover:text-primary transition-colors line-clamp-1 pr-4">
                              {rel.title}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-1">
                              <span>{rel.company}</span>
                              {rel.is_remote && (
                                <Badge variant="outline" className="text-[9px] text-emerald-500 border-emerald-500/20 py-0 px-1.5">
                                  Remote
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-[11px] text-muted-foreground">{getEmploymentTypeLabel(rel.employment_type)}</span>
                              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">{rel.salary}</span>
                            </div>
                            {rel.application_count > 0 && (
                              <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground">
                                <UsersIcon className="h-3 w-3" />
                                {rel.application_count} applied
                              </div>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>
            </div>

          </div>
        </div>

        {/* Share Dialog - ✅ FIXED with react-icons */}
        <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Share2 className="h-5 w-5 text-primary" />
                Share this job
              </DialogTitle>
              <DialogDescription>
                Share this opportunity with your network
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center space-x-2">
              <div className="grid flex-1 gap-2">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 border border-border/50">
                  <span className="text-xs text-muted-foreground truncate">{window.location.href}</span>
                </div>
              </div>
              <Button size="sm" className="px-3" onClick={handleCopyLink}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <div className="flex flex-wrap gap-2 justify-center">
                <Button
                  variant="outline"
                  size="sm"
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
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    window.open(`https://twitter.com/intent/tweet?text=Check out this AI role: ${job.title} at ${job.company?.name}&url=${encodeURIComponent(window.location.href)}`, '_blank');
                    setShowShareDialog(false);
                  }}
                >
                  <FaTwitter className="h-4 w-4 mr-2" />
                  Twitter/X
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    window.open(`https://linkedin.com/sharing/share-offscreen/?url=${encodeURIComponent(window.location.href)}`, '_blank');
                    setShowShareDialog(false);
                  }}
                >
                  <FaLinkedin className="h-4 w-4 mr-2" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank');
                    setShowShareDialog(false);
                  }}
                >
                  <FaFacebook className="h-4 w-4 mr-2" />
                  Facebook
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}