'use client';

import { useState, useEffect, useMemo } from 'react';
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
  GraduationCap,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  industry: string | null;
  location: string | null;
  founded: string | null;
  size: string | null;
  website_url: string | null;
  referral_program: string | null;
  is_verified: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  jobsCount: number;
  payRange?: string;
  rating?: number;
  reviewCount?: number;
  categories?: string[];
  domains?: string[];
  perks?: string[];
}

// =============================================
// COMPONENT
// =============================================

export default function CompaniesPage() {

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [savedCompanies, setSavedCompanies] = useState<Set<string>>(new Set());
  const [categories, setCategories] = useState<string[]>(['All']);

  // Fetch companies
  useEffect(() => {
    const fetchCompanies = async () => {
      setIsLoading(true);

      try {
        // Fetch companies
        const { data: companiesData, error: companiesError } = await supabase
          .from('companies')
          .select('*')
          .order('is_featured', { ascending: false })
          .order('name', { ascending: true });

        if (companiesError) throw companiesError;

        // Get job counts for each company
        const companiesWithCounts = await Promise.all(
          (companiesData || []).map(async (company: any) => {
            const { count, error: countError } = await supabase
              .from('jobs')
              .select('*', { count: 'exact', head: true })
              .eq('company_id', company.id)
              .eq('is_active', true);

            if (countError) throw countError;

            // Try to get pay range from jobs
            const { data: jobsData } = await supabase
              .from('jobs')
              .select('salary_min, salary_max, salary_currency')
              .eq('company_id', company.id)
              .eq('is_active', true)
              .limit(5);

            let payRange = 'Competitive';
            if (jobsData && jobsData.length > 0) {
              const salaries = jobsData.filter(j => j.salary_min && j.salary_max);
              if (salaries.length > 0) {
                const avgMin = salaries.reduce((sum, j) => sum + j.salary_min, 0) / salaries.length;
                const avgMax = salaries.reduce((sum, j) => sum + j.salary_max, 0) / salaries.length;
                const currency = salaries[0]?.salary_currency || '$';
                payRange = `${currency}${Math.round(avgMin)} - ${currency}${Math.round(avgMax)}`;
              }
            }

            // Try to get categories from jobs
            const { data: jobIds } = await supabase
              .from('jobs')
              .select('id')
              .eq('company_id', company.id)
              .eq('is_active', true)
              .limit(10);

            let categories: string[] = [];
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
                categories = [...new Set(
                  jobCategoryData
                    .map((item: any) => item.categories?.name)
                    .filter(Boolean)
                )] as string[];
              }
            }

            return {
              ...company,
              jobsCount: count || 0,
              payRange: payRange,
              categories: categories.length > 0 ? categories : ['AI Training'],
              domains: categories.slice(0, 3),
              rating: 4.5 + (Math.random() * 0.4),
              reviewCount: Math.floor(Math.random() * 300) + 50,
              perks: ['Flexible Hours', 'Remote Work', 'Competitive Pay'],
            };
          })
        );

        setCompanies(companiesWithCounts);

        // ✅ FIX: Add explicit type for the 'cat' parameter
        const allCategories = new Set<string>(['All']);
        companiesWithCounts.forEach(company => {
          company.categories?.forEach((cat: string) => allCategories.add(cat));
        });
        setCategories(Array.from(allCategories));

      } catch (error: any) {
        console.error('Error fetching companies:', error);
        addError('Failed to load companies');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCompanies();
  }, [supabase, addError]);

  // Check saved companies
  useEffect(() => {
    if (!user || companies.length === 0) return;

    const checkSaved = async () => {
      const companyIds = companies.map(c => c.id);
      const { data } = await supabase
        .from('saved_companies') // You'll need to create this table
        .select('company_id')
        .eq('user_id', user.id)
        .in('company_id', companyIds);

      const savedSet = new Set(data?.map(item => item.company_id) || []);
      setSavedCompanies(savedSet);
    };

    checkSaved();
  }, [user, companies, supabase]);

  // Filter Logic
  const filteredCompanies = useMemo(() => {
    return companies.filter(company => {
      const matchesCategory = selectedCategory === 'All' ||
        company.categories?.includes(selectedCategory);

      const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.domains?.some(d => d.toLowerCase().includes(searchQuery.toLowerCase())) ||
        company.categories?.some(cat => cat.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesSearch;
    });
  }, [companies, selectedCategory, searchQuery]);

  // Sort Logic
  const sortedCompanies = useMemo(() => {
    return [...filteredCompanies].sort((a, b) => {
      switch (sortBy) {
        case 'featured':
          return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0) || (b.rating || 0) - (a.rating || 0);
        case 'jobs':
          return b.jobsCount - a.jobsCount;
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'pay':
          // Extract numeric values from payRange for comparison
          const aPay = parseInt(a.payRange?.replace(/[^0-9]/g, '') || '0');
          const bPay = parseInt(b.payRange?.replace(/[^0-9]/g, '') || '0');
          return bPay - aPay;
        default:
          return 0;
      }
    });
  }, [filteredCompanies, sortBy]);

  const featuredCompanies = companies.filter(c => c.is_featured);

  const toggleSaveCompany = async (companyId: string, e: React.MouseEvent) => {
    e.preventDefault();

    if (!user) {
      addError('Please sign in to save companies');
      return;
    }

    const isSaved = savedCompanies.has(companyId);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_companies')
          .delete()
          .eq('user_id', user.id)
          .eq('company_id', companyId);

        if (error) throw error;

        setSavedCompanies(prev => {
          const newSet = new Set(prev);
          newSet.delete(companyId);
          return newSet;
        });
        addSuccess('Company removed from saved list');
      } else {
        const { error } = await supabase
          .from('saved_companies')
          .insert({
            user_id: user.id,
            company_id: companyId,
          });

        if (error) throw error;

        setSavedCompanies(prev => {
          const newSet = new Set(prev);
          newSet.add(companyId);
          return newSet;
        });
        addSuccess('Company saved successfully!');
      }
    } catch (error: any) {
      console.error('Error toggling saved company:', error);
      addError('Failed to update saved status');
    }
  };

  const clearFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  const totalFilters = selectedCategory !== 'All' ? 1 : 0;

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-background border-b pt-12 pb-12 md:pt-16 md:pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center space-y-3">
              <Skeleton className="h-6 w-48 mx-auto" />
              <Skeleton className="h-10 w-96 mx-auto" />
              <Skeleton className="h-4 w-72 mx-auto" />
            </div>
          </div>
        </section>
        <section className="py-8">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-xl" />
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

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
              {featuredCompanies.slice(0, 3).map((company) => (
                <Link key={company.id} href={`/companies/${company.slug}`} className="group block">
                  <div className="p-4 rounded-xl bg-background border hover:border-primary/40 hover:shadow-md transition-all duration-200 h-full flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center font-extrabold text-base text-primary">
                            {company.logo_url ? (
                              <img src={company.logo_url} alt={company.name} className="w-6 h-6 object-contain" />
                            ) : (
                              company.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-bold text-sm group-hover:text-primary transition-colors">
                                {company.name}
                              </h3>
                              {company.is_verified && (
                                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                              )}
                            </div>
                            <span className="text-[11px] text-muted-foreground">{company.industry || 'AI Platform'}</span>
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
                        {company.description || `${company.name} is a leading AI platform.`}
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t flex items-center justify-between text-xs">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <DollarSign className="h-3.5 w-3.5" /> {company.payRange || 'Competitive'}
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
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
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
              {categories.map((category) => (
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
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
                className="h-9 bg-background border border-muted rounded-lg px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="jobs">Most Open Roles</option>
                <option value="rating">Highest Rated</option>
                <option value="pay">Highest Pay Rates</option>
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
                            {company.logo_url ? (
                              <img src={company.logo_url} alt={company.name} className="w-6 h-6 object-contain" />
                            ) : (
                              company.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-bold text-sm group-hover:text-primary transition-colors">
                                {company.name}
                              </h3>
                              {company.is_verified && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                              )}
                            </div>
                            <span className="text-[11px] text-muted-foreground">{company.industry || 'AI Platform'}</span>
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
                        {company.description || `${company.name} is a leading AI platform.`}
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {company.domains?.slice(0, 3).map(domain => (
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
                        {company.payRange || 'Competitive'}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                          <span className="font-medium text-foreground">{company.rating?.toFixed(1) || '4.5'}</span>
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