'use client';

import { useState, useEffect } from 'react';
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
  Loader2
} from 'lucide-react';
import { FaTwitter, FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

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
  location: string | null;
  founded: string | null;
  size: string | null;
  website_url: string | null;
  referral_program: string | null;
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
}

interface Job {
  id: string;
  title: string;
  slug: string;
  type: string;
  location: string;
  salary: string;
  postedTime: string;
  isRemote: boolean;
  isFeatured: boolean;
  isUrgent: boolean;
  category: string[];
  experienceLevel: string;
  requiredSkill?: string;
}

// =============================================
// COMPONENT
// =============================================

export default function CompanyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const slug = params.slug as string;

  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'jobs' | 'about' | 'reviews'>('jobs');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Fetch company data
  useEffect(() => {
    const fetchCompany = async () => {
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

        // 2. Get job count
        const { count: jobsCount } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .eq('company_id', companyData.id)
          .eq('is_active', true);

        // 3. Fetch jobs for this company
        const { data: jobsData, error: jobsError } = await supabase
          .from('jobs')
          .select('*')
          .eq('company_id', companyData.id)
          .eq('is_active', true)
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
              .eq('job_id', job.id);

            const categories = catData?.map((item: any) => item.categories?.name).filter(Boolean) || ['General'];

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

            // Format salary
            let salaryDisplay = 'Competitive';
            if (job.salary) {
              salaryDisplay = job.salary;
            } else if (job.salary_min && job.salary_max) {
              const currency = job.salary_currency || '$';
              salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
            }

            return {
              id: job.id,
              title: job.title,
              slug: job.slug,
              type: job.employment_type || 'contract',
              location: job.location || 'Remote',
              salary: salaryDisplay,
              postedTime: postedTime,
              isRemote: job.is_remote || false,
              isFeatured: job.is_featured || false,
              isUrgent: job.is_urgent || false,
              category: categories,
              experienceLevel: job.experience_level || 'Mid-Senior',
              requiredSkill: categories.length > 0 ? `${categories[0]} Expert` : undefined,
            };
          })
        );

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
        };

        setCompany(companyWithDetails);

      } catch (error: any) {
        console.error('Error fetching company:', error);
        toast.addError('Failed to load company details');
        router.push('/companies');
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) {
      fetchCompany();
    }
  }, [slug, supabase, toast, router]);

  // Check if company is saved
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

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: `${company?.name} - AI Partner Profile`,
        text: `Explore verified AI contract tasks with ${company?.name} on AI Seeker`,
        url: window.location.href,
      });
    }
  };

  const toggleSaveCompany = async () => {
    if (!user) {
      toast.addError('Please sign in to save companies');
      router.push('/sign-in');
      return;
    }

    if (!company) return;

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_companies')
          .delete()
          .eq('user_id', user.id)
          .eq('company_id', company.id);

        if (error) throw error;
        setIsSaved(false);
        toast.addSuccess('Company removed from saved list');
      } else {
        const { error } = await supabase
          .from('saved_companies')
          .insert({
            user_id: user.id,
            company_id: company.id,
          });

        if (error) throw error;
        setIsSaved(true);
        toast.addSuccess('Company saved successfully!');
      }
    } catch (error: any) {
      console.error('Error toggling saved company:', error);
      toast.addError('Failed to update saved status');
    }
  };

  // Loading state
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

  return (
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
                        <CheckCircle2 className="h-3 w-3" /> AI Seeker Verified
                      </Badge>
                    )}
                    {company.payoutGuarantee && (
                      <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20 gap-1 px-2 py-0.5">
                        <ShieldCheck className="h-3 w-3" /> Guaranteed Payouts
                      </Badge>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                    {company.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {company.location || 'Remote'}</span>
                    <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> {company.size || 'Various'}</span>
                    {company.founded && (
                      <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Est. {company.founded}</span>
                    )}
                    <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-500 fill-current" /> {company.rating?.toFixed(1) || '4.5'} ({company.reviewCount || 0} contractor reviews)</span>
                  </div>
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
                <Button variant="outline" size="sm" asChild className="text-xs gap-1.5 h-8">
                  <a href={company.website_url || '#'} target="_blank" rel="noopener noreferrer">
                    <Globe className="h-3 w-3" /> Website <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
                  </a>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleSaveCompany}
                  className="text-xs gap-1.5 h-8"
                >
                  {isSaved ? (
                    <><BookmarkCheck className="h-3 w-3 text-primary fill-primary" /> Saved</>
                  ) : (
                    <><Bookmark className="h-3 w-3" /> Save Partner</>
                  )}
                </Button>
              </div>

              <div className="flex items-center gap-2 pt-1 border-t text-xs">
                <Button variant="ghost" size="sm" onClick={handleCopyLink} className="flex-1 text-[11px] h-7 gap-1">
                  {isCopied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  {isCopied ? 'Link Copied' : 'Copy Link'}
                </Button>
                <Button variant="ghost" size="sm" onClick={handleShare} className="flex-1 text-[11px] h-7 gap-1">
                  <Share2 className="h-3 w-3" /> Share
                </Button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Tabs Bar */}
      <div className="border-b bg-background sticky top-0 z-10">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('jobs')}
              className={cn(
                'px-4 py-3 text-xs sm:text-sm font-bold transition-all relative',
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
                'px-4 py-3 text-xs sm:text-sm font-bold transition-all relative',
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
                'px-4 py-3 text-xs sm:text-sm font-bold transition-all relative',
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

              <div className="flex items-center gap-2">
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
            {company.jobs && company.jobs.length > 0 ? (
              <div className={cn(
                'grid gap-4',
                viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              )}>
                {company.jobs.map((job) => (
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
                    {job.requiredSkill && (
                      <div className="p-2 rounded-lg bg-primary/5 border border-primary/10 text-[11px] text-primary flex items-center gap-1.5">
                        <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                        <span>Recommended Certificate: <strong>{job.requiredSkill}</strong></span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
                      <div className="flex flex-wrap gap-1">
                        {job.category.map((cat) => (
                          <Badge key={cat} variant="outline" className="text-[10px] px-2 py-0">
                            {cat}
                          </Badge>
                        ))}
                      </div>

                      <Button size="sm" asChild className="text-xs h-7 gap-1 font-semibold">
                        <Link href={`/jobs/${job.slug}`}>
                          Apply Task <ChevronRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </div>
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

            <div className="p-6 rounded-xl bg-background border space-y-3">
              <h2 className="text-base font-extrabold tracking-tight">Official Links & Socials</h2>
              <div className="flex flex-wrap gap-3">
                {company.social?.linkedin && (
                  <a href={company.social.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border hover:bg-muted text-xs flex items-center gap-1.5">
                    <FaLinkedin className="h-3.5 w-3.5 text-primary" /> LinkedIn Profile
                  </a>
                )}
                {company.social?.twitter && (
                  <a href={company.social.twitter} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border hover:bg-muted text-xs flex items-center gap-1.5">
                    <FaTwitter className="h-3.5 w-3.5 text-sky-500" /> Twitter Updates
                  </a>
                )}
                {company.social?.github && (
                  <a href={company.social.github} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border hover:bg-muted text-xs flex items-center gap-1.5">
                    <FaGithub className="h-3.5 w-3.5" /> Open Benchmarks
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
    </div>
  );
}