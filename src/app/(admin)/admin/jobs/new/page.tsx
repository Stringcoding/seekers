'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Briefcase,
  ArrowLeft,
  Save,
  X,
  Loader2,
  Shield,
  Plus,
  Building2,
  MapPin,
  DollarSign,
  Zap,
  Star,
  Globe,
  Link as LinkIcon,
  FileText,
  ListChecks,
  Gift,
  Sparkles,
  Clock,
  CheckCircle2,
  Layers,
  Calendar,
  AlertCircle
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

// Employment type options
const EMPLOYMENT_TYPES = [
  { value: 'contract', label: 'Contract' },
  { value: 'full-time', label: 'Full-Time' },
  { value: 'one-time-gig', label: 'One-Time Gig' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'freelance', label: 'Freelance' },
];

// Experience level options
const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead' },
  { value: 'director', label: 'Director' },
];

// Salary type options
const SALARY_TYPES = [
  { value: 'hourly', label: 'Hourly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'per-project', label: 'Per Project' },
  { value: 'per-task', label: 'Per Task' },
];

// Job status options
const JOB_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'filled', label: 'Filled' },
  { value: 'expired', label: 'Expired' },
  { value: 'archived', label: 'Archived' },
];

// Currency options
const CURRENCY_OPTIONS = [
  'USD', 'EUR', 'GBP', 'NGN', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'BRL', 'ZAR'
];

// Country options
const COUNTRY_OPTIONS = [
  'Nigeria', 'United States', 'United Kingdom', 'Canada', 'India',
  'Germany', 'Philippines', 'Brazil', 'Australia', 'Kenya',
  'South Africa', 'Mexico', 'Spain', 'France', 'Italy',
  'Netherlands', 'Sweden', 'Norway', 'Denmark', 'Finland',
  'Poland', 'Ukraine', 'Romania', 'Bulgaria', 'Greece',
  'Turkey', 'Israel', 'United Arab Emirates', 'Saudi Arabia',
  'Singapore', 'Malaysia', 'Indonesia', 'Vietnam', 'Thailand',
  'Pakistan', 'Bangladesh', 'Egypt', 'Morocco', 'Tunisia',
  'Algeria', 'Ghana', 'Cameroon', 'Uganda', 'Tanzania',
  'Zimbabwe', 'Worldwide'
];

