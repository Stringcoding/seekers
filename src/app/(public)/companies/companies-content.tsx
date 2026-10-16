// src/app/(public)/companies/companies-content.tsx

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
// CompanyLogo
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
      <img
        src={company.logo_url}
        alt={company.name}
        className={className || "object-cover w-full h-full"}
        onError={() => onError(company.id)}
        loading="lazy"
      />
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
  // FETCH COMPANIES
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

      const { data: jobsData } = await supabase
        .from('jobs')
        .select('company_id, applications_count, views_count, employment_type, salary_min, salary_max, salary_currency, posted_at, is_worldwide, countries')
        .in('company_id', companyIds)
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

      const { data: jobCounts } = await supabase
        .from('jobs')
        .select('company_id', { count: 'exact' })
        .in('company_id', companyIds)
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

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

      const jobsByCompany: Record<string, any[]> = {};
      if (jobsData) {
        jobsData.forEach(job => {
          if (!jobsByCompany[job.company_id]) jobsByCompany[job.company_id] = [];
          jobsByCompany[job.company_id].push(job);
        });
      }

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
                  <div className="text-base font-extrabold text-purple-500 flex items-center justify-center gap-
