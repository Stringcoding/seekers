'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Bookmark,
  Search,
  Grid3x3,
  List,
  Sparkles,
  Clock,
  Zap,
  MapPin,
  Building2,
  DollarSign,
  Calendar,
  CheckCircle,
  Trash2,
  Briefcase,
  Loader2,
  ArrowRight,
  Eye,
  BookmarkCheck,
  Filter,
  Layers,
  TrendingUp,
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

interface SavedJob {
  id: string;
  job_id: string;
  notes: string | null;
  created_at: string;
  jobs: {
    id: string;
    title: string;
    slug: string;
    company_id: string;
    location: string | null;
    salary: string | null;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string | null;
    salary_type: string | null;
    type: string | null;
    is_remote: boolean;
    is_featured: boolean;
    is_urgent: boolean;
    experience_level: string | null;
    posted_at: string | null;
    companies: {
      id: string;
      name: string;
      slug: string;
      logo_url: string | null;
      is_verified: boolean;
    } | null;
  } | null;
}

// ============================================
// CONSTANTS
// ============================================

const TYPE_STYLES: Record<string, string> = {
  'contract': 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 backdrop-blur-md',
  'full-time': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 backdrop-blur-md',
  'one-time-gig': 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 backdrop-blur-md',
  'part-time': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 backdrop-blur-md',
  'freelance': 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20 backdrop-blur-md',
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'salary-high', label: 'Salary: High to Low' },
  { value: 'salary-low', label: 'Salary: Low to High' },
  { value: 'company', label: 'By Company' },
];

// ============================================
// SALARY HELPER FUNCTIONS
// ============================================

const SALARY_TYPE_LABELS: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const getSalaryTypeLabel = (type?: string | null): string => {
  if (!type) return '';
  return SALARY_TYPE_LABELS[type] || '';
};

const formatSalaryDisplay = (job: any): string => {
  if (!job) return 'N/A';
  
  let salaryDisplay = 'N/A';
  if (job.salary) {
    salaryDisplay = job.salary;
  } else if (job.salary_min && job.salary_max) {
    const currency = job.salary_currency || '$';
    salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
  } else if (job.salary_min) {
    const currency = job.salary_currency || '$';
    salaryDisplay = `${currency}${job.salary_min.toLocaleString()}+`;
  } else {
    return 'Negotiable';
  }
  
  const suffix = getSalaryTypeLabel(job.salary_type);
  return suffix ? `${salaryDisplay} ${suffix}` : salaryDisplay;
};

// ============================================
// COMPONENT
// ============================================

