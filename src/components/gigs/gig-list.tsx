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
}

// Mock gig data
const MOCK_GIGS: Gig[] = [
  {
    id: '1',
    title: 'Legal Professionals: Interview on Day-to-Day Workflows',
    slug: 'legal-professionals-interview-workflows',
    company: 'Terac',
    companySlug: 'terac',
    description: 'Share your expertise as a legal professional. Participate in an interview about your day-to-day workflows and help train AI systems.',
    location: 'Remote',
    isRemote: true,
    payment: '~$350 per project',
    paymentMin: 300,
    paymentMax: 400,
    paymentCurrency: 'USD',
    paymentType: 'per-project',
    duration: '60-90 min',
    category: ['Legal', 'AI Training'],
    postedTime: '1h ago',
    postedAt: new Date(Date.now() - 3600000).toISOString(),
    views: 234,
    applications: 23,
    isFeatured: true,
    isUrgent: true,
    isNew: true,
    experienceLevel: 'senior',
    projectType: 'Interview',
    companyVerified: true,
  },
  {
    id: '2',
    title: 'CAD Engineers: Parametric Modeling and Modification Tasks',
    slug: 'cad-engineers-parametric-modeling',
    company: 'Terac',
    companySlug: 'terac',
    description: 'CAD engineers needed for parametric modeling and modification tasks. Help improve AI capabilities in engineering design.',
    location: 'Remote',
    isRemote: true,
    payment: '~$300 per project',
    paymentMin: 250,
    paymentMax: 350,
    paymentCurrency: 'USD',
    paymentType: 'per-project',
    duration: '120-180 min',
    category: ['STEM', 'Engineering'],
    postedTime: '2h ago',
    postedAt: new Date(Date.now() - 7200000).toISOString(),
    views: 189,
    applications: 32,
    isFeatured: true,
    isUrgent: false,
    isNew: true,
    experienceLevel: 'mid',
    projectType: 'Modeling',
    companyVerified: true,
  },
  {
    id: '3',
    title: 'Insurance Adjusters and Underwriters: Day-to-Day Workflows',
    slug: 'insurance-adjusters-underwriters-workflows',
    company: 'Terac',
    companySlug: 'terac',
    description: 'Insurance professionals needed to share insights about daily workflows. Help train AI systems for the insurance industry.',
    location: 'Remote',
    isRemote: true,
    payment: '~$300 per project',
    paymentMin: 250,
    paymentMax: 350,
    paymentCurrency: 'USD',
    paymentType: 'per-project',
    duration: '60-90 min',
    category: ['Finance', 'Insurance'],
    postedTime: '3h ago',
    postedAt: new Date(Date.now() - 10800000).toISOString(),
    views: 156,
    applications: 28,
    isFeatured: false,
    isUrgent: false,
    isNew: false,
    experienceLevel: 'mid',
    projectType: 'Interview',
    companyVerified: true,
  },
  {
    id: '4',
    title: 'US ENTs: Survey on Patient Care Pathways',
    slug: 'us-ents-survey-patient-care',
    company: 'Terac',
    companySlug: 'terac',
    description: 'US-based ENTs needed for a survey on patient care pathways. Help improve AI in healthcare diagnostics.',
    location: 'Remote',
    isRemote: true,
    payment: '~$300 per project',
    paymentMin: 250,
    paymentMax: 350,
    paymentCurrency: 'USD',
    paymentType: 'per-project',
    duration: '45-60 min',
    category: ['Healthcare', 'Medical'],
    postedTime: '4h ago',
    postedAt: new Date(Date.now() - 14400000).toISOString(),
    views: 134,
    applications: 22,
    isFeatured: false,
    isUrgent: false,
    isNew: false,
    experienceLevel: 'senior',
    projectType: 'Survey',
    companyVerified: true,
  },
  {
    id: '5',
    title: 'Influencer Marketing Professionals: Creator Discovery',
    slug: 'influencer-marketing-creator-discovery',
    company: 'Terac',
    companySlug: 'terac',
    description: 'Share your expertise in influencer marketing and creator discovery workflows. Help train AI for marketing applications.',
    location: 'Remote',
    isRemote: true,
    payment: '~$250 per project',
    paymentMin: 200,
    paymentMax: 300,
    paymentCurrency: 'USD',
    paymentType: 'per-project',
    duration: '45-60 min',
    category: ['Marketing', 'Business'],
    postedTime: '5h ago',
    postedAt: new Date(Date.now() - 18000000).toISOString(),
    views: 178,
    applications: 41,
    isFeatured: false,
    isUrgent: false,
    isNew: false,
    experienceLevel: 'mid',
    projectType: 'Interview',
    companyVerified: true,
  },
  {
    id: '6',
    title: 'Retail Investors: Interview on Personal Finance Management',
    slug: 'retail-investors-personal-finance',
    company: 'Terac',
    companySlug: 'terac',
    description: 'Retail investors needed for an interview on personal finance management. Help improve AI in financial advisory.',
    location: 'Remote',
    isRemote: true,
    payment: '~$250 per project',
    paymentMin: 200,
    paymentMax: 300,
    paymentCurrency: 'USD',
    paymentType: 'per-project',
    duration: '45-60 min',
    category: ['Finance', 'Investment'],
    postedTime: '6h ago',
    postedAt: new Date(Date.now() - 21600000).toISOString(),
    views: 145,
    applications: 34,
    isFeatured: false,
    isUrgent: false,
    isNew: false,
    experienceLevel: 'entry',
    projectType: 'Interview',
    companyVerified: true,
  },
];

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
}: GigListProps) => {
  const [gigs, setGigs] = useState<any[]>(initialGigs || MOCK_GIGS);
  const [loading, setLoading] = useState<boolean>(initialLoading);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(initialViewMode);
  const [sortBy, setSortBy] = useState<string>('newest');
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedProjectTypes, setSelectedProjectTypes] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [savedState, setSavedState] = useState<Set<string>>(savedGigs);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Fixed: Changed from Option 1 to Option 2 for better Vercel compatibility
  const { addSuccess, addError } = useToast(); // Option 2: Direct method destructuring

  // Filter gigs
  const filteredGigs = gigs.filter((gig: any) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        gig.title.toLowerCase().includes(query) ||
        gig.company.toLowerCase().includes(query) ||
        gig.description.toLowerCase().includes(query) ||
        gig.category?.some((cat: string) => cat.toLowerCase().includes(query));
      if (!matchesSearch) return false;
    }

    if (selectedCategories.length > 0) {
      if (!gig.category?.some((cat: string) => selectedCategories.includes(cat))) return false;
    }

    if (selectedProjectTypes.length > 0) {
      if (!gig.projectType || !selectedProjectTypes.includes(gig.projectType)) return false;
    }

    if (selectedExperience.length > 0) {
      if (!gig.experienceLevel || !selectedExperience.includes(gig.experienceLevel)) return false;
    }

    return true;
  });

  // Sort gigs
  const sortedGigs = [...filteredGigs].sort((a: any, b: any) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.postedAt || 0).getTime() - new Date(a.postedAt || 0).getTime();
      case 'payment-high':
        return (b.paymentMax || 0) - (a.paymentMax || 0);
      case 'payment-low':
        return (a.paymentMin || 0) - (b.paymentMin || 0);
      case 'popular':
        return (b.views || 0) - (a.views || 0);
      case 'duration-short':
        return (a.duration?.length || 0) - (b.duration?.length || 0);
      default:
        return 0;
    }
  });

  const displayGigs = limit ? sortedGigs.slice(0, limit) : sortedGigs;

  const loadMoreGigs = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);

    await new Promise(resolve => setTimeout(resolve, 1000));

    const newGigs = generateMockGigs(3);
    setGigs((prev: any[]) => [...prev, ...newGigs]);
    setPage((prev: number) => prev + 1);

    if (page >= 3) {
      setHasMore(false);
    }

    setLoadingMore(false);
  }, [page, hasMore, loadingMore]);

  useEffect(() => {
    if (!loadMoreRef.current || !hasMore || loading || loadingMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMoreGigs();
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
  }, [hasMore, loading, loadingMore, loadMoreGigs]);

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
        // Fixed: Using Option 2 direct method
        addSuccess('Gig removed from saved'); // Option 2
      } else {
        newSet.add(gigId);
        // Fixed: Using Option 2 direct method
        addSuccess('Gig saved successfully'); // Option 2
      }
      return newSet;
    });
    onSave?.(gigId);
  };

  const totalFilters = selectedCategories.length + selectedProjectTypes.length + selectedExperience.length;

  const generateMockGigs = (count: number): Gig[] => {
    const titles = [
      'Software Engineering - Research & Evaluation',
      'AI Quality Analyst - Personalization',
      'Bilingual Writer - German (Germany)',
      'Data Annotation - Image Labeling',
      'Audio Transcription - Medical Records',
      'Video Analysis - Sports Events',
    ];
    const companies = ['Terac', 'Mercor', 'Turing', 'Scale AI', 'Outlier'];
    const categories = ['Technology', 'AI Training', 'Data Annotation', 'Software Engineering', 'Healthcare'];
    const projectTypes = ['Interview', 'Survey', 'Modeling', 'Walkthrough', 'Diary Study'];

    return Array.from({ length: count }, (_, i) => ({
      id: `gig-${Date.now()}-${i}`,
      title: titles[i % titles.length],
      slug: titles[i % titles.length].toLowerCase().replace(/\s+/g, '-'),
      company: companies[i % companies.length],
      companySlug: companies[i % companies.length].toLowerCase().replace(/\s+/g, '-'),
      description: 'Join this research study and help train AI systems with your expertise.',
      location: 'Remote',
      isRemote: true,
      payment: `~$${250 + Math.floor(Math.random() * 150)} per project`,
      paymentMin: 200 + Math.floor(Math.random() * 100),
      paymentMax: 300 + Math.floor(Math.random() * 150),
      paymentCurrency: 'USD',
      paymentType: 'per-project',
      duration: `${45 + Math.floor(Math.random() * 60)} min`,
      category: [categories[i % categories.length], 'AI Training'],
      postedTime: `${1 + Math.floor(Math.random() * 12)}h ago`,
      postedAt: new Date(Date.now() - (1 + Math.random() * 12) * 3600000).toISOString(),
      views: 50 + Math.floor(Math.random() * 200),
      applications: 5 + Math.floor(Math.random() * 30),
      isFeatured: false,
      isUrgent: false,
      isNew: true,
      experienceLevel: ['entry', 'mid', 'senior'][i % 3] as any,
      projectType: projectTypes[i % projectTypes.length],
      companyVerified: true,
    }));
  };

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
            Showing <span className="font-bold text-foreground">{displayGigs.length}</span> gigs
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
          {displayGigs.map((gig: any, index: number) => (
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