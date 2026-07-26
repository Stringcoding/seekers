'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Search,
  ChevronDown,
  Sparkles,
  Zap,
  X,
  Star,
  SlidersHorizontal,
  Bookmark,
  Users,
  Briefcase,
  Globe,
  LayoutGrid,
  List,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  ExternalLink,
  ShieldCheck,
  Brain,
  Code,
  GraduationCap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';

// Enhanced Mock Companies Data for AI Seeker
const COMPANIES = [
  {
    id: '1',
    name: 'Mercor',
    slug: 'mercor',
    logo: 'M',
    description: 'AI talent matching platform connecting specialized software engineers, researchers, and domain experts with top AI labs.',
    industry: 'AI Recruitment & Matching',
    location: 'Remote (Global)',
    founded: '2023',
    size: '100-500',
    website: 'https://mercor.com',
    jobsCount: 64,
    payRange: '$40 - $120/hr',
    rating: 4.9,
    reviewCount: 310,
    isVerified: true,
    isFeatured: true,
    isHiring: true,
    categories: ['AI Training', 'Software Engineering', 'Machine Learning'],
    domains: ['Coding', 'STEM', 'LLM Fine-tuning'],
    perks: ['Weekly Payouts', 'Async Work', 'High Hourly Rates'],
  },
  {
    id: '2',
    name: 'Scale AI',
    slug: 'scale-ai',
    logo: 'S',
    description: 'Frontier AI infrastructure provider supplying high-quality human evaluation, red teaming, and RLHF data to enterprise LLM labs.',
    industry: 'Data Infrastructure',
    location: 'Remote (Global)',
    founded: '2016',
    size: '1000-5000',
    website: 'https://scale.com',
    jobsCount: 82,
    payRange: '$35 - $90/hr',
    rating: 4.7,
    reviewCount: 520,
    isVerified: true,
    isFeatured: true,
    isHiring: true,
    categories: ['Data Annotation', 'AI Safety', 'Machine Learning'],
    domains: ['Red Teaming', 'RLHF', 'Multimodal'],
    perks: ['Consistent Workload', 'Global Community', 'Direct Support'],
  },
  {
    id: '3',
    name: 'Outlier AI',
    slug: 'outlier',
    logo: 'O',
    description: 'Platform connecting subject matter experts in physics, math, law, and literature to train next-generation generative AI models.',
    industry: 'AI RLHF & Training',
    location: 'Remote',
    founded: '2023',
    size: '500-1000',
    website: 'https://outlier.ai',
    jobsCount: 45,
    payRange: '$30 - $75/hr',
    rating: 4.5,
    reviewCount: 412,
    isVerified: true,
    isFeatured: true,
    isHiring: true,
    categories: ['AI Training', 'Human Feedback'],
    domains: ['Mathematics', 'Humanities', 'Reasoning'],
    perks: ['Flexible Hours', 'Self-Paced', 'Domain Specialization'],
  },
  {
    id: '4',
    name: 'DataAnnotation.tech',
    slug: 'dataannotation',
    logo: 'D',
    description: 'Direct AI training network offering continuous work projects in coding, creative writing, and logical evaluation.',
    industry: 'AI Evaluation',
    location: 'Remote (Select Countries)',
    founded: '2020',
    size: '1000-5000',
    website: 'https://dataannotation.tech',
    jobsCount: 29,
    payRange: '$20 - $45/hr',
    rating: 4.6,
    reviewCount: 380,
    isVerified: true,
    isFeatured: false,
    isHiring: true,
    categories: ['Data Annotation', 'AI Training'],
    domains: ['Python/C++', 'Creative Writing', 'Fact-Checking'],
    perks: ['Reliable Payouts', 'Unlimited Hours', 'Instant Qualification'],
  },
  {
    id: '5',
    name: 'Alignerr',
    slug: 'alignerr',
    logo: 'A',
    description: 'Specialized AI alignment collective focused on technical safety, ethics auditing, and complex reasoning benchmarks.',
    industry: 'AI Safety & Research',
    location: 'Remote',
    founded: '2024',
    size: '50-200',
    website: 'https://alignerr.com',
    jobsCount: 18,
    payRange: '$45 - $100/hr',
    rating: 4.8,
    reviewCount: 94,
    isVerified: true,
    isFeatured: false,
    isHiring: true,
    categories: ['AI Safety', 'Research'],
    domains: ['Model Auditing', 'Ethics', 'STEM PhDs'],
    perks: ['High Impact Work', 'Expert Cohorts', 'Competitive Pay'],
  },
  {
    id: '6',
    name: 'Turing',
    slug: 'turing',
    logo: 'T',
    description: 'AI-powered talent cloud matching senior engineers and technical specialists with LLM development roles.',
    industry: 'AI Development',
    location: 'Remote (Global)',
    founded: '2018',
    size: '1000-5000',
    website: 'https://turing.com',
    jobsCount: 38,
    payRange: '$40 - $110/hr',
    rating: 4.6,
    reviewCount: 260,
    isVerified: true,
    isFeatured: false,
    isHiring: true,
    categories: ['AI Development', 'Software Engineering'],
    domains: ['Full-Stack', 'Python', 'MLOps'],
    perks: ['Long-term Contracts', 'Dedicated Managers', 'Global Pay'],
  }
];

