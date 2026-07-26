'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bookmark,
  BookmarkCheck,
  MapPin,
  DollarSign,
  Clock,
  Eye,
  Users,
  Sparkles,
  Zap,
  CheckCircle,
  Loader2,
  Trash2,
  Search,
  Grid3x3,
  List,
  X,
  ArrowRight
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

// =============================================
// TYPES
// =============================================

export interface SavedJob {
  id: any;
  job_id: any;
  user_id: any;
  notes?: any;
  created_at: any;
  jobs?: any;
}

export interface SavedJobListProps {
  className?: string;
  limit?: number;
  showActions?: boolean;
  showFilters?: boolean;
  showSearch?: boolean;
  onRemove?: (jobId: any) => void;
  onView?: (jobId: any) => void;
  variant?: 'grid' | 'list' | 'compact';
  emptyMessage?: string;
  loading?: boolean;
}

// Mock saved jobs data
const MOCK_SAVED_JOBS: SavedJob[] = [
  {
    id: 's1',
    job_id: '1',
    user_id: 'user1',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    jobs: {
      id: '1',
      title: 'AI Training Specialist - Contract',
      slug: 'ai-training-specialist-contract',
      location: 'Remote',
      is_remote: true,
      salary: '$45-65/hr',
      salary_min: 45,
      salary_max: 65,
      salary_currency: 'USD',
      salary_type: 'hourly',
      type: 'contract',
      is_featured: true,
      is_urgent: true,
      experience_level: 'mid',
      posted_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      views: 1420,
      applications_count: 84,
      companies: {
        id: 'c1',
        name: 'Mercor',
        slug: 'mercor',
        logo_url: null,
        is_verified: true,
      },
    },
  },
  {
    id: 's2',
    job_id: '2',
    user_id: 'user1',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    jobs: {
      id: '2',
      title: 'Prompt Engineer - Full-Time',
      slug: 'prompt-engineer-full-time',
      location: 'Remote',
      is_remote: true,
      salary: '$120-150k/yr',
      salary_min: 120000,
      salary_max: 150000,
      salary_currency: 'USD',
      salary_type: 'yearly',
      type: 'full-time',
      is_featured: true,
      is_urgent: false,
      experience_level: 'senior',
      posted_at: new Date(Date.now() - 3600000 * 5).toISOString(),
      views: 2310,
      applications_count: 156,
      companies: {
        id: 'c2',
        name: 'Turing',
        slug: 'turing',
        logo_url: null,
        is_verified: true,
      },
    },
  },
  {
    id: 's3',
    job_id: '3',
    user_id: 'user1',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    jobs: {
      id: '3',
      title: 'Machine Learning Engineer - Full-Time',
      slug: 'machine-learning-engineer-full-time',
      location: 'Remote',
      is_remote: true,
      salary: '$130-170k/yr',
      salary_min: 130000,
      salary_max: 170000,
      salary_currency: 'USD',
      salary_type: 'yearly',
      type: 'full-time',
      is_featured: false,
      is_urgent: false,
      experience_level: 'senior',
      posted_at: new Date(Date.now() - 3600000 * 12).toISOString(),
      views: 3420,
      applications_count: 210,
      companies: {
        id: 'c3',
        name: 'Scale AI',
        slug: 'scale-ai',
        logo_url: null,
        is_verified: true,
      },
    },
  },
];

// =============================================
// SAVED JOB LIST COMPONENT
// =============================================

