'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { JobCard } from './job-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Briefcase,
  Grid3x3,
  List,
  ChevronDown,
  Sparkles,
  Zap,
  X,
  ArrowUpDown,
  Eye,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

// ============================================
// TYPES
// ============================================

export interface Job {
  id: string;
  title: string;
  slug: string;
  company: string;
  companyLogo?: string;
  companyId?: string;
  location: string;
  salary: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  salaryType?: 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task';
  postedAt: string;
  postedTime: string;
  type: 'contract' | 'full-time' | 'one-time-gig' | 'part-time' | 'freelance';
  category: string[];
  isFeatured?: boolean;
  isRemote?: boolean;
  isUrgent?: boolean;
  experienceLevel?: 'entry' | 'mid' | 'senior' | 'lead' | 'director';
  description?: string;
  views?: number;
  applicationCount?: number;
  saved?: boolean;
  applied?: boolean;
}

interface JobListProps {
  jobs?: Job[];
  loading?: boolean;
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
  showFilters?: boolean;
  showSort?: boolean;
  emptyMessage?: string;
  className?: string;
  initialJobs?: Job[];
  limit?: number;
  featured?: boolean;
  country?: string;
  search?: string;
  employmentType?: string;
  experienceLevel?: string;
  category?: string;
}

// ============================================
// CONSTANTS
// ============================================

const JOB_TYPES = [
  { value: 'contract', label: 'Contract' },
  { value: 'full-time', label: 'Full-Time' },
  { value: 'one-time-gig', label: 'One-Time Gig' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'freelance', label: 'Freelance' },
];

const CATEGORIES = [
  'Writing', 'Languages', 'STEM', 'Programming',
  'Data Annotation', 'Prompt Engineering', 'Translation',
  'Linguistics', 'Cybersecurity', 'Healthcare', 'Finance',
  'Legal', 'Mathematics', 'Physics', 'Chemistry',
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
  { value: 'oldest', label: 'Oldest First' },
  { value: 'salary-high', label: 'Salary: High to Low' },
  { value: 'salary-low', label: 'Salary: Low to High' },
  { value: 'popular', label: 'Most Popular' },
];

// ============================================
// COMPONENT
// ============================================

