'use client';

import { useState } from 'react';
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
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { CompanyCard } from './company-card';
import { useToast } from '@/providers/toast-provider';

// Types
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
  [key: string]: any;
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
}

// Mock company data aligned with AI Seeker glassmorphism theme
const MOCK_COMPANIES: Company[] = [
  {
    id: '1',
    slug: 'mercor',
    name: 'Mercor',
    description: 'Leading AI training and data annotation platform connecting businesses with skilled AI professionals worldwide.',
    logo_url: null,
    website_url: 'https://mercor.com',
    is_verified: true,
    is_featured: true,
    founded_year: 2020,
    headquarters: 'San Francisco, CA',
    company_size: '500-1000',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    job_count: 45,
    rating: 4.8,
    review_count: 234,
    is_hiring: true,
    industries: ['AI Training', 'Data Annotation', 'Machine Learning'],
    perks: ['Remote Work', 'Competitive Pay', 'Career Growth'],
  },
  {
    id: '2',
    slug: 'turing',
    name: 'Turing',
    description: 'Remote AI developer matching platform connecting top AI talent with leading companies worldwide.',
    logo_url: null,
    website_url: 'https://turing.com',
    is_verified: true,
    is_featured: true,
    founded_year: 2018,
    headquarters: 'Palo Alto, CA',
    company_size: '1000-5000',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    job_count: 38,
    rating: 4.7,
    review_count: 189,
    is_hiring: true,
    industries: ['AI Development', 'Software Engineering', 'Machine Learning'],
    perks: ['Global Team', 'Flexible Hours', 'Professional Development'],
  },
  {
    id: '3',
    slug: 'scale-ai',
    name: 'Scale AI',
    description: 'Data annotation and AI infrastructure company providing high-quality training data for machine learning models.',
    logo_url: null,
    website_url: 'https://scale.com',
    is_verified: true,
    is_featured: true,
    founded_year: 2016,
    headquarters: 'San Francisco, CA',
    company_size: '1000-5000',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    job_count: 32,
    rating: 4.6,
    review_count: 156,
    is_hiring: true,
    industries: ['Data Annotation', 'AI Infrastructure', 'Machine Learning'],
    perks: ['Cutting-edge Tech', 'Great Benefits', 'Career Growth'],
  },
  {
    id: '4',
    slug: 'outlier',
    name: 'Outlier',
    description: 'AI training and evaluation platform helping companies build better AI models through human feedback.',
    logo_url: null,
    website_url: 'https://outlier.ai',
    is_verified: true,
    is_featured: false,
    founded_year: 2019,
    headquarters: 'New York, NY',
    company_size: '100-500',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    job_count: 28,
    rating: 4.5,
    review_count: 134,
    is_hiring: true,
    industries: ['AI Training', 'Human Feedback', 'Evaluation'],
    perks: ['Flexible Schedule', 'Remote Work', 'Learning Opportunities'],
  },
  {
    id: '5',
    slug: 'alignerr',
    name: 'Alignerr',
    description: 'AI alignment and safety research company focused on building safe and aligned artificial intelligence systems.',
    logo_url: null,
    website_url: 'https://alignerr.ai',
    is_verified: true,
    is_featured: false,
    founded_year: 2021,
    headquarters: 'London, UK',
    company_size: '50-100',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    job_count: 15,
    rating: 4.9,
    review_count: 78,
    is_hiring: true,
    industries: ['AI Safety', 'Research', 'Ethics'],
    perks: ['Research Focus', 'Impactful Work', 'Expert Team'],
  },
  {
    id: '6',
    slug: 'micro1',
    name: 'Micro1',
    description: 'Micro-tasking and data annotation platform enabling flexible work opportunities for AI training.',
    logo_url: null,
    website_url: 'https://micro1.ai',
    is_verified: true,
    is_featured: false,
    founded_year: 2020,
    headquarters: 'Berlin, Germany',
    company_size: '50-100',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    job_count: 22,
    rating: 4.3,
    review_count: 98,
    is_hiring: true,
    industries: ['Data Annotation', 'Micro-tasking', 'AI Training'],
    perks: ['Flexible Hours', 'Easy Start', 'Quick Payments'],
  },
];

// Filter options
const INDUSTRIES = [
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

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured First' },
  { value: 'jobs', label: 'Most Jobs' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest Added' },
  { value: 'name', label: 'Name A-Z' },
];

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
}: CompanyListProps) => {
  const [companies, setCompanies] = useState<any[]>(initialCompanies || MOCK_COMPANIES);
  const [loading, setLoading] = useState<boolean>(initialLoading);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(initialViewMode);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [savedState, setSavedState] = useState<Set<string>>(savedCompanies);

  const { toast } = useToast();

  // Filter companies
  const filteredCompanies = companies.filter((company: any) => {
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
  const sortedCompanies = [...filteredCompanies].sort((a: any, b: any) => {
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
        toast.addSuccess('Company removed from saved');
      } else {
        newSet.add(companyId);
        toast.addSuccess('Company saved successfully');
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
              onChange={(e) => setSearchQuery(e.target.value)}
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
              onChange={(e) => setSortBy(e.target.value)}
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
            {INDUSTRIES.map((industry) => (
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
          {displayCompanies.map((company: any, index: number) => (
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