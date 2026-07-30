'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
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
  ExternalLink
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
  status: string;
  posted_at: string;
  applications_count: number;
  views_count: number;
}

// ============================================
// COMPONENT
// ============================================

export default function AdminJobsPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState('newest');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch jobs
  useEffect(() => {
    if (!isAdmin) return;
    fetchJobs();
  }, [isAdmin, sortBy, sortOrder, filterStatus, filterType]);

  const fetchJobs = async () => {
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
          applications_count,
          views_count,
          companies (
            name,
            logo_url
          )
        `);

      // Apply filters
      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      if (filterType !== 'all') {
        query = query.eq('employment_type', filterType);
      }

      // Apply sorting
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
        default:
          query = query.order('posted_at', { ascending: false });
      }

      const { data, error } = await query;

      if (error) throw error;

      const transformedJobs: Job[] = (data || []).map((job: any) => ({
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
        applications_count: job.applications_count || 0,
        views_count: job.views_count || 0,
      }));

      setJobs(transformedJobs);
    } catch (error: any) {
      console.error('Error fetching jobs:', error);
      addError('Failed to load jobs');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter jobs by search query
  const filteredJobs = jobs.filter((job) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      job.title.toLowerCase().includes(query) ||
      job.company_name.toLowerCase().includes(query) ||
      job.location?.toLowerCase().includes(query)
    );
  });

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
      addSuccess('Job deleted successfully');
    } catch (error: any) {
      console.error('Error deleting job:', error);
      addError('Failed to delete job');
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedJobs.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedJobs.length} jobs?`)) return;

    setIsBulkDeleting(true);
    try {
      const { error } = await supabase
        .from('jobs')
        .delete()
        .in('id', selectedJobs);

      if (error) throw error;

      setJobs(prev => prev.filter(j => !selectedJobs.includes(j.id)));
      setSelectedJobs([]);
      addSuccess(`${selectedJobs.length} jobs deleted successfully`);
    } catch (error: any) {
      console.error('Error deleting jobs:', error);
      addError('Failed to delete jobs');
    } finally {
      setIsBulkDeleting(false);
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
    if (selectedJobs.length === filteredJobs.length) {
      setSelectedJobs([]);
    } else {
      setSelectedJobs(filteredJobs.map(j => j.id));
    }
  };

  // Toggle sort order
  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Published</Badge>;
      case 'draft':
        return <Badge className="bg-muted/10 text-muted-foreground border-border/20">Draft</Badge>;
      case 'pending':
        return <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">Pending</Badge>;
      case 'archived':
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Archived</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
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

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Get time ago
  const getTimeAgo = (dateString: string) => {
    const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return formatDate(dateString);
  };

  // Loading state
  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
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
          <p className="text-muted-foreground text-sm">Manage all job listings on the platform</p>
        </div>
        <Link href="/admin/jobs/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Post New Job
          </Button>
        </Link>
      </div>

      {/* Filters & Search */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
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

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterStatus(e.target.value)}
            className="h-10 px-4 rounded-xl border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="archived">Archived</option>
          </select>

          {/* Type Filter */}
          <select
            value={filterType}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterType(e.target.value)}
            className="h-10 px-4 rounded-xl border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="all">All Types</option>
            <option value="contract">Contract</option>
            <option value="full-time">Full-Time</option>
            <option value="part-time">Part-Time</option>
            <option value="freelance">Freelance</option>
            <option value="one-time-gig">One-Time Gig</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
            className="h-10 px-4 rounded-xl border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="newest">Newest</option>
            <option value="title">Title</option>
            <option value="applications">Applications</option>
            <option value="views">Views</option>
          </select>

          <Button
            variant="outline"
            size="icon"
            onClick={toggleSortOrder}
            className="h-10 w-10 rounded-xl border-border/60"
          >
            {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedJobs.length > 0 && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20">
          <span className="text-sm font-medium">
            {selectedJobs.length} job{selectedJobs.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedJobs([])}
              className="h-8 text-xs"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Deselect All
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              disabled={isBulkDeleting}
              className="h-8 text-xs"
            >
              {isBulkDeleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
              ) : (
                <Trash2 className="h-3.5 w-3.5 mr-1" />
              )}
              Delete Selected
            </Button>
          </div>
        </div>
      )}

      {/* Jobs Table */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/20">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedJobs.length === filteredJobs.length && filteredJobs.length > 0}
                    onChange={toggleSelectAll}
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
              {filteredJobs.length > 0 ? (
                filteredJobs.map((job) => (
                  <tr
                    key={job.id}
                    className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedJobs.includes(job.id)}
                        onChange={() => toggleJobSelection(job.id)}
                        className="rounded border-border text-primary focus:ring-primary/40"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <Link
                          href={`/jobs/${job.slug}`}
                          target="_blank"
                          className="font-medium hover:text-primary transition-colors"
                        >
                          {job.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                          {job.is_remote && (
                            <Badge variant="outline" className="text-[10px] text-emerald-500 border-emerald-500/30">
                              Remote
                            </Badge>
                          )}
                          {job.is_featured && (
                            <Badge className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20">
                              Featured
                            </Badge>
                          )}
                          {job.is_urgent && (
                            <Badge className="text-[10px] bg-rose-500/10 text-rose-500 border-rose-500/20">
                              Urgent
                            </Badge>
                          )}
                          {job.location && !job.is_remote && (
                            <span className="flex items-center gap-0.5">
                              <MapPin className="h-3 w-3" />
                              {job.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-muted/50 flex items-center justify-center text-xs font-bold">
                          {job.company_name.charAt(0)}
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
                          onClick={() => handleDeleteJob(job.id)}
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
                        {searchQuery || filterStatus !== 'all' || filterType !== 'all'
                          ? 'Try adjusting your filters'
                          : 'Get started by posting your first job'}
                      </p>
                      <Link href="/admin/jobs/new">
                        <Button size="sm" className="mt-2 gap-1">
                          <Plus className="h-4 w-4" />
                          Post a job
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer with total count */}
        <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Showing <span className="font-semibold text-foreground">{filteredJobs.length}</span> of{' '}
              <span className="font-semibold text-foreground">{jobs.length}</span> jobs
            </span>
            <span>
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}