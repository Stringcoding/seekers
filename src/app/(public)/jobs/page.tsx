'use client';

import { useState, useMemo } from 'react';
import {
  Briefcase,
  Search,
  Grid3x3,
  List,
  ChevronDown,
  Sparkles,
  Clock,
  Zap,
  X,
  SlidersHorizontal,
  Flame,
  Globe,
  Sliders
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { JobCard } from '@/components/jobs/job-card';
import { cn } from '@/lib/utils/cn';

// Enhanced Mock job data
const MOCK_JOBS = [
  {
    id: '1',
    title: 'Software Engineering - Research & Evaluation Studies',
    slug: 'software-engineering-research-evaluation',
    company: 'Terac',
    companyLogo: '',
    location: 'Remote',
    salary: '~$350 per project',
    salaryMin: 300,
    salaryMax: 400,
    salaryCurrency: 'USD',
    salaryType: 'per-project' as const,
    postedAt: new Date().toISOString(),
    postedTime: 'Today',
    type: 'one-time-gig' as const,
    category: ['Software Engineering', 'AI Training'],
    isFeatured: true,
    isRemote: true,
    isUrgent: false,
    experienceLevel: 'mid' as const,
    views: 156,
    applicationCount: 23,
  },
  {
    id: '2',
    title: 'Finance - Research & Evaluation Studies',
    slug: 'finance-research-evaluation',
    company: 'Terac',
    companyLogo: '',
    location: 'Remote',
    salary: '~$350 per project',
    salaryMin: 300,
    salaryMax: 400,
    salaryCurrency: 'USD',
    salaryType: 'per-project' as const,
    postedAt: new Date().toISOString(),
    postedTime: 'Today',
    type: 'one-time-gig' as const,
    category: ['Finance', 'AI Training'],
    isFeatured: false,
    isRemote: true,
    isUrgent: false,
    experienceLevel: 'mid' as const,
    views: 89,
    applicationCount: 12,
  },
  {
    id: '3',
    title: 'Management Consultants - Research & Evaluation Studies',
    slug: 'management-consultants-research-evaluation',
    company: 'Terac',
    companyLogo: '',
    location: 'Remote',
    salary: '~$350 per project',
    salaryMin: 300,
    salaryMax: 400,
    salaryCurrency: 'USD',
    salaryType: 'per-project' as const,
    postedAt: new Date().toISOString(),
    postedTime: 'Today',
    type: 'one-time-gig' as const,
    category: ['Business', 'AI Training'],
    isFeatured: false,
    isRemote: true,
    isUrgent: false,
    experienceLevel: 'senior' as const,
    views: 67,
    applicationCount: 8,
  },
  {
    id: '4',
    title: 'AI Training Specialist - Contract',
    slug: 'ai-training-specialist-contract',
    company: 'Mercor',
    companyLogo: '',
    location: 'Remote',
    salary: '$45-65/hr',
    salaryMin: 45,
    salaryMax: 65,
    salaryCurrency: 'USD',
    salaryType: 'hourly' as const,
    postedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    postedTime: '2h ago',
    type: 'contract' as const,
    category: ['AI Training', 'Writing'],
    isFeatured: true,
    isRemote: true,
    isUrgent: true,
    experienceLevel: 'mid' as const,
    views: 234,
    applicationCount: 45,
  },
  {
    id: '5',
    title: 'Prompt Engineer - Full-Time',
    slug: 'prompt-engineer-full-time',
    company: 'Turing',
    companyLogo: '',
    location: 'Remote',
    salary: '$120-150k/yr',
    salaryMin: 120000,
    salaryMax: 150000,
    salaryCurrency: 'USD',
    salaryType: 'yearly' as const,
    postedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    postedTime: '5h ago',
    type: 'full-time' as const,
    category: ['Prompt Engineering', 'AI Training'],
    isFeatured: true,
    isRemote: true,
    isUrgent: false,
    experienceLevel: 'senior' as const,
    views: 312,
    applicationCount: 67,
  },
  {
    id: '6',
    title: 'Data Annotation Specialist - Part-Time',
    slug: 'data-annotation-specialist-part-time',
    company: 'Scale AI',
    companyLogo: '',
    location: 'Remote',
    salary: '$25-35/hr',
    salaryMin: 25,
    salaryMax: 35,
    salaryCurrency: 'USD',
    salaryType: 'hourly' as const,
    postedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    postedTime: '8h ago',
    type: 'part-time' as const,
    category: ['Data Annotation', 'AI Training'],
    isFeatured: false,
    isRemote: true,
    isUrgent: false,
    experienceLevel: 'entry' as const,
    views: 145,
    applicationCount: 34,
  },
  {
    id: '7',
    title: 'Machine Learning Engineer - Full-Time',
    slug: 'machine-learning-engineer-full-time',
    company: 'Outlier',
    companyLogo: '',
    location: 'Remote',
    salary: '$130-170k/yr',
    salaryMin: 130000,
    salaryMax: 170000,
    salaryCurrency: 'USD',
    salaryType: 'yearly' as const,
    postedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    postedTime: '12h ago',
    type: 'full-time' as const,
    category: ['Machine Learning', 'STEM'],
    isFeatured: true,
    isRemote: true,
    isUrgent: false,
    experienceLevel: 'senior' as const,
    views: 423,
    applicationCount: 89,
  },
  {
    id: '8',
    title: 'Bilingual Writer - Spanish (Spain)',
    slug: 'bilingual-writer-spanish',
    company: 'Mercor',
    companyLogo: '',
    location: 'Remote',
    salary: '$35-45/hr',
    salaryMin: 35,
    salaryMax: 45,
    salaryCurrency: 'USD',
    salaryType: 'hourly' as const,
    postedAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    postedTime: '18h ago',
    type: 'contract' as const,
    category: ['Writing', 'Languages'],
    isFeatured: false,
    isRemote: true,
    isUrgent: false,
    experienceLevel: 'mid' as const,
    views: 178,
    applicationCount: 41,
  },
  {
    id: '9',
    title: 'AI Quality Analyst - Personalization',
    slug: 'ai-quality-analyst-personalization',
    company: 'Turing',
    companyLogo: '',
    location: 'Remote',
    salary: '$20-30/hr',
    salaryMin: 20,
    salaryMax: 30,
    salaryCurrency: 'USD',
    salaryType: 'hourly' as const,
    postedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    postedTime: '1d ago',
    type: 'contract' as const,
    category: ['AI Training', 'Data Annotation'],
    isFeatured: false,
    isRemote: true,
    isUrgent: false,
    experienceLevel: 'mid' as const,
    views: 98,
    applicationCount: 15,
  },
  {
    id: '10',
    title: 'Bilingual Writer - German (Germany)',
    slug: 'bilingual-writer-german',
    company: 'Mercor',
    companyLogo: '',
    location: 'Remote',
    salary: '$35-45/hr',
    salaryMin: 35,
    salaryMax: 45,
    salaryCurrency: 'USD',
    salaryType: 'hourly' as const,
    postedAt: new Date(Date.now() - 3600000 * 30).toISOString(),
    postedTime: '1d ago',
    type: 'contract' as const,
    category: ['Writing', 'Languages'],
    isFeatured: false,
    isRemote: true,
    isUrgent: false,
    experienceLevel: 'mid' as const,
    views: 134,
    applicationCount: 28,
  },
];

// Constants
const JOB_TYPES = [
  { value: 'contract', label: 'Contract' },
  { value: 'full-time', label: 'Full-Time' },
  { value: 'one-time-gig', label: 'One-Time Gig' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'freelance', label: 'Freelance' },
];

const CATEGORIES = [
  'AI Training', 'Software Engineering', 'Writing', 'Languages', 'STEM',
  'Data Annotation', 'Prompt Engineering', 'Finance', 'Business', 'Machine Learning'
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'salary-high', label: 'Salary: High to Low' },
  { value: 'salary-low', label: 'Salary: Low to High' },
  { value: 'popular', label: 'Most Popular' },
];

