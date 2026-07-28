'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  Search,
  Filter,
  Grid3x3,
  List,
  ChevronDown,
  X,
  Rocket,
  Sparkles,
  Zap,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { CompanyCard } from './company-card';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// =============================================
// TYPES
// =============================================

export interface Company {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  referral_program?: string | null;
  is_verified?: boolean;
  is_featured?: boolean;
  founded_year?: number | null;
  headquarters?: string | null;
  company_size?: string | null;
  created_at?: string;
  updated_at?: string;
  job_count?: number;
  rating?: number;
  review_count?: number;
  is_hiring?: boolean;
  industries?: string[];
  perks?: string[];
}

export interface CompanyListProps {
  companies?: Company[];
  loading?: boolean;
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
  showFilters?: boolean;
  showSort?: boolean;
  emptyMessage?: string;
  className?: string;
  limit?: number;
  onSave?: (companyId: string) => void;
  onShare?: (companyId: string) => void;
  savedCompanies?: Set<string>;
  featured?: boolean;
  country?: string;
  search?: string;
}

// =============================================
// CONSTANTS
// =============================================

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured First' },
  { value: 'jobs', label: 'Most Jobs' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest Added' },
  { value: 'name', label: 'Name A-Z' },
];

// =============================================
// COMPONENT
// =============================================

