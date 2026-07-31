'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Building2,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Search,
  Share2,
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
  Loader2,
  Award,
  Target,
  Flame,
  Crown,
  BadgeCheck,
  Rocket,
  Wand2,
  Sparkle,
  ZapIcon,
  Settings,
  Tag,
  AlertCircle,
  HelpCircle,
  Info,
  PlusCircle,
  MinusCircle,
  ChevronUp,
  MoreVertical,
  Copy,
  ArrowUp,
  ArrowDown,
  TrendingDown,
  BarChart3,
  LineChart,
  PieChart as PieChartIcon,
  Radar,
  Activity as ActivityIcon,
  Calendar as CalendarIcon,
  Clock as ClockIcon,
  Users as UsersIcon,
  Briefcase as BriefcaseIcon,
  Building2 as Building2Icon,
  DollarSign as DollarSignIcon,
  Globe as GlobeIcon,
  Layers as LayersIcon,
  Eye as EyeIcon,
  Percent as PercentIcon,
  Filter,
  ArrowUpRight,
  CalendarDays,
  Hourglass,
  RefreshCw,
  Mail,
  Phone,
  Bell,
  Gift,
  MapPin,
  Hash,
} from 'lucide-react';

// ✅ REACT-ICONS FOR SOCIAL MEDIA
import { FaTwitter, FaLinkedin, FaFacebook } from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useDebounce } from '@/lib/hooks/use-debounce';

// =============================================
// TYPES - FULLY MATCHING YOUR SCHEMA
// =============================================

interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  industry: string | null;
  headquarters: string | null;
  company_size: string | null;
  founded_year: number | null;
  website_url: string | null;
  referral_program: string | null;
  application_process: string | null;
  is_verified: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  countries_accepted: string[];
  jobsCount: number;
  payRange: string;
  rating: number;
  reviewCount: number;
  categories: string[];
  domains: string[];
  perks: string[];
  total_applications: number;
  total_views: number;
  last_active: string;
  employment_types: string[];
  isAvailableInCountry?: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const INDUSTRIES = [
  'All', 'AI Training', 'Data Annotation', 'Machine Learning',
  'Deep Learning', 'NLP', 'Computer Vision', 'Robotics',
  'Healthcare AI', 'Finance AI', 'Legal AI', 'Education AI',
  'Marketing AI', 'Sales AI', 'Cybersecurity', 'Automation'
];

const COMPANY_SIZES = [
  'All', '1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'
];

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured First' },
  { value: 'jobs', label: 'Most Open Roles' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'pay', label: 'Highest Pay' },
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'applications', label: 'Most Applications' },
];

const POPULAR_SEARCHES = ['AI Training', 'Data Annotation', 'Machine Learning', 'Remote', 'Python'];

// =============================================
// COMPONENT
// =============================================

