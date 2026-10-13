'use client';

import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  X,
  Loader2,
  Briefcase,
  MapPin,
  DollarSign,
  Globe,
  Sparkles,
  Shield,
  Star,
  Zap,
  FileText,
  ListChecks,
  CreditCard,
  Hash,
  HelpCircle,
  AlertCircle,
  Check,
  Eye,
  Edit,
  Settings,
  Tag,
  CalendarDays,
  Rocket,
  BriefcaseBusiness,
  Link2,
  Share2,
  Users,
  Copy,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  TooltipProvider,
} from '@/components/ui/tooltip';

import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { COUNTRIES as SUPPORTED_COUNTRIES } from '@/lib/constants/countries';
import ErrorBoundary from '@/components/shared/error-boundary';

// ============================================
// SUPABASE CLIENT
// ============================================

const supabase = createClient();

// ============================================
// TYPES
// ============================================

type JobStatus =
  | 'draft'
  | 'published'
  | 'pending'
  | 'archived';

interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  is_verified: boolean;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  is_featured: boolean;
  sort_order: number;
}

interface JobFormData {
  // Core fields
  title: string;
  slug: string;
  description: string;
  requirements: string;
  responsibilities: string;
  benefits: string;

  // Company & Location
  company_id: string;
  location: string;
  is_remote: boolean;
  is_worldwide: boolean;
  countries: string[];

  // Employment
  employment_type: string;
  experience_level: string;

  // Salary
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  salary_type: string;

  // Status & Flags
  status: JobStatus;
  is_featured: boolean;
  is_urgent: boolean;

  // Dates
  expires_at: string | null;
  application_deadline: string | null;

  // Additional
  application_url: string;
  referral_url: string;
  reference_id: string;
  estimated_application_time: number | null;
  payment_type: string;
  project_type: string;
  duration: string;
  required_skills: string[];
  category: string[];
  category_ids: string[];
  eligibility_unknown: boolean;

  // Premium fields
  job_type: string;
  min_education: string;
  visa_sponsorship: boolean;
  team_size: string;
  reporting_to: string;
  interview_process: string;
}

// ============================================
// CONSTANTS
// ============================================

const EMPLOYMENT_TYPES = [
  { value: 'contract', label: 'Contract', icon: '📄', color: 'sky' },
  { value: 'full-time', label: 'Full-Time', icon: '💼', color: 'emerald' },
  { value: 'part-time', label: 'Part-Time', icon: '⏰', color: 'purple' },
  { value: 'freelance', label: 'Freelance', icon: '🎯', color: 'fuchsia' },
  { value: 'one-time-gig', label: 'One-Time Gig', icon: '⚡', color: 'amber' },
] as const;

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level', icon: '🌱', color: 'green' },
  { value: 'mid', label: 'Mid Level', icon: '🌿', color: 'blue' },
  { value: 'senior', label: 'Senior Level', icon: '🌳', color: 'amber' },
  { value: 'lead', label: 'Lead', icon: '👑', color: 'purple' },
  { value: 'director', label: 'Director', icon: '🎯', color: 'rose' },
  { value: 'executive', label: 'Executive', icon: '⭐', color: 'gold' },
] as const;

const SALARY_TYPES = [
  { value: 'hourly', label: 'Hourly', icon: '⏱️', suffix: '/hr' },
  { value: 'yearly', label: 'Yearly', icon: '📅', suffix: '/yr' },
  { value: 'monthly', label: 'Monthly', icon: '📆', suffix: '/mo' },
  {
    value: 'per-project',
    label: 'Per Project',
    icon: '📊',
    suffix: '/project',
  },
  {
    value: 'per-task',
    label: 'Per Task',
    icon: '✅',
    suffix: '/task',
  },
] as const;

const CURRENCIES = [
  { value: 'USD', label: 'USD - US Dollar', symbol: '$' },
  { value: 'EUR', label: 'EUR - Euro', symbol: '€' },
  { value: 'GBP', label: 'GBP - British Pound', symbol: '£' },
  { value: 'CAD', label: 'CAD - Canadian Dollar', symbol: 'C$' },
  { value: 'AUD', label: 'AUD - Australian Dollar', symbol: 'A$' },
  { value: 'NGN', label: 'NGN - Nigerian Naira', symbol: '₦' },
  { value: 'INR', label: 'INR - Indian Rupee', symbol: '₹' },
  { value: 'PHP', label: 'PHP - Philippine Peso', symbol: '₱' },
  { value: 'ZAR', label: 'ZAR - South African Rand', symbol: 'R' },
] as const;

const JOB_STATUSES: ReadonlyArray<{
  value: JobStatus;
  label: string;
  icon: string;
  color: string;
}> = [
  {
    value: 'draft',
    label: 'Draft',
    icon: '✏️',
    color: 'gray',
  },
  {
    value: 'published',
    label: 'Published',
    icon: '🚀',
    color: 'emerald',
  },
  {
    value: 'pending',
    label: 'Pending Review',
    icon: '⏳',
    color: 'amber',
  },
  {
    value: 'archived',
    label: 'Archived',
    icon: '📦',
    color: 'gray',
  },
];

const PAYMENT_TYPES = [
  { value: 'fixed', label: 'Fixed Price', icon: '💰' },
  { value: 'hourly', label: 'Hourly Rate', icon: '⏱️' },
  { value: 'milestone', label: 'Milestone Based', icon: '🏁' },
] as const;

const PROJECT_TYPES = [
  { value: 'one-time', label: 'One-Time Project', icon: '🎯' },
  { value: 'ongoing', label: 'Ongoing Work', icon: '🔄' },
  { value: 'contract', label: 'Contract Based', icon: '📄' },
  { value: 'freelance', label: 'Freelance', icon: '🎨' },
] as const;

const DURATION_OPTIONS = [
  { value: 'less-than-1-week', label: 'Less than 1 week' },
  { value: '1-2-weeks', label: '1-2 weeks' },
  { value: '3-4-weeks', label: '3-4 weeks' },
  { value: '1-3-months', label: '1-3 months' },
  { value: '3-6-months', label: '3-6 months' },
  { value: '6-12-months', label: '6-12 months' },
  { value: 'more-than-12-months', label: 'More than 12 months' },
] as const;

const SUGGESTED_SKILLS = [
  'Python',
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'SQL',
  'Machine Learning',
  'Deep Learning',
  'NLP',
  'Computer Vision',
  'Data Annotation',
  'Prompt Engineering',
  'LLM',
  'AI Training',
  'TensorFlow',
  'PyTorch',
  'AWS',
  'Docker',
  'Kubernetes',
  'Git',
  'CI/CD',
  'Agile',
  'Scrum',
  'Team Leadership',
  'Communication',
  'Problem Solving',
  'Analytical Thinking',
] as const;

// ============================================
// HELPERS
// ============================================

const getSalaryTypeSuffix = (type: string): string => {
  const found = SALARY_TYPES.find((item) => item.value === type);
  return found?.suffix ?? '';
};

const formatSalaryDisplay = (
  min: number | null,
  max: number | null,
  currency: string,
  type: string,
): string => {
  let display = 'Competitive';

  if (min !== null && max !== null) {
    if (min === max) {
      display = `${currency}${min.toLocaleString()}`;
    } else {
      display = `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}`;
    }
  } else if (min !== null) {
    display = `${currency}${min.toLocaleString()}+`;
  } else if (max !== null) {
    display = `Up to ${currency}${max.toLocaleString()}`;
  }

  const suffix = getSalaryTypeSuffix(type);

  return suffix ? `${display} ${suffix}` : display;
};

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const getCountryDisplayName = (code: string): string => {
  const country = SUPPORTED_COUNTRIES.find(
    (item) => item.code === code,
  );

  return country?.name ?? code;
};