// Category filter list
const CATEGORIES = [
  'All',
  'AI Training',
  'Data Annotation',
  'AI Development',
  'AI Safety',
  'Software Engineering',
  'Research',
];

// Sort Options
const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured First' },
  { value: 'jobs', label: 'Most Open Roles' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'pay', label: 'Highest Pay Rates' },
];

export default function CompaniesPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [savedCompanies, setSavedCompanies] = useState<Set<string>>(new Set());

  // Filter Logic
  const filteredCompanies = COMPANIES.filter(company => {
    const matchesCategory = selectedCategory === 'All' ||
      company.categories.includes(selectedCategory) ||
      company.industry === selectedCategory;

    const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.domains.some(d => d.toLowerCase().includes(searchQuery.toLowerCase())) ||
      company.categories.some(cat => cat.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  // Sort Logic
  const sortedCompanies = [...filteredCompanies].sort((a, b) => {
    switch (sortBy) {
      case 'featured':
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) || b.rating - a.rating;
      case 'jobs':
        return b.jobsCount - a.jobsCount;
      case 'rating':
        return b.rating - a.rating;
      default:
        return 0;
    }
  });

  const featuredCompanies = COMPANIES.filter(c => c.isFeatured);

  const toggleSaveCompany = (companyId: string, e: React.MouseEvent) => {
    e.preventDefault();
    setSavedCompanies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(companyId)) {
        newSet.delete(companyId);
      } else {
        newSet.add(companyId);
      }
      return newSet;
    });
  };

  const clearFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  const totalFilters = selectedCategory !== 'All' ? 1 : 0;

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Hero Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-background border-b pt-12 pb-12 md:pt-16 md:pb-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center space-y-3">
            <Badge variant="outline" className="px-3 py-1 bg-background/80 backdrop-blur-xs border-primary/20 text-primary rounded-full text-xs font-semibold">
              <Building2 className="h-3.5 w-3.5 mr-1.5" />
              Verified AI Platforms & Research Labs
            </Badge>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
              Where Frontier AI Models <br />
              <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-600 bg-clip-text text-transparent">
                Are Trained & Evaluated
              </span>
            </h1>

            <p className="text-muted-foreground text-xs sm:text-sm md:text-base leading-relaxed max-w-xl mx-auto">
              Compare pay rates, payout reliability, active open projects, and qualification standards across top AI platforms.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Employers Spotlight */}
      {featuredCompanies.length > 0 && (
        <section className="border-b py-8 bg-muted/20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-base font-bold tracking-tight">Top Industry Employers</h2>
              <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary">Verified Partners</Badge>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {featuredCompanies.map((company) => (
                <Link key={company.id} href={`/companies/${company.slug}`} className="group block">
                  <div className="p-4 rounded-xl bg-background border hover:border-primary/40 hover:shadow-md transition-all duration-200 h-full flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center font-extrabold text-base text-primary">
                            {company.logo}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-bold text-sm group-hover:text-primary transition-colors">
                                {company.name}
                              </h3>
                              {company.isVerified && (
                                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                              )}
                            </div>
                            <span className="text-[11px] text-muted-foreground">{company.industry}</span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => toggleSaveCompany(company.id, e)}
                          className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                          title="Bookmark company"
                        >
                          <Bookmark className={cn("h-4 w-4", savedCompanies.has(company.id) && "fill-primary text-primary")} />
                        </button>
                      </div>

                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {company.description}
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t flex items-center justify-between text-xs">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <DollarSign className="h-3.5 w-3.5" /> {company.payRange}
                      </span>
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Briefcase className="h-3 w-3" /> {company.jobsCount} open roles
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Toolbar: Search, Filters & View Mode */}
      <section className="sticky top-16 z-30 bg-background/95 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-3 max-w-6xl">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">

            {/* Search Bar */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by company, skill, or domain..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 h-9 text-xs bg-muted/40 border-muted rounded-lg focus-visible:ring-1 focus-visible:ring-primary"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto no-scrollbar py-0.5">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all border',
                    selectedCategory === category
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background hover:bg-muted border-border text-muted-foreground hover:text-foreground'
                  )}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="h-9 text-xs gap-1.5 border-muted"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filter
                {totalFilters > 0 && (
                  <Badge variant="default" className="ml-1 h-4 px-1.5 text-[10px] rounded-full">
                    {totalFilters}
                  </Badge>
                )}
              </Button>

              <div className="flex items-center border rounded-lg p-0.5 bg-muted/20">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn('p-1.5 rounded-md text-xs transition-colors', viewMode === 'grid' ? 'bg-background shadow-xs text-foreground' : 'text-muted-foreground hover:text-foreground')}
                  aria-label="Grid View"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn('p-1.5 rounded-md text-xs transition-colors', viewMode === 'list' ? 'bg-background shadow-xs text-foreground' : 'text-muted-foreground hover:text-foreground')}
                  aria-label="List View"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-9 bg-background border border-muted rounded-lg px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Main Directory Listing */}
      <section className="py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex items-center justify-between mb-5">
            <p className="text-xs text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{sortedCompanies.length}</span> platforms
            </p>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-primary" /> Pay rates updated weekly
            </span>
          </div>

          {sortedCompanies.length > 0 ? (
            <div className={cn(
              'gap-4',
              viewMode === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3' : 'space-y-3'
            )}>
              {sortedCompanies.map((company) => (
                <Link key={company.id} href={`/companies/${company.slug}`} className="group block">
                  <div className={cn(
                    'p-5 rounded-xl bg-background border hover:border-primary/30 hover:shadow-xs transition-all duration-200 flex flex-col justify-between h-full relative',
                    viewMode === 'list' && 'sm:flex-row sm:items-center sm:gap-6'
                  )}>
                    <div className="space-y-3 flex-1">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-muted border flex items-center justify-center font-bold text-sm text-foreground">
                            {company.logo}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-bold text-sm group-hover:text-primary transition-colors">
                                {company.name}
                              </h3>
                              {company.isVerified && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                              )}
                            </div>
                            <span className="text-[11px] text-muted-foreground">{company.industry}</span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => toggleSaveCompany(company.id, e)}
                          className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                        >
                          <Bookmark className={cn("h-3.5 w-3.5", savedCompanies.has(company.id) && "fill-primary text-primary")} />
                        </button>
                      </div>

                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {company.description}
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {company.domains.map(domain => (
                          <span key={domain} className="text-[10px] bg-muted/60 text-muted-foreground px-2 py-0.5 rounded-md font-medium">
                            {domain}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className={cn(
                      'flex items-center justify-between pt-3 mt-3 border-t text-[11px] text-muted-foreground',
                      viewMode === 'list' && 'sm:border-t-0 sm:pt-0 sm:mt-0 sm:w-56 sm:flex-col sm:items-end sm:justify-center sm:gap-1.5'
                    )}>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {company.payRange}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                          <span className="font-medium text-foreground">{company.rating}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3 text-muted-foreground" />
                          <span className="font-medium text-foreground">{company.jobsCount}</span> open roles
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-16 border rounded-xl bg-muted/10 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <Building2 className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold">No companies found</h3>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                Try searching for different keywords or reset your filters.
              </p>
              <Button variant="outline" size="sm" onClick={clearFilters} className="text-xs gap-1.5">
                <X className="h-3.5 w-3.5" /> Reset Filters
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}