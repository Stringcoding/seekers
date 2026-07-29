'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Briefcase,
  Search,
  Grid3x3,
  List,
  ChevronDown,
  Clock,
  X,
  SlidersHorizontal,
  DollarSign,
  Users,
  Building2,
  Award,
  Sparkles,
  RotateCcw,
  Check,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { JobCard } from '@/components/jobs/job-card';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

export interface Job {
  id: string;
  title: string;
  slug: string;
  company: string;
  companyLogo: string;
  companyId?: string;
  location: string;
  salary: string;
  salaryMin: number;
  salaryMax: number;
  salaryCurrency: string;
  salaryType: 'yearly' | 'hourly' | 'monthly' | 'per-project' | 'per-task';
  postedAt: string;
  postedTime: string;
  type: 'full-time' | 'contract' | 'part-time' | 'freelance' | 'one-time-gig';
  category: string[];
  isFeatured: boolean;
  isRemote: boolean;
  isUrgent: boolean;
  // ✅ FIX: Change from null to undefined to match JobCard expected type
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined;
  views: number;
  applicationCount: number;
  description: string;
  requirements?: string[];
  saved?: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const JOB_TYPES = [
  { value: 'full-time', label: 'Full-Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'one-time-gig', label: 'One-Time Gig' },
];

const CATEGORIES = [
  'AI Training',
  'Machine Learning',
  'Data Annotation',
  'Prompt Engineering',
  'Languages',
  'Writing',
  'STEM',
  'Business',
  'AI Safety',
  'Software Engineering',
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
  { value: 'salary-high', label: 'Salary: High to Low' },
  { value: 'salary-low', label: 'Salary: Low to High' },
  { value: 'popular', label: 'Most Popular' },
];

// =============================================
// COMPONENT
// =============================================

export default function FullTimeRolesPage() {
  const { user } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['full-time']);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

  // Fetch jobs from Supabase
  useEffect(() => {
    const fetchJobs = async () => {
      setIsLoading(true);

      try {
        // Fetch full-time jobs with company details
        const { data, error } = await supabase
          .from('jobs')
          .select(`
            id,
            title,
            slug,
            company_id,
            location,
            description,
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
            views,
            applications_count,
            companies (
              id,
              name,
              slug,
              logo_url
            )
          `)
          .eq('is_active', true)
          .eq('employment_type', 'full-time')
          .order('posted_at', { ascending: false });

        if (error) throw error;

        // Get categories and application counts for each job
        const jobsWithDetails = await Promise.all(
          (data || []).map(async (job: any) => {
            // Get categories
            const { data: catData } = await supabase
              .from('job_categories')
              .select(`
                categories (
                  name
                )
              `)
              .eq('job_id', job.id);

            const categories = catData?.map((item: any) => item.categories?.name).filter(Boolean) || ['General'];

            // Get application count if not provided
            let appCount = job.applications_count || 0;
            if (!job.applications_count) {
              const { count } = await supabase
                .from('applications')
                .select('*', { count: 'exact', head: true })
                .eq('job_id', job.id);
              appCount = count || 0;
            }

            // Format salary
            let salaryDisplay = 'Competitive';
            if (job.salary) {
              salaryDisplay = job.salary;
            } else if (job.salary_min && job.salary_max) {
              const currency = job.salary_currency || '$';
              salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
            }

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

            const salaryTypeMap: Record<string, 'yearly' | 'hourly' | 'monthly' | 'per-project' | 'per-task'> = {
              'yearly': 'yearly',
              'hourly': 'hourly',
              'monthly': 'monthly',
              'per-project': 'per-project',
              'per-task': 'per-task',
            };

            const expMap: Record<string, 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined> = {
              'entry': 'entry',
              'mid': 'mid',
              'senior': 'senior',
              'lead': 'lead',
              'director': 'director',
            };

            // ✅ FIX: Convert null to undefined for experienceLevel
            const experienceLevel = job.experience_level ? expMap[job.experience_level] : undefined;

            // ✅ FIX: Explicitly type the job object with 'as const' for the type property
            const jobData: Job = {
              id: job.id,
              title: job.title,
              slug: job.slug,
              company: job.companies?.name || 'Unknown Company',
              companyLogo: job.companies?.logo_url || '',
              companyId: job.companies?.id,
              location: job.location || 'Remote',
              salary: salaryDisplay,
              salaryMin: job.salary_min || 0,
              salaryMax: job.salary_max || 0,
              salaryCurrency: job.salary_currency || 'USD',
              salaryType: salaryTypeMap[job.salary_type] || 'yearly',
              postedAt: job.posted_at,
              postedTime: postedTime,
              type: 'full-time' as const, // ✅ Use 'as const' to narrow the type
              category: categories,
              isFeatured: job.is_featured || false,
              isRemote: job.is_remote || false,
              isUrgent: job.is_urgent || false,
              experienceLevel: experienceLevel, // ✅ Use converted value
              views: job.views || 0,
              applicationCount: appCount || 0,
              description: job.description || `Join ${job.companies?.name || 'a leading AI company'} as a ${job.title}.`,
              requirements: [],
            };

            return jobData;
          })
        );

        setJobs(jobsWithDetails);

      } catch (error: any) {
        console.error('Error fetching full-time jobs:', error);
        addError('Failed to load jobs');
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [supabase, addError]);

  // Check saved jobs
  useEffect(() => {
    if (!user || jobs.length === 0) return;

    const checkSaved = async () => {
      const jobIds = jobs.map(j => j.id);
      const { data } = await supabase
        .from('saved_jobs')
        .select('job_id')
        .eq('user_id', user.id)
        .in('job_id', jobIds);

      const savedSet = new Set(data?.map(item => item.job_id) || []);
      setSavedJobs(savedSet);
    };

    checkSaved();
  }, [user, jobs, supabase]);

  // Toggle saved status for a job
  const toggleSaveJob = (jobId: string) => {
    setSavedJobs((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
      } else {
        newSet.add(jobId);
      }
      return newSet;
    });
  };

  // Filter jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          job.title.toLowerCase().includes(query) ||
          job.company.toLowerCase().includes(query) ||
          job.category.some((cat) => cat.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      if (selectedTypes.length > 0) {
        if (!selectedTypes.includes(job.type)) return false;
      }

      if (selectedCategories.length > 0) {
        if (!job.category.some((cat) => selectedCategories.includes(cat))) return false;
      }

      if (selectedExperience.length > 0) {
        if (!job.experienceLevel || !selectedExperience.includes(job.experienceLevel)) return false;
      }

      return true;
    });
  }, [jobs, searchQuery, selectedTypes, selectedCategories, selectedExperience]);

