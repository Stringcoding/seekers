'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Briefcase,
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  X,
  Check,
  AlertCircle,
  Loader2,
  Filter,
  ChevronDown,
  ChevronUp,
  MapPin,
  Star,
  Zap,
  Globe,
  Users,
  Grid3x3,
  List,
  Archive,
  RefreshCw,
  EyeOff,
  Download,
  Building2,
  MoreVertical,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// TYPES
// ============================================

interface Job {
  id: string;
  title: string;
  slug: string;
  company_id: string;
  company_name: string;
  company_logo: string | null;
  location: string | null;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  is_remote: boolean;
  is_featured: boolean;
  is_urgent: boolean;
  is_active: boolean;
  status: 'draft' | 'pending' | 'published' | 'archived';
  posted_at: string;
  expires_at: string | null;
  applications_count: number;
  views_count: number;
  referral_url: string | null;
  application_url: string | null;
  countries: string[];
  required_skills: string[];
  experience_level: string | null;
}

interface Stats {
  total: number;
  published: number;
  draft: number;
  pending: number;
  archived: number;
  featured: number;
  urgent: number;
  total_views: number;
  total_applications: number;
}

interface FilterState {
  status: string;
  type: string;
  remote: string;
  featured: string;
  urgent: string;
  dateRange: string;
  experience: string;
}

// ============================================
// ✅ MOVED OUTSIDE: CompanyLogo Component
// ============================================

interface CompanyLogoProps {
  logoUrl: string | null;
  companyName: string;
  className?: string;
}

function CompanyLogo({ logoUrl, companyName, className }: CompanyLogoProps) {
  if (logoUrl) {
    return (
      <div className={cn("relative w-full h-full", className)}>
        <Image
          src={logoUrl}
          alt={companyName}
          fill
          className="object-cover"
          sizes="(max-width: 32px) 32px, 32px"
        />
      </div>
    );
  }
  return <span className="text-xs font-bold">{companyName.charAt(0)}</span>;
}

// ============================================
// ADMIN JOBS CONTENT COMPONENT
// ============================================

