'use client';

import { useState, useEffect } from 'react';
import {
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Search,
  SlidersHorizontal,
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Star,
  Zap,
  Sparkles,
  Check,
  Building2,
  GraduationCap,
  Globe,
  Tag,
  Hash,
  Layers,
  Grid,
  List,
  ArrowUpDown,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';

// ============================================
// TYPES
// ============================================

export interface JobFiltersProps {
  className?: string;
  onFilterChange?: (filters: FilterState) => void;
  initialFilters?: Partial<FilterState>;
  showSalaryRange?: boolean;
  showExperienceLevel?: boolean;
  showJobType?: boolean;
  showLocation?: boolean;
  showCategory?: boolean;
  showRemote?: boolean;
  showFeatured?: boolean;
  compact?: boolean;
  loading?: boolean;
}

export interface FilterState {
  jobTypes: string[];
  categories: string[];
  experienceLevels: string[];
  locations: string[];
  salaryRange: {
    min: number;
    max: number;
  };
  isRemote: boolean | null;
  isFeatured: boolean | null;
  isUrgent: boolean | null;
  searchQuery: string;
  sortBy: string;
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
  { value: 'relevant', label: 'Most Relevant' },
];

// ============================================
// COMPONENT
// ============================================

export const JobFilters = ({
  className,
  onFilterChange,
  initialFilters = {},
  showSalaryRange = true,
  showExperienceLevel = true,
  showJobType = true,
  showLocation = true,
  showCategory = true,
  showRemote = true,
  showFeatured = true,
  compact = false,
  loading = false,
}: JobFiltersProps) => {
  const supabase = createClient();

  // State
  const [filters, setFilters] = useState<FilterState>({
    jobTypes: initialFilters.jobTypes || [],
    categories: initialFilters.categories || [],
    experienceLevels: initialFilters.experienceLevels || [],
    locations: initialFilters.locations || [],
    salaryRange: initialFilters.salaryRange || { min: 0, max: 200000 },
    isRemote: initialFilters.isRemote !== undefined ? initialFilters.isRemote : null,
    isFeatured: initialFilters.isFeatured !== undefined ? initialFilters.isFeatured : null,
    isUrgent: initialFilters.isUrgent !== undefined ? initialFilters.isUrgent : null,
    searchQuery: initialFilters.searchQuery || '',
    sortBy: initialFilters.sortBy || 'newest',
  });

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set([
    'jobTypes',
    'categories',
    'experience',
    'location',
    'salary',
  ]));
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);

  // Fetch categories from Supabase
  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoadingCategories(true);
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('name')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (error) throw error;

        const categoryNames = data?.map((cat: any) => cat.name) || [];
        setCategories(categoryNames.length > 0 ? categoryNames : [
          'AI Training', 'Data Annotation', 'Prompt Engineering', 'Machine Learning',
          'Software Engineering', 'Data Science', 'NLP', 'Computer Vision',
          'AI Safety', 'Quality Assurance', 'Project Management', 'Business Development',
          'Sales', 'Marketing', 'Product Management', 'UX/UI Design',
          'Content Writing', 'Translation', 'Linguistics'
        ]);
      } catch (error: any) {
        console.error('Error fetching categories:', error);
        // Fallback to static categories
        setCategories([
          'AI Training', 'Data Annotation', 'Prompt Engineering', 'Machine Learning',
          'Software Engineering', 'Data Science', 'NLP', 'Computer Vision',
          'AI Safety', 'Quality Assurance', 'Project Management', 'Business Development',
          'Sales', 'Marketing', 'Product Management', 'UX/UI Design',
          'Content Writing', 'Translation', 'Linguistics'
        ]);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    if (showCategory) {
      fetchCategories();
    }
  }, [supabase, showCategory]);

  // Fetch locations from Supabase (distinct countries from jobs)
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        // Get distinct countries from jobs table
        const { data, error } = await supabase
          .from('jobs')
          .select('countries')
          .eq('is_active', true)
          .limit(100);

        if (error) throw error;

        const locationSet = new Set<string>();
        data?.forEach((job: any) => {
          if (job.countries && Array.isArray(job.countries)) {
            job.countries.forEach((country: string) => locationSet.add(country));
          }
        });

        // Also add common locations
        const commonLocations = ['Remote', 'United States', 'United Kingdom', 'Canada',
          'Nigeria', 'India', 'Germany', 'Philippines', 'Brazil', 'Australia',
          'Kenya', 'South Africa', 'Mexico', 'Spain', 'France', 'Italy',
          'Netherlands', 'Sweden', 'Norway', 'Denmark', 'Finland'];

        commonLocations.forEach(loc => locationSet.add(loc));

        const locationArray = Array.from(locationSet);
        setLocations(locationArray.length > 0 ? locationArray : [
          'Remote', 'United States', 'United Kingdom', 'Canada',
          'Nigeria', 'India', 'Germany', 'Philippines', 'Brazil', 'Australia',
          'Kenya', 'South Africa'
        ]);
      } catch (error: any) {
        console.error('Error fetching locations:', error);
        setLocations([
          'Remote', 'United States', 'United Kingdom', 'Canada',
          'Nigeria', 'India', 'Germany', 'Philippines', 'Brazil', 'Australia',
          'Kenya', 'South Africa'
        ]);
      }
    };

    if (showLocation) {
      fetchLocations();
    }
  }, [supabase, showLocation]);

  // Handle filter change
  const handleFilterChange = (key: keyof FilterState, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  };

  // Toggle job type
  const toggleJobType = (type: string) => {
    const current = filters.jobTypes;
    const updated = current.includes(type)
      ? current.filter(t => t !== type)
      : [...current, type];
    handleFilterChange('jobTypes', updated);
  };

  // Toggle category
  const toggleCategory = (category: string) => {
    const current = filters.categories;
    const updated = current.includes(category)
      ? current.filter(c => c !== category)
      : [...current, category];
    handleFilterChange('categories', updated);
  };

  // Toggle experience level
  const toggleExperience = (level: string) => {
    const current = filters.experienceLevels;
    const updated = current.includes(level)
      ? current.filter(l => l !== level)
      : [...current, level];
    handleFilterChange('experienceLevels', updated);
  };

  // Toggle location
  const toggleLocation = (location: string) => {
    const current = filters.locations;
    const updated = current.includes(location)
      ? current.filter(l => l !== location)
      : [...current, location];
    handleFilterChange('locations', updated);
  };

  // Toggle remote
  const toggleRemote = () => {
    handleFilterChange('isRemote', filters.isRemote === true ? null : true);
  };

  // Toggle featured
  const toggleFeatured = () => {
    handleFilterChange('isFeatured', filters.isFeatured === true ? null : true);
  };

  // Toggle urgent
  const toggleUrgent = () => {
    handleFilterChange('isUrgent', filters.isUrgent === true ? null : true);
  };

  // Clear all filters
  const clearAllFilters = () => {
    const resetFilters: FilterState = {
      jobTypes: [],
      categories: [],
      experienceLevels: [],
      locations: [],
      salaryRange: { min: 0, max: 200000 },
      isRemote: null,
      isFeatured: null,
      isUrgent: null,
      searchQuery: '',
      sortBy: 'newest',
    };
    setFilters(resetFilters);
    onFilterChange?.(resetFilters);
  };

  // Count active filters
  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.jobTypes.length > 0) count++;
    if (filters.categories.length > 0) count++;
    if (filters.experienceLevels.length > 0) count++;
    if (filters.locations.length > 0) count++;
    if (filters.isRemote !== null) count++;
    if (filters.isFeatured !== null) count++;
    if (filters.isUrgent !== null) count++;
    if (filters.searchQuery) count++;
    if (filters.sortBy !== 'newest') count++;
    return count;
  };

  // Section component for reusability
  const FilterSection = ({
    title,
    id,
    children
  }: {
    title: string;
    id: string;
    children: React.ReactNode;
  }) => {
    const isExpanded = expandedSections.has(id);

    return (
      <div className="border-b border-white/10 last:border-0 py-3.5">
        <button
          onClick={() => toggleSection(id)}
          className="w-full flex items-center justify-between text-left hover:text-primary transition-colors group"
        >
          <span className="font-semibold text-sm text-foreground/90 group-hover:text-primary transition-colors">{title}</span>
          <div className="p-1 rounded-lg bg-white/5 border border-white/10 text-muted-foreground group-hover:text-primary transition-all backdrop-blur-md">
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </div>
        </button>
        {isExpanded && (
          <div className="mt-3.5 space-y-2">
            {children}
          </div>
        )}
      </div>
    );
  };

  // Loading state
  if (loading) {
    return (
      <Card className={cn('p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl space-y-4', className)}>
        <div className="flex items-center justify-between">
          <div className="h-6 w-24 bg-white/10 animate-pulse rounded-xl" />
          <div className="h-6 w-16 bg-white/10 animate-pulse rounded-xl" />
        </div>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-20 bg-white/10 animate-pulse rounded-lg" />
            <div className="flex gap-2">
              {[...Array(3)].map((_, j) => (
                <div key={j} className="h-8 w-16 bg-white/10 animate-pulse rounded-xl" />
              ))}
            </div>
          </div>
        ))}
      </Card>
    );
  }

  // Compact mode
  if (compact) {
    return (
      <div className={cn('space-y-3.5', className)}>
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search jobs..."
            value={filters.searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('searchQuery', e.target.value)}
            className="pl-10 h-11 rounded-2xl bg-white/5 backdrop-blur-2xl border-white/10 text-foreground placeholder:text-muted-foreground/60 focus:border-primary/40 shadow-inner"
          />
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2">
          {JOB_TYPES.slice(0, 3).map((type) => (
            <button
              key={type.value}
              onClick={() => toggleJobType(type.value)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
                filters.jobTypes.includes(type.value)
                  ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                  : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
              )}
            >
              {type.label}
            </button>
          ))}
          <button
            onClick={() => toggleRemote()}
            className={cn(
              'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
              filters.isRemote === true
                ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
            )}
          >
            <Globe className="h-3 w-3 inline mr-1 text-primary" />
            Remote
          </button>
          <button
            onClick={() => toggleFeatured()}
            className={cn(
              'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
              filters.isFeatured === true
                ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
            )}
          >
            <Star className="h-3 w-3 inline mr-1 text-amber-400" />
            Featured
          </button>
          <button
            onClick={clearAllFilters}
            className="px-3 py-1.5 rounded-xl text-xs font-medium text-muted-foreground hover:text-rose-400 bg-white/5 border border-white/10 transition-all backdrop-blur-xl"
          >
            <X className="h-3 w-3 inline mr-1" />
            Clear
          </button>
        </div>
      </div>
    );
  }

  // Use fetched or fallback categories
  const displayCategories = categories.length > 0 ? categories : [
    'AI Training', 'Data Annotation', 'Prompt Engineering', 'Machine Learning',
    'Software Engineering', 'Data Science', 'NLP', 'Computer Vision',
    'AI Safety', 'Quality Assurance', 'Project Management', 'Business Development',
    'Sales', 'Marketing', 'Product Management', 'UX/UI Design',
    'Content Writing', 'Translation', 'Linguistics'
  ];

  const displayLocations = locations.length > 0 ? locations : [
    'Remote', 'United States', 'United Kingdom', 'Canada',
    'Nigeria', 'India', 'Germany', 'Philippines', 'Brazil', 'Australia',
    'Kenya', 'South Africa'
  ];

  return (
    <>
      {/* Mobile Trigger */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/5 backdrop-blur-2xl border border-white/10 hover:border-primary/40 transition-all shadow-sm text-foreground"
      >
        <SlidersHorizontal className="h-4 w-4 text-primary" />
        <span className="font-medium text-sm">Filters</span>
        {getActiveFilterCount() > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary font-mono text-xs font-bold border border-primary/30">
            {getActiveFilterCount()}
          </span>
        )}
      </button>

      {/* Desktop Filters */}
      <Card className={cn('hidden lg:block p-6 sticky top-24 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden', className)}>
        {/* Ambient background glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between mb-5 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/15 border border-primary/30 text-primary shadow-inner">
              <Filter className="h-4 w-4" />
            </div>
            <span className="font-bold text-foreground">Filters</span>
          </div>
          {getActiveFilterCount() > 0 && (
            <button
              onClick={clearAllFilters}
              className="text-xs text-muted-foreground hover:text-rose-400 transition-colors flex items-center gap-1 p-1.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md"
            >
              <X className="h-3.5 w-3.5" />
              Clear all
            </button>
          )}
        </div>

        <div className="space-y-2 relative z-10">
          {/* Search */}
          <div className="pb-4 border-b border-white/10">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search jobs..."
                value={filters.searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('searchQuery', e.target.value)}
                className="pl-10 h-11 rounded-2xl bg-white/5 backdrop-blur-2xl border-white/10 text-foreground placeholder:text-muted-foreground/60 focus:border-primary/40 shadow-inner"
              />
            </div>
          </div>

          {/* Sort */}
          <div className="pb-4 border-b border-white/10">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Sort By</label>
            <select
              value={filters.sortBy}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange('sortBy', e.target.value)}
              className="w-full rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/40 cursor-pointer shadow-sm"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value} className="bg-background text-foreground">
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Job Types */}
          {showJobType && (
            <FilterSection title="Job Type" id="jobTypes">
              <div className="flex flex-wrap gap-2">
                {JOB_TYPES.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => toggleJobType(type.value)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
                      filters.jobTypes.includes(type.value)
                        ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                        : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
                    )}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </FilterSection>
          )}

          {/* Categories */}
          {showCategory && (
            <FilterSection title="Categories" id="categories">
              <div className="flex flex-wrap gap-2">
                {(showAllCategories ? displayCategories : displayCategories.slice(0, 8)).map((category) => (
                  <button
                    key={category}
                    onClick={() => toggleCategory(category)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
                      filters.categories.includes(category)
                        ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                        : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>
              {displayCategories.length > 8 && (
                <button
                  onClick={() => setShowAllCategories(!showAllCategories)}
                  className="text-xs text-primary hover:underline mt-2.5 font-medium inline-block"
                >
                  {showAllCategories ? 'Show less' : `Show ${displayCategories.length - 8} more`}
                </button>
              )}
            </FilterSection>
          )}

          {/* Experience Levels */}
          {showExperienceLevel && (
            <FilterSection title="Experience Level" id="experience">
              <div className="flex flex-wrap gap-2">
                {EXPERIENCE_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    onClick={() => toggleExperience(level.value)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
                      filters.experienceLevels.includes(level.value)
                        ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                        : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
                    )}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
            </FilterSection>
          )}

          {/* Locations */}
          {showLocation && (
            <FilterSection title="Location" id="location">
              <div className="flex flex-wrap gap-2">
                {displayLocations.slice(0, 10).map((location) => (
                  <button
                    key={location}
                    onClick={() => toggleLocation(location)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
                      filters.locations.includes(location)
                        ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                        : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
                    )}
                  >
                    {location}
                  </button>
                ))}
              </div>
            </FilterSection>
          )}

          {/* Salary Range */}
          {showSalaryRange && (
            <FilterSection title="Salary Range" id="salary">
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Min Salary</span>
                  <span className="font-mono font-bold text-foreground">${filters.salaryRange.min.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={200000}
                  step={5000}
                  value={filters.salaryRange.min}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('salaryRange', {
                    ...filters.salaryRange,
                    min: parseInt(e.target.value),
                  })}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-muted-foreground">Max Salary</span>
                  <span className="font-mono font-bold text-foreground">${filters.salaryRange.max.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={200000}
                  step={5000}
                  value={filters.salaryRange.max}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('salaryRange', {
                    ...filters.salaryRange,
                    max: parseInt(e.target.value),
                  })}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                  <span>$0</span>
                  <span>$200k+</span>
                </div>
              </div>
            </FilterSection>
          )}

          {/* Quick Filters */}
          {(showRemote || showFeatured) && (
            <div className="pt-4 border-t border-white/10">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Quick Filters</label>
              <div className="flex flex-wrap gap-2">
                {showRemote && (
                  <button
                    onClick={toggleRemote}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border flex items-center gap-1.5 backdrop-blur-xl',
                      filters.isRemote === true
                        ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                        : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
                    )}
                  >
                    <Globe className="h-3.5 w-3.5 text-primary" />
                    Remote
                  </button>
                )}
                {showFeatured && (
                  <button
                    onClick={toggleFeatured}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border flex items-center gap-1.5 backdrop-blur-xl',
                      filters.isFeatured === true
                        ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                        : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
                    )}
                  >
                    <Star className="h-3.5 w-3.5 text-amber-400" />
                    Featured
                  </button>
                )}
                <button
                  onClick={toggleUrgent}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border flex items-center gap-1.5 backdrop-blur-xl',
                    filters.isUrgent === true
                      ? 'bg-rose-500/25 border-rose-500/40 text-rose-300 shadow-sm'
                      : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
                  )}
                >
                  <Zap className="h-3.5 w-3.5 text-rose-400" />
                  Urgent
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Active Filters Count Footer */}
        {getActiveFilterCount() > 0 && (
          <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs relative z-10">
            <span className="text-muted-foreground font-mono">
              {getActiveFilterCount()} active filters
            </span>
            <button
              onClick={clearAllFilters}
              className="text-primary hover:underline font-medium"
            >
              Reset all
            </button>
          </div>
        )}
      </Card>

      {/* Mobile Filters Drawer */}
      <div className={cn(
        'fixed inset-0 z-50 bg-black/60 backdrop-blur-md transition-opacity duration-300 lg:hidden',
        isMobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}>
        <div className={cn(
          'fixed bottom-0 left-0 right-0 max-h-[85vh] bg-background/90 backdrop-blur-2xl border-t border-white/15 rounded-t-3xl shadow-2xl transition-transform duration-300 flex flex-col',
          isMobileOpen ? 'translate-y-0' : 'translate-y-full'
        )}>
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-white/10 flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-primary/15 border border-primary/30 text-primary">
                <Filter className="h-4 w-4" />
              </div>
              <h3 className="font-bold text-lg text-foreground">Filters</h3>
              {getActiveFilterCount() > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-primary/25 text-primary font-mono text-xs font-bold border border-primary/40">
                  {getActiveFilterCount()}
                </span>
              )}
            </div>
            <button
              onClick={() => setIsMobileOpen(false)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="overflow-y-auto p-5 space-y-5 flex-1">
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search jobs..."
                  value={filters.searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('searchQuery', e.target.value)}
                  className="pl-10 h-11 rounded-2xl bg-white/5 border-white/10 text-foreground"
                />
              </div>

              {/* Job Types */}
              {showJobType && (
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Job Type</label>
                  <div className="flex flex-wrap gap-2">
                    {JOB_TYPES.map((type) => (
                      <button
                        key={type.value}
                        onClick={() => toggleJobType(type.value)}
                        className={cn(
                          'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
                          filters.jobTypes.includes(type.value)
                            ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                            : 'bg-white/5 border-white/10 text-muted-foreground'
                        )}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Categories */}
              {showCategory && (
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Categories</label>
                  <div className="flex flex-wrap gap-2">
                    {displayCategories.slice(0, 10).map((category) => (
                      <button
                        key={category}
                        onClick={() => toggleCategory(category)}
                        className={cn(
                          'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
                          filters.categories.includes(category)
                            ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                            : 'bg-white/5 border-white/10 text-muted-foreground'
                        )}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Experience Levels */}
              {showExperienceLevel && (
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Experience Level</label>
                  <div className="flex flex-wrap gap-2">
                    {EXPERIENCE_LEVELS.map((level) => (
                      <button
                        key={level.value}
                        onClick={() => toggleExperience(level.value)}
                        className={cn(
                          'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
                          filters.experienceLevels.includes(level.value)
                            ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                            : 'bg-white/5 border-white/10 text-muted-foreground'
                        )}
                      >
                        {level.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Location */}
              {showLocation && (
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Location</label>
                  <div className="flex flex-wrap gap-2">
                    {displayLocations.slice(0, 8).map((location) => (
                      <button
                        key={location}
                        onClick={() => toggleLocation(location)}
                        className={cn(
                          'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border backdrop-blur-xl',
                          filters.locations.includes(location)
                            ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                            : 'bg-white/5 border-white/10 text-muted-foreground'
                        )}
                      >
                        {location}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Filters */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">Quick Filters</label>
                <div className="flex flex-wrap gap-2">
                  {showRemote && (
                    <button
                      onClick={toggleRemote}
                      className={cn(
                        'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border flex items-center gap-1.5 backdrop-blur-xl',
                        filters.isRemote === true
                          ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                          : 'bg-white/5 border-white/10 text-muted-foreground'
                      )}
                    >
                      <Globe className="h-3.5 w-3.5 text-primary" />
                      Remote
                    </button>
                  )}
                  {showFeatured && (
                    <button
                      onClick={toggleFeatured}
                      className={cn(
                        'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border flex items-center gap-1.5 backdrop-blur-xl',
                        filters.isFeatured === true
                          ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                          : 'bg-white/5 border-white/10 text-muted-foreground'
                      )}
                    >
                      <Star className="h-3.5 w-3.5 text-amber-400" />
                      Featured
                    </button>
                  )}
                  <button
                    onClick={toggleUrgent}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border flex items-center gap-1.5 backdrop-blur-xl',
                      filters.isUrgent === true
                        ? 'bg-rose-500/25 border-rose-500/40 text-rose-300 shadow-sm'
                        : 'bg-white/5 border-white/10 text-muted-foreground'
                    )}
                  >
                    <Zap className="h-3.5 w-3.5 text-rose-400" />
                    Urgent
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 p-5 border-t border-white/10 bg-background/40 backdrop-blur-2xl flex-shrink-0">
            <Button
              variant="outline"
              onClick={clearAllFilters}
              className="flex-1 rounded-2xl bg-white/5 border-white/10 hover:bg-white/10 text-foreground"
            >
              Clear All
            </Button>
            <Button
              onClick={() => setIsMobileOpen(false)}
              className="flex-1 rounded-2xl bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/25 hover:scale-[1.02] transition-all"
            >
              Apply Filters
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default JobFilters;