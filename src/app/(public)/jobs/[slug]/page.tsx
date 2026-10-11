// src/app/(public)/jobs/[slug]/page.tsx

'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { JobSaveButton } from '@/components/jobs/job-save-button';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Flame,
  Gift,
  Globe,
  Hash,
  Hourglass,
  Loader2,
  MapPin,
  MoreVertical,
  Rocket,
  Share2,
  Sparkles,
  Star,
  Tag,
  Target,
  Users,
  Briefcase,
  BadgeCheck,
  CircleDollarSign,
} from 'lucide-react';

import { FaLinkedin, FaTwitter } from 'react-icons/fa';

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

import {
  formatCountryDisplay,
  getJobEligibilityBadges,
  isJobEligibleForCountry,
} from '@/lib/utils/country';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================================
// ANALYTICS HELPERS
// ============================================================

const trackJobView = async (params: Record<string, unknown>) => {
  console.log('📊 [Analytics] Job view tracked:', params?.jobId);
  return { success: true, eventId: `mock-${Date.now()}` };
};

const trackApplication = async (params: Record<string, unknown>) => {
  console.log('📊 [Analytics] Application tracked:', params?.jobId);
  return { success: true, eventId: `mock-${Date.now()}` };
};

// ============================================================
// TYPES
// ============================================================

interface Company {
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
}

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
  company: Company | null;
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

interface EligibilityBadge {
  code: string;
  name: string;
  flag: string;
}

// ============================================================
// CONSTANTS
// ============================================================

const SALARY_TYPE_LABELS: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const EMPLOYMENT_LABELS: Record<string, string> = {
  contract: 'Contract',
  'full-time': 'Full-Time',
  'part-time': 'Part-Time',
  freelance: 'Freelance',
  'one-time-gig': 'One-Time Gig',
};

const EXPERIENCE_LABELS: Record<string, string> = {
  entry: 'Entry Level',
  mid: 'Mid Level',
  senior: 'Senior Level',
  lead: 'Lead',
  director: 'Director',
  executive: 'Executive',
};

// ============================================================
// HELPERS
// ============================================================

function getSalaryTypeLabel(type?: string | null) {
  if (!type) return '';
  return SALARY_TYPE_LABELS[type] || '';
}

function formatSalaryDisplay(job: Job | null) {
  if (!job) return 'Competitive';
  const currency = job.salary_currency || 'USD';
  let display = 'Competitive';

  if (job.salary_min !== null && job.salary_max !== null) {
    display = `${currency}${job.salary_min.toLocaleString()} – ${currency}${job.salary_max.toLocaleString()}`;
  } else if (job.salary_min !== null) {
    display = `${currency}${job.salary_min.toLocaleString()}+`;
  } else if (job.salary_max !== null) {
    display = `Up to ${currency}${job.salary_max.toLocaleString()}`;
  }

  const suffix = getSalaryTypeLabel(job.salary_type);
  return suffix ? `${display} ${suffix}` : display;
}

function formatRelatedSalary(job: RelatedJob) {
  if (job.salary) return job.salary;
  const currency = job.salary_currency || 'USD';
  let display = 'Competitive';

  if (job.salary_min !== null && job.salary_max !== null) {
    display = `${currency}${job.salary_min.toLocaleString()} – ${currency}${job.salary_max.toLocaleString()}`;
  } else if (job.salary_min !== null) {
    display = `${currency}${job.salary_min.toLocaleString()}+`;
  } else if (job.salary_max !== null) {
    display = `Up to ${currency}${job.salary_max.toLocaleString()}`;
  }

  const suffix = getSalaryTypeLabel(job.salary_type);
  return suffix ? `${display} ${suffix}` : display;
}

function getEmploymentLabel(type: string) {
  return EMPLOYMENT_LABELS[type] || type || 'Not specified';
}

function getExperienceLabel(level: string | null) {
  return EXPERIENCE_LABELS[level || ''] || level || 'Not specified';
}

function formatList(text: string) {
  if (!text) return [];
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^[-•*]\s*/, ''));
}