export const SavedJobList = ({
  className,
  limit,
  showActions = true,
  showFilters = true,
  showSearch = true,
  onRemove,
  onView,
  variant = 'grid',
  emptyMessage = 'No saved jobs yet',
  loading: initialLoading = false,
}: SavedJobListProps) => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const supabase = createClient();

  // State
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<SavedJob[]>([]);
  const [isLoading, setIsLoading] = useState(initialLoading);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(variant === 'grid' ? 'grid' : 'list');
  const [isRemoving, setIsRemoving] = useState<any | null>(null);

  // Job type options
  const jobTypes = [
    { value: 'contract', label: 'Contract' },
    { value: 'full-time', label: 'Full-Time' },
    { value: 'one-time-gig', label: 'One-Time Gig' },
    { value: 'part-time', label: 'Part-Time' },
    { value: 'freelance', label: 'Freelance' },
  ];

  // Sort options
  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'salary-high', label: 'Salary: High to Low' },
    { value: 'salary-low', label: 'Salary: Low to High' },
  ];

  // Fetch saved jobs
  useEffect(() => {
    if (!user) {
      setSavedJobs([]);
      setFilteredJobs([]);
      setIsLoading(false);
      return;
    }

    const fetchSavedJobs = async () => {
      setIsLoading(true);

      try {
        await new Promise(resolve => setTimeout(resolve, 600));
        const data = limit ? MOCK_SAVED_JOBS.slice(0, limit) : MOCK_SAVED_JOBS;
        setSavedJobs(data);
        setFilteredJobs(data);
      } catch (error: any) {
        console.error('Error fetching saved jobs:', error);
        toast.addError('Failed to load saved jobs');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSavedJobs();
  }, [user, limit, toast]);

  // Filter and sort jobs
  useEffect(() => {
    let filtered = [...savedJobs];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.jobs?.title?.toLowerCase().includes(query) ||
        item.jobs?.companies?.name?.toLowerCase().includes(query)
      );
    }

    if (selectedTypes.length > 0) {
      filtered = filtered.filter(item =>
        item.jobs?.type && selectedTypes.includes(item.jobs.type)
      );
    }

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
        default:
          return 0;
      }
    });

    setFilteredJobs(filtered);
  }, [savedJobs, searchQuery, selectedTypes, sortBy]);

  // Handle remove saved job
  const handleRemove = async (savedJobId: any, jobTitle: any) => {
    if (isRemoving) return;

    if (!confirm(`Remove "${jobTitle}" from your saved jobs?`)) return;

    setIsRemoving(savedJobId);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setSavedJobs(prev => prev.filter(job => job.id !== savedJobId));
      toast.addSuccess('Job removed from saved list');
      onRemove?.(savedJobId);
    } catch (error: any) {
      console.error('Error removing saved job:', error);
      toast.addError('Failed to remove job');
    } finally {
      setIsRemoving(null);
    }
  };

  // Handle remove all
  const handleRemoveAll = async () => {
    if (filteredJobs.length === 0) return;
    if (!confirm('Remove all jobs from your saved list?')) return;

    try {
      await new Promise(resolve => setTimeout(resolve, 700));
      setSavedJobs(prev => prev.filter(job =>
        !filteredJobs.some(fj => fj.id === job.id)
      ));
      toast.addSuccess('All saved jobs removed');
    } catch (error: any) {
      console.error('Error removing all saved jobs:', error);
      toast.addError('Failed to remove jobs');
    }
  };

  // Toggle filter type
  const toggleType = (type: any) => {
    setSelectedTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  // Clear filters
  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTypes([]);
    setSortBy('newest');
  };

  // Get type badge style
  const getTypeBadgeStyle = (type: any) => {
    switch (type) {
      case 'contract':
        return 'bg-blue-500/15 border-blue-500/30 text-blue-400';
      case 'full-time':
        return 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400';
      case 'one-time-gig':
        return 'bg-amber-500/15 border-amber-500/30 text-amber-400';
      case 'part-time':
        return 'bg-purple-500/15 border-purple-500/30 text-purple-400';
      case 'freelance':
        return 'bg-pink-500/15 border-pink-500/30 text-pink-400';
      default:
        return 'bg-white/10 border-white/20 text-foreground';
    }
  };

  const formatSalary = (job: any) => {
    if (!job) return 'N/A';
    if (job.salary) return job.salary;
    if (job.salary_min && job.salary_max) {
      return `${job.salary_currency || '$'}${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}`;
    }
    return 'N/A';
  };

  // Loading state
  if (isLoading || authLoading) {
    return (
      <div className={cn('space-y-4', className)}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-36 rounded-xl bg-white/10 backdrop-blur-md" />
          <Skeleton className="h-9 w-28 rounded-xl bg-white/10 backdrop-blur-md" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-2xl bg-white/5 backdrop-blur-2xl border border-white/10" />
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (savedJobs.length === 0) {
    return (
      <div className={cn('text-center py-16 px-4 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl relative overflow-hidden', className)}>
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="w-20 h-20 mx-auto rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-4 shadow-inner">
          <Bookmark className="h-9 w-9 text-primary" />
        </div>
        <h3 className="text-xl font-bold mb-2 text-foreground">No saved jobs</h3>
        <p className="text-muted-foreground max-w-md mx-auto text-sm mb-6">
          {emptyMessage}
        </p>
        <Link href="/jobs">
          <Button className="gap-2 rounded-xl bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/25 hover:scale-[1.02] transition-all">
            Browse Jobs
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <div className={cn('space-y-2.5', className)}>
        {filteredJobs.slice(0, limit || 5).map((item) => (
          <Link key={item.id} href={`/jobs/${item.jobs?.slug}`}>
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 hover:bg-white/10 hover:border-primary/30 transition-all group shadow-sm">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 text-primary">
                  <BookmarkCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate group-hover:text-primary transition-colors text-foreground">
                    {item.jobs?.title}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {item.jobs?.companies?.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 flex-shrink-0">
                <span className={cn('px-2 py-0.5 rounded-md text-[10px] font-mono border backdrop-blur-md', getTypeBadgeStyle(item.jobs?.type))}>
                  {item.jobs?.type?.replace('-', ' ').replace(/\b\w/g, (l: any) => l.toUpperCase())}
                </span>
                {showActions && (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleRemove(item.id, item.jobs?.title || '');
                    }}
                    className="p-1.5 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-400 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('space-y-6 relative', className)}>
      {/* Ambient background glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
        <div>
          <h3 className="font-bold text-xl flex items-center gap-2.5 text-foreground">
            <div className="p-2 rounded-xl bg-primary/15 border border-primary/30 text-primary shadow-inner">
              <Bookmark className="h-5 w-5" />
            </div>
            Saved Jobs
            <span className="px-2.5 py-0.5 rounded-full bg-primary/20 text-primary font-mono text-xs font-bold border border-primary/30">
              {filteredJobs.length}
            </span>
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Manage and track your bookmarked career opportunities
          </p>
        </div>
        {filteredJobs.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRemoveAll}
            className="gap-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 transition-all shadow-sm"
          >
            <Trash2 className="h-4 w-4" />
            Clear All
          </Button>
        )}
      </div>

      {/* Search & Filters */}
      {(showSearch || showFilters) && (
        <div className="flex flex-col lg:flex-row gap-3 relative z-10">
          {showSearch && (
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search saved jobs or companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11 rounded-2xl bg-white/5 backdrop-blur-2xl border-white/10 text-foreground placeholder:text-muted-foreground/60 focus:border-primary/40 shadow-inner"
              />
            </div>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            {showFilters && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                {jobTypes.slice(0, 3).map((type) => (
                  <button
                    key={type.value}
                    onClick={() => toggleType(type.value)}
                    className={cn(
                      'px-3 py-2 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
                      selectedTypes.includes(type.value)
                        ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                        : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
                    )}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            )}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-11 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl px-3.5 py-2 text-sm text-foreground focus:outline-none focus:border-primary/40 cursor-pointer shadow-sm"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value} className="bg-background text-foreground">
                  {option.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-sm">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 rounded-xl transition-all',
                  viewMode === 'grid' ? 'bg-primary/20 text-primary border border-primary/30 shadow-sm' : 'hover:bg-white/10 text-muted-foreground'
                )}
                aria-label="Grid View"
              >
                <Grid3x3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded-xl transition-all',
                  viewMode === 'list' ? 'bg-primary/20 text-primary border border-primary/30 shadow-sm' : 'hover:bg-white/10 text-muted-foreground'
                )}
                aria-label="List View"
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            {(searchQuery || selectedTypes.length > 0) && (
              <button
                onClick={clearFilters}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10 backdrop-blur-xl transition-all"
                title="Clear Filters"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Jobs Grid/List */}
      {filteredJobs.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 relative z-10">
            {filteredJobs.map((item) => {
              const job = item.jobs;
              const company = job?.companies;

              return (
                <Card key={item.id} className="p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl hover:border-primary/30 transition-all duration-300 group relative overflow-hidden flex flex-col justify-between">
                  {/* Card Glow */}
                  <div className="absolute -top-16 -right-16 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none group-hover:bg-primary/20 transition-all" />

                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <Link href={`/jobs/${job?.slug}`} className="flex-1 min-w-0">
                        <h4 className="font-semibold text-lg group-hover:text-primary transition-colors truncate text-foreground">
                          {job?.title}
                        </h4>
                        <p className="text-xs text-muted-foreground truncate flex items-center gap-1.5 pt-1">
                          <span className="font-medium text-foreground/90">{company?.name}</span>
                          {company?.is_verified && (
                            <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                        </p>
                      </Link>
                      {showActions && (
                        <button
                          onClick={() => handleRemove(item.id, job?.title || '')}
                          disabled={isRemoving === item.id}
                          className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-rose-500/10 hover:border-rose-500/30 text-muted-foreground hover:text-rose-400 transition-all flex-shrink-0 backdrop-blur-md shadow-sm"
                          aria-label="Remove saved job"
                        >
                          {isRemoving === item.id ? (
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      <span className={cn('px-2.5 py-1 rounded-lg text-xs font-mono font-medium border backdrop-blur-md', getTypeBadgeStyle(job?.type))}>
                        {job?.type?.replace('-', ' ').replace(/\b\w/g, (l: any) => l.toUpperCase())}
                      </span>
                      {job?.is_remote && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Remote
                        </span>
                      )}
                      {job?.is_featured && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/20 border border-primary/40 text-primary text-xs font-semibold">
                          <Sparkles className="h-3 w-3" />
                          Featured
                        </span>
                      )}
                      {job?.is_urgent && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-400 text-xs font-semibold animate-pulse">
                          <Zap className="h-3 w-3" />
                          Urgent
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-white/10 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        {job?.is_remote ? 'Remote' : job?.location || 'N/A'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                        {formatSalary(job)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-blue-400" />
                        Saved {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5 opacity-70" />
                        {job?.views || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 opacity-70" />
                        {job?.applications_count || 0} applicants
                      </span>
                    </div>
                    <Link href={`/jobs/${job?.slug}`}>
                      <Button size="sm" variant="outline" className="gap-1.5 rounded-xl bg-white/5 border-white/10 hover:bg-primary/20 hover:border-primary/40 hover:text-primary backdrop-blur-xl transition-all">
                        View Job
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          // List View
          <div className="rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 overflow-hidden shadow-xl relative z-10">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <th className="px-5 py-4">Job Title</th>
                    <th className="px-5 py-4">Company</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Salary</th>
                    <th className="px-5 py-4">Saved On</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {filteredJobs.map((item) => {
                    const job = item.jobs;
                    const company = job?.companies;

                    return (
                      <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                        <td className="px-5 py-4 font-medium">
                          <Link href={`/jobs/${job?.slug}`} className="hover:text-primary transition-colors text-foreground">
                            {job?.title}
                          </Link>
                        </td>
                        <td className="px-5 py-4 text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <span className="text-foreground">{company?.name}</span>
                            {company?.is_verified && (
                              <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={cn('px-2.5 py-1 rounded-lg text-xs font-mono border backdrop-blur-md', getTypeBadgeStyle(job?.type))}>
                            {job?.type?.replace('-', ' ').replace(/\b\w/g, (l: any) => l.toUpperCase())}
                          </span>
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-muted-foreground">
                          {formatSalary(job)}
                        </td>
                        <td className="px-5 py-4 text-xs text-muted-foreground">
                          {new Date(item.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/jobs/${job?.slug}`}>
                              <Button size="sm" variant="ghost" className="h-8 w-8 p-0 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <button
                              onClick={() => handleRemove(item.id, job?.title || '')}
                              disabled={isRemoving === item.id}
                              className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/10 text-muted-foreground hover:text-rose-400 transition-all border border-white/10"
                            >
                              {isRemoving === item.id ? (
                                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <div className="text-center py-16 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-3 shadow-inner">
            <Search className="h-7 w-7 text-muted-foreground" />
          </div>
          <p className="text-foreground font-semibold mb-1">No matching saved jobs</p>
          <p className="text-xs text-muted-foreground mb-4">Try clearing your filters or search criteria</p>
          <Button variant="outline" size="sm" onClick={clearFilters} className="rounded-xl bg-white/5 border-white/10 hover:bg-white/10 backdrop-blur-xl">
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
};

export default SavedJobList;