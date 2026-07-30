'use client';

import { useState, useEffect } from 'react';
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
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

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
  company: {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
    description: string | null;
    website_url: string | null;
    is_verified: boolean;
  } | null;
  categories: string[];
}

interface RelatedJob {
  id: string;
  title: string;
  slug: string;
  company: string;
  salary: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;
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
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [isSavedLoading, setIsSavedLoading] = useState(false);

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
            company_id,
            companies (
              id,
              name,
              slug,
              logo_url,
              description,
              website_url,
              is_verified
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

        // Fetch categories
        const { data: categoryData, error: categoryError } = await supabase
          .from('job_categories')
          .select(`
            categories (
              name
            )
          `)
          .eq('job_id', jobData.id);

        if (categoryError) throw categoryError;

        const categories = categoryData?.map((item: any) => item.categories?.name).filter(Boolean) || [];

        // Safely handle if companyData is returned as an array or single object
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
        } : null;

        // Use correct column names from schema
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
          company: company,
          categories: categories,
        };

        setJob(jobWithDetails);

        // Track view - using the correct column name
        if (user) {
          await supabase.from('user_activity').insert({
            user_id: user.id,
            action_type: 'viewed_job',
            entity_type: 'job',
            entity_id: jobData.id,
          });
        }

        // Fetch related jobs
        const { data: relatedData, error: relatedError } = await supabase
          .from('jobs')
          .select(`
            id,
            title,
            slug,
            salary_min,
            salary_max,
            salary_currency,
            salary_type,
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
            const currency = r.salary_currency || '$';
            const salaryDisplay = r.salary_min && r.salary_max
              ? `${currency}${r.salary_min.toLocaleString()} - ${currency}${r.salary_max.toLocaleString()}`
              : 'Competitive';
            const suffix = getSalaryTypeLabel(r.salary_type);
            const fullSalaryDisplay = suffix ? `${salaryDisplay} ${suffix}` : salaryDisplay;

            return {
              id: r.id,
              title: r.title,
              slug: r.slug,
              company: companyName,
              salary: fullSalaryDisplay,
              salary_min: r.salary_min,
              salary_max: r.salary_max,
              salary_currency: r.salary_currency || 'USD',
              salary_type: r.salary_type || 'hourly',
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
    if (typeof window !== 'undefined' && navigator.share) {
      navigator.share({
        title: job?.title || 'AI Job',
        text: `Check out this AI evaluation project: ${job?.title || ''} at ${job?.company?.name || ''}`,
        url: window.location.href,
      }).catch(() => handleCopyLink());
    } else {
      handleCopyLink();
    }
  };

  // Apply handler
  const handleApply = () => {
    if (!user) {
      addError('Please sign in to apply for this role');
      router.push('/sign-in');
      return;
    }

    setIsApplying(true);
    setTimeout(() => {
      setIsApplying(false);
      if (job?.company?.website_url) {
        window.open(job.company.website_url, '_blank');
      } else {
        addInfo('Redirecting to application portal...');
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
    return new Date(dateString).toLocaleDateString();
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

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-48 w-full rounded-xl" />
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
    <div className="min-h-screen bg-background text-foreground">

      {/* Top Breadcrumb Bar */}
      <div className="border-b bg-muted/20">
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
            <div className="p-6 rounded-xl bg-background border space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center font-extrabold text-xl text-primary shrink-0">
                    {job.company?.logo_url ? (
                      <img src={job.company.logo_url} alt={job.company.name} className="w-8 h-8 object-contain" />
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
                        <ShieldCheck className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      {job.is_remote ? (
                        <><Globe className="h-3 w-3" /> Remote</>
                      ) : (
                        <><MapPin className="h-3 w-3" /> {job.location || 'Not specified'}</>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleSaveToggle}
                    disabled={isSavedLoading}
                    className="p-2 rounded-lg border hover:bg-muted text-muted-foreground transition-colors disabled:opacity-50"
                    title={isSaved ? 'Bookmarked' : 'Bookmark Role'}
                  >
                    <Bookmark className={cn("h-4 w-4", isSaved && "fill-primary text-primary")} />
                  </button>
                  <button
                    onClick={handleShare}
                    className="p-2 rounded-lg border hover:bg-muted text-muted-foreground transition-colors"
                    title="Share Role"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">{job.title}</h1>
              </div>

              {/* Badges & Tags */}
              <div className="flex flex-wrap gap-1.5">
                {job.is_urgent && (
                  <Badge variant="destructive" className="text-[10px] px-2 py-0.5 gap-1 animate-pulse">
                    <Zap className="h-3 w-3" /> Urgent Role
                  </Badge>
                )}
                {job.is_featured && (
                  <Badge variant="secondary" className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary border-primary/20 gap-1">
                    <Sparkles className="h-3 w-3" /> Featured Project
                  </Badge>
                )}
                {job.experience_level && (
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5">
                    {getExperienceLabel(job.experience_level)}
                  </Badge>
                )}
                <Badge variant="outline" className="text-[10px] px-2 py-0.5 capitalize">
                  {job.employment_type?.replace('-', ' ') || 'Contract'}
                </Badge>
                {job.is_remote && (
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5 text-emerald-500 border-emerald-500/30">
                    <Globe className="h-3 w-3 mr-1" /> Remote
                  </Badge>
                )}
              </div>

              {/* Category Tag Chips */}
              {job.categories.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.categories.map((category) => (
                    <span key={category} className="text-[11px] bg-muted text-muted-foreground px-2.5 py-1 rounded-md font-medium">
                      #{category}
                    </span>
                  ))}
                </div>
              )}

              {/* Stats Footer - UPDATED with salary suffix */}
              <div className="pt-4 border-t flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-3">
                <div className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                  <DollarSign className="h-4 w-4" /> {formatSalaryDisplay(job)}
                </div>
                <div className="flex items-center gap-4 text-[11px]">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Posted {getTimeAgo(job.posted_at)}</span>
                  <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {job.views} views</span>
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {job.application_count} applied</span>
                </div>
              </div>
            </div>

            {/* Project Details Sections */}
            <div className="space-y-6">

              {/* Overview */}
              <div className="p-6 rounded-xl bg-background border space-y-3">
                <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                  <Brain className="h-4 w-4 text-primary" /> Project Brief & Context
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {job.description || 'No description provided.'}
                </p>
              </div>

              {/* Responsibilities */}
              {formatList(job.responsibilities).length > 0 && (
                <div className="p-6 rounded-xl bg-background border space-y-3">
                  <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> Key Responsibilities & Workflows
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
                <div className="p-6 rounded-xl bg-background border space-y-3">
                  <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-primary" /> Required Qualifications & Domain Knowledge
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
                <div className="p-6 rounded-xl bg-background border space-y-3">
                  <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" /> Payout Terms & Perks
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

              {/* Employer Info */}
              {job.company && (
                <div className="p-6 rounded-xl bg-background border space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-primary" /> About {job.company.name}
                    </h2>
                    <Link href={`/companies/${job.company.slug}`} className="text-xs text-primary font-semibold hover:underline inline-flex items-center gap-1">
                      Company Profile <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {job.company.description || `${job.company.name} is a leading AI platform.`}
                  </p>
                  {job.company.website_url && (
                    <a
                      href={job.company.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                    >
                      Visit website <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}

            </div>
          </div>

          {/* Right Sidebar - Sticky Action Panel */}
          <div className="lg:col-span-1 space-y-4">
            <div className="sticky top-20 space-y-4">

              {/* Application Callout */}
              <div className="p-5 rounded-xl bg-gradient-to-br from-primary/10 via-background to-background border border-primary/30 space-y-4">
                <div>
                  <h3 className="font-bold text-base">Apply for this Role</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Quick platform qualification assessment required.</p>
                </div>

                <Button
                  onClick={handleApply}
                  className="w-full gap-2 text-xs font-bold"
                  disabled={isApplying}
                  size="default"
                >
                  {isApplying ? (
                    <>Processing...</>
                  ) : (
                    <>Start Qualification <ArrowRight className="h-3.5 w-3.5" /></>
                  )}
                </Button>

                <div className="pt-2 border-t flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-primary" /> Verified Client</span>
                  <span>Avg response: &lt; 24h</span>
                </div>
              </div>

              {/* Quick Specs - UPDATED with salary suffix */}
              <div className="p-4 rounded-xl bg-background border space-y-3 text-xs">
                <h4 className="font-bold text-foreground border-b pb-2">Project Summary</h4>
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
                    <span className="font-semibold text-foreground capitalize">{job.employment_type?.replace('-', ' ') || 'Contract'}</span>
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
                </div>
              </div>

              {/* Share & Link Actions */}
              <div className="p-4 rounded-xl bg-background border space-y-2">
                <h4 className="font-bold text-xs text-foreground">Share Role</h4>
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

              {/* Similar Roles - UPDATED with salary suffix */}
              {relatedJobs.length > 0 && (
                <div className="p-4 rounded-xl bg-background border space-y-3">
                  <h4 className="font-bold text-xs text-foreground">Similar Open Roles</h4>
                  <div className="space-y-2.5">
                    {relatedJobs.map((rel) => {
                      return (
                        <Link
                          key={rel.id}
                          href={`/jobs/${rel.slug}`}
                          className="block p-2.5 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border group"
                        >
                          <div className="font-semibold text-xs group-hover:text-primary transition-colors line-clamp-1">
                            {rel.title}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-1">
                            <span>{rel.company}</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">{rel.salary}</span>
                          </div>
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
    </div>
  );
}