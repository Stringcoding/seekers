'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Clock,
  Search,
  Grid3x3,
  List,
  ChevronDown,
  Sparkles,
  Zap,
  X,
  SlidersHorizontal,
  DollarSign,
  Briefcase,
  Layers,
  RotateCcw,
  CheckCircle2,
  TrendingUp,
  Globe,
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

export interface OneTimeGig {
  id: string;
  title: string;
  slug: string;
  company: string;
  companyLogo?: string;
  companyId?: string;
  location: string;
  salary: string;
  salaryMin: number;
  salaryMax: number;
  salaryCurrency: string;
  salaryType: 'per-project';
  postedAt: string;
  postedTime: string;
  type: 'one-time-gig';
  category: string[];
  isFeatured: boolean;
  isRemote: boolean;
  isUrgent: boolean;
  // ✅ FIX: Change from null to undefined
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined;
  views: number;
  applicationCount: number;
  description: string;
  duration: string;
  projectType: string;
}

// =============================================
// CONSTANTS
// =============================================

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
  'Accounting',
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
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'salary-high', label: 'Pay: High to Low' },
  { value: 'salary-low', label: 'Pay: Low to High' },
  { value: 'popular', label: 'Most Popular' },
];

// =============================================
// COMPONENT
// =============================================

export default function OneTimeGigsPage() {
  const { user } = useAuth();
  const { addError } = useToast();
  const supabase = createClient();

  const [gigs, setGigs] = useState<OneTimeGig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedProjectTypes, setSelectedProjectTypes] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

  // Fetch one-time gigs from Supabase
  useEffect(() => {
    const fetchGigs = async () => {
      setIsLoading(true);

      try {
        // Fetch one-time gig jobs with company details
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
            posted_at,
            employment_type,
            is_featured,
            is_remote,
            is_urgent,
            experience_level,
            views_count,
            applications_count,
            companies (
              id,
              name,
              slug,
              logo_url
            )
          `)
          .eq('is_active', true)
          .eq('employment_type', 'one-time-gig')
          .order('posted_at', { ascending: false });

        if (error) throw error;

        // Get categories and application counts for each gig
        const gigsWithDetails = await Promise.all(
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

            // Format salary
            let salaryDisplay = 'Competitive';
            if (job.salary) {
              salaryDisplay = job.salary;
            } else if (job.salary_min && job.salary_max) {
              const currency = job.salary_currency || '$';
              salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
            }

            // Determine project type from categories or description
            let projectType = 'Project';
            const descLower = (job.description || '').toLowerCase();
            if (descLower.includes('interview')) projectType = 'Interview';
            else if (descLower.includes('survey')) projectType = 'Survey';
            else if (descLower.includes('modeling')) projectType = 'Modeling';
            else if (descLower.includes('walkthrough')) projectType = 'Walkthrough';
            else if (descLower.includes('diary')) projectType = 'Diary Study';
            else if (descLower.includes('feedback')) projectType = 'Feedback';

            // Estimate duration
            let duration = '60-90 min';
            if (projectType === 'Survey') duration = '45-60 min';
            else if (projectType === 'Modeling') duration = '120-180 min';
            else if (projectType === 'Diary Study') duration = '2-3 days';
            else if (projectType === 'Feedback') duration = '30-45 min';

            // ✅ FIX: Convert null to undefined
            const expMap: Record<string, 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined> = {
              'entry': 'entry',
              'mid': 'mid',
              'senior': 'senior',
              'lead': 'lead',
              'director': 'director',
            };

            const experienceLevel = job.experience_level ? expMap[job.experience_level] : undefined;

            return {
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
              salaryType: 'per-project' as const,
              postedAt: job.posted_at,
              postedTime: postedTime,
              type: 'one-time-gig' as const,
              category: categories,
              isFeatured: job.is_featured || false,
              isRemote: job.is_remote || false,
              isUrgent: job.is_urgent || false,
              experienceLevel: experienceLevel,
              views: job.views_count || 0,
              applicationCount: appCount || 0,
              description: job.description || `Participate in a ${projectType.toLowerCase()} project with ${job.companies?.name || 'a leading AI company'}.`,
              duration: duration,
              projectType: projectType,
            };
          })
        );

        setGigs(gigsWithDetails);

      } catch (error: any) {
        console.error('Error fetching one-time gigs:', error);
        addError('Failed to load gigs');
      } finally {
        setIsLoading(false);
      }
    };

    fetchGigs();
  }, [supabase, addError]);

  // Check saved jobs
  useEffect(() => {
    if (!user || gigs.length === 0) return;

    const checkSaved = async () => {
      const jobIds = gigs.map(g => g.id);
      const { data } = await supabase
        .from('saved_jobs')
        .select('job_id')
        .eq('user_id', user.id)
        .in('job_id', jobIds);

      const savedSet = new Set(data?.map(item => item.job_id) || []);
      setSavedJobs(savedSet);
    };

    checkSaved();
  }, [user, gigs, supabase]);

  // Save/Unsave job handler
  const toggleSaveJob = (jobId: string) => {
    setSavedJobs(prev => {
      const next = new Set(prev);
      if (next.has(jobId)) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      return next;
    });
  };

  // Filter & Sort Logic
  const filteredGigs = useMemo(() => {
    return gigs.filter(gig => {
      // Search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          gig.title.toLowerCase().includes(query) ||
          gig.company.toLowerCase().includes(query) ||
          gig.description.toLowerCase().includes(query) ||
          gig.category.some(cat => cat.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // Categories
      if (selectedCategories.length > 0) {
        if (!gig.category.some(cat => selectedCategories.includes(cat))) return false;
      }

      // Project Types
      if (selectedProjectTypes.length > 0) {
        if (!gig.projectType || !selectedProjectTypes.includes(gig.projectType)) return false;
      }

      // Experience Level
      if (selectedExperience.length > 0) {
        if (!gig.experienceLevel || !selectedExperience.includes(gig.experienceLevel)) return false;
      }

      return true;
    });
  }, [gigs, searchQuery, selectedCategories, selectedProjectTypes, selectedExperience]);

  const sortedGigs = useMemo(() => {
    return [...filteredGigs].sort((a, b) => {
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
  }, [filteredGigs, sortBy]);

  // Filter Toggle Helper
  const toggleFilter = (type: 'categories' | 'projectTypes' | 'experience', value: string) => {
    const setters = {
      categories: setSelectedCategories,
      projectTypes: setSelectedProjectTypes,
      experience: setSelectedExperience,
    };
    const states = {
      categories: selectedCategories,
      projectTypes: selectedProjectTypes,
      experience: selectedExperience,
    };

    const currentState = states[type];
    const setState = setters[type];

    if (currentState.includes(value)) {
      setState(currentState.filter(v => v !== value));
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

  const activeFiltersCount = selectedCategories.length + selectedProjectTypes.length + selectedExperience.length;

  // Stats calculation
  const stats = useMemo(() => {
    if (gigs.length === 0) return { avgPayout: 0, projectTypesCount: 0 };
    const totalPayout = gigs.reduce((sum, g) => sum + (g.salaryMin || 0), 0);
    const avg = Math.round(totalPayout / gigs.length);
    const uniqueTypes = new Set(gigs.map(g => g.projectType)).size;
    return { avgPayout: avg, projectTypesCount: uniqueTypes };
  }, [gigs]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background pt-10 pb-12 md:pt-16 md:pb-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex flex-col items-start gap-4 max-w-3xl">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-12 w-96" />
              <Skeleton className="h-6 w-72" />
            </div>
          </div>
        </section>
        <section className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      {/* Hero Header */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background pt-10 pb-12 md:pt-16 md:pb-20">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />

        <div className="container relative mx-auto px-4 max-w-6xl">
          <div className="flex flex-col items-start gap-4 max-w-3xl">
            <Badge variant="outline" className="gap-1.5 py-1 px-3 text-sm font-medium rounded-full bg-primary/10 text-primary border-primary/20 backdrop-blur-sm">
              <Zap className="h-3.5 w-3.5 fill-primary" />
              <span>Paid Research & AI Training Micro-Tasks</span>
            </Badge>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight font-heading">
              One-Time <span className="bg-gradient-to-r from-primary via-indigo-500 to-blue-600 bg-clip-text text-transparent">Gigs & Studies</span>
            </h1>

            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-2xl">
              High-paying interviews, surveys, and expert tasks from top AI development platforms. Get paid for your domain knowledge in hours, not weeks.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-b bg-muted/30">
        <div className="container mx-auto px-4 max-w-6xl py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-x-0 md:divide-x divide-border/60 text-center">
            <div className="p-2">
              <div className="text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                <Briefcase className="h-4 w-4 text-primary" />
                {gigs.length}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">Active Opportunities</div>
            </div>
            <div className="p-2">
              <div className="text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                <DollarSign className="h-4 w-4 text-emerald-500" />
                ${stats.avgPayout}+
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">Average Payout</div>
            </div>
            <div className="p-2">
              <div className="text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                <Layers className="h-4 w-4 text-indigo-500" />
                {stats.projectTypesCount} Types
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">Task Modalities</div>
            </div>
            <div className="p-2">
              <div className="text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                <Globe className="h-4 w-4 text-blue-500" />
                100%
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">Fully Remote</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Filter Controls Bar */}
        <div className="sticky top-16 z-30 bg-background/80 backdrop-blur-md rounded-2xl border p-3 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by title, domain, or skills..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="pl-9 pr-8 bg-muted/40 border-muted-foreground/20 focus-visible:ring-primary h-10 text-sm rounded-xl"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filter Buttons & Layout Toggle */}
            <div className="flex items-center gap-2">
              {/* Filter Panel Toggle (Desktop) */}
              <Button
                variant={filterOpen ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterOpen(!filterOpen)}
                className="hidden md:flex gap-2 h-10 rounded-xl"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-1 px-1.5 py-0.2 text-xs rounded-full">
                    {activeFiltersCount}
                  </Badge>
                )}
                <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', filterOpen && 'rotate-180')} />
              </Button>

              {/* Filter Sheet Toggle (Mobile) */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsMobileFilterOpen(true)}
                className="md:hidden flex-1 gap-2 h-10 rounded-xl"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <Badge variant="default" className="ml-1 px-1.5 py-0.2 text-xs rounded-full">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>

              {/* View Switcher */}
              <div className="flex items-center p-1 bg-muted/50 rounded-xl border">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-1.5 rounded-lg transition-all',
                    viewMode === 'grid' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  )}
                  aria-label="Grid view"
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-1.5 rounded-lg transition-all',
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
                className="bg-muted/50 border rounded-xl px-3 h-10 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground cursor-pointer"
              >
                {SORT_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Collapsible Filter Panel (Desktop) */}
          {filterOpen && (
            <div className="mt-4 pt-4 border-t grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in-50 duration-200">
              {/* Category Filter */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5 block">
                  Domain / Category
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                  {CATEGORIES.map(cat => {
                    const isSelected = selectedCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        onClick={() => toggleFilter('categories', cat)}
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-medium transition-all border',
                          isSelected
                            ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                            : 'bg-background hover:bg-muted border-border text-muted-foreground'
                        )}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Project Type Filter */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5 block">
                  Project Modality
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PROJECT_TYPES.map(type => {
                    const isSelected = selectedProjectTypes.includes(type.value);
                    return (
                      <button
                        key={type.value}
                        onClick={() => toggleFilter('projectTypes', type.value)}
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-medium transition-all border',
                          isSelected
                            ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                            : 'bg-background hover:bg-muted border-border text-muted-foreground'
                        )}
                      >
                        {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Experience Filter */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5 block">
                  Required Experience
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {EXPERIENCE_LEVELS.map(level => {
                    const isSelected = selectedExperience.includes(level.value);
                    return (
                      <button
                        key={level.value}
                        onClick={() => toggleFilter('experience', level.value)}
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-medium transition-all border',
                          isSelected
                            ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                            : 'bg-background hover:bg-muted border-border text-muted-foreground'
                        )}
                      >
                        {level.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clear All Actions */}
              {(activeFiltersCount > 0 || searchQuery) && (
                <div className="col-span-full flex justify-end pt-2 border-t border-border/40">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="h-8 text-xs text-muted-foreground hover:text-destructive gap-1"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset all filters
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Active Filter Chips Bar */}
        {(activeFiltersCount > 0 || searchQuery) && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs text-muted-foreground font-medium">Active Filters:</span>

            {searchQuery && (
              <Badge variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                Query: <span className="font-semibold">{searchQuery}</span>
                <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => setSearchQuery('')} />
              </Badge>
            )}

            {selectedCategories.map(cat => (
              <Badge key={cat} variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                {cat}
                <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => toggleFilter('categories', cat)} />
              </Badge>
            ))}

            {selectedProjectTypes.map(type => (
              <Badge key={type} variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                {type}
                <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => toggleFilter('projectTypes', type)} />
              </Badge>
            ))}

            {selectedExperience.map(exp => (
              <Badge key={exp} variant="secondary" className="gap-1 rounded-lg py-1 px-2.5 text-xs font-normal">
                Exp: {exp}
                <X className="h-3 w-3 cursor-pointer hover:text-foreground" onClick={() => toggleFilter('experience', exp)} />
              </Badge>
            ))}

            <button
              onClick={clearFilters}
              className="text-xs text-primary underline underline-offset-4 hover:text-primary/80 ml-1"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results Info */}
        <div className="flex items-center justify-between mb-4 px-1">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{sortedGigs.length}</span> verified gigs
          </p>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <span>Updated hourly</span>
          </div>
        </div>

        {/* Gig Cards Grid/List */}
        {sortedGigs.length > 0 ? (
          <div
            className={cn(
              'grid gap-4',
              viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
            )}
          >
            {sortedGigs.map(gig => (
              <JobCard
                key={gig.id}
                job={{
                  ...gig,
                  saved: savedJobs.has(gig.id),
                }}
                viewMode={viewMode}
                onSave={() => toggleSaveJob(gig.id)}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16 px-4 rounded-2xl border bg-card/50 my-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
              <Clock className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No matching gigs found</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
              We couldn't find any one-time opportunities matching your filter criteria. Try resetting your active filters or query.
            </p>
            <Button variant="outline" onClick={clearFilters} className="rounded-xl gap-2">
              <RotateCcw className="h-4 w-4" />
              Reset All Filters
            </Button>
          </div>
        )}
      </section>

      {/* Mobile Filter Drawer / Sheet Modal */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end md:hidden animate-in fade-in-50">
          <div className="w-full max-w-xs bg-background h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b">
                <h3 className="font-bold text-lg">Filter Gigs</h3>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Mobile Filter Options */}
              <div className="space-y-6 mt-6">
                <div>
                  <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">Categories</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => toggleFilter('categories', cat)}
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs border font-medium',
                          selectedCategories.includes(cat)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-background border-border text-muted-foreground'
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">Project Modality</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {PROJECT_TYPES.map(type => (
                      <button
                        key={type.value}
                        onClick={() => toggleFilter('projectTypes', type.value)}
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs border font-medium',
                          selectedProjectTypes.includes(type.value)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-background border-border text-muted-foreground'
                        )}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t flex gap-2">
              <Button variant="outline" onClick={clearFilters} className="flex-1 rounded-xl">
                Reset
              </Button>
              <Button onClick={() => setIsMobileFilterOpen(false)} className="flex-1 rounded-xl">
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}