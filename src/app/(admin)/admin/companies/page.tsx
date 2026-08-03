'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  Plus,
  Search,
  Edit,
  Trash2,
  Save,
  X,
  Loader2,
  CheckCircle2,
  RefreshCw,
  Grid,
  List,
  Globe,
  MapPin,
  Users,
  Briefcase,
  Star,
  ShieldCheck,
  Calendar,
  Sparkles,
  Layers,
  ExternalLink,
  MoreVertical,
  HelpCircle,
  AlertCircle,
  Clock,
  Tag,
  BriefcaseBusiness,
  Eye,
  Link as LinkIcon,
  ChevronLeft,
  ChevronRight,
  Download
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// ============================================
// TYPES
// ============================================

export interface Company {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  logo_url?: string | null;
  website_url?: string | null;
  referral_program?: string | null;
  is_verified?: boolean;
  is_featured?: boolean;
  founded_year?: number | null;
  headquarters?: string | null;
  company_size?: string | null;
  industry?: string | null;
  created_at?: string;
  updated_at?: string;
  job_count?: number;
  total_applications?: number;
  total_views?: number;
}

interface Stats {
  total: number;
  verified: number;
  featured: number;
  with_jobs: number;
  total_jobs: number;
  total_applications: number;
  total_views: number;
  new_this_week: number;
  new_this_month: number;
}

// ============================================
// CONSTANTS
// ============================================

const COMPANY_SIZE_OPTIONS = [
  { value: '1-10', label: '1-10 employees' },
  { value: '11-50', label: '11-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '201-500', label: '201-500 employees' },
  { value: '501-1000', label: '501-1000 employees' },
  { value: '1001-5000', label: '1001-5000 employees' },
  { value: '5001-10000', label: '5001-10000 employees' },
  { value: '10000+', label: '10000+ employees' },
];

const INDUSTRY_OPTIONS = [
  { value: 'ai-ml', label: 'AI & Machine Learning' },
  { value: 'data-science', label: 'Data Science & Analytics' },
  { value: 'software', label: 'Software Development' },
  { value: 'cloud', label: 'Cloud Computing' },
  { value: 'cybersecurity', label: 'Cybersecurity' },
  { value: 'robotics', label: 'Robotics' },
  { value: 'computer-vision', label: 'Computer Vision' },
  { value: 'nlp', label: 'Natural Language Processing' },
  { value: 'automation', label: 'Automation' },
  { value: 'other', label: 'Other' },
];

const SORT_OPTIONS = [
  { value: 'name', label: 'By Name' },
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'jobs', label: 'Most Jobs' },
  { value: 'applications', label: 'Most Applications' },
  { value: 'views', label: 'Most Views' },
];

const ITEMS_PER_PAGE = 12;

// ============================================
// COMPONENT
// ============================================