  // Sort jobs
  const sortedJobs = useMemo(() => {
    return [...filteredJobs].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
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
  }, [filteredJobs, sortBy]);

  const toggleFilter = (type: 'types' | 'categories' | 'experience', value: string) => {
    const setStateMap = {
      types: setSelectedTypes,
      categories: setSelectedCategories,
      experience: setSelectedExperience,
    };

    const currentStateMap = {
      types: selectedTypes,
      categories: selectedCategories,
      experience: selectedExperience,
    };

    const setState = setStateMap[type];
    const currentState = currentStateMap[type];

    if (currentState.includes(value)) {
      setState(currentState.filter((v) => v !== value));
    } else {
      setState([...currentState, value]);
    }
  };

  const clearFilters = () => {
    setSelectedTypes([]);
    setSelectedCategories([]);
    setSelectedExperience([]);
    setSearchQuery('');
  };

  const activeFiltersCount =
    (selectedTypes.length > 0 ? selectedTypes.length : 0) +
    selectedCategories.length +
    selectedExperience.length +
    (searchQuery ? 1 : 0);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/5 to-transparent border-b border-border/40 py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center md:text-left">
              <Skeleton className="h-6 w-32 mb-4" />
              <Skeleton className="h-12 w-96 mb-4" />
              <Skeleton className="h-6 w-72" />
            </div>
          </div>
        </section>
        <section className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Page Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/5 to-transparent border-b border-border/40 py-12 md:py-16">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none overflow-hidden opacity-30">
          <div className="absolute -top-[20%] left-[20%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-4">
              <Briefcase className="h-3.5 w-3.5" />
              <span>{jobs.length}+ Verified Positions</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4 font-heading">
              Full-Time <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">AI Careers</span>
            </h1>

