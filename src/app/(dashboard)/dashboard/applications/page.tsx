'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Search,
  Grid3x3,
  List,
  Sparkles,
  Clock,
  X,
  Eye,
  MapPin,
  Building2,
  DollarSign,
  Calendar,
  CheckCircle,
  Star,
  Users,
  ArrowRight,
  FileText,
  UserCheck,
  Clock as ClockIcon,
  XCircle,
  Printer,
  ChevronRight,
  TrendingUp,
  Filter,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// ============================================
// TYPES
// ============================================

interface Application {
  id: string;
  job_id: string;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'hired' | 'withdrawn';
  referred: boolean;
  referral_code: string | null;
  notes: string | null;
  applied_at: string;
  updated_at: string;
  jobs: {
    id: string;
    title: string;
    slug: string;
    company_id: string;
    location: string;
    salary: string | null;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string | null;
    salary_type: string | null;
    type: string | null;
    is_remote: boolean;
    companies: {
      id: string;
      name: string;
      slug: string;
      logo_url: string | null;
    } | null;
  } | null;
}

// ============================================
// CONSTANTS
// ============================================

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-amber-500/5',
  reviewed: 'bg-blue-500/10 text-blue-500 border-blue-500/20 shadow-blue-500/5',
  shortlisted: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-emerald-500/5',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20 shadow-destructive/5',
  hired: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-500/10',
  withdrawn: 'bg-muted/40 text-muted-foreground border-border/50',
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  pending: <ClockIcon className="h-3.5 w-3.5" />,
  reviewed: <UserCheck className="h-3.5 w-3.5" />,
  shortlisted: <Star className="h-3.5 w-3.5" />,
  rejected: <XCircle className="h-3.5 w-3.5" />,
  hired: <CheckCircle className="h-3.5 w-3.5" />,
  withdrawn: <X className="h-3.5 w-3.5" />,
};

const STATUS_FILTERS = [
  { value: 'all', label: 'All Applications' },
  { value: 'pending', label: 'Pending' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'hired', label: 'Hired' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'status', label: 'By Status' },
  { value: 'company', label: 'By Company' },
];

// ============================================
// COMPONENT
// ============================================

