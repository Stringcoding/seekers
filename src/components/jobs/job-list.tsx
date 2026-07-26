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

export interface Job {
  id: string;
  title: string;
  slug: string;
  company: string;
  companyLogo?: string;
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

/**
 * Deterministic Mock Job Generator (SSR & Hydration Safe)
 * Uses index modulo arithmetic and a fixed timestamp instead of Math.random()/Date.now()
 */
export function generateMockJobs(count = 6, isRemote = true, offset = 0): Job[] {
  const companies = ['Mercor', 'Turing', 'Scale AI', 'Outlier', 'Alignerr', 'Micro1', 'Vetto', 'Terac', 'SME Careers'];
  const titles = [
    'AI Training Specialist',
    'Data Annotation Expert',
    'Prompt Engineer',
    'Machine Learning Engineer',
    'AI Content Writer',
    'Language Model Trainer',
    'Data Labeler',
    'AI Quality Analyst',
    'NLP Specialist',
    'Software Engineer - AI',
    'Bilingual Writer',
    'Research & Evaluation Specialist',
  ];
  const locations = ['Remote', 'Remote', 'Remote', 'Remote', 'Remote', 'US', 'UK', 'Canada', 'Nigeria', 'India', 'Germany'];
  const types: Job['type'][] = ['contract', 'full-time', 'one-time-gig', 'part-time', 'freelance'];
  const categoriesList = [
    ['Writing', 'AI Training'],
    ['Languages', 'Translation'],
    ['STEM', 'AI Training'],
    ['Programming', 'Software Engineering'],
    ['Data Annotation', 'AI Training'],
    ['Prompt Engineering', 'AI Training'],
    ['Translation', 'Languages'],
    ['Linguistics', 'Languages'],
    ['Cybersecurity', 'AI Training'],
    ['Healthcare', 'AI Training'],
    ['Finance', 'AI Training'],
    ['Legal', 'AI Training'],
    ['Mathematics', 'STEM'],
    ['Physics', 'STEM'],
    ['Chemistry', 'STEM'],
  ];
  const experienceLevels: Job['experienceLevel'][] = ['entry', 'mid', 'senior', 'lead', 'director'];
  const salaryTypes: Job['salaryType'][] = ['hourly', 'yearly', 'monthly', 'per-project', 'per-task'];

  // Fixed static timestamp so SSR and client hydration produce identical dates
  const FIXED_BASE_TIMESTAMP = 1700000000000;

  return Array.from({ length: count }, (_, i) => {
    const idx = offset + i;
    const company = companies[idx % companies.length];
    const title = titles[idx % titles.length];
    const postedHours = (idx * 13 + 5) % 168; // Deterministic formula
    const postedDate = new Date(FIXED_BASE_TIMESTAMP - postedHours * 3600000);
    const location = isRemote ? 'Remote' : locations[idx % locations.length];

    return {
      id: `job-mock-${idx}`,
      title,
      slug: title.toLowerCase().replace(/\s+/g, '-'),
      company,
      location,
      salary: `$${40 + ((idx * 7) % 50)}/hr`,
      salaryMin: 40 + ((idx * 3) % 20),
      salaryMax: 70 + ((idx * 5) % 30),
      salaryCurrency: 'USD',
      salaryType: salaryTypes[idx % salaryTypes.length],
      postedAt: postedDate.toISOString(),
      postedTime: postedHours < 1 ? 'Just now' : `${postedHours}h ago`,
      type: types[idx % types.length],
      category: categoriesList[idx % categoriesList.length],
      isFeatured: idx < 2,
      isRemote: location === 'Remote' || idx % 2 === 0,
      isUrgent: idx === 0,
      experienceLevel: experienceLevels[idx % experienceLevels.length],
      description: 'Join a global team to train next-generation AI models with flexible hours.',
      views: 100 + ((idx * 91) % 800),
      applicationCount: 5 + ((idx * 9) % 40),
      saved: false,
      applied: false,
    };
  });
}

// Filter Options Constants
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
}

export const JobList = ({
  jobs: initialJobs = [],
  loading: initialLoading = false,
  viewMode: controlledViewMode,
  onViewModeChange,
  showFilters = true,
  showSort = true,
  emptyMessage = 'No jobs found matching your criteria.',
  className,
}: JobListProps) => {
  const [internalViewMode, setInternalViewMode] = useState<'grid' | 'list'>('grid');
  const viewMode = controlledViewMode ?? internalViewMode;

  const [jobs, setJobs] = useState<Job[]>(() => {
    if (initialJobs && initialJobs.length > 0) return initialJobs;
    return generateMockJobs(8, true, 0);
  });

  const [loading] = useState(initialLoading);
  const [sortBy, setSortBy] = useState('newest');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Sync external jobs if passed as prop
  useEffect(() => {
    if (initialJobs && initialJobs.length > 0) {
      setJobs(initialJobs);
    }
  }, [initialJobs]);

  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setInternalViewMode(mode);
    onViewModeChange?.(mode);
  };

  // Deterministic infinite loading
  const loadMoreJobs = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);

    await new Promise((resolve) => setTimeout(resolve, 800));

    setJobs((prev) => {
      const newJobs = generateMockJobs(4, true, prev.length);
      return [...prev, ...newJobs];
    });

    setPage((prev) => {
      const nextPage = prev + 1;
      if (nextPage >= 4) setHasMore(false);
      return nextPage;
    });

    setLoadingMore(false);
  }, [hasMore, loadingMore]);

  useEffect(() => {
    if (!loadMoreRef.current || !hasMore || loading || loadingMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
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

  const toggleSaveJob = (jobId: string) => {
    setSavedJobs((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) newSet.delete(jobId);
      else newSet.add(jobId);
      return newSet;
    });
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

    return result.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
        case 'oldest':
          return new Date(a.postedAt).getTime() - new Date(b.postedAt).getTime();
        case 'salary-high':
          return (b.salaryMax || 0) - (a.salaryMax || 0);
        case 'salary-low':
          return (a.salaryMin || 0) - (b.salaryMin || 0);
        case 'popular':
          return (b.views || 0) - (a.views || 0);
        default:
          return 0;
      }
    });
  }, [jobs, selectedTypes, selectedCategories, selectedExperience, sortBy]);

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
                  onChange={(e) => setSortBy(e.target.value)}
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
/* i want you change the mockup real-time database if is required if is not you give me use reason  .
remember we are not using supabase type we are using any.
 */