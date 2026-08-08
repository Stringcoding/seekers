'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Plus,
  Search,
  Loader2,
  CheckCircle2,
  RefreshCw,
  Grid,
  List,
  MapPin,
  Star,
  ShieldCheck,
  Sparkles,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Download,
  Upload,
  Image as ImageIcon,
  SlidersHorizontal,
  Copy as CopyIcon,
  Pencil,
  Trash,
  Trash2,
  X,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import ErrorBoundary from '@/components/shared/error-boundary';

// ============================================
// TYPES
// ============================================

export interface Company {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  logo_url?: string | null;
  website_url?: string | null;
  referral_program?: string | null;
  is_verified: boolean;
  is_featured: boolean;
  founded_year?: number | null;
  headquarters?: string | null;
  company_size?: string | null;
  industry?: string | null;
  created_at?: string;
  updated_at?: string;
  created_by?: string | null;
  updated_by?: string | null;
  job_count: number;
  total_applications: number;
  total_views: number;
  featured_jobs: number;
  urgent_jobs: number;
  jobs_last_30_days: number;
  applications_last_30_days: number;
  avg_applications_per_job: number;
}

interface Stats {
  total: number;
  verified: number;
  featured: number;
  with_jobs: number;
  total_jobs: number;
  total_applications: number;
  total_views: number;
  new_this_week: number;
  new_this_month: number;
  avg_jobs_per_company: number;
  avg_applications_per_company: number;
  top_industries: {
    industry: string;
    count: number;
  }[];
  growth_rate: number;
  engagement_rate: number;
}

// ============================================
// CONSTANTS
// ============================================

const COMPANY_SIZE_OPTIONS = [
  { value: '1-10', label: '1-10 employees' },
  { value: '11-50', label: '11-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '201-500', label: '201-500 employees' },
  { value: '501-1000', label: '501-1000 employees' },
  { value: '1001-5000', label: '1001-5000 employees' },
  { value: '5001-10000', label: '5001-10000 employees' },
  { value: '10000+', label: '10000+ employees' },
];

const INDUSTRY_OPTIONS = [
  { value: 'ai-ml', label: 'AI & Machine Learning' },
  { value: 'data-science', label: 'Data Science & Analytics' },
  { value: 'software', label: 'Software Development' },
  { value: 'cloud', label: 'Cloud Computing' },
  { value: 'cybersecurity', label: 'Cybersecurity' },
  { value: 'robotics', label: 'Robotics' },
  { value: 'computer-vision', label: 'Computer Vision' },
  { value: 'nlp', label: 'Natural Language Processing' },
  { value: 'automation', label: 'Automation' },
  { value: 'other', label: 'Other' },
];

const SORT_OPTIONS = [
  { value: 'name', label: 'By Name' },
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'jobs', label: 'Most Jobs' },
  { value: 'applications', label: 'Most Applications' },
  { value: 'views', label: 'Most Views' },
  { value: 'engagement', label: 'Highest Engagement' },
  { value: 'growth', label: 'Fastest Growing' },
];

const ITEMS_PER_PAGE_OPTIONS = [12, 24, 48];

const INDUSTRY_COLORS: Record<string, string> = {
  'ai-ml':
    'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  'data-science':
    'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  software:
    'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  cloud:
    'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
  cybersecurity:
    'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  robotics:
    'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  'computer-vision':
    'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
  nlp:
    'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20',
  automation:
    'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
  other:
    'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
};

// ============================================
// MAIN COMPONENT
// ============================================

