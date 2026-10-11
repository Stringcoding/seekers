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
// COMPANY LOGO COMPONENT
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
    <span className="text-lg font-bold text-blue-600">{company.name.charAt(0)}</span>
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
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewCompany, setPreviewCompany] = useState<Company | null>(null);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareCompany, setShareCompany] = useState<Company | null>(null);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [selectedCompanyForAlert, setSelectedCompanyForAlert] = useState<Company | null>(null);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [logoErrors, setLogoErrors] = useState<Record<string, boolean>>({});

  const fetchedRef = useRef(false);
  const ITEMS_PER_PAGE = 9;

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

  const handleLogoError = useCallback((companyId: string) => {
    setLogoErrors(prev => ({ ...prev, [companyId]: true }));
  }, []);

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
          .select(`job_id, categories ( name )`)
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

  useEffect(() => {
    if (!user || companies.length === 0) return;

    const checkSaved = async () => {
      const companyIds = companies.map(c => c.id);
      const { data, error } = await supabase
        .from('saved_companies')
        .select('company_id')
        .eq('user_id', user.id)
        .in('company_id', companyIds);

      if (error) return;

      const savedSet = new Set(data?.map(item => item.company_id) || []);
      setSavedCompanies(savedSet);
    };

    checkSaved();
  }, [user, companies, supabase]);

  const trackCompanyView = async (company: Company) => {
    if (recentlyViewed.includes(company.id)) return;

    try {
      await trackCountryView({
        userId: user?.id,
        countryCode: userCountry,
        pageUrl: `/companies/${company.slug}`,
        metadata: { companyId: company.id, companyName: company.name },
      });

      const updated = [company.id, ...recentlyViewed.filter(id => id !== company.id)].slice(0, 10);
      setRecentlyViewed(updated);
    } catch (error) {
      console.warn('Failed to track company view:', error);
    }
  };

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
        await navigator.clipboard.writeText(url);
        addSuccess('Company link copied to clipboard');
      }
    }
  };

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
    } catch {
      addError('Failed to create job alert');
    }
  };

  const toggleSaveCompany = async (companyId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      addError('Please sign in to save companies');
      return;
    }

    const isSaved = savedCompanies.has(companyId);

    try {
      if (isSaved) {
        await supabase.from('saved_companies').delete().eq('user_id', user.id).eq('company_id', companyId);
        setSavedCompanies(prev => {
          const newSet = new Set(prev);
          newSet.delete(companyId);
          return newSet;
        });
        addSuccess('Company removed from saved list');
      } else {
        await supabase.from('saved_companies').insert({ user_id: user.id, company_id: companyId });
        setSavedCompanies(prev => {
          const newSet = new Set(prev);
          newSet.add(companyId);
          return newSet;
        });
        addSuccess('Company saved successfully');
      }
    } catch {
      addError('Failed to update saved status');
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchCompanies();
    addSuccess('Companies refreshed');
  };

  const filteredCompanies = useMemo(() => {
    return companies.filter(company => {
      const matchesIndustry = selectedIndustry === 'All' || company.industry === selectedIndustry || company.categories?.includes(selectedIndustry);
      const matchesSize = selectedSize === 'All' || company.company_size === selectedSize;
      const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.domains?.some(d => d.toLowerCase().includes(searchQuery.toLowerCase())) ||
        company.categories?.some(cat => cat.toLowerCase().includes(searchQuery.toLowerCase())) ||
        company.industry?.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesIndustry && matchesSize && matchesSearch;
    });
  }, [companies, selectedIndustry, selectedSize, searchQuery]);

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
    return sortedCompanies.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedCompanies, currentPage]);

  const totalPages = Math.ceil(sortedCompanies.length / ITEMS_PER_PAGE);
  const verifiedCompanies = companies.filter(c => c.is_verified);

  const clearFilters = () => {
    setSelectedIndustry('All');
    setSelectedSize('All');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const totalFilters = (selectedIndustry !== 'All' ? 1 : 0) + (selectedSize !== 'All' ? 1 : 0) + (searchQuery ? 1 : 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <section className="border-b border-blue-100 bg-gradient-to-b from-blue-50/40 via-white to-white py-16">
          <div className="container mx-auto px-4 max-w-6xl text-center space-y-4">
            <Skeleton className="h-7 w-56 mx-auto rounded-full bg-blue-50" />
            <Skeleton className="h-12 w-4/5 mx-auto rounded-xl bg-blue-50" />
            <Skeleton className="h-5 w-2/3 mx-auto rounded-lg bg-blue-50" />
          </div>
        </section>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-white text-gray-900 selection:bg-blue-600 selection:text-white">

        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-blue-100 bg-gradient-to-b from-blue-50/40 via-white to-white pt-12 pb-12 lg:pt-16 lg:pb-16">
          <div className="container mx-auto px-4 max-w-6xl text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-black uppercase tracking-wider shadow-sm">
              <Building2 className="h-4 w-4" /> Verified AI Platforms & Research Labs
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-gray-900">
              Where Frontier AI Models <br />
              <span className="text-blue-600">Are Trained &amp; Evaluated</span>
            </h1>

            <p className="text-gray-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-medium">
              Compare pay rates, payout reliability, active open projects, and qualification standards across top global AI platforms.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs">
              <span className="font-bold text-gray-700">Popular:</span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setSearchQuery(term);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-blue-600 font-bold transition-all shadow-sm"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* BENTO STATS BAR */}
        {stats && showStats && (
          <section className="border-b border-blue-100 bg-blue-50/25">
            <div className="container mx-auto px-4 py-4 max-w-6xl">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="p-3 rounded-2xl bg-white border border-blue-100 text-center shadow-sm">
                  <div className="text-xl font-black text-gray-900 flex items-center justify-center gap-1.5">
                    <Building2Icon className="h-4 w-4 text-blue-600" /> {stats.total}
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-gray-400 mt-0.5">Total Companies</div>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-blue-100 text-center shadow-sm">
                  <div className="text-xl font-black text-emerald-600 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" /> {stats.verified}
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-gray-400 mt-0.5">Verified Labs</div>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-blue-100 text-center shadow-sm">
                  <div className="text-xl font-black text-blue-600 flex items-center justify-center gap-1.5">
                    <BriefcaseIcon className="h-4 w-4" /> {stats.hiring}
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-gray-400 mt-0.5">Actively Hiring</div>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-blue-100 text-center shadow-sm">
                  <div className="text-xl font-black text-blue-600 flex items-center justify-center gap-1.5">
                    <UsersIcon className="h-4 w-4" /> {stats.totalJobs}
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-gray-400 mt-0.5">Open Roles</div>
                </div>
                <div className="col-span-2 md:col-span-1 p-3 rounded-2xl bg-white border border-blue-100 text-center shadow-sm">
                  <div className="text-xl font-black text-blue-600 flex items-center justify-center gap-1.5">
                    <EyeIcon className="h-4 w-4" /> {stats.totalViews.toLocaleString()}
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-gray-400 mt-0.5">Total Views</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* COUNTRY BANNER */}
        {userCountry && userCountry !== 'WW' && (
          <div className="container mx-auto px-4 pt-4 max-w-6xl">
            <div className="flex items-center gap-2.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-4 py-3 rounded-2xl border border-emerald-200 shadow-sm">
              <Globe className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Showing companies accepting talent and applicants from <strong>{userCountry}</strong></span>
            </div>
          </div>
        )}

        {/* VERIFIED SPOTLIGHT */}
        {verifiedCompanies.length > 0 && (
          <section className="border-b border-blue-100 py-8 bg-blue-50/10">
            <div className="container mx-auto px-4 max-w-6xl">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <h2 className="text-xs font-black uppercase tracking-wider text-gray-500">Verified Industry Partners</h2>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                {verifiedCompanies.slice(0, 3).map((company) => (
                  <Link key={company.id} href={`/companies/${company.slug}`} className="group block">
                    <div className="p-5 rounded-2xl bg-white border border-blue-100 hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 transition-all h-full flex flex-col justify-between shadow-sm">
                      <div className="space-y-3.5">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="relative w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 overflow-hidden flex items-center justify-center font-black text-base text-blue-600 shrink-0 shadow-sm">
                              <CompanyLogo company={company} className="w-full h-full object-cover" logoErrors={logoErrors} onError={handleLogoError} />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h3 className="font-black text-sm text-gray-900 group-hover:text-blue-600 transition-colors">
                                  {company.name}
                                </h3>
                                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                              </div>
                              <span className="text-xs font-medium text-gray-500">{company.industry || 'AI Platform'}</span>
                            </div>
                          </div>

                          <button
                            onClick={(e) => toggleSaveCompany(company.id, e)}
                            className="p-1.5 rounded-xl hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            <Bookmark className={cn("h-4 w-4", savedCompanies.has(company.id) && "fill-blue-600 text-blue-600")} />
                          </button>
                        </div>

                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                          {company.description || `${company.name} is a leading AI platform.`}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-blue-50 flex items-center justify-between text-xs">
                        <span className="font-black text-emerald-600 flex items-center gap-1">
                          <DollarSign className="h-3.5 w-3.5" /> {company.payRange || 'Competitive'}
                        </span>
                        <span className="font-bold text-gray-500 flex items-center gap-1">
                          <Briefcase className="h-3.5 w-3.5 text-blue-600" /> {company.jobsCount} open roles
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TOOLBAR */}
        <section className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-blue-100 shadow-sm">
          <div className="container mx-auto px-4 py-3.5 max-w-6xl">
            <div className="flex flex-col md:flex-row gap-3.5 items-center justify-between">
              {/* Search Bar */}
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search companies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-8 py-2 h-10 text-xs bg-white border-blue-200 rounded-xl focus-visible:ring-2 focus-visible:ring-blue-600/10 font-medium"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-900">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Categories */}
              <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar py-1">
                {categories.slice(0, 8).map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedIndustry(category)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all border shadow-sm',
                      selectedIndustry === category
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white hover:bg-blue-50 border-blue-200 text-gray-600'
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="h-10 text-xs border-blue-200 bg-white rounded-xl text-blue-600 hover:bg-blue-50 font-bold"
                >
                  {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="h-10 text-xs gap-2 border-blue-200 bg-white rounded-xl text-gray-700 hover:bg-blue-50 font-bold"
                >
                  <SlidersHorizontal className="h-4 w-4 text-blue-600" /> Filter
                  {totalFilters > 0 && <Badge className="ml-0.5 h-5 px-1.5 text-[10px] rounded-full bg-blue-600 text-white font-black">{totalFilters}</Badge>}
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', showFilters && 'rotate-180')} />
                </Button>

                <div className="flex items-center border border-blue-200 rounded-xl p-1 bg-white shadow-sm">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn('p-1.5 rounded-lg text-xs transition-all', viewMode === 'grid' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-gray-900')}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn('p-1.5 rounded-lg text-xs transition-all', viewMode === 'list' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-gray-900')}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[150px] h-10 rounded-xl bg-white border-blue-200 text-xs font-bold shadow-sm text-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-blue-100 shadow-xl rounded-2xl">
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value} className="text-xs font-bold">
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* EXPANDED FILTER PANEL */}
            {showFilters && (
              <div className="mt-3.5 p-5 bg-white rounded-2xl border border-blue-200 shadow-xl animate-in slide-in-from-top-2 duration-300">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-400 mb-3">Industry Sector</h4>
                    <div className="flex flex-wrap gap-2">
                      {INDUSTRIES.slice(0, 6).map((industry) => (
                        <button
                          key={industry}
                          onClick={() => setSelectedIndustry(industry)}
                          className={cn(
                            'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all shadow-sm',
                            selectedIndustry === industry ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-blue-50 text-gray-600 border-blue-200'
                          )}
                        >
                          {industry}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-400 mb-3">Team Size</h4>
                    <div className="flex flex-wrap gap-2">
                      {COMPANY_SIZES.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={cn(
                            'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all shadow-sm',
                            selectedSize === size ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-blue-50 text-gray-600 border-blue-200'
                          )}
                        >
                          {size === 'All' ? 'All Sizes' : `${size} employees`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {totalFilters > 0 && (
                  <div className="flex justify-between items-center mt-5 pt-4 border-t border-blue-100">
                    <span className="text-xs font-medium text-gray-500">Active filters applied</span>
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-red-600 hover:bg-red-50 font-bold gap-1.5 h-8">
                      <RotateCcw className="h-3.5 w-3.5" /> Reset all filters
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* DIRECTORY LISTING */}
        <section className="py-10">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <p className="text-xs font-bold text-gray-500">
                Showing <span className="font-black text-gray-900">{sortedCompanies.length}</span> verified platforms
              </p>
            </div>

            {paginatedCompanies.length > 0 ? (
              <div className={cn('gap-5', viewMode === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3' : 'space-y-4')}>
                {paginatedCompanies.map((company) => (
                  <Link key={company.id} href={`/companies/${company.slug}`} className="group block">
                    <div className={cn(
                      'p-6 rounded-2xl bg-white border border-blue-100 hover:border-blue-300 hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between h-full relative overflow-hidden shadow-sm',
                      viewMode === 'list' && 'sm:flex-row sm:items-center sm:gap-6'
                    )}>
                      <div className="space-y-4 flex-1">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3.5">
                            <div className="relative w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 overflow-hidden flex items-center justify-center font-black text-base text-blue-600 shadow-sm shrink-0">
                              <CompanyLogo company={company} className="w-full h-full object-cover" logoErrors={logoErrors} onError={handleLogoError} />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h3 className="font-black text-sm sm:text-base text-gray-900 group-hover:text-blue-600 transition-colors">
                                  {company.name}
                                </h3>
                                {company.is_verified && <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />}
                              </div>
                              <span className="text-xs font-medium text-gray-500">{company.industry || 'AI Platform'}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={(e) => toggleSaveCompany(company.id, e)}
                              className="p-2 rounded-xl hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              <Bookmark className={cn("h-4 w-4", savedCompanies.has(company.id) && "fill-blue-600 text-blue-600")} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleShare(company);
                              }}
                              className="p-2 rounded-xl hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              <Share2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                          {company.description || `${company.name} is a leading AI platform.`}
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {company.domains?.slice(0, 3).map(domain => (
                            <span key={domain} className="text-[10px] bg-blue-50/50 border border-blue-100 text-blue-700 px-2.5 py-1 rounded-lg font-bold">
                              {domain}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className={cn(
                        'flex items-center justify-between pt-4 mt-4 border-t border-blue-50 text-xs text-gray-500',
                        viewMode === 'list' && 'sm:border-t-0 sm:pt-0 sm:mt-0 sm:w-56 sm:flex-col sm:items-end sm:justify-center sm:gap-2'
                      )}>
                        <span className="font-black text-emerald-600 text-sm">{company.payRange || 'Competitive'}</span>
                        <div className="flex items-center gap-2 font-bold text-gray-700">
                          <Briefcase className="h-3.5 w-3.5 text-blue-600" /> {company.jobsCount} open roles
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 border border-dashed border-blue-200 rounded-3xl bg-white shadow-sm space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
                  <Building2 className="h-7 w-7" />
                </div>
                <h3 className="text-base font-black text-gray-900">No companies found</h3>
                <p className="text-xs text-gray-600 max-w-sm mx-auto">
                  We couldn't find any companies matching your filter criteria. Try resetting your search criteria.
                </p>
                <Button variant="outline" size="sm" onClick={clearFilters} className="text-xs gap-2 mt-2 h-9 border-blue-200 text-blue-600 hover:bg-blue-50 font-bold">
                  <X className="h-4 w-4" /> Reset All Filters
                </Button>
              </div>
            )}
          </div>
        </section>

      </div>
    </TooltipProvider>
  );
}

// =============================================
// MAIN EXPORT
// =============================================

export default function CompaniesPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => console.error('Companies page error:', error)}
      onReset={() => window.location.reload()}
    >
      <ComingSoonWrapper pageKey="companies">
        <CompaniesContent />
      </ComingSoonWrapper>
    </ErrorBoundary>
  );
}
