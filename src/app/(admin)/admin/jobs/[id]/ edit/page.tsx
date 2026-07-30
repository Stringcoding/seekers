'use client';

import { useState, useEffect } from 'react';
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
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// ============================================
// TYPES - MATCHING YOUR EXACT SCHEMA
// ============================================

interface Company {
  id: string;
  name: string;
  slug: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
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
}

// ============================================
// CONSTANTS
// ============================================

const EMPLOYMENT_TYPES = [
  { value: 'contract', label: 'Contract' },
  { value: 'full-time', label: 'Full-Time' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'one-time-gig', label: 'One-Time Gig' },
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead' },
  { value: 'director', label: 'Director' },
  { value: 'executive', label: 'Executive' },
];

const SALARY_TYPES = [
  { value: 'hourly', label: 'Hourly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'per-project', label: 'Per Project' },
  { value: 'per-task', label: 'Per Task' },
];

const CURRENCIES = [
  { value: 'USD', label: 'USD - US Dollar' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'GBP', label: 'GBP - British Pound' },
  { value: 'CAD', label: 'CAD - Canadian Dollar' },
  { value: 'AUD', label: 'AUD - Australian Dollar' },
  { value: 'NGN', label: 'NGN - Nigerian Naira' },
  { value: 'INR', label: 'INR - Indian Rupee' },
  { value: 'PHP', label: 'PHP - Philippine Peso' },
  { value: 'ZAR', label: 'ZAR - South African Rand' },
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
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'pending', label: 'Pending Review' },
  { value: 'archived', label: 'Archived' },
];

const PAYMENT_TYPES = [
  { value: 'fixed', label: 'Fixed Price' },
  { value: 'hourly', label: 'Hourly Rate' },
  { value: 'milestone', label: 'Milestone Based' },
];

