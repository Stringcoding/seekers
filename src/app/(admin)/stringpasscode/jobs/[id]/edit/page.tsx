// src/app/(admin)/admin/jobs/[id]/edit/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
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
  Zap as ZapIcon,
  Settings,
  Bookmark,
  Tag,
  Filter,
  RefreshCw,
  Edit,
  ExternalLink,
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
// SUPABASE CLIENT (Stable - outside component)
// ============================================

const supabase = createClient();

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
  parent_id: string | null;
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
  eligibility_unknown: boolean;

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

  // Premium fields
  job_type: string;
  min_education: string;
  visa_sponsorship: boolean;
  team_size: string;
  reporting_to: string;
  interview_process: string;
}

// ============================================
// CONSTANTS (Same as Create Page)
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
  { value: 'bachelor', label: "Bachelor's Degree" },
  { value: 'master', label: "Master's Degree" },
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

const getCountryDisplayName = (code: string): string => {
  const country = SUPPORTED_COUNTRIES.find(c => c.code === code);
  return country?.name || code;
};

// ============================================
// COMPONENT
// ============================================

function EditJobPageContent() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [skillInput, setSkillInput] = useState('');
  const [countryInput, setCountryInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showHelp, setShowHelp] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState('basic');
  const [originalJob, setOriginalJob] = useState<JobFormData | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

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
    eligibility_unknown: false,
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
    job_type: '',
    min_education: '',
    visa_sponsorship: false,
    team_size: '',
    reporting_to: '',
    interview_process: '',
  });

  // ============================================
  // DERIVED VALUES
  // ============================================

  const formProgress = useMemo(() => {
    const requiredFields = [
      formData.title,
      formData.slug,
      formData.company_id,
      formData.description,
      formData.employment_type,
    ];
    const filledCount = requiredFields.filter(f => f && f.trim && f.trim().length > 0).length;
    return Math.round((filledCount / requiredFields.length) * 100);
  }, [formData.title, formData.slug, formData.company_id, formData.description, formData.employment_type]);

  const isDirty = useMemo(() => {
    if (!originalJob) return false;
    return JSON.stringify(formData) !== JSON.stringify(originalJob);
  }, [formData, originalJob]);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    try {
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select(`
          *,
          companies (
            id,
            name,
            slug,
            logo_url,
            is_verified
          )
        `)
        .eq('id', jobId)
        .single();

      if (jobError) throw jobError;

      const { data: jobCategories, error: catError } = await supabase
        .from('job_categories')
        .select('category_id')
        .eq('job_id', jobId);

      if (catError) throw catError;

      const categoryIds = jobCategories?.map((item: any) => item.category_id) || [];

      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('id, name, slug, logo_url, is_verified')
        .order('name');

      if (companiesError) throw companiesError;
      setCompanies(companiesData || []);

      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('id, name, slug, icon, parent_id, is_featured, sort_order')
        .eq('is_active', true)
        .order('is_featured', { ascending: false })
        .order('sort_order', { ascending: true });

      if (categoriesError) throw categoriesError;
      setCategories(categoriesData || []);

      const populatedData: JobFormData = {
        title: jobData.title || '',
        slug: jobData.slug || '',
        description: jobData.description || '',
        requirements: jobData.requirements || '',
        responsibilities: jobData.responsibilities || '',
        benefits: jobData.benefits || '',
        company_id: jobData.company_id || '',
        location: jobData.location || '',
        is_remote: jobData.is_remote !== undefined ? jobData.is_remote : true,
        is_worldwide: jobData.is_worldwide || false,
        countries: jobData.countries || [],
        eligibility_unknown: jobData.eligibility_unknown || false,
        employment_type: jobData.employment_type || 'contract',
        experience_level: jobData.experience_level || '',
        salary_min: jobData.salary_min,
        salary_max: jobData.salary_max,
        salary_currency: jobData.salary_currency || 'USD',
        salary_type: jobData.salary_type || 'hourly',
        status: jobData.status || 'draft',
        is_featured: jobData.is_featured || false,
        is_urgent: jobData.is_urgent || false,
        expires_at: jobData.expires_at || null,
        application_deadline: jobData.application_deadline || null,
        application_url: jobData.application_url || '',
        referral_url: jobData.referral_url || '',
        reference_id: jobData.reference_id || '',
        estimated_application_time: jobData.estimated_application_time || null,
        payment_type: jobData.payment_type || 'fixed',
        project_type: jobData.project_type || 'one-time',
        duration: jobData.duration || '',
        required_skills: jobData.required_skills || [],
        category: jobData.category || [],
        category_ids: categoryIds,
        job_type: jobData.job_type || '',
        min_education: jobData.min_education || '',
        visa_sponsorship: jobData.visa_sponsorship || false,
        team_size: jobData.team_size || '',
        reporting_to: jobData.reporting_to || '',
        interview_process: jobData.interview_process || '',
      };

      setFormData(populatedData);
      setOriginalJob(populatedData);

    } catch (error: any) {
      console.error('Error fetching job data:', error);
      addError('Failed to load job data');
      router.push('/admin/jobs');
    } finally {
      setIsLoading(false);
    }
  }, [jobId, addError, router]);

  // ============================================
  // EFFECTS
  // ============================================

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (!isAdmin || !jobId || hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    fetchData();
  }, [isAdmin, jobId, fetchData]);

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

  // ============================================
  // COPY TO CLIPBOARD
  // ============================================

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      addSuccess('Link copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy:', error);
      addError('Failed to copy link');
    }
  }, [addSuccess, addError]);

  // ============================================
  // FORM HANDLING
  // ============================================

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

    if (!formData.is_worldwide && formData.countries.length === 0) {
      errors.countries = 'Please select at least one country or mark as worldwide';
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      addError('Please fix the errors before submitting');
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: existingJob } = await supabase
        .from('jobs')
        .select('id, slug')
        .eq('slug', formData.slug)
        .neq('id', jobId)
        .maybeSingle();

      if (existingJob) {
        addError('A job with this slug already exists. Please change the title.');
        setIsSubmitting(false);
        return;
      }

      const updateData = {
        title: formData.title.trim(),
        slug: formData.slug.trim(),
        description: formData.description.trim() || null,
        requirements: formData.requirements.trim() || null,
        responsibilities: formData.responsibilities.trim() || null,
        benefits: formData.benefits.trim() || null,
        company_id: formData.company_id,
        location: formData.location.trim() || null,
        is_remote: formData.is_remote,
        is_worldwide: formData.is_worldwide,
        countries: formData.is_worldwide ? [] : (formData.countries.length > 0 ? formData.countries : null),
        eligibility_unknown: formData.eligibility_unknown,
        employment_type: formData.employment_type,
        experience_level: formData.experience_level || null,
        salary_min: formData.salary_min,
        salary_max: formData.salary_max,
        salary_currency: formData.salary_currency,
        salary_type: formData.salary_type,
        status: formData.status,
        is_featured: formData.is_featured,
        is_urgent: formData.is_urgent,
        is_active: formData.status === 'published' || formData.status === 'pending',
        expires_at: formData.expires_at || null,
        application_deadline: formData.application_deadline || null,
        application_url: formData.application_url.trim() || null,
        referral_url: formData.referral_url.trim() || null,
        reference_id: formData.reference_id.trim() || null,
        estimated_application_time: formData.estimated_application_time,
        payment_type: formData.payment_type || null,
        project_type: formData.project_type || null,
        duration: formData.duration || null,
        required_skills: formData.required_skills.length > 0 ? formData.required_skills : null,
        category: formData.category.length > 0 ? formData.category : null,
        job_type: formData.job_type || null,
        min_education: formData.min_education || null,
        visa_sponsorship: formData.visa_sponsorship,
        team_size: formData.team_size || null,
        reporting_to: formData.reporting_to || null,
        interview_process: formData.interview_process || null,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('jobs')
        .update(updateData)
        .eq('id', jobId);

      if (error) throw error;

      await supabase
        .from('job_categories')
        .delete()
        .eq('job_id', jobId);

      if (formData.category_ids.length > 0) {
        const categoryLinks = formData.category_ids.map(categoryId => ({
          job_id: jobId,
          category_id: categoryId
        }));

        const { error: categoryError } = await supabase
          .from('job_categories')
          .insert(categoryLinks);

        if (categoryError) {
          console.error('Category linking error:', categoryError);
          addError('Job updated but categories failed to link.');
        }
      }

      addSuccess('✅ Job updated successfully!');
      router.push('/admin/jobs');

    } catch (error: any) {
      console.error('Error updating job:', error);

      let errorMessage = 'Failed to update job';
      if (error.code === '23505') {
        errorMessage = 'A job with this slug already exists.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      addError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('jobs')
        .delete()
        .eq('id', jobId);

      if (error) throw error;

      addSuccess('Job deleted successfully');
      router.push('/admin/jobs');
    } catch (error: any) {
      console.error('Error deleting job:', error);
      addError('Failed to delete job');
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  // ============================================
  // UI HELPERS
  // ============================================

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'published': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      'draft': 'bg-muted/50 text-muted-foreground border-border/50',
      'pending': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
      'archived': 'bg-muted/50 text-muted-foreground border-border/50',
    };
    return colors[status] || 'bg-muted/50 text-muted-foreground border-border/50';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'published': 'Published',
      'draft': 'Draft',
      'pending': 'Pending',
      'archived': 'Archived',
    };
    return labels[status] || status;
  };

  const featuredCategories = categories.filter(c => c.is_featured);
  const otherCategories = categories.filter(c => !c.is_featured);
  const countryOptions = SUPPORTED_COUNTRIES.map(c => c.code);

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-48" />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-96 rounded-2xl" />
              <Skeleton className="h-64 rounded-2xl" />
            </div>
            <div className="space-y-6">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-2xl" />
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
        <div className="p-8 backdrop-blur-xl bg-card/40 border border-destructive/20 rounded-3xl shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-5 text-destructive">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold font-heading mb-2">Access Restricted</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Administrator rights are required to edit job listings.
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
      <div className="relative min-h-screen p-4 md:p-8">
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-150 h-75 bg-primary/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-1/3 right-10 w-100 h-100 bg-sky-500/10 blur-[100px] rounded-full" />
          <div className="absolute top-1/2 left-10 w-75 h-75 bg-purple-500/5 blur-[80px] rounded-full" />
        </div>

        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link href="/admin/jobs">
                <Button variant="ghost" size="icon" className="rounded-xl hover:bg-white/10">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold font-heading tracking-tight flex items-center gap-2">
                  <Sparkles className="h-6 w-6 text-primary" />
                  Edit Job
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-2">
                  <span>Update job listing details</span>
                  <Badge variant="outline" className="text-[10px]">
                    <span className={cn(
                      "inline-block w-1.5 h-1.5 rounded-full mr-1",
                      formProgress === 100 ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                    )} />
                    {formProgress}% complete
                  </Badge>
                  {isDirty && (
                    <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-500">
                      Unsaved changes
                    </Badge>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsPreviewMode(!isPreviewMode)}
                className="gap-2 rounded-xl"
              >
                <Eye className="h-4 w-4" />
                {isPreviewMode ? 'Edit' : 'Preview'}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setShowDeleteDialog(true)}
                className="gap-2 rounded-xl"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-muted/30 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full transition-all duration-500 rounded-full",
                formProgress === 100
                  ? "bg-linear-to-r from-emerald-500 to-emerald-400"
                  : "bg-linear-to-r from-primary to-primary/70"
              )}
              style={{ width: `${formProgress}%` }}
            />
          </div>

          {isPreviewMode ? (
            // PREVIEW MODE
            <Card className="p-8 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">{formData.title || 'Untitled Job'}</h2>
                  <Badge className={cn(
                    "text-sm px-4 py-1.5",
                    getStatusColor(formData.status)
                  )}>
                    {getStatusLabel(formData.status)}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Company</p>
                    <p className="font-medium">{companies.find(c => c.id === formData.company_id)?.name || 'Not selected'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Employment Type</p>
                    <p className="font-medium">{EMPLOYMENT_TYPES.find(t => t.value === formData.employment_type)?.label || 'Not selected'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-medium">{formData.is_remote ? '🌍 Remote' : formData.location || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Salary</p>
                    <p className="font-medium">
                      {formatSalaryDisplay(
                        formData.salary_min,
                        formData.salary_max,
                        formData.salary_currency,
                        formData.salary_type
                      )}
                    </p>
                  </div>
                  {formData.experience_level && (
                    <div>
                      <p className="text-sm text-muted-foreground">Experience</p>
                      <p className="font-medium">{EXPERIENCE_LEVELS.find(l => l.value === formData.experience_level)?.label}</p>
                    </div>
                  )}
                  {formData.visa_sponsorship && (
                    <div>
                      <p className="text-sm text-muted-foreground">Visa Sponsorship</p>
                      <p className="font-medium text-emerald-500">✓ Available</p>
                    </div>
                  )}
                </div>

                {/* Country Eligibility Preview */}
                <div>
                  <p className="text-sm text-muted-foreground">Country Eligibility</p>
                  <div className="flex flex-wrap gap-2 mt-1">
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
                  <div>
                    <p className="text-sm text-muted-foreground">Description</p>
                    <p className="mt-1 text-sm whitespace-pre-wrap">{formData.description}</p>
                  </div>
                )}

                {formData.requirements && (
                  <div>
                    <p className="text-sm text-muted-foreground">Requirements</p>
                    <p className="mt-1 text-sm whitespace-pre-wrap">{formData.requirements}</p>
                  </div>
                )}

                {formData.required_skills.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground">Skills</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {formData.required_skills.map(skill => (
                        <Badge key={skill} variant="secondary">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* ✅ REFERRAL LINK PREVIEW */}
                {formData.referral_url && (
                  <div className="pt-3 border-t border-border/30">
                    <p className="text-sm text-muted-foreground">🔗 Referral Link</p>
                    <div className="mt-1 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
                      <Link2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      <code className="text-xs text-muted-foreground truncate flex-1">
                        {formData.referral_url}
                      </code>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(formData.referral_url)}
                        className="h-7 px-2 rounded-lg text-xs"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-4 border-t border-border/30">
                  <Button onClick={() => setIsPreviewMode(false)} className="flex-1 rounded-xl">
                    <Edit className="h-4 w-4 mr-2" />
                    Continue Editing
                  </Button>
                  {formData.referral_url && (
                    <Button asChild variant="outline" className="rounded-xl">
                      <Link href={formData.referral_url} target="_blank">
                        <Link2 className="h-4 w-4 mr-2" />
                        Apply (Referral)
                      </Link>
                    </Button>
                  )}
                  {formData.application_url && (
                    <Button asChild variant="outline" className="rounded-xl">
                      <Link href={formData.application_url} target="_blank">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Apply Direct
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ) : (
            // FULL FORM MODE
            <form onSubmit={handleSubmit} className="space-y-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid grid-cols-4 gap-2 p-1 bg-muted/30 rounded-2xl mb-6">
                  <TabsTrigger value="basic" className="rounded-xl gap-2 text-xs">
                    <Briefcase className="h-4 w-4" />
                    Basic
                  </TabsTrigger>
                  <TabsTrigger value="details" className="rounded-xl gap-2 text-xs">
                    <FileText className="h-4 w-4" />
                    Details
                  </TabsTrigger>
                  <TabsTrigger value="compensation" className="rounded-xl gap-2 text-xs">
                    <DollarSign className="h-4 w-4" />
                    Compensation
                  </TabsTrigger>
                  <TabsTrigger value="advanced" className="rounded-xl gap-2 text-xs">
                    <Settings className="h-4 w-4" />
                    Advanced
                  </TabsTrigger>
                </TabsList>

                {/* BASIC TAB */}
                <TabsContent value="basic" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                      <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                          <div className="flex items-center gap-2">
                            <Briefcase className="h-5 w-5 text-primary" />
                            <h3 className="font-semibold">Basic Information</h3>
                          </div>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                                <HelpCircle className="h-4 w-4 text-muted-foreground" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-xs">
                              <p className="text-xs">The core information that defines your job listing</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                              Job Title <span className="text-destructive">*</span>
                              <button type="button" onClick={() => toggleHelp('title')} className="text-muted-foreground hover:text-foreground">
                                <HelpCircle className="h-3.5 w-3.5" />
                              </button>
                            </label>
                            {showHelp.title && (
                              <p className="text-[10px] text-muted-foreground mt-0.5">Clear, specific titles attract more qualified applicants</p>
                            )}
                            <Input
                              value={formData.title}
                              onChange={(e) => handleFormChange('title', e.target.value)}
                              className={cn(
                                'mt-1.5 rounded-xl bg-background/50 border-white/10 text-base',
                                formErrors.title && 'border-destructive'
                              )}
                              placeholder="e.g. AI Data Trainer - LLM Specialist"
                            />
                            {formErrors.title && (
                              <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" />
                                {formErrors.title}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                              URL Slug <span className="text-destructive">*</span>
                              <button type="button" onClick={() => toggleHelp('slug')} className="text-muted-foreground hover:text-foreground">
                                <HelpCircle className="h-3.5 w-3.5" />
                              </button>
                            </label>
                            {showHelp.slug && (
                              <p className="text-[10px] text-muted-foreground mt-0.5">Used in the job URL. Auto-generated from title</p>
                            )}
                            <div className="relative mt-1.5">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                                /jobs/
                              </span>
                              <Input
                                value={formData.slug}
                                onChange={(e) => handleFormChange('slug', e.target.value)}
                                className={cn(
                                  'pl-16 rounded-xl bg-background/50 border-white/10',
                                  formErrors.slug && 'border-destructive'
                                )}
                                placeholder="ai-data-trainer-llm"
                              />
                            </div>
                            {formErrors.slug && (
                              <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" />
                                {formErrors.slug}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                              Company <span className="text-destructive">*</span>
                              <button type="button" onClick={() => toggleHelp('company')} className="text-muted-foreground hover:text-foreground">
                                <HelpCircle className="h-3.5 w-3.5" />
                              </button>
                            </label>
                            {showHelp.company && (
                              <p className="text-[10px] text-muted-foreground mt-0.5">Select the company hiring for this role</p>
                            )}
                            <select
                              value={formData.company_id}
                              onChange={(e) => handleFormChange('company_id', e.target.value)}
                              className={cn(
                                'mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer',
                                formErrors.company_id && 'border-destructive'
                              )}
                            >
                              <option value="">Select a company...</option>
                              {companies.map((company) => (
                                <option key={company.id} value={company.id}>
                                  {company.is_verified ? '✓ ' : ''}{company.name}
                                </option>
                              ))}
                            </select>
                            {formErrors.company_id && (
                              <p className="text-xs text-destructive mt-1">{formErrors.company_id}</p>
                            )}
                          </div>
                        </div>
                      </Card>

                      <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                          <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" />
                            <h3 className="font-semibold">Description</h3>
                          </div>
                          <Badge variant="outline" className="text-[10px]">
                            {formData.description.length} chars
                          </Badge>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                            Full Description <span className="text-destructive">*</span>
                            <button type="button" onClick={() => toggleHelp('description')} className="text-muted-foreground hover:text-foreground">
                              <HelpCircle className="h-3.5 w-3.5" />
                            </button>
                          </label>
                          {showHelp.description && (
                            <p className="text-[10px] text-muted-foreground mt-0.5">Provide a comprehensive overview of the role and expectations</p>
                          )}
                          <Textarea
                            value={formData.description}
                            onChange={(e) => handleFormChange('description', e.target.value)}
                            className={cn(
                              'mt-1.5 rounded-xl bg-background/50 border-white/10 min-h-37.5',
                              formErrors.description && 'border-destructive'
                            )}
                            placeholder="Detailed description of the job..."
                          />
                          {formErrors.description && (
                            <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {formErrors.description}
                            </p>
                          )}
                          <p className="text-[10px] text-muted-foreground mt-1">
                            {formData.description.length < 50 ? `Need ${50 - formData.description.length} more characters` : '✓ Good length'}
                          </p>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Requirements
                          </label>
                          <Textarea
                            value={formData.requirements}
                            onChange={(e) => handleFormChange('requirements', e.target.value)}
                            className="mt-1.5 rounded-xl bg-background/50 border-white/10 min-h-25"
                            placeholder="• Bachelor's degree in Computer Science..."
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Responsibilities
                          </label>
                          <Textarea
                            value={formData.responsibilities}
                            onChange={(e) => handleFormChange('responsibilities', e.target.value)}
                            className="mt-1.5 rounded-xl bg-background/50 border-white/10 min-h-25"
                            placeholder="• Evaluate LLM outputs for accuracy..."
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Benefits
                          </label>
                          <Textarea
                            value={formData.benefits}
                            onChange={(e) => handleFormChange('benefits', e.target.value)}
                            className="mt-1.5 rounded-xl bg-background/50 border-white/10 min-h-20"
                            placeholder="• Competitive hourly rate..."
                          />
                        </div>
                      </Card>
                    </div>

                    <div className="space-y-6">
                      <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-4">
                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                          <Clock className="h-5 w-5 text-primary" />
                          <h3 className="font-semibold">Status & Visibility</h3>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Status
                          </label>
                          <select
                            value={formData.status}
                            onChange={(e) => handleFormChange('status', e.target.value)}
                            className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                          >
                            {JOB_STATUSES.map((status) => (
                              <option key={status.value} value={status.value}>
                                {status.icon} {status.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Expires At
                          </label>
                          <Input
                            type="date"
                            value={formData.expires_at?.split('T')[0] || ''}
                            onChange={(e) => handleFormChange('expires_at', e.target.value || null)}
                            className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Application Deadline
                          </label>
                          <Input
                            type="date"
                            value={formData.application_deadline?.split('T')[0] || ''}
                            onChange={(e) => handleFormChange('application_deadline', e.target.value || null)}
                            className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                          />
                        </div>

                        <div className="space-y-2 pt-2">
                          <label className="flex items-center gap-3 cursor-pointer p-2 rounded-xl hover:bg-muted/20 transition-colors">
                            <input
                              type="checkbox"
                              checked={formData.is_featured}
                              onChange={(e) => handleFormChange('is_featured', e.target.checked)}
                              className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                            />
                            <span className="text-sm font-medium flex items-center gap-1.5">
                              <Star className="h-4 w-4 text-amber-500" />
                              Featured Job
                              <Badge variant="outline" className="text-[9px] ml-1">Premium</Badge>
                            </span>
                          </label>

                          <label className="flex items-center gap-3 cursor-pointer p-2 rounded-xl hover:bg-muted/20 transition-colors">
                            <input
                              type="checkbox"
                              checked={formData.is_urgent}
                              onChange={(e) => handleFormChange('is_urgent', e.target.checked)}
                              className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                            />
                            <span className="text-sm font-medium flex items-center gap-1.5">
                              <Zap className="h-4 w-4 text-destructive" />
                              Urgent Hiring
                              <Badge variant="outline" className="text-[9px] ml-1">Urgent</Badge>
                            </span>
                          </label>
                        </div>
                      </Card>

                      <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-4">
                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                          <Building2 className="h-5 w-5 text-primary" />
                          <h3 className="font-semibold">Employment Type</h3>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Employment Type <span className="text-destructive">*</span>
                          </label>
                          <select
                            value={formData.employment_type}
                            onChange={(e) => handleFormChange('employment_type', e.target.value)}
                            className={cn(
                              'mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer',
                              formErrors.employment_type && 'border-destructive'
                            )}
                          >
                            {EMPLOYMENT_TYPES.map((type) => (
                              <option key={type.value} value={type.value}>
                                {type.icon} {type.label}
                              </option>
                            ))}
                          </select>
                          {formErrors.employment_type && (
                            <p className="text-xs text-destructive mt-1">{formErrors.employment_type}</p>
                          )}
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Experience Level
                          </label>
                          <select
                            value={formData.experience_level}
                            onChange={(e) => handleFormChange('experience_level', e.target.value)}
                            className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                          >
                            <option value="">Select experience level...</option>
                            {EXPERIENCE_LEVELS.map((level) => (
                              <option key={level.value} value={level.value}>
                                {level.icon} {level.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Location
                          </label>
                          <div className="flex items-center gap-2 mt-1.5">
                            <input
                              type="checkbox"
                              checked={formData.is_remote}
                              onChange={(e) => handleFormChange('is_remote', e.target.checked)}
                              className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                            />
                            <span className="text-sm font-medium flex items-center gap-1.5">
                              <Globe className="h-4 w-4" />
                              Remote
                            </span>
                          </div>
                          {!formData.is_remote && (
                            <Input
                              value={formData.location}
                              onChange={(e) => handleFormChange('location', e.target.value)}
                              className="mt-2 rounded-xl bg-background/50 border-white/10"
                              placeholder="e.g. San Francisco, CA"
                            />
                          )}
                        </div>
                      </Card>
                    </div>
                  </div>
                </TabsContent>

                {/* DETAILS TAB */}
                <TabsContent value="details" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                      <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-5">
                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                          <Hash className="h-5 w-5 text-primary" />
                          <h3 className="font-semibold">Skills & Categories</h3>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Required Skills
                          </label>
                          <div className="flex flex-wrap gap-1.5 mt-2 p-3 rounded-xl bg-muted/20 border border-border/50 min-h-10 items-center">
                            {formData.required_skills.map((skill) => (
                              <span
                                key={skill}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-xs text-primary"
                              >
                                {skill}
                                <button
                                  type="button"
                                  onClick={() => removeSkill(skill)}
                                  className="hover:text-destructive transition-colors"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                            {formData.required_skills.length === 0 && (
                              <span className="text-xs text-muted-foreground">No skills added yet</span>
                            )}
                          </div>
                          <div className="flex gap-2 mt-2">
                            <Input
                              value={skillInput}
                              onChange={(e) => setSkillInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addSkill();
                                }
                              }}
                              placeholder="Add a skill (e.g. Python, TypeScript)"
                              className="flex-1 rounded-xl bg-background/50 border-white/10 text-sm"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={addSkill}
                              className="shrink-0 rounded-xl"
                              size="sm"
                            >
                              Add
                            </Button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setShowSuggestions(!showSuggestions)}
                            className="text-xs text-muted-foreground hover:text-primary transition-colors mt-2 flex items-center gap-1"
                          >
                            {showSuggestions ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                            {showSuggestions ? 'Hide suggestions' : 'Show suggested skills'}
                          </button>
                          {showSuggestions && (
                            <div className="flex flex-wrap gap-1 mt-2 p-2 rounded-xl bg-muted/10 border border-border/30">
                              {SUGGESTED_SKILLS.map((skill) => (
                                <button
                                  key={skill}
                                  type="button"
                                  onClick={() => addSuggestedSkill(skill)}
                                  className="px-2 py-0.5 rounded-lg bg-muted/30 hover:bg-primary/20 text-xs transition-colors"
                                >
                                  + {skill}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Categories <span className="text-destructive">*</span>
                          </label>
                          {formErrors.category_ids && (
                            <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {formErrors.category_ids}
                            </p>
                          )}

                          {featuredCategories.length > 0 && (
                            <div className="mb-3">
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500/20" />
                                Featured Categories
                              </p>
                              <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-muted/10 border border-border/30 mt-1.5">
                                {featuredCategories.map((category) => {
                                  const isSelected = formData.category_ids.includes(category.id);
                                  return (
                                    <button
                                      key={category.id}
                                      type="button"
                                      onClick={() => toggleCategory(category.id)}
                                      className={cn(
                                        'px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 border',
                                        isSelected
                                          ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20 ring-2 ring-primary/30'
                                          : 'bg-background/60 hover:bg-muted/40 text-muted-foreground border-border/50 hover:border-primary/30'
                                      )}
                                    >
                                      {category.icon && <span>{category.icon}</span>}
                                      {category.name}
                                      {isSelected && <Check className="h-3 w-3 ml-0.5" />}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {otherCategories.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">All Categories</p>
                              <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-muted/10 border border-border/30 mt-1.5">
                                {otherCategories.map((category) => {
                                  const isSelected = formData.category_ids.includes(category.id);
                                  return (
                                    <button
                                      key={category.id}
                                      type="button"
                                      onClick={() => toggleCategory(category.id)}
                                      className={cn(
                                        'px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 border',
                                        isSelected
                                          ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20 ring-2 ring-primary/30'
                                          : 'bg-background/60 hover:bg-muted/40 text-muted-foreground border-border/50 hover:border-primary/30'
                                      )}
                                    >
                                      {category.icon && <span>{category.icon}</span>}
                                      {category.name}
                                      {isSelected && <Check className="h-3 w-3 ml-0.5" />}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {formData.category_ids.length > 0 && (
                            <p className="text-xs text-emerald-500 mt-2 font-medium flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {formData.category_ids.length} category{formData.category_ids.length > 1 ? 'ies' : ''} selected
                            </p>
                          )}
                        </div>
                      </Card>

                      <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-5">
                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                          <Globe className="h-5 w-5 text-primary" />
                          <h3 className="font-semibold">🌍 Country Eligibility</h3>
                        </div>

                        <div className="space-y-4">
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

                          <label className="flex items-center gap-3 cursor-pointer p-4 rounded-2xl bg-background/60 border border-white/10 hover:border-primary/40 transition-all">
                            <input
                              type="checkbox"
                              checked={formData.eligibility_unknown}
                              onChange={(e) => handleFormChange('eligibility_unknown', e.target.checked)}
                              className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                            />
                            <span className="text-sm font-semibold flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 text-amber-500" />
                              Eligibility Unknown
                            </span>
                          </label>

                          {!formData.is_worldwide && (
                            <div className="space-y-3">
                              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Select Eligible Countries <span className="text-destructive">*</span>
                              </label>
                              {formErrors.countries && (
                                <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                                  <AlertCircle className="h-3 w-3" />
                                  {formErrors.countries}
                                </p>
                              )}
                              <div className="flex flex-wrap gap-2 p-4 rounded-2xl bg-background/60 border border-white/10 min-h-15 items-center">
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
                    </div>

                    <div className="space-y-6">
                      <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-4">
                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                          <Layers className="h-5 w-5 text-primary" />
                          <h3 className="font-semibold">Project Details</h3>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Payment Type
                          </label>
                          <select
                            value={formData.payment_type}
                            onChange={(e) => handleFormChange('payment_type', e.target.value)}
                            className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                          >
                            {PAYMENT_TYPES.map((type) => (
                              <option key={type.value} value={type.value}>
                                {type.icon} {type.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Project Type
                          </label>
                          <select
                            value={formData.project_type}
                            onChange={(e) => handleFormChange('project_type', e.target.value)}
                            className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                          >
                            {PROJECT_TYPES.map((type) => (
                              <option key={type.value} value={type.value}>
                                {type.icon} {type.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Duration
                          </label>
                          <select
                            value={formData.duration}
                            onChange={(e) => handleFormChange('duration', e.target.value)}
                            className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                          >
                            <option value="">Select duration...</option>
                            {DURATION_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Estimated Application Time (minutes)
                          </label>
                          <Input
                            type="number"
                            value={formData.estimated_application_time || ''}
                            onChange={(e) => handleFormChange('estimated_application_time', e.target.value ? Number(e.target.value) : null)}
                            className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                            placeholder="15"
                            min="1"
                            max="120"
                          />
                        </div>
                      </Card>

                      <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-4">
                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                          <Bookmark className="h-5 w-5 text-primary" />
                          <h3 className="font-semibold">Additional Info</h3>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Job Type
                          </label>
                          <Input
                            value={formData.job_type}
                            onChange={(e) => handleFormChange('job_type', e.target.value)}
                            className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                            placeholder="e.g. AI Training, Data Annotation"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Reporting To
                          </label>
                          <Input
                            value={formData.reporting_to}
                            onChange={(e) => handleFormChange('reporting_to', e.target.value)}
                            className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                            placeholder="e.g. Head of AI Training"
                          />
                        </div>
                      </Card>
                    </div>
                  </div>
                </TabsContent>

                {/* COMPENSATION TAB */}
                <TabsContent value="compensation" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-5">
                      <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                        <DollarSign className="h-5 w-5 text-emerald-500" />
                        <h3 className="font-semibold">Salary Details</h3>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Currency
                        </label>
                        <select
                          value={formData.salary_currency}
                          onChange={(e) => handleFormChange('salary_currency', e.target.value)}
                          className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                        >
                          {CURRENCIES.map((currency) => (
                            <option key={currency.value} value={currency.value}>
                              {currency.symbol} {currency.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Min
                          </label>
                          <Input
                            type="number"
                            value={formData.salary_min || ''}
                            onChange={(e) => handleFormChange('salary_min', e.target.value ? parseFloat(e.target.value) : null)}
                            className={cn(
                              'mt-1 rounded-xl bg-background/50 border-white/10',
                              formErrors.salary_min && 'border-destructive'
                            )}
                            placeholder="30000"
                            min="0"
                            step="1000"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Max
                          </label>
                          <Input
                            type="number"
                            value={formData.salary_max || ''}
                            onChange={(e) => handleFormChange('salary_max', e.target.value ? parseFloat(e.target.value) : null)}
                            className={cn(
                              'mt-1 rounded-xl bg-background/50 border-white/10',
                              formErrors.salary_max && 'border-destructive'
                            )}
                            placeholder="45000"
                            min="0"
                            step="1000"
                          />
                        </div>
                      </div>
                      {(formErrors.salary_min || formErrors.salary_max) && (
                        <p className="text-xs text-destructive mt-1">{formErrors.salary_min || formErrors.salary_max}</p>
                      )}

                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Salary Type
                        </label>
                        <select
                          value={formData.salary_type}
                          onChange={(e) => handleFormChange('salary_type', e.target.value)}
                          className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                        >
                          {SALARY_TYPES.map((type) => (
                            <option key={type.value} value={type.value}>
                              {type.icon} {type.label} ({type.suffix})
                            </option>
                          ))}
                        </select>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          This determines how the salary is displayed (e.g., /hr, /yr, /mo)
                        </p>
                      </div>
                    </Card>

                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-5">
                      <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                        <Sparkles className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold">Additional Details</h3>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Minimum Education
                        </label>
                        <select
                          value={formData.min_education}
                          onChange={(e) => handleFormChange('min_education', e.target.value)}
                          className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                        >
                          <option value="">Select education level...</option>
                          {EDUCATION_LEVELS.map((level) => (
                            <option key={level.value} value={level.value}>
                              {level.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Team Size
                        </label>
                        <select
                          value={formData.team_size}
                          onChange={(e) => handleFormChange('team_size', e.target.value)}
                          className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                        >
                          <option value="">Select team size...</option>
                          {TEAM_SIZES.map((size) => (
                            <option key={size.value} value={size.value}>
                              {size.label} members
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="flex items-center gap-3 cursor-pointer p-2 rounded-xl hover:bg-muted/20 transition-colors">
                          <input
                            type="checkbox"
                            checked={formData.visa_sponsorship}
                            onChange={(e) => handleFormChange('visa_sponsorship', e.target.checked)}
                            className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                          />
                          <span className="text-sm font-medium flex items-center gap-1.5">
                            <BadgeCheck className="h-4 w-4 text-emerald-500" />
                            Visa Sponsorship Available
                          </span>
                        </label>
                      </div>
                    </Card>
                  </div>
                </TabsContent>

                {/* ADVANCED TAB - ✅ UPDATED WITH REFERRAL SECTION */}
                <TabsContent value="advanced" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Referral & Application Links Card */}
                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-5">
                      <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                        <Link2 className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold">🔗 Referral & Application Links</h3>
                      </div>

                      {/* Referral URL - ✅ Enhanced */}
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                          Referral URL
                          <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                            💰 Revenue
                          </Badge>
                          <button
                            type="button"
                            onClick={() => toggleHelp('referral_url')}
                            className="text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                          </button>
                        </label>

                        {showHelp.referral_url && (
                          <p className="text-[10px] text-muted-foreground mt-0.5 p-2 rounded-lg bg-primary/5 border border-primary/10">
                            Add your referral or affiliate link here. When users click &quot;Apply&quot; on the job card,
                            they&apos;ll be directed to this URL. If left empty, the default application URL will be used.
                            This helps track applications and supports the platform.
                          </p>
                        )}

                        <div className="relative mt-1.5">
                          <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            value={formData.referral_url}
                            onChange={(e) => handleFormChange('referral_url', e.target.value)}
                            className="pl-9 rounded-xl bg-background/50 border-white/10"
                            placeholder="https://company.com/jobs/apply?ref=ai-seeker"
                            type="url"
                          />
                        </div>

                        {formData.referral_url && (
                          <div className="mt-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            <p className="text-xs text-emerald-600 dark:text-emerald-400">
                              ✅ Referral link will be used when users apply
                            </p>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(formData.referral_url)}
                              className="h-7 px-2 rounded-lg text-xs ml-auto"
                            >
                              <Copy className="h-3 w-3 mr-1" />
                              Copy
                            </Button>
                          </div>
                        )}

                        {!formData.referral_url && (
                          <p className="text-[10px] text-muted-foreground mt-1">
                            ℹ️ Leave empty to use the default application URL below
                          </p>
                        )}
                      </div>

                      {/* Application URL (Fallback) */}
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Application URL (Fallback)
                          <span className="text-muted-foreground/60 font-normal ml-1">(Optional)</span>
                        </label>
                        <Input
                          value={formData.application_url}
                          onChange={(e) => handleFormChange('application_url', e.target.value)}
                          className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                          placeholder="https://company.com/jobs/apply"
                          type="url"
                        />
                        <p className="text-[10px] text-muted-foreground mt-1">
                          Used when no referral link is provided
                        </p>
                      </div>

                      {/* Reference ID */}
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Reference ID
                          <span className="text-muted-foreground/60 font-normal ml-1">(Optional)</span>
                        </label>
                        <Input
                          value={formData.reference_id}
                          onChange={(e) => handleFormChange('reference_id', e.target.value)}
                          className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                          placeholder="JOB-2024-001"
                        />
                      </div>
                    </Card>

                    {/* Interview & Job Details Card */}
                    <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-xl space-y-5">
                      <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                        <FileText className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold">Interview & Job Details</h3>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Interview Process
                          <span className="text-muted-foreground/60 font-normal ml-1">(Optional)</span>
                        </label>
                        <Textarea
                          value={formData.interview_process}
                          onChange={(e) => handleFormChange('interview_process', e.target.value)}
                          className="mt-1.5 rounded-xl bg-background/50 border-white/10 min-h-37.5"
                          placeholder="1. Initial screening call
2. Technical assessment
3. Team interview
4. Final panel interview"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Job Type
                          <span className="text-muted-foreground/60 font-normal ml-1">(Optional)</span>
                        </label>
                        <Input
                          value={formData.job_type}
                          onChange={(e) => handleFormChange('job_type', e.target.value)}
                          className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                          placeholder="e.g. AI Training, Data Annotation"
                        />
                      </div>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Form Actions Footer */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    <span className={cn(
                      "inline-block w-1.5 h-1.5 rounded-full mr-1",
                      formProgress === 100 ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                    )} />
                    {formProgress}% complete
                  </Badge>
                  {formProgress === 100 && (
                    <Badge className="text-[10px] bg-emerald-500/20 text-emerald-500">
                      <Check className="h-3 w-3 mr-0.5" />
                      Complete
                    </Badge>
                  )}
                  {isDirty && (
                    <Badge className="text-[10px] bg-amber-500/20 text-amber-500">
                      Unsaved changes
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <Link href="/admin/jobs">
                    <Button variant="ghost" className="gap-2 rounded-xl">
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </Link>
                  <Button
                    type="submit"
                    disabled={isSubmitting || !isDirty}
                    className="gap-2 rounded-xl bg-linear-to-r from-primary to-primary/90 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" />
              Delete Job
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this job? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
              <p className="text-sm font-medium">Job: {formData.title}</p>
              <p className="text-xs text-muted-foreground mt-1">
                This will permanently remove the job listing and all associated data.
              </p>
            </div>
          </div>
          <DialogFooter className="flex gap-2 sm:justify-between">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="gap-2"
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Delete Job
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}

// ============================================
// EXPORT WITH ERROR BOUNDARY
// ============================================

export default function EditJobPage() {
  return (
    <ErrorBoundary variant="default" showReport>
      <EditJobPageContent />
    </ErrorBoundary>
  );
}