'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  Star,
  TrendingDown,
  Bookmark,
  Search,
  Grid3x3,
  List,
  Clock,
  Zap,
  Loader2,
  ArrowRight,
  TrendingUp,
  X,
  RefreshCw,
  Download,
  Trash2,
  Briefcase,
  AlertCircle,
  Globe,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ChoicesSelect } from '@/components/ui/choices-select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// 🟢 IMPORT YOUR JOB CARD
import { JobCard, Job } from '@/components/jobs/job-card';

const supabase = createClient();

// ============================================
// TYPES
// ============================================

interface SavedJobRaw {
  id: string;
  job_id: string;
  user_id: string;
  notes: string | null;
  created_at: string;
  jobs: any; // Raw Supabase job data
}

interface SavedJobStats {
  total: number;
  featured: number;
  remote: number;
  urgent: number;
  recentlySaved: number;
}

// =============================================
// CONSTANTS
// =============================================

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'salary-high', label: 'Salary: High to Low' },
  { value: 'salary-low', label: 'Salary: Low to High' },
  { value: 'company', label: 'By Company' },
  { value: 'deadline', label: 'Deadline Soon' },
];

// =============================================
// SUB-COMPONENTS (DASHBOARD-ALIGNED)
// =============================================

interface StatsCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  subValue?: string;
}