export default function ApplicationsPage() {
  const { user, loading: authLoading } = useAuth();
  // ✅ FIXED: Use individual toast methods
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Fetch applications
  useEffect(() => {
    if (!user) return;

    const fetchApplications = async () => {
      setIsLoading(true);

      try {
        const { data, error } = await supabase
          .from('applications')
          .select(`
            id,
            job_id,
            status,
            referred,
            referral_code,
            notes,
            applied_at,
            updated_at,
            jobs:job_id (
              id,
              title,
              slug,
              company_id,
              location,
              salary,
              salary_min,
              salary_max,
              salary_currency,
              salary_type,
              type,
              is_remote,
              companies:company_id (
                id,
                name,
                slug,
                logo_url
              )
            )
          `)
          .eq('user_id', user.id)
          .order('applied_at', { ascending: false });

        if (error) throw error;

        // Transform data to match Application type
        const transformedData: Application[] = (data || []).map((item: any) => {
          // Handle jobs - it might be an array or a single object
          const jobData = item.jobs;
          const job = jobData ? {
            id: jobData.id || '',
            title: jobData.title || '',
            slug: jobData.slug || '',
            company_id: jobData.company_id || '',
            location: jobData.location || '',
            salary: jobData.salary || null,
            salary_min: jobData.salary_min || null,
            salary_max: jobData.salary_max || null,
            salary_currency: jobData.salary_currency || null,
            salary_type: jobData.salary_type || null,
            type: jobData.type || null,
            is_remote: jobData.is_remote || false,
            companies: jobData.companies ? {
              id: jobData.companies.id || '',
              name: jobData.companies.name || '',
              slug: jobData.companies.slug || '',
              logo_url: jobData.companies.logo_url || null,
            } : null,
          } : null;

          return {
            id: item.id || '',
            job_id: item.job_id || '',
            status: item.status || 'pending',
            referred: item.referred || false,
            referral_code: item.referral_code || null,
            notes: item.notes || null,
            applied_at: item.applied_at || new Date().toISOString(),
            updated_at: item.updated_at || new Date().toISOString(),
            jobs: job,
          };
        });

        setApplications(transformedData);
      } catch (error: any) {
        console.error('Error fetching applications:', error);
        addError('Failed to load applications');
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, [user, supabase, addError]);

  // Filter applications
  const filteredApplications = applications.filter((app) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const jobTitle = app.jobs?.title?.toLowerCase() || '';
      const companyName = app.jobs?.companies?.name?.toLowerCase() || '';
      if (!jobTitle.includes(query) && !companyName.includes(query)) {
        return false;
      }
    }

    if (statusFilter !== 'all' && app.status !== statusFilter) {
      return false;
    }

    return true;
  });

  // Sort applications
  const sortedApplications = [...filteredApplications].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime();
      case 'oldest':
        return new Date(a.applied_at).getTime() - new Date(b.applied_at).getTime();
      case 'status':
        return (a.status || '').localeCompare(b.status || '');
      case 'company':
        return (a.jobs?.companies?.name || '').localeCompare(b.jobs?.companies?.name || '');
      default:
        return 0;
    }
  });

  // Calculate status counts
  const statusCounts = applications.reduce((acc: Record<string, number>, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {});

  // Withdraw handler
  const handleWithdraw = async (applicationId: string) => {
    if (!confirm('Are you sure you want to withdraw this application?')) return;

    try {
      const { error } = await supabase
        .from('applications')
        .update({ status: 'withdrawn', updated_at: new Date().toISOString() })
        .eq('id', applicationId);

      if (error) throw error;

      setApplications((prev) =>
        prev.map((app) =>
          app.id === applicationId ? { ...app, status: 'withdrawn' } : app
        )
      );

      addSuccess('Application withdrawn successfully');
    } catch (error: any) {
      console.error('Error withdrawing application:', error);
      addError('Failed to withdraw application');
    }
  };

  // Helper: Format salary display
  const formatSalary = (job: any) => {
    if (!job) return 'N/A';
    if (job.salary) return job.salary;
    if (job.salary_min && job.salary_max) {
      const currency = job.salary_currency || '$';
      return `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
    }
    return 'Competitive';
  };

  const getSalaryTypeLabel = (type?: string) => {
    const labels: Record<string, string> = {
      hourly: '/hr',
      yearly: '/yr',
      monthly: '/mo',
      'per-project': '/project',
      'per-task': '/task',
    };
    return labels[type || ''] || '';
  };

  // Glass Skeleton Loading State
  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8 max-w-7xl">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <Skeleton className="h-9 w-64 rounded-xl bg-card/40 backdrop-blur-md" />
            <Skeleton className="h-4 w-80 rounded-lg bg-card/30" />
          </div>
          <Skeleton className="h-10 w-36 rounded-xl bg-card/40" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl bg-card/40 backdrop-blur-md border border-border/20" />
          ))}
        </div>

        <Skeleton className="h-14 w-full rounded-2xl bg-card/40 backdrop-blur-md border border-border/20" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl bg-card/40 backdrop-blur-md border border-border/20" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl relative min-h-screen">
      {/* Background Subtle Ambient Glowing Orbs */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 backdrop-blur-md mb-2">
            <Briefcase className="h-3.5 w-3.5" /> Career Portal
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
            My Applications
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track, manage, and monitor your active application status in real time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/jobs">
            <Button className="gap-2 shadow-lg shadow-primary/20 backdrop-blur-md transition-all duration-300 hover:shadow-primary/30">
              <Search className="h-4 w-4" />
              Find More Jobs
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            variant="outline"
            className="gap-2 backdrop-blur-md bg-card/40 border-border/50 hover:bg-card/70"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      {/* Glass KPI Summary Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {/* Total Tile */}
        <button
          onClick={() => setStatusFilter('all')}
          className={cn(
            'group relative p-4 text-left rounded-2xl backdrop-blur-xl border transition-all duration-300',
            'bg-card/30 hover:bg-card/60 border-border/40 hover:border-border/80 shadow-sm',
            statusFilter === 'all' && 'bg-card/70 border-primary/50 ring-1 ring-primary/30 shadow-md shadow-primary/5'
          )}
        >
          <div className="text-2xl font-black text-foreground group-hover:scale-105 transition-transform">
            {applications.length}
          </div>
          <div className="text-xs font-medium text-muted-foreground mt-0.5">Total Applied</div>
        </button>

        {/* Filter KPI Status Cards */}
        {[
          { key: 'pending', label: 'Pending', color: 'text-amber-500', bg: 'hover:border-amber-500/40' },
          { key: 'reviewed', label: 'Reviewed', color: 'text-blue-500', bg: 'hover:border-blue-500/40' },
          { key: 'shortlisted', label: 'Shortlisted', color: 'text-emerald-500', bg: 'hover:border-emerald-500/40' },
          { key: 'rejected', label: 'Rejected', color: 'text-destructive', bg: 'hover:border-destructive/40' },
          { key: 'hired', label: 'Hired', color: 'text-emerald-400', bg: 'hover:border-emerald-400/40' },
        ].map((item) => {
          const isSelected = statusFilter === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setStatusFilter(item.key)}
              className={cn(
                'group relative p-4 text-left rounded-2xl backdrop-blur-xl border transition-all duration-300',
                'bg-card/30 hover:bg-card/60 border-border/40 shadow-sm',
                item.bg,
                isSelected && 'bg-card/70 border-primary/50 ring-1 ring-primary/30 shadow-md'
              )}
            >
              <div className={cn('text-2xl font-black group-hover:scale-105 transition-transform', item.color)}>
                {statusCounts[item.key] || 0}
              </div>
              <div className="text-xs font-medium text-muted-foreground mt-0.5 capitalize">{item.label}</div>
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar Glass Panel */}
      <div className="p-3 mb-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/40 shadow-lg shadow-black/5 flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by role or company..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="pl-10 h-10 bg-background/50 border-border/40 backdrop-blur-md rounded-xl focus:bg-background/80 transition-all text-sm placeholder:text-muted-foreground/70"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Filter Controls & Toggle View */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
          {/* Status Select */}
          <div className="relative flex items-center">
            <Filter className="absolute left-3 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
              className="h-10 pl-9 pr-8 bg-background/50 border border-border/40 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 appearance-none cursor-pointer backdrop-blur-md hover:bg-background/80 transition-all"
            >
              {STATUS_FILTERS.map((option) => (
                <option key={option.value} value={option.value} className="bg-popover text-popover-foreground">
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Select */}
          <div className="relative flex items-center">
            <SlidersHorizontal className="absolute left-3 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
              className="h-10 pl-9 pr-8 bg-background/50 border border-border/40 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 appearance-none cursor-pointer backdrop-blur-md hover:bg-background/80 transition-all"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value} className="bg-popover text-popover-foreground">
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="h-6 w-px bg-border/50 mx-1 hidden sm:block" />

          {/* Grid/List View Mode Toggles */}
          <div className="flex items-center gap-1 p-1 bg-background/50 border border-border/40 rounded-xl backdrop-blur-md">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 rounded-lg transition-all text-xs font-medium flex items-center justify-center',
                viewMode === 'grid'
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
              )}
              aria-label="Grid view"
            >
              <Grid3x3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-2 rounded-lg transition-all text-xs font-medium flex items-center justify-center',
                viewMode === 'list'
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
              )}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Header Counter */}
      <div className="flex items-center justify-between px-1 mb-4">
        <span className="text-xs font-medium text-muted-foreground">
          Showing <strong className="text-foreground font-semibold">{sortedApplications.length}</strong> {sortedApplications.length === 1 ? 'application' : 'applications'}
        </span>
        {statusCounts.shortlisted ? (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 backdrop-blur-md">
            <Sparkles className="h-3 w-3" />
            {statusCounts.shortlisted} shortlisted
          </div>
        ) : null}
      </div>

      {/* Application Cards Display */}
      {sortedApplications.length > 0 ? (
        <div
          className={cn(
            'grid gap-4',
            viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
          )}
        >
          {sortedApplications.map((application) => {
            const job = application.jobs;
            const company = job?.companies;
            const isWithdrawn = application.status === 'withdrawn';

            return (
              <div
                key={application.id}
                className={cn(
                  'group relative rounded-2xl backdrop-blur-xl border transition-all duration-300 p-5 flex flex-col justify-between',
                  'bg-card/40 hover:bg-card/60 border-border/40 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5',
                  isWithdrawn && 'opacity-60 bg-card/20'
                )}
              >
                {/* Main Content Info */}
                <div>
                  {/* Top Header: Company Avatar + Title + Status Pill */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3.5 min-w-0">
                      {/* Company Logo or Fallback Avatar */}
                      <div className="h-11 w-11 rounded-xl border border-border/50 bg-background/60 backdrop-blur-md flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                        {company?.logo_url ? (
                          <img
                            src={company.logo_url}
                            alt={company.name || 'Company Logo'}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Building2 className="h-5 w-5 text-muted-foreground/70" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <Link
                          href={`/jobs/${job?.slug || '#'}`}
                          className="font-bold text-base tracking-tight hover:text-primary transition-colors line-clamp-1 block"
                        >
                          {job?.title || 'Untitled Role'}
                        </Link>
                        <div className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 mt-0.5">
                          <span>{company?.name || 'Company Confidential'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <Badge
                      className={cn(
                        'px-2.5 py-1 text-xs font-semibold rounded-full border backdrop-blur-md flex items-center gap-1.5 shrink-0 shadow-sm capitalize',
                        STATUS_COLORS[application.status] || STATUS_COLORS.pending
                      )}
                    >
                      {STATUS_ICONS[application.status]}
                      {application.status}
                    </Badge>
                  </div>

                  {/* Metadata Row */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground/90 font-medium my-3 pt-2 border-t border-border/30">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-primary/70" />
                      {job?.is_remote ? 'Remote' : job?.location || 'Location Unspecified'}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-3.5 w-3.5 text-emerald-500/70" />
                      {formatSalary(job)}
                      {job?.salary_type && getSalaryTypeLabel(job.salary_type)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-blue-500/70" />
                      Applied{' '}
                      {new Date(application.applied_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  {/* Supplemental Metadata (Notes / Referral) */}
                  {(application.referred || application.notes) && (
                    <div className="flex items-center gap-2 mt-2">
                      {application.referred && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20">
                          <Users className="h-3 w-3" /> Referred
                        </span>
                      )}
                      {application.notes && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground bg-muted/30 px-2 py-0.5 rounded-md border border-border/30">
                          <FileText className="h-3 w-3" /> Notes attached
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Action Strip */}
                <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-border/30">
                  <span className="text-[11px] text-muted-foreground/70 flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Updated{' '}
                    {new Date(application.updated_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>

                  <div className="flex items-center gap-2">
                    {!isWithdrawn &&
                      application.status !== 'hired' &&
                      application.status !== 'rejected' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl"
                          onClick={() => handleWithdraw(application.id)}
                        >
                          Withdraw
                        </Button>
                      )}
                    <Link href={`/jobs/${job?.slug || '#'}`}>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-8 text-xs gap-1.5 rounded-xl bg-background/60 hover:bg-background border border-border/50 backdrop-blur-md"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                        <ChevronRight className="h-3 w-3 text-muted-foreground" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Glass Empty State */
        <div className="p-12 text-center rounded-3xl bg-card/30 backdrop-blur-2xl border border-border/40 shadow-xl max-w-lg mx-auto my-12">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-md flex items-center justify-center mb-4 text-primary">
            <Briefcase className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold tracking-tight mb-2">No applications found</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
            {searchQuery || statusFilter !== 'all'
              ? 'No applications match your active filter parameters. Try clearing your filters.'
              : 'You haven\'t submitted any applications yet. Explore available roles and launch your career.'}
          </p>
          {searchQuery || statusFilter !== 'all' ? (
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="rounded-xl border-border/50 bg-background/50 backdrop-blur-md"
            >
              Reset Filters
            </Button>
          ) : (
            <Link href="/jobs">
              <Button className="gap-2 shadow-lg shadow-primary/20 rounded-xl">
                <Search className="h-4 w-4" />
                Browse Open Positions
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      )}

      {/* Bottom Insights Footer */}
      {applications.length > 0 && (
        <div className="mt-12 p-4 rounded-2xl bg-card/30 backdrop-blur-xl border border-border/40 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="p-2">
            <div className="text-xs text-muted-foreground mb-1">Success Rate</div>
            <div className="text-lg font-bold text-emerald-500 flex items-center justify-center gap-1">
              <TrendingUp className="h-4 w-4" />
              {applications.length > 0
                ? Math.round(
                  ((statusCounts.hired || 0) + (statusCounts.shortlisted || 0)) /
                  applications.length *
                  100
                )
                : 0}
              %
            </div>
          </div>
          <div className="p-2 border-l border-border/30">
            <div className="text-xs text-muted-foreground mb-1">In Review</div>
            <div className="text-lg font-bold text-blue-500">
              {statusCounts.reviewed || 0}
            </div>
          </div>
          <div className="p-2 border-l border-border/30">
            <div className="text-xs text-muted-foreground mb-1">Awaiting Response</div>
            <div className="text-lg font-bold text-amber-500">
              {statusCounts.pending || 0}
            </div>
          </div>
          <div className="p-2 border-l border-border/30">
            <div className="text-xs text-muted-foreground mb-1">Accepted Offers</div>
            <div className="text-lg font-bold text-emerald-400">
              {statusCounts.hired || 0}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}