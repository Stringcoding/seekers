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

  return {
    success: true,
    eventId: `mock-${Date.now()}`,
  };
};

const trackApplication = async (params: Record<string, unknown>) => {
  console.log('📊 [Analytics] Application tracked:', params?.jobId);

  return {
    success: true,
    eventId: `mock-${Date.now()}`,
  };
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
// CURRENCY SYMBOL HELPER (NEW)
// ============================================================

const getCurrencySymbol = (code?: string | null): string => {
  const normalized = (code || 'USD').toUpperCase();

  const symbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    CAD: 'C$',
    AUD: 'A$',
    NGN: '₦',
    INR: '₹',
    PHP: '₱',
    ZAR: 'R',
    JPY: '¥',
    CNY: '¥',
    BRL: 'R$',
    MXN: 'MX$',
    KRW: '₩',
  };

  return symbols[normalized] || `${normalized} `;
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

  const symbol = getCurrencySymbol(job.salary_currency);

  const formatAmount = (amount: number) =>
    `${symbol}${amount.toLocaleString('en-US')}`;

  let display = 'Competitive';

  if (job.salary_min !== null && job.salary_max !== null) {
    // Flat-rate: single number, no range
    if (job.salary_min === job.salary_max) {
      display = formatAmount(job.salary_min);
    } else {
      display = `${formatAmount(job.salary_min)} – ${formatAmount(job.salary_max)}`;
    }
  } else if (job.salary_min !== null) {
    display = `${formatAmount(job.salary_min)}+`;
  } else if (job.salary_max !== null) {
    display = `Up to ${formatAmount(job.salary_max)}`;
  }

  const suffix = getSalaryTypeLabel(job.salary_type);

  return suffix ? `${display} ${suffix}` : display;
}