function AdminCompaniesPageContent() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState({
    verified: 'all' as 'all' | 'verified' | 'unverified',
    featured: 'all' as 'all' | 'featured' | 'unfeatured',
    hasJobs: 'all' as 'all' | 'has-jobs' | 'no-jobs',
    industry: 'all',
  });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [isBulkActionLoading, setIsBulkActionLoading] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<string | null>(null);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Company>>({
    name: '',
    slug: '',
    description: '',
    logo_url: '',
    website_url: '',
    referral_program: '',
    is_verified: false,
    is_featured: false,
    founded_year: null,
    headquarters: '',
    company_size: '',
    industry: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // ============================================
  // SEARCH DEBOUNCE
  // ============================================
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // ============================================
  // ADMIN ACCESS
  // ============================================
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH DATA
  // ============================================
  useEffect(() => {
    if (!isAdmin) return;
    fetchData();
  }, [isAdmin, debouncedSearch, filters, sortBy, sortOrder]);

  // ============================================
  // RESET PAGE
  // ============================================
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filters, sortBy, sortOrder]);

  // ============================================
  // FILTER / SORT
  // ============================================
  useEffect(() => {
    let result = [...companies];

    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(searchLower) ||
          c.slug.toLowerCase().includes(searchLower) ||
          c.description?.toLowerCase().includes(searchLower) ||
          c.headquarters?.toLowerCase().includes(searchLower) ||
          c.industry?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.verified === 'verified') {
      result = result.filter((c) => c.is_verified);
    } else if (filters.verified === 'unverified') {
      result = result.filter((c) => !c.is_verified);
    }

    if (filters.featured === 'featured') {
      result = result.filter((c) => c.is_featured);
    } else if (filters.featured === 'unfeatured') {
      result = result.filter((c) => !c.is_featured);
    }

    if (filters.hasJobs === 'has-jobs') {
      result = result.filter((c) => c.job_count > 0);
    } else if (filters.hasJobs === 'no-jobs') {
      result = result.filter((c) => c.job_count === 0);
    }

    if (filters.industry !== 'all') {
      result = result.filter((c) => c.industry === filters.industry);
    }

    switch (sortBy) {
      case 'name':
        result.sort((a, b) =>
          sortOrder === 'asc'
            ? a.name.localeCompare(b.name)
            : b.name.localeCompare(a.name)
        );
        break;
      case 'newest':
        result.sort((a, b) =>
          sortOrder === 'asc'
            ? new Date(a.created_at || 0).getTime() -
              new Date(b.created_at || 0).getTime()
            : new Date(b.created_at || 0).getTime() -
              new Date(a.created_at || 0).getTime()
        );
        break;
      case 'oldest':
        result.sort((a, b) =>
          sortOrder === 'asc'
            ? new Date(b.created_at || 0).getTime() -
              new Date(a.created_at || 0).getTime()
            : new Date(a.created_at || 0).getTime() -
              new Date(b.created_at || 0).getTime()
        );
        break;
      case 'jobs':
        result.sort((a, b) =>
          sortOrder === 'asc'
            ? a.job_count - b.job_count
            : b.job_count - a.job_count
        );
        break;
      case 'applications':
        result.sort((a, b) =>
          sortOrder === 'asc'
            ? a.total_applications - b.total_applications
            : b.total_applications - a.total_applications
        );
        break;
      case 'views':
        result.sort((a, b) =>
          sortOrder === 'asc'
            ? a.total_views - b.total_views
            : b.total_views - a.total_views
        );
        break;
      case 'engagement':
        result.sort((a, b) =>
          sortOrder === 'asc'
            ? a.total_applications +
              a.total_views -
              (b.total_applications + b.total_views)
            : b.total_applications +
              b.total_views -
              (a.total_applications + a.total_views)
        );
        break;
      case 'growth':
        result.sort((a, b) =>
          sortOrder === 'asc'
            ? a.jobs_last_30_days - b.jobs_last_30_days
            : b.jobs_last_30_days - a.jobs_last_30_days
        );
        break;
    }
    setFilteredCompanies(result);
  }, [companies, debouncedSearch, filters, sortBy, sortOrder]);

  // ============================================
  // FETCH DATA
  // ============================================
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data: companiesData, error: companiesError } =
        await supabase
          .from('companies')
          .select('*')
          .order('created_at', { ascending: false });
      if (companiesError) throw companiesError;

      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select(
          'company_id, applications_count, views_count, is_featured, is_urgent, posted_at'
        );
      if (jobsError) throw jobsError;

      const jobMetricsMap = new Map<
        string,
        {
          count: number;
          applications: number;
          views: number;
          featured: number;
          urgent: number;
          last30: number;
          applicationsLast30: number;
        }
      >();

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      for (const job of jobsData || []) {
        if (!job.company_id) continue;
        const current = jobMetricsMap.get(job.company_id) || {
          count: 0,
          applications: 0,
          views: 0,
          featured: 0,
          urgent: 0,
          last30: 0,
          applicationsLast30: 0,
        };
        current.count += 1;
        current.applications += job.applications_count || 0;
        current.views += job.views_count || 0;
        if (job.is_featured) current.featured += 1;
        if (job.is_urgent) current.urgent += 1;
        const jobDate = new Date(job.posted_at);
        if (jobDate >= thirtyDaysAgo) {
          current.last30 += 1;
          current.applicationsLast30 += job.applications_count || 0;
        }
        jobMetricsMap.set(job.company_id, current);
      }

      const processedCompanies = (companiesData || []).map(
        (company: any) => {
          const metrics = jobMetricsMap.get(company.id) || {
            count: 0,
            applications: 0,
            views: 0,
            featured: 0,
            urgent: 0,
            last30: 0,
            applicationsLast30: 0,
          };
          return {
            ...company,
            job_count: metrics.count,
            total_applications: metrics.applications,
            total_views: metrics.views,
            featured_jobs: metrics.featured,
            urgent_jobs: metrics.urgent,
            jobs_last_30_days: metrics.last30,
            applications_last_30_days: metrics.applicationsLast30,
            avg_applications_per_job:
              metrics.count > 0
                ? metrics.applications / metrics.count
                : 0,
          };
        }
      );
      setCompanies(processedCompanies);

      const totalJobs = jobsData?.length || 0;
      const totalApps =
        jobsData?.reduce(
          (sum, j) => sum + (j.applications_count || 0),
          0
        ) || 0;
      const totalViews =
        jobsData?.reduce(
          (sum, j) => sum + (j.views_count || 0),
          0
        ) || 0;
      const withJobsCount = Array.from(jobMetricsMap.values()).filter(
        (m) => m.count > 0
      ).length;

      const industryCount = new Map<string, number>();
      for (const company of companiesData || []) {
        if (company.industry) {
          industryCount.set(
            company.industry,
            (industryCount.get(company.industry) || 0) + 1
          );
        }
      }
      const topIndustries = Array.from(industryCount.entries())
        .map(([industry, count]) => ({ industry, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      const newThisWeek = (companiesData || []).filter(
        (c: any) =>
          new Date(c.created_at) >=
          new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      ).length;
      const newThisMonth = (companiesData || []).filter(
        (c: any) =>
          new Date(c.created_at) >=
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      ).length;
      const recentCompanies = (companiesData || []).filter(
        (c: any) =>
          new Date(c.created_at) >=
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      ).length;
      const olderCompanies = (companiesData || []).filter(
        (c: any) =>
          new Date(c.created_at) <
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      ).length;

      setStats({
        total: companiesData?.length || 0,
        verified: (companiesData || []).filter(
          (c: any) => c.is_verified
        ).length,
        featured: (companiesData || []).filter(
          (c: any) => c.is_featured
        ).length,
        with_jobs: withJobsCount,
        total_jobs: totalJobs,
        total_applications: totalApps,
        total_views: totalViews,
        new_this_week: newThisWeek,
        new_this_month: newThisMonth,
        avg_jobs_per_company:
          companiesData?.length > 0
            ? totalJobs / companiesData.length
            : 0,
        avg_applications_per_company:
          companiesData?.length > 0
            ? totalApps / companiesData.length
            : 0,
        top_industries: topIndustries,
        growth_rate:
          (recentCompanies / Math.max(1, olderCompanies)) * 100,
        engagement_rate:
          totalApps > 0 && totalViews > 0
            ? (totalApps / totalViews) * 100
            : 0,
      });
    } catch (error: any) {
      console.error('Error fetching data:', error);
      addError('Failed to load companies and stats');
    } finally {
      setIsLoading(false);
    }
  }, [supabase, addError]);

  // ============================================
  // REFRESH
  // ============================================
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
    addSuccess('Companies refreshed successfully');
  };

  // ============================================
  // SLUG
  // ============================================
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  // ============================================
  // COPY SLUG
  // ============================================
  const copySlug = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(slug);
      setCopiedSlug(slug);
      addSuccess(`Slug "${slug}" copied to clipboard`);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch (error) {
      addError('Failed to copy slug');
    }
  };

  // ============================================
  // FORM
  // ============================================
  const handleFormChange = (field: string, value: any) => {
    setFormData((prev) => {
      const updated = {
        ...prev,
        [field]: value,
      };
      if (field === 'name' && !editingCompany) {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
    if (formErrors[field]) {
      setFormErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  // ============================================
  // LOGO UPLOAD
  // ============================================
  const handleLogoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addError('Please upload an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addError('File size must be less than 5MB');
      return;
    }

    setIsUploadingLogo(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()
        .toString(36)
        .substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = `company-logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('company-logos')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        const { error: fallbackError } =
          await supabase.storage
            .from('public')
            .upload(filePath, file);
        if (fallbackError) throw uploadError;
        const {
          data: { publicUrl },
        } = supabase.storage
          .from('public')
          .getPublicUrl(filePath);
        handleFormChange('logo_url', publicUrl);
      } else {
        const {
          data: { publicUrl },
        } = supabase.storage
          .from('company-logos')
          .getPublicUrl(filePath);
        handleFormChange('logo_url', publicUrl);
      }
      addSuccess('Logo uploaded successfully');
    } catch (error: any) {
      console.error('Error uploading logo:', error);
      addError(
        error.message ||
          'Failed to upload logo. You can also paste an image URL directly.'
      );
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // ============================================
  // VALIDATE
  // ============================================
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) {
      errors.name = 'Company name is required';
    }
    if (!formData.slug?.trim()) {
      errors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      errors.slug =
        'Slug can only contain lowercase letters, numbers, and hyphens';
    }
    if (
      formData.website_url &&
      !/^https?:\/\/.+/.test(formData.website_url)
    ) {
      errors.website_url =
        'Please enter a valid URL (e.g., https://example.com)';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ============================================
  // SAVE COMPANY
  // ============================================
  const handleSave = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name?.trim(),
        slug: formData.slug?.trim().toLowerCase(),
        description: formData.description?.trim() || null,
        logo_url: formData.logo_url?.trim() || null,
        website_url: formData.website_url?.trim() || null,
        referral_program:
          formData.referral_program?.trim() || null,
        is_verified: formData.is_verified || false,
        is_featured: formData.is_featured || false,
        founded_year: formData.founded_year
          ? Number(formData.founded_year)
          : null,
        headquarters: formData.headquarters?.trim() || null,
        company_size: formData.company_size || null,
        industry: formData.industry || null,
      };

      // ==========================================
      // EDIT EXISTING COMPANY
      // ==========================================
      if (editingCompany) {
        const { data: existing } = await supabase
          .from('companies')
          .select('id')
          .eq('slug', payload.slug)
          .neq('id', editingCompany.id)
          .maybeSingle();
        if (existing) {
          setFormErrors({
            slug: 'A company with this slug already exists',
          });
          setIsSubmitting(false);
          return;
        }

        const { error } = await supabase
          .from('companies')
          .update({
            ...payload,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingCompany.id);
        if (error) throw error;
        addSuccess('Company updated successfully');
      }
      // ==========================================
      // CREATE NEW COMPANY
      // ==========================================
      else {
        const { data: existing } = await supabase
          .from('companies')
          .select('id, name, slug')
          .or(
            `name.ilike.${payload.name},slug.eq.${payload.slug}`
          )
          .maybeSingle();
        if (existing) {
          if (
            existing.name.toLowerCase() ===
            payload.name?.toLowerCase()
          ) {
            setFormErrors({
              name: 'A company with this name already exists',
            });
          } else {
            setFormErrors({
              slug: 'A company with this slug already exists',
            });
          }
          setIsSubmitting(false);
          return;
        }

        const { error } = await supabase
          .from('companies')
          .insert(payload);
        if (error) throw error;
        addSuccess('Company created successfully');
      }

      closeModal();
      await fetchData();
    } catch (error: any) {
      console.error('Save error:', error);
      addError(error.message || 'Failed to save company');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // DELETE
  // ============================================
  const handleDelete = async (id: string) => {
    try {
      const { data: jobs, error: jobsError } = await supabase
        .from('jobs')
        .select('id')
        .eq('company_id', id)
        .limit(1);
      if (jobsError) throw jobsError;
      if (jobs && jobs.length > 0) {
        addError(
          'Cannot delete company with active jobs. Remove jobs first.'
        );
        return;
      }

      const { error } = await supabase
        .from('companies')
        .delete()
        .eq('id', id);
      if (error) throw error;
      setSelectedCompanies((prev) =>
        prev.filter((item) => item !== id)
      );
      await fetchData();
      addSuccess('Company deleted successfully');
    } catch (error: any) {
      console.error('Delete error:', error);
      addError(error.message || 'Failed to delete company');
    }
  };

  // ============================================
  // SELECTION
  // ============================================
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCompanies(
        paginatedCompanies.map((c) => c.id)
      );
    } else {
      setSelectedCompanies([]);
    }
  };

  const handleSelectCompany = (id: string) => {
    setSelectedCompanies((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // ============================================
  // BULK VERIFY
  // ============================================
  const handleBulkVerify = async (verifiedState: boolean) => {
    if (selectedCompanies.length === 0) return;
    setIsBulkActionLoading(true);
    try {
      const { error } = await supabase
        .from('companies')
        .update({
          is_verified: verifiedState,
          updated_at: new Date().toISOString(),
        })
        .in('id', selectedCompanies);
      if (error) throw error;
      addSuccess(
        `Successfully ${
          verifiedState ? 'verified' : 'unverified'
        } ${selectedCompanies.length} companies`
      );
      setSelectedCompanies([]);
      await fetchData();
    } catch (error: any) {
      console.error(error);
      addError('Failed to execute bulk update');
    } finally {
      setIsBulkActionLoading(false);
    }
  };

  // ============================================
  // BULK DELETE
  // ============================================
  const handleBulkDelete = async () => {
    if (selectedCompanies.length === 0) return;
    const { data: companiesWithJobs } = await supabase
      .from('jobs')
      .select('company_id')
      .in('company_id', selectedCompanies)
      .limit(1);
    if (companiesWithJobs && companiesWithJobs.length > 0) {
      addError(
        'Some selected companies have active jobs. Remove jobs first.'
      );
      return;
    }

    setIsBulkActionLoading(true);
    try {
      const { error } = await supabase
        .from('companies')
        .delete()
        .in('id', selectedCompanies);
      if (error) throw error;
      addSuccess(
        `Successfully deleted ${selectedCompanies.length} companies`
      );
      setSelectedCompanies([]);
      await fetchData();
    } catch (error: any) {
      console.error(error);
      addError('Failed to delete selected companies');
    } finally {
      setIsBulkActionLoading(false);
      setIsBulkDeleteDialogOpen(false);
    }
  };

  // ============================================
  // BULK FEATURE
  // ============================================
  const handleBulkFeature = async (featuredState: boolean) => {
    if (selectedCompanies.length === 0) return;
    setIsBulkActionLoading(true);
    try {
      const { error } = await supabase
        .from('companies')
        .update({
          is_featured: featuredState,
          updated_at: new Date().toISOString(),
        })
        .in('id', selectedCompanies);
      if (error) throw error;
      addSuccess(
        `Successfully ${
          featuredState ? 'featured' : 'unfeatured'
        } ${selectedCompanies.length} companies`
      );
      setSelectedCompanies([]);
      await fetchData();
    } catch (error: any) {
      console.error(error);
      addError('Failed to execute bulk update');
    } finally {
      setIsBulkActionLoading(false);
    }
  };

  // ============================================
  // EXPORT
  // ============================================
  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const dataToExport =
        selectedCompanies.length > 0
          ? filteredCompanies.filter((c) =>
              selectedCompanies.includes(c.id)
            )
          : filteredCompanies;

      const headers = [
        'Name',
        'Slug',
        'Verified',
        'Featured',
        'Jobs',
        'Applications',
        'Views',
        'Location',
        'Size',
        'Industry',
        'Website',
        'Referral Program',
        'Founded',
        'Joined',
        'Last Updated',
      ];
      const rows = dataToExport.map((c) => [
        `"${c.name}"`,
        c.slug,
        c.is_verified ? 'Yes' : 'No',
        c.is_featured ? 'Yes' : 'No',
        c.job_count || 0,
        c.total_applications || 0,
        c.total_views || 0,
        `"${c.headquarters || ''}"`,
        c.company_size || '',
        c.industry || '',
        c.website_url || '',
        `"${c.referral_program || ''}"`,
        c.founded_year || '',
        c.created_at
          ? new Date(c.created_at).toLocaleDateString()
          : '',
        c.updated_at
          ? new Date(c.updated_at).toLocaleDateString()
          : '',
      ]);

      const csv = [
        headers.join(','),
        ...rows.map((row) => row.join(',')),
      ].join('\n');
      const blob = new Blob([csv], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `companies-export-${
        new Date().toISOString().split('T')[0]
      }.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addSuccess(
        `Exported ${dataToExport.length} companies successfully`
      );
    } catch (error) {
      console.error(error);
      addError('Failed to export CSV');
    } finally {
      setIsExporting(false);
    }
  };

  // ============================================
  // MODAL
  // ============================================
  const openCreateModal = () => {
    setEditingCompany(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      logo_url: '',
      website_url: '',
      referral_program: '',
      is_verified: false,
      is_featured: false,
      founded_year: null,
      headquarters: '',
      company_size: '',
      industry: '',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // ✅ FIXED: openEditModal - Populates all fields correctly
  const openEditModal = (company: Company) => {
    setEditingCompany(company);
    setFormData({
      name: company.name || '',
      slug: company.slug || '',
      description: company.description || '',
      logo_url: company.logo_url || '',
      website_url: company.website_url || '',
      referral_program: company.referral_program || '',
      is_verified: company.is_verified || false,
      is_featured: company.is_featured || false,
      founded_year: company.founded_year || null,
      headquarters: company.headquarters || '',
      company_size: company.company_size || '',
      industry: company.industry || '',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCompany(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      logo_url: '',
      website_url: '',
      referral_program: '',
      is_verified: false,
      is_featured: false,
      founded_year: null,
      headquarters: '',
      company_size: '',
      industry: '',
    });
    setFormErrors({});
  };

  // ============================================
  // PAGINATION
  // ============================================
  const totalPages =
    Math.ceil(filteredCompanies.length / itemsPerPage) || 1;
  const paginatedCompanies = filteredCompanies.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // ============================================
  // HELPERS
  // ============================================
  const getIndustryColor = (industry: string) => {
    return (
      INDUSTRY_COLORS[industry] ||
      INDUSTRY_COLORS['other']
    );
  };
  const getIndustryLabel = (industry: string) => {
    const option = INDUSTRY_OPTIONS.find(
      (i) => i.value === industry
    );
    return option?.label || industry;
  };

  // ============================================
  // LOADING
  // ============================================
  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen p-4 sm:p-6 md:p-10 space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-24 w-full rounded-3xl" />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[...Array(8)].map((_, i) => (
            <Skeleton
              key={i}
              className="h-20 rounded-2xl"
            />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  // ============================================
  // UI
  // ============================================
  return (
    <TooltipProvider>
      <div className="min-h-screen p-4 sm:p-6 md:p-10 space-y-8 max-w-7xl mx-auto bg-gradient-to-b from-background via-background/95 to-muted/20">
        {/* ==========================================
            HEADER
        ========================================== */}
        <header className="relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-card/60 backdrop-blur-2xl border border-border/50 shadow-2xl shadow-primary/5">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center gap-5 relative z-10">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 text-primary shadow-inner">
              <Building2 className="h-8 w-8 sm:h-9 sm:w-9" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Company Hub
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Manage AI companies, verification badges, and platform listings
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap relative z-10">
            <Button
              variant="outline"
              onClick={handleExportCSV}
              disabled={
                isExporting ||
                filteredCompanies.length === 0
              }
              className="rounded-xl gap-2 h-11 px-4 bg-background/50 backdrop-blur-md border-border/60 hover:bg-muted/60 transition-all shadow-sm"
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              ) : (
                <Download className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="font-medium text-xs sm:text-sm">
                Export
              </span>
            </Button>
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="rounded-xl gap-2 h-11 px-4 bg-background/50 backdrop-blur-md border-border/60 hover:bg-muted/60 transition-all shadow-sm"
            >
              <RefreshCw
                className={cn(
                  'h-4 w-4 text-muted-foreground',
                  isRefreshing && 'animate-spin'
                )}
              />
              <span className="font-medium text-xs sm:text-sm">
                Refresh
              </span>
            </Button>
            <Button
              onClick={openCreateModal}
              className="rounded-xl gap-2 h-11 px-5 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span className="text-xs sm:text-sm">
                Add Company
              </span>
            </Button>
          </div>
        </header>

        {/* ==========================================
            STATS
        ========================================== */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
            {[
              ['Total', stats.total, ''],
              ['Verified', stats.verified, 'text-emerald-600 dark:text-emerald-400'],
              ['Featured', stats.featured, 'text-amber-600 dark:text-amber-400'],
              ['With Jobs', stats.with_jobs, 'text-blue-600 dark:text-blue-400'],
              ['Total Jobs', stats.total_jobs, 'text-purple-600 dark:text-purple-400'],
              ['Applications', stats.total_applications, 'text-indigo-600 dark:text-indigo-400'],
              ['Views', stats.total_views, 'text-sky-600 dark:text-sky-400'],
              ['This Week', stats.new_this_week, 'text-rose-600 dark:text-rose-400'],
            ].map(([label, value, color]) => (
              <Card
                key={String(label)}
                className="p-4 bg-card/40 backdrop-blur-xl border-border/50 shadow-sm hover:shadow-md transition-all rounded-2xl flex flex-col justify-between"
              >
                <p className="text-xs font-medium text-muted-foreground">
                  {label}
                </p>
                <p
                  className={cn(
                    'text-xl sm:text-2xl font-bold tracking-tight mt-2',
                    color
                  )}
                >
                  {value}
                </p>
              </Card>
            ))}
          </div>
        )}

        {/* ==========================================
            BULK ACTIONS
        ========================================== */}
        {selectedCompanies.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-primary/10 backdrop-blur-xl border border-primary/20 shadow-lg animate-in fade-in-50 slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <Badge
                variant="secondary"
                className="rounded-xl px-3.5 py-1.5 text-sm font-semibold bg-primary text-primary-foreground shadow-sm"
              >
                {selectedCompanies.length} selected
              </Badge>
              <span className="text-xs text-muted-foreground hidden sm:inline">
                Perform bulk operations on selected companies
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
              <Button
                variant="outline"
                size="sm"
                disabled={isBulkActionLoading}
                onClick={() => handleBulkVerify(true)}
                className="rounded-xl gap-1.5 text-xs bg-background/80 hover:bg-emerald-500/10 hover:text-emerald-600 hover:border-emerald-500/30 transition-all"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Verify
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isBulkActionLoading}
                onClick={() => handleBulkVerify(false)}
                className="rounded-xl gap-1.5 text-xs bg-background/80 hover:bg-amber-500/10 hover:text-amber-600 hover:border-amber-500/30 transition-all"
              >
                <X className="h-3.5 w-3.5 text-amber-500" />
                Unverify
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isBulkActionLoading}
                onClick={() => handleBulkFeature(true)}
                className="rounded-xl gap-1.5 text-xs bg-background/80 hover:bg-amber-500/10 hover:text-amber-600 hover:border-amber-500/30 transition-all"
              >
                <Star className="h-3.5 w-3.5 text-amber-500" />
                Feature
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={isBulkActionLoading}
                onClick={() =>
                  setIsBulkDeleteDialogOpen(true)
                }
                className="rounded-xl gap-1.5 text-xs shadow-sm"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete All
              </Button>
            </div>
          </div>
        )}

        {/* ==========================================
            SEARCH / FILTERS
        ========================================== */}
        <Card className="p-4 sm:p-6 bg-card/50 backdrop-blur-2xl border-border/50 shadow-xl rounded-3xl space-y-4">
          <div className="flex flex-col lg:flex-row items-center gap-4">
            <div className="relative w-full lg:w-[420px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search companies, slugs, or locations..."
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }
                className="pl-11 h-12 rounded-2xl bg-background/60 border-border/60 focus-visible:ring-2 focus-visible:ring-primary/30 transition-all text-sm shadow-sm"
              />
            </div>
            <div className="flex items-center gap-3 w-full lg:w-auto lg:ml-auto flex-wrap sm:flex-nowrap justify-between sm:justify-end">
              <Button
                variant="outline"
                onClick={() =>
                  setShowFilters(!showFilters)
                }
                className={cn(
                  'rounded-2xl gap-2 h-12 px-4 bg-background/60 border-border/60 transition-all shadow-sm',
                  showFilters &&
                    'border-primary/50 bg-primary/5 text-primary'
                )}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span className="text-sm font-medium">
                  Filters
                </span>
                <Badge
                  variant="secondary"
                  className="ml-1 rounded-full px-2 py-0 text-[11px] bg-primary/10 text-primary"
                >
                  {
                    Object.values(filters).filter(
                      (v) => v !== 'all'
                    ).length
                  }
                </Badge>
              </Button>
              <div className="flex bg-background/60 border border-border/60 rounded-2xl p-1 shadow-sm shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-2.5 rounded-xl transition-all duration-200',
                    viewMode === 'grid' &&
                      'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                  )}
                  title="Grid view"
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-2.5 rounded-xl transition-all duration-200',
                    viewMode === 'list' &&
                      'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                  )}
                  title="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value)
                }
                className="w-full sm:w-auto h-12 bg-background/60 border border-border/60 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none cursor-pointer pr-10 shadow-sm font-medium"
              >
                {SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    Sort: {option.label}
                  </option>
                ))}
              </select>
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setSortOrder((prev) =>
                    prev === 'asc' ? 'desc' : 'asc'
                  )
                }
                className="rounded-2xl h-12 w-12 bg-background/60 border-border/60 shrink-0 shadow-sm hover:bg-muted/60 transition-all font-semibold"
                title="Toggle sort order"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </Button>
            </div>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-border/40 animate-in slide-in-from-top-2 duration-300">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Verification
                </Label>
                <select
                  value={filters.verified}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      verified:
                        e.target.value as
                          | 'all'
                          | 'verified'
                          | 'unverified',
                    }))
                  }
                  className="w-full bg-background/60 border border-border/60 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none cursor-pointer shadow-sm"
                >
                  <option value="all">
                    All Statuses
                  </option>
                  <option value="verified">
                    Verified Only
                  </option>
                  <option value="unverified">
                    Unverified Only
                  </option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Featured
                </Label>
                <select
                  value={filters.featured}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      featured:
                        e.target.value as
                          | 'all'
                          | 'featured'
                          | 'unfeatured',
                    }))
                  }
                  className="w-full bg-background/60 border border-border/60 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none cursor-pointer shadow-sm"
                >
                  <option value="all">
                    All Listings
                  </option>
                  <option value="featured">
                    Featured Only
                  </option>
                  <option value="unfeatured">
                    Unfeatured Only
                  </option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Active Jobs
                </Label>
                <select
                  value={filters.hasJobs}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      hasJobs:
                        e.target.value as
                          | 'all'
                          | 'has-jobs'
                          | 'no-jobs',
                    }))
                  }
                  className="w-full bg-background/60 border border-border/60 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none cursor-pointer shadow-sm"
                >
                  <option value="all">
                    All Companies
                  </option>
                  <option value="has-jobs">
                    Has Active Jobs
                  </option>
                  <option value="no-jobs">
                    No Active Jobs
                  </option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Industry
                </Label>
                <select
                  value={filters.industry}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      industry: e.target.value,
                    }))
                  }
                  className="w-full bg-background/60 border border-border/60 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none cursor-pointer shadow-sm"
                >
                  <option value="all">
                    All Industries
                  </option>
                  {INDUSTRY_OPTIONS.map((industry) => (
                    <option
                      key={industry.value}
                      value={industry.value}
                    >
                      {industry.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </Card>

        {/* ==========================================
            SELECT ALL
        ========================================== */}
        {paginatedCompanies.length > 0 && (
          <div className="flex items-center justify-between px-3 text-xs font-medium text-muted-foreground">
            <label className="flex items-center gap-2.5 cursor-pointer select-none hover:text-foreground transition-colors">
              <input
                type="checkbox"
                checked={
                  selectedCompanies.length ===
                    paginatedCompanies.length &&
                  paginatedCompanies.length > 0
                }
                onChange={(e) =>
                  handleSelectAll(e.target.checked)
                }
                className="rounded border-border text-primary focus:ring-primary h-4 w-4 cursor-pointer"
              />
              <span>
                Select all on this page (
                {paginatedCompanies.length})
              </span>
            </label>
            <span className="bg-card/50 px-3 py-1 rounded-full border border-border/40 shadow-xs">
              Showing{' '}
              <span className="font-semibold text-foreground">
                {(currentPage - 1) * itemsPerPage + 1} -{' '}
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredCompanies.length
                )}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-foreground">
                {filteredCompanies.length}
              </span>
            </span>
          </div>
        )}

        {/* ==========================================
            COMPANY GRID / LIST
        ========================================== */}
        {paginatedCompanies.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedCompanies.map((company) => {
                const isSelected =
                  selectedCompanies.includes(company.id);
                const industryColor = company.industry
                  ? getIndustryColor(company.industry)
                  : '';
                return (
                  <Card
                    key={company.id}
                    className={cn(
                      'group relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1',
                      'bg-card/40 backdrop-blur-xl border-border/50 rounded-3xl p-6 flex flex-col justify-between',
                      isSelected &&
                        'border-primary/60 bg-primary/5 shadow-xl ring-2 ring-primary/20'
                    )}
                  >
                    <div className="space-y-4">
                      {/* TOP BAR */}
                      <div className="flex items-start justify-between">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            handleSelectCompany(company.id)
                          }
                          className="rounded border-border/60 text-primary focus:ring-primary h-4 w-4 cursor-pointer mt-1"
                        />
                        {/* ✅ FIXED: Direct Edit Icon - No Dropdown */}
                        <div className="flex items-center gap-1">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditModal(company)}
                                className="relative z-20 h-9 w-9 rounded-xl opacity-70 group-hover:opacity-100 transition-all hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40"
                                aria-label={`Edit ${company.name}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent className="rounded-xl">
                              Edit {company.name}
                            </TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => copySlug(company.slug)}
                                className="relative z-20 h-9 w-9 rounded-xl opacity-70 group-hover:opacity-100 transition-all hover:bg-muted/80 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/40"
                                aria-label={`Copy slug for ${company.name}`}
                              >
                                {copiedSlug === company.slug ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                ) : (
                                  <CopyIcon className="h-4 w-4" />
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent className="rounded-xl">
                              Copy slug
                            </TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setCompanyToDelete(company.id);
                                  setIsDeleteDialogOpen(true);
                                }}
                                className="relative z-20 h-9 w-9 rounded-xl opacity-70 group-hover:opacity-100 transition-all hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-destructive/40"
                                aria-label={`Delete ${company.name}`}
                              >
                                <Trash className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent className="rounded-xl">
                              Delete company
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </div>

                      {/* LOGO + NAME */}
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-secondary/40 flex items-center justify-center overflow-hidden border border-border/50 shadow-inner shrink-0 group-hover:scale-105 transition-transform duration-300">
                          {company.logo_url ? (
                            <img
                              src={company.logo_url}
                              alt={company.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (
                                  e.target as HTMLImageElement
                                ).style.display = 'none';
                              }}
                            />
                          ) : (
                            <span className="text-2xl font-black text-primary/70">
                              {company.name?.[0]?.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-base sm:text-lg tracking-tight truncate group-hover:text-primary transition-colors">
                              {company.name}
                            </h3>
                            {company.is_verified && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0 cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="rounded-xl">
                                  Verified Company
                                </TooltipContent>
                              </Tooltip>
                            )}
                            {company.is_featured && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500 shrink-0 cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="rounded-xl">
                                  Featured Company
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                          <p className="text-xs font-mono text-muted-foreground mt-0.5">
                            /{company.slug}
                          </p>
                        </div>
                      </div>

                      {/* DESCRIPTION */}
                      <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed pt-1">
                        {company.description ||
                          'No description provided.'}
                      </p>

                      {/* TAGS */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {company.industry && (
                          <Badge
                            className={cn(
                              'rounded-xl px-3 py-1 text-xs font-semibold border shadow-xs',
                              industryColor
                            )}
                          >
                            {getIndustryLabel(
                              company.industry
                            )}
                          </Badge>
                        )}
                        {company.headquarters && (
                          <Badge
                            variant="outline"
                            className="gap-1 rounded-xl px-2.5 py-1 text-xs font-medium bg-background/40 border-border/60"
                          >
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {company.headquarters}
                          </Badge>
                        )}
                        {company.referral_program && (
                          <Badge
                            variant="outline"
                            className="gap-1 rounded-xl px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/5"
                          >
                            <Sparkles className="h-3 w-3" />
                            Referral
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* STATS */}
                    <div className="grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-border/40 bg-muted/20 -mx-6 -mb-6 p-4 rounded-b-3xl">
                      <div className="text-center">
                        <p className="text-base sm:text-lg font-extrabold">
                          {company.job_count}
                        </p>
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mt-0.5">
                          Jobs
                        </p>
                      </div>
                      <div className="text-center border-x border-border/40">
                        <p className="text-base sm:text-lg font-extrabold">
                          {company.total_applications}
                        </p>
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mt-0.5">
                          Apps
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-base sm:text-lg font-extrabold">
                          {company.total_views}
                        </p>
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mt-0.5">
                          Views
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            /* ==========================================
               LIST VIEW
            ========================================== */
            <div className="space-y-3">
              {paginatedCompanies.map((company) => {
                const isSelected =
                  selectedCompanies.includes(company.id);
                const industryColor = company.industry
                  ? getIndustryColor(company.industry)
                  : '';
                return (
                  <Card
                    key={company.id}
                    className={cn(
                      'p-4 sm:p-5 bg-card/40 backdrop-blur-xl border-border/50 rounded-2xl transition-all duration-200 hover:shadow-lg',
                      isSelected &&
                        'border-primary/60 bg-primary/5 shadow-md'
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            handleSelectCompany(company.id)
                          }
                          className="rounded border-border/60 text-primary focus:ring-primary h-4 w-4 cursor-pointer shrink-0"
                        />
                        <div className="w-14 h-14 rounded-2xl bg-secondary/40 flex items-center justify-center overflow-hidden border border-border/50 shrink-0 shadow-inner">
                          {company.logo_url ? (
                            <img
                              src={company.logo_url}
                              alt={company.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (
                                  e.target as HTMLImageElement
                                ).style.display = 'none';
                              }}
                            />
                          ) : (
                            <span className="text-xl font-black text-primary/70">
                              {company.name?.[0]?.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-base truncate">
                              {company.name}
                            </h3>
                            {company.is_verified && (
                              <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                            )}
                            {company.is_featured && (
                              <Star className="h-4 w-4 text-amber-500 fill-amber-500 shrink-0" />
                            )}
                            {company.industry && (
                              <Badge
                                className={cn(
                                  'rounded-xl px-2.5 py-0.5 text-[11px] font-semibold border',
                                  industryColor
                                )}
                              >
                                {getIndustryLabel(
                                  company.industry
                                )}
                              </Badge>
                            )}
                            {company.headquarters && (
                              <Badge
                                variant="outline"
                                className="gap-1 rounded-xl px-2.5 py-0.5 text-[11px] bg-background/40"
                              >
                                <MapPin className="h-2.5 w-2.5 text-muted-foreground" />
                                {company.headquarters}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
                            {company.description ||
                              'No description provided.'}
                          </p>
                        </div>
                      </div>

                      {/* ✅ FIXED: Direct Edit Icon - No Dropdown */}
                      <div className="flex items-center gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-border/40 shrink-0">
                        <div className="flex items-center gap-6 pr-4">
                          <div className="text-center">
                            <p className="text-sm font-bold">
                              {company.job_count}
                            </p>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                              Jobs
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold">
                              {company.total_applications}
                            </p>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                              Apps
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold">
                              {company.total_views}
                            </p>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                              Views
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 border-l border-border/40 pl-3">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditModal(company)}
                                className="h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40"
                                aria-label={`Edit ${company.name}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent className="rounded-xl">
                              Edit {company.name}
                            </TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => copySlug(company.slug)}
                                className="h-9 w-9 rounded-xl hover:bg-muted/80 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/40"
                                aria-label={`Copy slug for ${company.name}`}
                              >
                                {copiedSlug === company.slug ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                ) : (
                                  <CopyIcon className="h-4 w-4" />
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent className="rounded-xl">
                              Copy slug
                            </TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setCompanyToDelete(company.id);
                                  setIsDeleteDialogOpen(true);
                                }}
                                className="h-9 w-9 rounded-xl hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-destructive/40"
                                aria-label={`Delete ${company.name}`}
                              >
                                <Trash className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent className="rounded-xl">
                              Delete company
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )
        ) : (
          /* ==========================================
             EMPTY STATE
          ========================================== */
          <div className="text-center py-20 px-4 rounded-3xl bg-card/30 backdrop-blur-xl border border-border/50 space-y-4 shadow-xl">
            <div className="w-16 h-16 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary">
              <Building2 className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold">
                No companies found
              </h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Try adjusting your search query or filters to find what you're looking for.
              </p>
            </div>
            <Button
              onClick={openCreateModal}
              className="rounded-2xl gap-2 px-6 h-11 font-semibold shadow-lg shadow-primary/25"
            >
              <Plus className="h-4 w-4" />
              Add Company
            </Button>
          </div>
        )}

        {/* ==========================================
            PAGINATION
        ========================================== */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 rounded-3xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-lg">
            <div className="flex items-center gap-2.5 text-xs font-medium text-muted-foreground">
              <span>
                Rows per page:
              </span>
              <select
                value={String(itemsPerPage)}
                onChange={(e) => {
                  setItemsPerPage(
                    Number(e.target.value)
                  );
                  setCurrentPage(1);
                }}
                className="bg-background/60 border border-border/60 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer font-semibold"
              >
                {ITEMS_PER_PAGE_OPTIONS.map((opt) => (
                  <option
                    key={opt}
                    value={String(opt)}
                  >
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.max(prev - 1, 1)
                  )
                }
                className="rounded-xl gap-1.5 h-10 px-4 bg-background/60 border-border/60 shadow-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="text-xs font-semibold px-2">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={
                  currentPage === totalPages
                }
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(
                      prev + 1,
                      totalPages
                    )
                  )
                }
                className="rounded-xl gap-1.5 h-10 px-4 bg-background/60 border-border/60 shadow-xs"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ==========================================
            CREATE / EDIT MODAL
        ========================================== */}
        <Dialog
          open={isModalOpen}
          onOpenChange={(open) => {
            if (!open) {
              closeModal();
            } else {
              setIsModalOpen(true);
            }
          }}
        >
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-8 border-border/60 shadow-2xl backdrop-blur-2xl bg-card/95">
            <DialogHeader className="space-y-2">
              <DialogTitle className="text-xl sm:text-2xl font-bold tracking-tight">
                {editingCompany
                  ? `Edit ${editingCompany.name}`
                  : 'Create New Company'}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {editingCompany
                  ? 'Update company details, verification status, and brand metadata.'
                  : 'Configure platform settings, verification status, and brand metadata.'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {/* LOGO */}
              <div className="space-y-3">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Company Logo
                </Label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-border/40">
                  <div className="w-16 h-16 rounded-2xl bg-background border border-border/60 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                    {formData.logo_url ? (
                      <img
                        src={formData.logo_url}
                        alt="Logo preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2.5 w-full">
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isUploadingLogo}
                        onClick={() =>
                          fileInputRef.current?.click()
                        }
                        className="rounded-xl h-10 px-4 bg-background border-border/60 shadow-xs font-medium"
                      >
                        {isUploadingLogo ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2 text-primary" />
                        ) : (
                          <Upload className="h-4 w-4 mr-2 text-muted-foreground" />
                        )}
                        Upload Logo File
                      </Button>
                    </div>
                    <Input
                      placeholder="Or paste direct image URL (https://...)"
                      value={formData.logo_url || ''}
                      onChange={(e) =>
                        handleFormChange(
                          'logo_url',
                          e.target.value
                        )
                      }
                      className="rounded-xl h-11 text-xs bg-background border-border/60 shadow-xs"
                    />
                  </div>
                </div>
              </div>

              {/* NAME / SLUG */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Company Name *
                  </Label>
                  <Input
                    value={formData.name || ''}
                    onChange={(e) =>
                      handleFormChange(
                        'name',
                        e.target.value
                      )
                    }
                    placeholder="e.g. Scale AI"
                    className="rounded-xl h-12 bg-background border-border/60 shadow-xs text-sm"
                  />
                  {formErrors.name && (
                    <p className="text-xs text-destructive font-medium mt-1">
                      {formErrors.name}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Slug *
                  </Label>
                  <Input
                    value={formData.slug || ''}
                    onChange={(e) =>
                      handleFormChange(
                        'slug',
                        e.target.value
                      )
                    }
                    placeholder="e.g. scale-ai"
                    className="rounded-xl h-12 bg-background border-border/60 shadow-xs text-sm"
                    disabled={!!editingCompany}
                  />
                  {formErrors.slug && (
                    <p className="text-xs text-destructive font-medium mt-1">
                      {formErrors.slug}
                    </p>
                  )}
                  {editingCompany && (
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Slug cannot be changed after creation
                    </p>
                  )}
                </div>
              </div>

              {/* DESCRIPTION */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Description
                </Label>
                <Textarea
                  value={formData.description || ''}
                  onChange={(e) =>
                    handleFormChange(
                      'description',
                      e.target.value
                    )
                  }
                  placeholder="Brief overview of the company mission and focus..."
                  className="rounded-2xl bg-background border-border/60 shadow-xs text-sm resize-none"
                  rows={3}
                />
              </div>

              {/* WEBSITE / INDUSTRY */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Website URL
                  </Label>
                  <Input
                    value={formData.website_url || ''}
                    onChange={(e) =>
                      handleFormChange(
                        'website_url',
                        e.target.value
                      )
                    }
                    placeholder="https://company.com"
                    className="rounded-xl h-12 bg-background border-border/60 shadow-xs text-sm"
                  />
                  {formErrors.website_url && (
                    <p className="text-xs text-destructive font-medium mt-1">
                      {formErrors.website_url}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Industry
                  </Label>
                  <select
                    value={formData.industry || ''}
                    onChange={(e) =>
                      handleFormChange(
                        'industry',
                        e.target.value
                      )
                    }
                    className="w-full h-12 bg-background border border-border/60 rounded-xl px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none cursor-pointer shadow-xs font-medium"
                  >
                    <option value="">
                      Select Industry
                    </option>
                    {INDUSTRY_OPTIONS.map(
                      (industry) => (
                        <option
                          key={industry.value}
                          value={industry.value}
                        >
                          {industry.label}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              {/* SIZE / HEADQUARTERS / FOUNDED */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Company Size
                  </Label>
                  <select
                    value={
                      formData.company_size || ''
                    }
                    onChange={(e) =>
                      handleFormChange(
                        'company_size',
                        e.target.value
                      )
                    }
                    className="w-full h-12 bg-background border border-border/60 rounded-xl px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none cursor-pointer shadow-xs font-medium"
                  >
                    <option value="">
                      Select Size
                    </option>
                    {COMPANY_SIZE_OPTIONS.map(
                      (size) => (
                        <option
                          key={size.value}
                          value={size.value}
                        >
                          {size.label}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Headquarters
                  </Label>
                  <Input
                    value={
                      formData.headquarters || ''
                    }
                    onChange={(e) =>
                      handleFormChange(
                        'headquarters',
                        e.target.value
                      )
                    }
                    placeholder="e.g. San Francisco, CA"
                    className="rounded-xl h-12 bg-background border-border/60 shadow-xs text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Founded Year
                  </Label>
                  <Input
                    type="number"
                    value={
                      formData.founded_year || ''
                    }
                    onChange={(e) =>
                      handleFormChange(
                        'founded_year',
                        e.target.value
                      )
                    }
                    placeholder="e.g. 2020"
                    className="rounded-xl h-12 bg-background border-border/60 shadow-xs text-sm"
                    min={1900}
                    max={new Date().getFullYear()}
                  />
                </div>
              </div>

              {/* REFERRAL */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Referral Program
                </Label>
                <Input
                  value={
                    formData.referral_program || ''
                  }
                  onChange={(e) =>
                    handleFormChange(
                      'referral_program',
                      e.target.value
                    )
                  }
                  placeholder="e.g. $500 referral bonus for successful hires"
                  className="rounded-xl h-12 bg-background border-border/60 shadow-xs text-sm"
                />
              </div>

              {/* TOGGLES */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-4 rounded-2xl bg-muted/30 border border-border/40">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <Switch
                    checked={
                      formData.is_verified || false
                    }
                    onCheckedChange={(checked) =>
                      handleFormChange(
                        'is_verified',
                        checked
                      )
                    }
                  />
                  <div>
                    <span className="text-sm font-semibold block">
                      Verified Company
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Display verified checkmark badge
                    </span>
                  </div>
                </label>
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <Switch
                    checked={
                      formData.is_featured || false
                    }
                    onCheckedChange={(checked) =>
                      handleFormChange(
                        'is_featured',
                        checked
                      )
                    }
                  />
                  <div>
                    <span className="text-sm font-semibold block">
                      Featured Company
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Highlight in directory and featured lists
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <DialogFooter className="gap-3 sm:gap-0 pt-2 border-t border-border/40">
              <Button
                variant="ghost"
                onClick={closeModal}
                className="rounded-xl h-11 px-5 font-semibold"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSubmitting}
                className="rounded-xl h-11 px-6 shadow-lg shadow-primary/25 font-semibold"
              >
                {isSubmitting && (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                )}
                {editingCompany
                  ? 'Save Changes'
                  : 'Create Company'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ==========================================
            DELETE DIALOG
        ========================================== */}
        <AlertDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
        >
          <AlertDialogContent className="rounded-3xl p-6 sm:p-8 backdrop-blur-2xl bg-card/95 border-border/60 shadow-2xl">
            <AlertDialogHeader className="space-y-3">
              <AlertDialogTitle className="text-xl font-bold">
                Delete Company Record
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm text-muted-foreground leading-relaxed">
                This action cannot be undone. This will permanently delete the company record and remove it from our platform database.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-3 sm:gap-0 mt-4">
              <AlertDialogCancel className="rounded-xl h-11 px-5">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="rounded-xl h-11 px-6 bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-lg shadow-destructive/25 font-semibold"
                onClick={() => {
                  if (companyToDelete) {
                    handleDelete(companyToDelete);
                    setCompanyToDelete(null);
                  }
                  setIsDeleteDialogOpen(false);
                }}
              >
                Delete Company
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* ==========================================
            BULK DELETE DIALOG
        ========================================== */}
        <AlertDialog
          open={isBulkDeleteDialogOpen}
          onOpenChange={setIsBulkDeleteDialogOpen}
        >
          <AlertDialogContent className="rounded-3xl p-6 sm:p-8 backdrop-blur-2xl bg-card/95 border-border/60 shadow-2xl">
            <AlertDialogHeader className="space-y-3">
              <AlertDialogTitle className="text-xl font-bold">
                Delete Selected Companies
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm text-muted-foreground leading-relaxed">
                This action cannot be undone. This will permanently delete{' '}
                <span className="font-semibold text-foreground">
                  {selectedCompanies.length} selected companies
                </span>{' '}
                and all associated platform records.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-3 sm:gap-0 mt-4">
              <AlertDialogCancel className="rounded-xl h-11 px-5">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="rounded-xl h-11 px-6 bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-lg shadow-destructive/25 font-semibold"
                onClick={handleBulkDelete}
              >
                Delete All ({selectedCompanies.length})
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// EXPORT WITH ERROR BOUNDARY
// ============================================

export default function AdminCompaniesPage() {
  return (
    <ErrorBoundary variant="default" showReport>
      <AdminCompaniesPageContent />
    </ErrorBoundary>
  );
}