            <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-2xl">
              Discover permanent roles in AI training, prompt engineering, and machine learning at top global tech companies.
            </p>
          </div>
        </div>
      </section>

      {/* Sticky Control Bar */}
      <section className="sticky top-16 z-40 bg-background/80 backdrop-blur-md border-b border-border/50 transition-all duration-200">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search job titles, companies, or skills..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="pl-10 pr-9 h-10 bg-muted/40 hover:bg-muted/60 focus:bg-background border-border/60 transition-all text-sm rounded-lg"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Desktop Actions */}
            <div className="flex items-center gap-2">
              <Button
                variant={filterOpen || activeFiltersCount > 0 ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterOpen(!filterOpen)}
                className="hidden md:inline-flex items-center gap-2 h-10 px-4"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-1 px-1.5 py-0.2 text-xs font-semibold">
                    {activeFiltersCount}
                  </Badge>
                )}
                <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', filterOpen && 'rotate-180')} />
              </Button>

              {/* Mobile Filter Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsMobileFilterOpen(true)}
                className="md:hidden flex-1 h-10 flex items-center justify-center gap-2"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <Badge variant="default" className="px-1.5 py-0.2 text-xs">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>

              {/* View Toggle */}
              <div className="hidden sm:flex items-center p-1 bg-muted/60 rounded-lg border border-border/40">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-1.5 rounded-md text-xs font-medium transition-all',
                    viewMode === 'grid' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  )}
                  aria-label="Grid view"
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-1.5 rounded-md text-xs font-medium transition-all',
                    viewMode === 'list' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  )}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              {/* Sort Dropdown */}
              <select
                value={sortBy}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
                className="h-10 bg-muted/40 hover:bg-muted/60 border border-border/60 rounded-lg px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground cursor-pointer transition-colors"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Desktop Collapsible Filter Panel */}
          {filterOpen && (
            <div className="mt-3 p-5 bg-card/90 rounded-xl border border-border/60 shadow-lg animate-in slide-in-from-top-2 duration-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Job Types */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Employment Type</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {JOB_TYPES.map((type) => {
                      const isSelected = selectedTypes.includes(type.value);
                      return (
                        <button
                          key={type.value}
                          onClick={() => toggleFilter('types', type.value)}
                          className={cn(
                            'px-3 py-1 rounded-md text-xs font-medium border transition-all',
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                          )}
                        >
                          {type.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Specialization</h4>
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                    {CATEGORIES.map((cat) => {
                      const isSelected = selectedCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          onClick={() => toggleFilter('categories', cat)}
                          className={cn(
                            'px-3 py-1 rounded-md text-xs font-medium border transition-all',
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                          )}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Experience Level */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Experience Level</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {EXPERIENCE_LEVELS.map((level) => {
                      const isSelected = selectedExperience.includes(level.value);
                      return (
                        <button
                          key={level.value}
                          onClick={() => toggleFilter('experience', level.value)}
                          className={cn(
                            'px-3 py-1 rounded-md text-xs font-medium border transition-all',
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                          )}
                        >
                          {level.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Reset Actions */}
              {activeFiltersCount > 0 && (
                <div className="flex justify-end items-center mt-4 pt-3 border-t border-border/40">
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-muted-foreground hover:text-destructive gap-1.5 h-8">
                    <RotateCcw className="h-3 w-3" />
                    Reset all filters
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Mobile Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity" onClick={() => setIsMobileFilterOpen(false)}>
          <div
            className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-background rounded-t-2xl border-t border-border shadow-2xl p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-border/50">
              <h3 className="font-semibold text-base">Filter Roles</h3>
              <button onClick={() => setIsMobileFilterOpen(false)} className="p-1 rounded-md text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Types */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Employment Type</h4>
                <div className="flex flex-wrap gap-2">
                  {JOB_TYPES.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => toggleFilter('types', type.value)}
                      className={cn(
                        'px-3 py-1.5 rounded-md text-xs font-medium border',
                        selectedTypes.includes(type.value)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-muted/40 border-border/60'
                      )}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Categories */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Specialization</h4>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => toggleFilter('categories', cat)}
                      className={cn(
                        'px-3 py-1.5 rounded-md text-xs font-medium border',
                        selectedCategories.includes(cat)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-muted/40 border-border/60'
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Experience */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Experience Level</h4>
                <div className="flex flex-wrap gap-2">
                  {EXPERIENCE_LEVELS.map((level) => (
                    <button
                      key={level.value}
                      onClick={() => toggleFilter('experience', level.value)}
                      className={cn(
                        'px-3 py-1.5 rounded-md text-xs font-medium border',
                        selectedExperience.includes(level.value)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-muted/40 border-border/60'
                      )}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                <Button variant="outline" onClick={clearFilters} className="flex-1">
                  Reset
                </Button>
                <Button onClick={() => setIsMobileFilterOpen(false)} className="flex-1">
                  Show Results
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Filter Pills Bar */}
      {activeFiltersCount > 0 && (
        <div className="container mx-auto px-4 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground mr-1">Active Filters:</span>

            {selectedTypes.map((type) => (
              <Badge key={type} variant="secondary" className="gap-1 pr-1 text-xs">
                {JOB_TYPES.find((t) => t.value === type)?.label || type}
                <button onClick={() => toggleFilter('types', type)} className="hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}

            {selectedCategories.map((cat) => (
              <Badge key={cat} variant="secondary" className="gap-1 pr-1 text-xs">
                {cat}
                <button onClick={() => toggleFilter('categories', cat)} className="hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}

            {selectedExperience.map((exp) => (
              <Badge key={exp} variant="secondary" className="gap-1 pr-1 text-xs">
                {EXPERIENCE_LEVELS.find((e) => e.value === exp)?.label || exp}
                <button onClick={() => toggleFilter('experience', exp)} className="hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}

            {searchQuery && (
              <Badge variant="secondary" className="gap-1 pr-1 text-xs">
                &quot;{searchQuery}&quot;
                <button onClick={() => setSearchQuery('')} className="hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}

            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-6 px-2 text-muted-foreground hover:text-foreground">
              Clear All
            </Button>
          </div>
        </div>
      )}

      {/* Main Jobs Section */}
      <main className="container mx-auto px-4 py-8">
        {/* Results Metadata */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{sortedJobs.length}</span> full-time opportunity
            {sortedJobs.length === 1 ? '' : 'ies'}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>Updated live</span>
          </div>
        </div>

        {/* Job Cards */}
        {sortedJobs.length > 0 ? (
          <div
            className={cn(
              'grid gap-4',
              viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2' : 'grid-cols-1'
            )}
          >
            {sortedJobs.map((job) => (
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
          /* Empty State */
          <div className="text-center py-16 px-4 bg-card/40 rounded-2xl border border-dashed border-border/80 my-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground">
              <Briefcase className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">No matching positions found</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-6">
              We couldn&apos;t find any roles matching your current search parameters. Try broadening your filter selection.
            </p>
            <Button variant="outline" onClick={clearFilters} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Reset Filters
            </Button>
          </div>
        )}

        {/* Bento Quick-Stats Summary */}
        <section className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-card border border-border/50 text-center">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mx-auto mb-2">
              <DollarSign className="h-4 w-4" />
            </div>
            <div className="text-2xl font-bold tracking-tight">$120K+</div>
            <div className="text-xs text-muted-foreground mt-0.5">Average Annual Compensation</div>
          </div>

          <div className="p-5 rounded-xl bg-card border border-border/50 text-center">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mx-auto mb-2">
              <Users className="h-4 w-4" />
            </div>
            <div className="text-2xl font-bold tracking-tight">100%</div>
            <div className="text-xs text-muted-foreground mt-0.5">Remote Flexibility</div>
          </div>

          <div className="p-5 rounded-xl bg-card border border-border/50 text-center">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mx-auto mb-2">
              <Building2 className="h-4 w-4" />
            </div>
            <div className="text-2xl font-bold tracking-tight">Top Tier</div>
            <div className="text-xs text-muted-foreground mt-0.5">Vetted AI Enterprises</div>
          </div>

          <div className="p-5 rounded-xl bg-card border border-border/50 text-center">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mx-auto mb-2">
              <Award className="h-4 w-4" />
            </div>
            <div className="text-2xl font-bold tracking-tight">Direct</div>
            <div className="text-xs text-muted-foreground mt-0.5">Fast-track Applications</div>
          </div>
        </section>
      </main>
    </div>
  );
}