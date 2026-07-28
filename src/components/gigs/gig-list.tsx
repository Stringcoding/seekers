'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Clock,
  Search,
  Filter,
  Grid3x3,
  List,
  ChevronDown,
  Sparkles,
  TrendingUp,
  Zap,
  X,
  Rocket,
  Loader2,
  LayoutGrid,
  List as ListIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { GigCard } from './gig-card';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/providers/auth-provider';

// Types
export interface Gig {
  id: string;
  title: string;
  slug: string;
  company: string;
  companySlug: string;
  companyLogo?: string;
  description: string;
  location: string;
  isRemote: boolean;
  payment: string;
  paymentMin?: number;
  paymentMax?: number;
  paymentCurrency?: string;
  paymentType?: 'hourly' | 'fixed' | 'per-project' | 'per-task';
  duration?: string;
  category: string[];
  postedTime: string;
  postedAt: string;
  views: number;
  applications: number;
  isFeatured: boolean;
  isUrgent: boolean;
  isNew: boolean;
  experienceLevel?: 'entry' | 'mid' | 'senior' | 'lead' | 'director';
  projectType?: string;
  requirements?: string[];
  expiresAt?: string;
  companyVerified?: boolean;
  [key: string]: any;
}

export interface GigListProps {
  gigs?: Gig[];
  loading?: boolean;
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
  showFilters?: boolean;
  showSort?: boolean;
  emptyMessage?: string;
  className?: string;
  limit?: number;
  onSave?: (gigId: string) => void;
  onShare?: (gigId: string) => void;
  savedGigs?: Set<string>;
  search?: string;
  employmentType?: string;
  category?: string;
}

// Filter options
const CATEGORIES = [
  'Legal',
  'STEM',
  'Engineering',
  'Finance',
  'Insurance',
  'Healthcare',
  'Medical',
  'Marketing',
  'Business',
  'Technology',
  'Investment',
  'AI Training',
];

const PROJECT_TYPES = [
  { value: 'Interview', label: 'Interviews' },
  { value: 'Survey', label: 'Surveys' },
  { value: 'Modeling', label: 'Modeling' },
  { value: 'Walkthrough', label: 'Walkthroughs' },
  { value: 'Diary Study', label: 'Diary Studies' },
  { value: 'Feedback', label: 'Feedback' },
  { value: 'Project', label: 'Projects' },
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead' },
  { value: 'director', label: 'Director' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'payment-high', label: 'Payment: High to Low' },
  { value: 'payment-low', label: 'Payment: Low to High' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'duration-short', label: 'Shortest Duration' },
];