export default function AdminCompaniesPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [companies, setCompanies] = useState<Company[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState({
    verified: 'all' as 'all' | 'verified' | 'unverified',
    featured: 'all' as 'all' | 'featured' | 'unfeatured',
    hasJobs: 'all' as 'all' | 'has-jobs' | 'no-jobs',
    industry: 'all',
  });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [viewingCompany, setViewingCompany] = useState<Company | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [formProgress, setFormProgress] = useState(0);
  const [showHelp, setShowHelp] = useState<Record<string, boolean>>({});

  // Form state
  const [formData, setFormData] = useState<Partial<Company>>({
    name: '',
    slug: '',
    description: '',
    logo_url: '',
    website_url: '',
    referral_program: '',
    is_verified: false,
    is_featured: false,
    founded_year: null,
    headquarters: '',
    company_size: '',
    industry: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auth Guard
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch companies & stats
  useEffect(() => {
    if (!isAdmin) return;
    fetchData();
  }, [isAdmin]);

  // Calculate form progress
  useEffect(() => {
    const requiredFields = [formData.name, formData.slug];
    const filledCount = requiredFields.filter(f => f && typeof f === 'string' && f.trim().length > 0).length;
    const progress = Math.round((filledCount / requiredFields.length) * 100);
    setFormProgress(progress);
  }, [formData]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filters, sortBy, sortOrder]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Fetch all companies with filters & sorting
      let query = supabase.from('companies').select('*');

      if (searchQuery) {
        query = query.or(
          `name.ilike.%${searchQuery}%,slug.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,headquarters.ilike.%${searchQuery}%`
        );
      }

      if (filters.verified === 'verified') query = query.eq('is_verified', true);
      else if (filters.verified === 'unverified') query = query.eq('is_verified', false);

      if (filters.featured === 'featured') query = query.eq('is_featured', true);
      else if (filters.featured === 'unfeatured') query = query.eq('is_featured', false);

      if (filters.industry !== 'all') query = query.eq('industry', filters.industry);

      switch (sortBy) {
        case 'name':
          query = query.order('name', { ascending: sortOrder === 'asc' });
          break;
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        default:
          query = query.order('name', { ascending: true });
      }

      const { data: companiesData, error: compError } = await query;
      if (compError) throw compError;

      // 2. Fetch jobs data efficiently in batch for aggregated metrics
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select('company_id, applications_count, views_count');

      if (jobsError) throw jobsError;

      // Aggregate metrics per company
      const jobMetricsMap = new Map<string, { count: number; applications: number; views: number }>();
      
      for (const job of jobsData || []) {
        if (!job.company_id) continue;
        const current = jobMetricsMap.get(job.company_id) || { count: 0, applications: 0, views: 0 };
        jobMetricsMap.set(job.company_id, {
          count: current.count + 1,
          applications: current.applications + (job.applications_count || 0),
          views: current.views + (job.views_count || 0),
        });
      }

      const processedCompanies = (companiesData || []).map((company: Company) => {
        const metrics = jobMetricsMap.get(company.id) || { count: 0, applications: 0, views: 0 };
        return {
          ...company,
          job_count: metrics.count,
          total_applications: metrics.applications,
          total_views: metrics.views,
        };
      });

      // Post-sorting for aggregated metrics
      let finalCompanies = processedCompanies;
      if (sortBy === 'jobs') {
        finalCompanies.sort((a, b) => (sortOrder === 'asc' ? (a.job_count || 0) - (b.job_count || 0) : (b.job_count || 0) - (a.job_count || 0)));
      } else if (sortBy === 'applications') {
        finalCompanies.sort((a, b) => (sortOrder === 'asc' ? (a.total_applications || 0) - (b.total_applications || 0) : (b.total_applications || 0) - (a.total_applications || 0)));
      } else if (sortBy === 'views') {
        finalCompanies.sort((a, b) => (sortOrder === 'asc' ? (a.total_views || 0) - (b.total_views || 0) : (b.total_views || 0) - (a.total_views || 0)));
      }

      // Filter by jobs if requested
      if (filters.hasJobs === 'has-jobs') {
        finalCompanies = finalCompanies.filter(c => (c.job_count || 0) > 0);
      } else if (filters.hasJobs === 'no-jobs') {
        finalCompanies = finalCompanies.filter(c => (c.job_count || 0) === 0);
      }

      setCompanies(finalCompanies);

      // Compute Stats
      const now = new Date();
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      const monthAgo = new Date(now);
      monthAgo.setMonth(monthAgo.getMonth() - 1);

      const totalJobs = jobsData?.length || 0;
      const totalApps = jobsData?.reduce((sum, j) => sum + (j.applications_count || 0), 0) || 0;
      const totalViews = jobsData?.reduce((sum, j) => sum + (j.views_count || 0), 0) || 0;
      const withJobsCount = Array.from(jobMetricsMap.values()).filter(m => m.count > 0).length;

      setStats({
        total: companiesData?.length || 0,
        verified: (companiesData || []).filter((c: any) => c.is_verified).length,
        featured: (companiesData || []).filter((c: any) => c.is_featured).length,
        with_jobs: withJobsCount,
        total_jobs: totalJobs,
        total_applications: totalApps,
        total_views: totalViews,
        new_this_month: (companiesData || []).filter((c: any) => new Date(c.created_at) >= monthAgo).length,
        new_this_week: (companiesData || []).filter((c: any) => new Date(c.created_at) >= weekAgo).length,
      });

    } catch (error: any) {
      console.error('Error fetching data:', error);
      addError('Failed to load companies and stats');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, filters, sortBy, sortOrder, addError, supabase]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
    addSuccess('Companies refreshed');
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const headers = ['Name', 'Slug', 'Verified', 'Featured', 'Jobs', 'Applications', 'Views', 'Location', 'Size', 'Industry', 'Website', 'Referral Program', 'Founded', 'Joined'];
      const rows = companies.map(c => [
        `"${c.name}"`,
        c.slug,
        c.is_verified ? 'Yes' : 'No',
        c.is_featured ? 'Yes' : 'No',
        c.job_count || 0,
        c.total_applications || 0,
        c.total_views || 0,
        `"${c.headquarters || ''}"`,
        c.company_size || '',
        c.industry || '',
        c.website_url || '',
        `"${c.referral_program || ''}"`,
        c.founded_year || '',
        c.created_at ? new Date(c.created_at).toLocaleDateString() : '',
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `companies-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addSuccess('CSV exported successfully');
    } catch (error) {
      addError('Failed to export CSV');
    } finally {
      setIsExporting(false);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'name') {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const toggleHelp = (field: string) => {
    setShowHelp(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = 'Company name is required';
    if (!formData.slug?.trim()) errors.slug = 'Slug is required';
    else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('companies')
        .insert({
          name: formData.name,
          slug: formData.slug,
          description: formData.description || null,
          logo_url: formData.logo_url || null,
          website_url: formData.website_url || null,
          referral_program: formData.referral_program || null,
          is_verified: formData.is_verified || false,
          is_featured: formData.is_featured || false,
          founded_year: formData.founded_year || null,
          headquarters: formData.headquarters || null,
          company_size: formData.company_size || null,
          industry: formData.industry || null,
        })
        .select()
        .single();

      if (error) throw error;

      setIsCreating(false);
      resetForm();
      await fetchData();
      addSuccess('Company created successfully');
    } catch (error: any) {
      console.error(error);
      addError(error.message || 'Failed to create company');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('companies')
        .update({
          name: formData.name,
          slug: formData.slug,
          description: formData.description || null,
          logo_url: formData.logo_url || null,
          website_url: formData.website_url || null,
          referral_program: formData.referral_program || null,
          is_verified: formData.is_verified || false,
          is_featured: formData.is_featured || false,
          founded_year: formData.founded_year || null,
          headquarters: formData.headquarters || null,
          company_size: formData.company_size || null,
          industry: formData.industry || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      setEditingId(null);
      resetForm();
      await fetchData();
      addSuccess('Company updated successfully');
    } catch (error: any) {
      console.error(error);
      addError('Failed to update company');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this company?')) return;
    try {
      const { error } = await supabase.from('companies').delete().eq('id', id);
      if (error) throw error;
      await fetchData();
      addSuccess('Company deleted successfully');
    } catch (error) {
      addError('Failed to delete company. Ensure no active jobs are linked.');
    }
  };

  const handleBulkAction = async (action: 'delete' | 'verify' | 'unverify' | 'feature' | 'unfeature') => {
    if (selectedCompanies.length === 0) return;
    if (!confirm(`Are you sure you want to ${action} ${selectedCompanies.length} companies?`)) return;

    setIsBulkAction(true);
    try {
      let operation;
      if (action === 'delete') {
        operation = supabase.from('companies').delete().in('id', selectedCompanies);
      } else {
        const updateVal = action === 'verify' ? true : action === 'unverify' ? false : action === 'feature' ? true : false;
        const field = action.includes('verify') ? 'is_verified' : 'is_featured';
        operation = supabase.from('companies').update({ [field]: updateVal }).in('id', selectedCompanies);
      }

      const { error } = await operation;
      if (error) throw error;

      setSelectedCompanies([]);
      await fetchData();
      addSuccess(`Successfully completed bulk ${action}`);
    } catch (error) {
      addError(`Failed bulk action: ${action}`);
    } finally {
      setIsBulkAction(false);
    }
  };

  const handleToggleVerified = async (id: string, currentStatus?: boolean) => {
    try {
      const { error } = await supabase
        .from('companies')
        .update({ is_verified: !currentStatus })
        .eq('id', id);
      if (error) throw error;
      await fetchData();
      addSuccess(`Company ${!currentStatus ? 'verified' : 'unverified'}`);
    } catch {
      addError('Failed to update verification status');
    }
  };

  const handleToggleFeatured = async (id: string, currentStatus?: boolean) => {
    try {
      const { error } = await supabase
        .from('companies')
        .update({ is_featured: !currentStatus })
        .eq('id', id);
      if (error) throw error;
      await fetchData();
      addSuccess(`Company ${!currentStatus ? 'featured' : 'unfeatured'}`);
    } catch {
      addError('Failed to update featured status');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      logo_url: '',
      website_url: '',
      referral_program: '',
      is_verified: false,
      is_featured: false,
      founded_year: null,
      headquarters: '',
      company_size: '',
      industry: '',
    });
    setFormErrors({});
  };

  const startEditing = (company: Company) => {
    setEditingId(company.id);
    setFormData({ ...company });
    setFormErrors({});
  };

  const toggleSelection = (id: string) => {
    setSelectedCompanies(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const paginatedCompanies = companies.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen text-foreground p-4 sm:p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-border/40 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
              <Building2 className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Company Hub</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Manage AI platforms, verification badges, and directory listings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Button variant="outline" onClick={handleExportCSV} disabled={isExporting} className="rounded-xl gap-2">
              {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              Export CSV
            </Button>
            <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing} className="rounded-xl gap-2">
              <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
              Refresh
            </Button>
            <Button onClick={() => setIsCreating(true)} className="rounded-xl gap-2">
              <Plus className="h-4 w-4" />
              Add Company
            </Button>
          </div>
        </header>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            <Card className="p-4 bg-card/30 backdrop-blur-md border-border/40">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-2xl font-bold mt-1">{stats.total}</p>
            </Card>
            <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
              <p className="text-xs text-muted-foreground">Verified</p>
              <p className="text-2xl font-bold text-emerald-500 mt-1">{stats.verified}</p>
            </Card>
            <Card className="p-4 bg-amber-500/5 border-amber-500/20">
              <p className="text-xs text-muted-foreground">Featured</p>
              <p className="text-2xl font-bold text-amber-500 mt-1">{stats.featured}</p>
            </Card>
            <Card className="p-4 bg-blue-500/5 border-blue-500/20">
              <p className="text-xs text-muted-foreground">With Jobs</p>
              <p className="text-2xl font-bold text-blue-500 mt-1">{stats.with_jobs}</p>
            </Card>
            <Card className="p-4 bg-purple-500/5 border-purple-500/20">
              <p className="text-xs text-muted-foreground">Total Jobs</p>
              <p className="text-2xl font-bold text-purple-500 mt-1">{stats.total_jobs}</p>
            </Card>
            <Card className="p-4 bg-indigo-500/5 border-indigo-500/20">
              <p className="text-xs text-muted-foreground">Applications</p>
              <p className="text-2xl font-bold text-indigo-500 mt-1">{stats.total_applications}</p>
            </Card>
            <Card className="p-4 bg-sky-500/5 border-sky-500/20">
              <p className="text-xs text-muted-foreground">Views</p>
              <p className="text-2xl font-bold text-sky-500 mt-1">{stats.total_views}</p>
            </Card>
            <Card className="p-4 bg-rose-500/5 border-rose-500/20">
              <p className="text-xs text-muted-foreground">This Week</p>
              <p className="text-2xl font-bold text-rose-500 mt-1">{stats.new_this_week}</p>
            </Card>
          </div>
        )}

        {/* Filters & Search */}
        <Card className="p-4 bg-card/40 backdrop-blur-xl border-border/40">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-xl bg-background/50"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto flex-wrap justify-end">
              <select
                value={filters.verified}
                onChange={(e) => setFilters(prev => ({ ...prev, verified: e.target.value as any }))}
                className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm"
              >
                <option value="all">All Verification</option>
                <option value="verified">Verified Only</option>
                <option value="unverified">Unverified Only</option>
              </select>

              <select
                value={filters.industry}
                onChange={(e) => setFilters(prev => ({ ...prev, industry: e.target.value }))}
                className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm"
              >
                <option value="all">All Industries</option>
                {INDUSTRY_OPTIONS.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm"
              >
                {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>

              <div className="flex bg-background/40 border border-border/40 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn('p-2 rounded-lg transition-all', viewMode === 'grid' && 'bg-primary text-primary-foreground')}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn('p-2 rounded-lg transition-all', viewMode === 'list' && 'bg-primary text-primary-foreground')}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Card>

        {/* Creation Form Modal/Card */}
        {isCreating && (
          <Card className="p-6 bg-card/60 backdrop-blur-2xl border-primary/30 space-y-6">
            <div className="flex justify-between items-center border-b border-border/40 pb-4">
              <h3 className="font-bold text-lg">Create New Company</h3>
              <Button size="icon" variant="ghost" onClick={() => { setIsCreating(false); resetForm(); }}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Company Name *</label>
                <Input
                  value={formData.name || ''}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  placeholder="e.g. Scale AI"
                  className="mt-1.5 rounded-xl"
                />
                {formErrors.name && <p className="text-xs text-destructive mt-1">{formErrors.name}</p>}
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Slug *</label>
                <Input
                  value={formData.slug || ''}
                  onChange={(e) => handleFormChange('slug', e.target.value)}
                  placeholder="e.g. scale-ai"
                  className="mt-1.5 rounded-xl"
                />
                {formErrors.slug && <p className="text-xs text-destructive mt-1">{formErrors.slug}</p>}
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-semibold uppercase text-muted-foreground">Description</label>
                <Textarea
                  value={formData.description || ''}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  className="mt-1.5 rounded-xl"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-border/40">
              <Button variant="ghost" onClick={() => { setIsCreating(false); resetForm(); }}>Cancel</Button>
              <Button onClick={handleCreate} disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Create Company
              </Button>
            </div>
          </Card>
        )}

        {/* Company List / Grid */}
        {paginatedCompanies.length > 0 ? (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {paginatedCompanies.map(company => (
              <Card key={company.id} className="p-6 bg-card/30 backdrop-blur-xl border-border/40 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold overflow-hidden">
                        {company.logo_url ? <img src={company.logo_url} alt="" className="w-full h-full object-cover" /> : company.name[0]}
                      </div>
                      <div>
                        <h3 className="font-bold">{company.name}</h3>
                        <p className="text-xs font-mono text-muted-foreground">/{company.slug}</p>
                      </div>
                    </div>
                    {company.is_verified && <ShieldCheck className="h-5 w-5 text-emerald-500" />}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{company.description || 'No description'}</p>
                </div>
                <div className="flex justify-between items-center pt-4 mt-6 border-t border-border/30 text-xs">
                  <span>{company.job_count || 0} jobs</span>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => startEditing(company)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(company.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 rounded-3xl bg-card/20 backdrop-blur-xl border-border/40 space-y-4">
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground" />
            <h3 className="text-lg font-bold">No companies found</h3>
            <Button onClick={() => setIsCreating(true)}>Add Company</Button>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}