function normalizeCompany(rawCompany: any): Company | null {
  if (!rawCompany) return null;
  return {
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
  };
}

// ============================================================
// PAGE CONTENT
// ============================================================

function JobDetailContent() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const { selectedCountry, isWorldwide: userIsWorldwide } = useCountry();

  const supabase = useMemo(() => createClient(), []);
  const slug = params.slug as string;

  const [job, setJob] = useState<Job | null>(null);
  const [relatedJobs, setRelatedJobs] = useState<RelatedJob[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showAlertDialog, setShowAlertDialog] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);

  const [isAlertCreated, setIsAlertCreated] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const [skillMatchScore, setSkillMatchScore] = useState<number | null>(null);
  const [eligibilityBadges, setEligibilityBadges] = useState<EligibilityBadge[]>([]);
  const [isEligible, setIsEligible] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const viewTrackedRef = useRef(false);
  const currentDate = useMemo(() => new Date(), []);
  const userCountry = userIsWorldwide ? 'WW' : selectedCountry;

  const getTimeAgo = useCallback(
    (dateString: string) => {
      const diff = Math.floor((currentDate.getTime() - new Date(dateString).getTime()) / (1000 * 60));
      if (diff < 60) return `${Math.max(diff, 0)}m ago`;
      if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
      if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    },
    [currentDate],
  );

  const getDaysUntil = useCallback(
    (dateString: string | null) => {
      if (!dateString) return null;
      return Math.ceil((new Date(dateString).getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    },
    [currentDate],
  );

  const isExpired = useCallback(
    (dateString: string | null) => {
      if (!dateString) return false;
      return new Date(dateString) < currentDate;
    },
    [currentDate],
  );

  const isExpiringSoon = useCallback(
    (dateString: string | null) => {
      if (!dateString) return false;
      const diff = Math.floor((new Date(dateString).getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
      return diff <= 3 && diff >= 0;
    },
    [currentDate],
  );

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    const fetchJob = async () => {
      setIsLoading(true);
      try {
        const now = new Date().toISOString();
        const { data: jobData, error: jobError } = await supabase
          .from('jobs')
          .select(`
            id, title, slug, description, requirements, responsibilities, benefits, location,
            is_remote, is_worldwide, employment_type, salary_min, salary_max, salary_currency,
            salary_type, experience_level, is_featured, is_urgent, posted_at, views_count,
            applications_count, countries, required_skills, referral_url, application_url,
            expires_at, application_deadline, estimated_application_time, project_type,
            duration, payment_type, reference_id, posted_by, category, status, company_id,
            companies (
              id, name, slug, logo_url, description, website_url, is_verified,
              headquarters, company_size, founded_year, countries_accepted, referral_program
            )
          `)
          .eq('slug', slug)
          .eq('status', 'published')
          .eq('is_active', true)
          .or(`expires_at.is.null,expires_at.gt.${now}`)
          .single();

        if (jobError) throw jobError;
        if (!jobData) {
          router.push('/jobs');
          return;
        }

        if (cancelled) return;

        const { data: categoryData } = await supabase
          .from('job_categories')
          .select(`categories ( name )`)
          .eq('job_id', jobData.id)
          .eq('categories.is_active', true);

        const categories = categoryData?.map((item: any) => item.categories?.name).filter(Boolean) || [];
        const categoryArray = jobData.category || [];
        const rawCompany = Array.isArray(jobData.companies) ? jobData.companies[0] : jobData.companies;
        const company = normalizeCompany(rawCompany);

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
          company,
          categories,
        };

        setJob(jobWithDetails);
        setEligibilityBadges(getJobEligibilityBadges(jobWithDetails));
        setIsEligible(isJobEligibleForCountry(jobWithDetails, userCountry));

        if (!viewTrackedRef.current) {
          viewTrackedRef.current = true;
          await supabase.from('jobs').update({ views_count: (jobData.views_count || 0) + 1 }).eq('id', jobData.id);
          await trackJobView({ jobId: jobData.id, jobTitle: jobData.title });
        }
      } catch (error) {
        console.error('Error fetching job:', error);
        if (!cancelled) {
          addError('Failed to load job details');
          router.push('/jobs');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchJob();
    return () => {
      cancelled = true;
    };
  }, [slug, supabase, user?.id, userCountry, router, addError]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      addError('Unable to copy link');
    }
  };

  const handleShare = () => setShowShareDialog(true);

  const handleCreateAlert = async () => {
    if (!user) {
      addError('Please sign in to create job alerts');
      router.push('/sign-in');
      return;
    }
    if (!job) return;

    try {
      const { error } = await supabase.from('job_alerts').insert({
        user_id: user.id,
        keywords: [job.title, ...job.categories, ...job.category_array],
        categories: [...job.categories, ...job.category_array],
        countries: job.countries || [],
        employment_types: [job.employment_type],
        frequency: 'daily',
        is_active: true,
      });

      if (error) throw error;
      setIsAlertCreated(true);
      setShowAlertDialog(false);
      addSuccess(`Job alert created for "${job.title}"`);
    } catch {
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
      const { error } = await supabase.from('user_activity').insert({
        user_id: user.id,
        action_type: 'reported_job',
        entity_type: 'job',
        entity_id: job.id,
        metadata: { reason: reportReason },
      });

      if (error) throw error;
      addSuccess('Job reported successfully.');
      setShowReportDialog(false);
      setReportReason('');
    } catch {
      addError('Failed to report job');
    } finally {
      setIsReporting(false);
    }
  };

  const handleApply = async () => {
    if (!job) return;
    setIsApplying(true);
    try {
      const target = job.referral_url || job.application_url || job.company?.website_url;
      if (!target) {
        addInfo('Application details are not available.');
        return;
      }
      window.open(target, '_blank', 'noopener,noreferrer');
    } catch {
      addError('Unable to process application');
    } finally {
      setIsApplying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto max-w-7xl px-4 py-8">
          <Skeleton className="h-5 w-72 rounded-lg mb-8 bg-blue-50" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <Skeleton className="h-[360px] w-full rounded-3xl bg-blue-50" />
              <Skeleton className="h-[420px] w-full rounded-3xl bg-blue-50" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-[500px] w-full rounded-3xl bg-blue-50" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-blue-600 shadow-sm">
            <Briefcase className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-black text-gray-900">Job not found</h1>
          <p className="mt-2 text-sm text-gray-600">This position may have been removed or expired.</p>
          <Link href="/jobs">
            <Button className="mt-6 rounded-xl px-6 bg-blue-600 text-white hover:bg-blue-700 shadow-sm">
              Browse AI Jobs <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const expired = isExpired(job.expires_at);
  const expiringSoon = isExpiringSoon(job.expires_at);
  const daysUntilDeadline = getDaysUntil(job.application_deadline);
  const allCategories = Array.from(new Set([...job.categories, ...job.category_array]));
  const hasCountryRestriction = !job.is_worldwide && job.countries.length > 0;
  const canApply = !expired && (job.is_worldwide || !hasCountryRestriction || isEligible);

  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-blue-600 selection:text-white">
      {/* STICKY NAV */}
      <header className="sticky top-0 z-40 border-b border-blue-100 bg-white/90 backdrop-blur-xl">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="flex h-14 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <Link href="/jobs" className="flex shrink-0 items-center gap-1.5 font-semibold text-gray-500 hover:text-blue-600">
                <ChevronRight className="h-3.5 w-3.5 rotate-180" /> Jobs
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-300" />
              <span className="truncate font-medium text-gray-900">{job.title}</span>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              <JobSaveButton jobId={job.id} jobTitle={job.title} companyName={job.company?.name} variant="icon" size="default" initialSaved={isSaved} />
              <Button variant="outline" size="icon" onClick={handleShare} className="h-9 w-9 rounded-xl border-blue-200 bg-white text-gray-700 hover:bg-blue-50">
                <Share2 className="h-4 w-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="h-9 w-9 rounded-xl border-blue-200 bg-white text-gray-700 hover:bg-blue-50">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-2xl border-blue-100 bg-white shadow-lg">
                  <DropdownMenuItem onClick={() => setShowAlertDialog(true)} className="hover:bg-blue-50 text-gray-700">
                    <Bell className="mr-2 h-4 w-4 text-blue-600" /> Create Job Alert
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowReportDialog(true)} className="text-red-600 hover:bg-red-50">
                    <AlertCircle className="mr-2 h-4 w-4" /> Report Job
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="container mx-auto max-w-7xl px-4 py-6 pb-28 lg:py-8 lg:pb-12">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-6">
            {/* HERO SECTION */}
            <section className="relative overflow-hidden rounded-[28px] border border-blue-100 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {job.is_featured && (
                  <Badge className="rounded-lg border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-700 shadow-sm">
                    <Star className="mr-1.5 h-3.5 w-3.5 fill-current" /> Featured
                  </Badge>
                )}
                {job.is_urgent && (
                  <Badge className="rounded-lg border-red-200 bg-red-50 px-2.5 py-1 text-red-700 shadow-sm">
                    <Flame className="mr-1.5 h-3.5 w-3.5 fill-current" /> Urgent
                  </Badge>
                )}
                {job.is_worldwide && (
                  <Badge className="rounded-lg border-blue-200 bg-blue-50 px-2.5 py-1 text-blue-700 shadow-sm">
                    <Globe className="mr-1.5 h-3.5 w-3.5" /> Worldwide
                  </Badge>
                )}
                {expiringSoon && !expired && (
                  <Badge className="rounded-lg border-orange-200 bg-orange-50 px-2.5 py-1 text-orange-700 shadow-sm">
                    <Clock className="mr-1.5 h-3.5 w-3.5" /> Closing Soon
                  </Badge>
                )}
              </div>

              <h1 className="max-w-4xl text-3xl font-black tracking-tight text-gray-900 sm:text-4xl lg:text-[44px] lg:leading-[1.08]">
                {job.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                {job.company && (
                  <Link href={`/companies/${job.company.slug}`} className="group flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-blue-100 bg-blue-50">
                      {job.company.logo_url ? (
                        <Image src={job.company.logo_url} alt={job.company.name} width={36} height={36} className="h-full w-full object-cover" unoptimized />
                      ) : (
                        <span className="font-bold text-blue-600">{job.company.name.charAt(0)}</span>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-gray-900 group-hover:text-blue-600">{job.company.name}</span>
                        {job.company.is_verified && <BadgeCheck className="h-4 w-4 text-blue-600" />}
                      </div>
                      <span className="text-xs text-gray-500">Verified company</span>
                    </div>
                  </Link>
                )}
                <span className="hidden text-blue-200 sm:block">/</span>
                <span className="flex items-center gap-1.5 text-sm text-gray-600">
                  <MapPin className="h-4 w-4" />
                  {job.is_remote ? 'Remote' : job.location || 'Location flexible'}
                </span>
                <span className="hidden text-blue-200 sm:block">/</span>
                <span className="text-sm text-gray-500">Posted {getTimeAgo(job.posted_at)}</span>
              </div>

              {/* PRIMARY STATS GRID */}
              <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-2xl border border-blue-100 bg-blue-50/20 p-4 shadow-sm">
                  <CircleDollarSign className="mb-3 h-4 w-4 text-blue-600" />
                  <p className="truncate text-sm font-black text-gray-900">{formatSalaryDisplay(job)}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Compensation</p>
                </div>
                <div className="rounded-2xl border border-blue-100 bg-blue-50/20 p-4 shadow-sm">
                  <Briefcase className="mb-3 h-4 w-4 text-blue-600" />
                  <p className="truncate text-sm font-black text-gray-900">{getEmploymentLabel(job.employment_type)}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Employment</p>
                </div>
                <div className="rounded-2xl border border-blue-100 bg-blue-50/20 p-4 shadow-sm">
                  <Target className="mb-3 h-4 w-4 text-blue-600" />
                  <p className="truncate text-sm font-black text-gray-900">{getExperienceLabel(job.experience_level)}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Experience</p>
                </div>
                <div className="rounded-2xl border border-blue-100 bg-blue-50/20 p-4 shadow-sm">
                  <Clock className="mb-3 h-4 w-4 text-blue-600" />
                  <p className="truncate text-sm font-black text-gray-900">{getTimeAgo(job.posted_at)}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Posted</p>
                </div>
              </div>
            </section>

            {/* CONTENT TABS */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="sticky top-14 z-20 -mx-1 overflow-x-auto bg-white/80 py-2 backdrop-blur-xl">
                <TabsList className="grid min-w-[520px] grid-cols-4 rounded-2xl border border-blue-100 bg-blue-50/30 p-1.5">
                  <TabsTrigger value="overview" className="rounded-xl text-xs font-bold data-[state=active]:bg-blue-600 data-[state=active]:text-white">Overview</TabsTrigger>
                  <TabsTrigger value="requirements" className="rounded-xl text-xs font-bold data-[state=active]:bg-blue-600 data-[state=active]:text-white">Requirements</TabsTrigger>
                  <TabsTrigger value="skills" className="rounded-xl text-xs font-bold data-[state=active]:bg-blue-600 data-[state=active]:text-white">Skills</TabsTrigger>
                  <TabsTrigger value="company" className="rounded-xl text-xs font-bold data-[state=active]:bg-blue-600 data-[state=active]:text-white">Company</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="overview" className="mt-5 space-y-5">
                {job.description && (
                  <ContentCard icon={<FileText className="h-4 w-4" />} title="About this opportunity">
                    <div className="whitespace-pre-wrap text-sm leading-7 text-gray-600">{job.description}</div>
                  </ContentCard>
                )}
                {job.responsibilities && (
                  <ContentCard icon={<Target className="h-4 w-4" />} title="Key responsibilities">
                    <BulletList items={formatList(job.responsibilities)} />
                  </ContentCard>
                )}
                {job.benefits && (
                  <ContentCard icon={<Sparkles className="h-4 w-4" />} title="Benefits & perks">
                    <BulletList items={formatList(job.benefits)} variant="sparkle" />
                  </ContentCard>
                )}
              </TabsContent>

              <TabsContent value="requirements" className="mt-5 space-y-5">
                {job.requirements && (
                  <ContentCard icon={<CheckCircle2 className="h-4 w-4" />} title="What we're looking for">
                    <BulletList items={formatList(job.requirements)} />
                  </ContentCard>
                )}
              </TabsContent>

              <TabsContent value="skills" className="mt-5 space-y-5">
                {job.required_skills.length > 0 && (
                  <ContentCard icon={<Hash className="h-4 w-4" />} title="Required skills">
                    <div className="flex flex-wrap gap-2">
                      {job.required_skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </ContentCard>
                )}
              </TabsContent>

              <TabsContent value="company" className="mt-5">
                {job.company ? (
                  <ContentCard icon={<Building2 className="h-4 w-4" />} title="About the company">
                    <div className="flex flex-col gap-5 sm:flex-row">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-blue-100 bg-blue-50 text-blue-600">
                        {job.company.logo_url ? (
                          <Image src={job.company.logo_url} alt={job.company.name} width={80} height={80} className="h-full w-full object-cover" unoptimized />
                        ) : (
                          <span className="text-3xl font-black">{job.company.name.charAt(0)}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-black text-gray-900">{job.company.name}</h2>
                          {job.company.is_verified && (
                            <Badge className="rounded-lg border-blue-200 bg-blue-50 text-blue-700">
                              <BadgeCheck className="mr-1 h-3.5 w-3.5" /> Verified
                            </Badge>
                          )}
                        </div>
                        <p className="mt-2 text-sm leading-6 text-gray-600">{job.company.description || 'No company description available.'}</p>
                      </div>
                    </div>
                  </ContentCard>
                ) : (
                  <ContentCard icon={<Building2 className="h-4 w-4" />} title="Company">
                    <p className="text-sm text-gray-500">Company information is not available.</p>
                  </ContentCard>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* SIDEBAR */}
          <aside className="hidden space-y-5 lg:block">
            <div className="sticky top-[78px] space-y-5">
              <Card className="overflow-hidden rounded-[28px] border-blue-100 bg-white shadow-sm">
                <div className="border-b border-blue-50 p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Compensation</p>
                  <p className="mt-1 text-2xl font-black tracking-tight text-gray-900">{formatSalaryDisplay(job)}</p>
                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {job.is_remote ? 'Remote position' : job.location || 'Location flexible'}
                  </div>
                </div>

                <div className="space-y-5 p-6">
                  <Button
                    onClick={handleApply}
                    disabled={isApplying || !canApply}
                    className={cn(
                      'h-13 w-full rounded-2xl text-sm font-black shadow-sm transition-all bg-blue-600 text-white hover:bg-blue-700',
                      !canApply && 'cursor-not-allowed opacity-60',
                    )}
                  >
                    {isApplying ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Opening application...
                      </>
                    ) : expired ? (
                      <>
                        <AlertCircle className="mr-2 h-4 w-4" /> Job Expired
                      </>
                    ) : !canApply ? (
                      <>
                        <AlertCircle className="mr-2 h-4 w-4" /> Not Eligible
                      </>
                    ) : (
                      <>
                        <Rocket className="mr-2 h-4 w-4" /> Apply Now
                      </>
                    )}
                  </Button>

                  {!expired && (
                    <div className="grid grid-cols-[1fr_48px] gap-2">
                      <JobSaveButton
                        jobId={job.id}
                        jobTitle={job.title}
                        companyName={job.company?.name}
                        variant="outline"
                        size="default"
                        initialSaved={isSaved}
                        className="h-11 rounded-xl font-bold border-blue-200 text-blue-600 hover:bg-blue-50"
                        showLabel
                      />
                      <Button variant="outline" size="icon" onClick={handleShare} className="h-11 w-12 rounded-xl border-blue-200 text-gray-700 hover:bg-blue-50">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </aside>
        </div>
      </main>

      {/* SHARE DIALOG */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="rounded-3xl border-blue-100 bg-white shadow-xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <Share2 className="h-5 w-5 text-blue-600" /> Share this opportunity
            </DialogTitle>
            <DialogDescription className="text-gray-600">Share this AI job with your professional network.</DialogDescription>
          </DialogHeader>
          <div className="rounded-2xl border border-blue-100 bg-blue-50/30 p-3">
            <p className="truncate text-xs font-medium text-gray-600">{typeof window !== 'undefined' ? window.location.href : ''}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={handleCopyLink} className="rounded-xl border-blue-200 text-blue-600 hover:bg-blue-50">
              {isCopied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
              {isCopied ? 'Copied' : 'Copy link'}
            </Button>
            <Button variant="outline" onClick={() => setShowShareDialog(false)} className="rounded-xl border-blue-200 text-gray-700 hover:bg-blue-50">
              <Share2 className="mr-2 h-4 w-4" /> Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ContentCard({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <Card className="rounded-3xl border-blue-100 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          {icon}
        </div>
        <h2 className="text-base font-black tracking-tight text-gray-900">{title}</h2>
      </div>
      {children}
    </Card>
  );
}

function BulletList({ items, variant = 'check' }: { items: string[]; variant?: 'check' | 'sparkle' }) {
  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="flex items-start gap-3 text-sm leading-6 text-gray-600">
          <span className={cn('mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full', variant === 'sparkle' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600')}>
            {variant === 'sparkle' ? <Sparkles className="h-3 w-3" /> : <Check className="h-3 w-3" />}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function JobDetailPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => console.error('Job Detail page error:', error)}
      onReset={() => window.location.reload()}
    >
      <JobDetailContent />
    </ErrorBoundary>
  );
}