const PROJECT_TYPES = [
  { value: 'one-time', label: 'One-Time Project' },
  { value: 'ongoing', label: 'Ongoing Work' },
  { value: 'contract', label: 'Contract Based' },
  { value: 'freelance', label: 'Freelance' },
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

// ============================================
// COMPONENT
// ============================================

export default function EditJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [skillInput, setSkillInput] = useState('');
  const [countryInput, setCountryInput] = useState('');
  const [originalJob, setOriginalJob] = useState<JobFormData | null>(null);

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
  });

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch job data, companies, and categories
  useEffect(() => {
    if (!isAdmin || !jobId) return;
    fetchData();
  }, [isAdmin, jobId]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch job details
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select(`
          *,
          companies (
            id,
            name,
            slug
          )
        `)
        .eq('id', jobId)
        .single();

      if (jobError) throw jobError;

      // Fetch job categories
      const { data: jobCategories, error: catError } = await supabase
        .from('job_categories')
        .select('category_id')
        .eq('job_id', jobId);

      if (catError) throw catError;

      const categoryIds = jobCategories?.map((item: any) => item.category_id) || [];

      // Fetch all companies
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('id, name, slug')
        .order('name');

      if (companiesError) throw companiesError;
      setCompanies(companiesData || []);

      // Fetch all categories
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('id, name, slug')
        .eq('is_active', true)
        .order('name');

      if (categoriesError) throw categoriesError;
      setCategories(categoriesData || []);

      // Populate form data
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
        countries: jobData.countries || ['Worldwide'],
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
    setFormData(prev => ({
      ...prev,
      category_ids: prev.category_ids.includes(categoryId)
        ? prev.category_ids.filter(id => id !== categoryId)
        : [...prev.category_ids, categoryId]
    }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.title?.trim()) {
      errors.title = 'Job title is required';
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
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      addError('Please fix the errors before submitting');
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare update data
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
        countries: formData.countries.length > 0 ? formData.countries : ['Worldwide'],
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
        updated_at: new Date().toISOString(),
      };

      console.log('📝 Updating job with data:', updateData);

      // Update job
      const { error } = await supabase
        .from('jobs')
        .update(updateData)
        .eq('id', jobId);

      if (error) {
        console.error('❌ Supabase error:', error);
        throw error;
      }

      // Update categories
      // First delete existing category links
      await supabase
        .from('job_categories')
        .delete()
        .eq('job_id', jobId);

      // Then insert new category links
      if (formData.category_ids.length > 0) {
        const categoryLinks = formData.category_ids.map(categoryId => ({
          job_id: jobId,
          category_id: categoryId
        }));

        const { error: categoryError } = await supabase
          .from('job_categories')
          .insert(categoryLinks);

        if (categoryError) {
          console.warn('⚠️ Category linking error:', categoryError);
        }
      }

      addSuccess('✅ Job updated successfully!');
      router.push('/admin/jobs');

    } catch (error: any) {
      console.error('❌ Error updating job:', error);
      
      let errorMessage = 'Failed to update job';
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

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this job? This action cannot be undone.')) return;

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
    }
  };

  // Loading state
  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="h-10 w-48 rounded-xl" />
          </div>
          <Card className="p-6 space-y-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-32 rounded-lg" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            ))}
          </Card>
        </div>
      </div>
    );
  }

  // Not admin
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

  return (
    <div className="relative min-h-screen p-4 md:p-8">
      {/* Background Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/10 blur-[100px] rounded-full" />
      </div>

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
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
              <p className="text-sm text-muted-foreground mt-0.5">
                Update job listing details
              </p>
            </div>
          </div>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
            className="gap-2 rounded-xl"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            Delete Job
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form - 2/3 */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Info Card */}
              <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Briefcase className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Basic Information</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Job Title <span className="text-destructive">*</span>
                    </label>
                    <Input
                      value={formData.title}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('title', e.target.value)}
                      className={cn(
                        'mt-1.5 rounded-xl bg-background/50 border-white/10',
                        formErrors.title && 'border-destructive'
                      )}
                      placeholder="e.g. AI Data Trainer - LLM Specialist"
                    />
                    {formErrors.title && (
                      <p className="text-xs text-destructive mt-1">{formErrors.title}</p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      URL Slug <span className="text-destructive">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                        /jobs/
                      </span>
                      <Input
                        value={formData.slug}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('slug', e.target.value)}
                        className={cn(
                          'pl-16 rounded-xl bg-background/50 border-white/10',
                          formErrors.slug && 'border-destructive'
                        )}
                        placeholder="ai-data-trainer-llm"
                      />
                    </div>
                    {formErrors.slug && (
                      <p className="text-xs text-destructive mt-1">{formErrors.slug}</p>
                    )}
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Auto-generated from title. Use only lowercase letters, numbers, and hyphens.
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Company <span className="text-destructive">*</span>
                    </label>
                    <select
                      value={formData.company_id}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('company_id', e.target.value)}
                      className={cn(
                        'w-full mt-1.5 rounded-xl border bg-background/50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40',
                        formErrors.company_id && 'border-destructive'
                      )}
                    >
                      <option value="">Select a company...</option>
                      {companies.map((company) => (
                        <option key={company.id} value={company.id}>
                          {company.name}
                        </option>
                      ))}
                    </select>
                    {formErrors.company_id && (
                      <p className="text-xs text-destructive mt-1">{formErrors.company_id}</p>
                    )}
                  </div>
                </div>
              </Card>

              {/* Description Card */}
              <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Job Details</h3>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Full Description <span className="text-destructive">*</span>
                  </label>
                  <Textarea
                    value={formData.description}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('description', e.target.value)}
                    className={cn(
                      'mt-1.5 rounded-xl bg-background/50 border-white/10 min-h-[120px]',
                      formErrors.description && 'border-destructive'
                    )}
                    placeholder="Detailed description of the job..."
                  />
                  {formErrors.description && (
                    <p className="text-xs text-destructive mt-1">{formErrors.description}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Requirements
                  </label>
                  <Textarea
                    value={formData.requirements}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('requirements', e.target.value)}
                    className="mt-1.5 rounded-xl bg-background/50 border-white/10 min-h-[100px]"
                    placeholder="• Bachelor's degree in Computer Science..."
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Responsibilities
                  </label>
                  <Textarea
                    value={formData.responsibilities}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('responsibilities', e.target.value)}
                    className="mt-1.5 rounded-xl bg-background/50 border-white/10 min-h-[100px]"
                    placeholder="• Evaluate LLM outputs for accuracy..."
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Benefits
                  </label>
                  <Textarea
                    value={formData.benefits}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('benefits', e.target.value)}
                    className="mt-1.5 rounded-xl bg-background/50 border-white/10 min-h-[80px]"
                    placeholder="• Competitive hourly rate..."
                  />
                </div>
              </Card>
            </div>

            {/* Sidebar - 1/3 */}
            <div className="space-y-6">
              {/* Status Card */}
              <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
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
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('status', e.target.value)}
                    className="w-full mt-1.5 rounded-xl border bg-background/50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {JOB_STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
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
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('expires_at', e.target.value || null)}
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
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('application_deadline', e.target.value || null)}
                    className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                  />
                </div>

                <div className="space-y-2 pt-2">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_featured}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('is_featured', e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                    />
                    <span className="text-sm font-medium flex items-center gap-1.5">
                      <Star className="h-4 w-4 text-amber-500" />
                      Featured Job
                    </span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_urgent}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('is_urgent', e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                    />
                    <span className="text-sm font-medium flex items-center gap-1.5">
                      <Zap className="h-4 w-4 text-destructive" />
                      Urgent Hiring
                    </span>
                  </label>
                </div>
              </Card>

              {/* Employment Details Card */}
              <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Building2 className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Employment Details</h3>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Employment Type
                  </label>
                  <select
                    value={formData.employment_type}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('employment_type', e.target.value)}
                    className="w-full mt-1.5 rounded-xl border bg-background/50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {EMPLOYMENT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Experience Level
                  </label>
                  <select
                    value={formData.experience_level}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('experience_level', e.target.value)}
                    className="w-full mt-1.5 rounded-xl border bg-background/50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="">Select experience level...</option>
                    {EXPERIENCE_LEVELS.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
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
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('is_remote', e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                    />
                    <span className="text-sm font-medium">Remote</span>
                  </div>
                  {!formData.is_remote && (
                    <Input
                      value={formData.location}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('location', e.target.value)}
                      className="mt-2 rounded-xl bg-background/50 border-white/10"
                      placeholder="e.g. San Francisco, CA"
                    />
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Countries Hiring From
                  </label>
                  <div className="flex flex-wrap gap-1.5 mt-1.5 p-2 rounded-xl bg-muted/20 border border-border/50 min-h-[40px]">
                    {formData.countries.map((country) => (
                      <span
                        key={country}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-primary/10 border border-primary/20 text-xs"
                      >
                        {country}
                        <button
                          type="button"
                          onClick={() => removeCountry(country)}
                          className="hover:text-destructive transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-1.5">
                    <Input
                      value={countryInput}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCountryInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCountry();
                        }
                      }}
                      placeholder="Add country..."
                      className="flex-1 rounded-xl bg-background/50 border-white/10 text-sm"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addCountry}
                      className="shrink-0 rounded-xl"
                      size="sm"
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Salary Card */}
              <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <DollarSign className="h-5 w-5 text-emerald-500" />
                  <h3 className="font-semibold">Compensation</h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Min
                    </label>
                    <Input
                      type="number"
                      value={formData.salary_min || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('salary_min', e.target.value ? parseFloat(e.target.value) : null)}
                      className="mt-1 rounded-xl bg-background/50 border-white/10"
                      placeholder="30"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Max
                    </label>
                    <Input
                      type="number"
                      value={formData.salary_max || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('salary_max', e.target.value ? parseFloat(e.target.value) : null)}
                      className="mt-1 rounded-xl bg-background/50 border-white/10"
                      placeholder="45"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Currency
                  </label>
                  <select
                    value={formData.salary_currency}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('salary_currency', e.target.value)}
                    className="w-full mt-1 rounded-xl border bg-background/50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {CURRENCIES.map((currency) => (
                      <option key={currency.value} value={currency.value}>
                        {currency.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Salary Type
                  </label>
                  <select
                    value={formData.salary_type}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('salary_type', e.target.value)}
                    className="w-full mt-1 rounded-xl border bg-background/50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {SALARY_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </Card>

              {/* Project Details Card */}
              <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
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
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('payment_type', e.target.value)}
                    className="w-full mt-1.5 rounded-xl border bg-background/50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {PAYMENT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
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
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('project_type', e.target.value)}
                    className="w-full mt-1.5 rounded-xl border bg-background/50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {PROJECT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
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
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('duration', e.target.value)}
                    className="w-full mt-1.5 rounded-xl border bg-background/50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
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
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('estimated_application_time', e.target.value ? Number(e.target.value) : null)}
                    className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                    placeholder="15"
                  />
                </div>
              </Card>

              {/* Skills Card */}
              <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Hash className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Required Skills</h3>
                </div>

                <div>
                  <div className="flex flex-wrap gap-1.5 mb-2 p-2 rounded-xl bg-muted/20 border border-border/50 min-h-[40px]">
                    {formData.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-primary/10 border border-primary/20 text-xs text-primary"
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
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={skillInput}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSkillInput(e.target.value)}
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
                </div>
              </Card>

              {/* Categories Card */}
              <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Layers className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Categories</h3>
                </div>

                <div>
                  <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-muted/20 border border-border/50">
                    {categories.map((category) => {
                      const isSelected = formData.category_ids.includes(category.id);
                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => toggleCategory(category.id)}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                            isSelected
                              ? 'bg-primary text-primary-foreground shadow-sm'
                              : 'bg-background hover:bg-muted text-muted-foreground border border-border/50'
                          )}
                        >
                          {category.name}
                        </button>
                      );
                    })}
                  </div>
                  {formData.category_ids.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {formData.category_ids.length} category{formData.category_ids.length > 1 ? 'ies' : ''} selected
                    </p>
                  )}
                </div>
              </Card>

              {/* Links Card */}
              <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Globe className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Application Links</h3>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Application URL
                  </label>
                  <Input
                    value={formData.application_url}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('application_url', e.target.value)}
                    className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                    placeholder="https://company.com/jobs/apply"
                    type="url"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Referral URL
                  </label>
                  <Input
                    value={formData.referral_url}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('referral_url', e.target.value)}
                    className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                    placeholder="https://company.com/jobs/apply?ref=ai-seeker"
                    type="url"
                  />
                  <p className="text-[10px] text-emerald-500 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Using this link helps support our platform at no cost to users
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Reference ID
                  </label>
                  <Input
                    value={formData.reference_id}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('reference_id', e.target.value)}
                    className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                    placeholder="JOB-2024-001"
                  />
                </div>
              </Card>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <Link href="/admin/jobs">
              <Button variant="ghost" className="gap-2 rounded-xl">
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/90 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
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
        </form>
      </div>
    </div>
  );
}