export const GigList = ({
  gigs: initialGigs,
  loading: initialLoading = false,
  viewMode: initialViewMode = 'grid',
  onViewModeChange,
  showFilters = true,
  showSort = true,
  emptyMessage = 'No gigs found matching your criteria',
  className,
  limit,
  onSave,
  onShare,
  savedGigs = new Set(),
  search: propSearch,
  employmentType,
  category,
}: GigListProps) => {
  const { user } = useAuth();
  const { addSuccess, addError } = useToast();
  const supabase = createClient();

  const [gigs, setGigs] = useState<Gig[]>(initialGigs || []);
  const [loading, setLoading] = useState<boolean>(initialLoading || true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(initialViewMode);
  const [sortBy, setSortBy] = useState<string>('newest');
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(category ? [category] : []);
  const [selectedProjectTypes, setSelectedProjectTypes] = useState<string[]>(employmentType ? [employmentType] : []);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>(propSearch || '');
  const [savedState, setSavedState] = useState<Set<string>>(savedGigs);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [totalCount, setTotalCount] = useState<number>(0);

  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Update search when prop changes
  useEffect(() => {
    if (propSearch !== undefined) {
      setSearchQuery(propSearch);
    }
  }, [propSearch]);

  // Update category when prop changes
  useEffect(() => {
    if (category) {
      setSelectedCategories([category]);
    }
  }, [category]);

  // Update employment type when prop changes
  useEffect(() => {
    if (employmentType) {
      setSelectedProjectTypes([employmentType]);
    }
  }, [employmentType]);

  // Fetch gigs from Supabase
  const fetchGigs = useCallback(async (loadMore: boolean = false) => {
    if (loadingMore) return;

    if (loadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const currentPage = loadMore ? page : 1;
      const limitPerPage = 12;
      const start = (currentPage - 1) * limitPerPage;
      const end = start + limitPerPage - 1;

      // Build the query
      let query = supabase
        .from('jobs')
        .select(`
          *,
          companies!inner (
            name,
            slug,
            logo_url,
            is_verified
          ),
          job_categories!left (
            categories!left (
              name,
              slug
            )
          )
        `, { count: 'exact' })
        .eq('is_active', true)
        .or('expires_at.is.null,expires_at.gt.now()');

      // Apply search filter
      if (searchQuery) {
        query = query.or(
          `title.ilike.%${searchQuery}%,` +
          `description.ilike.%${searchQuery}%,` +
          `requirements.ilike.%${searchQuery}%,` +
          `companies.name.ilike.%${searchQuery}%`
        );
      }

      // Apply category filter
      if (selectedCategories.length > 0) {
        // This is a more complex filter - we'll handle it in memory after fetch
      }

      // Apply employment type filter
      if (selectedProjectTypes.length > 0) {
        query = query.in('employment_type', selectedProjectTypes);
      }

      // Apply experience level filter
      if (selectedExperience.length > 0) {
        query = query.in('experience_level', selectedExperience);
      }

      // Apply sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('posted_at', { ascending: false });
          break;
        case 'payment-high':
          query = query.order('salary_max', { ascending: false });
          break;
        case 'payment-low':
          query = query.order('salary_min', { ascending: true });
          break;
        case 'popular':
          query = query.order('views', { ascending: false });
          break;
        default:
          query = query.order('posted_at', { ascending: false });
      }

      // Apply pagination
      query = query.range(start, end);

      const { data, error, count } = await query;

      if (error) throw error;

      // Transform the data to match Gig interface
      const transformedGigs: Gig[] = data?.map((job: any) => {
        const postedAt = new Date(job.posted_at);
        const now = new Date();
        const diffMs = now.getTime() - postedAt.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        let postedTime = '';
        if (diffMins < 1) postedTime = 'Just now';
        else if (diffMins < 60) postedTime = `${diffMins}m ago`;
        else if (diffHours < 24) postedTime = `${diffHours}h ago`;
        else if (diffDays < 7) postedTime = `${diffDays}d ago`;
        else postedTime = postedAt.toLocaleDateString();

        const isNew = diffDays <= 7;

        // Get categories
        const categories = job.job_categories
          ?.map((jc: any) => jc.categories?.name)
          .filter(Boolean) || [];

        // Format payment
        let payment = '';
        if (job.salary_min && job.salary_max) {
          payment = `${job.salary_currency || '$'}${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}`;
        } else if (job.salary_min) {
          payment = `${job.salary_currency || '$'}${job.salary_min.toLocaleString()}+`;
        } else {
          payment = 'Competitive';
        }

        // Map payment type
        let paymentType: 'hourly' | 'fixed' | 'per-project' | 'per-task' | undefined;
        switch (job.salary_type) {
          case 'hourly':
            paymentType = 'hourly';
            break;
          case 'fixed':
            paymentType = 'fixed';
            break;
          case 'per_project':
            paymentType = 'per-project';
            break;
          case 'per_task':
            paymentType = 'per-task';
            break;
          default:
            paymentType = undefined;
        }

        // Map experience level
        let experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined;
        switch (job.experience_level) {
          case 'entry':
          case 'mid':
          case 'senior':
          case 'lead':
          case 'director':
            experienceLevel = job.experience_level;
            break;
          default:
            experienceLevel = undefined;
        }

        return {
          id: job.id,
          title: job.title,
          slug: job.slug,
          company: job.companies?.name || '',
          companySlug: job.companies?.slug || '',
          companyLogo: job.companies?.logo_url || undefined,
          companyVerified: job.companies?.is_verified || false,
          description: job.description || '',
          location: job.location || 'Remote',
          isRemote: job.is_remote || false,
          payment,
          paymentMin: job.salary_min || undefined,
          paymentMax: job.salary_max || undefined,
          paymentCurrency: job.salary_currency || undefined,
          paymentType,
          duration: job.duration || undefined,
          category: categories,
          postedTime,
          postedAt: job.posted_at,
          views: job.views_count || 0,
          applications: job.applications_count || 0,
          isFeatured: job.is_featured || false,
          isUrgent: job.is_urgent || false,
          isNew,
          experienceLevel,
          projectType: job.project_type || undefined,
          requirements: job.required_skills || [],
          expiresAt: job.expires_at || undefined,
        };
      }) || [];

      // Apply category filter in memory (since Supabase array filtering is complex)
      let filteredGigs = transformedGigs;
      if (selectedCategories.length > 0) {
        filteredGigs = transformedGigs.filter(gig =>
          gig.category.some((cat: string) => selectedCategories.includes(cat))
        );
      }

      if (loadMore) {
        setGigs(prev => [...prev, ...filteredGigs]);
      } else {
        setGigs(filteredGigs);
      }

      setTotalCount(count || 0);

      // Check if there are more items to load
      const totalItems = count || 0;
      const loadedItems = loadMore ? (page - 1) * limitPerPage + filteredGigs.length : filteredGigs.length;
      setHasMore(loadedItems < totalItems);

    } catch (error: any) {
      console.error('Error fetching gigs:', error);
      addError('Failed to load gigs');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [supabase, searchQuery, selectedCategories, selectedProjectTypes, selectedExperience, sortBy, page, loadingMore, addError]);

  // Initial fetch
  useEffect(() => {
    fetchGigs(false);
  }, [fetchGigs]);

  // Reset and refetch when filters change
  useEffect(() => {
    setPage(1);
    setGigs([]);
    fetchGigs(false);
  }, [searchQuery, selectedCategories, selectedProjectTypes, selectedExperience, sortBy]);

  // Load more when page changes
  useEffect(() => {
    if (page > 1) {
      fetchGigs(true);
    }
  }, [page]);

  // Infinite scroll observer
  useEffect(() => {
    if (!loadMoreRef.current || !hasMore || loading || loadingMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          setPage(prev => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    observerRef.current.observe(loadMoreRef.current);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, loading, loadingMore]);

  const toggleFilter = (type: 'categories' | 'projectTypes' | 'experience', value: string) => {
    const setState = {
      categories: setSelectedCategories,
      projectTypes: setSelectedProjectTypes,
      experience: setSelectedExperience,
    }[type];

    const currentState = {
      categories: selectedCategories,
      projectTypes: selectedProjectTypes,
      experience: selectedExperience,
    }[type];

    if (currentState.includes(value)) {
      setState(currentState.filter((v: string) => v !== value));
    } else {
      setState([...currentState, value]);
    }
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedProjectTypes([]);
    setSelectedExperience([]);
    setSearchQuery('');
  };

  const handleSave = (gigId: string) => {
    setSavedState(prev => {
      const newSet = new Set(prev);
      if (newSet.has(gigId)) {
        newSet.delete(gigId);
        addSuccess('Gig removed from saved');
      } else {
        newSet.add(gigId);
        addSuccess('Gig saved successfully');
      }
      return newSet;
    });
    onSave?.(gigId);
  };

  const totalFilters = selectedCategories.length + selectedProjectTypes.length + selectedExperience.length;

  // Loading state
  if (loading) {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-40 bg-white/10 rounded-xl" />
          <Skeleton className="h-10 w-32 bg-white/10 rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-3xl bg-white/10" />
          ))}
        </div>
      </div>
    );
  }

  const displayGigs = limit ? gigs.slice(0, limit) : gigs;

  return (
    <div className={cn('space-y-6', className)}>
      {/* Controls Bar */}
      <div className="p-4 md:p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">
            Showing <span className="font-bold text-foreground">{displayGigs.length}</span> of {totalCount} gigs
          </span>
          {totalFilters > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-primary/20 text-primary font-mono text-xs font-bold border border-primary/30 flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              {totalFilters} filters applied
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search gigs..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className="pl-10 w-full sm:w-64 h-11 rounded-2xl bg-white/5 border-white/10 focus:border-primary/50 text-foreground placeholder:text-muted-foreground/60 backdrop-blur-xl"
            />
          </div>

          {/* Filter Toggle Button */}
          {showFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFilterOpen(!filterOpen)}
              className={cn(
                'rounded-2xl gap-2 h-11 px-4 bg-white/5 border-white/10 hover:bg-white/15 backdrop-blur-xl transition-all',
                filterOpen && 'border-primary/50 bg-primary/10 text-primary'
              )}
            >
              <Filter className="h-4 w-4" />
              Filters
              {totalFilters > 0 && (
                <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                  {totalFilters}
                </span>
              )}
              <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', filterOpen && 'rotate-180')} />
            </Button>
          )}

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
            <button
              onClick={() => {
                setViewMode('grid');
                onViewModeChange?.('grid');
              }}
              className={cn(
                'p-2 rounded-xl transition-all',
                viewMode === 'grid'
                  ? 'bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/25'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/10'
              )}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setViewMode('list');
                onViewModeChange?.('list');
              }}
              className={cn(
                'p-2 rounded-xl transition-all',
                viewMode === 'list'
                  ? 'bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/25'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/10'
              )}
              aria-label="List view"
            >
              <ListIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Sort Dropdown */}
          {showSort && (
            <select
              value={sortBy}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/50 backdrop-blur-xl cursor-pointer h-11 shadow-sm"
            >
              {SORT_OPTIONS.map(option => (
                <option key={option.value} value={option.value} className="bg-background text-foreground">
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {filterOpen && showFilters && (
        <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-6 animate-in fade-in-50 slide-in-from-top-2 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Categories */}
            <div className="space-y-3">
              <span className="text-xs font-bold font-mono tracking-wider text-muted-foreground uppercase">Categories</span>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    onClick={() => toggleFilter('categories', category)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-all border backdrop-blur-xl',
                      selectedCategories.includes(category)
                        ? 'bg-gradient-to-r from-primary to-purple-600 text-white border-primary shadow-lg shadow-primary/20 scale-105'
                        : 'bg-white/5 hover:bg-white/15 border-white/10 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Project Types */}
            <div className="space-y-3">
              <span className="text-xs font-bold font-mono tracking-wider text-muted-foreground uppercase">Project Type</span>
              <div className="flex flex-wrap gap-2">
                {PROJECT_TYPES.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => toggleFilter('projectTypes', type.value)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-all border backdrop-blur-xl',
                      selectedProjectTypes.includes(type.value)
                        ? 'bg-gradient-to-r from-primary to-purple-600 text-white border-primary shadow-lg shadow-primary/20 scale-105'
                        : 'bg-white/5 hover:bg-white/15 border-white/10 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Experience Levels */}
            <div className="space-y-3">
              <span className="text-xs font-bold font-mono tracking-wider text-muted-foreground uppercase">Experience Level</span>
              <div className="flex flex-wrap gap-2">
                {EXPERIENCE_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    onClick={() => toggleFilter('experience', level.value)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-all border backdrop-blur-xl',
                      selectedExperience.includes(level.value)
                        ? 'bg-gradient-to-r from-primary to-purple-600 text-white border-primary shadow-lg shadow-primary/20 scale-105'
                        : 'bg-white/5 hover:bg-white/15 border-white/10 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {totalFilters > 0 && (
            <div className="flex justify-end pt-4 border-t border-white/10">
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-primary hover:text-primary/80 font-semibold text-xs gap-1.5 h-9 px-4 rounded-xl hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters ({totalFilters})
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Gigs Grid/List */}
      {displayGigs.length > 0 ? (
        <div className={cn(
          'grid gap-6',
          viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
        )}>
          {displayGigs.map((gig: Gig, index: number) => (
            <GigCard
              key={gig.id}
              gig={gig}
              viewMode={viewMode}
              variant={viewMode === 'grid' ? 'default' : 'compact'}
              index={index}
              onSave={() => handleSave(gig.id)}
              onShare={() => onShare?.(gig.id)}
              isSaved={savedState.has(gig.id)}
              showActions={true}
              showStats={viewMode === 'grid'}
              showDescription={viewMode === 'grid'}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="p-16 text-center rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 text-primary shadow-xl">
            <Clock className="h-10 w-10" />
          </div>
          <h3 className="text-xl font-bold font-heading text-foreground mb-2">No gigs found</h3>
          <p className="text-muted-foreground max-w-md mx-auto text-sm leading-relaxed mb-6">
            {emptyMessage}
          </p>
          {(searchQuery || totalFilters > 0) && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="rounded-2xl gap-2 bg-white/5 border-white/10 hover:bg-white/15 backdrop-blur-xl h-11 px-6 font-semibold"
            >
              <X className="h-4 w-4" />
              Clear search & filters
            </Button>
          )}
        </div>
      )}

      {/* Load More Button */}
      {limit && displayGigs.length === limit && gigs.length > limit && (
        <div className="text-center pt-4">
          <Button variant="outline" className="rounded-2xl gap-2 bg-white/5 border-white/10 hover:bg-white/15 backdrop-blur-xl h-12 px-8 font-semibold shadow-lg">
            <Rocket className="h-4 w-4 text-primary" />
            Load More Gigs
          </Button>
        </div>
      )}

      {/* Infinite Scroll Trigger */}
      {!limit && hasMore && displayGigs.length > 0 && (
        <div ref={loadMoreRef} className="py-6 text-center">
          {loadingMore ? (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="text-sm font-medium">Loading more gigs...</span>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground flex items-center justify-center gap-1.5">
              <Zap className="h-4 w-4 text-primary animate-pulse" />
              <span>Scroll to load more</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GigList;