export default function CreateJobPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { toast } = useToast();
  const supabase = createClient();

  // State using dynamic types (any)
  const [companies, setCompanies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newCountry, setNewCountry] = useState('');

  const [formData, setFormData] = useState<any>({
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
    salary_min: '',
    salary_max: '',
    salary_currency: 'USD',
    salary_type: 'hourly',
    experience_level: 'mid',
    application_url: '',
    referral_url: '',
    reference_id: '',
    is_featured: false,
    is_urgent: false,
    status: 'active',
    expires_at: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      toast.addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, toast]);

  // Fetch companies
  useEffect(() => {
    if (!isAdmin) return;
    fetchCompanies();
  }, [isAdmin]);

  const fetchCompanies = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await (supabase as any)
        .from('companies')
        .select('id, name, slug')
        .order('name');

      if (error) throw error;
      setCompanies(data || []);
    } catch (error: any) {
      console.error('Error fetching companies:', error);
      toast.addError('Failed to load companies');
    } finally {
      setIsLoading(false);
    }
  };

  // Generate slug from title
  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  // Handle form changes
  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
    if (field === 'title') {
      setFormData((prev: any) => ({ ...prev, slug: generateSlug(value) }));
    }
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Handle country tag management
  const addCountry = (country: string) => {
    const trimmed = country.trim();
    if (!trimmed) return;
    if (formData.countries.includes(trimmed)) return;

    setFormData((prev: any) => ({
      ...prev,
      countries: [...prev.countries, trimmed]
    }));
    setNewCountry('');
  };

  const removeCountry = (country: string) => {
    setFormData((prev: any) => ({
      ...prev,
      countries: prev.countries.filter((c: string) => c !== country)
    }));
  };

  // Validate form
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
    if (!formData.employment_type) {
      errors.employment_type = 'Employment type is required';
    }
    if (!formData.experience_level) {
      errors.experience_level = 'Experience level is required';
    }
    if (formData.salary_min && formData.salary_max &&
      parseFloat(formData.salary_min) > parseFloat(formData.salary_max)) {
      errors.salary_min = 'Min salary cannot exceed max salary';
    }
    if (!formData.description?.trim()) {
      errors.description = 'Job description is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.addError('Please fix the errors before submitting');
      return;
    }

    setIsSubmitting(true);

    try {
      // Check if slug exists
      const { data: existing } = await (supabase as any)
        .from('jobs')
        .select('slug')
        .eq('slug', formData.slug)
        .single();

      if (existing) {
        setFormErrors({ slug: 'A job with this slug already exists' });
        setIsSubmitting(false);
        return;
      }

      const { error } = await (supabase as any)
        .from('jobs')
        .insert({
          title: formData.title.trim(),
          slug: formData.slug.trim(),
          company_id: formData.company_id,
          description: formData.description.trim(),
          requirements: formData.requirements.trim() || null,
          responsibilities: formData.responsibilities.trim() || null,
          benefits: formData.benefits.trim() || null,
          location: formData.location.trim() || null,
          is_remote: formData.is_remote,
          countries: formData.countries.length > 0 ? formData.countries : null,
          employment_type: formData.employment_type,
          salary_min: formData.salary_min ? parseFloat(formData.salary_min) : null,
          salary_max: formData.salary_max ? parseFloat(formData.salary_max) : null,
          salary_currency: formData.salary_currency,
          salary_type: formData.salary_type,
          experience_level: formData.experience_level,
          application_url: formData.application_url.trim() || null,
          referral_url: formData.referral_url.trim() || null,
          reference_id: formData.reference_id.trim() || null,
          is_featured: formData.is_featured,
          is_urgent: formData.is_urgent,
          status: formData.status,
          expires_at: formData.expires_at || null,
          posted_by: user?.id,
        });

      if (error) throw error;

      toast.addSuccess('Job created successfully!');
      router.push('/admin/jobs');

    } catch (error: any) {
      console.error('Error creating job:', error);
      toast.addError(error.message || 'Failed to create job');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading state
  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-xl bg-card/60 backdrop-blur-md" />
          <Skeleton className="h-10 w-64 rounded-xl bg-card/60 backdrop-blur-md" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-80 rounded-3xl bg-card/40 backdrop-blur-md" />
            <Skeleton className="h-80 rounded-3xl bg-card/40 backdrop-blur-md" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 rounded-3xl bg-card/40 backdrop-blur-md" />
            <Skeleton className="h-64 rounded-3xl bg-card/40 backdrop-blur-md" />
          </div>
        </div>
      </div>
    );
  }

  // Not admin
  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-card/40 backdrop-blur-xl border border-border/50 p-8 rounded-3xl shadow-2xl space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
            <Shield className="h-8 w-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold font-heading">Access Restricted</h1>
          <p className="text-muted-foreground text-sm">
            Administrator credentials are required to post new opportunities.
          </p>
          <Link href="/admin" className="inline-block pt-2">
            <Button className="rounded-xl shadow-lg shadow-primary/20">Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
      {/* Background Ambient Glow Effects */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute top-1/3 right-10 w-[350px] h-[350px] bg-emerald-500/10 blur-[100px] rounded-full" />
      </div>

      {/* Header Glass Section */}
      <div className="relative overflow-hidden rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <Link href="/admin/jobs" className="p-2 rounded-xl bg-background/50 hover:bg-background/80 border border-white/10 text-muted-foreground hover:text-primary transition-all">
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                <span>New Listing Editor</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold font-heading tracking-tight flex items-center gap-3">
              <Briefcase className="h-8 w-8 text-primary" />
              Create Job Listing
            </h1>
            <p className="text-muted-foreground text-sm max-w-xl">
              Publish a new opportunity to attract top talent. Fill out details across the modules below.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/admin/jobs">
              <Button variant="outline" className="rounded-xl backdrop-blur-md bg-background/50 border-white/10 hover:bg-background/80 transition-all gap-2">
                <X className="h-4 w-4" />
                <span>Cancel</span>
              </Button>
            </Link>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all gap-2 bg-gradient-to-r from-primary to-primary/90"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Publish Job</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Form Layout */}
      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-3 gap-8">

          {/* Main Left Columns */}
          <div className="lg:col-span-2 space-y-6">

            {/* 1. Basic Information */}
            <Card className="p-6 md:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-white/10 dark:border-white/5">
                <div className="w-9 h-9 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Basic Information</h2>
                  <p className="text-xs text-muted-foreground">Title, slug, company affiliation, and overall summary</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Job Title <span className="text-destructive">*</span>
                  </label>
                  <Input
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    className={cn(
                      'rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 transition-all',
                      formErrors.title && 'border-destructive focus:ring-destructive/40'
                    )}
                    placeholder="e.g. Senior AI Training Specialist"
                  />
                  {formErrors.title && (
                    <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {formErrors.title}
                    </p>
                  )}
                </div>

                {/* Slug */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    URL Slug <span className="text-destructive">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-mono">/jobs/</span>
                    <Input
                      value={formData.slug}
                      onChange={(e) => handleChange('slug', e.target.value)}
                      className={cn(
                        'pl-16 font-mono text-xs rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 transition-all',
                        formErrors.slug && 'border-destructive focus:ring-destructive/40'
                      )}
                      placeholder="senior-ai-training-specialist"
                    />
                  </div>
                  {formErrors.slug ? (
                    <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {formErrors.slug}
                    </p>
                  ) : (
                    <p className="text-[11px] text-muted-foreground mt-1">Auto-generated from title. Unique URL identifier.</p>
                  )}
                </div>

                {/* Company Select */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Company <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={formData.company_id}
                    onChange={(e) => handleChange('company_id', e.target.value)}
                    className={cn(
                      'w-full rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer',
                      formErrors.company_id && 'border-destructive'
                    )}
                  >
                    <option value="">Select a company...</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>{company.name}</option>
                    ))}
                  </select>
                  {formErrors.company_id && (
                    <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {formErrors.company_id}
                    </p>
                  )}
                  {companies.length === 0 && (
                    <p className="text-xs text-amber-500 mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> No companies found. Please create a company first.
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Description <span className="text-destructive">*</span>
                  </label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    className={cn(
                      'min-h-[140px] rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 transition-all',
                      formErrors.description && 'border-destructive'
                    )}
                    placeholder="Provide a comprehensive breakdown of this job opportunity..."
                  />
                  {formErrors.description && (
                    <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {formErrors.description}
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {/* 2. Requirements & Responsibilities */}
            <Card className="p-6 md:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-white/10 dark:border-white/5">
                <div className="w-9 h-9 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-500">
                  <ListChecks className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Requirements & Scope</h2>
                  <p className="text-xs text-muted-foreground">Detail what is expected from candidates</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Requirements
                  </label>
                  <Textarea
                    value={formData.requirements}
                    onChange={(e) => handleChange('requirements', e.target.value)}
                    className="min-h-[110px] rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 transition-all"
                    placeholder="• 3+ years experience with AI/ML evaluation&#10;• Strong domain background in Computer Science or related fields"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Responsibilities
                  </label>
                  <Textarea
                    value={formData.responsibilities}
                    onChange={(e) => handleChange('responsibilities', e.target.value)}
                    className="min-h-[110px] rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 transition-all"
                    placeholder="• Annotate, evaluate, and benchmark LLM outputs&#10;• Collaborate with prompt engineers and AI researchers"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Benefits & Perks
                  </label>
                  <Textarea
                    value={formData.benefits}
                    onChange={(e) => handleChange('benefits', e.target.value)}
                    className="min-h-[90px] rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 transition-all"
                    placeholder="• Flexible working hours&#10;• Competitive hourly rate in USD&#10;• Remote culture"
                  />
                </div>
              </div>
            </Card>

            {/* 3. Employment & Location Details */}
            <Card className="p-6 md:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-white/10 dark:border-white/5">
                <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Location & Modality</h2>
                  <p className="text-xs text-muted-foreground">Specify work arrangements and geographical eligibility</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Employment Type */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Employment Type <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={formData.employment_type}
                    onChange={(e) => handleChange('employment_type', e.target.value)}
                    className={cn(
                      'w-full rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer',
                      formErrors.employment_type && 'border-destructive'
                    )}
                  >
                    {EMPLOYMENT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                {/* Experience Level */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Experience Level <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={formData.experience_level}
                    onChange={(e) => handleChange('experience_level', e.target.value)}
                    className={cn(
                      'w-full rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer',
                      formErrors.experience_level && 'border-destructive'
                    )}
                  >
                    {EXPERIENCE_LEVELS.map((level) => (
                      <option key={level.value} value={level.value}>{level.label}</option>
                    ))}
                  </select>
                </div>

                {/* Primary Location text */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Primary Location / HQ
                  </label>
                  <Input
                    value={formData.location}
                    onChange={(e) => handleChange('location', e.target.value)}
                    className="rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 transition-all"
                    placeholder="e.g. San Francisco, CA or Remote"
                  />
                </div>

                {/* Remote Toggle */}
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-background/40 border border-white/10 backdrop-blur-md">
                  <div>
                    <div className="text-sm font-semibold">Remote Position</div>
                    <p className="text-xs text-muted-foreground">Open to remote applicants</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleChange('is_remote', !formData.is_remote)}
                    className={cn(
                      'w-12 h-6 rounded-full transition-all relative p-0.5 focus:outline-none',
                      formData.is_remote ? 'bg-primary' : 'bg-muted/80'
                    )}
                  >
                    <span className={cn(
                      'block w-5 h-5 rounded-full bg-white shadow-md transition-transform',
                      formData.is_remote ? 'translate-x-6' : 'translate-x-0'
                    )} />
                  </button>
                </div>

                {/* Allowed Countries Tags */}
                <div className="md:col-span-2 pt-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Allowed Countries
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={newCountry}
                      onChange={(e) => setNewCountry(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCountry(newCountry);
                        }
                      }}
                      placeholder="Type country name and click Add or press Enter..."
                      className="rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 transition-all"
                    />
                    <Button
                      type="button"
                      onClick={() => addCountry(newCountry)}
                      className="rounded-xl gap-1 shrink-0 bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30"
                      variant="ghost"
                    >
                      <Plus className="h-4 w-4" />
                      Add
                    </Button>
                  </div>

                  {/* Predefined Quick Select Pills */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {COUNTRY_OPTIONS.slice(0, 10).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => addCountry(c)}
                        disabled={formData.countries.includes(c)}
                        className={cn(
                          'text-[11px] px-2.5 py-1 rounded-lg border transition-all',
                          formData.countries.includes(c)
                            ? 'opacity-40 border-transparent bg-muted cursor-not-allowed'
                            : 'border-white/10 bg-background/30 hover:bg-primary/20 hover:border-primary/30'
                        )}
                      >
                        + {c}
                      </button>
                    ))}
                  </div>

                  {/* Selected Country Tags */}
                  {formData.countries.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-white/5">
                      {formData.countries.map((country: string) => (
                        <Badge
                          key={country}
                          variant="secondary"
                          className="px-3 py-1 rounded-xl bg-primary/10 border border-primary/20 text-primary gap-1.5 text-xs"
                        >
                          <Globe className="h-3 w-3" />
                          {country}
                          <button
                            type="button"
                            onClick={() => removeCountry(country)}
                            className="hover:text-destructive transition-colors ml-1"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                  <p className="text-[11px] text-muted-foreground mt-2">
                    Leave empty if job is open worldwide.
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Sidebar Columns */}
          <div className="space-y-6">

            {/* Salary Card */}
            <Card className="p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-white/10 dark:border-white/5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                  <DollarSign className="h-4 w-4" />
                </div>
                <h3 className="font-bold text-base">Compensation</h3>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                    Salary Type
                  </label>
                  <select
                    value={formData.salary_type}
                    onChange={(e) => handleChange('salary_type', e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                  >
                    {SALARY_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                    Currency
                  </label>
                  <select
                    value={formData.salary_currency}
                    onChange={(e) => handleChange('salary_currency', e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                  >
                    {CURRENCY_OPTIONS.map((currency) => (
                      <option key={currency} value={currency}>{currency}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Min Amount</label>
                    <Input
                      type="number"
                      value={formData.salary_min}
                      onChange={(e) => handleChange('salary_min', e.target.value)}
                      className="rounded-xl bg-background/50 border-white/10 text-xs"
                      placeholder="e.g. 40"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Max Amount</label>
                    <Input
                      type="number"
                      value={formData.salary_max}
                      onChange={(e) => handleChange('salary_max', e.target.value)}
                      className="rounded-xl bg-background/50 border-white/10 text-xs"
                      placeholder="e.g. 65"
                    />
                  </div>
                </div>
                {formErrors.salary_min && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" /> {formErrors.salary_min}
                  </p>
                )}
              </div>
            </Card>

            {/* Application Links */}
            <Card className="p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-white/10 dark:border-white/5">
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-500">
                  <LinkIcon className="h-4 w-4" />
                </div>
                <h3 className="font-bold text-base">Application Routes</h3>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                    Direct Application URL
                  </label>
                  <Input
                    value={formData.application_url}
                    onChange={(e) => handleChange('application_url', e.target.value)}
                    className="rounded-xl bg-background/50 border-white/10 text-xs"
                    placeholder="https://company.com/careers/apply"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                    Referral Link
                  </label>
                  <Input
                    value={formData.referral_url}
                    onChange={(e) => handleChange('referral_url', e.target.value)}
                    className="rounded-xl bg-background/50 border-white/10 text-xs"
                    placeholder="https://company.com/referral?ref=123"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                    Reference Code / ID
                  </label>
                  <Input
                    value={formData.reference_id}
                    onChange={(e) => handleChange('reference_id', e.target.value)}
                    className="rounded-xl bg-background/50 border-white/10 text-xs"
                    placeholder="e.g. JOB-AI-2026"
                  />
                </div>
              </div>
            </Card>

            {/* Publishing Settings & Toggles */}
            <Card className="p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-white/10 dark:border-white/5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                  <Clock className="h-4 w-4" />
                </div>
                <h3 className="font-bold text-base">Visibility & Expiry</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                    Publish Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-background/50 backdrop-blur-md px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                  >
                    {JOB_STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>{status.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
                    Expiration Date
                  </label>
                  <Input
                    type="date"
                    value={formData.expires_at}
                    onChange={(e) => handleChange('expires_at', e.target.value)}
                    className="rounded-xl bg-background/50 border-white/10 text-xs"
                  />
                </div>

                {/* Featured Switch */}
                <div className="flex items-center justify-between p-3 rounded-2xl bg-background/40 border border-white/10 backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-amber-500" />
                    <div>
                      <div className="text-xs font-semibold">Featured Slot</div>
                      <p className="text-[10px] text-muted-foreground">Highlight on homepage</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleChange('is_featured', !formData.is_featured)}
                    className={cn(
                      'w-10 h-5 rounded-full transition-all relative p-0.5 focus:outline-none',
                      formData.is_featured ? 'bg-amber-500' : 'bg-muted'
                    )}
                  >
                    <span className={cn(
                      'block w-4 h-4 rounded-full bg-white shadow-md transition-transform',
                      formData.is_featured ? 'translate-x-5' : 'translate-x-0'
                    )} />
                  </button>
                </div>

                {/* Urgent Switch */}
                <div className="flex items-center justify-between p-3 rounded-2xl bg-background/40 border border-white/10 backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-destructive" />
                    <div>
                      <div className="text-xs font-semibold">Urgent Priority</div>
                      <p className="text-[10px] text-muted-foreground">Mark with high priority pill</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleChange('is_urgent', !formData.is_urgent)}
                    className={cn(
                      'w-10 h-5 rounded-full transition-all relative p-0.5 focus:outline-none',
                      formData.is_urgent ? 'bg-destructive' : 'bg-muted'
                    )}
                  >
                    <span className={cn(
                      'block w-4 h-4 rounded-full bg-white shadow-md transition-transform',
                      formData.is_urgent ? 'translate-x-5' : 'translate-x-0'
                    )} />
                  </button>
                </div>
              </div>
            </Card>

            {/* Quick Actions Panel */}
            <Card className="p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-3">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-2xl py-6 font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all gap-2 bg-gradient-to-r from-primary to-primary/90"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Publishing Listing...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Publish Job Listing</span>
                  </>
                )}
              </Button>
              <Link href="/admin/jobs" className="block">
                <Button variant="outline" type="button" className="w-full rounded-2xl py-5 border-white/10 backdrop-blur-md bg-background/50 hover:bg-background/80 transition-all">
                  Cancel & Exit
                </Button>
              </Link>
            </Card>

          </div>
        </div>
      </form>
    </div>
  );
}