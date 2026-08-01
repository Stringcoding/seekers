'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';  // ✅ Make sure this is imported
import Link from 'next/link';
// ... rest of imports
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
  Calendar,
  Building2,
  MapPin,
  DollarSign,
  Clock,
  MoreVertical,
  Copy,
  ExternalLink,
  Download,
  Grid3x3,
  List,
  Archive,
  RefreshCw,
  EyeOff,
  Star,
  Zap,
  Globe,
  Users,
  TrendingUp,
  BarChart3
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
// COMPONENT
// ============================================

export default function AdminJobsPage() {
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
      // Build query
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
        `, { count: 'exact' });

      // Apply search
      if (searchQuery) {
        query = query.or(
          `title.ilike.%${searchQuery}%,companies.name.ilike.%${searchQuery}%,location.ilike.%${searchQuery}%`
        );
      }

      // Apply filters
      if (filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }

      if (filters.type !== 'all') {
        query = query.eq('employment_type', filters.type);
      }

      if (filters.remote !== 'all') {
        query = query.eq('is_remote', filters.remote === 'true');
      }

      if (filters.featured !== 'all') {
        query = query.eq('is_featured', filters.featured === 'true');
      }

      if (filters.urgent !== 'all') {
        query = query.eq('is_urgent', filters.urgent === 'true');
      }

      if (filters.experience !== 'all') {
        query = query.eq('experience_level', filters.experience);
      }

      if (filters.dateRange !== 'all') {
        const now = new Date();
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

      // Apply sorting - Fixed: removed nullsLast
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

      // Apply pagination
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

      // Post-process sorting for salary and expires (handles nulls)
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
  }, [isAdmin, searchQuery, filters, sortBy, sortOrder, page, pageSize, addError]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('status, is_featured, is_urgent, views_count, applications_count');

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

  // Fetch data on changes
  useEffect(() => {
    if (!isAdmin) return;
    fetchJobs();
    fetchStats();
  }, [isAdmin, fetchJobs, fetchStats]);

  // Reset page on filter change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, filters, sortBy, sortOrder]);

  // Export to CSV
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
        `);

      if (error) throw error;

      // Transform to CSV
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

  // Bulk actions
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

  // Handle delete single job
  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job?')) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('jobs')
        .delete()
        .eq('id', jobId);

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

  // Toggle job selection
  const toggleJobSelection = (jobId: string) => {
    setSelectedJobs(prev =>
      prev.includes(jobId)
        ? prev.filter(id => id !== jobId)
        : [...prev, jobId]
    );
  };

  // Toggle select all
  const toggleSelectAll = () => {
    if (selectedJobs.length === jobs.length) {
      setSelectedJobs([]);
    } else {
      setSelectedJobs(jobs.map(j => j.id));
    }
  };

  // Toggle sort order
  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      published: { className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', label: 'Published' },
      draft: { className: 'bg-muted/10 text-muted-foreground border-border/20', label: 'Draft' },
      pending: { className: 'bg-amber-500/10 text-amber-500 border-amber-500/20', label: 'Pending' },
      archived: { className: 'bg-destructive/10 text-destructive border-destructive/20', label: 'Archived' },
    };
    const variant = variants[status] || variants.draft;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  // Get employment type label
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

  // Format salary
  const formatSalary = (min: number | null, max: number | null, currency: string) => {
    if (min && max) {
      return `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}`;
    }
    if (min) return `${currency}${min.toLocaleString()}+`;
    if (max) return `Up to ${currency}${max.toLocaleString()}`;
    return 'Competitive';
  };

  // Get time ago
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

  // Check if job is expiring soon
  const isExpiringSoon = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff <= 7 && diff >= 0;
  };

  // Check if job is expired
  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  // Loading state
  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // Not admin
  if (!isAdmin) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Job Management</h1>
          <p className="text-muted-foreground text-sm">
            Manage all job listings on the platform • {totalCount} total jobs
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            disabled={isExporting}
            className="gap-2"
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              fetchJobs();
              fetchStats();
            }}
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Link href="/admin/jobs/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Post New Job
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Briefcase className="h-8 w-8 text-muted-foreground/60" />
            </div>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Published</p>
                <p className="text-2xl font-bold text-emerald-500">{stats.published}</p>
              </div>
              <Check className="h-8 w-8 text-emerald-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-amber-500/5 border-amber-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-amber-500">{stats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-amber-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-rose-500/5 border-rose-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Draft</p>
                <p className="text-2xl font-bold text-rose-500">{stats.draft}</p>
              </div>
              <Edit className="h-8 w-8 text-rose-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-amber-500/5 border-amber-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Featured</p>
                <p className="text-2xl font-bold text-amber-500">{stats.featured}</p>
              </div>
              <Star className="h-8 w-8 text-amber-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-blue-500/5 border-blue-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Views</p>
                <p className="text-2xl font-bold text-blue-500">{stats.total_views.toLocaleString()}</p>
              </div>
              <Eye className="h-8 w-8 text-blue-500/60" />
            </div>
          </Card>
        </div>
      )}

      {/* Filters & Search */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, company, or location..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
              />
            </div>

            {/* Advanced Filters Button */}
            <Button
              variant="outline"
              className="h-10 px-4 rounded-xl border-border/60 gap-2"
              onClick={() => {
                const filterSection = document.getElementById('advanced-filters');
                if (filterSection) {
                  filterSection.classList.toggle('hidden');
                }
              }}
            >
              <Filter className="h-4 w-4" />
              Filters
              {(filters.status !== 'all' || filters.type !== 'all' || filters.remote !== 'all' ||
                filters.featured !== 'all' || filters.urgent !== 'all' || filters.dateRange !== 'all' ||
                filters.experience !== 'all') && (
                <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center rounded-full">
                  {Object.values(filters).filter(v => v !== 'all').length}
                </Badge>
              )}
            </Button>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="title">Title</SelectItem>
                <SelectItem value="applications">Applications</SelectItem>
                <SelectItem value="views">Views</SelectItem>
                <SelectItem value="salary">Salary</SelectItem>
                <SelectItem value="expires">Expires</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="icon"
              onClick={toggleSortOrder}
              className="h-10 w-10 rounded-xl border-border/60"
            >
              {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>

            {/* View Toggle */}
            <div className="flex border border-border/60 rounded-xl overflow-hidden">
              <Button
                variant={viewMode === 'table' ? 'default' : 'ghost'}
                size="icon"
                className="h-10 w-10 rounded-none"
                onClick={() => setViewMode('table')}
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="icon"
                className="h-10 w-10 rounded-none"
                onClick={() => setViewMode('grid')}
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Advanced Filters */}
          <div id="advanced-filters" className="hidden flex-wrap gap-3 pt-2 border-t border-border/30">
            <select
              value={filters.remote}
              onChange={(e) => setFilters(prev => ({ ...prev, remote: e.target.value }))}
              className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="all">All Locations</option>
              <option value="true">Remote Only</option>
              <option value="false">On-site Only</option>
            </select>

            <select
              value={filters.featured}
              onChange={(e) => setFilters(prev => ({ ...prev, featured: e.target.value }))}
              className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="all">All Featured</option>
              <option value="true">Featured Only</option>
              <option value="false">Not Featured</option>
            </select>

            <select
              value={filters.urgent}
              onChange={(e) => setFilters(prev => ({ ...prev, urgent: e.target.value }))}
              className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="all">All Urgency</option>
              <option value="true">Urgent Only</option>
              <option value="false">Not Urgent</option>
            </select>

            <select
              value={filters.dateRange}
              onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
              className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>

            <select
              value={filters.experience}
              onChange={(e) => setFilters(prev => ({ ...prev, experience: e.target.value }))}
              className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="all">All Experience</option>
              <option value="entry">Entry Level</option>
              <option value="mid">Mid Level</option>
              <option value="senior">Senior Level</option>
              <option value="lead">Lead</option>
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
              className="h-9 px-3 text-xs"
            >
              Clear All Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedJobs.length > 0 && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20">
          <span className="text-sm font-medium">
            {selectedJobs.length} job{selectedJobs.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedJobs([])}
              className="h-8 text-xs"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Deselect All
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 text-xs gap-1">
                  <MoreVertical className="h-3.5 w-3.5" />
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleBulkAction('publish')}>
                  <Check className="h-3.5 w-3.5 mr-2" />
                  Publish
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('unpublish')}>
                  <EyeOff className="h-3.5 w-3.5 mr-2" />
                  Unpublish
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('feature')}>
                  <Star className="h-3.5 w-3.5 mr-2" />
                  Feature
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('unfeature')}>
                  <Star className="h-3.5 w-3.5 mr-2" />
                  Unfeature
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('archive')}>
                  <Archive className="h-3.5 w-3.5 mr-2" />
                  Archive
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleBulkAction('delete')}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}

      {/* Jobs Display */}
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

      {/* Pagination */}
      {totalCount > pageSize && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalCount)} of {totalCount} jobs
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => p + 1)}
              disabled={page * pageSize >= totalCount}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Job Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {previewJob && (
            <>
              <DialogHeader>
                <DialogTitle>{previewJob.title}</DialogTitle>
                <DialogDescription>
                  <div className="flex items-center gap-2 mt-1">
                    <Building2 className="h-4 w-4" />
                    {previewJob.company_name}
                  </div>
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Location</p>
                    <p>{previewJob.is_remote ? 'Remote' : previewJob.location || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Type</p>
                    <p>{getEmploymentTypeLabel(previewJob.employment_type)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Salary</p>
                    <p>{formatSalary(previewJob.salary_min, previewJob.salary_max, previewJob.salary_currency)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <p>{getStatusBadge(previewJob.status)}</p>
                  </div>
                  {previewJob.countries.length > 0 && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground">Countries</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {previewJob.countries.map(country => (
                          <Badge key={country} variant="outline">{country}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {previewJob.required_skills.length > 0 && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground">Required Skills</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {previewJob.required_skills.map(skill => (
                          <Badge key={skill} variant="secondary">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 pt-4 border-t">
                  {previewJob.referral_url && (
                    <Button asChild className="flex-1">
                      <Link href={previewJob.referral_url} target="_blank">
                        Apply (Referral)
                      </Link>
                    </Button>
                  )}
                  {previewJob.application_url && (
                    <Button asChild variant="outline" className="flex-1">
                      <Link href={previewJob.application_url} target="_blank">
                        Apply Direct
                      </Link>
                    </Button>
                  )}
                  <Button asChild variant="outline">
                    <Link href={`/admin/jobs/${previewJob.id}/edit`}>
                      <Edit className="h-4 w-4 mr-2" />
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
// SUB-COMPONENTS
// ============================================

// Table View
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
    <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50 bg-muted/20">
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selectedJobs.length === jobs.length && jobs.length > 0}
                  onChange={onSelectAll}
                  className="rounded border-border text-primary focus:ring-primary/40"
                />
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Job
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Company
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Type
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Salary
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Status
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Posted
              </th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Apps
              </th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Views
              </th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {jobs.length > 0 ? (
              jobs.map((job: Job) => (
                <tr
                  key={job.id}
                  className={cn(
                    "border-b border-border/30 hover:bg-muted/20 transition-colors",
                    isExpired(job.expires_at) && "opacity-50"
                  )}
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedJobs.includes(job.id)}
                      onChange={() => onSelect(job.id)}
                      className="rounded border-border text-primary focus:ring-primary/40"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <button
                        onClick={() => {
                          onPreview(job);
                          onPreviewOpen(true);
                        }}
                        className="font-medium hover:text-primary transition-colors text-left"
                      >
                        {job.title}
                      </button>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                        {job.is_remote && (
                          <Badge variant="outline" className="text-[10px] text-emerald-500 border-emerald-500/30">
                            Remote
                          </Badge>
                        )}
                        {job.is_featured && (
                          <Badge className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20">
                            <Star className="h-2.5 w-2.5 mr-0.5" />
                            Featured
                          </Badge>
                        )}
                        {job.is_urgent && (
                          <Badge className="text-[10px] bg-rose-500/10 text-rose-500 border-rose-500/20">
                            <Zap className="h-2.5 w-2.5 mr-0.5" />
                            Urgent
                          </Badge>
                        )}
                        {isExpiringSoon(job.expires_at) && !isExpired(job.expires_at) && (
                          <Badge className="text-[10px] bg-orange-500/10 text-orange-500 border-orange-500/20">
                            <AlertCircle className="h-2.5 w-2.5 mr-0.5" />
                            Expiring Soon
                          </Badge>
                        )}
                        {isExpired(job.expires_at) && (
                          <Badge className="text-[10px] bg-destructive/10 text-destructive border-destructive/20">
                            Expired
                          </Badge>
                        )}
                        {job.location && !job.is_remote && (
                          <span className="flex items-center gap-0.5">
                            <MapPin className="h-3 w-3" />
                            {job.location}
                          </span>
                        )}
                        {job.countries.length > 0 && !job.is_remote && (
                          <span className="flex items-center gap-0.5">
                            <Globe className="h-3 w-3" />
                            {job.countries.length} countries
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-muted/50 flex items-center justify-center text-xs font-bold overflow-hidden">
                        {job.company_logo ? (
                          <img src={job.company_logo} alt={job.company_name} className="w-full h-full object-cover" />
                        ) : (
                          job.company_name.charAt(0)
                        )}
                      </div>
                      <span className="text-sm">{job.company_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm">{getEmploymentTypeLabel(job.employment_type)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                      {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {getStatusBadge(job.status)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-muted-foreground">{getTimeAgo(job.posted_at)}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-sm font-medium">{job.applications_count}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-sm font-medium">{job.views_count}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                        title="Quick preview"
                        onClick={() => {
                          onPreview(job);
                          onPreviewOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Link href={`/jobs/${job.slug}`} target="_blank">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          title="View on site"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/admin/jobs/${job.id}/edit`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          title="Edit job"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => onDelete(job.id)}
                        disabled={isDeleting}
                        title="Delete job"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Briefcase className="h-8 w-8 text-muted-foreground/60" />
                    <p className="text-sm font-medium">No jobs found</p>
                    <p className="text-xs text-muted-foreground">
                      Try adjusting your filters or search terms
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing <span className="font-semibold text-foreground">{jobs.length}</span> jobs
          </span>
          <span>
            Last updated: {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>
    </Card>
  );
}

// Grid View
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
              "p-4 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all",
              isExpired(job.expires_at) && "opacity-50"
            )}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selectedJobs.includes(job.id)}
                  onChange={() => onSelect(job.id)}
                  className="rounded border-border text-primary focus:ring-primary/40 mt-1"
                />
                <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center text-sm font-bold overflow-hidden flex-shrink-0">
                  {job.company_logo ? (
                    <img src={job.company_logo} alt={job.company_name} className="w-full h-full object-cover" />
                  ) : (
                    job.company_name.charAt(0)
                  )}
                </div>
                <div>
                  <button
                    onClick={() => {
                      onPreview(job);
                      onPreviewOpen(true);
                    }}
                    className="font-medium hover:text-primary transition-colors text-left line-clamp-1"
                  >
                    {job.title}
                  </button>
                  <p className="text-sm text-muted-foreground">{job.company_name}</p>
                </div>
              </div>
              {getStatusBadge(job.status)}
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap gap-2">
                {job.is_remote && (
                  <Badge variant="outline" className="text-emerald-500 border-emerald-500/30">
                    Remote
                  </Badge>
                )}
                {job.is_featured && (
                  <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                    <Star className="h-3 w-3 mr-0.5" />
                    Featured
                  </Badge>
                )}
                {job.is_urgent && (
                  <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">
                    <Zap className="h-3 w-3 mr-0.5" />
                    Urgent
                  </Badge>
                )}
                {isExpiringSoon(job.expires_at) && !isExpired(job.expires_at) && (
                  <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20">
                    <AlertCircle className="h-3 w-3 mr-0.5" />
                    Expiring Soon
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-1 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Type</p>
                  <p>{getEmploymentTypeLabel(job.employment_type)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Salary</p>
                  <p className="font-medium text-emerald-600 dark:text-emerald-400">
                    {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p>{job.is_remote ? 'Remote' : job.location || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Posted</p>
                  <p>{getTimeAgo(job.posted_at)}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-muted-foreground" />
                  {job.applications_count} apps
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                  {job.views_count} views
                </span>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-border/30 flex items-center justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-primary"
                title="Quick preview"
                onClick={() => {
                  onPreview(job);
                  onPreviewOpen(true);
                }}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Link href={`/jobs/${job.slug}`} target="_blank">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                  title="View on site"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
              <Link href={`/admin/jobs/${job.id}/edit`}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                  title="Edit job"
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => onDelete(job.id)}
                disabled={isDeleting}
                title="Delete job"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))
      ) : (
        <div className="col-span-full py-12 text-center">
          <Briefcase className="h-8 w-8 text-muted-foreground/60 mx-auto" />
          <p className="text-sm font-medium mt-2">No jobs found</p>
          <p className="text-xs text-muted-foreground">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}