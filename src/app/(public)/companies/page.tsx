// src/app/(public)/companies/page.tsx

'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';

import {
  Building2,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Search,
  Share2,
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
import { getCountryName, getCountryFlag } from '@/lib/utils/country';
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
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { trackCountryView } from '@/lib/actions/analytics/track-country';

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
  headquarters: string | null;
  company_size: string | null;
  founded_year: number | null;
  website_url: string | null;
  referral_program: string | null;
  application_process: string | null;
  is_verified: boolean;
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
  { value: 'verified', label: 'Verified First' },
  { value: 'jobs', label: 'Most Open Roles' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'pay', label: 'Highest Pay' },
  { value: 'newest', label: 'Newest First' },
  { value: 'applications', label: 'Most Applications' },
];

const POPULAR_SEARCHES = ['AI Training', 'Data Annotation', 'Machine Learning', 'Remote', 'Python'];

// =============================================
// HELPERS
// =============================================

function buildCategoryMap(jobCategoryData: any[]): Record<string, string[]> {
  const map: Record<string, string[]> = {};

  if (!jobCategoryData) return map;

  for (const item of jobCategoryData) {
    const jobId = item.job_id;
    const categories = item.categories;

    if (Array.isArray(categories)) {
      for (const cat of categories) {
        const catName = cat?.name;
        if (catName) {
          if (!map[jobId]) map[jobId] = [];
          if (!map[jobId].includes(catName)) {
            map[jobId].push(catName);
          }
        }
      }
    } else if (categories && typeof categories === 'object') {
      const catName = (categories as any).name;
      if (catName) {
        if (!map[jobId]) map[jobId] = [];
        if (!map[jobId].includes(catName)) {
          map[jobId].push(catName);
        }
      }
    }
  }

  return map;
}

// =============================================
// ✅ MOVED OUTSIDE COMPONENT: CompanyLogo
// =============================================

interface CompanyLogoProps {
  company: Company;
  className?: string;
  logoErrors: Record<string, boolean>;
  onError: (companyId: string) => void;
}

function CompanyLogo({ company, className, logoErrors, onError }: CompanyLogoProps) {
  const hasError = logoErrors[company.id];

  if (company.logo_url && !hasError) {
    return (
      <div className="relative w-full h-full">
        <Image
          src={company.logo_url}
          alt={company.name}
          fill
          className={className || "object-cover"}
          sizes="(max-width: 48px) 48px, 48px"
          onError={() => onError(company.id)}
        />
      </div>
    );
  }

  return (
    <span className="text-lg font-bold">{company.name.charAt(0)}</span>
  );
}

// =============================================
// CONTENT COMPONENT
// =============================================

