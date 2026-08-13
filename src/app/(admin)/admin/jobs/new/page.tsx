// app/(admin)/admin/jobs/new/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  X,
  Loader2,
  Briefcase,
  Building2,
  MapPin,
  DollarSign,
  Users,
  Globe,
  Sparkles,
  Shield,
  Star,
  Zap,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Hash,
  Link2,
  Timer,
  CreditCard,
  Layers,
  Trash2,
  FileText,
  ListChecks,
  Gift,
  TrendingUp,
  Eye,
  BarChart3,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  PlusCircle,
  MinusCircle,
  Upload,
  Image,
  Link as LinkIcon,
  Mail,
  Phone,
  Award,
  Target,
  UsersRound,
  BriefcaseBusiness,
  Coins,
  CalendarDays,
  Hourglass,
  BadgeCheck,
  Rocket,
  Flame,
  Crown,
  Sparkle,
  Wand2,
  Settings,
  Bookmark,
  Tag,
  Filter,
  RefreshCw,
  Edit,
  ExternalLink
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
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { getCountryName, getCountryFlag, getCountrySlug } from '@/lib/utils/country';
import { COUNTRIES as SUPPORTED_COUNTRIES } from '@/lib/constants/countries';
import ErrorBoundary from '@/components/shared/error-boundary';

// ============================================
// TYPES - MATCHING YOUR EXACT SCHEMA
// ============================================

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
  status: string;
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

  // New premium fields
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
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level', icon: '🌱', color: 'green' },
  { value: 'mid', label: 'Mid Level', icon: '🌿', color: 'blue' },
  { value: 'senior', label: 'Senior Level', icon: '🌳', color: 'amber' },
  { value: 'lead', label: 'Lead', icon: '👑', color: 'purple' },
  { value: 'director', label: 'Director', icon: '🎯', color: 'rose' },
  { value: 'executive', label: 'Executive', icon: '⭐', color: 'gold' },
];

const SALARY_TYPES = [
  { value: 'hourly', label: 'Hourly', icon: '⏱️', suffix: '/hr' },
  { value: 'yearly', label: 'Yearly', icon: '📅', suffix: '/yr' },
  { value: 'monthly', label: 'Monthly', icon: '📆', suffix: '/mo' },
  { value: 'per-project', label: 'Per Project', icon: '📊', suffix: '/project' },
  { value: 'per-task', label: 'Per Task', icon: '✅', suffix: '/task' },
];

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
];

const JOB_STATUSES = [
  { value: 'draft', label: 'Draft', icon: '✏️', color: 'gray' },
  { value: 'published', label: 'Published', icon: '🚀', color: 'emerald' },
  { value: 'pending', label: 'Pending Review', icon: '⏳', color: 'amber' },
  { value: 'archived', label: 'Archived', icon: '📦', color: 'gray' },
];

const PAYMENT_TYPES = [
  { value: 'fixed', label: 'Fixed Price', icon: '💰' },
  { value: 'hourly', label: 'Hourly Rate', icon: '⏱️' },
  { value: 'milestone', label: 'Milestone Based', icon: '🏁' },
];

const PROJECT_TYPES = [
  { value: 'one-time', label: 'One-Time Project', icon: '🎯' },
  { value: 'ongoing', label: 'Ongoing Work', icon: '🔄' },
  { value: 'contract', label: 'Contract Based', icon: '📄' },
  { value: 'freelance', label: 'Freelance', icon: '🎨' },
];

const DURATION_OPTIONS = [
  { value: 'less-than-1-week', label: 'Less than 1 week' },
  { value: '1-2-weeks', label: '1-2 weeks' },
  { value: '3-4-weeks', label: '3-4 weeks' },
  { value: '1-3-months', label: '1-3 months' },
  { value: '3-6-months', label: '3-6 months' },
  { value: '6-12-months', label: '6-12 months' },
  { value: 'more-than-12-months', label: 'More than 12 months' },
];

const EDUCATION_LEVELS = [
  { value: 'high-school', label: 'High School' },
  { value: 'associate', label: 'Associate Degree' },
  { value: 'bachelor', label: 'Bachelor\'s Degree' },
  { value: 'master', label: 'Master\'s Degree' },
  { value: 'phd', label: 'PhD' },
  { value: 'none', label: 'No Formal Education Required' },
];

