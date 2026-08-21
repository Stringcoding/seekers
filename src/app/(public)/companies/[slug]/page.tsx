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
  Sparkles,
  Clock,
  DollarSign,
  Grid,
  List,
  ShieldCheck,
  ArrowUpRight,
  GraduationCap,
  Bell,
  Gift,
  FileText,
  Mail,
  ExternalLink,
  Users,
  Award,
  TrendingUp,
} from 'lucide-react';

import {
  FaTwitter,
  FaGithub,
  FaLinkedin,
} from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';

import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';

import {
  isJobEligibleForCountry,
} from '@/lib/utils/country';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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

import {
  trackApplication,
} from '@/lib/actions/analytics/track-country';


// ============================================================
// TYPES
// ============================================================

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

  isEligible?: boolean;
}


// ============================================================
// HELPERS
// ============================================================

const SALARY_TYPE_LABELS: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

function getSalaryTypeLabel(type?: string | null) {
  if (!type) return '';

  return SALARY_TYPE_LABELS[type] || '';
}


function formatSalaryDisplay(
  min: number | null,
  max: number | null,
  currency: string,
  salaryType?: string | null,
) {
  let display = 'Competitive';

  if (min && max) {
    display =
      `${currency}${min.toLocaleString()} - ` +
      `${currency}${max.toLocaleString()}`;
  } else if (min) {
    display = `${currency}${min.toLocaleString()}+`;
  } else if (max) {
    display = `Up to ${currency}${max.toLocaleString()}`;
  }

  const suffix = getSalaryTypeLabel(salaryType);

  return suffix
    ? `${display} ${suffix}`
    : display;
}


// ============================================================
// MAIN CONTENT
// ============================================================

