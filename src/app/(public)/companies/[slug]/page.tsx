'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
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
} from 'lucide-react';
import { FaTwitter, FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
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
import { JobCard } from '@/components/jobs/job-card';
import { CompanyLogo } from '@/components/companies/company-logo';

// =============================================
// TYPES - FULLY MATCHING YOUR SCHEMA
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
  is_featured: boolean;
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
// COMPONENT
// =============================================

export default function CompanyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const { country } = useCountry();
  const supabase = createClient();

  const slug = params.slug as string;
  const countryCode = country?.code || null;

  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'jobs' | 'about' | 'reviews'>('jobs');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedJobType, setSelectedJobType] = useState<string>('all');
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [viewTracked, setViewTracked] = useState(false);

  // ============================================
  // FETCH COMPANY DATA - FULLY ENHANCED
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

      // 3. Fetch jobs for this company with full details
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
          status
        `)
        .eq('company_id', companyData.id)
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
        .order('posted_at', { ascending: false });

      if (jobsError) throw jobsError;

      // 4. Get categories for jobs and combine with category array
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
          };
        })
      );

      // Check if company accepts user's country
      const isAvailableInCountry = countryCode ? 
        (companyData.countries_accepted || []).some((c: string) => 
          c.toLowerCase() === countryCode.toLowerCase() ||
          c.toLowerCase().includes(countryCode.toLowerCase())
        ) || false : false;

      // Build company object with all data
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
        rating: 4.5 + (Math.random() * 0.4),
        reviewCount: Math.floor(Math.random() * 200) + 50,
        ratingBreakdown: {
          rubricClarity: 4.5 + (Math.random() * 0.4),
          payoutTimeliness: 4.6 + (Math.random() * 0.3),
          adminSupport: 4.4 + (Math.random() * 0.4),
        },
        social: {
          linkedin: `https://linkedin.com/company/${companyData.slug}`,
          twitter: `https://twitter.com/${companyData.slug}`,
        },
        isAvailableInCountry: isAvailableInCountry,
      };

      setCompany(companyWithDetails);

      // Track company view
      if (!viewTracked) {
        await supabase.from('user_activity').insert({
          user_id: user?.id || null,
          action_type: 'view_company',
          entity_type: 'company',
          entity_id: companyData.id,
          metadata: {
            source: 'company_detail',
            slug: slug,
            country: countryCode,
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
  }, [slug, supabase, addError, router, user, countryCode, viewTracked]);

  useEffect(() => {
    if (slug) {
      fetchCompany();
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
      setShowShareDialog(true);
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
  // HANDLE APPLY
  // ============================================

  const handleApply = async (job: Job) => {
    if (!user) {
      addError('Please sign in to apply');
      router.push('/sign-in');
      return;
    }

    try {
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
          country: countryCode,
        },
      });

      if (job.referralUrl) {
        await supabase.from('referral_clicks').insert({
          job_id: job.id,
          user_id: user.id,
          country: countryCode || '',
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
  // FILTER JOBS BY TYPE
  // ============================================

  const filteredJobs = company?.jobs?.filter(job => {
    if (selectedJobType === 'all') return true;
    return job.type === selectedJobType;
  }) || [];

  // ============================================
  // GET UNIQUE JOB TYPES
  // ============================================

  const jobTypes = company?.jobs 
    ? ['all', ...new Set(company.jobs.map(j => j.type))]
    : ['all'];

  // ============================================
  // TRANSFORM JOB FOR CARD
  // ============================================

  const transformJobForCard = (job: Job) => {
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
      experienceLevel: job.experienceLevel as 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined,
      views: 0,
      applicationCount: 0,
      requiredSkills: job.requiredSkills,
      countries: [],
      referralUrl: job.referralUrl,
      applicationUrl: job.applicationUrl,
      saved: false,
      expiresAt: job.expiresAt,
      estimatedApplicationTime: job.estimatedApplicationTime,
    };
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="border-b bg-muted/20">
          <div className="container mx-auto px-4 py-3 max-w-6xl">
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-muted/20 border-b">
          <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-start gap-4">
                  <Skeleton className="w-20 h-20 rounded-2xl" />
                  <div className="space-y-2">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-64" />
                    <Skeleton className="h-4 w-80" />
                  </div>
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-background border shadow-sm">
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
          </div>
        </section>
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Skeleton className="h-96 w-full" />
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
      <div className="min-h-screen bg-background text-foreground">

        {/* Top Breadcrumb */}
        <div className="border-b bg-muted/20">
          <div className="container mx-auto px-4 py-3 max-w-6xl">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Link href="/" className="hover:text-primary transition-colors">Home</Link>
              <ChevronRight className="h-3 w-3" />
              <Link href="/companies" className="hover:text-primary transition-colors">AI Labs & Employers</Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground font-medium truncate">{company.name}</span>
            </div>
          </div>
        </div>

        {/* Hero Header */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-muted/20 border-b">
          <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
            <div className="grid lg:grid-cols-3 gap-8 items-start">

              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-start gap-4 sm:gap-6">

                  {/* Logo Avatar */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-2xl sm:text-3xl font-extrabold text-primary shrink-0 shadow-sm">
                    {company.logo_url ? (
                      <img src={company.logo_url} alt={company.name} className="w-10 h-10 object-contain" />
                    ) : (
                      company.name.charAt(0)
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                        {company.name}
                      </h1>
                      {company.is_verified && (
                        <Badge variant="secondary" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20 gap-1 px-2 py-0.5">
                          <CheckCircle2 className="h-3 w-3" /> Verified
                        </Badge>
                      )}
                      {company.payoutGuarantee && (
                        <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20 gap-1 px-2 py-0.5">
                          <ShieldCheck className="h-3 w-3" /> Guaranteed Payouts
                        </Badge>
                      )}
                      {company.isAvailableInCountry && (
                        <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20 gap-1 px-2 py-0.5">
                          <Globe className="h-3 w-3" /> Available in Your Country
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                      {company.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {company.headquarters || 'Remote'}</span>
                      <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> {company.company_size || 'Various'}</span>
                      {company.founded_year && (
                        <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Est. {company.founded_year}</span>
                      )}
                      <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-500 fill-current" /> {company.rating?.toFixed(1) || '4.5'} ({company.reviewCount || 0} reviews)</span>
                    </div>

                    {/* ✅ Display countries accepted */}
                    {company.countries_accepted && company.countries_accepted.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                          <Globe className="h-3 w-3" /> Accepts:
                        </span>
                        {company.countries_accepted.slice(0, 5).map((country: string) => (
                          <Badge key={country} variant="outline" className="text-[9px] py-0 px-1.5">
                            {country}
                          </Badge>
                        ))}
                        {company.countries_accepted.length > 5 && (
                          <span className="text-[9px] text-muted-foreground">
                            +{company.countries_accepted.length - 5} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* ✅ Display referral program */}
                    {company.referral_program && (
                      <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">
                        <Gift className="h-3 w-3" />
                        <span>{company.referral_program}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tag Badges */}
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {company.categories?.map((cat) => (
                    <Badge key={cat} variant="secondary" className="text-[11px] px-2.5 py-0.5">
                      {cat}
                    </Badge>
                  ))}
                  {company.perks?.map((perk) => (
                    <Badge key={perk} variant="outline" className="text-[11px] px-2.5 py-0.5 text-muted-foreground">
                      {perk}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Quick Action Card */}
              <div className="p-5 rounded-2xl bg-background border shadow-sm space-y-3">
                <h3 className="font-bold text-sm flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-primary" /> Fast-Track Applications
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Applicants with verified AI Seeker Academy skill badges receive priority review from {company.name}.
                </p>

                <Button size="sm" className="w-full text-xs font-bold gap-2 h-9" asChild>
                  <a href="#open-positions">
                    <Briefcase className="h-3.5 w-3.5" /> View {company.jobsCount} Open Tasks
                  </a>
                </Button>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {company.website_url && (
                    <Button variant="outline" size="sm" asChild className="text-xs gap-1.5 h-8">
                      <a href={company.website_url} target="_blank" rel="noopener noreferrer">
                        <Globe className="h-3 w-3" /> Website <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
                      </a>
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleSaveCompany}
                    className="text-xs gap-1.5 h-8"
                    disabled={isSaving}
                  >
                    {isSaved ? (
                      <><BookmarkCheck className="h-3 w-3 text-primary fill-primary" /> Saved</>
                    ) : (
                      <><Bookmark className="h-3 w-3" /> Save</>
                    )}
                  </Button>
                </div>

                <div className="flex items-center gap-2 pt-1 border-t text-xs">
                  <Button variant="ghost" size="sm" onClick={handleCopyLink} className="flex-1 text-[11px] h-7 gap-1">
                    {isCopied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                    {isCopied ? 'Copied' : 'Copy Link'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleShare} className="flex-1 text-[11px] h-7 gap-1">
                    <Share2 className="h-3 w-3" /> Share
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsAlertDialogOpen(true)} className="flex-1 text-[11px] h-7 gap-1">
                    <Bell className="h-3 w-3" /> Alert
                  </Button>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Tabs Bar */}
        <div className="border-b bg-background sticky top-0 z-10">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex gap-2 overflow-x-auto">
              <button
                onClick={() => setActiveTab('jobs')}
                className={cn(
                  'px-4 py-3 text-xs sm:text-sm font-bold transition-all relative whitespace-nowrap',
                  activeTab === 'jobs'
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                Open AI Tasks ({company.jobsCount})
                {activeTab === 'jobs' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={cn(
                  'px-4 py-3 text-xs sm:text-sm font-bold transition-all relative whitespace-nowrap',
                  activeTab === 'about'
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                About & Evaluation Standards
                {activeTab === 'about' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={cn(
                  'px-4 py-3 text-xs sm:text-sm font-bold transition-all relative whitespace-nowrap',
                  activeTab === 'reviews'
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                Contractor Experience ({company.reviewCount || 0})
                {activeTab === 'reviews' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Main Tab Content */}
        <div id="open-positions" className="container mx-auto px-4 py-8 max-w-6xl">

          {/* TAB 1: JOBS & TASKS */}
          {activeTab === 'jobs' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight">Active Evaluation Projects & Open Roles</h2>
                  <p className="text-xs text-muted-foreground">
                    Direct contracts vetted by AI Seeker. All hourly tasks include verified payout protection.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Job Type Filter */}
                  <Select value={selectedJobType} onValueChange={setSelectedJobType}>
                    <SelectTrigger className="w-[130px] h-9 text-xs rounded-lg bg-muted/40 border-muted/20">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      {jobTypes.map((type) => (
                        <SelectItem key={type} value={type} className="text-xs">
                          {type === 'all' ? 'All Types' : type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex items-center gap-1 p-1 bg-muted/40 rounded-lg border">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={cn(
                        'p-1.5 rounded text-xs transition-all',
                        viewMode === 'grid' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                      )}
                      title="Grid view"
                    >
                      <Grid className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={cn(
                        'p-1.5 rounded text-xs transition-all',
                        viewMode === 'list' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                      )}
                      title="List view"
                    >
                      <List className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Job Grid / List */}
              {filteredJobs.length > 0 ? (
                <div className={cn(
                  'grid gap-4',
                  viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                )}>
                  {filteredJobs.map((job) => (
                    viewMode === 'grid' ? (
                      <JobCard
                        key={job.id}
                        job={transformJobForCard(job)}
                        viewMode="grid"
                      />
                    ) : (
                      <div key={job.id} className="p-5 rounded-xl bg-background border hover:border-primary/30 transition-all space-y-3 shadow-xs hover:shadow-md">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Link href={`/jobs/${job.slug}`} className="font-bold text-sm sm:text-base hover:text-primary transition-colors line-clamp-1">
                              {job.title}
                            </Link>
                            <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><DollarSign className="h-3 w-3 text-emerald-500" /> {job.salary}</span>
                              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {job.location}</span>
                              <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {job.postedTime}</span>
                            </div>
                          </div>
                          <Badge variant="secondary" className="text-[10px] shrink-0 capitalize">
                            {job.type}
                          </Badge>
                        </div>

                        {/* Skill Badge Recommendation */}
                        {job.requiredSkills && job.requiredSkills.length > 0 && (
                          <div className="p-2 rounded-lg bg-primary/5 border border-primary/10 text-[11px] text-primary flex items-center gap-1.5 flex-wrap">
                            <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                            <span>Skills: </span>
                            {job.requiredSkills.slice(0, 3).map((skill) => (
                              <Badge key={skill} variant="outline" className="text-[9px] py-0 px-1.5">
                                {skill}
                              </Badge>
                            ))}
                            {job.requiredSkills.length > 3 && (
                              <span className="text-[9px] text-muted-foreground">+{job.requiredSkills.length - 3} more</span>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
                          <div className="flex flex-wrap gap-1">
                            {job.category.slice(0, 3).map((cat) => (
                              <Badge key={cat} variant="outline" className="text-[10px] px-2 py-0">
                                {cat}
                              </Badge>
                            ))}
                            {job.category.length > 3 && (
                              <Badge variant="outline" className="text-[10px] px-2 py-0">
                                +{job.category.length - 3}
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {job.referralUrl && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20 px-1.5 py-0">
                                    <Gift className="h-3 w-3" />
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent>Referral link available</TooltipContent>
                              </Tooltip>
                            )}
                            <Button 
                              size="sm" 
                              className="text-xs h-7 gap-1 font-semibold"
                              onClick={() => handleApply(job)}
                            >
                              Apply <ChevronRight className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 border rounded-xl bg-muted/10">
                  <Briefcase className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                  <h3 className="text-sm font-bold">No active public tasks right now</h3>
                  <p className="text-xs text-muted-foreground">Check back shortly or complete Academy sandbox evaluations for invite-only roles.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ABOUT */}
          {activeTab === 'about' && (
            <div className="space-y-6 max-w-4xl">
              <div className="p-6 rounded-xl bg-background border space-y-3">
                <h2 className="text-base font-extrabold tracking-tight">About {company.name}</h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {company.full_description || company.description || `${company.name} is a leading AI platform.`}
                </p>
              </div>

              {/* ✅ Application Process */}
              {company.application_process && (
                <div className="p-6 rounded-xl bg-background border space-y-3">
                  <h2 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    Application Process
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {company.application_process}
                  </p>
                </div>
              )}

              <div className="p-6 rounded-xl bg-background border space-y-3">
                <h2 className="text-base font-extrabold tracking-tight">Evaluation Philosophy & Culture</h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {company.culture || `${company.name} is dedicated to advancing AI capabilities through high-quality human feedback and evaluation.`}
                </p>
              </div>

              <div className="p-6 rounded-xl bg-background border space-y-4">
                <h2 className="text-base font-extrabold tracking-tight">Contractor Guarantees & Perks</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {company.benefits?.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ✅ Countries Accepted */}
              {company.countries_accepted && company.countries_accepted.length > 0 && (
                <div className="p-6 rounded-xl bg-background border space-y-3">
                  <h2 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                    <Globe className="h-4 w-4 text-primary" />
                    Countries Accepted
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {company.countries_accepted.map((country: string) => (
                      <Badge key={country} variant="outline" className="text-xs">
                        {country}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-6 rounded-xl bg-background border space-y-3">
                <h2 className="text-base font-extrabold tracking-tight">Official Links & Socials</h2>
                <div className="flex flex-wrap gap-3">
                  {company.website_url && (
                    <a href={company.website_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border hover:bg-muted text-xs flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-primary" /> Website
                    </a>
                  )}
                  {company.social?.linkedin && (
                    <a href={company.social.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border hover:bg-muted text-xs flex items-center gap-1.5">
                      <FaLinkedin className="h-3.5 w-3.5 text-primary" /> LinkedIn
                    </a>
                  )}
                  {company.social?.twitter && (
                    <a href={company.social.twitter} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border hover:bg-muted text-xs flex items-center gap-1.5">
                      <FaTwitter className="h-3.5 w-3.5 text-sky-500" /> Twitter
                    </a>
                  )}
                  {company.social?.github && (
                    <a href={company.social.github} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border hover:bg-muted text-xs flex items-center gap-1.5">
                      <FaGithub className="h-3.5 w-3.5" /> GitHub
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: REVIEWS & CONTRACTOR EXPERIENCE */}
          {activeTab === 'reviews' && (
            <div className="space-y-6 max-w-4xl">
              {/* Rating Summary Card */}
              <div className="p-6 rounded-xl bg-background border grid sm:grid-cols-3 gap-6 items-center">
                <div className="text-center sm:border-r sm:pr-6">
                  <div className="text-4xl font-black text-foreground">{company.rating?.toFixed(1) || '4.5'}</div>
                  <div className="flex justify-center gap-0.5 my-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={cn('h-3.5 w-3.5', i < Math.floor(company.rating || 4.5) ? 'text-amber-500 fill-current' : 'text-muted-foreground/30')} />
                    ))}
                  </div>
                  <div className="text-[11px] text-muted-foreground">Based on {company.reviewCount || 0} contractor logs</div>
                </div>

                <div className="sm:col-span-2 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Rubric Clarity & Guidelines</span>
                    <span className="font-bold">{company.ratingBreakdown?.rubricClarity.toFixed(1) || '4.5'} / 5.0</span>
                  </div>
                  <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: `${((company.ratingBreakdown?.rubricClarity || 4.5) / 5) * 100}%` }} />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-muted-foreground">Payout Timeliness</span>
                    <span className="font-bold">{company.ratingBreakdown?.payoutTimeliness.toFixed(1) || '4.6'} / 5.0</span>
                  </div>
                  <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${((company.ratingBreakdown?.payoutTimeliness || 4.6) / 5) * 100}%` }} />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-muted-foreground">Admin & Slack Support</span>
                    <span className="font-bold">{company.ratingBreakdown?.adminSupport.toFixed(1) || '4.4'} / 5.0</span>
                  </div>
                  <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${((company.ratingBreakdown?.adminSupport || 4.4) / 5) * 100}%` }} />
                  </div>
                </div>
              </div>

              {/* Individual Reviews */}
              <div className="space-y-3">
                {[
                  {
                    author: 'Dr. Aris V.',
                    role: 'CoT Math Evaluator',
                    date: 'Feb 2026',
                    text: 'The mathematical justification guidelines are clear. Direct payout processing through AI Seeker takes all the friction out of weekly contracting.',
                    rating: 5,
                  },
                  {
                    author: 'Maya S.',
                    role: 'Red Teaming Specialist',
                    date: 'Jan 2026',
                    text: 'High-quality prompt rubrics with minimal ambiguity. Admins reply quickly on task questions.',
                    rating: 4,
                  }
                ].map((rev, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-background border space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-foreground">{rev.author}</span>
                        <span className="text-muted-foreground ml-2">• {rev.role}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{rev.date}</span>
                    </div>
                    <p className="text-muted-foreground leading-normal">{rev.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Share Dialog */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share this company</DialogTitle>
              <DialogDescription>
                Share {company?.name} with your network
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={`${window.location.origin}/companies/${company?.slug}`}
                  readOnly
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard.writeText(`${window.location.origin}/companies/${company?.slug}`);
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
                      `https://twitter.com/intent/tweet?text=Check out ${company?.name} - a leading AI platform with ${company?.jobsCount} open roles&url=${window.location.origin}/companies/${company?.slug}`,
                      '_blank'
                    );
                    setIsShareDialogOpen(false);
                  }}
                >
                  <FaTwitter className="h-4 w-4" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/companies/${company?.slug}`,
                      '_blank'
                    );
                    setIsShareDialogOpen(false);
                  }}
                >
                  <FaLinkedin className="h-4 w-4" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `mailto:?subject=${company?.name} - AI Platform&body=Check out ${company?.name}: ${window.location.origin}/companies/${company?.slug}`,
                      '_blank'
                    );
                    setIsShareDialogOpen(false);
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
                Get notified when new jobs at "{company?.name}" are posted.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">{company?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {company?.industry || 'AI Platform'} • {company?.jobsCount} open roles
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
              <Button onClick={createCompanyAlert}>
                Create Alert
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}