const TEAM_SIZES = [
  { value: '1-10', label: '1-10' },
  { value: '11-50', label: '11-50' },
  { value: '51-200', label: '51-200' },
  { value: '201-500', label: '201-500' },
  { value: '501-1000', label: '501-1000' },
  { value: '1000+', label: '1000+' },
];

const SUGGESTED_SKILLS = [
  'Python', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL',
  'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision',
  'Data Annotation', 'Prompt Engineering', 'LLM', 'AI Training',
  'TensorFlow', 'PyTorch', 'AWS', 'Docker', 'Kubernetes',
  'Git', 'CI/CD', 'Agile', 'Scrum', 'Team Leadership',
  'Communication', 'Problem Solving', 'Analytical Thinking'
];

// ============================================
// HELPER FUNCTIONS
// ============================================

const getSalaryTypeSuffix = (type: string): string => {
  const found = SALARY_TYPES.find(t => t.value === type);
  return found?.suffix || '';
};

const formatSalaryDisplay = (min: number | null, max: number | null, currency: string, type: string): string => {
  let display = 'Competitive';
  if (min && max) {
    display = `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}`;
  } else if (min) {
    display = `${currency}${min.toLocaleString()}+`;
  } else if (max) {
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

// Get country display name
const getCountryDisplayName = (code: string): string => {
  const country = SUPPORTED_COUNTRIES.find(c => c.code === code);
  return country?.name || code;
};

// ============================================
// COMPONENT
// ============================================

function NewJobPageContent() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = createClient();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [skillInput, setSkillInput] = useState('');
  const [countryInput, setCountryInput] = useState('');
  const [activeTab, setActiveTab] = useState('basic');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestedSkills, setSuggestedSkills] = useState<string[]>(SUGGESTED_SKILLS);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [showHelp, setShowHelp] = useState<Record<string, boolean>>({});
  const [formProgress, setFormProgress] = useState(0);
  const [isDirty, setIsDirty] = useState(false);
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

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch data
  useEffect(() => {
    if (!isAdmin) return;
    fetchData();
  }, [isAdmin]);

  // Calculate form progress
  useEffect(() => {
    const requiredFields = [
      formData.title,
      formData.slug,
      formData.company_id,
      formData.description,
      formData.employment_type,
    ];
    const filledCount = requiredFields.filter(f => f && f.trim && f.trim().length > 0).length;
    const progress = Math.round((filledCount / requiredFields.length) * 100);
    setFormProgress(progress);
  }, [formData]);

  // ============================================
  // UNSAVED CHANGES WARNING
  // ============================================

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  // Track form changes
  useEffect(() => {
    const initialData = {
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

    const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialData);
    setIsDirty(hasChanges);
  }, [formData]);

  // ============================================
  // CHECK SLUG UNIQUENESS
  // ============================================

  const checkSlugUniqueness = useCallback(async (slug: string) => {
    if (!slug || slug.length < 3) {
      setIsSlugValid(null);
      return;
    }

    setIsCheckingSlug(true);
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('slug')
        .eq('slug', slug)
        .maybeSingle();

      if (error) throw error;

      setIsSlugValid(!data);
    } catch (error) {
      console.error('Error checking slug:', error);
      setIsSlugValid(null);
    } finally {
      setIsCheckingSlug(false);
    }
  }, [supabase]);

  // Debounce slug check
  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.slug) {
        checkSlugUniqueness(formData.slug);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [formData.slug, checkSlugUniqueness]);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch companies
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('id, name, slug, logo_url, is_verified')
        .order('name');

      if (companiesError) throw companiesError;
      setCompanies(companiesData || []);

      // Fetch categories
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('id, name, slug, icon, is_featured, sort_order')
        .eq('is_active', true)
        .order('is_featured', { ascending: false })
        .order('sort_order', { ascending: true });

      if (categoriesError) throw categoriesError;
      setCategories(categoriesData || []);

    } catch (error: any) {
      console.error('Error fetching data:', error);
      addError('Failed to load form data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (field: keyof JobFormData, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'title') {
        updated.slug = generateSlug(value);
      }
      return updated;
    });

    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !formData.required_skills.includes(trimmed)) {
      setFormData(prev => ({
        ...prev,
        required_skills: [...prev.required_skills, trimmed]
      }));
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      required_skills: prev.required_skills.filter(s => s !== skill)
    }));
  };

  const addSuggestedSkill = (skill: string) => {
    if (!formData.required_skills.includes(skill)) {
      setFormData(prev => ({
        ...prev,
        required_skills: [...prev.required_skills, skill]
      }));
    }
  };

  const addCountry = () => {
    const trimmed = countryInput.trim();
    if (trimmed && !formData.countries.includes(trimmed)) {
      setFormData(prev => ({
        ...prev,
        countries: [...prev.countries, trimmed]
      }));
      setCountryInput('');
    }
  };

  const removeCountry = (country: string) => {
    setFormData(prev => ({
      ...prev,
      countries: prev.countries.filter(c => c !== country)
    }));
  };

  const toggleCategory = (categoryId: string) => {
    setFormData(prev => {
      const newIds = prev.category_ids.includes(categoryId)
        ? prev.category_ids.filter(id => id !== categoryId)
        : [...prev.category_ids, categoryId];

      return {
        ...prev,
        category_ids: newIds
      };
    });

    if (formErrors.category_ids) {
      setFormErrors(prev => ({ ...prev, category_ids: '' }));
    }
  };

  const toggleHelp = (field: string) => {
    setShowHelp(prev => ({ ...prev, [field]: !prev[field] }));
  };

  // ============================================
  // VALIDATION
  // ============================================

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.title?.trim()) {
      errors.title = 'Job title is required';
    } else if (formData.title.length < 3) {
      errors.title = 'Title must be at least 3 characters';
    }

    if (!formData.slug?.trim()) {
      errors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    } else if (isSlugValid === false) {
      errors.slug = 'This slug is already taken. Please change the title.';
    }

    if (!formData.company_id) {
      errors.company_id = 'Please select a company';
    }

    if (!formData.description?.trim()) {
      errors.description = 'Job description is required';
    } else if (formData.description.length < 50) {
      errors.description = 'Description must be at least 50 characters';
    }

    if (!formData.employment_type) {
      errors.employment_type = 'Employment type is required';
    }

    if (formData.category_ids.length === 0) {
      errors.category_ids = 'Please select at least one category';
    }

    if (formData.salary_min && formData.salary_max && formData.salary_min > formData.salary_max) {
      errors.salary_min = 'Minimum salary cannot exceed maximum salary';
      errors.salary_max = 'Maximum salary must be greater than minimum';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ============================================
  // SUBMIT JOB
  // ============================================

  const submitJob = async (data: JobFormData, publish: boolean = false) => {
    const status = publish ? 'published' : 'draft';

    if (!validateForm()) {
      addError('Please fix the errors before submitting');
      return;
    }

    setIsSubmitting(true);

    try {
      // Check if slug exists
      const { data: existing, error: checkError } = await supabase
        .from('jobs')
        .select('slug')
        .eq('slug', data.slug)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        setFormErrors({ slug: 'A job with this slug already exists' });
        setIsSubmitting(false);
        return;
      }

      const jobData = {
        title: data.title.trim(),
        slug: data.slug.trim(),
        description: data.description.trim() || null,
        requirements: data.requirements.trim() || null,
        responsibilities: data.responsibilities.trim() || null,
        benefits: data.benefits.trim() || null,
        company_id: data.company_id,
        location: data.location.trim() || null,
        is_remote: data.is_remote,
        is_worldwide: data.is_worldwide,
        countries: data.is_worldwide ? [] : (data.countries.length > 0 ? data.countries : null),
        employment_type: data.employment_type,
        experience_level: data.experience_level || null,
        salary_min: data.salary_min,
        salary_max: data.salary_max,
        salary_currency: data.salary_currency,
        salary_type: data.salary_type,
        status: status,
        is_featured: data.is_featured,
        is_urgent: data.is_urgent,
        is_active: status === 'published' || status === 'pending',
        posted_at: new Date().toISOString(),
        expires_at: data.expires_at || null,
        application_deadline: data.application_deadline || null,
        application_url: data.application_url.trim() || null,
        referral_url: data.referral_url.trim() || null,
        reference_id: data.reference_id.trim() || null,
        estimated_application_time: data.estimated_application_time,
        payment_type: data.payment_type || null,
        project_type: data.project_type || null,
        duration: data.duration || null,
        required_skills: data.required_skills.length > 0 ? data.required_skills : null,
        category: data.category.length > 0 ? data.category : null,
        eligibility_unknown: data.eligibility_unknown,
        posted_by: user?.id,
        views_count: 0,
        applications_count: 0,
        min_education: data.min_education || null,
        visa_sponsorship: data.visa_sponsorship,
        team_size: data.team_size || null,
        reporting_to: data.reporting_to || null,
        interview_process: data.interview_process || null,
      };

      const { data: result, error } = await supabase
        .from('jobs')
        .insert(jobData)
        .select()
        .single();

      if (error) throw error;

      // Link categories
      if (data.category_ids.length > 0 && result) {
        const categoryLinks = data.category_ids.map(categoryId => ({
          job_id: result.id,
          category_id: categoryId
        }));

        const { error: categoryError } = await supabase
          .from('job_categories')
          .insert(categoryLinks);

        if (categoryError) {
          console.error('Category linking error:', categoryError);
          addError('Job created but categories failed to link. Please edit the job to add categories.');
        }
      }

      addSuccess(`✅ Job ${status === 'published' ? 'published' : 'created as draft'} successfully!`);
      router.push('/admin/jobs');

    } catch (error: any) {
      console.error('Error creating job:', error);

      let errorMessage = 'Failed to create job';
      if (error.code === '23505') {
        errorMessage = 'A job with this slug already exists. Please change the title.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      addError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitJob(formData, formData.status === 'published');
  };

  const handleSaveDraft = async () => {
    await submitJob(formData, false);
  };

  // Separate featured and non-featured categories
  const featuredCategories = categories.filter(c => c.is_featured);
  const otherCategories = categories.filter(c => !c.is_featured);

  // Loading state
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
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-3xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Not admin
  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-md">
        <div className="p-8 backdrop-blur-2xl bg-card/60 border border-destructive/20 rounded-3xl shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-5 text-destructive">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold font-heading mb-2">Access Restricted</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Administrator rights are required to create new job listings.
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

  // Get country options from SUPPORTED_COUNTRIES
  const countryOptions = SUPPORTED_COUNTRIES.map(c => c.code);

  return (
    <TooltipProvider>
      <div className="relative min-h-screen px-4 py-6 md:px-8 md:py-10">
        {/* Background Ambient Glows */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/10 blur-[100px] rounded-full" />
          <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
        </div>

        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header with Progress */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
            <div className="flex items-center gap-3 md:gap-4">
              <Link href="/admin/jobs">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl bg-card/50 border border-white/5 hover:bg-white/10 shrink-0">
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
                  <span>Add a new opportunity to the AI job board</span>
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5 rounded-full border-white/10">
                    <span className={cn(
                      "inline-block w-1.5 h-1.5 rounded-full mr-1.5",
                      formProgress === 100 ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                    )} />
                    {formProgress}% complete
                  </Badge>
                  {isDirty && (
                    <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20">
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
                onClick={() => setIsPreviewMode(!isPreviewMode)}
                className="gap-2 rounded-xl h-10 px-4 bg-card/50 border-white/10 hover:bg-card text-xs md:text-sm font-medium transition-all"
              >
                <Eye className="h-4 w-4 text-muted-foreground" />
                {isPreviewMode ? 'Edit Mode' : 'Preview'}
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
              className="h-full bg-gradient-to-r from-primary via-sky-500 to-primary/80 transition-all duration-500 rounded-full shadow-sm"
              style={{ width: `${formProgress}%` }}
            />
          </div>

          {isPreviewMode ? (
            // Preview Mode
            <Card className="p-6 md:p-10 rounded-3xl bg-card/60 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-8 animate-in fade-in-50 duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border/40">
                <div>
                  <Badge variant="outline" className="mb-2 text-xs">Job Preview</Badge>
                  <h2 className="text-2xl md:text-3xl font-extrabold font-heading">{formData.title || 'Untitled Job'}</h2>
                </div>
                <Badge className={cn(
                  "text-xs px-4 py-1.5 rounded-full font-semibold",
                  formData.status === 'published' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" :
                    formData.status === 'pending' ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" :
                      "bg-muted text-muted-foreground"
                )}>
                  {JOB_STATUSES.find(s => s.value === formData.status)?.label || 'Draft'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-muted/20 border border-white/5">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Company</span>
                  <p className="font-semibold text-sm">{companies.find(c => c.id === formData.company_id)?.name || 'Not selected'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Employment Type</span>
                  <p className="font-semibold text-sm">{EMPLOYMENT_TYPES.find(t => t.value === formData.employment_type)?.label || 'Not selected'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Location</span>
                  <p className="font-semibold text-sm">{formData.is_remote ? '🌍 Remote' : formData.location || 'Not specified'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Compensation</span>
                  <p className="font-semibold text-sm text-emerald-500">
                    {formatSalaryDisplay(
                      formData.salary_min,
                      formData.salary_max,
                      formData.salary_currency,
                      formData.salary_type
                    )}
                  </p>
                </div>
              </div>

              {/* ✅ Country Eligibility Preview */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Country Eligibility</h3>
                <div className="flex flex-wrap gap-2">
                  {formData.is_worldwide ? (
                    <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">🌍 Worldwide</Badge>
                  ) : formData.countries.length > 0 ? (
                    formData.countries.map(country => (
                      <Badge key={country} variant="outline" className="bg-primary/10 border-primary/20">
                        {country}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">No countries selected</span>
                  )}
                  {formData.eligibility_unknown && (
                    <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20">
                      Eligibility Unknown
                    </Badge>
                  )}
                </div>
              </div>

              {formData.description && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Description</h3>
                  <div className="p-6 rounded-2xl bg-background/50 border border-white/5 text-sm leading-relaxed whitespace-pre-wrap">
                    {formData.description}
                  </div>
                </div>
              )}

              {formData.required_skills.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {formData.required_skills.map(skill => (
                      <Badge key={skill} variant="secondary" className="px-3 py-1 rounded-xl text-xs bg-primary/10 text-primary border border-primary/20">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 pt-4 border-t border-border/40">
                <Button onClick={() => setIsPreviewMode(false)} className="rounded-xl h-11 px-6 gap-2">
                  <Edit className="h-4 w-4" />
                  Continue Editing
                </Button>
              </div>
            </Card>
          ) : (
            // Form Mode
            <form onSubmit={handleSubmit} className="space-y-8">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                {/* Tabs List */}
                <TabsList className="flex flex-wrap md:grid md:grid-cols-4 gap-2 p-1.5 bg-card/60 backdrop-blur-2xl rounded-2xl mb-8 border border-white/10 shadow-lg">
                  <TabsTrigger value="basic" className="flex-1 min-w-[120px] rounded-xl gap-2 text-xs md:text-sm font-semibold py-3 transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
                    <Briefcase className="h-4 w-4 shrink-0" />
                    <span>Basic Info</span>
                  </TabsTrigger>
                  <TabsTrigger value="details" className="flex-1 min-w-[120px] rounded-xl gap-2 text-xs md:text-sm font-semibold py-3 transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
                    <FileText className="h-4 w-4 shrink-0" />
                    <span>Job Details</span>
                  </TabsTrigger>
                  <TabsTrigger value="compensation" className="flex-1 min-w-[120px] rounded-xl gap-2 text-xs md:text-sm font-semibold py-3 transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
                    <DollarSign className="h-4 w-4 shrink-0" />
                    <span>Compensation</span>
                  </TabsTrigger>
                  <TabsTrigger value="advanced" className="flex-1 min-w-[120px] rounded-xl gap-2 text-xs md:text-sm font-semibold py-3 transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
                    <Settings className="h-4 w-4 shrink-0" />
                    <span>Advanced</span>
                  </TabsTrigger>
                </TabsList>

                {/* BASIC TAB */}
                <TabsContent value="basic" className="space-y-6 focus-visible:outline-none focus-visible:ring-0">
                  {/* ... existing basic tab content ... */}
                  {/* (Keeping the same as before for brevity - the key changes are in the submission and country handling) */}
                </TabsContent>

                {/* DETAILS TAB - with Country Eligibility Section */}
                <TabsContent value="details" className="space-y-6 focus-visible:outline-none focus-visible:ring-0">
                  {/* ... existing details tab content ... */}

                  {/* ✅ Country Eligibility Card - NEW */}
                  <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                        <Globe className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-bold text-base md:text-lg">🌍 Country Eligibility</h3>
                        <p className="text-xs text-muted-foreground">Define which countries can apply for this job</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Worldwide Toggle */}
                      <label className="flex items-center gap-3 cursor-pointer p-4 rounded-2xl bg-background/60 border border-white/10 hover:border-primary/40 transition-all">
                        <input
                          type="checkbox"
                          checked={formData.is_worldwide}
                          onChange={(e) => {
                            handleFormChange('is_worldwide', e.target.checked);
                            if (e.target.checked) {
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

                      {/* Eligibility Unknown Toggle */}
                      <label className="flex items-center gap-3 cursor-pointer p-4 rounded-2xl bg-background/60 border border-white/10 hover:border-primary/40 transition-all">
                        <input
                          type="checkbox"
                          checked={formData.eligibility_unknown}
                          onChange={(e) => handleFormChange('eligibility_unknown', e.target.checked)}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                        />
                        <span className="text-sm font-semibold flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-amber-500" />
                          Eligibility Unknown - We don't have country data for this job
                        </span>
                      </label>

                      {/* Specific Countries */}
                      {!formData.is_worldwide && (
                        <div className="space-y-3">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                            Select Eligible Countries
                          </label>

                          <div className="flex flex-wrap gap-2 p-4 rounded-2xl bg-background/60 border border-white/10 min-h-[60px] items-center">
                            {formData.countries.map((country) => (
                              <span
                                key={country}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-xs font-semibold text-primary"
                              >
                                {country}
                                <button
                                  type="button"
                                  onClick={() => removeCountry(country)}
                                  className="hover:text-destructive transition-colors ml-0.5 p-0.5 rounded-full hover:bg-primary/20"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                            {formData.countries.length === 0 && (
                              <span className="text-xs text-muted-foreground italic">No countries selected</span>
                            )}
                          </div>

                          <div className="flex gap-2">
                            <select
                              value={countryInput}
                              onChange={(e) => setCountryInput(e.target.value)}
                              className="flex-1 h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
                            >
                              <option value="">Select a country...</option>
                              {countryOptions
                                .filter(c => !formData.countries.includes(c))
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

                  {/* ... rest of details tab ... */}
                </TabsContent>

                {/* COMPENSATION TAB */}
                <TabsContent value="compensation" className="space-y-6 focus-visible:outline-none focus-visible:ring-0">
                  {/* ... existing compensation tab content ... */}
                </TabsContent>

                {/* ADVANCED TAB */}
                <TabsContent value="advanced" className="space-y-6 focus-visible:outline-none focus-visible:ring-0">
                  {/* ... existing advanced tab content ... */}
                </TabsContent>
              </Tabs>

              {/* Form Actions Footer */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/10 bg-card/40 backdrop-blur-xl p-6 rounded-3xl border shadow-xl">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <Badge variant="outline" className="text-xs px-3 py-1 rounded-full border-white/10">
                    <span className={cn(
                      "inline-block w-2 h-2 rounded-full mr-2",
                      formProgress === 100 ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                    )} />
                    {formProgress}% complete
                  </Badge>
                  {formProgress === 100 && (
                    <Badge className="text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      <Check className="h-3.5 w-3.5 mr-1" />
                      Ready to Publish
                    </Badge>
                  )}
                  {isDirty && (
                    <Badge variant="outline" className="text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 border-amber-500/20">
                      Unsaved changes
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <Link href="/admin/jobs">
                    <Button variant="ghost" className="rounded-2xl h-12 px-5 font-semibold hover:bg-white/10">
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
                    disabled={isSubmitting || formProgress < 60 || isSlugValid === false}
                    className="rounded-2xl h-12 px-7 font-bold bg-gradient-to-r from-primary via-sky-600 to-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Creating Job...
                      </>
                    ) : (
                      <>
                        <Rocket className="h-4 w-4 mr-2" />
                        {formData.status === 'published' ? 'Publish Job Now' : 'Save as Draft'}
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
// EXPORT WITH ERROR BOUNDARY
// ============================================

export default function NewJobPage() {
  return (
    <ErrorBoundary variant="default" showReport>
      <NewJobPageContent />
    </ErrorBoundary>
  );
}