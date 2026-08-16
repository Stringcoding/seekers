// src/app/(public)/companies/[slug]/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Building2,
  MapPin,
  Globe,
  Users,
  Briefcase,
  Star,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Share2,
  Bookmark,
  BookmarkCheck,
  Copy,
  Check,
  Zap,
  Sparkles,
  Clock,
  DollarSign,
  Grid,
  List,
  ShieldCheck,
  Award,
  ArrowUpRight,
  GraduationCap,
  Loader2,
  ExternalLink,
  Bell,
  Gift,
  Hash,
  Eye,
  TrendingUp,
  Filter,
  X,
  ChevronDown,
  Search,
  Mail,
  FileText,
  Heart,
  Flag,
} from 'lucide-react';
import { FaTwitter, FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
import { isJobEligibleForCountry, getJobEligibilityBadges } from '@/lib/utils/country';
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
import { JobCard } from '@/components/jobs/job-card';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { trackJobView, trackApplication } from '@/lib/actions/analytics/track-country';

// =============================================
// TYPES
// =============================================

interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  full_description: string | null;
  industry: string | null;
  headquarters: string | null;
  founded_year: number | null;
  company_size: string | null;
  website_url: string | null;
  referral_program: string | null;
  application_process: string | null;
  countries_accepted: string[];
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  jobsCount: number;
  rating?: number;
  reviewCount?: number;
  payoutGuarantee?: boolean;
  categories?: string[];
  perks?: string[];
  benefits?: string[];
  culture?: string;
  ratingBreakdown?: {
    rubricClarity: number;
    payoutTimeliness: number;
    adminSupport: number;
  };
  social?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
  jobs?: Job[];
  isAvailableInCountry?: boolean;
}

interface Job {
  id: string;
  title: string;
  slug: string;
  type: string;
  location: string;
  salary: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  salaryType: string | null;
  postedTime: string;
  postedAt: string;
  isRemote: boolean;
  isWorldwide: boolean;
  isFeatured: boolean;
  isUrgent: boolean;
  category: string[];
  categoryArray: string[];
  experienceLevel: string;
  requiredSkills?: string[];
  referralUrl?: string | null;
  applicationUrl?: string | null;
  expiresAt?: string | null;
  estimatedApplicationTime?: number | null;
  countries?: string[];
  isEligible?: boolean; // ✅ ADDED: Optional eligibility field
}

// =============================================
// SALARY HELPER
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
// CONTENT COMPONENT
// =============================================

function CompanyDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const { selectedCountry, isWorldwide: userIsWorldwide } = useCountry();
  const supabase = createClient();

  const slug = params.slug as string;
  const userCountry = userIsWorldwide ? 'WW' : selectedCountry;

  // ============================================
  // STATE DECLARATIONS
  // ============================================

  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'jobs' | 'about' | 'reviews'>('jobs');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedJobType, setSelectedJobType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [viewTracked, setViewTracked] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [jobEligibilityMap, setJobEligibilityMap] = useState<Record<string, boolean>>({});

  // Refs
  const fetchedRef = useRef(false);

  // ============================================
  // FETCH COMPANY DATA - ✅ FIXED with setTimeout
  // ============================================

  const fetchCompany = useCallback(async () => {
    setIsLoading(true);

    try {
      // 1. Fetch company
      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('*')
        .eq('slug', slug)
        .single();

      if (companyError) throw companyError;

      if (!companyData) {
        router.push('/companies');
        return;
      }

      // 2. Get job count with status and expires_at filters
      const { count: jobsCount } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('company_id', companyData.id)
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

      // 3. Fetch jobs for this company
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select(`
          id,
          title,
          slug,
          employment_type,
          location,
          salary_min,
          salary_max,
          salary_currency,
          salary_type,
          is_remote,
          is_worldwide,
          is_featured,
          is_urgent,
          experience_level,
          posted_at,
          required_skills,
          referral_url,
          application_url,
          expires_at,
          estimated_application_time,
          category,
          countries,
          status
        `)
        .eq('company_id', companyData.id)
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
        .order('posted_at', { ascending: false });

      if (jobsError) throw jobsError;

      // 4. Get categories for jobs
      const jobsWithCategories = await Promise.all(
        (jobsData || []).map(async (job: any) => {
          const { data: catData } = await supabase
            .from('job_categories')
            .select(`
              categories (
                name
              )
            `)
            .eq('job_id', job.id)
            .eq('categories.is_active', true);

          const categories = catData?.map((item: any) => item.categories?.name).filter(Boolean) || ['General'];
          const categoryArray = job.category || [];

          // Format posted time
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
            job.salary_type
          );

          // Check eligibility
          const isEligible = isJobEligibleForCountry(job, userCountry);

          return {
            id: job.id,
            title: job.title,
            slug: job.slug,
            type: job.employment_type || 'contract',
            location: job.location || 'Remote',
            salary: salaryDisplay,
            salaryMin: job.salary_min,
            salaryMax: job.salary_max,
            salaryCurrency: job.salary_currency || '$',
            salaryType: job.salary_type,
            postedTime: postedTime,
            postedAt: job.posted_at,
            isRemote: job.is_remote || false,
            isWorldwide: job.is_worldwide || false,
            isFeatured: job.is_featured || false,
            isUrgent: job.is_urgent || false,
            category: categories,
            categoryArray: categoryArray,
            experienceLevel: job.experience_level || 'Mid-Senior',
            requiredSkills: job.required_skills || [],
            referralUrl: job.referral_url,
            applicationUrl: job.application_url,
            expiresAt: job.expires_at,
            estimatedApplicationTime: job.estimated_application_time,
            countries: job.countries || [],
            isEligible: isEligible,
          };
        })
      );

      // Build eligibility map
      const eligibilityMap: Record<string, boolean> = {};
      jobsWithCategories.forEach((job) => {
        eligibilityMap[job.id] = job.isEligible || false;
      });
      setJobEligibilityMap(eligibilityMap);

      // Check if company accepts user's country
      const isAvailableInCountry = userCountry && userCountry !== 'WW' ?
        (companyData.countries_accepted || []).some((c: string) =>
          c.toLowerCase() === userCountry.toLowerCase() ||
          c.toLowerCase().includes(userCountry.toLowerCase())
        ) || false : true;

      // Build company object
      const companyWithDetails: Company = {
        ...companyData,
        jobsCount: jobsCount || 0,
        jobs: jobsWithCategories,
        payoutGuarantee: companyData.is_verified || false,
        categories: ['AI Training', 'Data Annotation', 'Machine Learning'],
        perks: ['Remote Work', 'Flexible Hours', 'Competitive Pay'],
        benefits: [
          'Competitive compensation package',
          'Flexible working hours',
          'Remote-first culture',
          'Professional development opportunities'
        ],
        culture: `${companyData.name} is dedicated to advancing AI capabilities through high-quality human feedback and evaluation.`,
        rating: companyData.rating || 4.5,
        reviewCount: companyData.review_count || 0,
        ratingBreakdown: {
          rubricClarity: companyData.rating_breakdown?.rubric_clarity || 4.5,
          payoutTimeliness: companyData.rating_breakdown?.payout_timeliness || 4.6,
          adminSupport: companyData.rating_breakdown?.admin_support || 4.4,
        },
        social: {
          linkedin: `https://linkedin.com/company/${companyData.slug}`,
          twitter: `https://twitter.com/${companyData.slug}`,
        },
        isAvailableInCountry: isAvailableInCountry,
      };

      setCompany(companyWithDetails);

      // Track company view with country analytics
      if (!viewTracked) {
        await supabase.from('user_activity').insert({
          user_id: user?.id || null,
          action_type: 'view_company',
          entity_type: 'company',
          entity_id: companyData.id,
          metadata: {
            source: 'company_detail',
            slug: slug,
            country: userCountry,
          },
        });
        setViewTracked(true);
      }

    } catch (error: any) {
      console.error('Error fetching company:', error);
      addError('Failed to load company details');
      router.push('/companies');
    } finally {
      setIsLoading(false);
    }
  }, [slug, supabase, addError, router, user, userCountry, viewTracked]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current && slug) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchCompany();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchCompany, slug]);

  // ============================================
  // CHECK SAVED COMPANY
  // ============================================

  useEffect(() => {
    if (!user || !company) return;

    const checkSaved = async () => {
      const { data } = await supabase
        .from('saved_companies')
        .select('id')
        .eq('user_id', user.id)
        .eq('company_id', company.id)
        .maybeSingle();

      setIsSaved(!!data);
    };

    checkSaved();
  }, [user, company, supabase]);

  // ============================================
  // COPY LINK
  // ============================================

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  // ============================================
  // SHARE
  // ============================================

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: `${company?.name} - AI Partner Profile`,
        text: `Explore verified AI contract tasks with ${company?.name} on AI Seeker`,
        url: window.location.href,
      });
    } else {
      setIsShareDialogOpen(true);
    }
  };

  // ============================================
  // TOGGLE SAVE COMPANY
  // ============================================

  const toggleSaveCompany = async () => {
    if (!user) {
      addError('Please sign in to save companies');
      router.push('/sign-in');
      return;
    }

    if (!company) return;
    setIsSaving(true);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_companies')
          .delete()
          .eq('user_id', user.id)
          .eq('company_id', company.id);

        if (error) throw error;
        setIsSaved(false);
        addSuccess('Company removed from saved list');
      } else {
        const { error } = await supabase
          .from('saved_companies')
          .insert({
            user_id: user.id,
            company_id: company.id,
          });

        if (error) throw error;
        setIsSaved(true);
        addSuccess('Company saved successfully!');
      }
    } catch (error: any) {
      console.error('Error toggling saved company:', error);
      addError('Failed to update saved status');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // CREATE COMPANY ALERT
  // ============================================

  const createCompanyAlert = async () => {
    if (!user) {
      addError('Please sign in to create job alerts');
      router.push('/sign-in');
      return;
    }

    if (!company) return;

    try {
      const { error } = await supabase
        .from('job_alerts')
        .insert({
          user_id: user.id,
          keywords: [company.name, ...(company.categories || [])],
          categories: company.categories || [],
          countries: company.countries_accepted || [],
          is_active: true,
          frequency: 'daily',
        });

      if (error) throw error;

      addSuccess(`Job alert created for "${company.name}"`);
      setIsAlertDialogOpen(false);
    } catch (error: any) {
      console.error('Error creating job alert:', error);
      addError('Failed to create job alert');
    }
  };

  // ============================================
  // HANDLE APPLY - ✅ FIXED: category type
  // ============================================

  const handleApply = async (job: Job) => {
    if (!user) {
      addError('Please sign in to apply');
      router.push('/sign-in');
      return;
    }

    try {
      // Track application with country context
      await trackApplication({
        userId: user.id,
        jobId: job.id,
        jobTitle: job.title,
        companyId: company?.id,
        companyName: company?.name,
        countryCode: userCountry,
        category: (job.category[0] || job.categoryArray[0] || null) ?? undefined,
        isWorldwide: job.isWorldwide || false,
        applicationType: job.referralUrl ? 'referral' : 'direct',
        pageUrl: `/companies/${company?.slug}`,
      });

      // User activity
      await supabase.from('user_activity').insert({
        user_id: user.id,
        action_type: 'application_click',
        entity_type: 'job',
        entity_id: job.id,
        metadata: {
          has_referral: !!job.referralUrl,
          url: job.referralUrl || job.applicationUrl,
          source: 'company_detail',
          company: company?.name,
          timestamp: new Date().toISOString(),
          country: userCountry,
        },
      });

      if (job.referralUrl) {
        await supabase.from('referral_clicks').insert({
          job_id: job.id,
          user_id: user.id,
          country: userCountry || '',
          user_agent: navigator.userAgent,
          clicked_at: new Date().toISOString(),
        });
        addInfo('Applying via referral link - supports this platform');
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
  // GET UNIQUE JOB TYPES AND CATEGORIES
  // ============================================

  const jobTypes = company?.jobs
    ? ['all', ...new Set(company.jobs.map(j => j.type))]
    : ['all'];

  const jobCategories = company?.jobs
    ? ['all', ...new Set(company.jobs.flatMap(j => [...j.category, ...j.categoryArray]))]
    : ['all'];

  const filteredJobs = company?.jobs?.filter(job => {
    if (selectedJobType !== 'all' && job.type !== selectedJobType) return false;
    if (selectedCategory !== 'all') {
      const allCategories = [...job.category, ...job.categoryArray];
      if (!allCategories.some(cat => cat.toLowerCase().includes(selectedCategory.toLowerCase()))) return false;
    }
    return true;
  }) || [];

  // ============================================
  // TRANSFORM JOB FOR CARD - ✅ FIXED: includes isEligible
  // ============================================

  const transformJobForCard = (job: Job) => {
    const isEligible = job.isEligible || jobEligibilityMap[job.id] || job.isWorldwide || false;
    
    return {
      id: job.id,
      title: job.title,
      slug: job.slug,
      company: company?.name || 'Unknown',
      companyLogo: company?.logo_url || undefined,
      companySlug: company?.slug,
      companyVerified: company?.is_verified,
      location: job.location || 'Remote',
      salary: job.salary,
      salaryMin: job.salaryMin ?? undefined,
      salaryMax: job.salaryMax ?? undefined,
      salaryCurrency: job.salaryCurrency,
      salaryType: job.salaryType as 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task' | undefined,
      postedAt: job.postedAt,
      postedTime: job.postedTime,
      type: job.type as 'contract' | 'full-time' | 'part-time' | 'freelance' | 'one-time-gig',
      category: job.category,
      isFeatured: job.isFeatured,
      isRemote: job.isRemote,
      isUrgent: job.isUrgent,
      isWorldwide: job.isWorldwide || false,
      countries: job.countries || [],
      experienceLevel: job.experienceLevel as 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined,
      views: 0,
      applicationCount: 0,
      requiredSkills: job.requiredSkills,
      referralUrl: job.referralUrl,
      applicationUrl: job.applicationUrl,
      saved: false,
      expiresAt: job.expiresAt,
      estimatedApplicationTime: job.estimatedApplicationTime,
      isEligible: isEligible, // ✅ Added
    };
  };

  const handleLogoError = () => {
    setLogoError(true);
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground animate-pulse">
        <div className="border-b border-border/40 bg-muted/10 backdrop-blur-md">
          <div className="container mx-auto px-4 py-3 max-w-6xl">
            <Skeleton className="h-4 w-48 rounded-md" />
          </div>
        </div>
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-muted/20 border-b border-border/40 py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-start gap-4">
                  <Skeleton className="w-20 h-20 rounded-2xl" />
                  <div className="space-y-3 flex-1">
                    <Skeleton className="h-8 w-3/4 rounded-md" />
                    <Skeleton className="h-4 w-full rounded-md" />
                    <Skeleton className="h-4 w-1/2 rounded-md" />
                  </div>
                </div>
              </div>
              <div className="p-6 rounded-2xl bg-background/60 backdrop-blur-md border border-border/60 shadow-xl space-y-4">
                <Skeleton className="h-6 w-1/2 rounded-md" />
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            </div>
          </div>
        </section>
        <div className="container mx-auto px-4 py-12 max-w-6xl space-y-6">
          <Skeleton className="h-12 w-full rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!company) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground transition-colors duration-300">

        {/* Top Breadcrumb */}
        <div className="border-b border-border/40 bg-muted/20 backdrop-blur-md">
          <div className="container mx-auto px-4 py-3 max-w-6xl">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
              <Link href="/" className="hover:text-primary transition-colors">Home</Link>
              <ChevronRight className="h-3 w-3 opacity-60" />
              <Link href="/companies" className="hover:text-primary transition-colors">AI Labs &amp; Employers</Link>
              <ChevronRight className="h-3 w-3 opacity-60" />
              <span className="text-foreground font-semibold truncate">{company.name}</span>
            </div>
          </div>
        </div>

        {/* Hero Header */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-muted/20 border-b border-border/40">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

          <div className="container mx-auto px-4 py-10 md:py-16 max-w-6xl relative z-10">
            <div className="grid lg:grid-cols-3 gap-8 items-start">

              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-start gap-5 sm:gap-6">

                  {/* Logo with fallback */}
                  <div className="relative w-18 h-18 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-background to-muted border border-border/80 shadow-lg shadow-primary/5 flex items-center justify-center text-3xl sm:text-4xl font-black text-primary shrink-0 backdrop-blur-md group transition-all duration-300 hover:scale-105 overflow-hidden">
                    {company.logo_url && !logoError ? (
                      <Image
                        src={company.logo_url}
                        alt={company.name}
                        fill
                        className="object-contain p-2"
                        sizes="(max-width: 96px) 96px, 96px"
                        onError={handleLogoError}
                      />
                    ) : (
                      company.name.charAt(0)
                    )}
                  </div>

                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-2xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                        {company.name}
                      </h1>
                      {company.is_verified && (
                        <Badge variant="secondary" className="text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 gap-1.5 px-2.5 py-1 shadow-xs">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                        </Badge>
                      )}
                      {company.payoutGuarantee && (
                        <Badge variant="outline" className="text-[11px] font-semibold bg-primary/10 text-primary border-primary/25 gap-1.5 px-2.5 py-1 shadow-xs">
                          <ShieldCheck className="h-3.5 w-3.5" /> Guaranteed Payouts
                        </Badge>
                      )}
                      {company.isAvailableInCountry && (
                        <Badge variant="outline" className="text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 gap-1.5 px-2.5 py-1 shadow-xs">
                          <Globe className="h-3.5 w-3.5" /> Available in Your Country
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed font-normal">
                      {company.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground pt-1 font-medium">
                      <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-primary/80" /> {company.headquarters || 'Remote'}</span>
                      <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4 text-primary/80" /> {company.company_size || 'Various'}</span>
                      {company.founded_year && (
                        <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4 text-primary/80" /> Est. {company.founded_year}</span>
                      )}
                      <span className="flex items-center gap-1.5 font-semibold text-foreground"><Star className="h-4 w-4 text-amber-500 fill-current" /> {company.rating?.toFixed(1) || '4.5'} <span className="text-muted-foreground font-normal">({company.reviewCount || 0} reviews)</span></span>
                    </div>

                    {/* Countries accepted */}
                    {company.countries_accepted && company.countries_accepted.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-xs text-muted-foreground font-medium flex items-center gap-1 mr-1">
                          <Globe className="h-3.5 w-3.5 text-primary" /> Accepts:
                        </span>
                        {company.countries_accepted.slice(0, 5).map((country: string) => (
                          <Badge key={country} variant="outline" className="text-[10px] py-0.5 px-2 font-medium bg-background/50 backdrop-blur-xs">
                            {country}
                          </Badge>
                        ))}
                        {company.countries_accepted.length > 5 && (
                          <span className="text-[10px] text-muted-foreground font-medium">
                            +{company.countries_accepted.length - 5} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Referral program */}
                    {company.referral_program && (
                      <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg w-fit shadow-xs">
                        <Gift className="h-4 w-4" />
                        <span className="font-semibold">{company.referral_program}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tag Badges */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {company.categories?.map((cat) => (
                    <Badge key={cat} variant="secondary" className="text-xs px-3 py-1 font-medium bg-secondary/80 backdrop-blur-xs hover:bg-secondary transition-colors">
                      {cat}
                    </Badge>
                  ))}
                  {company.perks?.map((perk) => (
                    <Badge key={perk} variant="outline" className="text-xs px-3 py-1 font-medium text-muted-foreground border-border/80 bg-background/30 backdrop-blur-xs">
                      {perk}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Quick Action Card - Glassmorphism */}
              <div className="p-6 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 shadow-xl shadow-primary/5 space-y-4 transition-all duration-300 hover:shadow-2xl">
                <div className="space-y-1.5">
                  <h3 className="font-bold text-sm sm:text-base flex items-center gap-2 text-foreground">
                    <Sparkles className="h-4 w-4 text-primary animate-pulse" /> Fast-Track Applications
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Applicants with verified AI Seeker Academy skill badges receive priority review from {company.name}.
                  </p>
                </div>

                <Button size="lg" className="w-full text-xs sm:text-sm font-bold gap-2 h-11 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200" asChild>
                  <a href="#open-positions">
                    <Briefcase className="h-4 w-4" /> View {company.jobsCount} Open Tasks
                  </a>
                </Button>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {company.website_url && (
                    <Button variant="outline" size="sm" asChild className="text-xs font-semibold gap-1.5 h-9 bg-background/50 hover:bg-muted/50 transition-all">
                      <a href={company.website_url} target="_blank" rel="noopener noreferrer">
                        <Globe className="h-3.5 w-3.5 text-primary" /> Website <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
                      </a>
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleSaveCompany}
                    className="text-xs font-semibold gap-1.5 h-9 bg-background/50 hover:bg-muted/50 transition-all"
                    disabled={isSaving}
                  >
                    {isSaved ? (
                      <><BookmarkCheck className="h-3.5 w-3.5 text-primary fill-primary" /> Saved</>
                    ) : (
                      <><Bookmark className="h-3.5 w-3.5" /> Save</>
                    )}
                  </Button>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-border/60 text-xs">
                  <Button variant="ghost" size="sm" onClick={handleCopyLink} className="flex-1 text-xs h-8 gap-1.5 font-medium hover:bg-primary/5 hover:text-primary transition-colors">
                    {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {isCopied ? 'Copied' : 'Copy Link'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleShare} className="flex-1 text-xs h-8 gap-1.5 font-medium hover:bg-primary/5 hover:text-primary transition-colors">
                    <Share2 className="h-3.5 w-3.5" /> Share
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsAlertDialogOpen(true)} className="flex-1 text-xs h-8 gap-1.5 font-medium hover:bg-primary/5 hover:text-primary transition-colors">
                    <Bell className="h-3.5 w-3.5" /> Alert
                  </Button>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Tabs Bar - Glassmorphism Sticky Header */}
        <div className="border-b border-border/40 bg-background/80 backdrop-blur-xl sticky top-0 z-20 shadow-xs">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex gap-4 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab('jobs')}
                className={cn(
                  'px-4 py-3.5 text-xs sm:text-sm font-bold transition-all relative whitespace-nowrap flex items-center gap-2',
                  activeTab === 'jobs'
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Briefcase className="h-4 w-4" />
                Open AI Tasks ({company.jobsCount})
                {activeTab === 'jobs' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary shadow-sm shadow-primary" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={cn(
                  'px-4 py-3.5 text-xs sm:text-sm font-bold transition-all relative whitespace-nowrap flex items-center gap-2',
                  activeTab === 'about'
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <FileText className="h-4 w-4" />
                About &amp; Evaluation Standards
                {activeTab === 'about' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary shadow-sm shadow-primary" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={cn(
                  'px-4 py-3.5 text-xs sm:text-sm font-bold transition-all relative whitespace-nowrap flex items-center gap-2',
                  activeTab === 'reviews'
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Star className="h-4 w-4" />
                Contractor Experience ({company.reviewCount || 0})
                {activeTab === 'reviews' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary shadow-sm shadow-primary" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Main Tab Content */}
        <div id="open-positions" className="container mx-auto px-4 py-10 max-w-6xl">

          {/* TAB 1: JOBS & TASKS */}
          {activeTab === 'jobs' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-6">
                <div>
                  <h2 className="text-xl font-black tracking-tight text-foreground">Active Evaluation Projects &amp; Open Roles</h2>
                  <p className="text-xs sm:text-sm text-muted-foreground font-medium mt-0.5">
                    Direct contracts vetted by AI Seeker. All hourly tasks include verified payout protection.
                  </p>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  {/* Job Type Filter */}
                  <Select value={selectedJobType} onValueChange={setSelectedJobType}>
                    <SelectTrigger className="w-[130px] h-10 text-xs font-semibold rounded-xl bg-muted/40 backdrop-blur-md border-border/80 shadow-xs hover:border-primary/40 transition-colors">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/80 shadow-xl">
                      {jobTypes.map((type) => (
                        <SelectItem key={type} value={type} className="text-xs font-medium py-2">
                          {type === 'all' ? 'All Types' : type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Category Filter */}
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-[130px] h-10 text-xs font-semibold rounded-xl bg-muted/40 backdrop-blur-md border-border/80 shadow-xs hover:border-primary/40 transition-colors">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/80 shadow-xl">
                      {jobCategories.map((cat) => (
                        <SelectItem key={cat} value={cat} className="text-xs font-medium py-2">
                          {cat === 'all' ? 'All Categories' : cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex items-center gap-1 p-1 bg-muted/40 backdrop-blur-md rounded-xl border border-border/80 shadow-xs">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={cn(
                        'p-2 rounded-lg text-xs transition-all duration-200',
                        viewMode === 'grid' ? 'bg-background text-primary font-bold shadow-md shadow-primary/5' : 'text-muted-foreground hover:text-foreground'
                      )}
                      title="Grid view"
                    >
                      <Grid className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={cn(
                        'p-2 rounded-lg text-xs transition-all duration-200',
                        viewMode === 'list' ? 'bg-background text-primary font-bold shadow-md shadow-primary/5' : 'text-muted-foreground hover:text-foreground'
                      )}
                      title="List view"
                    >
                      <List className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Job Grid / List */}
              {filteredJobs.length > 0 ? (
                <div className={cn(
                  'grid gap-6',
                  viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                )}>
                  {filteredJobs.map((job) => (
                    viewMode === 'grid' ? (
                      <JobCard
                        key={job.id}
                        job={transformJobForCard(job)}
                        viewMode="grid"
                        showEligibility={true}
                      />
                    ) : (
                      <div key={job.id} className="p-6 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 hover:border-primary/40 transition-all duration-300 space-y-4 shadow-sm hover:shadow-xl hover:shadow-primary/5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <Link href={`/jobs/${job.slug}`} className="font-bold text-base sm:text-lg hover:text-primary transition-colors line-clamp-1">
                              {job.title}
                            </Link>
                            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
                              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold"><DollarSign className="h-3.5 w-3.5" /> {job.salary}</span>
                              <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary/80" /> {job.location}</span>
                              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {job.postedTime}</span>
                              {job.isWorldwide && (
                                <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 text-[10px] font-bold">🌍 Worldwide</Badge>
                              )}
                              {!job.isWorldwide && job.countries && job.countries.length > 0 && job.isEligible && (
                                <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px] font-bold">✅ Eligible</Badge>
                              )}
                            </div>
                          </div>
                          <Badge variant="secondary" className="text-xs font-semibold px-2.5 py-1 shrink-0 capitalize bg-secondary/80">
                            {job.type}
                          </Badge>
                        </div>

                        {/* Skill Badge Recommendation */}
                        {job.requiredSkills && job.requiredSkills.length > 0 && (
                          <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 text-xs text-primary flex items-center gap-2 flex-wrap">
                            <GraduationCap className="h-4 w-4 shrink-0" />
                            <span className="font-semibold">Required Skills:</span>
                            {job.requiredSkills.slice(0, 3).map((skill) => (
                              <Badge key={skill} variant="outline" className="text-[10px] py-0.5 px-2 font-medium bg-background/80 border-primary/20">
                                {skill}
                              </Badge>
                            ))}
                            {job.requiredSkills.length > 3 && (
                              <span className="text-[10px] text-muted-foreground font-medium">+{job.requiredSkills.length - 3} more</span>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60">
                          <div className="flex flex-wrap gap-1.5">
                            {job.category.slice(0, 3).map((cat) => (
                              <Badge key={cat} variant="outline" className="text-[11px] px-2.5 py-0.5 font-medium border-border/80">
                                {cat}
                              </Badge>
                            ))}
                            {job.category.length > 3 && (
                              <Badge variant="outline" className="text-[11px] px-2.5 py-0.5 font-medium border-border/80">
                                +{job.category.length - 3}
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5">
                            {job.referralUrl && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/25 px-2 py-1 font-semibold">
                                    <Gift className="h-3.5 w-3.5" />
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent>Referral link available</TooltipContent>
                              </Tooltip>
                            )}
                            <Button
                              size="sm"
                              className={cn(
                                "text-xs h-9 px-4 gap-1.5 font-bold shadow-md transition-all",
                                (job.isEligible || job.isWorldwide)
                                  ? "shadow-primary/10 hover:scale-[1.02] active:scale-[0.98]"
                                  : "opacity-50 cursor-not-allowed shadow-none"
                              )}
                              onClick={() => handleApply(job)}
                              disabled={!job.isEligible && !job.isWorldwide}
                            >
                              {(job.isEligible || job.isWorldwide) ? (
                                <>Apply Now <ChevronRight className="h-3.5 w-3.5" /></>
                              ) : (
                                <>Not Eligible</>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    )
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 border border-dashed border-border/80 rounded-2xl bg-muted/20 backdrop-blur-md space-y-3">
                  <Briefcase className="h-10 w-10 mx-auto text-muted-foreground/60 animate-bounce" />
                  <h3 className="text-base font-bold text-foreground">No active public tasks right now</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">Check back shortly or complete Academy sandbox evaluations for exclusive invite-only roles.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ABOUT */}
          {activeTab === 'about' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="p-8 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 shadow-xl shadow-primary/5 space-y-4 transition-all duration-300">
                <h2 className="text-lg font-black tracking-tight text-foreground flex items-center gap-2.5">
                  <Building2 className="h-5 w-5 text-primary" /> About {company.name}
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-normal">
                  {company.full_description || company.description || `${company.name} is a leading AI platform.`}
                </p>
              </div>

              {/* Application Process */}
              {company.application_process && (
                <div className="p-8 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 shadow-xl shadow-primary/5 space-y-4 transition-all duration-300">
                  <h2 className="text-lg font-black tracking-tight text-foreground flex items-center gap-2.5">
                    <FileText className="h-5 w-5 text-primary" />
                    Application Process
                  </h2>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-normal">
                    {company.application_process}
                  </p>
                </div>
              )}

              <div className="p-8 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 shadow-xl shadow-primary/5 space-y-4 transition-all duration-300">
                <h2 className="text-lg font-black tracking-tight text-foreground flex items-center gap-2.5">
                  <Sparkles className="h-5 w-5 text-primary" /> Evaluation Philosophy &amp; Culture
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-normal">
                  {company.culture || `${company.name} is dedicated to advancing AI capabilities through high-quality human feedback and evaluation.`}
                </p>
              </div>

              <div className="p-8 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 shadow-xl shadow-primary/5 space-y-5 transition-all duration-300">
                <h2 className="text-lg font-black tracking-tight text-foreground flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-primary" /> Contractor Guarantees &amp; Perks
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {company.benefits?.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-3 text-sm text-muted-foreground font-medium p-3 rounded-xl bg-muted/30 border border-border/50">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Countries Accepted */}
              {company.countries_accepted && company.countries_accepted.length > 0 && (
                <div className="p-8 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 shadow-xl shadow-primary/5 space-y-4 transition-all duration-300">
                  <h2 className="text-lg font-black tracking-tight text-foreground flex items-center gap-2.5">
                    <Globe className="h-5 w-5 text-primary" />
                    Countries Accepted
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {company.countries_accepted.map((country: string) => (
                      <Badge key={country} variant="outline" className="text-xs font-semibold py-1.5 px-3 bg-secondary/40 border-border/80">
                        {country}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-8 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 shadow-xl shadow-primary/5 space-y-4 transition-all duration-300">
                <h2 className="text-lg font-black tracking-tight text-foreground flex items-center gap-2.5">
                  <Globe className="h-5 w-5 text-primary" /> Official Links &amp; Socials
                </h2>
                <div className="flex flex-wrap gap-3">
                  {company.website_url && (
                    <a href={company.website_url} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-xl border border-border/80 hover:bg-muted/60 text-xs font-semibold flex items-center gap-2 transition-all shadow-xs">
                      <Globe className="h-4 w-4 text-primary" /> Website
                    </a>
                  )}
                  {company.social?.linkedin && (
                    <a href={company.social.linkedin} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-xl border border-border/80 hover:bg-muted/60 text-xs font-semibold flex items-center gap-2 transition-all shadow-xs">
                      <FaLinkedin className="h-4 w-4 text-primary" /> LinkedIn
                    </a>
                  )}
                  {company.social?.twitter && (
                    <a href={company.social.twitter} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-xl border border-border/80 hover:bg-muted/60 text-xs font-semibold flex items-center gap-2 transition-all shadow-xs">
                      <FaTwitter className="h-4 w-4 text-sky-500" /> Twitter
                    </a>
                  )}
                  {company.social?.github && (
                    <a href={company.social.github} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-xl border border-border/80 hover:bg-muted/60 text-xs font-semibold flex items-center gap-2 transition-all shadow-xs">
                      <FaGithub className="h-4 w-4" /> GitHub
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: REVIEWS & CONTRACTOR EXPERIENCE */}
          {activeTab === 'reviews' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              {/* Rating Summary Card */}
              <div className="p-8 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 shadow-xl shadow-primary/5 grid sm:grid-cols-3 gap-6 items-center">
                <div className="text-center sm:border-r sm:border-border/60 sm:pr-8 space-y-2">
                  <div className="text-5xl font-black text-foreground">{company.rating?.toFixed(1) || '4.5'}</div>
                  <div className="flex justify-center gap-1 my-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={cn('h-4 w-4', i < Math.floor(company.rating || 4.5) ? 'text-amber-500 fill-current' : 'text-muted-foreground/30')} />
                    ))}
                  </div>
                  <div className="text-xs font-medium text-muted-foreground">Based on {company.reviewCount || 0} contractor logs</div>
                </div>

                <div className="sm:col-span-2 space-y-3.5 text-xs font-medium">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground font-semibold">Rubric Clarity &amp; Guidelines</span>
                      <span className="font-bold text-foreground">{company.ratingBreakdown?.rubricClarity.toFixed(1) || '4.5'} / 5.0</span>
                    </div>
                    <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden">
                      <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${((company.ratingBreakdown?.rubricClarity || 4.5) / 5) * 100}%` }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground font-semibold">Payout Timeliness</span>
                      <span className="font-bold text-foreground">{company.ratingBreakdown?.payoutTimeliness.toFixed(1) || '4.6'} / 5.0</span>
                    </div>
                    <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${((company.ratingBreakdown?.payoutTimeliness || 4.6) / 5) * 100}%` }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground font-semibold">Admin &amp; Slack Support</span>
                      <span className="font-bold text-foreground">{company.ratingBreakdown?.adminSupport.toFixed(1) || '4.4'} / 5.0</span>
                    </div>
                    <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${((company.ratingBreakdown?.adminSupport || 4.4) / 5) * 100}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Individual Reviews */}
              <div className="space-y-4">
                {(company.reviewCount ?? 0) > 0 ? (
                  <div className="p-6 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 shadow-md text-center space-y-2 transition-all duration-300">
                    <Star className="h-8 w-8 text-amber-500 mx-auto" />
                    <p className="text-sm text-muted-foreground font-medium">
                      {(company.reviewCount ?? 0)} contractor reviews available
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Reviews will be displayed here once integrated with the database.
                    </p>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-background/80 backdrop-blur-xl border border-border/80 shadow-md text-center space-y-2 transition-all duration-300">
                    <Star className="h-8 w-8 text-muted-foreground/30 mx-auto" />
                    <p className="text-sm text-muted-foreground font-medium">No reviews yet</p>
                    <p className="text-xs text-muted-foreground">Be the first to share your experience</p>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Share Dialog */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent className="rounded-2xl border-border/80 shadow-2xl backdrop-blur-xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-black">Share this company</DialogTitle>
              <DialogDescription className="text-xs">
                Share {company?.name} with your network
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="flex gap-2">
                <Input
                  value={`${window.location.origin}/companies/${company?.slug}`}
                  readOnly
                  className="flex-1 text-xs h-10 rounded-xl bg-muted/40"
                />
                <Button
                  variant="outline"
                  className="h-10 px-4 rounded-xl font-semibold"
                  onClick={async () => {
                    await navigator.clipboard.writeText(`${window.location.origin}/companies/${company?.slug}`);
                    addSuccess('Link copied to clipboard');
                    setIsShareDialogOpen(false);
                  }}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 gap-2 h-10 text-xs font-semibold rounded-xl bg-background/50 hover:bg-muted/60"
                  onClick={() => {
                    window.open(
                      `https://twitter.com/intent/tweet?text=Check out ${company?.name} - a leading AI platform with ${company?.jobsCount} open roles&url=${window.location.origin}/companies/${company?.slug}`,
                      '_blank'
                    );
                    setIsShareDialogOpen(false);
                  }}
                >
                  <FaTwitter className="h-4 w-4 text-sky-500" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2 h-10 text-xs font-semibold rounded-xl bg-background/50 hover:bg-muted/60"
                  onClick={() => {
                    window.open(
                      `https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/companies/${company?.slug}`,
                      '_blank'
                    );
                    setIsShareDialogOpen(false);
                  }}
                >
                  <FaLinkedin className="h-4 w-4 text-primary" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2 h-10 text-xs font-semibold rounded-xl bg-background/50 hover:bg-muted/60"
                  onClick={() => {
                    window.open(
                      `mailto:?subject=${company?.name} - AI Platform&body=Check out ${company?.name}: ${window.location.origin}/companies/${company?.slug}`,
                      '_blank'
                    );
                    setIsShareDialogOpen(false);
                  }}
                >
                  <Mail className="h-4 w-4 text-primary" />
                  Email
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Job Alert Dialog */}
        <Dialog open={isAlertDialogOpen} onOpenChange={setIsAlertDialogOpen}>
          <DialogContent className="rounded-2xl border-border/80 shadow-2xl backdrop-blur-xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-black">Create Job Alert</DialogTitle>
              <DialogDescription className="text-xs">
                Get notified when new jobs at &quot;{company?.name}&quot; are posted.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="p-4 bg-muted/40 rounded-xl border border-border/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold">
                    {company?.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-sm">{company?.name}</p>
                    <p className="text-xs text-muted-foreground font-medium">
                      {company?.industry || 'AI Platform'} &bull; {company?.jobsCount} open roles
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground font-medium">
                We&apos;ll send you an instant notification when new matching roles become available.
              </p>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setIsAlertDialogOpen(false)} className="rounded-xl h-10 text-xs font-semibold">
                Cancel
              </Button>
              <Button onClick={createCompanyAlert} className="rounded-xl h-10 text-xs font-bold shadow-lg shadow-primary/20">
                Create Alert
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function CompanyDetailPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Company Detail page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <CompanyDetailContent />
    </ErrorBoundary>
  );
}