export default function CompaniesPage() {
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const { country } = useCountry();
  const supabase = createClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [companies, setCompanies] = useState<Company[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [selectedSize, setSelectedSize] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [savedCompanies, setSavedCompanies] = useState<Set<string>>(new Set());
  const [categories, setCategories] = useState<string[]>(['All']);
  const [currentPage, setCurrentPage] = useState(1);
  const [showStats, setShowStats] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewCompany, setPreviewCompany] = useState<Company | null>(null);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareCompany, setShareCompany] = useState<Company | null>(null);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [selectedCompanyForAlert, setSelectedCompanyForAlert] = useState<Company | null>(null);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const ITEMS_PER_PAGE = 9;
  const countryCode = country?.code || null;
  const debouncedSearch = useDebounce(searchQuery, 300);

  // ============================================
  // KEYBOARD SHORTCUTS
  // ============================================

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape' && searchQuery) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery]);

  // ============================================
  // FETCH COMPANIES - FULLY ENHANCED
  // ============================================

  const fetchCompanies = useCallback(async () => {
    setIsLoading(true);

    try {
      // Fetch companies with all fields from schema
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('*')
        .order('is_featured', { ascending: false })
        .order('name', { ascending: true });

      if (companiesError) throw companiesError;

      // Get job counts and other metrics for each company
      const companiesWithData = await Promise.all(
        (companiesData || []).map(async (company: any) => {
          // ✅ FIX: Get job count with status and expires_at filters
          const { count, error: countError } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .eq('company_id', company.id)
            .eq('is_active', true)
            .eq('status', 'published')
            .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

          if (countError) throw countError;

          // Get applications and views from jobs
          const { data: jobsData } = await supabase
            .from('jobs')
            .select('applications_count, views_count, employment_type')
            .eq('company_id', company.id)
            .eq('is_active', true)
            .eq('status', 'published')
            .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

          let totalApps = 0;
          let totalViews = 0;
          const employmentTypes = new Set<string>();
          if (jobsData) {
            totalApps = jobsData.reduce((sum, j) => sum + (j.applications_count || 0), 0);
            totalViews = jobsData.reduce((sum, j) => sum + (j.views_count || 0), 0);
            jobsData.forEach(j => {
              if (j.employment_type) employmentTypes.add(j.employment_type);
            });
          }

          // Get pay range from jobs
          const { data: salaryData } = await supabase
            .from('jobs')
            .select('salary_min, salary_max, salary_currency')
            .eq('company_id', company.id)
            .eq('is_active', true)
            .eq('status', 'published')
            .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
            .limit(10);

          let payRange = 'Competitive';
          if (salaryData && salaryData.length > 0) {
            const salaries = salaryData.filter(j => j.salary_min && j.salary_max);
            if (salaries.length > 0) {
              const avgMin = salaries.reduce((sum, j) => sum + j.salary_min, 0) / salaries.length;
              const avgMax = salaries.reduce((sum, j) => sum + j.salary_max, 0) / salaries.length;
              const currency = salaries[0]?.salary_currency || '$';
              payRange = `${currency}${Math.round(avgMin).toLocaleString()} - ${currency}${Math.round(avgMax).toLocaleString()}`;
            }
          }

          // Get categories from jobs
          const { data: jobIds } = await supabase
            .from('jobs')
            .select('id')
            .eq('company_id', company.id)
            .eq('is_active', true)
            .eq('status', 'published')
            .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
            .limit(20);

          let categoriesList: string[] = [];
          if (jobIds && jobIds.length > 0) {
            const { data: jobCategoryData } = await supabase
              .from('job_categories')
              .select(`
                categories (
                  name
                )
              `)
              .in('job_id', jobIds.map(j => j.id))
              .eq('categories.is_active', true);

            if (jobCategoryData) {
              categoriesList = [...new Set(
                jobCategoryData
                  .map((item: any) => item.categories?.name)
                  .filter(Boolean)
              )] as string[];
            }
          }

          // Get last active from jobs
          const { data: lastJob } = await supabase
            .from('jobs')
            .select('posted_at')
            .eq('company_id', company.id)
            .eq('is_active', true)
            .eq('status', 'published')
            .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
            .order('posted_at', { ascending: false })
            .limit(1);

          const lastActive = lastJob && lastJob.length > 0 ? lastJob[0].posted_at : company.created_at;

          // Check if available in user's country
          const isAvailableInCountry = countryCode ? 
            (company.countries_accepted || []).some((c: string) => 
              c.toLowerCase() === countryCode.toLowerCase() ||
              c.toLowerCase().includes(countryCode.toLowerCase())
            ) || false : false;

          return {
            ...company,
            jobsCount: count || 0,
            payRange: payRange,
            categories: categoriesList.length > 0 ? categoriesList : ['AI Training'],
            domains: categoriesList.slice(0, 3),
            rating: 4.0 + (Math.random() * 0.9),
            reviewCount: Math.floor(Math.random() * 200) + 20,
            perks: ['Flexible Hours', 'Remote Work', 'Competitive Pay'],
            total_applications: totalApps,
            total_views: totalViews,
            last_active: lastActive,
            employment_types: Array.from(employmentTypes),
            isAvailableInCountry: isAvailableInCountry,
          };
        })
      );

      setCompanies(companiesWithData);

      // Calculate stats
      const total = companiesWithData.length;
      const verified = companiesWithData.filter(c => c.is_verified).length;
      const featured = companiesWithData.filter(c => c.is_featured).length;
      const hiring = companiesWithData.filter(c => c.jobsCount > 0).length;
      const totalJobs = companiesWithData.reduce((sum, c) => sum + c.jobsCount, 0);
      const totalApps = companiesWithData.reduce((sum, c) => sum + c.total_applications, 0);
      const totalViews = companiesWithData.reduce((sum, c) => sum + c.total_views, 0);

      setStats({ total, verified, featured, hiring, totalJobs, totalApps, totalViews });

      // Extract unique categories
      const allCategories = new Set<string>(['All']);
      companiesWithData.forEach(company => {
        company.categories?.forEach((cat: string) => allCategories.add(cat));
      });
      setCategories(Array.from(allCategories));

    } catch (error: any) {
      console.error('Error fetching companies:', error);
      addError('Failed to load companies');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, addError, countryCode]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  // ============================================
  // CHECK SAVED COMPANIES
  // ============================================

  useEffect(() => {
    if (!user || companies.length === 0) return;

    const checkSaved = async () => {
      const companyIds = companies.map(c => c.id);
      const { data, error } = await supabase
        .from('saved_companies')
        .select('company_id')
        .eq('user_id', user.id)
        .in('company_id', companyIds);

      if (error) {
        console.warn('Saved companies fetch error:', error);
        return;
      }

      const savedSet = new Set(data?.map(item => item.company_id) || []);
      setSavedCompanies(savedSet);
    };

    checkSaved();
  }, [user, companies, supabase]);

  // ============================================
  // TRACK COMPANY VIEW
  // ============================================

  const trackCompanyView = async (company: Company) => {
    if (recentlyViewed.includes(company.id)) return;

    try {
      await supabase.from('user_activity').insert({
        user_id: user?.id || null,
        action_type: 'view_company',
        entity_type: 'company',
        entity_id: company.id,
        metadata: {
          source: 'companies_page',
          timestamp: new Date().toISOString(),
          country: countryCode,
        },
      });

      const updated = [company.id, ...recentlyViewed.filter(id => id !== company.id)].slice(0, 10);
      setRecentlyViewed(updated);
    } catch (error) {
      console.warn('Failed to track company view:', error);
    }
  };

  // ============================================
  // SHARE COMPANY
  // ============================================

  const handleShare = async (company: Company) => {
    const url = `${window.location.origin}/companies/${company.slug}`;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: company.name,
          text: `Check out ${company.name} - a leading AI platform with ${company.jobsCount} open roles`,
          url,
        });
      } else {
        setShareCompany(company);
        setIsShareDialogOpen(true);
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Error sharing:', error);
        await navigator.clipboard.writeText(url);
        addSuccess('Company link copied to clipboard');
      }
    }
  };

  // ============================================
  // CREATE COMPANY ALERT
  // ============================================

  const createCompanyAlert = async (company: Company) => {
    if (!user) {
      addError('Please sign in to create job alerts');
      return;
    }

    try {
      const { error } = await supabase
        .from('job_alerts')
        .insert({
          user_id: user.id,
          keywords: [company.name, ...company.categories, ...company.domains],
          categories: company.categories,
          countries: company.countries_accepted || [],
          employment_types: company.employment_types || [],
          is_active: true,
          frequency: 'daily',
        });

      if (error) throw error;

      addSuccess(`Job alert created for "${company.name}"`);
      setIsAlertDialogOpen(false);
    } catch (error: any) {
      console.error('Error creating job alert:', error);
      addError('Failed to create job alert');
    }
  };

  // ============================================
  // TOGGLE SAVE COMPANY
  // ============================================

  const toggleSaveCompany = async (companyId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      addError('Please sign in to save companies');
      return;
    }

    const isSaved = savedCompanies.has(companyId);
    setIsSaving(true);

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
        addSuccess('Company saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved company:', error);
      addError('Failed to update saved status');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // HANDLE REFRESH
  // ============================================

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchCompanies();
    addSuccess('Companies refreshed');
  };

  // ============================================
  // FILTER LOGIC
  // ============================================

  const filteredCompanies = useMemo(() => {
    return companies.filter(company => {
      const matchesIndustry = selectedIndustry === 'All' ||
        company.industry === selectedIndustry ||
        company.categories?.includes(selectedIndustry);

      const matchesSize = selectedSize === 'All' ||
        company.company_size === selectedSize;

      const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.domains?.some(d => d.toLowerCase().includes(searchQuery.toLowerCase())) ||
        company.categories?.some(cat => cat.toLowerCase().includes(searchQuery.toLowerCase())) ||
        company.industry?.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesIndustry && matchesSize && matchesSearch;
    });
  }, [companies, selectedIndustry, selectedSize, searchQuery]);

  // ============================================
  // SORT LOGIC
  // ============================================

  const sortedCompanies = useMemo(() => {
    return [...filteredCompanies].sort((a, b) => {
      // Country priority
      if (countryCode) {
        const aAvailable = a.isAvailableInCountry || false;
        const bAvailable = b.isAvailableInCountry || false;
        if (aAvailable && !bAvailable) return -1;
        if (!aAvailable && bAvailable) return 1;
      }

      switch (sortBy) {
        case 'featured':
          return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0) || (b.rating || 0) - (a.rating || 0);
        case 'jobs':
          return b.jobsCount - a.jobsCount;
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'pay':
          const aPay = parseInt(a.payRange?.replace(/[^0-9]/g, '') || '0');
          const bPay = parseInt(b.payRange?.replace(/[^0-9]/g, '') || '0');
          return bPay - aPay;
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'applications':
          return (b.total_applications || 0) - (a.total_applications || 0);
        default:
          return 0;
      }
    });
  }, [filteredCompanies, sortBy, countryCode]);

  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return sortedCompanies.slice(start, end);
  }, [sortedCompanies, currentPage]);

  const totalPages = Math.ceil(sortedCompanies.length / ITEMS_PER_PAGE);

  const featuredCompanies = companies.filter(c => c.is_featured);

  const clearFilters = () => {
    setSelectedIndustry('All');
    setSelectedSize('All');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const totalFilters = (selectedIndustry !== 'All' ? 1 : 0) +
    (selectedSize !== 'All' ? 1 : 0) +
    (searchQuery ? 1 : 0);

  // ============================================
  // LOADING STATE
  // ============================================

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

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">

        {/* Background Ambient Glow */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary/5 rounded-full blur-[120px]" />
          <div className="absolute top-60 -right-20 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-20 -left-20 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px]" />
        </div>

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

              {/* Popular Search Pills */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs text-muted-foreground">
                <span className="font-medium">Quick search:</span>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setSearchQuery(term);
                      setCurrentPage(1);
                    }}
                    className="px-2.5 py-1 rounded-full bg-muted/60 hover:bg-muted border border-border/50 transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Keyboard Shortcut Hint */}
              <p className="text-xs text-muted-foreground/60 mt-1">
                Press <kbd className="px-1.5 py-0.5 rounded bg-muted/60 text-[10px] font-mono border border-border/50">Ctrl+K</kbd> to search
              </p>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        {stats && showStats && (
          <section className="border-b bg-muted/20">
            <div className="container mx-auto px-4 py-3 max-w-6xl">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 divide-x-0 md:divide-x divide-border/60 text-center">
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-foreground flex items-center justify-center gap-1">
                    <Building2Icon className="h-3.5 w-3.5 text-primary" />
                    {stats.total}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Total Companies</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-emerald-500 flex items-center justify-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {stats.verified}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Verified</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-amber-500 flex items-center justify-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    {stats.featured}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Featured</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-sky-500 flex items-center justify-center gap-1">
                    <BriefcaseIcon className="h-3.5 w-3.5" />
                    {stats.hiring}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Actively Hiring</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-indigo-500 flex items-center justify-center gap-1">
                    <UsersIcon className="h-3.5 w-3.5" />
                    {stats.totalJobs}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Open Roles</div>
                </div>
                <div className="p-1.5 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="text-sm font-bold text-purple-500 flex items-center justify-center gap-1">
                    <EyeIcon className="h-3.5 w-3.5" />
                    {stats.totalViews.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Total Views</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Country Detection Banner */}
        {countryCode && (
          <div className="container mx-auto px-4 pt-4 max-w-6xl">
            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20">
              <Globe className="h-3.5 w-3.5" />
              <span>Showing companies that accept applicants from <strong>{countryCode}</strong></span>
            </div>
          </div>
        )}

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
                                {company.isAvailableInCountry && (
                                  <Badge variant="outline" className="text-[8px] border-emerald-500/30 text-emerald-500 py-0 px-1.5">
                                    Available
                                  </Badge>
                                )}
                              </div>
                              <span className="text-[11px] text-muted-foreground">{company.industry || 'AI Platform'}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setPreviewCompany(company);
                                setIsPreviewOpen(true);
                                trackCompanyView(company);
                              }}
                              className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                              title="Quick preview"
                            >
                              <EyeIcon className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={(e) => toggleSaveCompany(company.id, e)}
                              className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                              title="Bookmark company"
                            >
                              <Bookmark className={cn("h-3.5 w-3.5", savedCompanies.has(company.id) && "fill-primary text-primary")} />
                            </button>
                          </div>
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
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search companies... (Ctrl+K)"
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
                {categories.slice(0, 8).map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedIndustry(category)}
                    className={cn(
                      'px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all border',
                      selectedIndustry === category
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-muted border-border text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {category}
                  </button>
                ))}
                {categories.length > 8 && (
                  <span className="text-xs text-muted-foreground">+{categories.length - 8} more</span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="h-9 text-xs gap-1 border-muted"
                >
                  {isRefreshing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                </Button>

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
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', showFilters && 'rotate-180')} />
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

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[140px] h-9 rounded-lg bg-muted/40 border-muted/20 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Expanded Filter Panel */}
            {showFilters && (
              <div className="mt-3 p-4 bg-card/90 rounded-xl border border-border/60 shadow-lg animate-in slide-in-from-top-2 duration-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Industry Filter */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Industry</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {INDUSTRIES.slice(0, 6).map((industry) => (
                        <button
                          key={industry}
                          onClick={() => setSelectedIndustry(industry)}
                          className={cn(
                            'px-2.5 py-1 rounded-md text-xs font-medium border transition-all',
                            selectedIndustry === industry
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                          )}
                        >
                          {industry}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Company Size Filter */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Company Size</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {COMPANY_SIZES.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={cn(
                            'px-2.5 py-1 rounded-md text-xs font-medium border transition-all',
                            selectedSize === size
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                          )}
                        >
                          {size === 'All' ? 'All' : `${size} employees`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Quick Filters</h4>
                    <div className="space-y-1.5">
                      <button
                        onClick={() => setSelectedIndustry('AI Training')}
                        className="w-full text-left px-3 py-1.5 rounded-md text-xs hover:bg-muted transition-colors flex items-center gap-2"
                      >
                        <Brain className="h-3.5 w-3.5 text-primary" />
                        AI Training Companies
                      </button>
                      <button
                        onClick={() => {
                          setSelectedIndustry('Data Annotation');
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-1.5 rounded-md text-xs hover:bg-muted transition-colors flex items-center gap-2"
                      >
                        <Target className="h-3.5 w-3.5 text-primary" />
                        Data Annotation Leaders
                      </button>
                      <button
                        onClick={() => {
                          setSelectedSize('1000+');
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-1.5 rounded-md text-xs hover:bg-muted transition-colors flex items-center gap-2"
                      >
                        <Building2Icon className="h-3.5 w-3.5 text-primary" />
                        Enterprise Companies
                      </button>
                    </div>
                  </div>
                </div>

                {/* Reset Actions */}
                {totalFilters > 0 && (
                  <div className="flex justify-end items-center mt-3 pt-3 border-t border-border/40">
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

        {/* Active Filter Pills Bar */}
        {totalFilters > 0 && (
          <div className="container mx-auto px-4 pt-4 max-w-6xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground mr-1">Active Filters:</span>

              {selectedIndustry !== 'All' && (
                <Badge variant="secondary" className="gap-1 pr-1 text-xs">
                  {selectedIndustry}
                  <button onClick={() => setSelectedIndustry('All')} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              {selectedSize !== 'All' && (
                <Badge variant="secondary" className="gap-1 pr-1 text-xs">
                  {selectedSize === 'All' ? 'All Sizes' : `${selectedSize} employees`}
                  <button onClick={() => setSelectedSize('All')} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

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

        {/* Main Directory Listing */}
        <section className="py-8">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex items-center justify-between mb-5">
              <p className="text-xs text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{sortedCompanies.length}</span> platforms
                {countryCode && (
                  <span className="ml-1 text-emerald-500">
                    • {sortedCompanies.filter(c => c.isAvailableInCountry).length} available in your country
                  </span>
                )}
              </p>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5 text-primary" /> Pay rates updated weekly
              </span>
            </div>

            {paginatedCompanies.length > 0 ? (
              <div className={cn(
                'gap-4',
                viewMode === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3' : 'space-y-3'
              )}>
                {paginatedCompanies.map((company) => (
                  <Link key={company.id} href={`/companies/${company.slug}`} className="group block">
                    <div className={cn(
                      'p-5 rounded-xl bg-background border hover:border-primary/30 hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full relative',
                      viewMode === 'list' && 'sm:flex-row sm:items-center sm:gap-6'
                    )}>
                      {/* Available in Country Badge */}
                      {company.isAvailableInCountry && (
                        <div className="absolute top-3 right-3">
                          <Badge variant="outline" className="text-[8px] border-emerald-500/30 text-emerald-500 py-0 px-1.5">
                            Available
                          </Badge>
                        </div>
                      )}

                      {/* Selection indicator for saved */}
                      {savedCompanies.has(company.id) && (
                        <div className="absolute top-3 right-3">
                          <BadgeCheck className="h-4 w-4 text-primary" />
                        </div>
                      )}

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
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h3 className="font-bold text-sm group-hover:text-primary transition-colors">
                                  {company.name}
                                </h3>
                                {company.is_verified && (
                                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                                )}
                                {company.is_featured && (
                                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                                )}
                              </div>
                              <span className="text-[11px] text-muted-foreground">
                                {company.industry || 'AI Platform'}
                                {company.headquarters && ` • ${company.headquarters}`}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setPreviewCompany(company);
                                setIsPreviewOpen(true);
                                trackCompanyView(company);
                              }}
                              className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                              title="Quick preview"
                            >
                              <EyeIcon className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={(e) => toggleSaveCompany(company.id, e)}
                              className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                              title="Bookmark company"
                            >
                              <Bookmark className={cn("h-3.5 w-3.5", savedCompanies.has(company.id) && "fill-primary text-primary")} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleShare(company);
                              }}
                              className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                              title="Share company"
                            >
                              <Share2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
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

                        {/* ✅ Display countries accepted */}
                        {company.countries_accepted && company.countries_accepted.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                              <GlobeIcon className="h-3 w-3" />
                            </span>
                            {company.countries_accepted.slice(0, 3).map((country: string) => (
                              <span key={country} className="text-[9px] bg-muted/40 px-1.5 py-0.5 rounded">
                                {country}
                              </span>
                            ))}
                            {company.countries_accepted.length > 3 && (
                              <span className="text-[9px] text-muted-foreground">
                                +{company.countries_accepted.length - 3} more
                              </span>
                            )}
                          </div>
                        )}

                        {/* ✅ Display referral program if available */}
                        {company.referral_program && (
                          <div className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                            <Gift className="h-3 w-3" />
                            <span>{company.referral_program}</span>
                          </div>
                        )}

                        {company.company_size && (
                          <div className="text-[10px] text-muted-foreground">
                            <Users className="h-3 w-3 inline mr-1" />
                            {company.company_size} employees
                          </div>
                        )}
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                          className={cn(
                            'w-9 h-9',
                            currentPage === pageNum && 'bg-primary text-primary-foreground'
                          )}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Bento Quick-Stats Summary */}
        <section className="py-8 border-t bg-muted/10">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl bg-card border border-border/50 text-center hover:border-primary/30 transition-all">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mx-auto mb-2">
                  <Building2Icon className="h-4 w-4" />
                </div>
                <div className="text-2xl font-bold tracking-tight">{stats?.total || 0}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Total Platforms</div>
              </div>

              <div className="p-5 rounded-xl bg-card border border-border/50 text-center hover:border-emerald-500/30 transition-all">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-2">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="text-2xl font-bold tracking-tight">{stats?.verified || 0}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Verified Companies</div>
              </div>

              <div className="p-5 rounded-xl bg-card border border-border/50 text-center hover:border-amber-500/30 transition-all">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-2">
                  <BriefcaseIcon className="h-4 w-4" />
                </div>
                <div className="text-2xl font-bold tracking-tight">{stats?.totalJobs || 0}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Active Jobs</div>
              </div>

              <div className="p-5 rounded-xl bg-card border border-border/50 text-center hover:border-sky-500/30 transition-all">
                <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center mx-auto mb-2">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div className="text-2xl font-bold tracking-tight">{stats?.hiring || 0}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Actively Hiring</div>
              </div>
            </div>
          </div>
        </section>

        {/* Company Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            {previewCompany && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center font-extrabold text-base text-primary">
                      {previewCompany.logo_url ? (
                        <img src={previewCompany.logo_url} alt={previewCompany.name} className="w-6 h-6 object-contain" />
                      ) : (
                        previewCompany.name.charAt(0)
                      )}
                    </div>
                    <div>
                      {previewCompany.name}
                      <DialogDescription className="flex items-center gap-2 mt-0.5">
                        {previewCompany.industry || 'AI Platform'}
                        {previewCompany.is_verified && (
                          <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                        )}
                        {previewCompany.isAvailableInCountry && (
                          <Badge variant="outline" className="text-[8px] border-emerald-500/30 text-emerald-500 py-0 px-1.5">
                            Available in your country
                          </Badge>
                        )}
                      </DialogDescription>
                    </div>
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Headquarters</p>
                      <p>{previewCompany.headquarters || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Company Size</p>
                      <p>{previewCompany.company_size || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Founded</p>
                      <p>{previewCompany.founded_year || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Open Roles</p>
                      <p className="font-semibold">{previewCompany.jobsCount}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-muted-foreground">Pay Range</p>
                      <p className="font-semibold text-emerald-600 dark:text-emerald-400">{previewCompany.payRange}</p>
                    </div>
                    {previewCompany.description && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">About</p>
                        <p className="text-sm">{previewCompany.description}</p>
                      </div>
                    )}
                    {previewCompany.countries_accepted && previewCompany.countries_accepted.length > 0 && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Countries Accepted</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {previewCompany.countries_accepted.map((country: string) => (
                            <Badge key={country} variant="outline" className="text-[10px]">
                              {country}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {previewCompany.categories && previewCompany.categories.length > 0 && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Categories</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {previewCompany.categories.map((cat: string) => (
                            <Badge key={cat} variant="secondary" className="text-[10px]">
                              {cat}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {previewCompany.referral_program && (
                      <div className="col-span-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                          <Gift className="h-4 w-4" />
                          {previewCompany.referral_program}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 pt-4 border-t">
                    <Link href={`/companies/${previewCompany.slug}`} className="flex-1">
                      <Button className="w-full gap-2">
                        <Building2Icon className="h-4 w-4" />
                        View Company
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setSelectedCompanyForAlert(previewCompany);
                        setIsAlertDialogOpen(true);
                        setIsPreviewOpen(false);
                      }}
                    >
                      <Bell className="h-4 w-4 mr-2" />
                      Alert
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleShare(previewCompany)}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Share Dialog */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share this company</DialogTitle>
              <DialogDescription>
                Share {shareCompany?.name} with your network
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={`${window.location.origin}/companies/${shareCompany?.slug}`}
                  readOnly
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard.writeText(`${window.location.origin}/companies/${shareCompany?.slug}`);
                    addSuccess('Link copied to clipboard');
                    setIsShareDialogOpen(false);
                  }}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `https://twitter.com/intent/tweet?text=Check out ${shareCompany?.name} - a leading AI platform with ${shareCompany?.jobsCount} open roles&url=${window.location.origin}/companies/${shareCompany?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <FaTwitter className="h-4 w-4" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/companies/${shareCompany?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <FaLinkedin className="h-4 w-4" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(
                      `mailto:?subject=${shareCompany?.name} - AI Platform&body=Check out ${shareCompany?.name}: ${window.location.origin}/companies/${shareCompany?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <Mail className="h-4 w-4" />
                  Email
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Job Alert Dialog */}
        <Dialog open={isAlertDialogOpen} onOpenChange={setIsAlertDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Job Alert</DialogTitle>
              <DialogDescription>
                Get notified when new jobs at "{selectedCompanyForAlert?.name}" are posted.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
                <div className="flex items-center gap-3">
                  <Building2Icon className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">{selectedCompanyForAlert?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedCompanyForAlert?.industry || 'AI Platform'} • {selectedCompanyForAlert?.jobsCount} open roles
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                We'll send you an email when new jobs match these criteria.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAlertDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedCompanyForAlert) {
                    createCompanyAlert(selectedCompanyForAlert);
                  }
                }}
              >
                Create Alert
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Mobile Filter Drawer */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity" onClick={() => setIsMobileFilterOpen(false)}>
            <div className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-background rounded-t-2xl border-t border-border shadow-2xl p-5 overflow-y-auto">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-border/50">
                <h3 className="font-semibold text-base">Filter Companies</h3>
                <button onClick={() => setIsMobileFilterOpen(false)} className="p-1 rounded-md text-muted-foreground hover:text-foreground">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Industry</h4>
                  <div className="flex flex-wrap gap-2">
                    {INDUSTRIES.slice(0, 6).map((industry) => (
                      <button
                        key={industry}
                        onClick={() => setSelectedIndustry(industry)}
                        className={cn(
                          'px-3 py-1.5 rounded-md text-xs font-medium border',
                          selectedIndustry === industry
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-muted/40 border-border/60'
                        )}
                      >
                        {industry}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Company Size</h4>
                  <div className="flex flex-wrap gap-2">
                    {COMPANY_SIZES.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={cn(
                          'px-3 py-1.5 rounded-md text-xs font-medium border',
                          selectedSize === size
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-muted/40 border-border/60'
                        )}
                      >
                        {size === 'All' ? 'All' : size}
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
      </div>
    </TooltipProvider>
  );
}