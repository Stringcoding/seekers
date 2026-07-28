'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Briefcase,
  Plus,
  Search,
  Edit,
  Trash2,
  Save,
  X,
  Sparkles,
  Loader2,
  RefreshCw,
  Grid,
  List,
  Eye,
  EyeOff,
  ExternalLink,
  MapPin,
  Users,
  DollarSign,
  Star,
  Shield,
  Zap,
  TrendingUp,
  Building2,
  CheckCircle2,
  PauseCircle,
  BarChart2,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// ============================================
// TYPES
// ============================================

interface Job {
  id: string;
  title: string;
  slug: string;
  company_id: string;
  description?: string;
  requirements?: string;
  responsibilities?: string;
  benefits?: string;
  location?: string;
  is_remote: boolean;
  countries: string[];
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  salary_type: string;
  experience_level: string;
  application_url?: string;
  referral_url?: string;
  reference_id?: string;
  is_featured: boolean;
  is_urgent?: boolean;
  status: string;
  expires_at: string | null;
  created_at?: string;
  updated_at?: string;
  companies?: {
    name: string;
    slug: string;
  };
  applications_count?: number;
  views?: number;
}

interface Company {
  id: string;
  name: string;
  slug: string;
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

const JOB_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'filled', label: 'Filled' },
  { value: 'expired', label: 'Expired' },
  { value: 'archived', label: 'Archived' },
];

// ============================================
// COMPONENT
// ============================================