export const CompanyList = ({
  companies: initialCompanies,
  loading: initialLoading = false,
  viewMode: initialViewMode = 'grid',
  onViewModeChange,
  showFilters = true,
  showSort = true,
  emptyMessage = 'No companies found matching your criteria',
  className,
  limit,
  onSave,
  onShare,
  savedCompanies = new Set(),
  featured = false,
  country,
  search: searchProp,
}: CompanyListProps) => {

  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [companies, setCompanies] = useState<Company[]>(initialCompanies || []);
  const [loading, setLoading] = useState<boolean>(initialLoading || !initialCompanies);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(initialViewMode);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>(searchProp || '');
  const [savedState, setSavedState] = useState<Set<string>>(savedCompanies);
  const [industries, setIndustries] = useState<string[]>([]);
  const [isLoadingIndustries, setIsLoadingIndustries] = useState(false);

  // Fetch industries from Supabase
  useEffect(() => {
    const fetchIndustries = async () => {
      setIsLoadingIndustries(true);
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('name')
          .eq('is_active', true)
          .order('name', { ascending: true });

        if (error) throw error;

        const industryNames = data?.map((cat: any) => cat.name) || [
          'AI Training',
          'Data Annotation',
          'AI Development',
          'Machine Learning',
          'AI Safety',
          'Research',
          'Human Feedback',
          'Evaluation',
          'Micro-tasking',
        ];
        setIndustries(industryNames);
      } catch (error: any) {
        console.error('Error fetching industries:', error);
        setIndustries([
          'AI Training',
          'Data Annotation',
          'AI Development',
          'Machine Learning',
          'AI Safety',
          'Research',
          'Human Feedback',
          'Evaluation',
          'Micro-tasking',
        ]);
      } finally {
        setIsLoadingIndustries(false);
      }
    };

    if (showFilters) {
      fetchIndustries();
    }
  }, [supabase, showFilters]);

  // Fetch companies from Supabase if not provided
  useEffect(() => {
    if (initialCompanies && initialCompanies.length > 0) {
      setCompanies(initialCompanies);
      setLoading(false);
      return;
    }

    const fetchCompanies = async () => {
      setLoading(true);

      try {
        let query = supabase
          .from('companies')
          .select('*');

        if (featured) {
          query = query.eq('is_featured', true);
        }

        // Apply search
        if (searchProp) {
          query = query.or(`name.ilike.%${searchProp}%,description.ilike.%${searchProp}%`);
        }

        // Apply sorting
        switch (sortBy) {
          case 'featured':
            query = query.order('is_featured', { ascending: false }).order('name', { ascending: true });
            break;
          case 'name':
            query = query.order('name', { ascending: true });
            break;
          case 'newest':
            query = query.order('created_at', { ascending: false });
            break;
          default:
            query = query.order('is_featured', { ascending: false }).order('name', { ascending: true });
        }

        if (limit) {
          query = query.limit(limit);
        }

        const { data, error } = await query;

        if (error) throw error;

        // Get job counts for each company
        const companiesWithCounts = await Promise.all(
          (data || []).map(async (company: any) => {
            const { count, error: countError } = await supabase
              .from('jobs')
              .select('*', { count: 'exact', head: true })
              .eq('company_id', company.id)
              .eq('is_active', true);

            if (countError) throw countError;

            // Get industries from job categories
            const { data: jobIds } = await supabase
              .from('jobs')
              .select('id')
              .eq('company_id', company.id)
              .eq('is_active', true)
              .limit(10);

            let companyIndustries: string[] = [];
            if (jobIds && jobIds.length > 0) {
              const { data: jobCategoryData } = await supabase
                .from('job_categories')
                .select(`
                  categories (
                    name
                  )
                `)
                .in('job_id', jobIds.map(j => j.id))
                .limit(10);

              if (jobCategoryData) {
                companyIndustries = [...new Set(
                  jobCategoryData
                    .map((item: any) => item.categories?.name)
                    .filter(Boolean)
                )] as string[];
              }
            }

            // Calculate rating (mock for now)
            const rating = 4.0 + (Math.random() * 0.9);
            const reviewCount = Math.floor(Math.random() * 200) + 30;

            return {
              ...company,
              job_count: count || 0,
              industries: companyIndustries.length > 0 ? companyIndustries : ['AI Training'],
              rating: rating,
              review_count: reviewCount,
              is_hiring: count ? count > 0 : false,
            };
          })
        );

        setCompanies(companiesWithCounts);

      } catch (error: any) {
        console.error('Error fetching companies:', error);
        addError('Failed to load companies');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, [initialCompanies, supabase, addError, featured, searchProp, sortBy, limit]);

  // Filter companies
  const filteredCompanies = companies.filter((company) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        company.name.toLowerCase().includes(query) ||
        (company.description?.toLowerCase().includes(query) || false) ||
        (company.headquarters?.toLowerCase().includes(query) || false) ||
        (company.industries?.some((i: string) => i.toLowerCase().includes(query)) || false);
      if (!matchesSearch) return false;
    }

    if (selectedIndustries.length > 0) {
      if (!company.industries?.some((i: string) => selectedIndustries.includes(i))) return false;
    }

    return true;
  });

  // Sort companies
  const sortedCompanies = [...filteredCompanies].sort((a, b) => {
    switch (sortBy) {
      case 'featured':
        return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0) || (b.rating || 0) - (a.rating || 0);
      case 'jobs':
        return (b.job_count || 0) - (a.job_count || 0);
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'newest':
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const displayCompanies = limit ? sortedCompanies.slice(0, limit) : sortedCompanies;

  const toggleIndustry = (industry: string) => {
    setSelectedIndustries(prev =>
      prev.includes(industry)
        ? prev.filter(i => i !== industry)
        : [...prev, industry]
    );
  };

  const clearFilters = () => {
    setSelectedIndustries([]);
    setSearchQuery('');
  };

  const handleSave = (companyId: string) => {
    setSavedState(prev => {
      const newSet = new Set(prev);
      if (newSet.has(companyId)) {
        newSet.delete(companyId);
        addSuccess('Company removed from saved');
      } else {
        newSet.add(companyId);
        addSuccess('Company saved successfully');
      }
      return newSet;
    });
    onSave?.(companyId);
  };

  const totalFilters = selectedIndustries.length;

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

  return (
    <div className={cn('space-y-6', className)}>
      {/* Controls Bar */}
      <div className="p-4 md:p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">
            Showing <span className="font-bold text-foreground">{displayCompanies.length}</span> companies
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
              placeholder="Search companies..."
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
              <Grid3x3 className="h-4 w-4" />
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
              <List className="h-4 w-4" />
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
        <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-4 animate-in fade-in-50 slide-in-from-top-2 duration-300">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold font-mono tracking-wider text-muted-foreground uppercase">Filter by Industry</h3>
            {totalFilters > 0 && (
              <button
                onClick={clearFilters}
                className="text-xs text-primary hover:text-primary/80 font-semibold flex items-center gap-1 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {industries.map((industry) => (
              <button
                key={industry}
                onClick={() => toggleIndustry(industry)}
                className={cn(
                  'px-4 py-2 rounded-2xl text-xs font-semibold transition-all border backdrop-blur-xl',
                  selectedIndustries.includes(industry)
                    ? 'bg-gradient-to-r from-primary to-purple-600 text-white border-primary shadow-lg shadow-primary/20 scale-105'
                    : 'bg-white/5 hover:bg-white/15 border-white/10 text-muted-foreground hover:text-foreground'
                )}
              >
                {industry}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Companies Grid/List */}
      {displayCompanies.length > 0 ? (
        <div className={cn(
          'grid gap-6',
          viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
        )}>
          {displayCompanies.map((company, index) => (
            <CompanyCard
              key={company.id}
              company={company}
              variant={viewMode === 'grid' ? 'default' : 'compact'}
              index={index}
              onSave={() => handleSave(company.id)}
              onShare={() => onShare?.(company.id)}
              isSaved={savedState.has(company.id)}
              showActions={true}
              showStats={true}
              showDescription={viewMode === 'grid'}
              showPerks={viewMode === 'grid'}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="p-16 text-center rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 text-primary shadow-xl">
            <Building2 className="h-10 w-10" />
          </div>
          <h3 className="text-xl font-bold font-heading text-foreground mb-2">No companies found</h3>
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
      {limit && displayCompanies.length === limit && companies.length > limit && (
        <div className="text-center pt-4">
          <Button variant="outline" className="rounded-2xl gap-2 bg-white/5 border-white/10 hover:bg-white/15 backdrop-blur-xl h-12 px-8 font-semibold shadow-lg">
            <Rocket className="h-4 w-4 text-primary" />
            Load More Companies
          </Button>
        </div>
      )}
    </div>
  );
};

export default CompanyList;