function CompanyDetailContent() {
  const params = useParams();
  const router = useRouter();

  const {
    addError,
    addSuccess,
    addInfo,
  } = useToast();

  const { user } = useAuth();

  const {
    selectedCountry,
    isWorldwide: userIsWorldwide,
  } = useCountry();

  const supabase = createClient();

  const slug = params.slug as string;

  const userCountry =
    userIsWorldwide
      ? 'WW'
      : selectedCountry;


  // ============================================================
  // STATE
  // ============================================================

  const [company, setCompany] =
    useState<Company | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaved, setIsSaved] =
    useState(false);

  const [isSaving, setIsSaving] =
    useState(false);

  const [isCopied, setIsCopied] =
    useState(false);

  const [activeTab, setActiveTab] =
    useState<'jobs' | 'about' | 'reviews'>('jobs');

  const [viewMode, setViewMode] =
    useState<'grid' | 'list'>('grid');

  const [selectedJobType, setSelectedJobType] =
    useState('all');

  const [selectedCategory, setSelectedCategory] =
    useState('all');

  const [isAlertDialogOpen, setIsAlertDialogOpen] =
    useState(false);

  const [isShareDialogOpen, setIsShareDialogOpen] =
    useState(false);

  const [logoError, setLogoError] =
    useState(false);

  const [jobEligibilityMap, setJobEligibilityMap] =
    useState<Record<string, boolean>>({});

  const fetchedRef = useRef(false);


  // ============================================================
  // FETCH COMPANY
  // ============================================================

  const fetchCompany = useCallback(async () => {
    setIsLoading(true);

    // ✅ Reset logo error when fetching new company
    setLogoError(false);

    try {
      const {
        data: companyData,
        error: companyError,
      } = await supabase
        .from('companies')
        .select('*')
        .eq('slug', slug)
        .single();

      if (companyError) {
        throw companyError;
      }

      if (!companyData) {
        router.push('/companies');
        return;
      }


      // --------------------------------------------------------
      // JOB COUNT
      // --------------------------------------------------------

      const {
        count: jobsCount,
      } = await supabase
        .from('jobs')
        .select('*', {
          count: 'exact',
          head: true,
        })
        .eq('company_id', companyData.id)
        .eq('is_active', true)
        .eq('status', 'published')
        .or(
          `expires_at.is.null,expires_at.gt.${new Date().toISOString()}`
        );


      // --------------------------------------------------------
      // JOBS
      // --------------------------------------------------------

      const {
        data: jobsData,
        error: jobsError,
      } = await supabase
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
        .or(
          `expires_at.is.null,expires_at.gt.${new Date().toISOString()}`
        )
        .order('posted_at', {
          ascending: false,
        });

      if (jobsError) {
        throw jobsError;
      }


      // --------------------------------------------------------
      // FORMAT JOBS
      // --------------------------------------------------------

      const jobsWithCategories =
        await Promise.all(
          (jobsData || []).map(async (job: any) => {

            const {
              data: catData,
            } = await supabase
              .from('job_categories')
              .select(`
                categories (
                  name
                )
              `)
              .eq('job_id', job.id)
              .eq('categories.is_active', true);


            const categories =
              catData
                ?.map(
                  (item: any) =>
                    item.categories?.name
                )
                .filter(Boolean) ||
              ['General'];


            const categoryArray =
              job.category || [];


            // Posted time

            const postedDate =
              new Date(job.posted_at);

            const now =
              new Date();

            const diffMs =
              now.getTime() -
              postedDate.getTime();

            const diffMins =
              Math.floor(
                diffMs / 60000
              );

            let postedTime =
              'Just now';


            if (diffMins >= 60) {
              const hours =
                Math.floor(
                  diffMins / 60
                );

              postedTime =
                `${hours}h ago`;

              if (hours >= 24) {
                const days =
                  Math.floor(
                    hours / 24
                  );

                postedTime =
                  `${days}d ago`;
              }
            } else if (diffMins > 0) {
              postedTime =
                `${diffMins}m ago`;
            }


            const salaryDisplay =
              formatSalaryDisplay(
                job.salary_min,
                job.salary_max,
                job.salary_currency || '$',
                job.salary_type,
              );


            const isEligible =
              isJobEligibleForCountry(
                job,
                userCountry,
              );


            return {
              id: job.id,
              title: job.title,
              slug: job.slug,

              type:
                job.employment_type ||
                'contract',

              location:
                job.location ||
                'Remote',

              salary:
                salaryDisplay,

              salaryMin:
                job.salary_min,

              salaryMax:
                job.salary_max,

              salaryCurrency:
                job.salary_currency ||
                '$',

              salaryType:
                job.salary_type,

              postedTime,
              postedAt:
                job.posted_at,

              isRemote:
                job.is_remote ||
                false,

              isWorldwide:
                job.is_worldwide ||
                false,

              isFeatured:
                job.is_featured ||
                false,

              isUrgent:
                job.is_urgent ||
                false,

              category:
                categories,

              categoryArray,

              experienceLevel:
                job.experience_level ||
                'Mid-Senior',

              requiredSkills:
                job.required_skills ||
                [],

              referralUrl:
                job.referral_url,

              applicationUrl:
                job.application_url,

              expiresAt:
                job.expires_at,

              estimatedApplicationTime:
                job.estimated_application_time,

              countries:
                job.countries ||
                [],

              isEligible,
            };
          }),
        );


      // --------------------------------------------------------
      // ELIGIBILITY MAP
      // --------------------------------------------------------

      const eligibilityMap:
        Record<string, boolean> = {};

      jobsWithCategories.forEach(
        (job) => {
          eligibilityMap[job.id] =
            job.isEligible ||
            false;
        },
      );

      setJobEligibilityMap(
        eligibilityMap
      );


      // --------------------------------------------------------
      // COMPANY COUNTRY
      // --------------------------------------------------------

      const isAvailableInCountry =
        userCountry &&
        userCountry !== 'WW'
          ? (
              companyData.countries_accepted ||
              []
            ).some(
              (country: string) =>
                country.toLowerCase() ===
                  userCountry.toLowerCase() ||
                country
                  .toLowerCase()
                  .includes(
                    userCountry.toLowerCase()
                  )
            )
          : true;


      // --------------------------------------------------------
      // COMPANY OBJECT
      // --------------------------------------------------------

      const companyWithDetails:
        Company = {

        ...companyData,

        jobsCount:
          jobsCount || 0,

        jobs:
          jobsWithCategories,

        payoutGuarantee:
          companyData.is_verified ||
          false,

        categories:
          ['AI Training', 'Data Annotation', 'Machine Learning'],

        perks:
          [
            'Remote Work',
            'Flexible Hours',
            'Competitive Pay',
          ],

        benefits:
          [
            'Competitive compensation package',
            'Flexible working hours',
            'Remote-first culture',
            'Professional development opportunities',
          ],

        culture:
          `${companyData.name} is dedicated to advancing AI capabilities through high-quality human feedback and evaluation.`,

        rating:
          companyData.rating ||
          4.5,

        reviewCount:
          companyData.review_count ||
          0,

        ratingBreakdown: {
          rubricClarity:
            companyData.rating_breakdown
              ?.rubric_clarity ||
            4.5,

          payoutTimeliness:
            companyData.rating_breakdown
              ?.payout_timeliness ||
            4.6,

          adminSupport:
            companyData.rating_breakdown
              ?.admin_support ||
            4.4,
        },

        social: {
          linkedin:
            `https://linkedin.com/company/${companyData.slug}`,

          twitter:
            `https://twitter.com/${companyData.slug}`,
        },

        isAvailableInCountry:
          isAvailableInCountry,
      };


      setCompany(
        companyWithDetails
      );


      // --------------------------------------------------------
      // ANALYTICS
      // --------------------------------------------------------

      await supabase
        .from('user_activity')
        .insert({
          user_id:
            user?.id || null,

          action_type:
            'view_company',

          entity_type:
            'company',

          entity_id:
            companyData.id,

          metadata: {
            source:
              'company_detail',

            slug,

            country:
              userCountry,
          },
        });

    } catch (error) {
      console.error(
        'Error fetching company:',
        error
      );

      addError(
        'Failed to load company details'
      );

      router.push('/companies');
    } finally {
      setIsLoading(false);
    }
  }, [
    slug,
    supabase,
    addError,
    router,
    user,
    userCountry,
  ]);


  useEffect(() => {
    if (
      !fetchedRef.current &&
      slug
    ) {
      fetchedRef.current = true;

      const timer =
        setTimeout(() => {
          fetchCompany();
        }, 0);

      return () =>
        clearTimeout(timer);
    }
  }, [
    fetchCompany,
    slug,
  ]);


  // ============================================================
  // SAVED COMPANY
  // ============================================================

  useEffect(() => {
    if (!user || !company) {
      return;
    }

    const checkSaved =
      async () => {

        const {
          data,
        } = await supabase
          .from('saved_companies')
          .select('id')
          .eq(
            'user_id',
            user.id
          )
          .eq(
            'company_id',
            company.id
          )
          .maybeSingle();

        setIsSaved(
          !!data
        );
      };

    checkSaved();

  }, [
    user,
    company,
    supabase,
  ]);


  // ============================================================
  // COPY
  // ============================================================

  const handleCopyLink =
    async () => {

      if (
        typeof window ===
        'undefined'
      ) {
        return;
      }

      await navigator.clipboard
        .writeText(
          window.location.href
        );

      setIsCopied(true);

      setTimeout(
        () =>
          setIsCopied(false),
        2000
      );
    };


  // ============================================================
  // SHARE
  // ============================================================

  const handleShare =
    async () => {

      if (
        typeof navigator !==
          'undefined' &&
        navigator.share
      ) {
        await navigator.share({
          title:
            `${company?.name} — AI Seeker`,

          text:
            `Explore AI opportunities with ${company?.name} on AI Seeker.`,

          url:
            window.location.href,
        });

        return;
      }

      setIsShareDialogOpen(true);
    };


  // ============================================================
  // SAVE
  // ============================================================

  const toggleSaveCompany =
    async () => {

      if (!user) {
        addError(
          'Please sign in to save companies'
        );

        router.push(
          '/sign-in'
        );

        return;
      }

      if (!company) {
        return;
      }

      setIsSaving(true);

      try {

        if (isSaved) {

          const {
            error,
          } = await supabase
            .from(
              'saved_companies'
            )
            .delete()
            .eq(
              'user_id',
              user.id
            )
            .eq(
              'company_id',
              company.id
            );

          if (error) {
            throw error;
          }

          setIsSaved(false);

          addSuccess(
            'Company removed from saved list'
          );

        } else {

          const {
            error,
          } = await supabase
            .from(
              'saved_companies'
            )
            .insert({
              user_id:
                user.id,

              company_id:
                company.id,
            });

          if (error) {
            throw error;
          }

          setIsSaved(true);

          addSuccess(
            'Company saved successfully'
          );
        }

      } catch (error) {

        console.error(
          error
        );

        addError(
          'Failed to update saved status'
        );

      } finally {
        setIsSaving(false);
      }
    };


  // ============================================================
  // ALERT
  // ============================================================

  const createCompanyAlert =
    async () => {

      if (!user) {

        addError(
          'Please sign in to create job alerts'
        );

        router.push(
          '/sign-in'
        );

        return;
      }

      if (!company) {
        return;
      }

      try {

        const {
          error,
        } = await supabase
          .from('job_alerts')
          .insert({
            user_id:
              user.id,

            keywords: [
              company.name,
              ...(company.categories ||
                []),
            ],

            categories:
              company.categories ||
              [],

            countries:
              company.countries_accepted ||
              [],

            is_active:
              true,

            frequency:
              'daily',
          });

        if (error) {
          throw error;
        }

        addSuccess(
          `Job alert created for ${company.name}`
        );

        setIsAlertDialogOpen(
          false
        );

      } catch (error) {

        console.error(
          error
        );

        addError(
          'Failed to create job alert'
        );
      }
    };


  // ============================================================
  // APPLY
  // ============================================================

  const handleApply =
    async (job: Job) => {

      if (!user) {

        addError(
          'Please sign in to apply'
        );

        router.push(
          '/sign-in'
        );

        return;
      }

      try {

        await trackApplication({
          userId:
            user.id,

          jobId:
            job.id,

          jobTitle:
            job.title,

          companyId:
            company?.id,

          companyName:
            company?.name,

          countryCode:
            userCountry,

          category:
            job.category[0] ||
            job.categoryArray[0] ||
            undefined,

          isWorldwide:
            job.isWorldwide,

          applicationType:
            job.referralUrl
              ? 'referral'
              : 'direct',

          pageUrl:
            `/companies/${company?.slug}`,
        });


        await supabase
          .from('user_activity')
          .insert({
            user_id:
              user.id,

            action_type:
              'application_click',

            entity_type:
              'job',

            entity_id:
              job.id,

            metadata: {
              source:
                'company_detail',

              company:
                company?.name,

              country:
                userCountry,

              url:
                job.referralUrl ||
                job.applicationUrl,
            },
          });


        if (job.referralUrl) {

          await supabase
            .from('referral_clicks')
            .insert({
              job_id:
                job.id,

              user_id:
                user.id,

              country:
                userCountry || '',

              user_agent:
                navigator.userAgent,

              clicked_at:
                new Date().toISOString(),
            });

          addInfo(
            'Opening referral application'
          );
        }


        const targetUrl =
          job.referralUrl ||
          job.applicationUrl;

        if (!targetUrl) {

          addError(
            'No application URL available'
          );

          return;
        }


        window.open(
          targetUrl,
          '_blank',
          'noopener,noreferrer'
        );

        addSuccess(
          `Opening application for ${job.title}`
        );

      } catch (error) {

        console.error(
          error
        );

        addError(
          'Failed to open application'
        );
      }
    };


  // ============================================================
  // FILTERS
  // ============================================================

  const jobTypes =
    company?.jobs
      ? [
          'all',
          ...new Set(
            company.jobs.map(
              (job) => job.type
            )
          ),
        ]
      : ['all'];


  const jobCategories =
    company?.jobs
      ? [
          'all',
          ...new Set(
            company.jobs.flatMap(
              (job) => [
                ...job.category,
                ...job.categoryArray,
              ]
            )
          ),
        ]
      : ['all'];


  const filteredJobs =
    company?.jobs?.filter(
      (job) => {

        if (
          selectedJobType !==
            'all' &&
          job.type !==
            selectedJobType
        ) {
          return false;
        }

        if (
          selectedCategory !==
            'all'
        ) {

          const categories = [
            ...job.category,
            ...job.categoryArray,
          ];

          if (
            !categories.some(
              (category) =>
                category
                  .toLowerCase()
                  .includes(
                    selectedCategory
                      .toLowerCase()
                  )
            )
          ) {
            return false;
          }
        }

        return true;
      }
    ) || [];


  // ============================================================
  // JOB CARD TRANSFORM
  // ============================================================

  const transformJobForCard =
    (job: Job) => {

      const isEligible =
        job.isEligible ||
        jobEligibilityMap[job.id] ||
        job.isWorldwide ||
        false;

      return {

        id:
          job.id,

        title:
          job.title,

        slug:
          job.slug,

        company:
          company?.name ||
          'Unknown',

        companyLogo:
          company?.logo_url ||
          undefined,

        companySlug:
          company?.slug,

        companyVerified:
          company?.is_verified,

        location:
          job.location,

        salary:
          job.salary,

        salaryMin:
          job.salaryMin ??
          undefined,

        salaryMax:
          job.salaryMax ??
          undefined,

        salaryCurrency:
          job.salaryCurrency,

        salaryType:
          job.salaryType as any,

        postedAt:
          job.postedAt,

        postedTime:
          job.postedTime,

        type:
          job.type as any,

        category:
          job.category,

        isFeatured:
          job.isFeatured,

        isRemote:
          job.isRemote,

        isUrgent:
          job.isUrgent,

        isWorldwide:
          job.isWorldwide,

        countries:
          job.countries ||
          [],

        experienceLevel:
          job.experienceLevel as any,

        views:
          0,

        applicationCount:
          0,

        requiredSkills:
          job.requiredSkills,

        referralUrl:
          job.referralUrl,

        applicationUrl:
          job.applicationUrl,

        saved:
          false,

        expiresAt:
          job.expiresAt,

        estimatedApplicationTime:
          job.estimatedApplicationTime,

        isEligible,
      };
    };


  // ============================================================
  // LOADING
  // ============================================================

  if (isLoading) {

    return (
      <div className="min-h-screen bg-background">

        <div className="container mx-auto max-w-6xl px-4 py-8">

          <Skeleton className="h-4 w-48 mb-8" />

          <div className="grid lg:grid-cols-[1fr_320px] gap-8">

            <div className="space-y-6">

              <div className="flex gap-5">

                <Skeleton className="h-24 w-24 rounded-2xl" />

                <div className="flex-1 space-y-3">

                  <Skeleton className="h-8 w-2/3" />

                  <Skeleton className="h-4 w-full" />

                  <Skeleton className="h-4 w-1/2" />

                </div>

              </div>

              <Skeleton className="h-20 w-full rounded-2xl" />

            </div>

            <Skeleton className="h-72 rounded-2xl" />

          </div>

          <div className="mt-10 space-y-5">

            <Skeleton className="h-12 w-full rounded-xl" />

            <div className="grid md:grid-cols-2 gap-5">

              <Skeleton className="h-64 rounded-2xl" />

              <Skeleton className="h-64 rounded-2xl" />

            </div>

          </div>

        </div>

      </div>
    );
  }


  if (!company) {
    return null;
  }


  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-background">

      {/* ======================================================
          BREADCRUMB
      ====================================================== */}

      <div className="border-b border-border/50 bg-muted/20">

        <div className="container mx-auto max-w-6xl px-4 py-3">

          <div className="flex items-center gap-2 text-xs text-muted-foreground">

            <Link
              href="/"
              className="hover:text-primary transition-colors"
            >
              Home
            </Link>

            <ChevronRight className="h-3.5 w-3.5" />

            <Link
              href="/companies"
              className="hover:text-primary transition-colors"
            >
              Companies
            </Link>

            <ChevronRight className="h-3.5 w-3.5" />

            <span className="text-foreground font-medium truncate">
              {company.name}
            </span>

          </div>

        </div>

      </div>


      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-border/50">

        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background pointer-events-none" />

        <div className="container relative z-10 mx-auto max-w-6xl px-4 py-8 md:py-12">

          <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">


            {/* COMPANY INFORMATION */}

            <div className="space-y-7">

              <div className="flex items-start gap-4 sm:gap-6">

                {/* LOGO - FIXED */}
                <div className="relative flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background shadow-lg">
                  {company.logo_url && !logoError ? (
                    <Image
                      src={company.logo_url}
                      alt={`${company.name} logo`}
                      width={96}
                      height={96}
                      className="object-contain p-2"
                      onError={() => {
                        console.log('Logo failed to load:', company.logo_url);
                        setLogoError(true);
                      }}
                      unoptimized
                    />
                  ) : (
                    <span className="text-3xl font-black text-primary">
                      {company.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>


                {/* NAME */}

                <div className="min-w-0 flex-1 space-y-3">

                  <div className="flex flex-wrap items-center gap-2">

                    <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                      {company.name}
                    </h1>

                    {company.is_verified && (

                      <Badge className="gap-1 bg-emerald-500/10 text-emerald-600 border-emerald-500/20">

                        <CheckCircle2 className="h-3.5 w-3.5" />

                        Verified

                      </Badge>

                    )}

                  </div>


                  <p className="max-w-2xl text-sm sm:text-base leading-7 text-muted-foreground">
                    {company.description ||
                      'AI company offering opportunities for remote contributors and contractors.'}
                  </p>


                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">

                    {company.headquarters && (

                      <span className="flex items-center gap-1.5">

                        <MapPin className="h-4 w-4 text-primary" />

                        {company.headquarters}

                      </span>

                    )}

                    {company.company_size && (

                      <span className="flex items-center gap-1.5">

                        <Users className="h-4 w-4 text-primary" />

                        {company.company_size}

                      </span>

                    )}

                    {company.founded_year && (

                      <span className="flex items-center gap-1.5">

                        <Calendar className="h-4 w-4 text-primary" />

                        Founded {company.founded_year}

                      </span>

                    )}

                  </div>

                </div>

              </div>


              {/* COUNTRY STATUS */}

              <div className="rounded-2xl border border-border bg-background/70 p-4 shadow-sm">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">

                      <Globe className="h-5 w-5" />

                    </div>

                    <div>

                      <p className="text-xs font-semibold text-muted-foreground">
                        Availability
                      </p>

                      <p className="text-sm font-bold">
                        {company.isAvailableInCountry
                          ? 'Available in your country'
                          : 'Country availability may be limited'}
                      </p>
                    </div>

                  </div>


                  {company.countries_accepted?.length > 0 && (

                    <div className="flex flex-wrap gap-1.5">

                      {company.countries_accepted
                        .slice(0, 5)
                        .map((country) => (

                          <Badge
                            key={country}
                            variant="outline"
                            className="text-[10px]"
                          >
                            {country}
                          </Badge>

                        ))}

                      {company.countries_accepted.length > 5 && (

                        <Badge
                          variant="secondary"
                          className="text-[10px]"
                        >
                          +{company.countries_accepted.length - 5}
                        </Badge>

                      )}

                    </div>

                  )}

                </div>

              </div>


              {/* CATEGORY TAGS */}

              <div className="flex flex-wrap gap-2">

                {company.categories?.map(
                  (category) => (

                    <Badge
                      key={category}
                      variant="secondary"
                      className="px-3 py-1"
                    >
                      {category}
                    </Badge>

                  )
                )}

              </div>

            </div>


            {/* =================================================
                ACTION CARD
            ================================================= */}

            <div className="rounded-2xl border border-border bg-background p-5 shadow-lg">

              <div className="space-y-1 mb-5">

                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Company profile
                </p>

                <h2 className="text-lg font-black">
                  {company.jobsCount} open opportunities
                </h2>

                <p className="text-xs leading-5 text-muted-foreground">
                  Explore current AI tasks and remote roles available through AI Seeker.
                </p>

              </div>


              <Button
                className="w-full h-11 font-bold gap-2"
                onClick={() => {
                  setActiveTab('jobs');

                  setTimeout(() => {
                    document
                      .getElementById(
                        'open-positions'
                      )
                      ?.scrollIntoView({
                        behavior:
                          'smooth',
                      });
                  }, 50);
                }}
              >
                <Briefcase className="h-4 w-4" />

                View Open Jobs

              </Button>


              <div className="grid grid-cols-2 gap-2 mt-2">

                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={
                    toggleSaveCompany
                  }
                  disabled={
                    isSaving
                  }
                >

                  {isSaved ? (
                    <>
                      <BookmarkCheck className="h-4 w-4 text-primary" />
                      Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4" />
                      Save
                    </>
                  )}

                </Button>


                {company.website_url && (

                  <Button
                    variant="outline"
                    asChild
                  >

                    <a
                      href={
                        company.website_url
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >

                      <Globe className="h-4 w-4 mr-2" />

                      Website

                      <ArrowUpRight className="h-3.5 w-3.5 ml-1" />

                    </a>

                  </Button>

                )}

              </div>


              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">

                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5"
                  onClick={
                    handleCopyLink
                  }
                >

                  {isCopied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}

                  {isCopied
                    ? 'Copied'
                    : 'Copy'}

                </Button>


                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5"
                  onClick={
                    handleShare
                  }
                >

                  <Share2 className="h-4 w-4" />

                  Share

                </Button>


                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5"
                  onClick={() =>
                    setIsAlertDialogOpen(
                      true
                    )
                  }
                >

                  <Bell className="h-4 w-4" />

                  Alert

                </Button>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ======================================================
          QUICK STATS
      ====================================================== */}

      <div className="border-b border-border bg-muted/20">

        <div className="container mx-auto max-w-6xl px-4">

          <div className="grid grid-cols-2 sm:grid-cols-4">

            <div className="p-4 sm:p-5 border-r border-border">

              <div className="flex items-center gap-2 text-muted-foreground">

                <Briefcase className="h-4 w-4 text-primary" />

                <span className="text-xs">
                  Open Jobs
                </span>

              </div>

              <p className="mt-1 text-xl font-black">
                {company.jobsCount}
              </p>

            </div>


            <div className="p-4 sm:p-5 sm:border-r border-border">

              <div className="flex items-center gap-2 text-muted-foreground">

                <Star className="h-4 w-4 text-amber-500" />

                <span className="text-xs">
                  Rating
                </span>

              </div>

              <p className="mt-1 text-xl font-black">
                {company.rating?.toFixed(1) ||
                  '4.5'}
              </p>

            </div>


            <div className="p-4 sm:p-5 border-r border-border">

              <div className="flex items-center gap-2 text-muted-foreground">

                <Users className="h-4 w-4 text-primary" />

                <span className="text-xs">
                  Company Size
                </span>

              </div>

              <p className="mt-1 text-sm font-black">
                {company.company_size ||
                  'Various'}
              </p>

            </div>


            <div className="p-4 sm:p-5">

              <div className="flex items-center gap-2 text-muted-foreground">

                <ShieldCheck className="h-4 w-4 text-emerald-500" />

                <span className="text-xs">
                  Status
                </span>

              </div>

              <p className="mt-1 text-sm font-black text-emerald-600 dark:text-emerald-400">
                {company.is_verified
                  ? 'Verified'
                  : 'Listed'}
              </p>

            </div>

          </div>

        </div>

      </div>


      {/* ======================================================
          STICKY NAV
      ====================================================== */}

      <div className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-xl">

        <div className="container mx-auto max-w-6xl px-4">

          <div className="flex overflow-x-auto no-scrollbar">

            {[
              {
                id: 'jobs',
                label: `Jobs (${company.jobsCount})`,
                icon: Briefcase,
              },
              {
                id: 'about',
                label: 'About',
                icon: Building2,
              },
              {
                id: 'reviews',
                label: `Reviews (${company.reviewCount || 0})`,
                icon: Star,
              },
            ].map(
              ({
                id,
                label,
                icon: Icon,
              }) => (

                <button
                  key={id}
                  onClick={() =>
                    setActiveTab(
                      id as
                        | 'jobs'
                        | 'about'
                        | 'reviews'
                    )
                  }
                  className={cn(
                    'relative flex items-center gap-2 px-4 py-4 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors',
                    activeTab === id
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >

                  <Icon className="h-4 w-4" />

                  {label}

                  {activeTab === id && (

                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary rounded-full" />

                  )}

                </button>

              )
            )}

          </div>

        </div>

      </div>


      {/* ======================================================
          CONTENT
      ====================================================== */}

      <main
        id="open-positions"
        className="container mx-auto max-w-6xl px-4 py-8 md:py-10"
      >


        {/* ====================================================
            JOBS
        ==================================================== */}

        {activeTab === 'jobs' && (

          <section className="space-y-6">

            {/* HEADER */}

            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">

              <div>

                <div className="flex items-center gap-2">

                  <Sparkles className="h-5 w-5 text-primary" />

                  <h2 className="text-xl sm:text-2xl font-black">
                    Open Opportunities
                  </h2>

                </div>

                <p className="mt-1 text-sm text-muted-foreground">
                  Current roles and AI tasks from {company.name}.
                </p>

              </div>


              {/* FILTERS */}

              <div className="flex flex-wrap items-center gap-2">

                <Select
                  value={
                    selectedJobType
                  }
                  onValueChange={
                    setSelectedJobType
                  }
                >

                  <SelectTrigger className="w-[135px] h-9 text-xs">

                    <SelectValue />

                  </SelectTrigger>

                  <SelectContent>

                    {jobTypes.map(
                      (type) => (

                        <SelectItem
                          key={type}
                          value={type}
                          className="text-xs"
                        >
                          {type ===
                          'all'
                            ? 'All Types'
                            : type
                                .replace(
                                  '-',
                                  ' '
                                )
                                .replace(
                                  /\b\w/g,
                                  (l) =>
                                    l.toUpperCase()
                                )}
                        </SelectItem>

                      )
                    )}

                  </SelectContent>

                </Select>


                <Select
                  value={
                    selectedCategory
                  }
                  onValueChange={
                    setSelectedCategory
                  }
                >

                  <SelectTrigger className="w-[150px] h-9 text-xs">

                    <SelectValue />

                  </SelectTrigger>

                  <SelectContent>

                    {jobCategories.map(
                      (category) => (

                        <SelectItem
                          key={category}
                          value={category}
                          className="text-xs"
                        >
                          {category ===
                          'all'
                            ? 'All Categories'
                            : category}
                        </SelectItem>

                      )
                    )}

                  </SelectContent>

                </Select>


                <div className="flex items-center rounded-lg border border-border p-0.5">

                  <button
                    onClick={() =>
                      setViewMode(
                        'grid'
                      )
                    }
                    className={cn(
                      'p-1.5 rounded-md',
                      viewMode ===
                        'grid'
                        ? 'bg-muted text-primary'
                        : 'text-muted-foreground'
                    )}
                  >

                    <Grid className="h-4 w-4" />

                  </button>

                  <button
                    onClick={() =>
                      setViewMode(
                        'list'
                      )
                    }
                    className={cn(
                      'p-1.5 rounded-md',
                      viewMode ===
                        'list'
                        ? 'bg-muted text-primary'
                        : 'text-muted-foreground'
                    )}
                  >

                    <List className="h-4 w-4" />

                  </button>

                </div>

              </div>

            </div>


            {/* COUNTRY NOTICE */}

            <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">

              <Globe className="h-5 w-5 text-primary mt-0.5 shrink-0" />

              <div>

                <p className="text-sm font-bold">
                  Showing opportunities for your location
                </p>

                <p className="text-xs text-muted-foreground mt-0.5">
                  Eligible jobs are highlighted based on your selected country. Worldwide roles are available globally.
                </p>

              </div>

            </div>


            {/* JOBS */}

            {filteredJobs.length > 0 ? (

              <div
                className={cn(
                  'grid gap-5',
                  viewMode ===
                    'grid'
                    ? 'md:grid-cols-2'
                    : 'grid-cols-1'
                )}
              >

                {filteredJobs.map(
                  (job) => (

                    viewMode ===
                    'grid' ? (

                      <JobCard
                        key={job.id}
                        job={transformJobForCard(
                          job
                        )}
                        viewMode="grid"
                        showEligibility={
                          true
                        }
                      />

                    ) : (

                      <div
                        key={job.id}
                        className="rounded-2xl border border-border bg-background p-5 hover:border-primary/30 hover:shadow-md transition-all"
                      >

                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">

                          <div className="min-w-0">

                            <Link
                              href={`/jobs/${job.slug}`}
                              className="font-bold hover:text-primary transition-colors"
                            >
                              {job.title}
                            </Link>

                            <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">

                              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">

                                <DollarSign className="h-3.5 w-3.5" />

                                {job.salary}

                              </span>

                              <span className="flex items-center gap-1">

                                <MapPin className="h-3.5 w-3.5" />

                                {job.location}

                              </span>

                              <span className="flex items-center gap-1">

                                <Clock className="h-3.5 w-3.5" />

                                {job.postedTime}

                              </span>

                            </div>

                          </div>


                          <Badge
                            variant="secondary"
                            className="capitalize shrink-0"
                          >
                            {job.type}
                          </Badge>

                        </div>


                        <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-border">

                          <div className="flex flex-wrap gap-1.5">

                            {job.category
                              .slice(0, 3)
                              .map(
                                (
                                  category
                                ) => (

                                  <Badge
                                    key={
                                      category
                                    }
                                    variant="outline"
                                    className="text-[10px]"
                                  >
                                    {
                                      category
                                    }
                                  </Badge>

                                )
                              )}

                          </div>


                          <Button
                            size="sm"
                            disabled={
                              !job.isEligible &&
                              !job.isWorldwide
                            }
                            onClick={() =>
                              handleApply(
                                job
                              )
                            }
                            className="gap-1.5"
                          >

                            {job.isEligible ||
                            job.isWorldwide
                              ? (
                                <>
                                  Apply
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </>
                              )
                              : (
                                'Not Eligible'
                              )}

                          </Button>

                        </div>

                      </div>

                    )

                  )
                )}

              </div>

            ) : (

              <div className="rounded-2xl border border-dashed border-border p-12 text-center">

                <Briefcase className="mx-auto h-10 w-10 text-muted-foreground/40" />

                <h3 className="mt-4 font-bold">
                  No matching opportunities
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  Try changing your filters or check back later for new roles.
                </p>

              </div>

            )}

          </section>

        )}


        {/* ====================================================
            ABOUT
        ==================================================== */}

        {activeTab === 'about' && (

          <section className="max-w-4xl mx-auto space-y-5">

            <div className="rounded-2xl border border-border bg-background p-6 sm:p-8">

              <div className="flex items-center gap-2 mb-4">

                <Building2 className="h-5 w-5 text-primary" />

                <h2 className="text-xl font-black">
                  About {company.name}
                </h2>

              </div>

              <p className="text-sm sm:text-base leading-7 text-muted-foreground">
                {company.full_description ||
                  company.description ||
                  `${company.name} is an AI-focused company.`}
              </p>

            </div>


            {company.application_process && (

              <div className="rounded-2xl border border-border bg-background p-6 sm:p-8">

                <div className="flex items-center gap-2 mb-4">

                  <FileText className="h-5 w-5 text-primary" />

                  <h2 className="text-lg font-black">
                    Application Process
                  </h2>

                </div>

                <p className="text-sm leading-7 text-muted-foreground">
                  {company.application_process}
                </p>

              </div>

            )}


            <div className="rounded-2xl border border-border bg-background p-6 sm:p-8">

              <div className="flex items-center gap-2 mb-4">

                <ShieldCheck className="h-5 w-5 text-primary" />

                <h2 className="text-lg font-black">
                  Contractor Benefits
                </h2>

              </div>

              <div className="grid sm:grid-cols-2 gap-3">

                {company.benefits?.map(
                  (
                    benefit,
                    index
                  ) => (

                    <div
                      key={index}
                      className="flex gap-3 rounded-xl border border-border bg-muted/30 p-3"
                    >

                      <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />

                      <span className="text-sm text-muted-foreground">
                        {benefit}
                      </span>

                    </div>

                  )
                )}

              </div>

            </div>


            <div className="rounded-2xl border border-border bg-background p-6 sm:p-8">

              <div className="flex items-center gap-2 mb-4">

                <Globe className="h-5 w-5 text-primary" />

                <h2 className="text-lg font-black">
                  Countries Accepted
                </h2>

              </div>

              <div className="flex flex-wrap gap-2">

                {company.countries_accepted?.map(
                  (country) => (

                    <Badge
                      key={country}
                      variant="outline"
                      className="px-3 py-1"
                    >
                      {country}
                    </Badge>

                  )
                )}

              </div>

            </div>


            <div className="rounded-2xl border border-border bg-background p-6 sm:p-8">

              <div className="flex items-center gap-2 mb-5">

                <ExternalLink className="h-5 w-5 text-primary" />

                <h2 className="text-lg font-black">
                  Official Links
                </h2>

              </div>

              <div className="flex flex-wrap gap-2">

                {company.website_url && (

                  <Button
                    variant="outline"
                    asChild
                  >

                    <a
                      href={
                        company.website_url
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >

                      <Globe className="h-4 w-4 mr-2" />

                      Website

                    </a>

                  </Button>

                )}

                {company.social?.linkedin && (

                  <Button
                    variant="outline"
                    asChild
                  >

                    <a
                      href={
                        company.social.linkedin
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >

                      <FaLinkedin className="h-4 w-4 mr-2" />

                      LinkedIn

                    </a>

                  </Button>

                )}

                {company.social?.twitter && (

                  <Button
                    variant="outline"
                    asChild
                  >

                    <a
                      href={
                        company.social.twitter
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >

                      <FaTwitter className="h-4 w-4 mr-2" />

                      Twitter

                    </a>

                  </Button>

                )}

                {company.social?.github && (

                  <Button
                    variant="outline"
                    asChild
                  >

                    <a
                      href={
                        company.social.github
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >

                      <FaGithub className="h-4 w-4 mr-2" />

                      GitHub

                    </a>

                  </Button>

                )}

              </div>

            </div>

          </section>

        )}


        {/* ====================================================
            REVIEWS
        ==================================================== */}

        {activeTab === 'reviews' && (

          <section className="max-w-4xl mx-auto space-y-5">

            <div className="rounded-2xl border border-border bg-background p-6 sm:p-8">

              <div className="grid sm:grid-cols-[180px_1fr] gap-8 items-center">

                <div className="text-center">

                  <div className="text-5xl font-black">
                    {company.rating?.toFixed(
                      1
                    ) || '4.5'}
                  </div>

                  <div className="flex justify-center gap-1 mt-2">

                    {[1, 2, 3, 4, 5].map(
                      (star) => (

                        <Star
                          key={star}
                          className={cn(
                            'h-4 w-4',
                            star <=
                              Math.round(
                                company.rating ||
                                  4.5
                              )
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-muted-foreground/20'
                          )}
                        />

                      )
                    )}

                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {company.reviewCount ||
                      0}{' '}
                    contractor reviews
                  </p>

                </div>


                <div className="space-y-5">

                  {[
                    [
                      'Rubric Clarity',
                      company.ratingBreakdown
                        ?.rubricClarity ||
                        4.5,
                    ],

                    [
                      'Payout Timeliness',
                      company.ratingBreakdown
                        ?.payoutTimeliness ||
                        4.6,
                    ],

                    [
                      'Admin Support',
                      company.ratingBreakdown
                        ?.adminSupport ||
                        4.4,
                    ],
                  ].map(
                    ([
                      label,
                      value,
                    ]) => (

                      <div
                        key={
                          label as string
                        }
                      >

                        <div className="flex justify-between text-xs mb-1.5">

                          <span className="font-semibold text-muted-foreground">
                            {label}
                          </span>

                          <span className="font-bold">
                            {(
                              value as number
                            ).toFixed(
                              1
                            )}
                            /5
                          </span>

                        </div>

                        <div className="h-2 rounded-full bg-muted overflow-hidden">

                          <div
                            className="h-full rounded-full bg-primary"
                            style={{
                              width: `${
                                ((value as number) /
                                  5) *
                                100
                              }%`,
                            }}
                          />

                        </div>

                      </div>

                    )
                  )}

                </div>

              </div>

            </div>


            <div className="rounded-2xl border border-dashed border-border p-10 text-center">

              <Award className="mx-auto h-10 w-10 text-muted-foreground/30" />

              <h3 className="mt-4 font-bold">
                Contractor experience
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                {company.reviewCount
                  ? `${company.reviewCount} contractor reviews are available.`
                  : 'No contractor reviews have been submitted yet.'}
              </p>

            </div>

          </section>

        )}

      </main>


      {/* ======================================================
          SHARE DIALOG
      ====================================================== */}

      <Dialog
        open={
          isShareDialogOpen
        }
        onOpenChange={
          setIsShareDialogOpen
        }
      >

        <DialogContent>

          <DialogHeader>

            <DialogTitle>
              Share {company.name}
            </DialogTitle>

            <DialogDescription>
              Share this company profile with your network.
            </DialogDescription>

          </DialogHeader>


          <div className="flex gap-2">

            <Input
              readOnly
              value={
                typeof window !==
                'undefined'
                  ? window.location.href
                  : ''
              }
            />

            <Button
              variant="outline"
              onClick={
                handleCopyLink
              }
            >

              {isCopied
                ? <Check className="h-4 w-4" />
                : <Copy className="h-4 w-4" />}

            </Button>

          </div>


          <div className="grid grid-cols-3 gap-2">

            <Button
              variant="outline"
              onClick={() => {

                window.open(
                  `https://twitter.com/intent/tweet?text=${encodeURIComponent(
                    `Check out ${company.name} on AI Seeker`
                  )}&url=${encodeURIComponent(
                    window.location.href
                  )}`,
                  '_blank'
                );

                setIsShareDialogOpen(
                  false
                );
              }}
            >

              <FaTwitter className="h-4 w-4" />

            </Button>


            <Button
              variant="outline"
              onClick={() => {

                window.open(
                  `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                    window.location.href
                  )}`,
                  '_blank'
                );

                setIsShareDialogOpen(
                  false
                );
              }}
            >

              <FaLinkedin className="h-4 w-4" />

            </Button>


            <Button
              variant="outline"
              onClick={() => {

                window.location.href =
                  `mailto:?subject=${encodeURIComponent(
                    company.name
                  )}&body=${encodeURIComponent(
                    window.location.href
                  )}`;

              }}
            >

              <Mail className="h-4 w-4" />

            </Button>

          </div>

        </DialogContent>

      </Dialog>


      {/* ======================================================
          ALERT DIALOG
      ====================================================== */}

      <Dialog
        open={
          isAlertDialogOpen
        }
        onOpenChange={
          setIsAlertDialogOpen
        }
      >

        <DialogContent>

          <DialogHeader>

            <DialogTitle>
              Create Job Alert
            </DialogTitle>

            <DialogDescription>
              Get notified when new opportunities from {company.name} are posted.
            </DialogDescription>

          </DialogHeader>


          <div className="rounded-xl border border-border bg-muted/30 p-4">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary font-black">

                {company.name.charAt(
                  0
                )}

              </div>

              <div>

                <p className="font-bold">
                  {company.name}
                </p>

                <p className="text-xs text-muted-foreground">
                  {company.jobsCount} open opportunities
                </p>

              </div>

            </div>

          </div>


          <DialogFooter>

            <Button
              variant="outline"
              onClick={() =>
                setIsAlertDialogOpen(
                  false
                )
              }
            >
              Cancel
            </Button>

            <Button
              onClick={
                createCompanyAlert
              }
            >
              <Bell className="h-4 w-4 mr-2" />
              Create Alert
            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>

    </div>
  );
}


// ============================================================
// PAGE EXPORT
// ============================================================

export default function CompanyDetailPage() {

  return (

    <ErrorBoundary
      variant="hero"
      showReport
      onError={(
        error
      ) => {
        console.error(
          'Company Detail page error:',
          error
        );
      }}
      onReset={() => {

        if (
          typeof window !==
          'undefined'
        ) {
          window.location.reload();
        }

      }}
    >

      <CompanyDetailContent />

    </ErrorBoundary>

  );
}