export default function AdminJobsPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  // ✅ FIXED: Use individual toast methods
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [jobs, setJobs] = useState<Job[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterFeatured, setFilterFeatured] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<Job>>({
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

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch jobs and companies
  useEffect(() => {
    if (!isAdmin) return;
    fetchData();
  }, [isAdmin]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch companies for dropdown
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('id, name, slug')
        .order('name');

      if (companiesError) throw companiesError;
      setCompanies(companiesData || []);

      // Fetch jobs with company details
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select(`
          *,
          companies:company_id (
            name,
            slug
          )
        `)
        .order('created_at', { ascending: false });

      if (jobsError) throw jobsError;
      setJobs(jobsData || []);

    } catch (error: any) {
      console.error('Error fetching data:', error);
      addError('Failed to load jobs data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
    addSuccess('Jobs refreshed');
  };

  // Auto-generate slug from title
  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  // Handle form changes
  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (field === 'title') {
      setFormData(prev => ({ ...prev, slug: generateSlug(value) }));
    }
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Validate quick form
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.title?.trim()) errors.title = 'Job title is required';
    if (!formData.slug?.trim()) {
      errors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }
    if (!formData.company_id) errors.company_id = 'Please select a company';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle update job
  const handleUpdate = async (id: string) => {
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      // Check if slug exists for other jobs
      const { data: existing, error: checkError } = await supabase
        .from('jobs')
        .select('slug')
        .eq('slug', formData.slug)
        .neq('id', id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        setFormErrors({ slug: 'A job with this slug already exists' });
        setIsSubmitting(false);
        return;
      }

      const { data, error } = await supabase
        .from('jobs')
        .update({
          title: formData.title,
          slug: formData.slug,
          company_id: formData.company_id,
          employment_type: formData.employment_type,
          status: formData.status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setJobs(prev => prev.map(j =>
        j.id === id ? { ...data, companies: companies.find(c => c.id === data.company_id) } : j
      ));
      setEditingId(null);
      resetForm();
      addSuccess('Job updated successfully');

    } catch (error: any) {
      console.error('Error updating job:', error);
      addError('Failed to update job');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete job
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this job? This action cannot be undone.')) return;

    try {
      const { error } = await supabase
        .from('jobs')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setJobs(prev => prev.filter(j => j.id !== id));
      addSuccess('Job deleted successfully');

    } catch (error: any) {
      console.error('Error deleting job:', error);
      addError('Failed to delete job');
    }
  };

  // Toggle status (Active / Paused)
  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';

    try {
      const { error } = await supabase
        .from('jobs')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      setJobs(prev => prev.map(j =>
        j.id === id ? { ...j, status: newStatus } : j
      ));
      addSuccess(`Job ${newStatus === 'active' ? 'activated' : 'paused'}`);

    } catch (error: any) {
      console.error('Error toggling job status:', error);
      addError('Failed to update job status');
    }
  };

  const resetForm = () => {
    setFormData({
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
    setFormErrors({});
  };

  const startEditing = (job: Job) => {
    setEditingId(job.id);
    setFormData({
      title: job.title,
      slug: job.slug,
      company_id: job.company_id,
      employment_type: job.employment_type,
      status: job.status,
    });
    setFormErrors({});
  };

  const cancelEditing = () => {
    setEditingId(null);
    resetForm();
  };

  // Filter jobs
  const filteredJobs = jobs.filter(job => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        job.title?.toLowerCase().includes(query) ||
        job.slug?.toLowerCase().includes(query) ||
        (job.companies?.name?.toLowerCase().includes(query) || false);
      if (!matchesSearch) return false;
    }

    if (filterStatus !== 'all' && job.status !== filterStatus) return false;
    if (filterType !== 'all' && job.employment_type !== filterType) return false;
    if (filterFeatured === 'featured' && !job.is_featured) return false;
    if (filterFeatured === 'unfeatured' && job.is_featured) return false;

    return true;
  });

  // Badge styling helpers
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'active': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      'paused': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
      'filled': 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
      'expired': 'bg-muted/50 text-muted-foreground border-border/50',
      'archived': 'bg-muted/50 text-muted-foreground border-border/50',
    };
    return colors[status] || 'bg-muted/50 text-muted-foreground border-border/50';
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'contract': 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
      'full-time': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      'one-time-gig': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
      'part-time': 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
      'freelance': 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/30',
    };
    return colors[type] || 'bg-muted/50 text-muted-foreground border-border/50';
  };

  const formatSalary = (job: Job) => {
    if (job.salary_min && job.salary_max) {
      return `${job.salary_currency} ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}`;
    }
    if (job.salary_min) {
      return `${job.salary_currency} ${job.salary_min.toLocaleString()}+`;
    }
    return 'N/A';
  };

  const getSalaryTypeLabel = (type?: string) => {
    const labels: Record<string, string> = {
      'hourly': '/hr',
      'yearly': '/yr',
      'monthly': '/mo',
      'per-project': '/proj',
      'per-task': '/task',
    };
    return labels[type || ''] || '';
  };

  // Loading skeleton
  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Skeleton className="h-10 w-64 rounded-xl bg-card/60 backdrop-blur-md" />
          <Skeleton className="h-10 w-36 rounded-xl bg-card/60 backdrop-blur-md" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-60 rounded-2xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
      </div>
    );
  }

  // Not admin view
  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-card/40 backdrop-blur-xl border border-border/50 p-8 rounded-3xl shadow-2xl space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
            <Shield className="h-8 w-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold font-heading">Access Restricted</h1>
          <p className="text-muted-foreground text-sm">
            Administrator credentials are required to view and manage listings.
          </p>
          <Link href="/admin" className="inline-block pt-2">
            <Button className="rounded-xl shadow-lg shadow-primary/20">Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-7xl">
      {/* Dynamic Background Glow Elements for Glassmorphism */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute top-1/3 right-10 w-[350px] h-[350px] bg-sky-500/10 blur-[100px] rounded-full" />
      </div>

      {/* Header Glass Section */}
      <div className="relative overflow-hidden rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary mb-2">
              <Briefcase className="h-3.5 w-3.5" />
              <span>Admin Management Portal</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold font-heading tracking-tight">
              Job Listings
            </h1>
            <p className="text-muted-foreground text-sm max-w-xl">
              Monitor, publish, edit, and organize all active opportunities on your platform from one central dashboard.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="rounded-xl backdrop-blur-md bg-background/50 border-white/10 hover:bg-background/80 transition-all gap-2"
            >
              <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
              <span>Refresh</span>
            </Button>
            <Link href="/admin/jobs/new">
              <Button className="rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all gap-2 bg-gradient-to-r from-primary to-primary/90">
                <Plus className="h-4 w-4" />
                <span>New Job</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats Glass Cards */}
      {jobs.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <Card className="p-4 rounded-2xl bg-card/40 backdrop-blur-md border border-white/10 dark:border-white/5 hover:border-primary/30 transition-all shadow-lg space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Total Jobs</span>
              <BarChart2 className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl font-bold">{jobs.length}</div>
            <div className="text-[11px] text-muted-foreground">All time listings</div>
          </Card>

          <Card className="p-4 rounded-2xl bg-card/40 backdrop-blur-md border border-white/10 dark:border-white/5 hover:border-emerald-500/30 transition-all shadow-lg space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Active</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold text-emerald-500">
              {jobs.filter(j => j.status === 'active').length}
            </div>
            <div className="text-[11px] text-muted-foreground">Live on job board</div>
          </Card>

          <Card className="p-4 rounded-2xl bg-card/40 backdrop-blur-md border border-white/10 dark:border-white/5 hover:border-amber-500/30 transition-all shadow-lg space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Paused</span>
              <PauseCircle className="h-4 w-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-500">
              {jobs.filter(j => j.status === 'paused').length}
            </div>
            <div className="text-[11px] text-muted-foreground">Hidden from public</div>
          </Card>

          <Card className="p-4 rounded-2xl bg-card/40 backdrop-blur-md border border-white/10 dark:border-white/5 hover:border-sky-500/30 transition-all shadow-lg space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Featured</span>
              <Star className="h-4 w-4 text-sky-500" />
            </div>
            <div className="text-2xl font-bold text-sky-500">
              {jobs.filter(j => j.is_featured).length}
            </div>
            <div className="text-[11px] text-muted-foreground">Highlighted slots</div>
          </Card>

          <Card className="p-4 rounded-2xl bg-card/40 backdrop-blur-md border border-white/10 dark:border-white/5 hover:border-destructive/30 transition-all shadow-lg space-y-1 col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Urgent</span>
              <Zap className="h-4 w-4 text-destructive" />
            </div>
            <div className="text-2xl font-bold text-destructive">
              {jobs.filter(j => j.is_urgent).length}
            </div>
            <div className="text-[11px] text-muted-foreground">Priority hiring</div>
          </Card>
        </div>
      )}

      {/* Glass Filter & Toolbar */}
      <div className="p-4 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search listings by title, company, or slug..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="pl-10 rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 focus:border-transparent transition-all"
          />
        </div>

        {/* Filter Dropdowns & View Toggles */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filterStatus}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterStatus(e.target.value)}
            className="bg-background/50 border border-white/10 backdrop-blur-md rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer transition-all hover:bg-background/80"
          >
            <option value="all">All Statuses</option>
            {JOB_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>{status.label}</option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterType(e.target.value)}
            className="bg-background/50 border border-white/10 backdrop-blur-md rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer transition-all hover:bg-background/80"
          >
            <option value="all">All Types</option>
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>

          <select
            value={filterFeatured}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterFeatured(e.target.value)}
            className="bg-background/50 border border-white/10 backdrop-blur-md rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer transition-all hover:bg-background/80"
          >
            <option value="all">All Visibility</option>
            <option value="featured">Featured Only</option>
            <option value="unfeatured">Standard Only</option>
          </select>

          <div className="flex items-center gap-1 p-1 bg-background/50 border border-white/10 backdrop-blur-md rounded-xl">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-1.5 rounded-lg transition-all',
                viewMode === 'grid' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:bg-muted/50'
              )}
              title="Grid View"
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-1.5 rounded-lg transition-all',
                viewMode === 'list' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:bg-muted/50'
              )}
              title="List View"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs text-muted-foreground font-medium">
          Showing <strong className="text-foreground">{filteredJobs.length}</strong> of {jobs.length} jobs
        </span>
      </div>

      {/* Main Jobs Listing */}
      {filteredJobs.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <Card
                key={job.id}
                className="group relative bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 rounded-3xl overflow-hidden p-6 flex flex-col justify-between"
              >
                {editingId === job.id ? (
                  /* Inline Edit Glass Form */
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-primary uppercase tracking-wider">Quick Edit</h4>
                    <div>
                      <Input
                        value={formData.title || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('title', e.target.value)}
                        className={cn('text-xs bg-background/60', formErrors.title && 'border-destructive')}
                        placeholder="Job title"
                      />
                      {formErrors.title && <p className="text-[10px] text-destructive mt-1">{formErrors.title}</p>}
                    </div>

                    <div>
                      <Input
                        value={formData.slug || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('slug', e.target.value)}
                        className={cn('text-xs bg-background/60', formErrors.slug && 'border-destructive')}
                        placeholder="Slug"
                      />
                      {formErrors.slug && <p className="text-[10px] text-destructive mt-1">{formErrors.slug}</p>}
                    </div>

                    <div>
                      <select
                        value={formData.company_id || ''}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('company_id', e.target.value)}
                        className={cn('w-full rounded-xl border bg-background/60 px-3 py-2 text-xs', formErrors.company_id && 'border-destructive')}
                      >
                        <option value="">Select company...</option>
                        {companies.map((company) => (
                          <option key={company.id} value={company.id}>{company.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={formData.employment_type}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('employment_type', e.target.value)}
                        className="rounded-xl border bg-background/60 px-2 py-1.5 text-xs"
                      >
                        {EMPLOYMENT_TYPES.map((type) => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                      <select
                        value={formData.status}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>handleFormChange('status', e.target.value)}
                        className="rounded-xl border bg-background/60 px-2 py-1.5 text-xs"
                      >
                        {JOB_STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>{status.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button size="sm" onClick={() => handleUpdate(job.id)} disabled={isSubmitting} className="gap-1 flex-1 rounded-xl text-xs">
                        {isSubmitting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                        Save
                      </Button>
                      <Button size="sm" variant="outline" onClick={cancelEditing} className="gap-1 rounded-xl text-xs">
                        <X className="h-3 w-3" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* Card View Mode */
                  <>
                    <div className="space-y-4">
                      {/* Top Row Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary text-sm flex-shrink-0">
                            {job.companies?.name?.charAt(0) || 'J'}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-base line-clamp-1 group-hover:text-primary transition-colors">
                              {job.title}
                            </h3>
                            <p className="text-xs text-muted-foreground line-clamp-1 flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {job.companies?.name || 'Unassigned'}
                            </p>
                          </div>
                        </div>

                        {/* Badges Stack */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {job.is_featured && (
                            <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20 p-1 rounded-lg">
                              <Star className="h-3 w-3 fill-amber-500" />
                            </Badge>
                          )}
                          {job.is_urgent && (
                            <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 p-1 rounded-lg">
                              <Zap className="h-3 w-3 fill-destructive" />
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Pills */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge className={cn('text-[11px] font-medium border rounded-lg px-2 py-0.5', getStatusColor(job.status))}>
                          {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                        </Badge>
                        <Badge className={cn('text-[11px] font-medium border rounded-lg px-2 py-0.5', getTypeColor(job.employment_type))}>
                          {EMPLOYMENT_TYPES.find(t => t.value === job.employment_type)?.label || job.employment_type}
                        </Badge>
                        {job.is_remote && (
                          <Badge variant="outline" className="text-[11px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20 rounded-lg px-2 py-0.5 gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Remote
                          </Badge>
                        )}
                      </div>

                      {/* Job Metadata Grid */}
                      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground pt-1">
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin className="h-3.5 w-3.5 text-primary/70 flex-shrink-0" />
                          <span className="truncate">{job.is_remote ? 'Remote' : (job.location || 'N/A')}</span>
                        </div>
                        <div className="flex items-center gap-1.5 truncate">
                          <DollarSign className="h-3.5 w-3.5 text-emerald-500/70 flex-shrink-0" />
                          <span className="truncate">{formatSalary(job)}{getSalaryTypeLabel(job.salary_type)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-sky-500/70 flex-shrink-0" />
                          <span>{job.applications_count || 0} applicants</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Eye className="h-3.5 w-3.5 text-purple-500/70 flex-shrink-0" />
                          <span>{job.views || 0} views</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/10 dark:border-white/5">
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {job.created_at ? new Date(job.created_at).toLocaleDateString() : 'N/A'}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleToggleStatus(job.id, job.status)}
                          className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                          title={job.status === 'active' ? 'Pause' : 'Activate'}
                        >
                          {job.status === 'active' ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                          )}
                        </button>
                        <button
                          onClick={() => startEditing(job)}
                          className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                        </button>
                        <Link href={`/jobs/${job.slug}`} target="_blank">
                          <button className="p-1.5 rounded-lg hover:bg-background/80 transition-colors" title="View Public Page">
                            <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-primary" />
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDelete(job.id)}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </Card>
            ))}
          </div>
        ) : (
          /* List Mode Table with Glass Styling */
          <div className="rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-background/50 border-b border-white/10 dark:border-white/5 text-xs text-muted-foreground uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Job Details</th>
                    <th className="px-6 py-4">Company</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Applications</th>
                    <th className="px-6 py-4">Posted Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-primary/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                            {job.title}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1">
                            {job.is_featured && <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20">Featured</Badge>}
                            {job.is_urgent && <Badge variant="outline" className="text-[10px] bg-destructive/10 text-destructive border-destructive/20">Urgent</Badge>}
                            {job.is_remote && <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Remote</Badge>}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground font-medium">
                        {job.companies?.name || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={cn('text-xs border rounded-lg', getTypeColor(job.employment_type))}>
                          {EMPLOYMENT_TYPES.find(t => t.value === job.employment_type)?.label || job.employment_type}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={cn('text-xs border rounded-lg', getStatusColor(job.status))}>
                          {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {job.applications_count || 0}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground text-xs">
                        {job.created_at ? new Date(job.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => startEditing(job)}
                            className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(job.id, job.status)}
                            className="p-1.5 rounded-lg hover:bg-background/80 transition-colors"
                            title={job.status === 'active' ? 'Pause' : 'Activate'}
                          >
                            {job.status === 'active' ? (
                              <EyeOff className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                            ) : (
                              <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                            )}
                          </button>
                          <Link href={`/jobs/${job.slug}`} target="_blank">
                            <button className="p-1.5 rounded-lg hover:bg-background/80 transition-colors" title="View">
                              <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-primary" />
                            </button>
                          </Link>
                          <button
                            onClick={() => handleDelete(job.id)}
                            className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        /* Empty State */
        <div className="rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 p-12 text-center shadow-xl space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-muted/30 border border-white/10 flex items-center justify-center">
            <Briefcase className="h-8 w-8 text-muted-foreground/60" />
          </div>
          <h3 className="text-lg font-bold">No jobs matching criteria</h3>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto">
            {searchQuery ? 'Try clearing your search terms or filters to reveal more results.' : 'Get started by creating your first job listing.'}
          </p>
          {!searchQuery && (
            <Link href="/admin/jobs/new" className="inline-block pt-2">
              <Button className="rounded-xl shadow-lg shadow-primary/20 gap-2">
                <Plus className="h-4 w-4" />
                Create Job
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}