function StatsCard({ label, value, icon, color, trend, subValue }: StatsCardProps) {
  return (
    <Card
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 p-4 shadow-sm backdrop-blur-xl transition-all duration-300 sm:p-5',
        'hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg'
      )}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-linear-to-br from-primary/10 to-transparent blur-2xl transition-transform duration-700 group-hover:scale-150" />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px]">
            {label}
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{value}</p>
          {subValue && (
            <p className="mt-1 truncate text-[11px] text-muted-foreground sm:text-xs">{subValue}</p>
          )}
          {trend !== undefined && (
            <div
              className={cn(
                'mt-1 flex items-center gap-0.5 text-xs font-semibold',
                trend > 0 ? 'text-emerald-500' : 'text-rose-500'
              )}
            >
              {trend > 0 ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110',
            color
          )}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// CONTENT COMPONENT
// =============================================

function SavedJobsContent() {
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();

  const [savedJobs, setSavedJobs] = useState<SavedJobRaw[]>([]);
  const [stats, setStats] = useState<SavedJobStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [jobToRemove, setJobToRemove] = useState<string | null>(null);
  const [isRemoveAllDialogOpen, setIsRemoveAllDialogOpen] = useState(false);

  const initialLoadDone = useRef(false);

  // ============================================
  // 🚀 FETCH SAVED JOBS
  // ============================================
  const fetchSavedJobs = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('saved_jobs')
        .select(`
          id,
          job_id,
          user_id,
          notes,
          created_at,
          jobs:job_id (
            id,
            title,
            slug,
            company_id,
            location,
            salary_min,
            salary_max,
            salary_currency,
            salary_type,
            project_type,
            is_remote,
            is_featured,
            is_urgent,
            experience_level,
            employment_type,
            posted_at,
            application_deadline,
            companies:company_id (
              id,
              name,
              slug,
              logo_url,
              is_verified,
              headquarters
            )
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setSavedJobs(data || []);

      // Stats logic
      const total = data?.length || 0;
      const featured = data?.filter((j: any) => j.jobs?.is_featured).length || 0;
      const remote = data?.filter((j: any) => j.jobs?.is_remote).length || 0;
      const urgent = data?.filter((j: any) => j.jobs?.is_urgent).length || 0;
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recentlySaved =
        data?.filter((j: any) => new Date(j.created_at) >= sevenDaysAgo).length || 0;

      setStats({ total, featured, remote, urgent, recentlySaved });
    } catch (error: any) {
      console.error('Error fetching saved jobs:', error);
      addError('Failed to load saved jobs');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, addError]);

  useEffect(() => {
    if (user && !initialLoadDone.current) {
      initialLoadDone.current = true;
      fetchSavedJobs();
    }
  }, [user, fetchSavedJobs]);

  // ============================================
  // MAP TO JOB CARD FORMAT & FILTER
  // ============================================
  const formattedJobs: (Job & { savedRecordId: string })[] = useMemo(() => {
    let filtered = [...savedJobs];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((item) => {
        const jobTitle = item.jobs?.title?.toLowerCase() || '';
        const companyName = item.jobs?.companies?.name?.toLowerCase() || '';
        return jobTitle.includes(query) || companyName.includes(query);
      });
    }

    // Sort logic
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'salary-high':
          return (b.jobs?.salary_max || 0) - (a.jobs?.salary_max || 0);
        case 'salary-low':
          return (a.jobs?.salary_min || 0) - (b.jobs?.salary_min || 0);
        case 'company':
          return (a.jobs?.companies?.name || '').localeCompare(b.jobs?.companies?.name || '');
        case 'deadline':
          return (
            (a.jobs?.application_deadline
              ? new Date(a.jobs.application_deadline).getTime()
              : Infinity) -
            (b.jobs?.application_deadline
              ? new Date(b.jobs.application_deadline).getTime()
              : Infinity)
          );
        default:
          return 0;
      }
    });

    // 🟢 MAP TO THE JOB INTERFACE EXPECTED BY JOBCARD
    return filtered.map((item) => {
      const job = item.jobs;
      const company = job?.companies;

      return {
        id: job?.id || item.job_id,
        title: job?.title || 'Untitled Role',
        slug: job?.slug || '',
        company: company?.name || 'Private Company',
        companyLogo: company?.logo_url,
        companyId: company?.id,
        location: job?.location || 'Location Unspecified',
        salary: '', // Let JobCard handle display via min/max
        salaryMin: job?.salary_min,
        salaryMax: job?.salary_max,
        salaryCurrency: job?.salary_currency,
        salaryType: job?.salary_type,
        postedAt: job?.posted_at || new Date().toISOString(),
        postedTime: '', // Required by interface but not used in UI
        type: job?.project_type || 'contract',
        category: [], // Not fetched in this query, but safe to pass empty
        isFeatured: job?.is_featured,
        isRemote: job?.is_remote,
        isUrgent: job?.is_urgent,
        experienceLevel: job?.experience_level,
        companyVerified: company?.is_verified,
        saved: true,
        savedAt: item.created_at, // 🟢 INJECT SAVED DATE HERE
        savedRecordId: item.id,
      };
    });
  }, [savedJobs, searchQuery, sortBy]);

  // ============================================
  // ACTIONS
  // ============================================

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchSavedJobs();
    addSuccess('Saved jobs refreshed');
  };

  const handleRemove = async () => {
    if (!jobToRemove) return;
    try {
      const { error } = await supabase.from('saved_jobs').delete().eq('id', jobToRemove);
      if (error) throw error;
      setSavedJobs((prev) => prev.filter((item) => item.id !== jobToRemove));
      addSuccess('Job removed from saved list');
      setIsRemoveDialogOpen(false);
      setJobToRemove(null);
    } catch (error: any) {
      addError('Failed to remove job');
    }
  };

  const handleRemoveAll = async () => {
    if (savedJobs.length === 0) return;
    try {
      const { error } = await supabase.from('saved_jobs').delete().eq('user_id', user?.id);
      if (error) throw error;
      setSavedJobs([]);
      addSuccess('All saved jobs removed');
      setIsRemoveAllDialogOpen(false);
    } catch (error: any) {
      addError('Failed to remove saved jobs');
    }
  };

  const handleExport = () => {
    try {
      const headers = ['Job Title', 'Company', 'Location', 'Salary', 'Type', 'Remote', 'Saved Date'];
      const rows = savedJobs.map((item) => [
        item.jobs?.title || 'Unknown',
        item.jobs?.companies?.name || 'Unknown',
        item.jobs?.location || 'N/A',
        item.jobs?.salary_min && item.jobs?.salary_max
          ? `${item.jobs.salary_currency || '$'}${item.jobs.salary_min} - ${
              item.jobs.salary_currency || '$'
            }${item.jobs.salary_max}`
          : 'Competitive',
        item.jobs?.project_type || 'N/A',
        item.jobs?.is_remote ? 'Yes' : 'No',
        new Date(item.created_at).toLocaleDateString(),
      ]);
      const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `saved-jobs-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      addSuccess('Saved jobs exported successfully');
    } catch (error) {
      addError('Failed to export saved jobs');
    }
  };

  // ============================================
  // LOADING STATE (DASHBOARD-ALIGNED)
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6 pb-12 animate-pulse">
        <Skeleton className="h-12 w-64 rounded-xl" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6 pb-12">
      {/* HEADER */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
            Saved{' '}
            <span className="bg-linear-to-r from-primary to-purple-500 bg-clip-text text-transparent">
              Jobs
            </span>
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Track and organize bookmarked opportunities for your next move.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="h-10 gap-2 rounded-xl"
          >
            {isRefreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Refresh</span>
          </Button>

          {savedJobs.length > 0 && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                className="h-10 gap-2 rounded-xl"
              >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Export</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsRemoveAllDialogOpen(true)}
                className="h-10 gap-2 rounded-xl text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Clear All</span>
              </Button>
            </>
          )}

          <Link href="/jobs">
            <Button className="h-10 gap-2 rounded-xl shadow-lg shadow-primary/20">
              <Briefcase className="h-4 w-4" />
              Explore Jobs
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </header>

      {/* STATS CARDS */}
      {stats && (
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <StatsCard
            label="Saved Jobs"
            value={stats.total}
            icon={<Bookmark className="h-4 w-4 text-primary" />}
            color="border-primary/20 bg-primary/10 text-primary"
            subValue={`${stats.recentlySaved} saved in last 7d`}
          />
          <StatsCard
            label="Featured"
            value={stats.featured}
            icon={<Star className="h-4 w-4 text-amber-400" />}
            color="border-amber-500/20 bg-amber-500/10 text-amber-400"
            subValue="Highlighted roles"
          />
          <StatsCard
            label="Remote Roles"
            value={stats.remote}
            icon={<Globe className="h-4 w-4 text-emerald-400" />}
            color="border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
            subValue="Work from anywhere"
          />
          <StatsCard
            label="Urgent Hiring"
            value={stats.urgent}
            icon={<Zap className="h-4 w-4 text-rose-400" />}
            color="border-rose-500/20 bg-rose-500/10 text-rose-400"
            subValue="Fast-track openings"
          />
        </section>
      )}

      {/* FILTER & VIEW CONTROLS */}
      <Card className="rounded-2xl border border-border/50 bg-background/60 p-4 shadow-sm backdrop-blur-xl sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/80" />
            <Input
              placeholder="Filter by role title or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 rounded-xl border-border/60 bg-background/60 pl-10 focus-visible:ring-2 focus-visible:ring-primary/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
            <div className="w-44">
              <ChoicesSelect
                value={sortBy}
                onChange={(value) => setSortBy(value)}
                options={SORT_OPTIONS}
                placeholder="Sort by"
                className="h-10 bg-background/60"
              />
            </div>

            <div className="flex items-center rounded-xl border border-border/50 bg-background/60 p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'rounded-lg p-2 transition-all',
                  viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                )}
                aria-label="Grid view"
              >
                <Grid3x3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={cn(
                  'rounded-lg p-2 transition-all',
                  viewMode === 'list'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                )}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* RESULTS COUNTER */}
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Showing{' '}
          <span className="text-foreground">{formattedJobs.length}</span> saved{' '}
          {formattedJobs.length === 1 ? 'job' : 'jobs'}
        </span>
      </div>

      {/* 🟢 SAVED JOBS GRID USING JOBCARD */}
      {formattedJobs.length > 0 ? (
        <div
          className={cn(
            'grid gap-6',
            viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
          )}
        >
          {formattedJobs.map((job) => (
            <JobCard
              key={job.savedRecordId}
              job={job}
              viewMode={viewMode}
              showSave={true}
              showEligibility={false}
              onSave={(isSaved) => {
                if (!isSaved) {
                  setJobToRemove(job.savedRecordId);
                  setIsRemoveDialogOpen(true);
                }
              }}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <Card className="mx-auto my-8 max-w-2xl rounded-2xl border border-border/50 bg-background/60 p-10 text-center shadow-sm backdrop-blur-xl sm:p-12">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
            <Bookmark className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold tracking-tight">No saved jobs found</h3>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {searchQuery
              ? 'No saved opportunities match your current filter criteria.'
              : "You haven't bookmarked any jobs yet. Save roles while browsing to keep track of them here."}
          </p>
          <div className="mt-6">
            {searchQuery ? (
              <Button
                variant="outline"
                onClick={() => setSearchQuery('')}
                className="h-10 rounded-xl"
              >
                Clear Search
              </Button>
            ) : (
              <Link href="/jobs">
                <Button className="h-10 gap-2 rounded-xl px-6 shadow-lg shadow-primary/20">
                  <Search className="h-4 w-4" /> Browse Job Openings
                </Button>
              </Link>
            )}
          </div>
        </Card>
      )}

      {/* Remove Confirmation Dialog */}
      <AlertDialog open={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
        <AlertDialogContent className="rounded-3xl border border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-500" /> Remove Saved Job
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this job from your saved list?
              <br />
              <span className="text-sm text-muted-foreground">
                This action cannot be undone.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemove}
              className="rounded-xl bg-rose-500 text-white hover:bg-rose-600"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Remove All Confirmation Dialog */}
      <AlertDialog open={isRemoveAllDialogOpen} onOpenChange={setIsRemoveAllDialogOpen}>
        <AlertDialogContent className="rounded-3xl border border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-500" /> Remove All Saved Jobs
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove all {savedJobs.length} jobs from your saved list?
              <br />
              <span className="text-sm text-muted-foreground">
                This action cannot be undone.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveAll}
              className="rounded-xl bg-rose-500 text-white hover:bg-rose-600"
            >
              Remove All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function SavedJobsPage() {
  return (
    <ErrorBoundary variant="hero" showReport={true}>
      <SavedJobsContent />
    </ErrorBoundary>
  );
}