const POPULAR_SEARCHES = ['AI Training', 'Prompt Engineering', 'Mercor', 'Remote', 'Writing'];

export default function JobsPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [isRemoteOnly, setIsRemoteOnly] = useState(false);
  const [isUrgentOnly, setIsUrgentOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Filtered & Sorted jobs pipeline using useMemo
  const filteredJobs = useMemo(() => {
    return MOCK_JOBS.filter((job) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          job.title.toLowerCase().includes(query) ||
          job.company.toLowerCase().includes(query) ||
          job.category.some((cat) => cat.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // Quick Toggles
      if (isRemoteOnly && !job.isRemote) return false;
      if (isUrgentOnly && !job.isUrgent) return false;

      // Type filter
      if (selectedTypes.length > 0 && !selectedTypes.includes(job.type)) {
        return false;
      }

      // Category filter
      if (
        selectedCategories.length > 0 &&
        !job.category.some((cat) => selectedCategories.includes(cat))
      ) {
        return false;
      }

      // Experience filter
      if (
        selectedExperience.length > 0 &&
        (!job.experienceLevel || !selectedExperience.includes(job.experienceLevel))
      ) {
        return false;
      }

      return true;
    });
  }, [searchQuery, isRemoteOnly, isUrgentOnly, selectedTypes, selectedCategories, selectedExperience]);

  const sortedJobs = useMemo(() => {
    return [...filteredJobs].sort((a, b) => {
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
  }, [filteredJobs, sortBy]);

  const toggleFilter = (type: 'types' | 'categories' | 'experience', value: string) => {
    const handlers = {
      types: [selectedTypes, setSelectedTypes] as const,
      categories: [selectedCategories, setSelectedCategories] as const,
      experience: [selectedExperience, setSelectedExperience] as const,
    };

    const [state, setState] = handlers[type];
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
    setIsRemoteOnly(false);
    setIsUrgentOnly(false);
    setSearchQuery('');
  };

  const totalFilters =
    selectedTypes.length +
    selectedCategories.length +
    selectedExperience.length +
    (isRemoteOnly ? 1 : 0) +
    (isUrgentOnly ? 1 : 0);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      {/* Visual Ambient Background Effects */}
      <div className="pointer-events-none fixed inset-0 flex justify-center overflow-hidden">
        <div className="h-[400px] w-[600px] bg-gradient-to-tr from-primary/10 via-sky-500/10 to-purple-500/10 blur-[120px] rounded-full opacity-60 dark:opacity-30" />
      </div>

      {/* Hero Header Section */}
      <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-primary/5 via-transparent to-background pt-12 pb-16">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <Badge variant="outline" className="px-3 py-1 rounded-full border-primary/30 bg-primary/10 text-primary text-xs font-medium inline-flex items-center gap-1.5 shadow-sm backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              {MOCK_JOBS.length}+ Active Opportunities
            </Badge>

            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight font-heading">
              Discover Next-Gen <span className="bg-gradient-to-r from-primary via-indigo-500 to-sky-500 bg-clip-text text-transparent">AI Roles</span>
            </h1>

            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              Explore curated remote positions in AI training, prompt engineering, data evaluation, and machine learning from leading global tech companies.
            </p>

            {/* Popular Search Pills */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium">Trending:</span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  onClick={() => setSearchQuery(term)}
                  className="px-2.5 py-1 rounded-full bg-muted/60 hover:bg-muted border border-border/50 transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Search & Control Bar */}
      <section className="sticky top-14 z-30 bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-xs">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Search Input Box */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by job title, company, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 h-10 bg-muted/40 border-border/60 focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all rounded-xl text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Desktop Action Controls */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
              {/* Quick Filter Chips (Desktop) */}
              <div className="hidden lg:flex items-center gap-1.5 border-r border-border/60 pr-2 mr-1">
                <Button
                  variant={isRemoteOnly ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setIsRemoteOnly(!isRemoteOnly)}
                  className="h-9 text-xs rounded-lg gap-1.5"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Remote
                </Button>
                <Button
                  variant={isUrgentOnly ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setIsUrgentOnly(!isUrgentOnly)}
                  className="h-9 text-xs rounded-lg gap-1.5"
                >
                  <Flame className="h-3.5 w-3.5 text-amber-500" />
                  Urgent
                </Button>
              </div>

              {/* Advanced Filter Drawer Trigger */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilterOpen(!filterOpen)}
                className={cn('hidden md:flex h-9 gap-2 text-xs font-medium rounded-lg', filterOpen && 'bg-muted border-primary/40')}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
                {totalFilters > 0 && (
                  <Badge className="bg-primary text-primary-foreground h-4 w-4 p-0 flex items-center justify-center text-[10px] rounded-full">
                    {totalFilters}
                  </Badge>
                )}
                <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', filterOpen && 'rotate-180')} />
              </Button>

              {/* Mobile Filter Trigger */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsMobileFilterOpen(true)}
                className="md:hidden flex-1 h-9 gap-2 text-xs font-medium rounded-lg"
              >
                <Sliders className="h-3.5 w-3.5" />
                Filters
                {totalFilters > 0 && (
                  <Badge className="bg-primary text-primary-foreground h-4 w-4 p-0 flex items-center justify-center text-[10px] rounded-full">
                    {totalFilters}
                  </Badge>
                )}
              </Button>

              {/* Sort Dropdown */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-9 text-xs bg-muted/40 border border-border/60 rounded-lg px-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-0.5 bg-muted/50 p-0.5 rounded-lg border border-border/50">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-1.5 rounded-md text-muted-foreground transition-all',
                    viewMode === 'grid' && 'bg-background text-foreground shadow-xs'
                  )}
                  title="Grid view"
                >
                  <Grid3x3 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-1.5 rounded-md text-muted-foreground transition-all',
                    viewMode === 'list' && 'bg-background text-foreground shadow-xs'
                  )}
                  title="List view"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Expanded Filter Panel (Desktop Drawer) */}
          {filterOpen && (
            <div className="mt-3 pt-3 pb-2 border-t border-border/40 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Job Types */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Job Type</label>
                  <div className="flex flex-wrap gap-1.5">
                    {JOB_TYPES.map((type) => {
                      const isSelected = selectedTypes.includes(type.value);
                      return (
                        <button
                          key={type.value}
                          onClick={() => toggleFilter('types', type.value)}
                          className={cn(
                            'px-2.5 py-1 rounded-md text-xs font-medium transition-all border',
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-background hover:bg-muted border-border/60 text-muted-foreground'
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
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Categories</label>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => {
                      const isSelected = selectedCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          onClick={() => toggleFilter('categories', cat)}
                          className={cn(
                            'px-2.5 py-1 rounded-md text-xs font-medium transition-all border',
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-background hover:bg-muted border-border/60 text-muted-foreground'
                          )}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Experience Levels */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Experience Level</label>
                  <div className="flex flex-wrap gap-1.5">
                    {EXPERIENCE_LEVELS.map((level) => {
                      const isSelected = selectedExperience.includes(level.value);
                      return (
                        <button
                          key={level.value}
                          onClick={() => toggleFilter('experience', level.value)}
                          className={cn(
                            'px-2.5 py-1 rounded-md text-xs font-medium transition-all border',
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-background hover:bg-muted border-border/60 text-muted-foreground'
                          )}
                        >
                          {level.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {totalFilters > 0 && (
                <div className="flex justify-end pt-2 border-t border-border/30">
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-8 text-muted-foreground hover:text-foreground">
                    <X className="h-3 w-3 mr-1" /> Clear all filters
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Main Results Container */}
      <main className="container mx-auto px-4 py-8">
        {/* Active Filter Badges Bar */}
        {totalFilters > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mb-6 pb-2 border-b border-border/40">
            <span className="text-xs text-muted-foreground mr-1">Active filters:</span>
            {isRemoteOnly && (
              <Badge variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                Remote
                <X className="h-3 w-3 cursor-pointer" onClick={() => setIsRemoteOnly(false)} />
              </Badge>
            )}
            {isUrgentOnly && (
              <Badge variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                Urgent
                <X className="h-3 w-3 cursor-pointer" onClick={() => setIsUrgentOnly(false)} />
              </Badge>
            )}
            {selectedTypes.map((t) => (
              <Badge key={t} variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                {JOB_TYPES.find((item) => item.value === t)?.label || t}
                <X className="h-3 w-3 cursor-pointer" onClick={() => toggleFilter('types', t)} />
              </Badge>
            ))}
            {selectedCategories.map((c) => (
              <Badge key={c} variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                {c}
                <X className="h-3 w-3 cursor-pointer" onClick={() => toggleFilter('categories', c)} />
              </Badge>
            ))}
            {selectedExperience.map((e) => (
              <Badge key={e} variant="secondary" className="gap-1 text-xs py-0.5 rounded-md">
                {EXPERIENCE_LEVELS.find((item) => item.value === e)?.label || e}
                <X className="h-3 w-3 cursor-pointer" onClick={() => toggleFilter('experience', e)} />
              </Badge>
            ))}
            <button onClick={clearFilters} className="text-xs text-primary hover:underline ml-2 font-medium">
              Clear All
            </button>
          </div>
        )}

        {/* Results Counter Header */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{sortedJobs.length}</span> {sortedJobs.length === 1 ? 'position' : 'positions'} available
          </p>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>Updated hourly</span>
          </div>
        </div>

        {/* Job Listings Layout */}
        {sortedJobs.length > 0 ? (
          <div
            className={cn(
              'grid gap-4 transition-all duration-300',
              viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2' : 'grid-cols-1'
            )}
          >
            {sortedJobs.map((job) => (
              <JobCard key={job.id} job={job} viewMode={viewMode} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-20 rounded-2xl border border-dashed border-border/60 bg-muted/20 my-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
              <Briefcase className="h-8 w-8 text-muted-foreground/60" />
            </div>
            <h3 className="text-xl font-bold mb-2">No matching jobs found</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-6">
              We couldn't find any positions matching your search criteria. Try removing some filters or searching for something else.
            </p>
            <Button variant="outline" size="sm" onClick={clearFilters} className="gap-2 rounded-lg">
              <X className="h-4 w-4" />
              Reset All Filters
            </Button>
          </div>
        )}

        {/* Load More Button */}
        {sortedJobs.length > 0 && (
          <div className="text-center mt-12">
            <Button variant="outline" size="lg" className="gap-2 rounded-xl border-border/60 hover:bg-muted font-medium">
              <Zap className="h-4 w-4 text-primary" />
              Load More Opportunities
            </Button>
          </div>
        )}
      </main>

      {/* Mobile Drawer Filter */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-xs bg-background h-full p-5 overflow-y-auto flex flex-col justify-between animate-in slide-in-from-right duration-200">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-border/50 mb-4">
                <h3 className="font-bold text-lg">Filter Jobs</h3>
                <button onClick={() => setIsMobileFilterOpen(false)} className="p-1 rounded-md hover:bg-muted">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Toggles */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Quick Toggles</label>
                  <div className="flex flex-col gap-2">
                    <Button
                      variant={isRemoteOnly ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setIsRemoteOnly(!isRemoteOnly)}
                      className="justify-start gap-2"
                    >
                      <Globe className="h-4 w-4" /> Remote Only
                    </Button>
                    <Button
                      variant={isUrgentOnly ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setIsUrgentOnly(!isUrgentOnly)}
                      className="justify-start gap-2"
                    >
                      <Flame className="h-4 w-4 text-amber-500" /> Urgent Only
                    </Button>
                  </div>
                </div>

                {/* Job Types */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Job Type</label>
                  <div className="flex flex-wrap gap-1.5">
                    {JOB_TYPES.map((type) => (
                      <button
                        key={type.value}
                        onClick={() => toggleFilter('types', type.value)}
                        className={cn(
                          'px-2.5 py-1 rounded-md text-xs font-medium border',
                          selectedTypes.includes(type.value) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border/60'
                        )}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Categories</label>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => toggleFilter('categories', cat)}
                        className={cn(
                          'px-2.5 py-1 rounded-md text-xs font-medium border',
                          selectedCategories.includes(cat) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border/60'
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border/50 flex gap-2">
              <Button variant="outline" size="sm" onClick={clearFilters} className="flex-1">
                Clear All
              </Button>
              <Button size="sm" onClick={() => setIsMobileFilterOpen(false)} className="flex-1">
                Apply
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}