function CompaniesContent() {
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const { selectedCountry, isWorldwide: userIsWorldwide } = useCountry();
  const supabase = createClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const userCountry = userIsWorldwide ? 'WW' : selectedCountry;

  const [companies, setCompanies] = useState<Company[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('verified');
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
  const [logoErrors, setLogoErrors] = useState<Record<string, boolean>>({});

  // Refs
  const fetchedRef = useRef(false);

  const ITEMS_PER_PAGE = 9;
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
  // LOGO ERROR HANDLER
  // ============================================

  const handleLogoError = useCallback((companyId: string) => {
    setLogoErrors(prev => ({ ...prev, [companyId]: true }));
  }, []);

  // ============================================
  // FETCH COMPANIES - ✅ FIXED with setTimeout
  // ============================================

  const fetchCompanies = useCallback(async () => {
    setIsLoading(true);

    try {
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('*')
        .order('is_verified', { ascending: false })
        .order('name', { ascending: true });

      if (companiesError) throw companiesError;

      const companyIds = companiesData?.map(c => c.id) || [];

      // Fetch jobs for companies
      const { data: jobsData } = await supabase
        .from('jobs')
        .select('company_id, applications_count, views_count, employment_type, salary_min, salary_max, salary_currency, posted_at, is_worldwide, countries')
        .in('company_id', companyIds)
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

      // Get job counts
      const { data: jobCounts } = await supabase
        .from('jobs')
        .select('company_id', { count: 'exact' })
        .in('company_id', companyIds)
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

      // Get job IDs for categories
      const { data: jobIds } = await supabase
        .from('jobs')
        .select('id, company_id')
        .in('company_id', companyIds)
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

      let categoriesMap: Record<string, string[]> = {};
      if (jobIds && jobIds.length > 0) {
        const jobIdList = jobIds.map(j => j.id);
        const { data: jobCategoryData } = await supabase
          .from('job_categories')
          .select(`
            job_id,
            categories (
              name
            )
          `)
          .in('job_id', jobIdList)
          .eq('categories.is_active', true);

        if (jobCategoryData) {
          categoriesMap = buildCategoryMap(jobCategoryData);
        }
      }

      // Group jobs by company
      const jobsByCompany: Record<string, any[]> = {};
      if (jobsData) {
        jobsData.forEach(job => {
          if (!jobsByCompany[job.company_id]) jobsByCompany[job.company_id] = [];
          jobsByCompany[job.company_id].push(job);
        });
      }

      // Group job counts by company
      const jobCountsByCompany: Record<string, number> = {};
      if (jobCounts) {
        const counts = jobCounts.reduce((acc: Record<string, number>, job: any) => {
          acc[job.company_id] = (acc[job.company_id] || 0) + 1;
          return acc;
        }, {});
        Object.assign(jobCountsByCompany, counts);
      }

      const companiesWithData = (companiesData || []).map((company: any) => {
        const companyJobs = jobsByCompany[company.id] || [];

        let totalApps = 0;
        let totalViews = 0;
        const employmentTypes = new Set<string>();
        let payRange = 'Competitive';
        let lastActive = company.created_at;

        companyJobs.forEach(job => {
          totalApps += (job.applications_count || 0);
          totalViews += (job.views_count || 0);
          if (job.employment_type) employmentTypes.add(job.employment_type);
          if (job.posted_at && job.posted_at > lastActive) lastActive = job.posted_at;
        });

        const salaries = companyJobs.filter(j => j.salary_min && j.salary_max);
        if (salaries.length > 0) {
          const avgMin = salaries.reduce((sum, j) => sum + j.salary_min, 0) / salaries.length;
          const avgMax = salaries.reduce((sum, j) => sum + j.salary_max, 0) / salaries.length;
          const currency = salaries[0]?.salary_currency || '$';
          payRange = `${currency}${Math.round(avgMin).toLocaleString()} - ${currency}${Math.round(avgMax).toLocaleString()}`;
        }

        const categoriesList = categoriesMap[company.id] || ['AI Training'];
        const isAvailableInCountry = userCountry && userCountry !== 'WW' ?
          (company.countries_accepted || []).some((c: string) =>
            c.toLowerCase() === userCountry.toLowerCase() ||
            c.toLowerCase().includes(userCountry.toLowerCase())
          ) || false : true;

        return {
          ...company,
          jobsCount: jobCountsByCompany[company.id] || 0,
          payRange: payRange,
          categories: categoriesList.length > 0 ? categoriesList : ['AI Training'],
          domains: categoriesList.slice(0, 3),
          rating: company.rating || 4.5,
          reviewCount: company.review_count || 0,
          perks: ['Flexible Hours', 'Remote Work', 'Competitive Pay'],
          total_applications: totalApps,
          total_views: totalViews,
          last_active: lastActive,
          employment_types: Array.from(employmentTypes),
          isAvailableInCountry: isAvailableInCountry,
        };
      });

      setCompanies(companiesWithData);

      const total = companiesWithData.length;
      const verified = companiesWithData.filter(c => c.is_verified).length;
      const hiring = companiesWithData.filter(c => c.jobsCount > 0).length;
      const totalJobs = companiesWithData.reduce((sum, c) => sum + c.jobsCount, 0);
      const totalApps = companiesWithData.reduce((sum, c) => sum + c.total_applications, 0);
      const totalViews = companiesWithData.reduce((sum, c) => sum + c.total_views, 0);

      setStats({ total, verified, hiring, totalJobs, totalApps, totalViews });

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
  }, [supabase, addError, userCountry]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchCompanies();
      }, 0);
      
      return () => clearTimeout(timer);
    }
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
      await trackCountryView({
        userId: user?.id,
        countryCode: userCountry,
        pageUrl: `/companies/${company.slug}`,
        metadata: {
          companyId: company.id,
          companyName: company.name,
          source: 'companies_page',
        },
      });

      await supabase.from('user_activity').insert({
        user_id: user?.id || null,
        action_type: 'view_company',
        entity_type: 'company',
        entity_id: company.id,
        metadata: {
          source: 'companies_page',
          timestamp: new Date().toISOString(),
          country: userCountry,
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
      // Country availability first
      if (userCountry && userCountry !== 'WW') {
        const aAvailable = a.isAvailableInCountry || false;
        const bAvailable = b.isAvailableInCountry || false;
        if (aAvailable && !bAvailable) return -1;
        if (!aAvailable && bAvailable) return 1;
      }

      switch (sortBy) {
        case 'verified':
          return (b.is_verified ? 1 : 0) - (a.is_verified ? 1 : 0) || (b.rating || 0) - (a.rating || 0);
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
        case 'applications':
          return (b.total_applications || 0) - (a.total_applications || 0);
        default:
          return 0;
      }
    });
  }, [filteredCompanies, sortBy, userCountry]);

  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return sortedCompanies.slice(start, end);
  }, [sortedCompanies, currentPage]);

  const totalPages = Math.ceil(sortedCompanies.length / ITEMS_PER_PAGE);

  const verifiedCompanies = companies.filter(c => c.is_verified);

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
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/[0.03] to-background border-b border-border/40 pt-16 pb-16 md:pt-24 md:pb-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <Skeleton className="h-7 w-56 mx-auto rounded-full" />
              <Skeleton className="h-12 w-4/5 mx-auto rounded-xl" />
              <Skeleton className="h-5 w-2/3 mx-auto rounded-lg" />
            </div>
          </div>
        </section>
        <section className="py-10">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-72 rounded-2xl" />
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
      <div className="min-h-screen bg-background text-foreground relative selection:bg-primary/20">

        {/* Ambient Glass Glow Backdrops */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-gradient-to-b from-primary/10 via-purple-500/5 to-transparent rounded-full blur-[140px]" />
          <div className="absolute top-1/3 -right-32 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
        </div>

        {/* Hero Header */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/[0.03] to-background border-b border-border/40 pt-14 pb-14 md:pt-20 md:pb-16">
          <div className="container mx-auto px-4 relative">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-background/80 backdrop-blur-md border border-primary/20 text-primary shadow-xs text-xs font-semibold">
                <Building2 className="h-4 w-4" />
                Verified AI Platforms & Research Labs
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
                Where Frontier AI Models <br />
                <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-600 bg-clip-text text-transparent">
                  Are Trained &amp; Evaluated
                </span>
              </h1>

              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-normal">
                Compare pay rates, payout reliability, active open projects, and qualification standards across top global AI platforms.
              </p>

              {/* Popular Search Pills */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Popular:</span>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setSearchQuery(term);
                      setCurrentPage(1);
                    }}
                    className="px-3 py-1 rounded-full bg-card/80 hover:bg-card border border-border/60 backdrop-blur-xs transition-all hover:border-primary/40 shadow-2xs"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Keyboard Shortcut Hint */}
              <p className="text-xs text-muted-foreground/70 pt-1">
                Press <kbd className="px-2 py-0.5 rounded-md bg-card border border-border/80 text-[10px] font-mono shadow-2xs">⌘K</kbd> to search anywhere
              </p>
            </div>
          </div>
        </section>

        {/* Glass Bento Stats Bar */}
        {stats && showStats && (
          <section className="border-b border-border/40 bg-card/30 backdrop-blur-md">
            <div className="container mx-auto px-4 py-4 max-w-6xl">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="p-3 rounded-xl bg-card/60 backdrop-blur-md border border-border/50 text-center hover:border-primary/30 transition-all shadow-xs">
                  <div className="text-base font-extrabold text-foreground flex items-center justify-center gap-1.5">
                    <Building2Icon className="h-4 w-4 text-primary" />
                    {stats.total}
                  </div>
                  <div className="text-[11px] text-muted-foreground font-medium mt-0.5">Total Companies</div>
                </div>
                <div className="p-3 rounded-xl bg-card/60 backdrop-blur-md border border-border/50 text-center hover:border-emerald-500/30 transition-all shadow-xs">
                  <div className="text-base font-extrabold text-emerald-500 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    {stats.verified}
                  </div>
                  <div className="text-[11px] text-muted-foreground font-medium mt-0.5">Verified Labs</div>
                </div>
                <div className="p-3 rounded-xl bg-card/60 backdrop-blur-md border border-border/50 text-center hover:border-sky-500/30 transition-all shadow-xs">
                  <div className="text-base font-extrabold text-sky-500 flex items-center justify-center gap-1.5">
                    <BriefcaseIcon className="h-4 w-4" />
                    {stats.hiring}
                  </div>
                  <div className="text-[11px] text-muted-foreground font-medium mt-0.5">Actively Hiring</div>
                </div>
                <div className="p-3 rounded-xl bg-card/60 backdrop-blur-md border border-border/50 text-center hover:border-indigo-500/30 transition-all shadow-xs">
                  <div className="text-base font-extrabold text-indigo-500 flex items-center justify-center gap-1.5">
                    <UsersIcon className="h-4 w-4" />
                    {stats.totalJobs}
                  </div>
                  <div className="text-[11px] text-muted-foreground font-medium mt-0.5">Open Roles</div>
                </div>
                <div className="col-span-2 md:col-span-1 p-3 rounded-xl bg-card/60 backdrop-blur-md border border-border/50 text-center hover:border-purple-500/30 transition-all shadow-xs">
                  <div className="text-base font-extrabold text-purple-500 flex items-center justify-center gap-1.5">
                    <EyeIcon className="h-4 w-4" />
                    {stats.totalViews.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-muted-foreground font-medium mt-0.5">Total Views</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Country Detection Banner */}
        {userCountry && userCountry !== 'WW' && (
          <div className="container mx-auto px-4 pt-4 max-w-6xl">
            <div className="flex items-center gap-2.5 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-4 py-3 rounded-xl border border-emerald-500/20 shadow-2xs backdrop-blur-md">
              <Globe className="h-4 w-4 shrink-0" />
              <span>Showing companies that accept remote talent and applicants from <strong>{userCountry}</strong></span>
            </div>
          </div>
        )}

        {/* Verified Spotlight Section */}
        {verifiedCompanies.length > 0 && (
          <section className="border-b border-border/40 py-8 bg-card/20">
            <div className="container mx-auto px-4 max-w-6xl">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <h2 className="text-sm font-bold tracking-tight uppercase tracking-wider text-muted-foreground">Verified Industry Partners</h2>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                {verifiedCompanies.slice(0, 3).map((company) => (
                  <Link key={company.id} href={`/companies/${company.slug}`} className="group block">
                    <div className="p-5 rounded-2xl bg-card/70 backdrop-blur-xl border border-border/60 hover:border-primary/40 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col justify-between">
                      <div className="space-y-3.5">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="relative w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 overflow-hidden flex items-center justify-center font-extrabold text-base text-primary shadow-inner shrink-0">
                              <CompanyLogo 
                                company={company} 
                                className="w-full h-full object-cover"
                                logoErrors={logoErrors}
                                onError={handleLogoError}
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h3 className="font-bold text-sm group-hover:text-primary transition-colors">
                                  {company.name}
                                </h3>
                                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                                {company.isAvailableInCountry && (
                                  <Badge variant="outline" className="text-[9px] border-emerald-500/40 text-emerald-500 py-0.5 px-2 bg-emerald-500/5">
                                    Available
                                  </Badge>
                                )}
                              </div>
                              <span className="text-xs text-muted-foreground font-medium">{company.industry || 'AI Platform'}</span>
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
                              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                              title="Quick preview"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => toggleSaveCompany(company.id, e)}
                              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                              title="Bookmark company"
                            >
                              <Bookmark className={cn("h-4 w-4", savedCompanies.has(company.id) && "fill-primary text-primary")} />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                          {company.description || `${company.name} is a leading AI platform.`}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-border/40 flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                          <DollarSign className="h-3.5 w-3.5" /> {company.payRange || 'Competitive'}
                        </span>
                        <span className="text-muted-foreground font-medium flex items-center gap-1">
                          <Briefcase className="h-3.5 w-3.5 text-primary" /> {company.jobsCount} open roles
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Sticky Toolbar: Search, Filters & View Mode */}
        <section className="sticky top-16 z-30 bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-xs">
          <div className="container mx-auto px-4 py-3.5 max-w-6xl">
            <div className="flex flex-col md:flex-row gap-3.5 items-center justify-between">

              {/* Search Bar */}
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search companies... (⌘K)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-8 py-2 h-10 text-xs bg-card/60 backdrop-blur-md border-border/80 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/50 shadow-2xs"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar py-1">
                {categories.slice(0, 8).map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedIndustry(category)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border shadow-2xs',
                      selectedIndustry === category
                        ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                        : 'bg-card/60 hover:bg-card border-border/80 text-muted-foreground hover:text-foreground backdrop-blur-md'
                    )}
                  >
                    {category}
                  </button>
                ))}
                {categories.length > 8 && (
                  <span className="text-xs text-muted-foreground font-medium px-1">+{categories.length - 8}</span>
                )}
              </div>

              {/* Action Buttons & Sorting */}
              <div className="flex items-center gap-2.5 self-end md:self-auto shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="h-10 text-xs gap-1.5 border-border/80 bg-card/60 backdrop-blur-md rounded-xl"
                >
                  {isRefreshing ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="h-10 text-xs gap-2 border-border/80 bg-card/60 backdrop-blur-md rounded-xl"
                >
                  <SlidersHorizontal className="h-4 w-4 text-primary" />
                  Filter
                  {totalFilters > 0 && (
                    <Badge variant="default" className="ml-0.5 h-5 px-1.5 text-[10px] rounded-full">
                      {totalFilters}
                    </Badge>
                  )}
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', showFilters && 'rotate-180')} />
                </Button>

                <div className="flex items-center border border-border/80 rounded-xl p-1 bg-card/60 backdrop-blur-md shadow-2xs">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn('p-1.5 rounded-lg text-xs transition-all', viewMode === 'grid' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                    aria-label="Grid View"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn('p-1.5 rounded-lg text-xs transition-all', viewMode === 'list' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                    aria-label="List View"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[150px] h-10 rounded-xl bg-card/60 backdrop-blur-md border-border/80 text-xs font-semibold shadow-2xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="backdrop-blur-xl bg-card/95 border-border/80">
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value} className="text-xs font-medium">
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Expanded Filter Panel */}
            {showFilters && (
              <div className="mt-3.5 p-5 bg-card/90 backdrop-blur-2xl rounded-2xl border border-border/80 shadow-2xl animate-in slide-in-from-top-2 duration-300">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Industry Filter */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5 text-primary" /> Industry Sector
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {INDUSTRIES.slice(0, 6).map((industry) => (
                        <button
                          key={industry}
                          onClick={() => setSelectedIndustry(industry)}
                          className={cn(
                            'px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shadow-2xs',
                            selectedIndustry === industry
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-background/80 hover:bg-muted text-muted-foreground border-border/60'
                          )}
                        >
                          {industry}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Company Size Filter */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-primary" /> Team Size
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {COMPANY_SIZES.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={cn(
                            'px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shadow-2xs',
                            selectedSize === size
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-background/80 hover:bg-muted text-muted-foreground border-border/60'
                          )}
                        >
                          {size === 'All' ? 'All Sizes' : `${size} employees`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Filters */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-primary" /> Quick Presets
                    </h4>
                    <div className="space-y-2">
                      <button
                        onClick={() => setSelectedIndustry('AI Training')}
                        className="w-full text-left px-3.5 py-2 rounded-xl text-xs font-semibold bg-background/50 hover:bg-primary/10 hover:text-primary transition-all border border-border/40 flex items-center gap-2.5"
                      >
                        <Brain className="h-4 w-4 text-primary" />
                        AI Training Companies
                      </button>
                      <button
                        onClick={() => {
                          setSelectedIndustry('Data Annotation');
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3.5 py-2 rounded-xl text-xs font-semibold bg-background/50 hover:bg-primary/10 hover:text-primary transition-all border border-border/40 flex items-center gap-2.5"
                      >
                        <Target className="h-4 w-4 text-primary" />
                        Data Annotation Leaders
                      </button>
                      <button
                        onClick={() => {
                          setSelectedSize('1000+');
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3.5 py-2 rounded-xl text-xs font-semibold bg-background/50 hover:bg-primary/10 hover:text-primary transition-all border border-border/40 flex items-center gap-2.5"
                      >
                        <Building2Icon className="h-4 w-4 text-primary" />
                        Enterprise Scale Companies
                      </button>
                    </div>
                  </div>
                </div>

                {/* Reset Actions */}
                {totalFilters > 0 && (
                  <div className="flex justify-between items-center mt-5 pt-4 border-t border-border/60">
                    <span className="text-xs text-muted-foreground font-medium">
                      Active filters applied to company directory
                    </span>
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-destructive hover:bg-destructive/10 gap-1.5 h-8">
                      <RotateCcw className="h-3.5 w-3.5" />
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
          <div className="container mx-auto px-4 pt-5 max-w-6xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mr-1">Filters:</span>

              {selectedIndustry !== 'All' && (
                <Badge variant="secondary" className="gap-1.5 pl-3 pr-2 py-1 text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                  {selectedIndustry}
                  <button onClick={() => setSelectedIndustry('All')} className="hover:text-destructive">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </Badge>
              )}

              {selectedSize !== 'All' && (
                <Badge variant="secondary" className="gap-1.5 pl-3 pr-2 py-1 text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                  {selectedSize === 'All' ? 'All Sizes' : `${selectedSize} employees`}
                  <button onClick={() => setSelectedSize('All')} className="hover:text-destructive">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </Badge>
              )}

              {searchQuery && (
                <Badge variant="secondary" className="gap-1.5 pl-3 pr-2 py-1 text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                  &quot;{searchQuery}&quot;
                  <button onClick={() => setSearchQuery('')} className="hover:text-destructive">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </Badge>
              )}

              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-7 px-2.5 text-muted-foreground hover:text-foreground font-medium">
                Clear All
              </Button>
            </div>
          </div>
        )}

        {/* Main Directory Listing */}
        <section className="py-10">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <p className="text-xs font-medium text-muted-foreground">
                Showing <span className="font-bold text-foreground text-sm">{sortedCompanies.length}</span> verified platforms
                {userCountry && userCountry !== 'WW' && (
                  <span className="ml-1.5 text-emerald-500 font-semibold">
                    &bull; {sortedCompanies.filter(c => c.isAvailableInCountry).length} available in {userCountry}
                  </span>
                )}
              </p>
              <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 bg-card/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-border/50">
                <TrendingUp className="h-3.5 w-3.5 text-primary" /> Pay rates verified weekly
              </span>
            </div>

            {paginatedCompanies.length > 0 ? (
              <div className={cn(
                'gap-5',
                viewMode === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3' : 'space-y-4'
              )}>
                {paginatedCompanies.map((company) => (
                  <Link key={company.id} href={`/companies/${company.slug}`} className="group block">
                    <div className={cn(
                      'p-6 rounded-2xl bg-card/70 backdrop-blur-xl border border-border/60 hover:border-primary/40 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full relative overflow-hidden',
                      viewMode === 'list' && 'sm:flex-row sm:items-center sm:gap-6'
                    )}>
                      {/* Ambient card glow on hover */}
                      <div className="absolute -right-20 -top-20 w-40 h-40 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all pointer-events-none" />

                      {/* Available in Country Badge */}
                      {company.isAvailableInCountry && (
                        <div className="absolute top-4 right-4 z-10">
                          <Badge variant="outline" className="text-[9px] border-emerald-500/40 text-emerald-500 py-0.5 px-2 bg-emerald-500/5 font-bold shadow-2xs">
                            Available
                          </Badge>
                        </div>
                      )}

                      <div className="space-y-4 flex-1 relative z-10">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3.5">
                            <div className="relative w-12 h-12 rounded-xl bg-card/90 border border-border/80 overflow-hidden flex items-center justify-center font-extrabold text-base text-foreground shadow-sm shrink-0">
                              <CompanyLogo 
                                company={company} 
                                className="w-full h-full object-cover"
                                logoErrors={logoErrors}
                                onError={handleLogoError}
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h3 className="font-bold text-sm sm:text-base group-hover:text-primary transition-colors">
                                  {company.name}
                                </h3>
                                {company.is_verified && (
                                  <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                                )}
                              </div>
                              <span className="text-xs text-muted-foreground font-medium">
                                {company.industry || 'AI Platform'}
                                {company.headquarters && ` • ${company.headquarters}`}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setPreviewCompany(company);
                                setIsPreviewOpen(true);
                                trackCompanyView(company);
                              }}
                              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                              title="Quick preview"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => toggleSaveCompany(company.id, e)}
                              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                              title="Bookmark company"
                            >
                              <Bookmark className={cn("h-4 w-4", savedCompanies.has(company.id) && "fill-primary text-primary")} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleShare(company);
                              }}
                              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                              title="Share company"
                            >
                              <Share2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                          {company.description || `${company.name} is a leading AI platform.`}
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {company.domains?.slice(0, 3).map(domain => (
                            <span key={domain} className="text-[10px] bg-card/90 border border-border/50 text-muted-foreground px-2.5 py-1 rounded-lg font-medium shadow-2xs">
                              {domain}
                            </span>
                          ))}
                        </div>

                        {/* Countries accepted */}
                        {company.countries_accepted && company.countries_accepted.length > 0 && (
                          <div className="flex flex-wrap gap-1 items-center">
                            <span className="text-[11px] text-muted-foreground flex items-center gap-1 mr-1 font-medium">
                              <GlobeIcon className="h-3.5 w-3.5 text-primary" /> Accepts:
                            </span>
                            {company.countries_accepted.slice(0, 3).map((country: string) => (
                              <span key={country} className="text-[10px] bg-card/60 border border-border/40 px-2 py-0.5 rounded-md font-medium">
                                {country}
                              </span>
                            ))}
                            {company.countries_accepted.length > 3 && (
                              <span className="text-[10px] text-muted-foreground font-medium">
                                +{company.countries_accepted.length - 3}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Referral program */}
                        {company.referral_program && (
                          <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5 rounded-xl font-medium">
                            <Gift className="h-3.5 w-3.5 shrink-0" />
                            <span className="line-clamp-1">{company.referral_program}</span>
                          </div>
                        )}
                      </div>

                      <div className={cn(
                        'flex items-center justify-between pt-4 mt-4 border-t border-border/40 text-xs text-muted-foreground relative z-10',
                        viewMode === 'list' && 'sm:border-t-0 sm:pt-0 sm:mt-0 sm:w-60 sm:flex-col sm:items-end sm:justify-center sm:gap-2'
                      )}>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                          {company.payRange || 'Competitive'}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1 font-semibold">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            <span className="text-foreground">{company.rating?.toFixed(1) || '4.5'}</span>
                          </span>
                          <span className="text-border">&bull;</span>
                          <span className="flex items-center gap-1 font-medium">
                            <Briefcase className="h-3.5 w-3.5 text-primary" />
                            <span className="font-bold text-foreground">{company.jobsCount}</span> open roles
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="text-center py-20 border border-border/60 rounded-2xl bg-card/40 backdrop-blur-xl space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
                  <Building2 className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold">No companies found</h3>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    We couldn&apos;t find any companies matching your filter criteria. Try clearing filters or searching for alternative terms.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={clearFilters} className="text-xs gap-2 mt-2 h-9">
                  <X className="h-4 w-4" /> Reset All Filters
                </Button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex justify-center">
                <div className="flex items-center gap-2 p-1.5 bg-card/60 backdrop-blur-md rounded-2xl border border-border/60 shadow-xs">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="h-9 text-xs rounded-xl"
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
                          variant={currentPage === pageNum ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                          className={cn(
                            'w-9 h-9 rounded-xl text-xs font-bold',
                            currentPage === pageNum && 'bg-primary text-primary-foreground shadow-xs'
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
                    className="h-9 text-xs rounded-xl"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Bento Quick-Stats Summary */}
        <section className="py-12 border-t border-border/40 bg-card/20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              <div className="p-6 rounded-2xl bg-card/70 backdrop-blur-xl border border-border/60 text-center hover:border-primary/40 hover:shadow-xl transition-all">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto mb-3 shadow-inner">
                  <Building2Icon className="h-5 w-5" />
                </div>
                <div className="text-3xl font-extrabold tracking-tight">{stats?.total || 0}</div>
                <div className="text-xs font-semibold text-muted-foreground mt-1">Total Platforms</div>
              </div>

              <div className="p-6 rounded-2xl bg-card/70 backdrop-blur-xl border border-border/60 text-center hover:border-emerald-500/40 hover:shadow-xl transition-all">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto mb-3 shadow-inner">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="text-3xl font-extrabold tracking-tight">{stats?.verified || 0}</div>
                <div className="text-xs font-semibold text-muted-foreground mt-1">Verified Labs</div>
              </div>

              <div className="p-6 rounded-2xl bg-card/70 backdrop-blur-xl border border-border/60 text-center hover:border-amber-500/40 hover:shadow-xl transition-all">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center mx-auto mb-3 shadow-inner">
                  <BriefcaseIcon className="h-5 w-5" />
                </div>
                <div className="text-3xl font-extrabold tracking-tight">{stats?.totalJobs || 0}</div>
                <div className="text-xs font-semibold text-muted-foreground mt-1">Active Job Openings</div>
              </div>

              <div className="p-6 rounded-2xl bg-card/70 backdrop-blur-xl border border-border/60 text-center hover:border-sky-500/40 hover:shadow-xl transition-all">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-500 flex items-center justify-center mx-auto mb-3 shadow-inner">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div className="text-3xl font-extrabold tracking-tight">{stats?.hiring || 0}</div>
                <div className="text-xs font-semibold text-muted-foreground mt-1">Actively Recruiting</div>
              </div>
            </div>
          </div>
        </section>

        {/* Company Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-card/95 backdrop-blur-2xl border-border/80 shadow-2xl rounded-3xl">
            {previewCompany && (
              <>
                <DialogHeader className="space-y-3 pb-4 border-t border-border/60">
                  <DialogTitle className="flex items-center gap-3.5">
                    <div className="relative w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 overflow-hidden flex items-center justify-center font-extrabold text-lg text-primary shadow-inner shrink-0">
                      <CompanyLogo 
                        company={previewCompany} 
                        className="w-full h-full object-cover"
                        logoErrors={logoErrors}
                        onError={handleLogoError}
                      />
                    </div>
                    <div>
                      <span className="text-lg font-bold">{previewCompany.name}</span>
                      <DialogDescription className="flex items-center gap-2 mt-0.5 text-xs font-medium">
                        {previewCompany.industry || 'AI Platform'}
                        {previewCompany.is_verified && (
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                        )}
                        {previewCompany.isAvailableInCountry && (
                          <Badge variant="outline" className="text-[9px] border-emerald-500/40 text-emerald-500 py-0 px-2 bg-emerald-500/5 font-bold">
                            Available in {userCountry}
                          </Badge>
                        )}
                      </DialogDescription>
                    </div>
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-5 py-4">
                  <div className="grid grid-cols-2 gap-4 text-xs bg-background/50 p-4 rounded-2xl border border-border/50">
                    <div>
                      <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">Headquarters</span>
                      <p className="font-semibold text-foreground text-sm mt-0.5">{previewCompany.headquarters || 'Remote / Global'}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">Team Size</span>
                      <p className="font-semibold text-foreground text-sm mt-0.5">{previewCompany.company_size || 'Not specified'}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">Founded Year</span>
                      <p className="font-semibold text-foreground text-sm mt-0.5">{previewCompany.founded_year || 'Not specified'}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">Active Roles</span>
                      <p className="font-bold text-primary text-sm mt-0.5">{previewCompany.jobsCount} open positions</p>
                    </div>
                    <div className="col-span-2 pt-2 border-t border-border/40">
                      <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">Compensation Range</span>
                      <p className="font-extrabold text-emerald-600 dark:text-emerald-400 text-base mt-0.5">{previewCompany.payRange}</p>
                    </div>
                    {previewCompany.description && (
                      <div className="col-span-2 pt-2 border-t border-border/40">
                        <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">About Company</span>
                        <p className="text-xs text-foreground/90 leading-relaxed mt-1">{previewCompany.description}</p>
                      </div>
                    )}
                    {previewCompany.countries_accepted && previewCompany.countries_accepted.length > 0 && (
                      <div className="col-span-2 pt-2 border-t border-border/40">
                        <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">Accepted Countries</span>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {previewCompany.countries_accepted.map((country: string) => (
                            <Badge key={country} variant="outline" className="text-[10px] font-medium bg-card/80">
                              {country}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {previewCompany.referral_program && (
                      <div className="col-span-2 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-2">
                          <Gift className="h-4 w-4 shrink-0" />
                          {previewCompany.referral_program}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <Link href={`/companies/${previewCompany.slug}`} className="flex-1">
                      <Button className="w-full gap-2 rounded-xl h-11 text-xs font-bold shadow-md">
                        <Building2Icon className="h-4 w-4" />
                        View Full Profile &amp; Jobs
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      className="rounded-xl h-11 px-4 text-xs font-semibold border-border/80"
                      onClick={() => {
                        setSelectedCompanyForAlert(previewCompany);
                        setIsAlertDialogOpen(true);
                        setIsPreviewOpen(false);
                      }}
                    >
                      <Bell className="h-4 w-4 mr-2 text-primary" />
                      Alerts
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl h-11 px-4 border-border/80"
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
          <DialogContent className="bg-card/95 backdrop-blur-2xl border-border/80 shadow-2xl rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">Share Company</DialogTitle>
              <DialogDescription className="text-xs">
                Share {shareCompany?.name} with your professional network or fellow AI engineers.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="flex gap-2">
                <Input
                  value={`${window.location.origin}/companies/${shareCompany?.slug}`}
                  readOnly
                  className="flex-1 text-xs bg-background/60 rounded-xl h-10 border-border/80"
                />
                <Button
                  variant="outline"
                  className="rounded-xl h-10 px-4"
                  onClick={async () => {
                    await navigator.clipboard.writeText(`${window.location.origin}/companies/${shareCompany?.slug}`);
                    addSuccess('Link copied to clipboard');
                    setIsShareDialogOpen(false);
                  }}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <Button
                  variant="outline"
                  className="gap-2 rounded-xl h-10 text-xs font-semibold border-border/80"
                  onClick={() => {
                    window.open(
                      `https://twitter.com/intent/tweet?text=Check out ${shareCompany?.name} - a leading AI platform with ${shareCompany?.jobsCount} open roles&url=${window.location.origin}/companies/${shareCompany?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <FaTwitter className="h-3.5 w-3.5 text-sky-500" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 rounded-xl h-10 text-xs font-semibold border-border/80"
                  onClick={() => {
                    window.open(
                      `https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/companies/${shareCompany?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <FaLinkedin className="h-3.5 w-3.5 text-blue-600" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 rounded-xl h-10 text-xs font-semibold border-border/80"
                  onClick={() => {
                    window.open(
                      `mailto:?subject=${shareCompany?.name} - AI Platform&body=Check out ${shareCompany?.name}: ${window.location.origin}/companies/${shareCompany?.slug}`,
                      '_blank'
                    );
                  }}
                >
                  <Mail className="h-3.5 w-3.5 text-primary" />
                  Email
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Job Alert Dialog */}
        <Dialog open={isAlertDialogOpen} onOpenChange={setIsAlertDialogOpen}>
          <DialogContent className="bg-card/95 backdrop-blur-2xl border-border/80 shadow-2xl rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">Create Job Alert</DialogTitle>
              <DialogDescription className="text-xs">
                Get notified instantly when new roles at &quot;{selectedCompanyForAlert?.name}&quot; are published.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="p-4 bg-background/60 rounded-2xl border border-border/80 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold">
                  <Building2Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">{selectedCompanyForAlert?.name}</p>
                  <p className="text-xs text-muted-foreground font-medium">
                    {selectedCompanyForAlert?.industry || 'AI Platform'} &bull; {selectedCompanyForAlert?.jobsCount} active openings
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                We will send automated notifications when matching remote positions or evaluation tasks open up.
              </p>
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsAlertDialogOpen(false)} className="rounded-xl h-10 text-xs">
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedCompanyForAlert) {
                    createCompanyAlert(selectedCompanyForAlert);
                  }
                }}
                className="rounded-xl h-10 text-xs font-bold shadow-md"
              >
                Create Job Alert
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </TooltipProvider>
  );
}

// ============================================
// MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function CompaniesPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Companies page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      
  <ComingSoonWrapper pageKey="companies">
        <CompaniesContent />
      </ComingSoonWrapper>
    </ErrorBoundary>
    </ErrorBoundary>
  );
}