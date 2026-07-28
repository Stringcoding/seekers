'use client';

import { useState, useEffect } from 'react';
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
  HelpCircle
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
// TYPES
// ============================================

interface Company {
  id: string;
  name: string;
  slug: string;
}

interface JobFormData {
  title: string;
  slug: string;
  company_id: string;
  description: string;
  requirements: string;
  responsibilities: string;
  benefits: string;
  location: string;
  is_remote: boolean;
  countries: string[];
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  salary_type: string;
  experience_level: string;
  application_url: string;
  referral_url: string;
  reference_id: string;
  is_featured: boolean;
  is_urgent: boolean;
  status: string;
  expires_at: string | null;
}

// ============================================
// CONSTANTS
// ============================================

const EMPLOYMENT_TYPES = [
  { value: 'contract', label: 'Contract' },
  { value: 'full-time', label: 'Full-Time' },
  { value: 'one-time-gig', label: 'One-Time Gig' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'freelance', label: 'Freelance' },
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior' },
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
];

const COUNTRIES = [
  'United States', 'Canada', 'United Kingdom', 'Germany', 'France',
  'Australia', 'New Zealand', 'Ireland', 'Netherlands', 'Sweden',
  'Norway', 'Denmark', 'Finland', 'Spain', 'Italy',
  'Portugal', 'Poland', 'Czech Republic', 'Austria', 'Switzerland',
  'Belgium', 'Luxembourg', 'Singapore', 'Japan', 'South Korea',
  'India', 'Philippines', 'Nigeria', 'Kenya', 'South Africa',
  'Brazil', 'Mexico', 'Argentina', 'Chile', 'Colombia',
];

const JOB_STATUSES = [
  { value: 'active', label: 'Active - Live on Job Board' },
  { value: 'paused', label: 'Paused - Hidden from Public' },
  { value: 'draft', label: 'Draft - In Progress' },
];

// ============================================
// COMPONENT
// ============================================

export default function NewJobPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  // ✅ FIXED: Use individual toast methods
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<JobFormData>({
    title: '',
    slug: '',
    company_id: '',
    description: '',
    requirements: '',
    responsibilities: '',
    benefits: '',
    location: '',
    is_remote: true,
    countries: [],
    employment_type: 'contract',
    salary_min: null,
    salary_max: null,
    salary_currency: 'USD',
    salary_type: 'hourly',
    experience_level: 'mid',
    application_url: '',
    referral_url: '',
    reference_id: '',
    is_featured: false,
    is_urgent: false,
    status: 'active',
    expires_at: null,
  });

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch companies
  useEffect(() => {
    if (!isAdmin) return;
    fetchCompanies();
  }, [isAdmin]);

  const fetchCompanies = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('companies')
        .select('id, name, slug')
        .order('name');

      if (error) throw error;
      setCompanies(data || []);
    } catch (error: any) {
      console.error('Error fetching companies:', error);
      addError('Failed to load companies');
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
      // Check if slug exists
      const { data: existing, error: checkError } = await supabase
        .from('jobs')
        .select('slug')
        .eq('slug', formData.slug)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        setFormErrors({ slug: 'A job with this slug already exists' });
        setIsSubmitting(false);
        return;
      }

      const { data, error } = await supabase
        .from('jobs')
        .insert({
          title: formData.title,
          slug: formData.slug,
          company_id: formData.company_id,
          description: formData.description || null,
          requirements: formData.requirements || null,
          responsibilities: formData.responsibilities || null,
          benefits: formData.benefits || null,
          location: formData.location || null,
          is_remote: formData.is_remote,
          countries: formData.countries || [],
          employment_type: formData.employment_type,
          salary_min: formData.salary_min,
          salary_max: formData.salary_max,
          salary_currency: formData.salary_currency,
          salary_type: formData.salary_type,
          experience_level: formData.experience_level,
          application_url: formData.application_url || null,
          referral_url: formData.referral_url || null,
          reference_id: formData.reference_id || null,
          is_featured: formData.is_featured,
          is_urgent: formData.is_urgent,
          status: formData.status,
          expires_at: formData.expires_at || null,
          posted_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      addSuccess('Job created successfully!');
      router.push(`/admin/jobs`);

    } catch (error: any) {
      console.error('Error creating job:', error);
      addError('Failed to create job');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading state
  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          <Skeleton className="h-12 w-48 rounded-xl bg-card/60 backdrop-blur-md" />
          <Skeleton className="h-12 w-full rounded-xl bg-card/40 backdrop-blur-md" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl bg-card/40 backdrop-blur-md" />
            ))}
          </div>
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
                Create New Job
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Add a new opportunity to the AI job board
              </p>
            </div>
          </div>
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
                    {companies.length === 0 && (
                      <p className="text-xs text-amber-500 mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        No companies found. Please create a company first.
                      </p>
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
                    placeholder="Detailed description of the job, including what the role entails..."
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
                    placeholder="• Bachelor's degree in Computer Science
• 2+ years experience in AI training
• Strong analytical and writing skills"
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
                    placeholder="• Evaluate LLM outputs for accuracy
• Provide detailed feedback on model performance
• Write high-quality prompts for model training"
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
                    placeholder="• Competitive hourly rate
• Flexible working hours
• Opportunity to work with cutting-edge AI technology"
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
                    value={formData.expires_at || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('expires_at', e.target.value || null)}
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
                  <select
                    multiple
                    value={formData.countries}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                      const values = Array.from(e.target.selectedOptions, option => option.value);
                      handleFormChange('countries', values);
                    }}
                    className="w-full mt-1.5 rounded-xl border bg-background/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[100px]"
                  >
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    Hold Ctrl/Cmd to select multiple countries
                  </p>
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

              {/* Links Card */}
              <Card className="p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Globe className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Application Links</h3>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Application URL <span className="text-destructive">*</span>
                  </label>
                  <Input
                    value={formData.application_url}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('application_url', e.target.value)}
                    className="mt-1.5 rounded-xl bg-background/50 border-white/10"
                    placeholder="https://company.com/jobs/apply"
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
                  Creating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Publish Job
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}