function formatRelatedSalary(job: RelatedJob) {
  if (job.salary) return job.salary;

  const symbol = getCurrencySymbol(job.salary_currency);

  const formatAmount = (amount: number) =>
    `${symbol}${amount.toLocaleString('en-US')}`;

  let display = 'Competitive';

  if (job.salary_min !== null && job.salary_max !== null) {
    if (job.salary_min === job.salary_max) {
      display = formatAmount(job.salary_min);
    } else {
      display = `${formatAmount(job.salary_min)} – ${formatAmount(job.salary_max)}`;
    }
  } else if (job.salary_min !== null) {
    display = `${formatAmount(job.salary_min)}+`;
  } else if (job.salary_max !== null) {
    display = `Up to ${formatAmount(job.salary_max)}`;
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
  const {
    selectedCountry,
    isWorldwide: userIsWorldwide,
  } = useCountry();

  // Stable Supabase client.
  const supabase = useMemo(() => createClient(), []);

  const slug = params.slug as string;

  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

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

  const [skillMatchScore, setSkillMatchScore] =
    useState<number | null>(null);

  const [eligibilityBadges, setEligibilityBadges] =
    useState<EligibilityBadge[]>([]);

  const [isEligible, setIsEligible] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');

  const viewTrackedRef = useRef(false);

  const currentDate = useMemo(() => new Date(), []);

  // ----------------------------------------------------------
  // COUNTRY
  // ----------------------------------------------------------

  const userCountry = userIsWorldwide
    ? 'WW'
    : selectedCountry;

  // ----------------------------------------------------------
  // DATE HELPERS
  // ----------------------------------------------------------

  const getTimeAgo = useCallback(
    (dateString: string) => {
      const diff = Math.floor(
        (currentDate.getTime() -
          new Date(dateString).getTime()) /
          (1000 * 60)
      );

      if (diff < 60) {
        return `${Math.max(diff, 0)}m ago`;
      }

      if (diff < 1440) {
        return `${Math.floor(diff / 60)}h ago`;
      }

      if (diff < 10080) {
        return `${Math.floor(diff / 1440)}d ago`;
      }

      return new Date(dateString).toLocaleDateString(
        'en-US',
        {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }
      );
    },
    [currentDate]
  );

  const getDaysUntil = useCallback(
    (dateString: string | null) => {
      if (!dateString) return null;

      return Math.ceil(
        (new Date(dateString).getTime() -
          currentDate.getTime()) /
          (1000 * 60 * 60 * 24)
      );
    },
    [currentDate]
  );

  const isExpired = useCallback(
    (dateString: string | null) => {
      if (!dateString) return false;

      return new Date(dateString) < currentDate;
    },
    [currentDate]
  );

  const isExpiringSoon = useCallback(
    (dateString: string | null) => {
      if (!dateString) return false;

      const diff = Math.floor(
        (new Date(dateString).getTime() -
          currentDate.getTime()) /
          (1000 * 60 * 60 * 24)
      );

      return diff <= 3 && diff >= 0;
    },
    [currentDate]
  );

  // ==========================================================
  // FETCH JOB
  // ==========================================================

  useEffect(() => {
    if (!slug) return;

    let cancelled = false;

    const fetchJob = async () => {
      setIsLoading(true);

      try {
        const now = new Date().toISOString();

        const {
          data: jobData,
          error: jobError,
        } = await supabase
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
          .or(`expires_at.is.null,expires_at.gt.${now}`)
          .single();

        if (jobError) {
          throw jobError;
        }

        if (!jobData) {
          router.push('/jobs');
          return;
        }

        if (cancelled) return;

        // ------------------------------------------------------
        // CATEGORIES
        // ------------------------------------------------------

        const {
          data: categoryData,
          error: categoryError,
        } = await supabase
          .from('job_categories')
          .select(`
            categories (
              name
            )
          `)
          .eq('job_id', jobData.id)
          .eq('categories.is_active', true);

        if (categoryError) {
          console.warn(
            'Unable to fetch categories:',
            categoryError
          );
        }

        const categories =
          categoryData
            ?.map(
              (item: any) =>
                item.categories?.name
            )
            .filter(Boolean) || [];

        const categoryArray =
          jobData.category || [];

        // ------------------------------------------------------
        // COMPANY
        // ------------------------------------------------------

        const rawCompany = Array.isArray(
          jobData.companies
        )
          ? jobData.companies[0]
          : jobData.companies;

        const company =
          normalizeCompany(rawCompany);

        // ------------------------------------------------------
        // JOB OBJECT
        // ------------------------------------------------------

        const jobWithDetails: Job = {
          id: jobData.id,
          title: jobData.title,
          slug: jobData.slug,

          description:
            jobData.description || '',

          requirements:
            jobData.requirements || '',

          responsibilities:
            jobData.responsibilities || '',

          benefits:
            jobData.benefits || '',

          location: jobData.location,

          is_remote:
            jobData.is_remote !== undefined
              ? jobData.is_remote
              : true,

          is_worldwide:
            jobData.is_worldwide || false,

          employment_type:
            jobData.employment_type ||
            'contract',

          salary_min:
            jobData.salary_min,

          salary_max:
            jobData.salary_max,

          salary_currency:
            jobData.salary_currency ||
            'USD',

          salary_type:
            jobData.salary_type ||
            'hourly',

          experience_level:
            jobData.experience_level,

          is_featured:
            jobData.is_featured || false,

          is_urgent:
            jobData.is_urgent || false,

          posted_at:
            jobData.posted_at,

          views:
            jobData.views_count || 0,

          application_count:
            jobData.applications_count || 0,

          countries:
            jobData.countries || [],

          required_skills:
            jobData.required_skills || [],

          referral_url:
            jobData.referral_url,

          application_url:
            jobData.application_url,

          expires_at:
            jobData.expires_at,

          application_deadline:
            jobData.application_deadline,

          estimated_application_time:
            jobData.estimated_application_time,

          project_type:
            jobData.project_type || null,

          duration:
            jobData.duration || null,

          payment_type:
            jobData.payment_type || null,

          reference_id:
            jobData.reference_id || null,

          posted_by:
            jobData.posted_by || null,

          category_array:
            categoryArray,

          status:
            jobData.status || null,

          company,

          categories,
        };

        setJob(jobWithDetails);

        // ------------------------------------------------------
        // ELIGIBILITY
        // ------------------------------------------------------

        const badges =
          getJobEligibilityBadges(
            jobWithDetails
          );

        const eligible =
          isJobEligibleForCountry(
            jobWithDetails,
            userCountry
          );

        setEligibilityBadges(badges);
        setIsEligible(eligible);

        // ------------------------------------------------------
        // ACTIVITY LOG
        // ------------------------------------------------------

        const {
          data: activityData,
        } = await supabase
          .from('user_activity')
          .select(
            'action_type, created_at'
          )
          .eq(
            'entity_id',
            jobData.id
          )
          .eq(
            'entity_type',
            'job'
          )
          .order(
            'created_at',
            {
              ascending: false,
            }
          )
          .limit(5);

        if (!cancelled && activityData) {
          setActivityLog(activityData);
        }

        // ------------------------------------------------------
        // TRACK VIEW ONCE
        // ------------------------------------------------------

        if (!viewTrackedRef.current) {
          viewTrackedRef.current = true;

          await supabase
            .from('jobs')
            .update({
              views_count:
                (jobData.views_count || 0) + 1,
            })
            .eq(
              'id',
              jobData.id
            );

          await trackJobView({
            userId: user?.id,
            jobId: jobData.id,
            jobTitle: jobData.title,
            companyId:
              jobData.company_id,
            companyName:
              rawCompany?.name,
            countryCode:
              userCountry,
            category:
              categories[0] ||
              categoryArray[0] ||
              null,
            isWorldwide:
              jobData.is_worldwide ||
              false,
            pageUrl:
              `/jobs/${slug}`,
          });

          if (user) {
            await supabase
              .from('user_activity')
              .insert({
                user_id:
                  user.id,

                action_type:
                  'viewed_job',

                entity_type:
                  'job',

                entity_id:
                  jobData.id,

                metadata: {
                  source:
                    'job_detail',

                  slug,

                  country:
                    userCountry,
                },
              });
          }
        }

        // ------------------------------------------------------
        // RELATED JOBS
        // ------------------------------------------------------

        const {
          data: relatedData,
          error: relatedError,
        } = await supabase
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
          .eq(
            'status',
            'published'
          )
          .eq(
            'is_active',
            true
          )
          .or(
            `expires_at.is.null,expires_at.gt.${now}`
          )
          .neq(
            'id',
            jobData.id
          )
          .order(
            'posted_at',
            {
              ascending: false,
            }
          )
          .limit(8);

        if (
          !relatedError &&
          relatedData
        ) {
          const relatedWithCategories =
            await Promise.all(
              relatedData.map(
                async (related: any) => {
                  const {
                    data: relCatData,
                  } = await supabase
                    .from(
                      'job_categories'
                    )
                    .select(
                      `categories(name)`
                    )
                    .eq(
                      'job_id',
                      related.id
                    )
                    .eq(
                      'categories.is_active',
                      true
                    );

                  const relCategories =
                    relCatData
                      ?.map(
                        (item: any) =>
                          item.categories
                            ?.name
                      )
                      .filter(Boolean) ||
                    [];

                  const relCompany =
                    Array.isArray(
                      related.companies
                    )
                      ? related
                          .companies[0]
                      : related.companies;

                  const relatedJob: RelatedJob =
                    {
                      id:
                        related.id,

                      title:
                        related.title,

                      slug:
                        related.slug,

                      company:
                        relCompany?.name ||
                        'Unknown',

                      description:
                        related.description ||
                        null,

                      salary:
                        formatRelatedSalary(
                          {
                            id:
                              related.id,
                            title:
                              related.title,
                            slug:
                              related.slug,
                            company:
                              relCompany?.name ||
                              'Unknown',
                            description:
                              related.description ||
                              null,
                            salary:
                              '',
                            salary_min:
                              related.salary_min,
                            salary_max:
                              related.salary_max,
                            salary_currency:
                              related.salary_currency,
                            salary_type:
                              related.salary_type,
                            is_remote:
                              related.is_remote ||
                              false,
                            is_worldwide:
                              related.is_worldwide ||
                              false,
                            employment_type:
                              related.employment_type ||
                              'contract',
                            is_featured:
                              related.is_featured ||
                              false,
                            posted_at:
                              related.posted_at,
                            application_count:
                              related.applications_count ||
                              0,
                            categories:
                              relCategories,
                            countries:
                              related.countries ||
                              [],
                          }
                        ),

                      salary_min:
                        related.salary_min,

                      salary_max:
                        related.salary_max,

                      salary_currency:
                        related.salary_currency ||
                        'USD',

                      salary_type:
                        related.salary_type ||
                        'hourly',

                      is_remote:
                        related.is_remote ||
                        false,

                      is_worldwide:
                        related.is_worldwide ||
                        false,

                      employment_type:
                        related.employment_type ||
                        'contract',

                      is_featured:
                        related.is_featured ||
                        false,

                      posted_at:
                        related.posted_at,

                      application_count:
                        related.applications_count ||
                        0,

                      categories:
                        relCategories,

                      countries:
                        related.countries ||
                        [],
                    };

                  return relatedJob;
                }
              )
            );

          const sortedRelated =
            relatedWithCategories.sort(
              (a, b) => {
                const aMatch =
                  a.categories.some(
                    (category) =>
                      categories.includes(
                        category
                      )
                  );

                const bMatch =
                  b.categories.some(
                    (category) =>
                      categories.includes(
                        category
                      )
                  );

                return (
                  Number(bMatch) -
                  Number(aMatch)
                );
              }
            );

          if (!cancelled) {
            setRelatedJobs(
              sortedRelated
            );
          }
        }

        // ------------------------------------------------------
        // SAVED JOB
        // ------------------------------------------------------

        if (user) {
          const {
            data: savedData,
          } = await supabase
            .from('saved_jobs')
            .select('id')
            .eq(
              'user_id',
              user.id
            )
            .eq(
              'job_id',
              jobData.id
            )
            .maybeSingle();

          if (!cancelled) {
            setIsSaved(
              !!savedData
            );
          }
        }

        // ------------------------------------------------------
        // SKILL MATCH
        // ------------------------------------------------------

        if (
          user &&
          jobData.required_skills?.length
        ) {
          const {
            data: profileData,
          } = await supabase
            .from('profiles')
            .select('skills')
            .eq(
              'id',
              user.id
            )
            .single();

          if (
            profileData?.skills &&
            Array.isArray(
              profileData.skills
            )
          ) {
            const userSkills =
              profileData.skills;

            const requiredSkills =
              jobData.required_skills;

            const matchedSkills =
              requiredSkills.filter(
                (requiredSkill: string) =>
                  userSkills.some(
                    (userSkill: string) =>
                      userSkill
                        .toLowerCase()
                        .trim() ===
                      requiredSkill
                        .toLowerCase()
                        .trim()
                  )
              );

            const score =
              requiredSkills.length
                ? Math.round(
                    (matchedSkills.length /
                      requiredSkills.length) *
                      100
                  )
                : 0;

            if (!cancelled) {
              setSkillMatchScore(
                Math.min(score, 100)
              );
            }
          }
        }
      } catch (error) {
        console.error(
          'Error fetching job:',
          error
        );

        if (!cancelled) {
          addError(
            'Failed to load job details'
          );

          router.push('/jobs');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchJob();

    return () => {
      cancelled = true;
    };
  }, [
    slug,
    supabase,
    user?.id,
    userCountry,
    router,
    addError,
  ]);

  // ==========================================================
  // ACTIONS
  // ==========================================================

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        window.location.href
      );

      setIsCopied(true);

      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch {
      addError(
        'Unable to copy link'
      );
    }
  };

  const handleShare = () => {
    setShowShareDialog(true);
  };

  // ----------------------------------------------------------
  // JOB ALERT
  // ----------------------------------------------------------

  const handleCreateAlert = async () => {
    if (!user) {
      addError(
        'Please sign in to create job alerts'
      );

      router.push('/sign-in');
      return;
    }

    if (!job) return;

    try {
      const {
        error,
      } = await supabase
        .from('job_alerts')
        .insert({
          user_id:
            user.id,

          keywords: [
            job.title,
            ...job.categories,
            ...job.category_array,
          ],

          categories: [
            ...job.categories,
            ...job.category_array,
          ],

          countries:
            job.countries || [],

          employment_types: [
            job.employment_type,
          ],

          experience_levels:
            job.experience_level
              ? [job.experience_level]
              : [],

          salary_min:
            job.salary_min ||
            undefined,

          salary_max:
            job.salary_max ||
            undefined,

          salary_currency:
            job.salary_currency ||
            'USD',

          frequency:
            'daily',

          is_active:
            true,
        });

      if (error) {
        throw error;
      }

      setIsAlertCreated(true);
      setShowAlertDialog(false);

      addSuccess(
        `Job alert created for "${job.title}"`
      );
    } catch (error) {
      console.error(
        'Error creating job alert:',
        error
      );

      addError(
        'Failed to create job alert'
      );
    }
  };

  // ----------------------------------------------------------
  // REPORT
  // ----------------------------------------------------------

  const handleReportJob = async () => {
    if (!user) {
      addError(
        'Please sign in to report a job'
      );

      router.push('/sign-in');
      return;
    }

    if (!job || !reportReason) return;

    setIsReporting(true);

    try {
      const {
        error,
      } = await supabase
        .from('user_activity')
        .insert({
          user_id:
            user.id,

          action_type:
            'reported_job',

          entity_type:
            'job',

          entity_id:
            job.id,

          metadata: {
            reason:
              reportReason,

            reported_at:
              new Date().toISOString(),

            country:
              userCountry,
          },
        });

      if (error) {
        throw error;
      }

      addSuccess(
        'Job reported successfully. We will review it.'
      );

      setShowReportDialog(false);
      setReportReason('');
    } catch (error) {
      console.error(
        'Error reporting job:',
        error
      );

      addError(
        'Failed to report job'
      );
    } finally {
      setIsReporting(false);
    }
  };

  // ----------------------------------------------------------
  // APPLY
  // ----------------------------------------------------------

  const handleApply = async () => {
    if (!job) return;

    setIsApplying(true);

    try {
      if (user) {
        await trackApplication({
          userId:
            user.id,

          jobId:
            job.id,

          jobTitle:
            job.title,

          companyId:
            job.company?.id,

          companyName:
            job.company?.name,

          countryCode:
            userCountry,

          category:
            job.categories[0] ||
            job.category_array[0] ||
            null,

          isWorldwide:
            job.is_worldwide ||
            false,

          applicationType:
            job.referral_url
              ? 'referral'
              : 'direct',

          pageUrl:
            `/jobs/${job.slug}`,
        });

        await supabase
          .from('user_activity')
          .insert({
            user_id:
              user.id,

            action_type:
              'applied_job',

            entity_type:
              'job',

            entity_id:
              job.id,

            metadata: {
              has_referral:
                !!job.referral_url,

              source:
                'job_detail',

              timestamp:
                new Date().toISOString(),

              country:
                userCountry,
            },
          });

        if (job.referral_url) {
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
            'Applying via referral link - supports this platform'
          );
        }
      }

      const target =
        job.referral_url ||
        job.application_url ||
        job.company?.website_url;

      if (!target) {
        addInfo(
          'Application details are not available. Please check the company website.'
        );

        return;
      }

      window.open(
        target,
        '_blank',
        'noopener,noreferrer'
      );
    } catch (error) {
      console.error(
        'Application error:',
        error
      );

      addError(
        'Unable to process application'
      );
    } finally {
      setIsApplying(false);
    }
  };

  // ==========================================================
  // LOADING UI
  // ==========================================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-7xl px-4 py-8">
          <Skeleton className="h-5 w-72 rounded-lg mb-8" />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <Skeleton className="h-[360px] w-full rounded-3xl" />
              <Skeleton className="h-[420px] w-full rounded-3xl" />
              <Skeleton className="h-[260px] w-full rounded-3xl" />
            </div>

            <div className="space-y-6">
              <Skeleton className="h-[500px] w-full rounded-3xl" />
              <Skeleton className="h-[250px] w-full rounded-3xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // NOT FOUND
  // ==========================================================

  if (!job) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10">
            <Briefcase className="h-9 w-9 text-primary" />
          </div>

          <h1 className="text-2xl font-black">
            Job not found
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            This position may have been removed,
            expired, or is no longer available.
          </p>

          <Link href="/jobs">
            <Button className="mt-6 rounded-xl px-6">
              Browse AI Jobs
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ==========================================================
  // DERIVED DATA
  // ==========================================================

  const expired = isExpired(
    job.expires_at
  );

  const expiringSoon =
    isExpiringSoon(
      job.expires_at
    );

  const daysUntilDeadline =
    getDaysUntil(
      job.application_deadline
    );

  const allCategories = Array.from(
    new Set([
      ...job.categories,
      ...job.category_array,
    ])
  );

  const hasCountryRestriction =
    !job.is_worldwide &&
    job.countries.length > 0;

  const canApply =
    !expired &&
    (
      job.is_worldwide ||
      !hasCountryRestriction ||
      isEligible
    );

  // ==========================================================
  // UI  // ==========================================================

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ----------------------------------------------------
          BACKGROUND
      ---------------------------------------------------- */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/[0.045] blur-[130px]" />
        <div className="absolute right-0 top-[35%] h-[400px] w-[400px] rounded-full bg-blue-500/[0.035] blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-purple-500/[0.035] blur-[120px]" />
      </div>

      {/* ----------------------------------------------------
          STICKY NAV
      ---------------------------------------------------- */}

      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/85 backdrop-blur-2xl">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="flex h-14 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <Link
                href="/jobs"
                className="flex shrink-0 items-center gap-1.5 font-semibold text-muted-foreground transition-colors hover:text-primary"
              >
                <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                Jobs
              </Link>

              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40" />

              <span className="truncate font-medium text-foreground">
                {job.title}
              </span>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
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
                onClick={handleShare}
                className="h-9 w-9 rounded-xl border-border/60 bg-background/60"
              >
                <Share2 className="h-4 w-4" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 rounded-xl border-border/60 bg-background/60"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  className="w-52 rounded-2xl"
                >
                  <DropdownMenuItem
                    onClick={() =>
                      setShowAlertDialog(true)
                    }
                  >
                    <Bell className="mr-2 h-4 w-4 text-primary" />
                    Create Job Alert
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() =>
                      setShowReportDialog(true)
                    }
                    className="text-destructive focus:text-destructive"
                  >
                    <AlertCircle className="mr-2 h-4 w-4" />
                    Report Job
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* ----------------------------------------------------
          PAGE
      ---------------------------------------------------- */}

      <main className="container mx-auto max-w-7xl px-4 py-6 pb-28 lg:py-8 lg:pb-12">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">

          {/* =================================================
              LEFT
          ================================================= */}

          <div className="min-w-0 space-y-6">

            {/* ------------------------------------------------
                HERO
            ------------------------------------------------ */}

            <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 shadow-xl shadow-black/[0.025] backdrop-blur-xl">
              <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-primary/[0.045] blur-3xl" />

              <div className="relative p-5 sm:p-7 lg:p-8">
                {/* Badges */}

                <div className="mb-5 flex flex-wrap items-center gap-2">
                  {job.is_featured && (
                    <Badge className="rounded-lg border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-amber-600 dark:text-amber-400">
                      <Star className="mr-1.5 h-3.5 w-3.5 fill-current" />
                      Featured
                    </Badge>
                  )}

                  {job.is_urgent && (
                    <Badge className="rounded-lg border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-rose-600 dark:text-rose-400">
                      <Flame className="mr-1.5 h-3.5 w-3.5 fill-current" />
                      Urgent
                    </Badge>
                  )}

                  {job.is_worldwide && (
                    <Badge className="rounded-lg border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-blue-600 dark:text-blue-400">
                      <Globe className="mr-1.5 h-3.5 w-3.5" />
                      Worldwide
                    </Badge>
                  )}

                  {expiringSoon && !expired && (
                    <Badge className="rounded-lg border-orange-500/20 bg-orange-500/10 px-2.5 py-1 text-orange-600 dark:text-orange-400">
                      <Clock className="mr-1.5 h-3.5 w-3.5" />
                      Closing Soon
                    </Badge>
                  )}

                  {expired && (
                    <Badge className="rounded-lg border-destructive/20 bg-destructive/10 px-2.5 py-1 text-destructive">
                      <AlertCircle className="mr-1.5 h-3.5 w-3.5" />
                      Expired
                    </Badge>
                  )}
                </div>

                {/* Title */}

                <h1 className="max-w-4xl text-3xl font-black tracking-tight sm:text-4xl lg:text-[44px] lg:leading-[1.08]">
                  {job.title}
                </h1>

                {/* Company */}

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {job.company && (
                    <Link
                      href={`/companies/${job.company.slug}`}
                      className="group flex items-center gap-2.5"
                    >
                      <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted/40">
                        {job.company.logo_url ? (
                          <Image
                            src={job.company.logo_url}
                            alt={job.company.name}
                            width={36}
                            height={36}
                            className="h-full w-full object-cover"
                            unoptimized
                          />
                        ) : (
                          <span className="font-bold text-primary">
                            {job.company.name.charAt(0)}
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold group-hover:text-primary">
                            {job.company.name}
                          </span>

                          {job.company.is_verified && (
                            <BadgeCheck className="h-4 w-4 text-emerald-500" />
                          )}
                        </div>

                        <span className="text-xs text-muted-foreground">
                          Verified company
                        </span>
                      </div>
                    </Link>
                  )}

                  <span className="hidden text-border sm:block">
                    /
                  </span>

                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />

                    {job.is_remote
                      ? 'Remote'
                      : job.location ||
                        'Location flexible'}
                  </span>

                  <span className="hidden text-border sm:block">
                    /
                  </span>

                  <span className="text-sm text-muted-foreground">
                    Posted {getTimeAgo(job.posted_at)}
                  </span>
                </div>

                {/* Eligibility */}

                {hasCountryRestriction && (
                  <div
                    className={cn(
                      'mt-6 rounded-2xl border p-4',
                      isEligible
                        ? 'border-emerald-500/20 bg-emerald-500/[0.055]'
                        : 'border-amber-500/20 bg-amber-500/[0.055]'
                    )}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                            isEligible
                              ? 'bg-emerald-500/10 text-emerald-600'
                              : 'bg-amber-500/10 text-amber-600'
                          )}
                        >
                          {isEligible ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <AlertCircle className="h-4 w-4" />
                          )}
                        </div>

                        <div>
                          <p className="text-sm font-bold">
                            {isEligible
                              ? `Eligible in ${formatCountryDisplay(userCountry)}`
                              : `Country eligibility may be restricted`}
                          </p>

                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {isEligible
                              ? 'You can apply from your selected country.'
                              : `This opportunity may not be available in ${formatCountryDisplay(userCountry)}.`}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {eligibilityBadges
                          .slice(0, 5)
                          .map((badge) => (
                            <span
                              key={badge.code}
                              className={cn(
                                'rounded-lg border px-2 py-1 text-[10px] font-bold',
                                badge.code ===
                                  userCountry &&
                                  isEligible
                                  ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600'
                                  : 'border-border/50 bg-background/50 text-muted-foreground'
                              )}
                            >
                              {badge.flag} {badge.code}
                            </span>
                          ))}

                        {eligibilityBadges.length >
                          5 && (
                          <span className="rounded-lg border border-border/50 bg-background/50 px-2 py-1 text-[10px] font-bold text-muted-foreground">
                            +
                            {eligibilityBadges.length -
                              5}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Primary Stats */}

                <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {/* Compensation — bordered card, no truncation */}
                  <div className="min-w-0 rounded-2xl border border-primary/20 bg-primary/[0.045] p-4">
                    <CircleDollarSign className="mb-3 h-4 w-4 text-primary" />
                    <p className="break-words text-sm font-black leading-tight">
                      {formatSalaryDisplay(job)}
                    </p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Compensation
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border/50 bg-background/50 p-4">
                    <Briefcase className="mb-3 h-4 w-4 text-primary" />
                    <p className="break-words text-sm font-black leading-tight">
                      {getEmploymentLabel(
                        job.employment_type
                      )}
                    </p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Employment
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border/50 bg-background/50 p-4">
                    <Target className="mb-3 h-4 w-4 text-primary" />
                    <p className="break-words text-sm font-black leading-tight">
                      {getExperienceLabel(
                        job.experience_level
                      )}
                    </p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Experience
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border/50 bg-background/50 p-4">
                    <Clock className="mb-3 h-4 w-4 text-primary" />
                    <p className="break-words text-sm font-black leading-tight">
                      {getTimeAgo(
                        job.posted_at
                      )}
                    </p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Posted
                    </p>
                  </div>
                </div>

                {/* Skill Match */}

                {skillMatchScore !== null &&
                  user && (
                    <div className="mt-4 rounded-2xl border border-primary/15 bg-primary/[0.035] p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Target className="h-4 w-4 text-primary" />
                          <span className="text-sm font-bold">
                            Your Skill Match
                          </span>
                        </div>

                        <span className="text-sm font-black text-primary">
                          {skillMatchScore}%
                        </span>
                      </div>

                      <Progress
                        value={skillMatchScore}
                        className="mt-3 h-1.5"
                      />

                      <p className="mt-2 text-xs text-muted-foreground">
                        {skillMatchScore >= 80
                          ? 'Excellent match. Your profile aligns strongly with this opportunity.'
                          : skillMatchScore >= 50
                            ? 'Good match. Highlight your relevant experience when applying.'
                            : 'Review the required skills and emphasize any related experience.'}
                      </p>
                    </div>
                  )}
              </div>
            </section>

            {/* ------------------------------------------------
                CONTENT TABS
            ------------------------------------------------ */}

            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <div className="sticky top-14 z-20 -mx-1 overflow-x-auto bg-background/80 py-2 backdrop-blur-xl">
                <TabsList className="grid min-w-[520px] grid-cols-4 rounded-2xl border border-border/50 bg-card/70 p-1.5">
                  <TabsTrigger
                    value="overview"
                    className="rounded-xl text-xs font-bold"
                  >
                    Overview
                  </TabsTrigger>

                  <TabsTrigger
                    value="requirements"
                    className="rounded-xl text-xs font-bold"
                  >
                    Requirements
                  </TabsTrigger>

                  <TabsTrigger
                    value="skills"
                    className="rounded-xl text-xs font-bold"
                  >
                    Skills
                  </TabsTrigger>

                  <TabsTrigger
                    value="company"
                    className="rounded-xl text-xs font-bold"
                  >
                    Company
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* =================================================
                  OVERVIEW
              ================================================= */}

              <TabsContent
                value="overview"
                className="mt-5 space-y-5"
              >
                {job.description && (
                  <ContentCard
                    icon={
                      <FileText className="h-4 w-4" />
                    }
                    title="About this opportunity"
                  >
                    <div className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                      {job.description}
                    </div>
                  </ContentCard>
                )}

                {job.responsibilities && (
                  <ContentCard
                    icon={
                      <Target className="h-4 w-4" />
                    }
                    title="Key responsibilities"
                  >
                    <BulletList
                      items={formatList(
                        job.responsibilities
                      )}
                    />
                  </ContentCard>
                )}

                {job.benefits && (
                  <ContentCard
                    icon={
                      <Sparkles className="h-4 w-4" />
                    }
                    title="Benefits & perks"
                  >
                    <BulletList
                      items={formatList(
                        job.benefits
                      )}
                      variant="sparkle"
                    />
                  </ContentCard>
                )}
              </TabsContent>

              {/* =================================================
                  REQUIREMENTS
              ================================================= */}

              <TabsContent
                value="requirements"
                className="mt-5 space-y-5"
              >
                {job.requirements && (
                  <ContentCard
                    icon={
                      <CheckCircle2 className="h-4 w-4" />
                    }
                    title="What we're looking for"
                  >
                    <BulletList
                      items={formatList(
                        job.requirements
                      )}
                    />
                  </ContentCard>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  {job.estimated_application_time && (
                    <InfoCard
                      icon={
                        <Clock className="h-4 w-4" />
                      }
                      label="Application time"
                      value={`${job.estimated_application_time} minutes`}
                    />
                  )}

                  {job.application_deadline && (
                    <InfoCard
                      icon={
                        <Calendar className="h-4 w-4" />
                      }
                      label="Application deadline"
                      value={new Date(
                        job.application_deadline
                      ).toLocaleDateString(
                        'en-US',
                        {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        }
                      )}
                      secondary={
                        daysUntilDeadline !==
                          null &&
                        daysUntilDeadline > 0
                          ? `${daysUntilDeadline} days left`
                          : undefined
                      }
                    />
                  )}

                  {job.duration && (
                    <InfoCard
                      icon={
                        <Hourglass className="h-4 w-4" />
                      }
                      label="Expected duration"
                      value={job.duration.replace(
                        /-/g,
                        ' '
                      )}
                    />
                  )}

                  {job.reference_id && (
                    <InfoCard
                      icon={
                        <Hash className="h-4 w-4" />
                      }
                      label="Reference ID"
                      value={job.reference_id}
                    />
                  )}

                  {job.payment_type && (
                    <InfoCard
                      icon={
                        <CircleDollarSign className="h-4 w-4" />
                      }
                      label="Payment type"
                      value={job.payment_type}
                    />
                  )}

                  {job.project_type && (
                    <InfoCard
                      icon={
                        <Briefcase className="h-4 w-4" />
                      }
                      label="Project type"
                      value={job.project_type}
                    />
                  )}
                </div>
              </TabsContent>

              {/* =================================================
                  SKILLS
              ================================================= */}

              <TabsContent
                value="skills"
                className="mt-5 space-y-5"
              >
                {job.required_skills.length >
                  0 && (
                  <ContentCard
                    icon={
                      <Hash className="h-4 w-4" />
                    }
                    title="Required skills"
                  >
                    <div className="flex flex-wrap gap-2">
                      {job.required_skills.map(
                        (skill) => (
                          <Badge
                            key={skill}
                            variant="secondary"
                            className="rounded-xl border border-primary/15 bg-primary/[0.07] px-3 py-1.5 text-xs font-bold text-primary"
                          >
                            {skill}
                          </Badge>
                        )
                      )}
                    </div>

                    <p className="mt-4 text-xs text-muted-foreground">
                      {job.required_skills.length}{' '}
                      skills listed for this
                      position.
                    </p>
                  </ContentCard>
                )}

                {allCategories.length >
                  0 && (
                  <ContentCard
                    icon={
                      <Tag className="h-4 w-4" />
                    }
                    title="Job categories"
                  >
                    <div className="flex flex-wrap gap-2">
                      {allCategories.map(
                        (category) => (
                          <Badge
                            key={category}
                            variant="outline"
                            className="rounded-xl border-border/60 px-3 py-1.5 text-xs font-semibold"
                          >
                            {category}
                          </Badge>
                        )
                      )}
                    </div>
                  </ContentCard>
                )}
              </TabsContent>

              {/* =================================================
                  COMPANY
              ================================================= */}

              <TabsContent
                value="company"
                className="mt-5"
              >
                {job.company ? (
                  <ContentCard
                    icon={
                      <Building2 className="h-4 w-4" />
                    }
                    title="About the company"
                  >
                    <div className="flex flex-col gap-5 sm:flex-row">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-muted/30">
                        {job.company.logo_url ? (
                          <Image
                            src={
                              job.company
                                .logo_url
                            }
                            alt={
                              job.company.name
                            }
                            width={80}
                            height={80}
                            className="h-full w-full object-cover"
                            unoptimized
                          />
                        ) : (
                          <span className="text-3xl font-black text-primary/60">
                            {job.company.name.charAt(
                              0
                            )}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-black">
                            {job.company.name}
                          </h2>

                          {job.company
                            .is_verified && (
                            <Badge className="rounded-lg border-emerald-500/20 bg-emerald-500/10 text-emerald-600">
                              <BadgeCheck className="mr-1 h-3.5 w-3.5" />
                              Verified
                            </Badge>
                          )}
                        </div>

                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {job.company
                            .description ||
                            'No company description available.'}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {job.company
                            .headquarters && (
                            <InfoPill
                              icon={
                                <MapPin className="h-3.5 w-3.5" />
                              }
                              text={
                                job.company
                                  .headquarters
                              }
                            />
                          )}

                          {job.company
                            .company_size && (
                            <InfoPill
                              icon={
                                <Users className="h-3.5 w-3.5" />
                              }
                              text={`${job.company.company_size} employees`}
                            />
                          )}

                          {job.company
                            .founded_year && (
                            <InfoPill
                              icon={
                                <Calendar className="h-3.5 w-3.5" />
                              }
                              text={`Founded ${job.company.founded_year}`}
                            />
                          )}

                          {job.company
                            .website_url && (
                            <Link
                              href={
                                job.company
                                  .website_url
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <InfoPill
                                icon={
                                  <ExternalLink className="h-3.5 w-3.5" />
                                }
                                text="Website"
                                active
                              />
                            </Link>
                          )}
                        </div>

                        {job.company
                          .countries_accepted
                          ?.length > 0 && (
                          <div className="mt-5 border-t border-border/40 pt-4">
                            <p className="mb-2 text-xs font-bold text-muted-foreground">
                              Hiring from
                            </p>

                            <div className="flex flex-wrap gap-1.5">
                              {job.company.countries_accepted.map(
                                (country) => (
                                  <Badge
                                    key={country}
                                    variant="outline"
                                    className="rounded-lg text-[10px]"
                                  >
                                    {country}
                                  </Badge>
                                )
                              )}
                            </div>
                          </div>
                        )}

                        {job.company
                          .referral_program && (
                          <div className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.045] p-4">
                            <div className="flex items-start gap-3">
                              <Gift className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />

                              <div>
                                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                  Referral Program
                                </p>

                                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                  {
                                    job
                                      .company
                                      .referral_program
                                  }
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </ContentCard>
                ) : (
                  <ContentCard
                    icon={
                      <Building2 className="h-4 w-4" />
                    }
                    title="Company"
                  >
                    <p className="text-sm text-muted-foreground">
                      Company information is not
                      available for this listing.
                    </p>
                  </ContentCard>
                )}
              </TabsContent>
            </Tabs>

            {/* =================================================
                RELATED JOBS
            ================================================= */}

            {relatedJobs.length > 0 && (
              <section className="pt-2">
                <div className="mb-4 flex items-end justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-primary">
                      Keep exploring
                    </p>

                    <h2 className="mt-1 text-xl font-black tracking-tight">
                      Similar AI roles
                    </h2>
                  </div>

                  <Link
                    href="/jobs"
                    className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                  >
                    View all
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {relatedJobs
                    .slice(0, 4)
                    .map((related) => (
                      <Link
                        key={related.id}
                        href={`/jobs/${related.slug}`}
                        className="group rounded-2xl border border-border/50 bg-card/50 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-card/80 hover:shadow-lg"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-black transition-colors group-hover:text-primary">
                              {related.title}
                            </h3>

                            <p className="mt-1 truncate text-xs text-muted-foreground">
                              {related.company}
                            </p>
                          </div>

                          {related.is_featured && (
                            <Star className="h-4 w-4 shrink-0 fill-amber-500 text-amber-500" />
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            {related.salary}
                          </span>

                          <span>•</span>

                          <span>
                            {related.is_remote
                              ? 'Remote'
                              : 'On-site'}
                          </span>

                          <span>•</span>

                          <span>
                            {getEmploymentLabel(
                              related.employment_type
                            )}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {related.is_worldwide && (
                            <Badge className="rounded-md border-blue-500/20 bg-blue-500/10 px-1.5 py-0.5 text-[9px] text-blue-600">
                              🌍 Worldwide
                            </Badge>
                          )}

                          {!related.is_worldwide &&
                            related.countries
                              .length >
                              0 && (
                              <Badge
                                variant="outline"
                                className="rounded-md px-1.5 py-0.5 text-[9px]"
                              >
                                {related.countries
                                  .slice(
                                    0,
                                    2
                                  )
                                  .join(
                                    ', '
                                  )}
                              </Badge>
                            )}

                          {related.categories
                            .slice(0, 2)
                            .map(
                              (
                                category
                              ) => (
                                <Badge
                                  key={
                                    category
                                  }
                                  variant="outline"
                                  className="rounded-md px-1.5 py-0.5 text-[9px]"
                                >
                                  {
                                    category
                                  }
                                </Badge>
                              )
                            )}
                        </div>
                      </Link>
                    ))}
                </div>
              </section>
            )}
          </div>

          {/* =================================================
              RIGHT SIDEBAR
          ================================================= */}

          <aside className="hidden space-y-5 lg:block">
            <div className="sticky top-[78px] space-y-5">

              {/* APPLY CARD */}

              <Card className="overflow-hidden rounded-[28px] border-border/60 bg-card/80 shadow-xl backdrop-blur-xl">
                <div className="border-b border-border/50 p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Compensation
                  </p>

                  <p className="mt-1 break-words text-2xl font-black tracking-tight">
                    {formatSalaryDisplay(job)}
                  </p>

                  <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />

                    {job.is_remote
                      ? 'Remote position'
                      : job.location ||
                        'Location flexible'}
                  </div>
                </div>

                <div className="space-y-5 p-6">
                  {/* Eligibility */}

                  {job.is_worldwide ? (
                    <EligibilityBox
                      type="worldwide"
                      text="Open to applicants worldwide"
                    />
                  ) : hasCountryRestriction ? (
                    <EligibilityBox
                      type={
                        isEligible
                          ? 'eligible'
                          : 'warning'
                      }
                      text={
                        isEligible
                          ? `You're eligible to apply from ${formatCountryDisplay(userCountry)}`
                          : `This job may not be available in ${formatCountryDisplay(userCountry)}`
                      }
                    />
                  ) : (
                    <EligibilityBox
                      type="eligible"
                      text="No country restriction specified"
                    />
                  )}

                  {/* Apply */}

                  <Button
                    onClick={handleApply}
                    disabled={
                      isApplying ||
                      !canApply
                    }
                    className={cn(
                      'h-13 w-full rounded-2xl text-sm font-black shadow-lg transition-all',
                      canApply
                        ? 'shadow-primary/20 hover:-translate-y-0.5 hover:shadow-primary/30'
                        : 'cursor-not-allowed opacity-60'
                    )}
                  >
                    {isApplying ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Opening application...
                      </>
                    ) : expired ? (
                      <>
                        <AlertCircle className="mr-2 h-4 w-4" />
                        Job Expired
                      </>
                    ) : !canApply ? (
                      <>
                        <AlertCircle className="mr-2 h-4 w-4" />
                        Not Eligible
                      </>
                    ) : (
                      <>
                        <Rocket className="mr-2 h-4 w-4" />
                        Apply Now
                      </>
                    )}
                  </Button>

                  {/* Save/share */}

                  {!expired && (
                    <div className="grid grid-cols-[1fr_48px] gap-2">
                      <JobSaveButton
                        jobId={job.id}
                        jobTitle={job.title}
                        companyName={
                          job.company?.name
                        }
                        variant="outline"
                        size="default"
                        initialSaved={isSaved}
                        className="h-11 rounded-xl font-bold"
                        showLabel
                      />

                      <Button
                        variant="outline"
                        size="icon"
                        onClick={
                          handleShare
                        }
                        className="h-11 w-12 rounded-xl"
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {job.referral_url && (
                    <div className="flex items-start gap-2 rounded-xl bg-emerald-500/[0.045] p-3">
                      <Gift className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />

                      <p className="text-[10px] leading-4 text-muted-foreground">
                        Applying through our referral
                        link helps support AI Seeker.
                      </p>
                    </div>
                  )}

                  <Separator />

                  {/* Stats */}

                  <div className="grid grid-cols-2 gap-2">
                    <StatBox
                      icon={
                        <Users className="h-3.5 w-3.5" />
                      }
                      label="Applications"
                      value={
                        job.application_count ||
                        0
                      }
                    />

                    <StatBox
                      icon={
                        <Eye className="h-3.5 w-3.5" />
                      }
                      label="Views"
                      value={
                        job.views || 0
                      }
                    />
                  </div>

                  {job.expires_at && (
                    <div className="flex items-center justify-between rounded-xl bg-muted/30 px-3 py-2.5">
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        Listing expires
                      </span>

                      <span
                        className={cn(
                          'text-xs font-bold',
                          expiringSoon
                            ? 'text-orange-500'
                            : ''
                        )}
                      >
                        {new Date(
                          job.expires_at
                        ).toLocaleDateString(
                          'en-US',
                          {
                            month:
                              'short',
                            day: 'numeric',
                            year:
                              'numeric',
                          }
                        )}
                      </span>
                    </div>
                  )}

                  {job.application_deadline && (
                    <div className="flex items-center justify-between rounded-xl bg-muted/30 px-3 py-2.5">
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        Application deadline
                      </span>

                      <span className="text-right text-xs font-bold">
                        {daysUntilDeadline !==
                          null &&
                        daysUntilDeadline >
                          0
                          ? `${daysUntilDeadline} days`
                          : 'See deadline'}
                      </span>
                    </div>
                  )}
                </div>
              </Card>

              {/* QUICK FACTS */}

              <Card className="rounded-2xl border-border/60 bg-card/60 p-5 backdrop-blur-xl">
                <div className="mb-4 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Briefcase className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-sm font-black">
                      Quick facts
                    </p>

                    <p className="text-[10px] text-muted-foreground">
                      Job at a glance
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-border/40">
                  <QuickFact
                    label="Employment"
                    value={getEmploymentLabel(
                      job.employment_type
                    )}
                  />

                  <QuickFact
                    label="Experience"
                    value={getExperienceLabel(
                      job.experience_level
                    )}
                  />

                  <QuickFact
                    label="Work type"
                    value={
                      job.is_remote
                        ? 'Remote'
                        : 'On-site'
                    }
                  />

                  {job.payment_type && (
                    <QuickFact
                      label="Payment"
                      value={
                        job.payment_type
                      }
                    />
                  )}

                  {job.duration && (
                    <QuickFact
                      label="Duration"
                      value={job.duration.replace(
                        /-/g,
                        ' '
                      )}
                    />
                  )}

                  {job.countries.length >
                    0 &&
                    !job.is_worldwide && (
                      <QuickFact
                        label="Countries"
                        value={job.countries.join(
                          ', '
                        )}
                      />
                    )}

                  {job.is_worldwide && (
                    <QuickFact
                      label="Availability"
                      value="Worldwide"
                    />
                  )}
                </div>
              </Card>

              {/* COMPANY MINI CARD */}

              {job.company && (
                <Card className="rounded-2xl border-border/60 bg-card/60 p-5 backdrop-blur-xl">
                  <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Hiring company
                  </p>

                  <Link
                    href={`/companies/${job.company.slug}`}
                    className="group flex items-center gap-3"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-muted/40">
                      {job.company.logo_url ? (
                        <Image
                          src={
                            job.company
                              .logo_url
                          }
                          alt={
                            job.company.name
                          }
                          width={44}
                          height={44}
                          className="h-full w-full object-cover"
                          unoptimized
                        />
                      ) : (
                        <span className="font-black text-primary">
                          {job.company.name.charAt(
                            0
                          )}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <p className="truncate text-sm font-bold group-hover:text-primary">
                          {job.company.name}
                        </p>

                        {job.company
                          .is_verified && (
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        )}
                      </div>

                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        View company profile
                      </p>
                    </div>

                    <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </Link>
                </Card>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* ======================================================
          MOBILE APPLY BAR
      ====================================================== */}

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border/60 bg-background/90 p-3 backdrop-blur-2xl lg:hidden">
        <div className="container mx-auto flex max-w-7xl items-center gap-2">
         <JobSaveButton
  jobId={job.id}
  jobTitle={job.title}
  companyName={job.company?.name}
  variant="outline"
  size="sm"
  initialSaved={isSaved}
  className="h-11 w-11 shrink-0 rounded-xl"
  showLabel={false}
/>

          <Button
            variant="outline"
            size="icon"
            onClick={handleShare}
            className="h-11 w-11 shrink-0 rounded-xl"
          >
            <Share2 className="h-4 w-4" />
          </Button>

          <Button
            onClick={handleApply}
            disabled={
              isApplying ||
              !canApply
            }
            className="h-11 flex-1 rounded-xl font-black shadow-lg"
          >
            {isApplying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : expired ? (
              <>
                <AlertCircle className="mr-2 h-4 w-4" />
                Expired
              </>
            ) : !canApply ? (
              <>
                <AlertCircle className="mr-2 h-4 w-4" />
                Not Eligible
              </>
            ) : (
              <>
                <Rocket className="mr-2 h-4 w-4" />
                Apply Now
              </>
            )}
          </Button>
        </div>
      </div>

      {/* ======================================================
          SHARE DIALOG
      ====================================================== */}

      <Dialog
        open={showShareDialog}
        onOpenChange={
          setShowShareDialog
        }
      >
        <DialogContent className="rounded-3xl border-border/60 bg-card/95 backdrop-blur-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5 text-primary" />
              Share this opportunity
            </DialogTitle>

            <DialogDescription>
              Share this AI job with your professional
              network.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-2xl border border-border/50 bg-muted/30 p-3">
            <p className="truncate text-xs font-medium text-muted-foreground">
              {typeof window !==
              'undefined'
                ? window.location.href
                : ''}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              onClick={handleCopyLink}
              className="rounded-xl"
            >
              {isCopied ? (
                <Check className="mr-2 h-4 w-4" />
              ) : (
                <Copy className="mr-2 h-4 w-4" />
              )}
              {isCopied
                ? 'Copied'
                : 'Copy link'}
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                if (
                  navigator.share
                ) {
                  navigator.share({
                    title:
                      job.title,
                    text: `Check out this AI role: ${job.title} at ${job.company?.name || 'AI Seeker'}`,
                    url: window.location
                      .href,
                  });
                }

                setShowShareDialog(
                  false
                );
              }}
              className="rounded-xl"
            >
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                window.open(
                  `https://twitter.com/intent/tweet?text=${encodeURIComponent(
                    `Check out this AI role: ${job.title} at ${job.company?.name || 'AI Seeker'}`
                  )}&url=${encodeURIComponent(
                    window.location.href
                  )}`,
                  '_blank',
                  'noopener,noreferrer'
                );

                setShowShareDialog(
                  false
                );
              }}
              className="rounded-xl"
            >
              <FaTwitter className="mr-2 h-4 w-4 text-sky-500" />
              Twitter/X
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                window.open(
                  `https://linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                    window.location.href
                  )}`,
                  '_blank',
                  'noopener,noreferrer'
                );

                setShowShareDialog(
                  false
                );
              }}
              className="rounded-xl"
            >
              <FaLinkedin className="mr-2 h-4 w-4 text-blue-600" />
              LinkedIn
            </Button>
          </div>

          <DialogFooter />
        </DialogContent>
      </Dialog>

      {/* ======================================================
          JOB ALERT DIALOG
      ====================================================== */}

      <Dialog
        open={showAlertDialog}
        onOpenChange={
          setShowAlertDialog
        }
      >
        <DialogContent className="rounded-3xl border-border/60 bg-card/95 backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Create job alert
            </DialogTitle>

            <DialogDescription>
              Receive notifications when similar
              opportunities are posted.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-2xl border border-border/50 bg-muted/30 p-4">
            <p className="text-sm font-black">
              {job.title}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {job.company?.name ||
                'AI Seeker'}
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-border/40 bg-background/50 p-4 text-xs">
            <p className="font-bold">
              Alert criteria
            </p>

            <p className="text-muted-foreground">
              Title:{' '}
              <span className="font-semibold text-foreground">
                {job.title}
              </span>
            </p>

            {allCategories.length >
              0 && (
              <p className="text-muted-foreground">
                Categories:{' '}
                <span className="font-semibold text-foreground">
                  {allCategories.join(
                    ', '
                  )}
                </span>
              </p>
            )}

            {job.countries.length >
              0 && (
              <p className="text-muted-foreground">
                Countries:{' '}
                <span className="font-semibold text-foreground">
                  {job.countries.join(
                    ', '
                  )}
                </span>
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setShowAlertDialog(
                  false
                )
              }
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              onClick={
                handleCreateAlert
              }
              disabled={
                isAlertCreated
              }
              className="rounded-xl font-bold"
            >
              {isAlertCreated ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Alert Created
                </>
              ) : (
                <>
                  <Bell className="mr-2 h-4 w-4" />
                  Create Alert
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ======================================================
          REPORT DIALOG
      ====================================================== */}

      <Dialog
        open={showReportDialog}
        onOpenChange={
          setShowReportDialog
        }
      >
        <DialogContent className="rounded-3xl border-border/60 bg-card/95 backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Report this job
            </DialogTitle>

            <DialogDescription>
              Help AI Seeker keep the job marketplace safe
              and trustworthy.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <label
              htmlFor="report-reason"
              className="text-xs font-bold"
            >
              Reason
            </label>

            <select
              id="report-reason"
              value={reportReason}
              onChange={(event) =>
                setReportReason(
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-border/60 bg-background px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="">
                Select a reason...
              </option>
              <option value="spam">
                Spam or misleading
              </option>
              <option value="scam">
                Potential scam
              </option>
              <option value="inappropriate">
                Inappropriate content
              </option>
              <option value="expired">
                Job is expired
              </option>
              <option value="duplicate">
                Duplicate listing
              </option>
              <option value="other">
                Other
              </option>
            </select>
          </div>

          {reportReason ===
            'other' && (
            <div className="space-y-2">
              <label
                htmlFor="report-details"
                className="text-xs font-bold"
              >
                Additional details
              </label>

              <textarea
                id="report-details"
                placeholder="Tell us what we should know..."
                className="min-h-[100px] w-full resize-none rounded-xl border border-border/60 bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setShowReportDialog(
                  false
                )
              }
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={
                handleReportJob
              }
              disabled={
                !reportReason ||
                isReporting
              }
              className="rounded-xl font-bold"
            >
              {isReporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Reporting...
                </>
              ) : (
                <>
                  <AlertCircle className="mr-2 h-4 w-4" />
                  Report Job
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================================
// REUSABLE UI COMPONENTS
// ============================================================

function ContentCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="rounded-3xl border-border/60 bg-card/60 p-5 shadow-sm backdrop-blur-xl sm:p-7">
      <div className="mb-5 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>

        <h2 className="text-base font-black tracking-tight">
          {title}
        </h2>
      </div>

      {children}
    </Card>
  );
}

function BulletList({
  items,
  variant = 'check',
}: {
  items: string[];
  variant?: 'check' | 'sparkle';
}) {
  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="flex items-start gap-3 text-sm leading-6 text-muted-foreground"
        >
          <span
            className={cn(
              'mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
              variant === 'sparkle'
                ? 'bg-amber-500/10 text-amber-500'
                : 'bg-emerald-500/10 text-emerald-500'
            )}
          >
            {variant ===
            'sparkle' ? (
              <Sparkles className="h-3 w-3" />
            ) : (
              <Check className="h-3 w-3" />
            )}
          </span>

          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function InfoCard({
  icon,
  label,
  value,
  secondary,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  secondary?: string;
}) {
  return (
    <Card className="rounded-2xl border-border/50 bg-card/50 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>

          <p className="mt-1 break-words text-sm font-bold capitalize">
            {value}
          </p>

          {secondary && (
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
              {secondary}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

function InfoPill({
  icon,
  text,
  active = false,
}: {
  icon: React.ReactNode;
  text: string;
  active?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold',
        active
          ? 'border-primary/20 bg-primary/10 text-primary'
          : 'border-border/50 bg-muted/30 text-muted-foreground'
      )}
    >
      {icon}
      {text}
    </span>
  );
}

function EligibilityBox({
  type,
  text,
}: {
  type:
    | 'eligible'
    | 'warning'
    | 'worldwide';
  text: string;
}) {
  const config = {
    eligible: {
      wrapper:
        'border-emerald-500/20 bg-emerald-500/[0.055]',
      icon:
        'bg-emerald-500/10 text-emerald-600',
      Icon: CheckCircle2,
    },

    warning: {
      wrapper:
        'border-amber-500/20 bg-amber-500/[0.055]',
      icon:
        'bg-amber-500/10 text-amber-600',
      Icon: AlertCircle,
    },

    worldwide: {
      wrapper:
        'border-blue-500/20 bg-blue-500/[0.055]',
      icon:
        'bg-blue-500/10 text-blue-600',
      Icon: Globe,
    },
  }[type];

  const Icon =
    config.Icon;

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-2xl border p-3',
        config.wrapper
      )}
    >
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
          config.icon
        )}
      >
        <Icon className="h-4 w-4" />
      </div>

      <p className="text-xs font-bold">
        {text}
      </p>
    </div>
  );
}

function StatBox({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-border/40 bg-muted/20 p-3">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[10px] font-semibold">
          {label}
        </span>
      </div>

      <p className="mt-1 text-sm font-black">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function QuickFact({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <span className="text-xs text-muted-foreground">
        {label}
      </span>

      <span className="max-w-[180px] text-right text-xs font-bold capitalize">
        {value}
      </span>
    </div>
  );
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

export default function JobDetailPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'Job Detail page error:',
          error
        );

        if (
          typeof window !==
            'undefined' &&
          process.env
            .NODE_ENV ===
            'production'
        ) {
          // Send to error tracking service here.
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
