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
  Sparkles,
  Clock,
  Zap,
  DollarSign,
  Calendar,
  Loader2,
  ArrowRight,
  Filter,
  TrendingUp,
  X,
  RefreshCw,
  Download,
  Trash2,
  Briefcase,
  AlertCircle,
  Globe,
  Building2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// 🟢 IMPORT YOUR JOB CARD
import { JobCard, Job } from '@/components/jobs/job-card'; // Adjust path if necessary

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
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
}

function StatsCard({ label, value, icon, color, trend }: StatsCardProps) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border border-border/40 transition-all duration-300 hover:border-primary/30 hover:shadow-xl hover:-translate-y-0.5 group relative overflow-hidden">
      <div className="absolute -right-12 -top-12 w-32 h-32 bg-linear-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {trend !== undefined && (
            <div className={cn("flex items-center gap-0.5 text-xs mt-1", trend > 0 ? "text-emerald-500" : "text-rose-500")}>
              {trend > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={cn("h-10 w-10 rounded-full flex items-center justify-center shrink-0", color)}>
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
      const recentlySaved = data?.filter((j: any) => new Date(j.created_at) >= sevenDaysAgo).length || 0;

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
        case 'newest': return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest': return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'salary-high': return (b.jobs?.salary_max || 0) - (a.jobs?.salary_max || 0);
        case 'salary-low': return (a.jobs?.salary_min || 0) - (b.jobs?.salary_min || 0);
        case 'company': return (a.jobs?.companies?.name || '').localeCompare(b.jobs?.companies?.name || '');
        case 'deadline': return (a.jobs?.application_deadline ? new Date(a.jobs.application_deadline).getTime() : Infinity) - (b.jobs?.application_deadline ? new Date(b.jobs.application_deadline).getTime() : Infinity);
        default: return 0;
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
      setSavedJobs(prev => prev.filter((item) => item.id !== jobToRemove));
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
          ? `${item.jobs.salary_currency || '$'}${item.jobs.salary_min} - ${item.jobs.salary_currency || '$'}${item.jobs.salary_max}`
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
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="relative min-h-screen container mx-auto px-4 py-10 max-w-7xl space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-10 w-64 rounded-xl bg-card/40" />
          <Skeleton className="h-5 w-48 rounded-lg bg-card/30" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl bg-card/40" />)}
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <Skeleton className="h-12 flex-1 rounded-2xl bg-card/40" />
          <Skeleton className="h-12 w-40 rounded-2xl bg-card/40" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-64 rounded-3xl bg-card/40" />)}
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="relative min-h-screen py-8 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Background Effects */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary/15 rounded-full blur-[120px] dark:bg-primary/20" />
        <div className="absolute top-1/3 right-10 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px] dark:bg-purple-500/15" />
        <div className="absolute bottom-10 left-1/3 w-125 h-125 bg-blue-500/10 rounded-full blur-[140px] dark:bg-blue-500/15" />
      </div>

      {/* Header */}
      <div className="relative mb-8 p-6 md:p-8 rounded-3xl border border-border/40 bg-card/40 backdrop-blur-2xl shadow-xl shadow-black/5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 backdrop-blur-md">
              <Bookmark className="h-3.5 w-3.5 fill-primary/30" />
              <span>Saved Opportunities</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-linear-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
              Saved Jobs
            </h1>
            <p className="text-muted-foreground text-sm md:text-base max-w-md">
              Manage and track jobs you&apos;ve bookmarked for your next career move.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="gap-2 rounded-xl bg-card/50 border-border/40 hover:bg-card hover:border-primary/30 transition-all"
            >
              {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              Refresh
            </Button>

            {savedJobs.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExport}
                  className="gap-2 rounded-xl bg-card/50 border-border/40 hover:bg-card hover:border-primary/30 transition-all"
                >
                  <Download className="h-4 w-4" />
                  Export
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRemoveAllDialogOpen(true)}
                  className="gap-2 rounded-xl text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 border-border/40"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear All
                </Button>
              </>
            )}

            <Link href="/jobs">
              <Button className="gap-2 rounded-xl bg-linear-to-r from-primary to-primary/80 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                <Briefcase className="h-4 w-4" />
                Explore Jobs
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
          <StatsCard label="Total Saved" value={stats.total} icon={<Bookmark className="h-5 w-5 text-blue-500" />} color="bg-blue-500/10" />
          <StatsCard label="Featured" value={stats.featured} icon={<Star className="h-5 w-5 text-amber-500" />} color="bg-amber-500/10" />
          <StatsCard label="Remote" value={stats.remote} icon={<Globe className="h-5 w-5 text-emerald-500" />} color="bg-emerald-500/10" />
          <StatsCard label="Urgent" value={stats.urgent} icon={<Zap className="h-5 w-5 text-rose-500" />} color="bg-rose-500/10" />
          <StatsCard label="Recent (7d)" value={stats.recentlySaved} icon={<Clock className="h-5 w-5 text-purple-500" />} color="bg-purple-500/10" />
        </div>
      )}

      {/* Filters */}
      <div className="p-4 mb-8 rounded-2xl border border-border/40 bg-card/30 backdrop-blur-xl shadow-md">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/80" />
            <Input
              placeholder="Filter by title, skills, or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="w-40">
              <ChoicesSelect value={sortBy} onChange={(value) => setSortBy(value)} options={SORT_OPTIONS} placeholder="Sort by" className="h-11 bg-background/50" />
            </div>
            <div className="flex items-center p-1 rounded-xl bg-background/50 border border-border/40">
              <button onClick={() => setViewMode('grid')} className={cn('p-2 rounded-lg transition-all', viewMode === 'grid' ? 'bg-primary text-primary-foreground shadow-md' : 'hover:bg-muted/30 text-muted-foreground')}>
                <Grid3x3 className="h-4 w-4" />
              </button>
              <button onClick={() => setViewMode('list')} className={cn('p-2 rounded-lg transition-all', viewMode === 'list' ? 'bg-primary text-primary-foreground shadow-md' : 'hover:bg-muted/30 text-muted-foreground')}>
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Counter */}
      <div className="flex items-center justify-between mb-6 px-2">
        <span className="text-sm font-medium text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{formattedJobs.length}</span> saved {formattedJobs.length === 1 ? 'job' : 'jobs'}
        </span>
      </div>

      {/* 🟢 SAVED JOBS GRID USING JOBCARD */}
      {formattedJobs.length > 0 ? (
        <div className={cn(
          'grid gap-6',
          viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
        )}>
          {formattedJobs.map((job) => (
            <JobCard
              key={job.savedRecordId}
              job={job}
              viewMode={viewMode}
              showSave={true}
              showEligibility={false} // Hide eligibility on saved page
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
        <div className="relative p-12 text-center rounded-3xl border border-border/40 bg-card/30 backdrop-blur-2xl shadow-xl max-w-2xl mx-auto my-12">
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-primary/10 border border-primary/20 backdrop-blur-md flex items-center justify-center text-primary shadow-inner">
            <Bookmark className="h-10 w-10 text-primary stroke-[1.5]" />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-2">No saved jobs found</h3>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-8">
            {searchQuery ? "No saved opportunities match your current filter criteria." : "You haven't bookmarked any jobs yet. Save jobs while browsing to keep track of top opportunities."}
          </p>
          {searchQuery ? (
            <Button variant="outline" onClick={() => setSearchQuery('')} className="rounded-xl border-border/40">Clear Search</Button>
          ) : (
            <Link href="/jobs">
              <Button className="rounded-xl px-6 bg-linear-to-r from-primary to-primary/80 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                <Search className="h-4 w-4 mr-2" /> Browse Job Openings
              </Button>
            </Link>
          )}
        </div>
      )}

      {/* Remove Confirmation Dialog */}
      <AlertDialog open={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
        <AlertDialogContent className="rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-500" /> Remove Saved Job
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this job from your saved list?
              <br />
              <span className="text-muted-foreground text-sm">This action cannot be undone.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemove} className="bg-rose-500 text-white hover:bg-rose-600 rounded-xl">Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Remove All Confirmation Dialog */}
      <AlertDialog open={isRemoveAllDialogOpen} onOpenChange={setIsRemoveAllDialogOpen}>
        <AlertDialogContent className="rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-500" /> Remove All Saved Jobs
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove all {savedJobs.length} jobs from your saved list?
              <br />
              <span className="text-muted-foreground text-sm">This action cannot be undone.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveAll} className="bg-rose-500 text-white hover:bg-rose-600 rounded-xl">Remove All</AlertDialogAction>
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