function AdminJobsContent() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    status: 'all',
    type: 'all',
    remote: 'all',
    featured: 'all',
    urgent: 'all',
    dateRange: 'all',
    experience: 'all'
  });
  const [sortBy, setSortBy] = useState('newest');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [previewJob, setPreviewJob] = useState<Job | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [totalCount, setTotalCount] = useState(0);

  // Refs
  const fetchedRef = useRef(false);
  const pageResetRef = useRef(false);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch jobs with pagination
  const fetchJobs = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);
    try {
      let query = supabase
        .from('jobs')
        .select(`
          id,
          title,
          slug,
          company_id,
          location,
          employment_type,
          salary_min,
          salary_max,
          salary_currency,
          is_remote,
          is_featured,
          is_urgent,
          is_active,
          status,
          posted_at,
          expires_at,
          applications_count,
          views_count,
          referral_url,
          application_url,
          countries,
          required_skills,
          experience_level,
          companies (
            name,
            logo_url
          )
        `, { count: 'exact' })
        .is('deleted_at', null);

      if (searchQuery) {
        query = query.or(
          `title.ilike.%${searchQuery}%,companies.name.ilike.%${searchQuery}%,location.ilike.%${searchQuery}%`
        );
      }

      if (filters.status !== 'all') query = query.eq('status', filters.status);
      if (filters.type !== 'all') query = query.eq('employment_type', filters.type);
      if (filters.remote !== 'all') query = query.eq('is_remote', filters.remote === 'true');
      if (filters.featured !== 'all') query = query.eq('is_featured', filters.featured === 'true');
      if (filters.urgent !== 'all') query = query.eq('is_urgent', filters.urgent === 'true');
      if (filters.experience !== 'all') query = query.eq('experience_level', filters.experience);

      if (filters.dateRange !== 'all') {
        let date = new Date();
        switch (filters.dateRange) {
          case 'today':
            date.setHours(0, 0, 0, 0);
            query = query.gte('posted_at', date.toISOString());
            break;
          case 'week':
            date.setDate(date.getDate() - 7);
            query = query.gte('posted_at', date.toISOString());
            break;
          case 'month':
            date.setMonth(date.getMonth() - 1);
            query = query.gte('posted_at', date.toISOString());
            break;
        }
      }

      switch (sortBy) {
        case 'newest':
          query = query.order('posted_at', { ascending: sortOrder === 'asc' });
          break;
        case 'title':
          query = query.order('title', { ascending: sortOrder === 'asc' });
          break;
        case 'applications':
          query = query.order('applications_count', { ascending: sortOrder === 'asc' });
          break;
        case 'views':
          query = query.order('views_count', { ascending: sortOrder === 'asc' });
          break;
        case 'salary':
          query = query.order('salary_max', { ascending: sortOrder === 'asc' });
          break;
        case 'expires':
          query = query.order('expires_at', { ascending: sortOrder === 'asc' });
          break;
        default:
          query = query.order('posted_at', { ascending: false });
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;
      if (error) throw error;

      let transformedJobs: Job[] = (data || []).map((job: any) => ({
        id: job.id,
        title: job.title,
        slug: job.slug,
        company_id: job.company_id,
        company_name: job.companies?.name || 'Unknown Company',
        company_logo: job.companies?.logo_url || null,
        location: job.location || 'Remote',
        employment_type: job.employment_type || 'contract',
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        salary_currency: job.salary_currency || 'USD',
        is_remote: job.is_remote || false,
        is_featured: job.is_featured || false,
        is_urgent: job.is_urgent || false,
        is_active: job.is_active || false,
        status: job.status || 'draft',
        posted_at: job.posted_at,
        expires_at: job.expires_at,
        applications_count: job.applications_count || 0,
        views_count: job.views_count || 0,
        referral_url: job.referral_url,
        application_url: job.application_url,
        countries: job.countries || [],
        required_skills: job.required_skills || [],
        experience_level: job.experience_level,
      }));

      if (sortBy === 'salary') {
        transformedJobs.sort((a, b) => {
          const aVal = a.salary_max ?? -Infinity;
          const bVal = b.salary_max ?? -Infinity;
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });
      } else if (sortBy === 'expires') {
        transformedJobs.sort((a, b) => {
          const aVal = a.expires_at ? new Date(a.expires_at).getTime() : Infinity;
          const bVal = b.expires_at ? new Date(b.expires_at).getTime() : Infinity;
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });
      }

      setJobs(transformedJobs);
      setTotalCount(count || 0);
    } catch (error: any) {
      console.error('Error fetching jobs:', error);
      addError('Failed to load jobs');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, supabase, searchQuery, filters, sortBy, sortOrder, page, pageSize, addError]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('status, is_featured, is_urgent, views_count, applications_count')
        .is('deleted_at', null);

      if (error) throw error;

      const statsData: Stats = {
        total: data.length,
        published: data.filter(j => j.status === 'published').length,
        draft: data.filter(j => j.status === 'draft').length,
        pending: data.filter(j => j.status === 'pending').length,
        archived: data.filter(j => j.status === 'archived').length,
        featured: data.filter(j => j.is_featured).length,
        urgent: data.filter(j => j.is_urgent).length,
        total_views: data.reduce((sum, j) => sum + (j.views_count || 0), 0),
        total_applications: data.reduce((sum, j) => sum + (j.applications_count || 0), 0),
      };

      setStats(statsData);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [supabase]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current && isAdmin) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchJobs();
        fetchStats();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [isAdmin, fetchJobs, fetchStats]);

  // ✅ FIXED: Use ref to track page reset
  useEffect(() => {
    if (!pageResetRef.current) {
      pageResetRef.current = true;
      
      const timer = setTimeout(() => {
        setPage(1);
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [searchQuery, filters, sortBy, sortOrder]);

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select(`
          title,
          companies(name),
          location,
          employment_type,
          salary_min,
          salary_max,
          salary_currency,
          is_remote,
          status,
          posted_at,
          applications_count,
          views_count
        `)
        .is('deleted_at', null);

      if (error) throw error;

      const headers = ['Title', 'Company', 'Location', 'Type', 'Salary', 'Remote', 'Status', 'Posted', 'Applications', 'Views'];
      const rows = data.map((job: any) => [
        job.title,
        job.companies?.name || 'Unknown',
        job.location || 'Remote',
        job.employment_type || 'N/A',
        job.salary_min && job.salary_max ? `${job.salary_currency}${job.salary_min}-${job.salary_max}` : 'Competitive',
        job.is_remote ? 'Yes' : 'No',
        job.status || 'draft',
        new Date(job.posted_at).toLocaleDateString(),
        job.applications_count || 0,
        job.views_count || 0
      ]);

      const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jobs-export-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);

      addSuccess('Jobs exported successfully');
    } catch (error) {
      console.error('Error exporting jobs:', error);
      addError('Failed to export jobs');
    } finally {
      setIsExporting(false);
    }
  };

  const handleBulkAction = async (action: 'delete' | 'archive' | 'publish' | 'unpublish' | 'feature' | 'unfeature') => {
    if (selectedJobs.length === 0) return;

    const actionLabels = {
      delete: 'delete',
      archive: 'archive',
      publish: 'publish',
      unpublish: 'unpublish',
      feature: 'feature',
      unfeature: 'unfeature'
    };

    if (!confirm(`Are you sure you want to ${actionLabels[action]} ${selectedJobs.length} jobs?`)) return;

    setIsBulkAction(true);
    try {
      let updateData: any = {};
      let operation;

      switch (action) {
        case 'delete':
          operation = supabase.from('jobs').delete().in('id', selectedJobs);
          break;
        case 'archive':
          updateData = { status: 'archived', is_active: false };
          operation = supabase.from('jobs').update(updateData).in('id', selectedJobs);
          break;
        case 'publish':
          updateData = { status: 'published', is_active: true };
          operation = supabase.from('jobs').update(updateData).in('id', selectedJobs);
          break;
        case 'unpublish':
          updateData = { status: 'draft', is_active: false };
          operation = supabase.from('jobs').update(updateData).in('id', selectedJobs);
          break;
        case 'feature':
          updateData = { is_featured: true };
          operation = supabase.from('jobs').update(updateData).in('id', selectedJobs);
          break;
        case 'unfeature':
          updateData = { is_featured: false };
          operation = supabase.from('jobs').update(updateData).in('id', selectedJobs);
          break;
      }

      const { error } = await operation;
      if (error) throw error;

      setSelectedJobs([]);
      fetchJobs();
      fetchStats();
      addSuccess(`${selectedJobs.length} jobs ${actionLabels[action]}d successfully`);
    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError(`Failed to ${actionLabels[action]} jobs`);
    } finally {
      setIsBulkAction(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job?')) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase.from('jobs').delete().eq('id', jobId);
      if (error) throw error;

      setJobs(prev => prev.filter(j => j.id !== jobId));
      fetchStats();
      addSuccess('Job deleted successfully');
    } catch (error: any) {
      console.error('Error deleting job:', error);
      addError('Failed to delete job');
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleJobSelection = (jobId: string) => {
    setSelectedJobs(prev =>
      prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedJobs.length === jobs.length) {
      setSelectedJobs([]);
    } else {
      setSelectedJobs(jobs.map(j => j.id));
    }
  };

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      published: { className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-semibold', label: 'Published' },
      draft: { className: 'bg-muted/20 text-muted-foreground border-border/40 font-semibold', label: 'Draft' },
      pending: { className: 'bg-amber-500/10 text-amber-500 border-amber-500/20 font-semibold', label: 'Pending' },
      archived: { className: 'bg-destructive/10 text-destructive border-destructive/20 font-semibold', label: 'Archived' },
    };
    const variant = variants[status] || variants.draft;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  const getEmploymentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'contract': 'Contract',
      'full-time': 'Full-Time',
      'part-time': 'Part-Time',
      'freelance': 'Freelance',
      'one-time-gig': 'One-Time Gig',
    };
    return labels[type] || type;
  };

  const formatSalary = (min: number | null, max: number | null, currency: string) => {
    if (min && max) {
      return `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}`;
    }
    if (min) return `${currency}${min.toLocaleString()}+`;
    if (max) return `Up to ${currency}${max.toLocaleString()}`;
    return 'Competitive';
  };

  const getTimeAgo = (dateString: string) => {
    const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isExpiringSoon = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff <= 7 && diff >= 0;
  };

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Skeleton className="h-8 w-48 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Job Management</h1>
          <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-1">
            Manage all job listings on the platform • <span className="text-foreground font-semibold">{totalCount} total jobs</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            disabled={isExporting}
            className="gap-2 rounded-xl border-border/60 hover:bg-primary/10 hover:text-primary transition-colors text-xs font-semibold h-9"
          >
            {isExporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => { fetchJobs(); fetchStats(); }}
            className="gap-2 rounded-xl border-border/60 hover:bg-primary/10 hover:text-primary transition-colors text-xs font-semibold h-9"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
          <Link href="/admin/jobs/new">
            <Button size="sm" className="gap-2 rounded-xl shadow-lg shadow-primary/25 text-xs font-semibold h-9">
              <Plus className="h-3.5 w-3.5" />
              Post New Job
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
          <Card className="p-4 bg-card/60 backdrop-blur-xl border border-border/40 rounded-2xl shadow-xl shadow-black/5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-muted-foreground">Total</p>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-xl sm:text-2xl font-extrabold mt-2">{stats.total}</p>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20 backdrop-blur-xl rounded-2xl shadow-xl shadow-emerald-500/5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Published</p>
              <Check className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">{stats.published}</p>
          </Card>
          <Card className="p-4 bg-amber-500/5 border-amber-500/20 backdrop-blur-xl rounded-2xl shadow-xl shadow-amber-500/5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">Pending</p>
              <Zap className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-2">{stats.pending}</p>
          </Card>
          <Card className="p-4 bg-rose-500/5 border-rose-500/20 backdrop-blur-xl rounded-2xl shadow-xl shadow-rose-500/5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">Drafts</p>
              <Edit className="h-4 w-4 text-rose-500" />
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-2">{stats.draft}</p>
          </Card>
          <Card className="p-4 bg-amber-500/5 border-amber-500/20 backdrop-blur-xl rounded-2xl shadow-xl shadow-amber-500/5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">Featured</p>
              <Star className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-2">{stats.featured}</p>
          </Card>
          <Card className="p-4 bg-blue-500/5 border-blue-500/20 backdrop-blur-xl rounded-2xl shadow-xl shadow-blue-500/5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Total Views</p>
              <Eye className="h-4 w-4 text-blue-500" />
            </div>
            <p className="text-xl sm:text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-2">{stats.total_views.toLocaleString()}</p>
          </Card>
        </div>
      )}

      {/* Filters & Search Bar */}
      <Card className="p-4 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, company, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11 bg-background/50 border-border/60 rounded-xl text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Advanced Filter Toggle Button */}
              <Button
                variant="outline"
                className={cn(
                  "h-11 px-4 rounded-xl border-border/60 gap-2 text-xs font-semibold transition-all",
                  showAdvancedFilters && "bg-primary/10 border-primary/40 text-primary"
                )}
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                <Filter className="h-4 w-4" />
                Filters
                {Object.values(filters).filter(v => v !== 'all').length > 0 && (
                  <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center rounded-full text-[10px]">
                    {Object.values(filters).filter(v => v !== 'all').length}
                  </Badge>
                )}
              </Button>

              {/* Status Select */}
              <Select value={filters.status} onValueChange={(val) => setFilters(prev => ({ ...prev, status: val }))}>
                <SelectTrigger className="h-11 w-[130px] rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/40 bg-card/90 backdrop-blur-2xl">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort Select */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-11 w-[130px] rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/40 bg-card/90 backdrop-blur-2xl">
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="title">Title</SelectItem>
                  <SelectItem value="applications">Applications</SelectItem>
                  <SelectItem value="views">Views</SelectItem>
                  <SelectItem value="salary">Salary</SelectItem>
                  <SelectItem value="expires">Expires</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort Order Toggle */}
              <Button
                variant="outline"
                size="icon"
                onClick={toggleSortOrder}
                className="h-11 w-11 rounded-xl border-border/60 flex-shrink-0"
              >
                {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>

              {/* View Mode Toggle */}
              <div className="flex border border-border/60 rounded-xl overflow-hidden bg-background/50">
                <Button
                  variant={viewMode === 'table' ? 'default' : 'ghost'}
                  size="icon"
                  className="h-11 w-11 rounded-none"
                  onClick={() => setViewMode('table')}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="icon"
                  className="h-11 w-11 rounded-none"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3x3 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Expandable Advanced Filters Drawer */}
          {showAdvancedFilters && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-4 border-t border-border/40 animate-in fade-in-50 duration-200">
              <select
                value={filters.type}
                onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
                className="h-10 px-3 rounded-xl border border-border/60 bg-background/50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="all">All Employment Types</option>
                <option value="full-time">Full-Time</option>
                <option value="part-time">Part-Time</option>
                <option value="contract">Contract</option>
                <option value="freelance">Freelance</option>
                <option value="one-time-gig">One-Time Gig</option>
              </select>

              <select
                value={filters.remote}
                onChange={(e) => setFilters(prev => ({ ...prev, remote: e.target.value }))}
                className="h-10 px-3 rounded-xl border border-border/60 bg-background/50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="all">All Locations</option>
                <option value="true">Remote Only</option>
                <option value="false">On-site Only</option>
              </select>

              <select
                value={filters.featured}
                onChange={(e) => setFilters(prev => ({ ...prev, featured: e.target.value }))}
                className="h-10 px-3 rounded-xl border border-border/60 bg-background/50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="all">All Featured</option>
                <option value="true">Featured Only</option>
                <option value="false">Not Featured</option>
              </select>

              <select
                value={filters.urgent}
                onChange={(e) => setFilters(prev => ({ ...prev, urgent: e.target.value }))}
                className="h-10 px-3 rounded-xl border border-border/60 bg-background/50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="all">All Urgency</option>
                <option value="true">Urgent Only</option>
                <option value="false">Not Urgent</option>
              </select>

              <select
                value={filters.dateRange}
                onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
                className="h-10 px-3 rounded-xl border border-border/60 bg-background/50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFilters({
                    status: 'all',
                    type: 'all',
                    remote: 'all',
                    featured: 'all',
                    urgent: 'all',
                    dateRange: 'all',
                    experience: 'all'
                  });
                  setSearchQuery('');
                }}
                className="h-10 px-3 text-xs rounded-xl hover:bg-destructive/10 hover:text-destructive"
              >
                Reset Filters
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Bulk Actions Panel */}
      {selectedJobs.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-xl animate-in fade-in-50">
          <span className="text-xs sm:text-sm font-semibold text-primary">
            {selectedJobs.length} job{selectedJobs.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedJobs([])}
              className="h-9 text-xs font-semibold rounded-xl border-primary/20 bg-background/50"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Deselect All
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="h-9 text-xs font-semibold rounded-xl gap-1.5 shadow-md">
                  <MoreVertical className="h-3.5 w-3.5" />
                  Bulk Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-2xl bg-card/90 backdrop-blur-2xl border-border/40 shadow-xl p-1.5">
                <DropdownMenuItem onClick={() => handleBulkAction('publish')} className="rounded-xl text-xs font-medium cursor-pointer">
                  <Check className="h-3.5 w-3.5 mr-2 text-emerald-500" />
                  Publish Selected
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('unpublish')} className="rounded-xl text-xs font-medium cursor-pointer">
                  <EyeOff className="h-3.5 w-3.5 mr-2 text-amber-500" />
                  Unpublish Selected
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('feature')} className="rounded-xl text-xs font-medium cursor-pointer">
                  <Star className="h-3.5 w-3.5 mr-2 text-amber-500" />
                  Feature Selected
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('unfeature')} className="rounded-xl text-xs font-medium cursor-pointer">
                  <Star className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                  Unfeature Selected
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('archive')} className="rounded-xl text-xs font-medium cursor-pointer">
                  <Archive className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                  Archive Selected
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleBulkAction('delete')}
                  className="rounded-xl text-xs font-semibold text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                  Delete Selected
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}

      {/* Main Content View (Table or Grid) */}
      {viewMode === 'table' ? (
        <JobTableView
          jobs={jobs}
          selectedJobs={selectedJobs}
          onSelect={toggleJobSelection}
          onSelectAll={toggleSelectAll}
          onDelete={handleDeleteJob}
          onPreview={setPreviewJob}
          onPreviewOpen={setIsPreviewOpen}
          getStatusBadge={getStatusBadge}
          getEmploymentTypeLabel={getEmploymentTypeLabel}
          formatSalary={formatSalary}
          getTimeAgo={getTimeAgo}
          isDeleting={isDeleting}
          isExpiringSoon={isExpiringSoon}
          isExpired={isExpired}
        />
      ) : (
        <JobGridView
          jobs={jobs}
          selectedJobs={selectedJobs}
          onSelect={toggleJobSelection}
          onDelete={handleDeleteJob}
          onPreview={setPreviewJob}
          onPreviewOpen={setIsPreviewOpen}
          getStatusBadge={getStatusBadge}
          getEmploymentTypeLabel={getEmploymentTypeLabel}
          formatSalary={formatSalary}
          getTimeAgo={getTimeAgo}
          isDeleting={isDeleting}
          isExpiringSoon={isExpiringSoon}
          isExpired={isExpired}
        />
      )}

      {/* Pagination Controls */}
      {totalCount > pageSize && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border/40">
          <p className="text-xs sm:text-sm font-medium text-muted-foreground">
            Showing <span className="text-foreground font-semibold">{(page - 1) * pageSize + 1}</span> to <span className="text-foreground font-semibold">{Math.min(page * pageSize, totalCount)}</span> of <span className="text-foreground font-semibold">{totalCount}</span> jobs
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-xl text-xs font-semibold"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => p + 1)}
              disabled={page * pageSize >= totalCount}
              className="rounded-xl text-xs font-semibold"
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Job Preview Modal */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 p-6 shadow-2xl">
          {previewJob && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="relative w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center font-bold overflow-hidden flex-shrink-0">
                    {previewJob.company_logo ? (
                      <CompanyLogo 
                        logoUrl={previewJob.company_logo} 
                        companyName={previewJob.company_name} 
                      />
                    ) : (
                      previewJob.company_name.charAt(0)
                    )}
                  </div>
                  <div>
                    <DialogTitle className="text-lg font-bold">{previewJob.title}</DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 mt-0.5">
                      <Building2 className="h-3.5 w-3.5" />
                      {previewJob.company_name}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-background/50 border border-border/40 text-xs font-medium">
                  <div>
                    <p className="text-muted-foreground">Location</p>
                    <p className="font-semibold text-foreground mt-0.5">{previewJob.is_remote ? 'Remote' : previewJob.location || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Employment Type</p>
                    <p className="font-semibold text-foreground mt-0.5">{getEmploymentTypeLabel(previewJob.employment_type)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Salary Range</p>
                    <p className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">{formatSalary(previewJob.salary_min, previewJob.salary_max, previewJob.salary_currency)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <div className="mt-0.5">{getStatusBadge(previewJob.status)}</div>
                  </div>
                </div>

                {previewJob.countries.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1.5">Target Countries</p>
                    <div className="flex flex-wrap gap-1.5">
                      {previewJob.countries.map(country => (
                        <Badge key={country} variant="outline" className="rounded-lg text-[10px] font-semibold">{country}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {previewJob.required_skills.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1.5">Required Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {previewJob.required_skills.map(skill => (
                        <Badge key={skill} className="rounded-lg text-[10px] font-semibold bg-primary/10 text-primary border-primary/20">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-4 border-t border-border/40">
                  {previewJob.referral_url && (
                    <Button asChild size="sm" className="flex-1 rounded-xl text-xs font-semibold">
                      <Link href={previewJob.referral_url} target="_blank">
                        Apply (Referral)
                      </Link>
                    </Button>
                  )}
                  {previewJob.application_url && (
                    <Button asChild size="sm" variant="outline" className="flex-1 rounded-xl text-xs font-semibold border-border/60">
                      <Link href={previewJob.application_url} target="_blank">
                        Apply Direct
                      </Link>
                    </Button>
                  )}
                  <Button asChild size="sm" variant="outline" className="rounded-xl text-xs font-semibold border-border/60">
                    <Link href={`/admin/jobs/${previewJob.id}/edit`}>
                      <Edit className="h-3.5 w-3.5 mr-1.5" />
                      Edit
                    </Link>
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================
// TABLE & GRID SUB-COMPONENTS
// ============================================

function JobTableView({
  jobs,
  selectedJobs,
  onSelect,
  onSelectAll,
  onDelete,
  onPreview,
  onPreviewOpen,
  getStatusBadge,
  getEmploymentTypeLabel,
  formatSalary,
  getTimeAgo,
  isDeleting,
  isExpiringSoon,
  isExpired
}: any) {
  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-border/40 bg-muted/30 font-semibold text-muted-foreground">
              <th className="w-10 px-4 py-3.5">
                <input
                  type="checkbox"
                  checked={selectedJobs.length === jobs.length && jobs.length > 0}
                  onChange={onSelectAll}
                  className="rounded border-border text-primary focus:ring-primary/40 h-4 w-4"
                />
              </th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Job Details</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Company</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Type</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Salary</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Status</th>
              <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Posted</th>
              <th className="px-4 py-3.5 text-center uppercase tracking-wider text-[10px]">Apps</th>
              <th className="px-4 py-3.5 text-center uppercase tracking-wider text-[10px]">Views</th>
              <th className="px-4 py-3.5 text-right uppercase tracking-wider text-[10px]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {jobs.length > 0 ? (
              jobs.map((job: Job) => (
                <tr
                  key={job.id}
                  className={cn(
                    "hover:bg-muted/20 transition-colors group",
                    isExpired(job.expires_at) && "opacity-50"
                  )}
                >
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={selectedJobs.includes(job.id)}
                      onChange={() => onSelect(job.id)}
                      className="rounded border-border text-primary focus:ring-primary/40 h-4 w-4"
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="space-y-1">
                      <button
                        onClick={() => { onPreview(job); onPreviewOpen(true); }}
                        className="font-bold hover:text-primary transition-colors text-left line-clamp-1 text-xs sm:text-sm"
                      >
                        {job.title}
                      </button>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                        {job.is_remote && (
                          <Badge variant="outline" className="text-[10px] text-emerald-500 border-emerald-500/30 px-1 py-0 font-semibold">
                            Remote
                          </Badge>
                        )}
                        {job.is_featured && (
                          <Badge className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20 px-1 py-0 font-semibold">
                            Featured
                          </Badge>
                        )}
                        {job.is_urgent && (
                          <Badge className="text-[10px] bg-rose-500/10 text-rose-500 border-rose-500/20 px-1 py-0 font-semibold">
                            Urgent
                          </Badge>
                        )}
                        {isExpiringSoon(job.expires_at) && !isExpired(job.expires_at) && (
                          <Badge className="text-[10px] bg-orange-500/10 text-orange-500 border-orange-500/20 px-1 py-0 font-semibold">
                            Expiring Soon
                          </Badge>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="relative w-7 h-7 rounded-xl bg-muted/50 border border-border/40 flex items-center justify-center text-xs font-bold overflow-hidden flex-shrink-0">
                        {job.company_logo ? (
                          <CompanyLogo 
                            logoUrl={job.company_logo} 
                            companyName={job.company_name} 
                          />
                        ) : (
                          job.company_name.charAt(0)
                        )}
                      </div>
                      <span className="font-medium text-xs sm:text-sm truncate max-w-[120px]">{job.company_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-medium">{getEmploymentTypeLabel(job.employment_type)}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {getStatusBadge(job.status)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-[11px] text-muted-foreground font-medium">{getTimeAgo(job.posted_at)}</span>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <span className="text-xs font-bold">{job.applications_count}</span>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <span className="text-xs font-bold">{job.views_count}</span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                        onClick={() => { onPreview(job); onPreviewOpen(true); }}
                        title="Preview"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Link href={`/jobs/${job.slug}`} target="_blank">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary" title="View live">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/admin/jobs/${job.id}/edit`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary" title="Edit">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => onDelete(job.id)}
                        disabled={isDeleting}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Briefcase className="h-10 w-10 text-muted-foreground/40" />
                    <p className="text-sm font-bold">No jobs found</p>
                    <p className="text-xs text-muted-foreground">Try adjusting your filters or search criteria</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function JobGridView({
  jobs,
  selectedJobs,
  onSelect,
  onDelete,
  onPreview,
  onPreviewOpen,
  getStatusBadge,
  getEmploymentTypeLabel,
  formatSalary,
  getTimeAgo,
  isDeleting,
  isExpiringSoon,
  isExpired
}: any) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {jobs.length > 0 ? (
        jobs.map((job: Job) => (
          <Card
            key={job.id}
            className={cn(
              "p-5 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl hover:border-primary/40 transition-all flex flex-col justify-between",
              isExpired(job.expires_at) && "opacity-50"
            )}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedJobs.includes(job.id)}
                    onChange={() => onSelect(job.id)}
                    className="rounded border-border text-primary focus:ring-primary/40 h-4 w-4 mt-0.5"
                  />
                  <div className="relative w-10 h-10 rounded-xl bg-muted/50 border border-border/40 flex items-center justify-center text-sm font-bold overflow-hidden flex-shrink-0">
                    {job.company_logo ? (
                      <CompanyLogo 
                        logoUrl={job.company_logo} 
                        companyName={job.company_name} 
                      />
                    ) : (
                      job.company_name.charAt(0)
                    )}
                  </div>
                  <div>
                    <button
                      onClick={() => { onPreview(job); onPreviewOpen(true); }}
                      className="font-bold hover:text-primary transition-colors text-left line-clamp-1 text-sm"
                    >
                      {job.title}
                    </button>
                    <p className="text-xs text-muted-foreground font-medium">{job.company_name}</p>
                  </div>
                </div>
                {getStatusBadge(job.status)}
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {job.is_remote && (
                    <Badge variant="outline" className="text-[10px] text-emerald-500 border-emerald-500/30 font-semibold">
                      Remote
                    </Badge>
                  )}
                  {job.is_featured && (
                    <Badge className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20 font-semibold">
                      Featured
                    </Badge>
                  )}
                  {job.is_urgent && (
                    <Badge className="text-[10px] bg-rose-500/10 text-rose-500 border-rose-500/20 font-semibold">
                      Urgent
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-background/50 border border-border/40 text-xs">
                  <div>
                    <p className="text-[10px] text-muted-foreground font-medium">Type</p>
                    <p className="font-semibold mt-0.5">{getEmploymentTypeLabel(job.employment_type)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-medium">Salary</p>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">{formatSalary(job.salary_min, job.salary_max, job.salary_currency)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground px-1 font-medium">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {job.applications_count} apps
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" />
                    {job.views_count} views
                  </span>
                  <span>{getTimeAgo(job.posted_at)}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                onClick={() => { onPreview(job); onPreviewOpen(true); }}
                title="Preview"
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Link href={`/jobs/${job.slug}`} target="_blank">
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary" title="View live">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
              <Link href={`/admin/jobs/${job.id}/edit`}>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary" title="Edit">
                  <Edit className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onDelete(job.id)}
                disabled={isDeleting}
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))
      ) : (
        <div className="col-span-full py-16 text-center">
          <Briefcase className="h-10 w-10 text-muted-foreground/40 mx-auto" />
          <p className="text-sm font-bold mt-2">No jobs found</p>
          <p className="text-xs text-muted-foreground">Try adjusting your filters or search terms</p>
        </div>
      )}
    </div>
  );
}

// =============================================
// ✅ EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminJobsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Admin jobs page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminJobsContent />
    </ErrorBoundary>
  );
}