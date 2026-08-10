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

  // Tracking
  category_ids: string[];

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

const COUNTRIES = [
  'Worldwide', 'United States', 'Canada', 'United Kingdom', 'Germany', 'France',
  'Australia', 'New Zealand', 'Ireland', 'Netherlands', 'Sweden',
  'Norway', 'Denmark', 'Finland', 'Spain', 'Italy',
  'Portugal', 'Poland', 'Czech Republic', 'Austria', 'Switzerland',
  'Belgium', 'Luxembourg', 'Singapore', 'Japan', 'South Korea',
  'India', 'Philippines', 'Nigeria', 'Kenya', 'South Africa',
  'Brazil', 'Mexico', 'Argentina', 'Chile', 'Colombia',
  'UAE', 'Saudi Arabia', 'Israel', 'Turkey', 'Egypt',
  'Morocco', 'Tunisia', 'Algeria', 'Ghana', 'Uganda',
  'Tanzania', 'Zimbabwe', 'Pakistan', 'Bangladesh', 'Vietnam',
  'Thailand', 'Malaysia', 'Indonesia'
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

// ============================================
// COMPONENT
// ============================================

function NewJobPageContent() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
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
    countries: ['Worldwide'],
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
      countries: ['Worldwide'],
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
    };

    const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialData);
    setIsDirty(hasChanges);
  }, [formData]);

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

      // ✅ FIXED: Fetch categories with is_featured and sort_order
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('id, name, slug, icon, is_featured, sort_order')
        .eq('is_active', true)
        .order('is_featured', { ascending: false })
        .order('sort_order', { ascending: true });

      if (categoriesError) throw categoriesError;
      
      console.log('📋 Categories loaded:', categoriesData?.length || 0);
      setCategories(categoriesData || []);

    } catch (error: any) {
      console.error('Error fetching data:', error);
      addError('Failed to load form data');
    } finally {
      setIsLoading(false);
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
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
      
      // ✅ Debug log
      console.log('🔄 Selected category IDs:', newIds);
      console.log('🔄 Selected count:', newIds.length);
      
      return {
        ...prev,
        category_ids: newIds
      };
    });
    
    // Clear error when a category is selected
    if (formErrors.category_ids) {
      setFormErrors(prev => ({ ...prev, category_ids: '' }));
    }
  };

  const toggleHelp = (field: string) => {
    setShowHelp(prev => ({ ...prev, [field]: !prev[field] }));
  };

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

    // ✅ FIXED: Category validation
    if (formData.category_ids.length === 0) {
      errors.category_ids = 'Please select at least one category';
    }

    if (formData.salary_min && formData.salary_max && formData.salary_min > formData.salary_max) {
      errors.salary_min = 'Minimum salary cannot exceed maximum salary';
      errors.salary_max = 'Maximum salary must be greater than minimum';
    }

    setFormErrors(errors);
    
    // ✅ Log errors for debugging
    if (Object.keys(errors).length > 0) {
      console.log('❌ Form validation errors:', errors);
    } else {
      console.log('✅ Form validation passed');
    }
    
    return Object.keys(errors).length === 0;
  };

  // ============================================
  // SUBMIT JOB - FIXED WITH DEBUGGING
  // ============================================

  const submitJob = async (data: JobFormData, publish: boolean = false) => {
    const status = publish ? 'published' : 'draft';
    const submitData = { ...data, status };

    // ✅ Log the data being submitted
    console.log('📋 Submitting job with:', {
      title: submitData.title,
      category_ids: submitData.category_ids,
      category_ids_length: submitData.category_ids.length,
      categories: submitData.category,
    });

    if (!validateForm()) {
      addError('Please fix the errors before submitting');
      return;
    }

    setIsSubmitting(true);

    try {
      // ✅ Check if slug exists using direct query
      const { data: existing, error: checkError } = await supabase
        .from('jobs')
        .select('slug')
        .eq('slug', submitData.slug)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        setFormErrors({ slug: 'A job with this slug already exists' });
        setIsSubmitting(false);
        return;
      }

      const jobData = {
        title: submitData.title.trim(),
        slug: submitData.slug.trim(),
        description: submitData.description.trim() || null,
        requirements: submitData.requirements.trim() || null,
        responsibilities: submitData.responsibilities.trim() || null,
        benefits: submitData.benefits.trim() || null,
        company_id: submitData.company_id,
        location: submitData.location.trim() || null,
        is_remote: submitData.is_remote,
        countries: submitData.countries.length > 0 ? submitData.countries : ['Worldwide'],
        employment_type: submitData.employment_type,
        experience_level: submitData.experience_level || null,
        salary_min: submitData.salary_min,
        salary_max: submitData.salary_max,
        salary_currency: submitData.salary_currency,
        salary_type: submitData.salary_type,
        status: submitData.status,
        is_featured: submitData.is_featured,
        is_urgent: submitData.is_urgent,
        is_active: submitData.status === 'published' || submitData.status === 'pending',
        posted_at: new Date().toISOString(),
        expires_at: submitData.expires_at || null,
        application_deadline: submitData.application_deadline || null,
        application_url: submitData.application_url.trim() || null,
        referral_url: submitData.referral_url.trim() || null,
        reference_id: submitData.reference_id.trim() || null,
        estimated_application_time: submitData.estimated_application_time,
        payment_type: submitData.payment_type || null,
        project_type: submitData.project_type || null,
        duration: submitData.duration || null,
        required_skills: submitData.required_skills.length > 0 ? submitData.required_skills : null,
        category: submitData.category.length > 0 ? submitData.category : null,
        posted_by: user?.id,
        views_count: 0,
        applications_count: 0,
      };

      // ✅ Log the job data being inserted
      console.log('📝 Job data to insert:', jobData);

      const { data: result, error } = await supabase
        .from('jobs')
        .insert(jobData)
        .select()
        .single();

      if (error) {
        console.error('❌ Supabase error:', error);
        throw error;
      }

      console.log('✅ Job created with ID:', result.id);

      // ✅ Link categories
      if (submitData.category_ids.length > 0 && result) {
        const categoryLinks = submitData.category_ids.map(categoryId => ({
          job_id: result.id,
          category_id: categoryId
        }));

        console.log('🔗 Linking categories:', categoryLinks);

        const { error: categoryError } = await supabase
          .from('job_categories')
          .insert(categoryLinks);

        if (categoryError) {
          console.error('❌ Category linking error:', categoryError);
          // ✅ Don't throw, just warn - the job was created
          addError('Job created but categories failed to link. Please edit the job to add categories.');
        } else {
          console.log('✅ Categories linked successfully!');
        }
      } else {
        console.warn('⚠️ No categories to link. category_ids:', submitData.category_ids);
      }

      addSuccess(`✅ Job ${status === 'published' ? 'published' : 'created as draft'} successfully!`);
      router.push('/admin/jobs');

    } catch (error: any) {
      console.error('❌ Error creating job:', error);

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

  // ============================================
  // HANDLE SUBMIT
  // ============================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isPublish = formData.status === 'published';
    await submitJob(formData, isPublish);
  };

  // ============================================
  // HANDLE SAVE DRAFT
  // ============================================

  const handleSaveDraft = async () => {
    const draftData = { ...formData, status: 'draft' };
    await submitJob(draftData, false);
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
                {/* Enhanced Responsive Tabs List */}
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
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                      {/* Basic Information Card */}
                      <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                        <div className="flex items-center justify-between pb-4 border-b border-white/10">
                          <div className="flex items-center gap-3">
                            <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                              <Briefcase className="h-5 w-5" />
                            </span>
                            <div>
                              <h3 className="font-bold text-base md:text-lg">Core Position Details</h3>
                              <p className="text-xs text-muted-foreground">Title, URL slug, and company association</p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-5">
                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center justify-between mb-2">
                              <span className="flex items-center gap-1.5">
                                Job Title <span className="text-destructive">*</span>
                              </span>
                              <button type="button" onClick={() => toggleHelp('title')} className="text-muted-foreground hover:text-primary transition-colors">
                                <HelpCircle className="h-4 w-4" />
                              </button>
                            </label>
                            {showHelp.title && (
                              <p className="text-xs text-muted-foreground mb-2 p-3 rounded-xl bg-muted/30 border border-white/5">
                                Clear, specific job titles attract higher quality, more qualified applicants.
                              </p>
                            )}
                            <Input
                              value={formData.title}
                              onChange={(e) => handleFormChange('title', e.target.value)}
                              className={cn(
                                'h-12 rounded-2xl bg-background/60 border-white/10 text-base px-4 focus-visible:ring-2 focus-visible:ring-primary/50 transition-all',
                                formErrors.title && 'border-destructive'
                              )}
                              placeholder="e.g. AI Data Trainer - LLM Specialist"
                            />
                            {formErrors.title && (
                              <p className="text-xs text-destructive mt-1.5 flex items-center gap-1 font-medium">
                                <AlertCircle className="h-3.5 w-3.5" />
                                {formErrors.title}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center justify-between mb-2">
                              <span className="flex items-center gap-1.5">
                                URL Slug <span className="text-destructive">*</span>
                              </span>
                              <button type="button" onClick={() => toggleHelp('slug')} className="text-muted-foreground hover:text-primary transition-colors">
                                <HelpCircle className="h-4 w-4" />
                              </button>
                            </label>
                            {showHelp.slug && (
                              <p className="text-xs text-muted-foreground mb-2 p-3 rounded-xl bg-muted/30 border border-white/5">
                                Used in the public job URL. Automatically generated from the job title.
                              </p>
                            )}
                            <div className="relative">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground select-none">
                                /jobs/
                              </span>
                              <Input
                                value={formData.slug}
                                onChange={(e) => handleFormChange('slug', e.target.value)}
                                className={cn(
                                  'h-12 pl-16 rounded-2xl bg-background/60 border-white/10 text-sm font-mono px-4 focus-visible:ring-2 focus-visible:ring-primary/50 transition-all',
                                  formErrors.slug && 'border-destructive'
                                )}
                                placeholder="ai-data-trainer-llm"
                              />
                            </div>
                            {formErrors.slug && (
                              <p className="text-xs text-destructive mt-1.5 flex items-center gap-1 font-medium">
                                <AlertCircle className="h-3.5 w-3.5" />
                                {formErrors.slug}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center justify-between mb-2">
                              <span className="flex items-center gap-1.5">
                                Hiring Company <span className="text-destructive">*</span>
                              </span>
                              <button type="button" onClick={() => toggleHelp('company')} className="text-muted-foreground hover:text-primary transition-colors">
                                <HelpCircle className="h-4 w-4" />
                              </button>
                            </label>
                            {showHelp.company && (
                              <p className="text-xs text-muted-foreground mb-2 p-3 rounded-xl bg-muted/30 border border-white/5">
                                Select the organization responsible for publishing this job listing.
                              </p>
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
                              <p className="text-xs text-destructive mt-1.5 flex items-center gap-1 font-medium">
                                <AlertCircle className="h-3.5 w-3.5" />
                                {formErrors.company_id}
                              </p>
                            )}
                            {companies.length === 0 && (
                              <p className="text-xs text-amber-500 mt-2 flex items-center gap-1 font-medium">
                                <AlertCircle className="h-3.5 w-3.5" />
                                No companies found. Please create a company first in the admin dashboard.
                              </p>
                            )}
                          </div>
                        </div>
                      </Card>

                      {/* Description & Requirements Card */}
                      <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                        <div className="flex items-center justify-between pb-4 border-b border-white/10">
                          <div className="flex items-center gap-3">
                            <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                              <FileText className="h-5 w-5" />
                            </span>
                            <div>
                              <h3 className="font-bold text-base md:text-lg">Job Description & Outline</h3>
                              <p className="text-xs text-muted-foreground">Provide full details about role expectations</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-xs px-3 py-1 rounded-full border-white/10">
                            {formData.description.length} chars
                          </Badge>
                        </div>

                        <div className="space-y-5">
                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Full Description <span className="text-destructive">*</span>
                            </label>
                            <Textarea
                              value={formData.description}
                              onChange={(e) => handleFormChange('description', e.target.value)}
                              className={cn(
                                'rounded-2xl bg-background/60 border-white/10 min-h-[180px] p-4 text-sm leading-relaxed focus-visible:ring-2 focus-visible:ring-primary/50 transition-all',
                                formErrors.description && 'border-destructive'
                              )}
                              placeholder="Detailed description of the job, including responsibilities, team culture, and day-to-day expectations..."
                            />
                            {formErrors.description && (
                              <p className="text-xs text-destructive mt-1.5 flex items-center gap-1 font-medium">
                                <AlertCircle className="h-3.5 w-3.5" />
                                {formErrors.description}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-2 font-medium">
                              {formData.description.length < 50 ? `⚠️ Need at least ${50 - formData.description.length} more characters` : '✓ Description length requirement met'}
                            </p>
                          </div>

                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Requirements
                            </label>
                            <Textarea
                              value={formData.requirements}
                              onChange={(e) => handleFormChange('requirements', e.target.value)}
                              className="rounded-2xl bg-background/60 border-white/10 min-h-[120px] p-4 text-sm leading-relaxed focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
                              placeholder="• Bachelor's degree in Computer Science or related field&#10;• 2+ years experience in AI training or data annotation&#10;• Strong analytical and writing skills"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Responsibilities
                            </label>
                            <Textarea
                              value={formData.responsibilities}
                              onChange={(e) => handleFormChange('responsibilities', e.target.value)}
                              className="rounded-2xl bg-background/60 border-white/10 min-h-[120px] p-4 text-sm leading-relaxed focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
                              placeholder="• Evaluate LLM outputs for factual accuracy and nuance&#10;• Provide detailed reasoning and feedback on model performance&#10;• Write high-quality prompts for advanced model fine-tuning"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Benefits & Perks
                            </label>
                            <Textarea
                              value={formData.benefits}
                              onChange={(e) => handleFormChange('benefits', e.target.value)}
                              className="rounded-2xl bg-background/60 border-white/10 min-h-[100px] p-4 text-sm leading-relaxed focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
                              placeholder="• Highly competitive hourly rate&#10;• Fully flexible working hours & remote autonomy&#10;• Opportunity to work with cutting-edge AI technologies"
                            />
                          </div>
                        </div>
                      </Card>
                    </div>

                    {/* Sidebar - Basic Tab */}
                    <div className="space-y-6">
                      {/* Status & Visibility Card */}
                      <Card className="p-6 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-5">
                        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                          <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                            <Clock className="h-5 w-5" />
                          </span>
                          <h3 className="font-bold text-base">Status & Visibility</h3>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Listing Status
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
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Listing Expiry Date
                            </label>
                            <Input
                              type="date"
                              value={formData.expires_at || ''}
                              onChange={(e) => handleFormChange('expires_at', e.target.value || null)}
                              className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Application Deadline
                            </label>
                            <Input
                              type="date"
                              value={formData.application_deadline || ''}
                              onChange={(e) => handleFormChange('application_deadline', e.target.value || null)}
                              className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium"
                            />
                          </div>

                          <div className="space-y-2 pt-2 border-t border-white/5">
                            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-2xl hover:bg-muted/30 transition-all border border-transparent hover:border-white/5">
                              <input
                                type="checkbox"
                                checked={formData.is_featured}
                                onChange={(e) => handleFormChange('is_featured', e.target.checked)}
                                className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                              />
                              <span className="text-sm font-semibold flex items-center gap-2">
                                <Star className="h-4 w-4 text-amber-500 fill-amber-500/20" />
                                Featured Job
                                <Badge variant="outline" className="text-[10px] ml-auto border-amber-500/30 text-amber-500 bg-amber-500/10">Top</Badge>
                              </span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-2xl hover:bg-muted/30 transition-all border border-transparent hover:border-white/5">
                              <input
                                type="checkbox"
                                checked={formData.is_urgent}
                                onChange={(e) => handleFormChange('is_urgent', e.target.checked)}
                                className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                              />
                              <span className="text-sm font-semibold flex items-center gap-2">
                                <Zap className="h-4 w-4 text-rose-500 fill-rose-500/20" />
                                Urgent Hiring
                                <Badge variant="outline" className="text-[10px] ml-auto border-rose-500/30 text-rose-500 bg-rose-500/10">Hot</Badge>
                              </span>
                            </label>
                          </div>
                        </div>
                      </Card>

                      {/* Employment & Location Card */}
                      <Card className="p-6 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-5">
                        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                          <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                            <Building2 className="h-5 w-5" />
                          </span>
                          <h3 className="font-bold text-base">Employment & Location</h3>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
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
                              <p className="text-xs text-destructive mt-1 font-medium">{formErrors.employment_type}</p>
                            )}
                          </div>

                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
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
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Workplace Location
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-2xl bg-background/60 border border-white/10 hover:border-primary/40 transition-all mb-3">
                              <input
                                type="checkbox"
                                checked={formData.is_remote}
                                onChange={(e) => handleFormChange('is_remote', e.target.checked)}
                                className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                              />
                              <span className="text-sm font-semibold flex items-center gap-2">
                                <Globe className="h-4 w-4 text-primary" />
                                100% Remote Position
                              </span>
                            </label>
                            {!formData.is_remote && (
                              <Input
                                value={formData.location}
                                onChange={(e) => handleFormChange('location', e.target.value)}
                                className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium"
                                placeholder="e.g. San Francisco, CA or London, UK"
                              />
                            )}
                          </div>
                        </div>
                      </Card>
                    </div>
                  </div>
                </TabsContent>

                {/* DETAILS TAB */}
                <TabsContent value="details" className="space-y-6 focus-visible:outline-none focus-visible:ring-0">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                      {/* Skills & Categories Card */}
                      <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                          <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                            <Hash className="h-5 w-5" />
                          </span>
                          <div>
                            <h3 className="font-bold text-base md:text-lg">Skills & Taxonomies</h3>
                            <p className="text-xs text-muted-foreground">Define required skills and category tags</p>
                          </div>
                        </div>

                        <div className="space-y-5">
                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Required Skills
                            </label>
                            <div className="flex flex-wrap gap-2 p-4 rounded-2xl bg-background/60 border border-white/10 min-h-[60px] items-center mb-3">
                              {formData.required_skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-xs font-semibold text-primary shadow-sm"
                                >
                                  {skill}
                                  <button
                                    type="button"
                                    onClick={() => removeSkill(skill)}
                                    className="hover:text-destructive transition-colors ml-0.5 p-0.5 rounded-full hover:bg-primary/20"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                              {formData.required_skills.length === 0 && (
                                <span className="text-xs text-muted-foreground italic">No skills added yet. Add skills below or choose from suggestions.</span>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Input
                                value={skillInput}
                                onChange={(e) => setSkillInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    addSkill();
                                  }
                                }}
                                placeholder="Type skill & press Enter (e.g. Python, React)"
                                className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium flex-1"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                onClick={addSkill}
                                className="h-12 px-6 rounded-2xl bg-background/60 border-white/10 font-semibold hover:bg-card shrink-0"
                              >
                                Add Skill
                              </Button>
                            </div>

                            {/* Suggested Skills Toggle */}
                            <div className="mt-3">
                              <button
                                type="button"
                                onClick={() => setShowSuggestions(!showSuggestions)}
                                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
                              >
                                {showSuggestions ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                                {showSuggestions ? 'Hide popular AI & developer skill suggestions' : 'Browse popular AI & developer skill suggestions'}
                              </button>
                              {showSuggestions && (
                                <div className="flex flex-wrap gap-1.5 mt-3 p-4 rounded-2xl bg-muted/20 border border-white/5 animate-in fade-in-50 duration-200">
                                  {suggestedSkills.map((skill) => (
                                    <button
                                      key={skill}
                                      type="button"
                                      onClick={() => addSuggestedSkill(skill)}
                                      className="px-3 py-1 rounded-xl bg-background/80 hover:bg-primary/20 border border-white/10 text-xs font-medium transition-all hover:border-primary/30"
                                    >
                                      + {skill}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Job Categories <span className="text-destructive">*</span>
                            </label>
                            
                            {/* ✅ Show error if no category selected */}
                            {formErrors.category_ids && (
                              <p className="text-xs text-destructive mt-1 flex items-center gap-1 font-medium">
                                <AlertCircle className="h-3.5 w-3.5" />
                                {formErrors.category_ids}
                              </p>
                            )}
                            
                            {/* ✅ Featured Categories */}
                            {featuredCategories.length > 0 && (
                              <div className="mb-3">
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500/20" />
                                  Featured Categories
                                </p>
                                <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-muted/10 border border-border/30">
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

                            {/* ✅ All Other Categories */}
                            {otherCategories.length > 0 && (
                              <div>
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">All Categories</p>
                                <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-muted/10 border border-border/30">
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
                        </div>
                      </Card>

                      {/* Countries Card */}
                      <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                          <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                            <Globe className="h-5 w-5" />
                          </span>
                          <div>
                            <h3 className="font-bold text-base md:text-lg">Target Countries</h3>
                            <p className="text-xs text-muted-foreground">Specify geographic regions eligible to apply</p>
                          </div>
                        </div>

                        <div className="space-y-4">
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
                          </div>
                          <div className="flex gap-2">
                            <Input
                              value={countryInput}
                              onChange={(e) => setCountryInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addCountry();
                                }
                              }}
                              placeholder="Add country (e.g. United States, Worldwide)"
                              className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium flex-1"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={addCountry}
                              className="h-12 px-6 rounded-2xl bg-background/60 border-white/10 font-semibold hover:bg-card shrink-0"
                            >
                              Add Country
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </div>

                    <div className="space-y-6">
                      {/* Project Details Card */}
                      <Card className="p-6 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-5">
                        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                          <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                            <Layers className="h-5 w-5" />
                          </span>
                          <h3 className="font-bold text-base">Project Parameters</h3>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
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
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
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
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Estimated Duration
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
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Est. Application Time (Mins)
                            </label>
                            <Input
                              type="number"
                              value={formData.estimated_application_time || ''}
                              onChange={(e) => handleFormChange('estimated_application_time', e.target.value ? Number(e.target.value) : null)}
                              className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium"
                              placeholder="e.g. 15"
                              min="1"
                              max="120"
                            />
                          </div>
                        </div>
                      </Card>
                    </div>
                  </div>
                </TabsContent>

                {/* COMPENSATION TAB */}
                <TabsContent value="compensation" className="space-y-6 focus-visible:outline-none focus-visible:ring-0">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Salary Card */}
                    <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                      <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                        <span className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                          <DollarSign className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="font-bold text-base md:text-lg">Salary & Compensation</h3>
                          <p className="text-xs text-muted-foreground">Define pay structure and rates</p>
                        </div>
                      </div>

                      <div className="space-y-5">
                        <div>
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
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

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Minimum Pay
                            </label>
                            <Input
                              type="number"
                              value={formData.salary_min || ''}
                              onChange={(e) => handleFormChange('salary_min', e.target.value ? parseFloat(e.target.value) : null)}
                              className={cn(
                                'h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium',
                                formErrors.salary_min && 'border-destructive'
                              )}
                              placeholder="30"
                              min="0"
                              step="1"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                              Maximum Pay
                            </label>
                            <Input
                              type="number"
                              value={formData.salary_max || ''}
                              onChange={(e) => handleFormChange('salary_max', e.target.value ? parseFloat(e.target.value) : null)}
                              className={cn(
                                'h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium',
                                formErrors.salary_max && 'border-destructive'
                              )}
                              placeholder="45000"
                              min="0"
                              step="1000"
                            />
                          </div>
                        </div>
                        {(formErrors.salary_min || formErrors.salary_max) && (
                          <p className="text-xs text-destructive font-medium">{formErrors.salary_min || formErrors.salary_max}</p>
                        )}

                        <div>
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                            Pay Period / Type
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
                          <p className="text-xs text-muted-foreground mt-2 font-medium">
                            Determines display suffix across job cards (e.g. $40/hr vs $50,000/yr)
                          </p>
                        </div>
                      </div>
                    </Card>

                    {/* Additional Details Card */}
                    <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                      <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                        <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                          <Sparkles className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="font-bold text-base md:text-lg">Additional Requirements</h3>
                          <p className="text-xs text-muted-foreground">Education, team size, and logistics</p>
                        </div>
                      </div>

                      <div className="space-y-5">
                        <div>
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                            Minimum Education Level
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
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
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

                        <div className="pt-2">
                          <label className="flex items-center gap-3 cursor-pointer p-4 rounded-2xl bg-background/60 border border-white/10 hover:border-primary/40 transition-all">
                            <input
                              type="checkbox"
                              checked={formData.visa_sponsorship}
                              onChange={(e) => handleFormChange('visa_sponsorship', e.target.checked)}
                              className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40 cursor-pointer"
                            />
                            <span className="text-sm font-semibold flex items-center gap-2">
                              <BadgeCheck className="h-4 w-4 text-emerald-500" />
                              Visa Sponsorship Available
                            </span>
                          </label>
                        </div>

                        <div>
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                            Reporting To (Manager / Role)
                          </label>
                          <Input
                            value={formData.reporting_to}
                            onChange={(e) => handleFormChange('reporting_to', e.target.value)}
                            className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium"
                            placeholder="e.g. Head of AI Training"
                          />
                        </div>
                      </div>
                    </Card>
                  </div>
                </TabsContent>

                {/* ADVANCED TAB */}
                <TabsContent value="advanced" className="space-y-6 focus-visible:outline-none focus-visible:ring-0">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Application Links Card */}
                    <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                      <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                        <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                          <Link2 className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="font-bold text-base md:text-lg">Application & Tracking URLs</h3>
                          <p className="text-xs text-muted-foreground">External links and reference identifiers</p>
                        </div>
                      </div>

                      <div className="space-y-5">
                        <div>
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                            Application URL
                          </label>
                          <Input
                            value={formData.application_url}
                            onChange={(e) => handleFormChange('application_url', e.target.value)}
                            className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium"
                            placeholder="https://company.com/jobs/apply"
                            type="url"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center justify-between mb-2">
                            <span>Referral / Affiliate URL</span>
                            <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Revenue Link</Badge>
                          </label>
                          <Input
                            value={formData.referral_url}
                            onChange={(e) => handleFormChange('referral_url', e.target.value)}
                            className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium"
                            placeholder="https://company.com/jobs/apply?ref=ai-seeker"
                            type="url"
                          />
                          <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1.5 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Affiliate links help support our job board platform at zero cost to users.
                          </p>
                        </div>

                        <div>
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                            Internal Reference ID
                          </label>
                          <Input
                            value={formData.reference_id}
                            onChange={(e) => handleFormChange('reference_id', e.target.value)}
                            className="h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium"
                            placeholder="JOB-2026-001"
                          />
                        </div>
                      </div>
                    </Card>

                    {/* Interview Process Card */}
                    <Card className="p-6 md:p-8 rounded-3xl bg-card/50 backdrop-blur-2xl border border-white/10 shadow-xl space-y-6">
                      <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                        <span className="p-2.5 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                          <FileText className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="font-bold text-base md:text-lg">Interview Workflow</h3>
                          <p className="text-xs text-muted-foreground">Describe evaluation stages for candidates</p>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                          Interview Process Outline
                        </label>
                        <Textarea
                          value={formData.interview_process}
                          onChange={(e) => handleFormChange('interview_process', e.target.value)}
                          className="rounded-2xl bg-background/60 border-white/10 min-h-[220px] p-4 text-sm leading-relaxed focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
                          placeholder="1. Initial recruiter screening call (30 mins)&#10;2. Technical prompt engineering assessment&#10;3. Panel interview with AI Lead&#10;4. Final offer review"
                        />
                      </div>
                    </Card>
                  </div>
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
                    disabled={isSubmitting || formProgress < 60}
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