export default function SavedJobsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch saved jobs
  useEffect(() => {
    if (!user) return;

    const fetchSavedJobs = async () => {
      setIsLoading(true);

      try {
        const { data, error } = await supabase
          .from('saved_jobs')
          .select(`
            id,
            job_id,
            notes,
            created_at,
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
              is_featured,
              is_urgent,
              experience_level,
              posted_at,
              companies:company_id (
                id,
                name,
                slug,
                logo_url,
                is_verified
              )
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        // Transform data to match SavedJob interface
        const transformedData: SavedJob[] = (data || []).map((item: any) => {
          const jobData = item.jobs;
          const companyData = jobData?.companies;

          return {
            id: item.id || '',
            job_id: item.job_id || '',
            notes: item.notes || null,
            created_at: item.created_at || new Date().toISOString(),
            jobs: jobData ? {
              id: jobData.id || '',
              title: jobData.title || '',
              slug: jobData.slug || '',
              company_id: jobData.company_id || '',
              location: jobData.location || null,
              salary: jobData.salary || null,
              salary_min: jobData.salary_min || null,
              salary_max: jobData.salary_max || null,
              salary_currency: jobData.salary_currency || null,
              salary_type: jobData.salary_type || null,
              type: jobData.type || null,
              is_remote: jobData.is_remote || false,
              is_featured: jobData.is_featured || false,
              is_urgent: jobData.is_urgent || false,
              experience_level: jobData.experience_level || null,
              posted_at: jobData.posted_at || null,
              companies: companyData ? {
                id: companyData.id || '',
                name: companyData.name || '',
                slug: companyData.slug || '',
                logo_url: companyData.logo_url || null,
                is_verified: companyData.is_verified || false,
              } : null,
            } : null,
          };
        });

        setSavedJobs(transformedData);
      } catch (error: any) {
        console.error('Error fetching saved jobs:', error);
        addError('Failed to load saved jobs');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSavedJobs();
  }, [user, supabase, addError]);

  // Filter saved jobs
  const filteredJobs = savedJobs.filter((item) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const jobTitle = item.jobs?.title?.toLowerCase() || '';
      const companyName = item.jobs?.companies?.name?.toLowerCase() || '';
      if (!jobTitle.includes(query) && !companyName.includes(query)) {
        return false;
      }
    }
    return true;
  });

  // Sort jobs
  const sortedJobs = [...filteredJobs].sort((a, b) => {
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
      default:
        return 0;
    }
  });

  // Handle remove single saved job
  const handleRemove = async (savedJobId: string) => {
    if (!confirm('Remove this job from your saved list?')) return;

    try {
      const { error } = await supabase
        .from('saved_jobs')
        .delete()
        .eq('id', savedJobId);

      if (error) throw error;

      setSavedJobs(prev => prev.filter((item) => item.id !== savedJobId));
      addSuccess('Job removed from saved list');
    } catch (error: any) {
      console.error('Error removing saved job:', error);
      addError('Failed to remove job');
    }
  };

  // Handle remove all
  const handleRemoveAll = async () => {
    if (savedJobs.length === 0) return;
    if (!confirm('Are you sure you want to remove ALL saved jobs?')) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('saved_jobs')
        .delete()
        .eq('user_id', user?.id);

      if (error) throw error;

      setSavedJobs([]);
      addSuccess('All saved jobs removed');
    } catch (error: any) {
      console.error('Error removing all saved jobs:', error);
      addError('Failed to remove saved jobs');
    } finally {
      setIsDeleting(false);
    }
  };

  // Helpers
  const getExperienceLabel = (level?: string) => {
    const labels: Record<string, string> = {
      'entry': 'Entry Level',
      'mid': 'Mid Level',
      'senior': 'Senior Level',
      'lead': 'Lead',
      'director': 'Director',
    };
    return labels[level || ''] || level;
  };

  // Loading Skeleton
  if (isLoading || authLoading) {
    return (
      <div className="relative min-h-screen container mx-auto px-4 py-10 max-w-7xl space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-10 w-64 rounded-xl bg-white/20 dark:bg-slate-800/40 backdrop-blur-md" />
          <Skeleton className="h-5 w-48 rounded-lg bg-white/10 dark:bg-slate-800/30 backdrop-blur-md" />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Skeleton className="h-12 flex-1 rounded-2xl bg-white/20 dark:bg-slate-800/40 backdrop-blur-md" />
          <Skeleton className="h-12 w-40 rounded-2xl bg-white/20 dark:bg-slate-800/40 backdrop-blur-md" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-3xl bg-white/10 dark:bg-slate-800/30 backdrop-blur-md" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen py-8 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Background Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary/15 rounded-full blur-[120px] dark:bg-primary/20" />
        <div className="absolute top-1/3 right-10 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px] dark:bg-purple-500/15" />
        <div className="absolute bottom-10 left-1/3 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[140px] dark:bg-blue-500/15" />
      </div>

      {/* Hero / Header Container */}
      <div className="relative mb-8 p-6 md:p-8 rounded-3xl border border-white/40 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl shadow-xl shadow-black/5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 backdrop-blur-md">
              <Bookmark className="h-3.5 w-3.5 fill-primary/30" />
              <span>Saved Opportunities</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
              Saved Jobs
            </h1>
            <p className="text-muted-foreground text-sm md:text-base max-w-md">
              Manage and track jobs you've bookmarked for your next career move.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {savedJobs.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleRemoveAll}
                disabled={isDeleting}
                className="gap-2 rounded-xl border-destructive/30 hover:border-destructive text-destructive hover:bg-destructive/10 backdrop-blur-md transition-all duration-200"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Clearing...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Clear All
                  </>
                )}
              </Button>
            )}
            <Link href="/jobs">
              <Button className="gap-2 rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 backdrop-blur-md transition-all duration-200">
                <Briefcase className="h-4 w-4" />
                Explore Jobs
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Control Panel: Search & Controls */}
      <div className="p-4 mb-8 rounded-2xl border border-white/30 dark:border-white/10 bg-white/30 dark:bg-slate-900/30 backdrop-blur-xl shadow-md">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">

          {/* Search Input */}
          <div className="relative w-full sm:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/80" />
            <Input
              type="text"
              placeholder="Filter by title, skills, or company..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 rounded-xl bg-white/50 dark:bg-slate-800/50 border-white/40 dark:border-white/10 backdrop-blur-md focus:ring-2 focus:ring-primary/40 focus:border-transparent transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            )}
          </div>

          {/* Controls Group */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
                className="h-11 px-4 py-2 pr-8 text-sm font-medium rounded-xl appearance-none bg-white/50 dark:bg-slate-800/50 border border-white/40 dark:border-white/10 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground cursor-pointer transition-all"
              >
                {SORT_OPTIONS.map(option => (
                  <option key={option.value} value={option.value} className="bg-background text-foreground">
                    {option.label}
                  </option>
                ))}
              </select>
              <SlidersHorizontal className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 pointer-events-none text-muted-foreground" />
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center p-1 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-white/40 dark:border-white/10 backdrop-blur-md">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 rounded-lg transition-all duration-200',
                  viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'hover:bg-white/40 dark:hover:bg-slate-700/40 text-muted-foreground'
                )}
                aria-label="Grid view"
              >
                <Grid3x3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded-lg transition-all duration-200',
                  viewMode === 'list'
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'hover:bg-white/40 dark:hover:bg-slate-700/40 text-muted-foreground'
                )}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Meta Counter Bar */}
      <div className="flex items-center justify-between mb-6 px-2">
        <span className="text-sm font-medium text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{sortedJobs.length}</span> saved {sortedJobs.length === 1 ? 'job' : 'jobs'}
        </span>
        {sortedJobs.length > 0 && (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1.5 py-1 px-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-md border-white/20 dark:border-white/10">
              <Sparkles className="h-3 w-3 text-amber-500 fill-amber-500/20" />
              <span>{sortedJobs.filter((j) => j.jobs?.is_featured).length} Featured</span>
            </Badge>
          </div>
        )}
      </div>

      {/* Saved Jobs List / Grid */}
      {sortedJobs.length > 0 ? (
        <div className={cn(
          'grid gap-6',
          viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
        )}>
          {sortedJobs.map((item) => {
            const job = item.jobs;
            const company = job?.companies;

            return (
              <div
                key={item.id}
                className={cn(
                  'group relative rounded-3xl transition-all duration-300',
                  'border border-white/40 dark:border-white/10',
                  'bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl',
                  'hover:bg-white/70 dark:hover:bg-slate-900/70 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1',
                  'flex flex-col justify-between overflow-hidden p-6'
                )}
              >
                {/* Top Subtle Gradient Line */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div>
                  {/* Top Header Row */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex gap-3.5 items-start">
                      {/* Company Logo or Placeholder */}
                      <div className="w-12 h-12 rounded-2xl border border-white/40 dark:border-white/10 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                        {company?.logo_url ? (
                          <img
                            src={company.logo_url}
                            alt={company.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Building2 className="h-6 w-6 text-muted-foreground/70" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <Link href={`/jobs/${job?.slug}`} className="hover:text-primary transition-colors">
                          <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-1">
                            {job?.title || 'Untitled Role'}
                          </h3>
                        </Link>

                        <div className="flex items-center gap-1.5 mt-0.5 text-xs text-muted-foreground">
                          <span className="font-medium text-foreground/80 truncate">
                            {company?.name || 'Private Company'}
                          </span>
                          {company?.is_verified && (
                            <CheckCircle className="h-3.5 w-3.5 text-emerald-500 fill-emerald-500/20 shrink-0" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bookmark Actions */}
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="p-2.5 rounded-2xl bg-primary/10 hover:bg-destructive/10 text-primary hover:text-destructive border border-primary/20 hover:border-destructive/20 backdrop-blur-md transition-all duration-200"
                      title="Remove from saved"
                      aria-label="Remove saved job"
                    >
                      <BookmarkCheck className="h-4 w-4 fill-primary group-hover:hidden" />
                      <Trash2 className="h-4 w-4 hidden group-hover:block" />
                    </button>
                  </div>

                  {/* Highlights / Badges Row */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {/* Featured / Urgent Badges */}
                    {job?.is_featured && (
                      <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 backdrop-blur-md gap-1 py-0.5">
                        <Sparkles className="h-3 w-3 fill-amber-500/30" />
                        Featured
                      </Badge>
                    )}
                    {job?.is_urgent && (
                      <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 backdrop-blur-md gap-1 py-0.5 animate-pulse">
                        <Zap className="h-3 w-3 fill-rose-500/30" />
                        Urgent
                      </Badge>
                    )}

                    {/* Employment Type */}
                    {job?.type && (
                      <Badge variant="outline" className={cn('capitalize py-0.5', TYPE_STYLES[job.type] || 'bg-muted/40')}>
                        {job.type.replace('-', ' ')}
                      </Badge>
                    )}

                    {/* Remote Badge */}
                    {job?.is_remote && (
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 backdrop-blur-md gap-1 py-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                        Remote
                      </Badge>
                    )}

                    {/* Experience level */}
                    {job?.experience_level && (
                      <Badge variant="outline" className="bg-white/40 dark:bg-slate-800/40 border-white/30 dark:border-white/10 backdrop-blur-md text-xs py-0.5">
                        {getExperienceLabel(job.experience_level)}
                      </Badge>
                    )}
                  </div>

                  {/* Meta Information Pills - UPDATED with salary suffix */}
                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-4">
                    <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white/40 dark:bg-slate-800/40 border border-white/20 dark:border-white/5 backdrop-blur-sm">
                      <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="truncate">{job?.is_remote ? 'Remote Work' : (job?.location || 'Location Unspecified')}</span>
                    </div>

                    <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white/40 dark:bg-slate-800/40 border border-white/20 dark:border-white/5 backdrop-blur-sm">
                      <DollarSign className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      <span className="font-semibold text-foreground truncate">
                        {formatSalaryDisplay(job)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Details & Action */}
                <div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-white/20 dark:border-white/10 mb-4">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Saved {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>

                    {job?.posted_at && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Posted {new Date(job.posted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <Link href={`/jobs/${job?.slug}`}>
                      <Button size="sm" variant="outline" className="w-full rounded-xl border-white/30 dark:border-white/10 bg-white/30 dark:bg-slate-800/30 hover:bg-white/60 dark:hover:bg-slate-800/60 backdrop-blur-md text-xs">
                        <Eye className="h-3.5 w-3.5 mr-1" />
                        View
                      </Button>
                    </Link>
                    <Link href={`/jobs/${job?.slug}/apply`}>
                      <Button size="sm" className="w-full rounded-xl bg-primary hover:bg-primary/90 text-xs shadow-md shadow-primary/20">
                        <Briefcase className="h-3.5 w-3.5 mr-1" />
                        Apply
                      </Button>
                    </Link>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="relative p-12 text-center rounded-3xl border border-white/40 dark:border-white/10 bg-white/30 dark:bg-slate-900/30 backdrop-blur-2xl shadow-xl max-w-2xl mx-auto my-12">
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-primary/10 border border-primary/20 backdrop-blur-md flex items-center justify-center text-primary shadow-inner">
            <Bookmark className="h-10 w-10 text-primary stroke-[1.5]" />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-2">No saved jobs found</h3>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-8">
            {searchQuery
              ? "No saved opportunities match your current filter criteria."
              : "You haven't bookmarked any jobs yet. Save jobs while browsing to keep track of top opportunities."
            }
          </p>
          <Link href="/jobs">
            <Button className="rounded-xl px-6 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 backdrop-blur-md">
              <Search className="h-4 w-4 mr-2" />
              Browse Job Openings
            </Button>
          </Link>
        </div>
      )}

      {/* Bottom Summary Glass Widget */}
      {savedJobs.length > 0 && (
        <div className="mt-12 p-6 rounded-3xl border border-white/30 dark:border-white/10 bg-white/30 dark:bg-slate-900/30 backdrop-blur-2xl shadow-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x divide-white/20 dark:divide-white/10">
            <div className="text-center p-2">
              <div className="text-2xl font-black text-foreground">{savedJobs.length}</div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">Saved Total</div>
            </div>
            <div className="text-center p-2 pt-4 md:pt-2">
              <div className="text-2xl font-black text-amber-500">{savedJobs.filter((j) => j.jobs?.is_featured).length}</div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">Featured</div>
            </div>
            <div className="text-center p-2 pt-4 md:pt-2">
              <div className="text-2xl font-black text-emerald-500">{savedJobs.filter((j) => j.jobs?.is_remote).length}</div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">Remote</div>
            </div>
            <div className="text-center p-2 pt-4 md:pt-2">
              <div className="text-2xl font-black text-rose-500">{savedJobs.filter((j) => j.jobs?.is_urgent).length}</div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">Urgent</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}