// ============================================
// COMPONENT
// ============================================

function NewJobPageContent() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [skillInput, setSkillInput] = useState('');
  const [countryInput, setCountryInput] = useState('');
  const [activeTab, setActiveTab] = useState('basic');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [showHelp, setShowHelp] = useState<Record<string, boolean>>({});
  const [isSlugValid, setIsSlugValid] = useState<boolean | null>(null);
  const [isCheckingSlug, setIsCheckingSlug] = useState(false);

  const [formData, setFormData] = useState<JobFormData>({
    title: '',
    slug: '',
    description: '',
    requirements: '',
    responsibilities: '',
    benefits: '',
    company_id: '',
    location: '',
    is_remote: true,
    is_worldwide: false,
    countries: [],
    employment_type: 'contract',
    experience_level: '',
    salary_min: null,
    salary_max: null,
    salary_currency: 'USD',
    salary_type: 'hourly',
    status: 'draft',
    is_featured: false,
    is_urgent: false,
    expires_at: null,
    application_deadline: null,
    application_url: '',
    referral_url: '',
    reference_id: '',
    estimated_application_time: null,
    payment_type: 'fixed',
    project_type: 'one-time',
    duration: '',
    required_skills: [],
    category: [],
    category_ids: [],
    eligibility_unknown: false,
    job_type: '',
    min_education: '',
    visa_sponsorship: false,
    team_size: '',
    reporting_to: '',
    interview_process: '',
  });

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      const [
        { data: companiesData, error: companiesError },
        { data: categoriesData, error: categoriesError },
      ] = await Promise.all([
        supabase
          .from('companies')
          .select(
            'id, name, slug, logo_url, is_verified',
          )
          .order('name'),

        supabase
          .from('categories')
          .select(
            'id, name, slug, icon, is_featured, sort_order',
          )
          .eq('is_active', true)
          .order('is_featured', {
            ascending: false,
          })
          .order('sort_order', {
            ascending: true,
          }),
      ]);

      if (companiesError) {
        throw companiesError;
      }

      if (categoriesError) {
        throw categoriesError;
      }

      setCompanies(companiesData ?? []);
      setCategories(categoriesData ?? []);
    } catch (error) {
      console.error(
        '[NewJobPage] Failed to fetch form data:',
        error,
      );

      addError('Failed to load form data');
    } finally {
      setIsLoading(false);
    }
  }, [addError]);

  // ============================================
  // DERIVED VALUES
  // ============================================

  const formProgress = useMemo(() => {
    const requiredFields = [
      formData.title.trim(),
      formData.slug.trim(),
      formData.company_id,
      formData.description.trim(),
      formData.employment_type,
    ];

    const filledCount = requiredFields.filter(
      Boolean,
    ).length;

    return Math.round(
      (filledCount / requiredFields.length) * 100,
    );
  }, [
    formData.title,
    formData.slug,
    formData.company_id,
    formData.description,
    formData.employment_type,
  ]);

  const isDirty = useMemo(() => {
    const initialData: JobFormData = {
      title: '',
      slug: '',
      description: '',
      requirements: '',
      responsibilities: '',
      benefits: '',
      company_id: '',
      location: '',
      is_remote: true,
      is_worldwide: false,
      countries: [],
      employment_type: 'contract',
      experience_level: '',
      salary_min: null,
      salary_max: null,
      salary_currency: 'USD',
      salary_type: 'hourly',
      status: 'draft',
      is_featured: false,
      is_urgent: false,
      expires_at: null,
      application_deadline: null,
      application_url: '',
      referral_url: '',
      reference_id: '',
      estimated_application_time: null,
      payment_type: 'fixed',
      project_type: 'one-time',
      duration: '',
      required_skills: [],
      category: [],
      category_ids: [],
      eligibility_unknown: false,
      job_type: '',
      min_education: '',
      visa_sponsorship: false,
      team_size: '',
      reporting_to: '',
      interview_process: '',
    };

    return JSON.stringify(formData) !== JSON.stringify(initialData);
  }, [formData]);

  // ============================================
  // ADMIN ACCESS
  // ============================================

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      addError(
        'Access denied. Admin privileges required.',
      );
      router.push('/');
    }
  }, [
    authLoading,
    isAdmin,
    router,
    addError,
  ]);

  // ============================================
  // INITIAL DATA LOAD
  // ============================================

  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (!isAdmin || hasLoadedRef.current) {
      return;
    }

    hasLoadedRef.current = true;
    void fetchData();
  }, [isAdmin, fetchData]);

  // ============================================
  // BEFORE UNLOAD
  // ============================================

  useEffect(() => {
    const handleBeforeUnload = (
      event: BeforeUnloadEvent,
    ) => {
      if (!isDirty) {
        return;
      }

      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener(
      'beforeunload',
      handleBeforeUnload,
    );

    return () => {
      window.removeEventListener(
        'beforeunload',
        handleBeforeUnload,
      );
    };
  }, [isDirty]);

  // ============================================
  // SLUG UNIQUENESS
  // ============================================

  const checkSlugUniqueness = useCallback(
    async (slug: string) => {
      const normalizedSlug = slug.trim().toLowerCase();

      if (normalizedSlug.length < 3) {
        setIsSlugValid(null);
        setIsCheckingSlug(false);
        return;
      }

      setIsCheckingSlug(true);

      try {
        const { data, error } = await supabase
          .from('jobs')
          .select('slug')
          .eq('slug', normalizedSlug)
          .maybeSingle();

        if (error) {
          throw error;
        }

        setIsSlugValid(!data);
      } catch (error) {
        console.error(
          '[NewJobPage] Error checking slug:',
          error,
        );

        setIsSlugValid(null);
      } finally {
        setIsCheckingSlug(false);
      }
    },
    [],
  );

  useEffect(() => {
    const slug = formData.slug.trim();

    if (!slug || slug.length < 3) {
      const timer = window.setTimeout(() => {
        setIsSlugValid(null);
        setIsCheckingSlug(false);
      }, 0);

      return () => {
        window.clearTimeout(timer);
      };
    }

    const timer = window.setTimeout(() => {
      void checkSlugUniqueness(slug);
    }, 500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [formData.slug, checkSlugUniqueness]);

  // ============================================
  // FORM HANDLING
  // ============================================

  const handleFormChange = useCallback(
    <K extends keyof JobFormData>(
      field: K,
      value: JobFormData[K],
    ) => {
      setFormData((previous) => {
        const updated: JobFormData = {
          ...previous,
          [field]: value,
        };

        if (field === 'title') {
          updated.slug = generateSlug(
            value as string,
          );
        }

        return updated;
      });

      setFormErrors((previous) => {
        if (!previous[field]) {
          return previous;
        }

        return {
          ...previous,
          [field]: '',
        };
      });
    },
    [],
  );

  const addSkill = useCallback(() => {
    const trimmed = skillInput.trim();

    if (
      !trimmed ||
      formData.required_skills.includes(trimmed)
    ) {
      return;
    }

    setFormData((previous) => ({
      ...previous,
      required_skills: [
        ...previous.required_skills,
        trimmed,
      ],
    }));

    setSkillInput('');
  }, [skillInput, formData.required_skills]);

  const removeSkill = useCallback(
    (skill: string) => {
      setFormData((previous) => ({
        ...previous,
        required_skills:
          previous.required_skills.filter(
            (item) => item !== skill,
          ),
      }));
    },
    [],
  );

  const addSuggestedSkill = useCallback(
    (skill: string) => {
      if (formData.required_skills.includes(skill)) {
        return;
      }

      setFormData((previous) => ({
        ...previous,
        required_skills: [
          ...previous.required_skills,
          skill,
        ],
      }));
    },
    [formData.required_skills],
  );

  const addCountry = useCallback(() => {
    const trimmed = countryInput.trim();

    if (
      !trimmed ||
      formData.countries.includes(trimmed)
    ) {
      return;
    }

    setFormData((previous) => ({
      ...previous,
      countries: [
        ...previous.countries,
        trimmed,
      ],
    }));

    setCountryInput('');
  }, [countryInput, formData.countries]);

  const removeCountry = useCallback(
    (country: string) => {
      setFormData((previous) => ({
        ...previous,
        countries:
          previous.countries.filter(
            (item) => item !== country,
          ),
      }));
    },
    [],
  );

  const toggleCategory = useCallback(
    (categoryId: string) => {
      setFormData((previous) => {
        const newIds =
          previous.category_ids.includes(categoryId)
            ? previous.category_ids.filter(
                (id) => id !== categoryId,
              )
            : [
                ...previous.category_ids,
                categoryId,
              ];

        return {
          ...previous,
          category_ids: newIds,
        };
      });

      setFormErrors((previous) => {
        if (!previous.category_ids) {
          return previous;
        }

        return {
          ...previous,
          category_ids: '',
        };
      });
    },
    [],
  );

  const toggleHelp = useCallback(
    (field: string) => {
      setShowHelp((previous) => ({
        ...previous,
        [field]: !previous[field],
      }));
    },
    [],
  );

  // ============================================
  // COPY TO CLIPBOARD
  // ============================================

  const copyToClipboard = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        addSuccess('Link copied to clipboard!');
      } catch (error) {
        console.error('Failed to copy:', error);
        addError('Failed to copy link');
      }
    },
    [addSuccess, addError],
  );

  // ============================================
  // VALIDATION
  // ============================================

  const validateForm = useCallback(() => {
    const errors: Record<string, string> = {};

    if (!formData.title.trim()) {
      errors.title = 'Job title is required';
    } else if (formData.title.trim().length < 3) {
      errors.title =
        'Title must be at least 3 characters';
    }

    if (!formData.slug.trim()) {
      errors.slug = 'Slug is required';
    } else if (
      !/^[a-z0-9-]+$/.test(formData.slug)
    ) {
      errors.slug =
        'Slug can only contain lowercase letters, numbers, and hyphens';
    } else if (isSlugValid === false) {
      errors.slug =
        'This slug is already taken. Please change the title.';
    }

    if (!formData.company_id) {
      errors.company_id =
        'Please select a company';
    }

    if (!formData.description.trim()) {
      errors.description =
        'Job description is required';
    } else if (
      formData.description.trim().length < 50
    ) {
      errors.description =
        'Description must be at least 50 characters';
    }

    if (!formData.employment_type) {
      errors.employment_type =
        'Employment type is required';
    }

    if (formData.category_ids.length === 0) {
      errors.category_ids =
        'Please select at least one category';
    }

    if (
      formData.salary_min !== null &&
      formData.salary_max !== null &&
      formData.salary_min > formData.salary_max
    ) {
      errors.salary_min =
        'Minimum salary cannot exceed maximum salary';

      errors.salary_max =
        'Maximum salary must be greater than minimum';
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  }, [formData, isSlugValid]);

  // ============================================
  // SUBMIT JOB
  // ============================================

  const submitJob = useCallback(
    async (
      data: JobFormData,
      status: JobStatus,
    ) => {
      if (!validateForm()) {
        addError(
          'Please fix the errors before submitting',
        );
        return;
      }

      setIsSubmitting(true);

      try {
        const normalizedSlug =
          data.slug.trim().toLowerCase();

        // ----------------------------------------
        // Check duplicate slug
        // ----------------------------------------

        const {
          data: existing,
          error: checkError,
        } = await supabase
          .from('jobs')
          .select('slug')
          .eq('slug', normalizedSlug)
          .maybeSingle();

        if (checkError) {
          throw checkError;
        }

        if (existing) {
          setFormErrors((previous) => ({
            ...previous,
            slug: 'A job with this slug already exists',
          }));

          return;
        }

        // ----------------------------------------
        // Prepare database payload
        // ----------------------------------------

        const jobData = {
          title: data.title.trim(),
          slug: normalizedSlug,

          description:
            data.description.trim() || null,

          requirements:
            data.requirements.trim() || null,

          responsibilities:
            data.responsibilities.trim() || null,

          benefits:
            data.benefits.trim() || null,

          company_id: data.company_id,

          location:
            data.location.trim() || null,

          is_remote: data.is_remote,
          is_worldwide: data.is_worldwide,

          countries: data.is_worldwide
            ? []
            : data.countries.length > 0
              ? data.countries
              : null,

          employment_type:
            data.employment_type,

          experience_level:
            data.experience_level || null,

          salary_min: data.salary_min,
          salary_max: data.salary_max,
          salary_currency:
            data.salary_currency,
          salary_type: data.salary_type,

          status,

          is_featured: data.is_featured,
          is_urgent: data.is_urgent,

          is_active:
            status === 'published' ||
            status === 'pending',

          posted_at:
            new Date().toISOString(),

          expires_at:
            data.expires_at || null,

          application_deadline:
            data.application_deadline || null,

          application_url:
            data.application_url.trim() || null,

          referral_url:
            data.referral_url.trim() || null,

          reference_id:
            data.reference_id.trim() || null,

          estimated_application_time:
            data.estimated_application_time,

          payment_type:
            data.payment_type || null,

          project_type:
            data.project_type || null,

          duration:
            data.duration || null,

          required_skills:
            data.required_skills.length > 0
              ? data.required_skills
              : null,

          category:
            data.category.length > 0
              ? data.category
              : null,

          eligibility_unknown:
            data.eligibility_unknown,

          posted_by: user?.id ?? null,

          views_count: 0,
          applications_count: 0,

          min_education:
            data.min_education || null,

          visa_sponsorship:
            data.visa_sponsorship,

          team_size:
            data.team_size || null,

          reporting_to:
            data.reporting_to || null,

          interview_process:
            data.interview_process || null,
        };

        // ----------------------------------------
        // Create job
        // ----------------------------------------

        const {
          data: result,
          error,
        } = await supabase
          .from('jobs')
          .insert(jobData)
          .select()
          .single();

        if (error) {
          throw error;
        }

        // ----------------------------------------
        // Link categories
        // ----------------------------------------

        if (
          data.category_ids.length > 0 &&
          result
        ) {
          const categoryLinks =
            data.category_ids.map(
              (categoryId) => ({
                job_id: result.id,
                category_id: categoryId,
              }),
            );

          const {
            error: categoryError,
          } = await supabase
            .from('job_categories')
            .insert(categoryLinks);

          if (categoryError) {
            console.error(
              '[NewJobPage] Category linking error:',
              categoryError,
            );

            addError(
              'Job created but categories failed to link. Please edit the job to add categories.',
            );
          }
        }

        // ----------------------------------------
        // Success message
        // ----------------------------------------

        const statusMessage: Record<
          JobStatus,
          string
        > = {
          draft: 'created as draft',
          published: 'published',
          pending: 'submitted for review',
          archived: 'created as archived',
        };

        addSuccess(
          `✅ Job ${statusMessage[status]} successfully!`,
        );

        router.push('/admin/jobs');
      } catch (error: unknown) {
        console.error(
          '[NewJobPage] Error creating job:',
          error,
        );

        let errorMessage =
          'Failed to create job';

        if (
          typeof error === 'object' &&
          error !== null &&
          'code' in error &&
          error.code === '23505'
        ) {
          errorMessage =
            'A job with this slug already exists. Please change the title.';
        } else if (
          error instanceof Error &&
          error.message
        ) {
          errorMessage = error.message;
        }

        addError(errorMessage);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      addError,
      addSuccess,
      router,
      user,
      validateForm,
    ],
  );

  // ============================================
  // FORM SUBMISSION
  // ============================================

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      await submitJob(
        formData,
        formData.status,
      );
    },
    [formData, submitJob],
  );

  const handleSaveDraft = useCallback(
    async () => {
      await submitJob(formData, 'draft');
    },
    [formData, submitJob],
  );

  // ============================================
  // CATEGORIES
  // ============================================

  const featuredCategories = useMemo(
    () =>
      categories.filter(
        (category) => category.is_featured,
      ),
    [categories],
  );

  const otherCategories = useMemo(
    () =>
      categories.filter(
        (category) => !category.is_featured,
      ),
    [categories],
  );

  const countryOptions = useMemo(
    () =>
      SUPPORTED_COUNTRIES.map(
        (country) => country.code,
      ),
    [],
  );

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-2xl" />

            <div className="space-y-2">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-48" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-96 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
            </div>

            <div className="space-y-6">
              {[0, 1, 2].map((item) => (
                <Skeleton
                  key={item}
                  className="h-48 rounded-3xl"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // NOT ADMIN
  // ============================================

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-md">
        <div className="p-8 backdrop-blur-2xl bg-card/60 border border-destructive/20 rounded-3xl shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-5 text-destructive">
            <Shield className="h-8 w-8" />
          </div>

          <h1 className="text-2xl font-bold font-heading mb-2">
            Access Restricted
          </h1>

          <p className="text-sm text-muted-foreground mb-6">
            Administrator rights are required to
            create new job listings.
          </p>

          <Link href="/admin">
            <Button className="w-full rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25">
              Return to Control Panel
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="relative min-h-screen px-4 py-6 md:px-8 md:py-10">
        {/* Background Ambient Glows */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-150 h-75 bg-primary/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-1/3 right-10 w-100 h-100 bg-sky-500/10 blur-[100px] rounded-full" />
          <div className="absolute top-1/2 left-10 w-75 h-75 bg-purple-500/5 blur-[80px] rounded-full" />
        </div>

        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header - Keep existing header code... */}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
            <div className="flex items-center gap-3 md:gap-4">
              <Link href="/admin/jobs">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 rounded-2xl bg-card/50 border border-white/5 hover:bg-white/10 shrink-0"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>

              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold font-heading tracking-tight flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
                    <Sparkles className="h-5 w-5" />
                  </span>

                  Create New Job
                </h1>

                <p className="text-xs md:text-sm text-muted-foreground mt-1 flex flex-wrap items-center gap-2">
                  <span>
                    Add a new opportunity to the AI
                    job board
                  </span>

                  <Badge
                    variant="outline"
                    className="text-[10px] px-2 py-0.5 rounded-full border-white/10"
                  >
                    <span
                      className={cn(
                        'inline-block w-1.5 h-1.5 rounded-full mr-1.5',
                        formProgress === 100
                          ? 'bg-emerald-500'
                          : 'bg-amber-500 animate-pulse',
                      )}
                    />

                    {formProgress}% complete
                  </Badge>

                  {isDirty && (
                    <Badge
                      variant="outline"
                      className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20"
                    >
                      Unsaved changes
                    </Badge>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setIsPreviewMode(
                    (previous) => !previous,
                  )
                }
                className="gap-2 rounded-xl h-10 px-4 bg-card/50 border-white/10 hover:bg-card text-xs md:text-sm font-medium transition-all"
              >
                <Eye className="h-4 w-4 text-muted-foreground" />

                {isPreviewMode
                  ? 'Edit Mode'
                  : 'Preview'}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSaveDraft}
                disabled={isSubmitting}
                className="gap-2 rounded-xl h-10 px-4 bg-card/50 border-white/10 hover:bg-card text-xs md:text-sm font-medium transition-all"
              >
                <Save className="h-4 w-4 text-muted-foreground" />
                Save Draft
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-muted/40 rounded-full overflow-hidden p-0.5 border border-white/5">
            <div
              className="h-full bg-linear-to-r from-primary via-sky-500 to-primary/80 transition-all duration-500 rounded-full shadow-sm"
              style={{
                width: `${formProgress}%`,
              }}
            />
          </div>

          {/* Preview Mode - Keep existing preview code... */}

          {isPreviewMode ? (
            <Card className="p-6 md:p-10 rounded-3xl bg-card/60 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-8 animate-in fade-in-50 duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border/40">
                <div>
                  <Badge
                    variant="outline"
                    className="mb-2 text-xs"
                  >
                    Job Preview
                  </Badge>

                  <h2 className="text-2xl md:text-3xl font-extrabold font-heading">
                    {formData.title ||
                      'Untitled Job'}
                  </h2>
                </div>

                <Badge
                  className={cn(
                    'text-xs px-4 py-1.5 rounded-full font-semibold',
                    formData.status ===
                      'published' &&
                      'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
                    formData.status ===
                      'pending' &&
                      'bg-amber-500/20 text-amber-400 border border-amber-500/30',
                    formData.status ===
                      'archived' &&
                      'bg-muted text-muted-foreground',
                    formData.status ===
                      'draft' &&
                      'bg-muted text-muted-foreground',
                  )}
                >
                  {JOB_STATUSES.find(
                    (status) =>
                      status.value ===
                      formData.status,
                  )?.label ?? 'Draft'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-muted/20 border border-white/5">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Company
                  </span>

                  <p className="font-semibold text-sm">
                    {companies.find(
                      (company) =>
                        company.id ===
                        formData.company_id,
                    )?.name ??
                      'Not selected'}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Employment Type
                  </span>

                  <p className="font-semibold text-sm">
                    {EMPLOYMENT_TYPES.find(
                      (type) =>
                        type.value ===
                        formData.employment_type,
                    )?.label ??
                      'Not selected'}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Location
                  </span>

                  <p className="font-semibold text-sm">
                    {formData.is_remote
                      ? '🌍 Remote'
                      : formData.location ||
                        'Not specified'}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Compensation
                  </span>

                  <p className="font-semibold text-sm text-emerald-500">
                    {formatSalaryDisplay(
                      formData.salary_min,
                      formData.salary_max,
                      formData.salary_currency,
                      formData.salary_type,
                    )}
                  </p>
                </div>
              </div>

              {/* Country Eligibility */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  Country Eligibility
                </h3>

                <div className="flex flex-wrap gap-2">
                  {formData.is_worldwide ? (
                    <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                      🌍 Worldwide
                    </Badge>
                  ) : formData.countries.length >
                    0 ? (
                    formData.countries.map(
                      (country) => (
                        <Badge
                          key={country}
                          variant="outline"
                          className="bg-primary/10 border-primary/20"
                        >
                          {country}
                        </Badge>
                      ),
                    )
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      No countries selected
                    </span>
                  )}

                  {formData.eligibility_unknown && (
                    <Badge
                      variant="outline"
                      className="bg-amber-500/10 text-amber-400 border-amber-500/20"
                    >
                      Eligibility Unknown
                    </Badge>
                  )}
                </div>
              </div>

              {/* Description */}
              {formData.description && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Description
                  </h3>

                  <div className="p-6 rounded-2xl bg-background/50 border border-white/5 text-sm leading-relaxed whitespace-pre-wrap">
                    {formData.description}
                  </div>
                </div>
              )}

              {/* Skills */}
              {formData.required_skills.length >
                0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Required Skills
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {formData.required_skills.map(
                      (skill) => (
                        <Badge
                          key={skill}
                          variant="secondary"
                          className="px-3 py-1 rounded-xl text-xs bg-primary/10 text-primary border border-primary/20"
                        >
                          {skill}
                        </Badge>
                      ),
                    )}
                  </div>
                </div>
              )}

              {/* ✅ ADDED: Referral Link in Preview */}
              {formData.referral_url && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    🔗 Referral Link
                  </h3>

                  <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 flex items-center gap-3">
                    <Link2 className="h-4 w-4 text-primary shrink-0" />
                    <code className="text-xs text-muted-foreground truncate flex-1">
                      {formData.referral_url}
                    </code>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(
                          formData.referral_url,
                        )
                      }
                      className="h-8 px-3 rounded-xl text-xs"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 pt-4 border-t border-border/40">
                <Button
                  type="button"
                  onClick={() =>
                    setIsPreviewMode(false)
                  }
                  className="rounded-xl h-11 px-6 gap-2"
                >
                  <Edit className="h-4 w-4" />
                  Continue Editing
                </Button>
              </div>
            </Card>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-8"
            >
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="w-full"
              >
                {/* Tabs */}
                <TabsList className="flex flex-wrap md:grid md:grid-cols-4 gap-2 p-1.5 bg-card/60 backdrop-blur-2xl rounded-2xl mb-8 border border-white/10 shadow-lg">
                  <TabsTrigger
                    value="basic"
                    className="flex-1 min-w-30 rounded-xl gap-2 text-xs md:text-sm font-semibold py-3 transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md"
                  >
                    <Briefcase className="h-4 w-4 shrink-0" />
                    <span>Basic Info</span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="details"
                    className="flex-1 min-w-30 rounded-xl gap-2 text-xs md:text-sm font-semibold py-3 transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md"
                  >
                    <FileText className="h-4 w-4 shrink-0" />
                    <span>Job Details</span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="compensation"
                    className="flex-1 min-w-30 rounded-xl gap-2 text-xs md:text-sm font-semibold py-3 transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md"
                  >
                    <DollarSign className="h-4 w-4 shrink-0" />
                    <span>Compensation</span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="advanced"
                    className="flex-1 min-w-30 rounded-xl gap-2 text-xs md:text-sm font-semibold py-3 transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md"
                  >
                    <Settings className="h-4 w-4 shrink-0" />
                    <span>Advanced</span>
                  </TabsTrigger>
                </TabsList>

                {/* ============================================
                    BASIC TAB (Keep existing)
                ============================================ */}

                <TabsContent
                  value="basic"
                  className="space-y-6 focus-visible:outline-none focus-visible:ring-0"
                >
                  {/* Keep existing Basic Tab content */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <Briefcase className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          Job Title & Basic Info
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          The foundation of your job listing
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Title */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                          Job Title
                          <span className="text-destructive">*</span>

                          <button
                            type="button"
                            onClick={() =>
                              toggleHelp('title')
                            }
                            className="text-muted-foreground hover:text-primary transition-colors"
                            aria-label="Help for job title"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                          </button>
                        </label>

                        {showHelp.title && (
                          <p className="text-xs text-muted-foreground p-3 rounded-xl bg-primary/5 border border-primary/10">
                            Use a clear, descriptive title that includes the role
                            and key technology. Example: &quot;AI Prompt Engineer - LLM
                            Training&quot;
                          </p>
                        )}

                        <Input
                          value={formData.title}
                          onChange={(event) =>
                            handleFormChange(
                              'title',
                              event.target.value,
                            )
                          }
                          placeholder="e.g. AI Data Annotation Specialist"
                          className={cn(
                            'h-13 rounded-2xl bg-background/60 border-white/10 px-5 text-base font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all',
                            formErrors.title &&
                              'border-destructive focus-visible:ring-destructive/50',
                          )}
                        />

                        {formErrors.title && (
                          <p className="text-xs text-destructive flex items-center gap-1.5">
                            <AlertCircle className="h-3.5 w-3.5" />
                            {formErrors.title}
                          </p>
                        )}
                      </div>

                      {/* Slug */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                          Slug
                          <span className="text-destructive">*</span>

                          <button
                            type="button"
                            onClick={() =>
                              toggleHelp('slug')
                            }
                            className="text-muted-foreground hover:text-primary transition-colors"
                            aria-label="Help for slug"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                          </button>
                        </label>

                        {showHelp.slug && (
                          <p className="text-xs text-muted-foreground p-3 rounded-xl bg-primary/5 border border-primary/10">
                            URL-friendly version of the title. Auto-generated from the
                            title but you can customize it.
                          </p>
                        )}

                        <div className="relative">
                          <Hash className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                          <Input
                            value={formData.slug}
                            onChange={(event) =>
                              handleFormChange(
                                'slug',
                                event.target.value.toLowerCase(),
                              )
                            }
                            placeholder="auto-generated-slug"
                            className={cn(
                              'h-13 rounded-2xl bg-background/60 border-white/10 pl-11 pr-12 text-base font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all',
                              formErrors.slug &&
                                'border-destructive focus-visible:ring-destructive/50',
                            )}
                          />

                          {isCheckingSlug && (
                            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                          )}

                          {!isCheckingSlug &&
                            isSlugValid === true && (
                              <Check className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
                            )}

                          {!isCheckingSlug &&
                            isSlugValid === false && (
                              <X className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-destructive" />
                            )}
                        </div>

                        {formErrors.slug && (
                          <p className="text-xs text-destructive flex items-center gap-1.5">
                            <AlertCircle className="h-3.5 w-3.5" />
                            {formErrors.slug}
                          </p>
                        )}
                      </div>

                      {/* Company */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                          Company
                          <span className="text-destructive">*</span>

                          <button
                            type="button"
                            onClick={() =>
                              toggleHelp('company')
                            }
                            className="text-muted-foreground hover:text-primary transition-colors"
                            aria-label="Help for company"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                          </button>
                        </label>

                        {showHelp.company && (
                          <p className="text-xs text-muted-foreground p-3 rounded-xl bg-primary/5 border border-primary/10">
                            Select the company posting this job. If the company
                            isn&apos;t listed, create it first in the Companies section.
                          </p>
                        )}

                        <select
                          value={formData.company_id}
                          onChange={(event) =>
                            handleFormChange(
                              'company_id',
                              event.target.value,
                            )
                          }
                          className={cn(
                            'w-full h-13 rounded-2xl bg-background/60 border-white/10 px-5 text-base font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all',
                            formErrors.company_id &&
                              'border-destructive focus-visible:ring-destructive/50',
                          )}
                        >
                          <option value="">
                            Select a company...
                          </option>

                          {companies.map(
                            (company) => (
                              <option
                                key={company.id}
                                value={company.id}
                              >
                                {company.name}{' '}
                                {company.is_verified
                                  ? '✅'
                                  : ''}
                              </option>
                            ),
                          )}
                        </select>

                        {formErrors.company_id && (
                          <p className="text-xs text-destructive flex items-center gap-1.5">
                            <AlertCircle className="h-3.5 w-3.5" />
                            {formErrors.company_id}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>

                  {/* Description */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <FileText className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          Job Description
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Tell candidates about the role
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                          Description
                          <span className="text-destructive">*</span>

                          <button
                            type="button"
                            onClick={() =>
                              toggleHelp('description')
                            }
                            className="text-muted-foreground hover:text-primary transition-colors"
                            aria-label="Help for description"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                          </button>
                        </label>

                        {showHelp.description && (
                          <p className="text-xs text-muted-foreground p-3 rounded-xl bg-primary/5 border border-primary/10">
                            Provide a compelling overview of the role,
                            including key responsibilities and what makes this opportunity unique.
                          </p>
                        )}

                        <Textarea
                          value={formData.description}
                          onChange={(event) =>
                            handleFormChange(
                              'description',
                              event.target.value,
                            )
                          }
                          placeholder="Describe the job in detail..."
                          rows={6}
                          className={cn(
                            'rounded-2xl bg-background/60 border-white/10 p-5 text-sm focus-visible:ring-2 focus-visible:ring-primary/50 transition-all resize-y',
                            formErrors.description &&
                              'border-destructive focus-visible:ring-destructive/50',
                          )}
                        />

                        {formErrors.description && (
                          <p className="text-xs text-destructive flex items-center gap-1.5">
                            <AlertCircle className="h-3.5 w-3.5" />
                            {formErrors.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                </TabsContent>

                {/* ============================================
                    DETAILS TAB (Keep existing)
                ============================================ */}

                <TabsContent
                  value="details"
                  className="space-y-6 focus-visible:outline-none focus-visible:ring-0"
                >
                  {/* Employment */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <BriefcaseBusiness className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          Employment & Experience
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Define the role structure
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Employment Type
                          <span className="text-destructive ml-1">*</span>
                        </label>

                        <select
                          value={formData.employment_type}
                          onChange={(event) =>
                            handleFormChange(
                              'employment_type',
                              event.target.value,
                            )
                          }
                          className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                          {EMPLOYMENT_TYPES.map(
                            (type) => (
                              <option
                                key={type.value}
                                value={type.value}
                              >
                                {type.icon} {type.label}
                              </option>
                            ),
                          )}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Experience Level
                        </label>

                        <select
                          value={formData.experience_level}
                          onChange={(event) =>
                            handleFormChange(
                              'experience_level',
                              event.target.value,
                            )
                          }
                          className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                          <option value="">
                            Select experience level...
                          </option>

                          {EXPERIENCE_LEVELS.map(
                            (level) => (
                              <option
                                key={level.value}
                                value={level.value}
                              >
                                {level.icon} {level.label}
                              </option>
                            ),
                          )}
                        </select>
                      </div>
                    </div>
                  </Card>

                  {/* Countries (Keep existing) */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <Globe className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          🌍 Country Eligibility
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Define which countries can apply for this job
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="flex items-center gap-3 cursor-pointer p-4 rounded-2xl bg-background/60 border border-white/10 hover:border-primary/40 transition-all">
                        <input
                          type="checkbox"
                          checked={formData.is_worldwide}
                          onChange={(event) => {
                            const checked = event.target.checked;

                            handleFormChange('is_worldwide', checked);

                            if (checked) {
                              handleFormChange('countries', []);
                            }
                          }}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                        />

                        <span className="text-sm font-semibold flex items-center gap-2">
                          <Globe className="h-4 w-4 text-blue-500" />
                          Worldwide - Open to all countries
                        </span>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer p-4 rounded-2xl bg-background/60 border border-white/10 hover:border-primary/40 transition-all">
                        <input
                          type="checkbox"
                          checked={formData.eligibility_unknown}
                          onChange={(event) =>
                            handleFormChange(
                              'eligibility_unknown',
                              event.target.checked,
                            )
                          }
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                        />

                        <span className="text-sm font-semibold flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-amber-500" />
                          Eligibility Unknown
                        </span>
                      </label>

                      {!formData.is_worldwide && (
                        <div className="space-y-3">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                            Select Eligible Countries
                          </label>

                          <div className="flex flex-wrap gap-2 p-4 rounded-2xl bg-background/60 border border-white/10 min-h-15 items-center">
                            {formData.countries.map((country) => (
                              <span
                                key={country}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-xs font-semibold text-primary"
                              >
                                {getCountryDisplayName(country)}

                                <button
                                  type="button"
                                  onClick={() => removeCountry(country)}
                                  className="hover:text-destructive transition-colors ml-0.5 p-0.5 rounded-full hover:bg-primary/20"
                                  aria-label={`Remove ${country}`}
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}

                            {formData.countries.length === 0 && (
                              <span className="text-xs text-muted-foreground italic">
                                No countries selected
                              </span>
                            )}
                          </div>

                          <div className="flex gap-2">
                            <select
                              value={countryInput}
                              onChange={(event) =>
                                setCountryInput(event.target.value)
                              }
                              className="flex-1 h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
                            >
                              <option value="">
                                Select a country...
                              </option>

                              {countryOptions
                                .filter(
                                  (code) =>
                                    !formData.countries.includes(code),
                                )
                                .map((code) => (
                                  <option key={code} value={code}>
                                    {getCountryDisplayName(code)}
                                  </option>
                                ))}
                            </select>

                            <Button
                              type="button"
                              variant="outline"
                              onClick={addCountry}
                              disabled={!countryInput}
                              className="h-12 px-6 rounded-2xl bg-background/60 border-white/10 font-semibold hover:bg-card shrink-0"
                            >
                              Add Country
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Location (Keep existing) */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <MapPin className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          Location
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Where is this job based?
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="flex items-center gap-3 cursor-pointer p-4 rounded-2xl bg-background/60 border border-white/10 hover:border-primary/40 transition-all">
                        <input
                          type="checkbox"
                          checked={formData.is_remote}
                          onChange={(event) =>
                            handleFormChange(
                              'is_remote',
                              event.target.checked,
                            )
                          }
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                        />

                        <span className="text-sm font-semibold flex items-center gap-2">
                          <Globe className="h-4 w-4 text-emerald-500" />
                          This is a remote position
                        </span>
                      </label>

                      {!formData.is_remote && (
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            Location
                          </label>

                          <Input
                            value={formData.location}
                            onChange={(event) =>
                              handleFormChange(
                                'location',
                                event.target.value,
                              )
                            }
                            placeholder="e.g. San Francisco, CA"
                            className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm focus-visible:ring-2 focus-visible:ring-primary/50"
                          />
                        </div>
                      )}
                    </div>
                  </Card>
                </TabsContent>

                {/* ============================================
                    COMPENSATION TAB (Keep existing)
                ============================================ */}

                <TabsContent
                  value="compensation"
                  className="space-y-6 focus-visible:outline-none focus-visible:ring-0"
                >
                  {/* Salary */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <DollarSign className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          Salary & Compensation
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Define the compensation package
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Currency
                        </label>

                        <select
                          value={formData.salary_currency}
                          onChange={(event) =>
                            handleFormChange(
                              'salary_currency',
                              event.target.value,
                            )
                          }
                          className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                          {CURRENCIES.map((currency) => (
                            <option
                              key={currency.value}
                              value={currency.value}
                            >
                              {currency.symbol} {currency.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Salary Type
                        </label>

                        <select
                          value={formData.salary_type}
                          onChange={(event) =>
                            handleFormChange(
                              'salary_type',
                              event.target.value,
                            )
                          }
                          className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                          {SALARY_TYPES.map((type) => (
                            <option
                              key={type.value}
                              value={type.value}
                            >
                              {type.icon} {type.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Minimum Salary
                        </label>

                        <Input
                          type="number"
                          min="0"
                          value={formData.salary_min ?? ''}
                          onChange={(event) =>
                            handleFormChange(
                              'salary_min',
                              event.target.value
                                ? Number(event.target.value)
                                : null,
                            )
                          }
                          placeholder="e.g. 50000"
                          className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm focus-visible:ring-2 focus-visible:ring-primary/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Maximum Salary
                        </label>

                        <Input
                          type="number"
                          min="0"
                          value={formData.salary_max ?? ''}
                          onChange={(event) =>
                            handleFormChange(
                              'salary_max',
                              event.target.value
                                ? Number(event.target.value)
                                : null,
                            )
                          }
                          placeholder="e.g. 80000"
                          className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm focus-visible:ring-2 focus-visible:ring-primary/50"
                        />
                      </div>
                    </div>

                    {formErrors.salary_min && (
                      <p className="text-xs text-destructive flex items-center gap-1.5">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {formErrors.salary_min}
                      </p>
                    )}
                  </Card>

                  {/* Payment */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <CreditCard className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          Payment & Project Type
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Define how payment works
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Payment Type
                        </label>

                        <select
                          value={formData.payment_type}
                          onChange={(event) =>
                            handleFormChange(
                              'payment_type',
                              event.target.value,
                            )
                          }
                          className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                          {PAYMENT_TYPES.map((type) => (
                            <option
                              key={type.value}
                              value={type.value}
                            >
                              {type.icon} {type.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Project Type
                        </label>

                        <select
                          value={formData.project_type}
                          onChange={(event) =>
                            handleFormChange(
                              'project_type',
                              event.target.value,
                            )
                          }
                          className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                          {PROJECT_TYPES.map((type) => (
                            <option
                              key={type.value}
                              value={type.value}
                            >
                              {type.icon} {type.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        Estimated Duration
                      </label>

                      <select
                        value={formData.duration}
                        onChange={(event) =>
                          handleFormChange(
                            'duration',
                            event.target.value,
                          )
                        }
                        className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
                      >
                        <option value="">
                          Select duration...
                        </option>

                        {DURATION_OPTIONS.map((option) => (
                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </Card>
                </TabsContent>

                {/* ============================================
                    ADVANCED TAB - ✅ UPDATED WITH REFERRAL SECTION
                ============================================ */}

                <TabsContent
                  value="advanced"
                  className="space-y-6 focus-visible:outline-none focus-visible:ring-0"
                >
                  {/* Status */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <Settings className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          Status & Visibility
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Control job visibility
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Status
                        </label>

                        <select
                          value={formData.status}
                          onChange={(event) =>
                            handleFormChange(
                              'status',
                              event.target.value as JobStatus,
                            )
                          }
                          className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                          {JOB_STATUSES.map((status) => (
                            <option
                              key={status.value}
                              value={status.value}
                            >
                              {status.icon} {status.label}
                            </option>
                          ))}
                        </select>

                        <p className="text-xs text-muted-foreground">
                          Published jobs become visible immediately. Pending jobs are
                          active but can be handled by your review workflow. Drafts
                          remain inactive.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="flex items-center gap-3 cursor-pointer p-4 rounded-2xl bg-background/60 border border-white/10 hover:border-primary/40 transition-all">
                          <input
                            type="checkbox"
                            checked={formData.is_featured}
                            onChange={(event) =>
                              handleFormChange(
                                'is_featured',
                                event.target.checked,
                              )
                            }
                            className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                          />

                          <span className="text-sm font-semibold flex items-center gap-2">
                            <Star className="h-4 w-4 text-amber-500" />
                            Featured Job
                          </span>
                        </label>

                        <label className="flex items-center gap-3 cursor-pointer p-4 rounded-2xl bg-background/60 border border-white/10 hover:border-primary/40 transition-all">
                          <input
                            type="checkbox"
                            checked={formData.is_urgent}
                            onChange={(event) =>
                              handleFormChange(
                                'is_urgent',
                                event.target.checked,
                              )
                            }
                            className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                          />

                          <span className="text-sm font-semibold flex items-center gap-2">
                            <Zap className="h-4 w-4 text-rose-500" />
                            Urgent Hire
                          </span>
                        </label>
                      </div>
                    </div>
                  </Card>

                  {/* ✅ NEW: Referral Link Section */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <Link2 className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          🔗 Referral Link
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Add your referral link to track applications
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                          Referral URL

                          <button
                            type="button"
                            onClick={() =>
                              toggleHelp('referral_url')
                            }
                            className="text-muted-foreground hover:text-primary transition-colors"
                            aria-label="Help for referral URL"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                          </button>
                        </label>

                        {showHelp.referral_url && (
                          <p className="text-xs text-muted-foreground p-3 rounded-xl bg-primary/5 border border-primary/10">
                            Add your referral or affiliate link here. When users click
                            &quot;Apply&quot; on the job card, they&apos;ll be directed to this
                            URL. If left empty, the default application URL will be used.
                          </p>
                        )}

                        <div className="relative">
                          <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                          <Input
                            value={formData.referral_url}
                            onChange={(event) =>
                              handleFormChange(
                                'referral_url',
                                event.target.value,
                              )
                            }
                            placeholder="https://example.com/ref/your-referral-code"
                            className="h-12 rounded-2xl bg-background/60 border-white/10 pl-11 pr-4 text-sm focus-visible:ring-2 focus-visible:ring-primary/50"
                          />
                        </div>

                        <p className="text-xs text-muted-foreground">
                          {formData.referral_url
                            ? '✅ Referral link will be used when users apply'
                            : 'ℹ️ Leave empty to use the default application URL'}
                        </p>
                      </div>

                      {/* Application URL (fallback) */}
                      <div className="space-y-2 pt-2 border-t border-white/5">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Application URL (Fallback)
                        </label>

                        <Input
                          value={formData.application_url}
                          onChange={(event) =>
                            handleFormChange(
                              'application_url',
                              event.target.value,
                            )
                          }
                          placeholder="https://example.com/apply"
                          className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm focus-visible:ring-2 focus-visible:ring-primary/50"
                        />

                        <p className="text-xs text-muted-foreground">
                          Used when no referral link is provided or when the referral
                          link is invalid.
                        </p>
                      </div>

                      {/* Preview of how it will work */}
                      {formData.referral_url && (
                        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 flex items-center gap-3">
                          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                            <Users className="h-4 w-4" />
                            Referral Tracking
                          </div>
                          <span className="text-xs text-muted-foreground">
                            Users will be directed to your referral link when applying
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              copyToClipboard(formData.referral_url)
                            }
                            className="h-8 px-3 rounded-xl text-xs ml-auto"
                          >
                            <Copy className="h-3.5 w-3.5 mr-1.5" />
                            Copy Link
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Skills (Keep existing) */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <ListChecks className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          Required Skills
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Skills candidates should have
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-2 p-4 rounded-2xl bg-background/60 border border-white/10 min-h-15 items-center">
                        {formData.required_skills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-xs font-semibold text-primary"
                          >
                            {skill}

                            <button
                              type="button"
                              onClick={() => removeSkill(skill)}
                              className="hover:text-destructive transition-colors ml-0.5 p-0.5 rounded-full hover:bg-primary/20"
                              aria-label={`Remove ${skill}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}

                        {formData.required_skills.length === 0 && (
                          <span className="text-xs text-muted-foreground italic">
                            No skills added yet
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Input
                          value={skillInput}
                          onChange={(event) =>
                            setSkillInput(event.target.value)
                          }
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault();
                              addSkill();
                            }
                          }}
                          placeholder="Add a skill..."
                          className="flex-1 h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm focus-visible:ring-2 focus-visible:ring-primary/50"
                        />

                        <Button
                          type="button"
                          variant="outline"
                          onClick={addSkill}
                          disabled={!skillInput.trim()}
                          className="h-12 px-6 rounded-2xl bg-background/60 border-white/10 font-semibold hover:bg-card shrink-0"
                        >
                          Add Skill
                        </Button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowSuggestions((previous) => !previous)}
                        className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                      >
                        {showSuggestions ? 'Hide' : 'Show'} suggested skills
                      </button>

                      {showSuggestions && (
                        <div className="flex flex-wrap gap-2 p-4 rounded-2xl bg-background/40 border border-white/5">
                          {SUGGESTED_SKILLS.map((skill) => {
                            const alreadyAdded =
                              formData.required_skills.includes(skill);

                            return (
                              <button
                                key={skill}
                                type="button"
                                onClick={() => addSuggestedSkill(skill)}
                                disabled={alreadyAdded}
                                className={cn(
                                  'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border',
                                  alreadyAdded
                                    ? 'bg-primary/20 text-primary border-primary/30 cursor-default opacity-60'
                                    : 'bg-background/60 border-white/10 hover:border-primary/40 hover:bg-primary/10',
                                )}
                              >
                                {skill}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Categories (Keep existing) */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <Tag className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          Categories
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Select categories for this job
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {featuredCategories.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                            Featured Categories
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {featuredCategories.map((category) => {
                              const selected =
                                formData.category_ids.includes(category.id);

                              return (
                                <button
                                  key={category.id}
                                  type="button"
                                  onClick={() => toggleCategory(category.id)}
                                  className={cn(
                                    'px-4 py-2 rounded-2xl text-sm font-medium transition-all border',
                                    selected
                                      ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/25'
                                      : 'bg-background/60 border-white/10 hover:border-primary/40 hover:bg-primary/10',
                                  )}
                                >
                                  {category.icon && (
                                    <span className="mr-1.5">{category.icon}</span>
                                  )}

                                  {category.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {otherCategories.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                            Other Categories
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {otherCategories.map((category) => {
                              const selected =
                                formData.category_ids.includes(category.id);

                              return (
                                <button
                                  key={category.id}
                                  type="button"
                                  onClick={() => toggleCategory(category.id)}
                                  className={cn(
                                    'px-4 py-2 rounded-2xl text-sm font-medium transition-all border',
                                    selected
                                      ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/25'
                                      : 'bg-background/60 border-white/10 hover:border-primary/40 hover:bg-primary/10',
                                  )}
                                >
                                  {category.icon && (
                                    <span className="mr-1.5">{category.icon}</span>
                                  )}

                                  {category.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {formErrors.category_ids && (
                        <p className="text-xs text-destructive flex items-center gap-1.5">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {formErrors.category_ids}
                        </p>
                      )}
                    </div>
                  </Card>

                  {/* Dates (Keep existing) */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <CalendarDays className="h-5 w-5" />
                      </span>

                      <div>
                        <h3 className="font-bold text-base md:text-lg">
                          Dates
                        </h3>

                        <p className="text-xs text-muted-foreground">
                          Set expiration and deadlines
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Expiration Date
                        </label>

                        <Input
                          type="date"
                          value={formData.expires_at ?? ''}
                          onChange={(event) =>
                            handleFormChange(
                              'expires_at',
                              event.target.value || null,
                            )
                          }
                          className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm focus-visible:ring-2 focus-visible:ring-primary/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          Application Deadline
                        </label>

                        <Input
                          type="date"
                          value={formData.application_deadline ?? ''}
                          onChange={(event) =>
                            handleFormChange(
                              'application_deadline',
                              event.target.value || null,
                            )
                          }
                          className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm focus-visible:ring-2 focus-visible:ring-primary/50"
                        />
                      </div>
                    </div>
                  </Card>
                </TabsContent>
              </Tabs>

              {/* ============================================
                  FORM ACTIONS
              ============================================ */}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/10 bg-card/40 backdrop-blur-xl p-6 rounded-3xl border shadow-xl">
                <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
                  <Badge
                    variant="outline"
                    className="text-xs px-3 py-1 rounded-full border-white/10"
                  >
                    <span
                      className={cn(
                        'inline-block w-2 h-2 rounded-full mr-2',
                        formProgress === 100
                          ? 'bg-emerald-500'
                          : 'bg-amber-500 animate-pulse',
                      )}
                    />

                    {formProgress}% complete
                  </Badge>

                  {formProgress === 100 && (
                    <Badge className="text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      <Check className="h-3.5 w-3.5 mr-1" />
                      Ready
                    </Badge>
                  )}

                  {isDirty && (
                    <Badge
                      variant="outline"
                      className="text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 border-amber-500/20"
                    >
                      Unsaved changes
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end flex-wrap">
                  <Link href="/admin/jobs">
                    <Button
                      type="button"
                      variant="ghost"
                      className="rounded-2xl h-12 px-5 font-semibold hover:bg-white/10"
                    >
                      Cancel
                    </Button>
                  </Link>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSaveDraft}
                    disabled={isSubmitting}
                    className="rounded-2xl h-12 px-5 font-semibold bg-background/60 border-white/10 hover:bg-card"
                  >
                    <Save className="h-4 w-4 mr-2 text-muted-foreground" />
                    Save Draft
                  </Button>

                  <Button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      formProgress < 60 ||
                      isSlugValid === false
                    }
                    className="rounded-2xl h-12 px-7 font-bold bg-linear-to-r from-primary via-sky-600 to-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Creating Job...
                      </>
                    ) : (
                      <>
                        <Rocket className="h-4 w-4 mr-2" />

                        {formData.status === 'published'
                          ? 'Publish Job Now'
                          : formData.status === 'pending'
                            ? 'Submit for Review'
                            : formData.status === 'archived'
                              ? 'Create Archived Job'
                              : 'Save as Draft'}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// ERROR BOUNDARY
// ============================================

export default function NewJobPage() {
  return (
    <ErrorBoundary
      variant="default"
      showReport
    >
      <NewJobPageContent />
    </ErrorBoundary>
  );
}