export const JobList = ({
  jobs: initialJobs = [],
  loading: initialLoading = false,
  viewMode: controlledViewMode,
  onViewModeChange,
  showFilters = true,
  showSort = true,
  emptyMessage = 'No jobs found matching your criteria.',
  className,
  limit = 12,
  featured = false,
  country,
  search: searchProp,
  employmentType,
  experienceLevel: experienceLevelProp,
  category: categoryProp,
}: JobListProps) => {
  const { user } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [internalViewMode, setInternalViewMode] = useState<'grid' | 'list'>('grid');
  const viewMode = controlledViewMode ?? internalViewMode;

  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [loading, setLoading] = useState(initialLoading || !initialJobs.length);
  const [sortBy, setSortBy] = useState('newest');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [totalCount, setTotalCount] = useState(0);

  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Fetch jobs from Supabase
  const fetchJobs = async (pageNum: number, append: boolean = false) => {
    try {
      const offset = (pageNum - 1) * limit;

      let query = supabase
        .from('jobs')
        .select(`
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
          posted_at,
          employment_type,
          is_featured,
          is_remote,
          is_urgent,
          experience_level,
          companies (
            name,
            logo_url
          )
        `, { count: 'exact' })
        .eq('is_active', true);

      // Apply filters
      if (featured) {
        query = query.eq('is_featured', true);
      }

      if (country) {
        query = query.contains('countries', [country]);
      }

      if (searchProp) {
        query = query.or(`title.ilike.%${searchProp}%,description.ilike.%${searchProp}%`);
      }

      if (employmentType) {
        query = query.eq('employment_type', employmentType);
      }

      if (experienceLevelProp) {
        query = query.eq('experience_level', experienceLevelProp);
      }

      // Apply sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('posted_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('posted_at', { ascending: true });
          break;
        case 'salary-high':
          query = query.order('salary_max', { ascending: false });
          break;
        case 'salary-low':
          query = query.order('salary_min', { ascending: true });
          break;
        default:
          query = query.order('posted_at', { ascending: false });
      }

      // Pagination
      query = query.range(offset, offset + limit - 1);

      const { data, error, count } = await query;

      if (error) throw error;

      // Transform data to Job interface
      const transformedJobs: Job[] = (data || []).map((job: any) => {
        const salaryTypeMap: Record<string, 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task'> = {
          'hourly': 'hourly',
          'yearly': 'yearly',
          'monthly': 'monthly',
          'per-project': 'per-project',
          'per-task': 'per-task',
        };

        const typeMap: Record<string, 'contract' | 'full-time' | 'one-time-gig' | 'part-time' | 'freelance'> = {
          'contract': 'contract',
          'full-time': 'full-time',
          'one-time-gig': 'one-time-gig',
          'part-time': 'part-time',
          'freelance': 'freelance',
        };

        const expMap: Record<string, 'entry' | 'mid' | 'senior' | 'lead' | 'director'> = {
          'entry': 'entry',
          'mid': 'mid',
          'senior': 'senior',
          'lead': 'lead',
          'director': 'director',
        };

        // Calculate posted time
        const postedDate = new Date(job.posted_at);
        const now = new Date();
        const diffMs = now.getTime() - postedDate.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        let postedTime = 'Just now';
        if (diffMins >= 60) {
          const hours = Math.floor(diffMins / 60);
          postedTime = `${hours}h ago`;
          if (hours >= 24) {
            const days = Math.floor(hours / 24);
            postedTime = `${days}d ago`;
          }
        } else if (diffMins > 0) {
          postedTime = `${diffMins}m ago`;
        }

        // Format salary display
        let salaryDisplay = 'Competitive';
        if (job.salary) {
          salaryDisplay = job.salary;
        } else if (job.salary_min && job.salary_max) {
          const currency = job.salary_currency || '$';
          salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
        }

        const jobData: Job = {
          id: job.id,
          title: job.title,
          slug: job.slug,
          company: job.companies?.name || 'Unknown Company',
          companyLogo: job.companies?.logo_url || undefined,
          companyId: job.company_id,
          location: job.location || 'Remote',
          salary: salaryDisplay,
          salaryMin: job.salary_min,
          salaryMax: job.salary_max,
          salaryCurrency: job.salary_currency || 'USD',
          salaryType: salaryTypeMap[job.salary_type || ''] || 'hourly',
          postedAt: job.posted_at,
          postedTime: postedTime,
          type: typeMap[job.employment_type || 'contract'] || 'contract',
          category: [], // Will be fetched separately
          isFeatured: job.is_featured || false,
          isRemote: job.is_remote || false,
          isUrgent: job.is_urgent || false,
          experienceLevel: expMap[job.experience_level || ''] || undefined,
          saved: false,
          applied: false,
        };

        return jobData;
      });

      // Fetch categories for each job
      for (let i = 0; i < transformedJobs.length; i++) {
        const job = transformedJobs[i];
        const { data: categoryData } = await supabase
          .from('job_categories')
          .select(`
            categories (
              name
            )
          `)
          .eq('job_id', job.id);

        // ✅ FIXED: Safely extract category names handling array or object inference
        const categoryNames: string[] = [];
        if (categoryData) {
          for (const item of categoryData) {
            const rawCategories = item.categories as unknown as { name?: string } | { name?: string }[];
            const cats = Array.isArray(rawCategories) ? rawCategories : [rawCategories];
            for (const cat of cats) {
              if (cat?.name && typeof cat.name === 'string') {
                categoryNames.push(cat.name);
              }
            }
          }
        }

        // ✅ Assign the categories directly
        job.category = categoryNames.length > 0 ? categoryNames : ['General'];
      }

      // Fetch saved status
      if (user) {
        const jobIds = transformedJobs.map(j => j.id);
        if (jobIds.length > 0) {
          const { data: savedData } = await supabase
            .from('saved_jobs')
            .select('job_id')
            .eq('user_id', user.id)
            .in('job_id', jobIds);

          const savedSet = new Set(savedData?.map(s => s.job_id) || []);
          transformedJobs.forEach(job => {
            job.saved = savedSet.has(job.id);
          });
          setSavedJobs(savedSet);
        }
      }

      setTotalCount(count || 0);

      if (append) {
        setJobs(prev => [...prev, ...transformedJobs]);
      } else {
        setJobs(transformedJobs);
      }

      setHasMore((count || 0) > offset + limit);

    } catch (error: any) {
      console.error('Error fetching jobs:', error);
      addError('Failed to load jobs');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Initial load
  useEffect(() => {
    if (initialJobs.length > 0) {
      setJobs(initialJobs);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchJobs(1, false);
  }, [searchProp, country, employmentType, experienceLevelProp, categoryProp, featured]);

  // Re-fetch when sort changes
  useEffect(() => {
    if (initialJobs.length > 0) return;
    setPage(1);
    fetchJobs(1, false);
  }, [sortBy]);

  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setInternalViewMode(mode);
    onViewModeChange?.(mode);
  };

  const loadMoreJobs = useCallback(async () => {
    if (loadingMore || !hasMore || loading) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    await fetchJobs(nextPage, true);
    setPage(nextPage);
  }, [loadingMore, hasMore, loading, page]);

  useEffect(() => {
    if (!loadMoreRef.current || !hasMore || loading || loadingMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          loadMoreJobs();
        }
      },
      { threshold: 0.1 }
    );

    observerRef.current.observe(loadMoreRef.current);

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [hasMore, loading, loadingMore, loadMoreJobs]);

  const toggleSaveJob = async (jobId: string) => {
    if (!user) {
      addError('Please sign in to save jobs');
      return;
    }

    const isSaved = savedJobs.has(jobId);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_jobs')
          .delete()
          .eq('user_id', user.id)
          .eq('job_id', jobId);

        if (error) throw error;

        setSavedJobs(prev => {
          const newSet = new Set(prev);
          newSet.delete(jobId);
          return newSet;
        });

        setJobs(prev => prev.map(j =>
          j.id === jobId ? { ...j, saved: false } : j
        ));

        addSuccess('Job removed from saved list');
      } else {
        const { error } = await supabase
          .from('saved_jobs')
          .insert({
            user_id: user.id,
            job_id: jobId,
          });

        if (error) throw error;

        setSavedJobs(prev => {
          const newSet = new Set(prev);
          newSet.add(jobId);
          return newSet;
        });

        setJobs(prev => prev.map(j =>
          j.id === jobId ? { ...j, saved: true } : j
        ));

        addSuccess('Job saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved job:', error);
      addError('Failed to update saved status');
    }
  };

  const toggleFilter = (type: 'types' | 'categories' | 'experience', value: string) => {
    const map = {
      types: [selectedTypes, setSelectedTypes] as const,
      categories: [selectedCategories, setSelectedCategories] as const,
      experience: [selectedExperience, setSelectedExperience] as const,
    };

    const [state, setState] = map[type];
    if (state.includes(value)) {
      setState(state.filter((v) => v !== value));
    } else {
      setState([...state, value]);
    }
  };

  const clearFilters = () => {
    setSelectedTypes([]);
    setSelectedCategories([]);
    setSelectedExperience([]);
  };

  // Apply local filters after Supabase filtering
  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    if (selectedTypes.length > 0) {
      result = result.filter((job) => selectedTypes.includes(job.type));
    }

    if (selectedCategories.length > 0) {
      result = result.filter((job) =>
        job.category?.some((cat) => selectedCategories.includes(cat))
      );
    }

    if (selectedExperience.length > 0) {
      result = result.filter(
        (job) => job.experienceLevel && selectedExperience.includes(job.experienceLevel)
      );
    }

    return result;
  }, [jobs, selectedTypes, selectedCategories, selectedExperience]);

  const activeFiltersCount =
    selectedTypes.length + selectedCategories.length + selectedExperience.length;

  if (loading) {
    return (
      <div className={cn('space-y-4', className)}>
        <div className="flex justify-between items-center p-3 bg-muted/30 rounded-2xl border border-border/50">
          <Skeleton className="h-8 w-24 rounded-xl" />
          <Skeleton className="h-8 w-32 rounded-xl" />
        </div>

        <div
          className={cn(
            'grid gap-4',
            viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
          )}
        >
          {[...Array(6)].map((_, i) => (
            <div key={i} className="border border-border/60 rounded-2xl p-5 space-y-4 bg-card/60 shadow-xs">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-5 w-2/3 rounded-md" />
                  <Skeleton className="h-4 w-1/3 rounded-md" />
                </div>
                <Skeleton className="h-8 w-8 rounded-full" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Controls Toolbar */}
      {(showFilters || showSort) && (
        <div className="p-2.5 bg-card/70 backdrop-blur-md rounded-2xl border border-border/60 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-0.5 p-1 bg-muted/60 rounded-xl border border-border/40">
              <button
                onClick={() => handleViewModeChange('grid')}
                className={cn(
                  'p-1.5 rounded-lg transition-all duration-150',
                  viewMode === 'grid'
                    ? 'bg-background text-foreground shadow-xs font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="Grid view"
                title="Grid view"
              >
                <Grid3x3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleViewModeChange('list')}
                className={cn(
                  'p-1.5 rounded-lg transition-all duration-150',
                  viewMode === 'list'
                    ? 'bg-background text-foreground shadow-xs font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="List view"
                title="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            {showFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilterOpen(!filterOpen)}
                className={cn(
                  'gap-1.5 h-9 rounded-xl border-border/60 text-xs font-medium transition-all',
                  filterOpen && 'bg-muted border-primary/30'
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <Badge className="bg-primary text-primary-foreground h-4 w-4 p-0 flex items-center justify-center text-[10px] rounded-full ml-0.5">
                    {activeFiltersCount}
                  </Badge>
                )}
                <ChevronDown
                  className={cn('h-3.5 w-3.5 transition-transform duration-200 text-muted-foreground', filterOpen && 'rotate-180')}
                />
              </Button>
            )}
          </div>

          {showSort && (
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <div className="relative inline-flex items-center text-xs">
                <ArrowUpDown className="absolute left-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
                  className="pl-8 pr-7 py-1.5 h-9 bg-background border border-border/60 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 h-3 w-3 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter Panel */}
      {filterOpen && showFilters && (
        <div className="p-5 bg-card/80 border border-border/60 rounded-2xl space-y-5 shadow-xs backdrop-blur-md animate-in fade-in-50 slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
                Job Type
              </span>
              <div className="flex flex-wrap gap-1.5">
                {JOB_TYPES.map((type) => {
                  const isSelected = selectedTypes.includes(type.value);
                  return (
                    <button
                      key={type.value}
                      onClick={() => toggleFilter('types', type.value)}
                      className={cn(
                        'px-3 py-1 rounded-lg text-xs font-medium transition-all border',
                        isSelected
                          ? 'bg-primary text-primary-foreground border-primary shadow-2xs'
                          : 'bg-background hover:bg-muted border-border/60 text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {type.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
                Categories
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      onClick={() => toggleFilter('categories', cat)}
                      className={cn(
                        'px-3 py-1 rounded-lg text-xs font-medium transition-all border',
                        isSelected
                          ? 'bg-primary text-primary-foreground border-primary shadow-2xs'
                          : 'bg-background hover:bg-muted border-border/60 text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
                Experience Level
              </span>
              <div className="flex flex-wrap gap-1.5">
                {EXPERIENCE_LEVELS.map((level) => {
                  const isSelected = selectedExperience.includes(level.value);
                  return (
                    <button
                      key={level.value}
                      onClick={() => toggleFilter('experience', level.value)}
                      className={cn(
                        'px-3 py-1 rounded-lg text-xs font-medium transition-all border',
                        isSelected
                          ? 'bg-primary text-primary-foreground border-primary shadow-2xs'
                          : 'bg-background hover:bg-muted border-border/60 text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {level.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {activeFiltersCount > 0 && (
            <div className="flex items-center justify-between pt-3 border-t border-border/40">
              <span className="text-xs text-muted-foreground">{activeFiltersCount} filters active</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-muted-foreground hover:text-foreground text-xs h-7 px-2 gap-1 rounded-md"
              >
                <RotateCcw className="h-3 w-3" />
                Reset filters
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Active Filter Tags */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 px-1 py-1">
          <span className="text-xs text-muted-foreground font-medium mr-1">Active:</span>
          {selectedTypes.map((t) => (
            <Badge key={t} variant="secondary" className="gap-1 text-xs py-0.5 rounded-md border border-border/50">
              {JOB_TYPES.find((i) => i.value === t)?.label || t}
              <X className="h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground" onClick={() => toggleFilter('types', t)} />
            </Badge>
          ))}
          {selectedCategories.map((c) => (
            <Badge key={c} variant="secondary" className="gap-1 text-xs py-0.5 rounded-md border border-border/50">
              {c}
              <X className="h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground" onClick={() => toggleFilter('categories', c)} />
            </Badge>
          ))}
          {selectedExperience.map((e) => (
            <Badge key={e} variant="secondary" className="gap-1 text-xs py-0.5 rounded-md border border-border/50">
              {EXPERIENCE_LEVELS.find((i) => i.value === e)?.label || e}
              <X className="h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground" onClick={() => toggleFilter('experience', e)} />
            </Badge>
          ))}
          <button onClick={clearFilters} className="text-xs text-primary hover:underline font-medium ml-1">
            Clear all
          </button>
        </div>
      )}

      {/* Summary Metrics */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-1 pt-1">
        <div className="flex items-center gap-2">
          <span>
            Showing <strong className="font-semibold text-foreground">{filteredJobs.length}</strong> {filteredJobs.length === 1 ? 'position' : 'positions'}
          </span>
          {totalCount > 0 && (
            <span className="text-muted-foreground">of {totalCount}</span>
          )}
          <Badge variant="outline" className="gap-1.5 rounded-full text-[11px] font-normal py-0 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Remote Roles
          </Badge>
        </div>

        {filteredJobs.length > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>{filteredJobs.filter((j) => j.isFeatured).length} featured</span>
          </div>
        )}
      </div>

      {/* Main Job Listing */}
      {filteredJobs.length > 0 ? (
        <div
          className={cn(
            'grid gap-4 transition-all duration-200',
            viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2' : 'grid-cols-1'
          )}
        >
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={{
                ...job,
                saved: savedJobs.has(job.id),
              }}
              viewMode={viewMode}
              onSave={() => toggleSaveJob(job.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-card/40 border border-dashed border-border/80 rounded-2xl my-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-muted/80 flex items-center justify-center mb-3">
            <Briefcase className="h-7 w-7 text-muted-foreground/60" />
          </div>
          <h3 className="text-base font-bold text-foreground mb-1">No roles matched your search</h3>
          <p className="text-xs text-muted-foreground max-w-xs mx-auto mb-5 leading-relaxed">{emptyMessage}</p>
          {activeFiltersCount > 0 && (
            <Button variant="outline" size="sm" onClick={clearFilters} className="rounded-xl text-xs gap-1.5">
              <X className="h-3.5 w-3.5" /> Reset active filters
            </Button>
          )}
        </div>
      )}

      {/* Infinite Scroll Trigger */}
      {hasMore && filteredJobs.length > 0 && (
        <div ref={loadMoreRef} className="py-8 text-center flex justify-center items-center">
          {loadingMore ? (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border/50 text-xs text-muted-foreground">
              <div className="w-3.5 h-3.5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <span>Fetching additional opportunities...</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground/80 hover:text-foreground transition-colors cursor-pointer" onClick={loadMoreJobs}>
              <Zap className="h-3.5 w-3.5 text-primary" />
              Scroll to load more roles
            </div>
          )}
        </div>
      )}

      {/* End of Results */}
      {!hasMore && filteredJobs.length > 0 && (
        <div className="text-center py-6 border-t border-border/40 mt-6">
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Eye className="h-3.5 w-3.5 text-muted-foreground/70" />
            You've viewed all {filteredJobs.length} available opportunities
          </p>
        </div>
      )}
    </div>
  );
};

export default JobList;