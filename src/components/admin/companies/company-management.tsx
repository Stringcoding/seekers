'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  Loader2,
  CheckCircle2,
  RefreshCw,
  Grid,
  List,
  MapPin,
  Users,
  Briefcase,
  Star,
  ShieldCheck,
  Calendar,
  Sparkles,
  Layers,
  MoreVertical,
  Eye,
  ChevronLeft,
  ChevronRight,
  Download,
  Upload,
  Image as ImageIcon,
  SlidersHorizontal,
  Copy,
  BarChart3,
  TrendingUp,
  Settings,
  UserCog,
  MoreHorizontal,
  Pencil,
  Trash,
  Copy as CopyIcon,
  AlertTriangle,
  LayoutGrid,
  LayoutList,
  PanelTop,
  FileText,
  Globe,
  Link as LinkIcon,
  CalendarDays,
  Building2 as BuildingIcon,
  Users2,
  Eye as EyeIcon,
  MessageCircle,
  Shield,
  Code,
  Bot,
  Cloud,
  Zap,
  Award,
  Crown,
  Check
} from 'lucide-react';

// Import your UI components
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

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
  top_industries: { industry: string; count: number }[];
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

// Industry colors for badges
const INDUSTRY_COLORS: Record<string, string> = {
  'ai-ml': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  'data-science': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'software': 'bg-green-500/10 text-green-500 border-green-500/20',
  'cloud': 'bg-sky-500/10 text-sky-500 border-sky-500/20',
  'cybersecurity': 'bg-red-500/10 text-red-500 border-red-500/20',
  'robotics': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  'computer-vision': 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
  'nlp': 'bg-pink-500/10 text-pink-500 border-pink-500/20',
  'automation': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  'other': 'bg-gray-500/10 text-gray-500 border-gray-500/20',
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function AdminCompaniesPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  
  // Search & Filters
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
  
  // Pagination & Selection
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [isBulkActionLoading, setIsBulkActionLoading] = useState(false);
  
  // Modal states - FIXED: Properly managed
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<string | null>(null);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);

  // Form state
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

  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Auth Guard
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch data
  useEffect(() => {
    if (!isAdmin) return;
    fetchData();
  }, [isAdmin, debouncedSearch, filters, sortBy, sortOrder]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filters, sortBy, sortOrder]);

  // Filter and sort companies locally
  useEffect(() => {
    let result = [...companies];

    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      result = result.filter(c =>
        c.name.toLowerCase().includes(searchLower) ||
        c.slug.toLowerCase().includes(searchLower) ||
        c.description?.toLowerCase().includes(searchLower) ||
        c.headquarters?.toLowerCase().includes(searchLower) ||
        c.industry?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.verified === 'verified') {
      result = result.filter(c => c.is_verified);
    } else if (filters.verified === 'unverified') {
      result = result.filter(c => !c.is_verified);
    }

    if (filters.featured === 'featured') {
      result = result.filter(c => c.is_featured);
    } else if (filters.featured === 'unfeatured') {
      result = result.filter(c => !c.is_featured);
    }

    if (filters.hasJobs === 'has-jobs') {
      result = result.filter(c => c.job_count > 0);
    } else if (filters.hasJobs === 'no-jobs') {
      result = result.filter(c => c.job_count === 0);
    }

    if (filters.industry !== 'all') {
      result = result.filter(c => c.industry === filters.industry);
    }

    switch (sortBy) {
      case 'name':
        result.sort((a, b) => sortOrder === 'asc' 
          ? a.name.localeCompare(b.name) 
          : b.name.localeCompare(a.name));
        break;
      case 'newest':
        result.sort((a, b) => sortOrder === 'asc'
          ? new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
          : new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
        break;
      case 'oldest':
        result.sort((a, b) => sortOrder === 'asc'
          ? new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
          : new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime());
        break;
      case 'jobs':
        result.sort((a, b) => sortOrder === 'asc' 
          ? a.job_count - b.job_count 
          : b.job_count - a.job_count);
        break;
      case 'applications':
        result.sort((a, b) => sortOrder === 'asc'
          ? a.total_applications - b.total_applications
          : b.total_applications - a.total_applications);
        break;
      case 'views':
        result.sort((a, b) => sortOrder === 'asc'
          ? a.total_views - b.total_views
          : b.total_views - a.total_views);
        break;
      case 'engagement':
        result.sort((a, b) => sortOrder === 'asc'
          ? (a.total_applications + a.total_views) - (b.total_applications + b.total_views)
          : (b.total_applications + b.total_views) - (a.total_applications + a.total_views));
        break;
      case 'growth':
        result.sort((a, b) => sortOrder === 'asc'
          ? a.jobs_last_30_days - b.jobs_last_30_days
          : b.jobs_last_30_days - a.jobs_last_30_days);
        break;
      default:
        break;
    }

    setFilteredCompanies(result);
  }, [companies, debouncedSearch, filters, sortBy, sortOrder]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('*')
        .order('created_at', { ascending: false });

      if (companiesError) throw companiesError;

      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select('company_id, applications_count, views_count, is_featured, is_urgent, posted_at');

      if (jobsError) throw jobsError;

      const jobMetricsMap = new Map<string, {
        count: number;
        applications: number;
        views: number;
        featured: number;
        urgent: number;
        last30: number;
        applicationsLast30: number;
      }>();

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      for (const job of jobsData || []) {
        if (!job.company_id) continue;
        const current = jobMetricsMap.get(job.company_id) || {
          count: 0, applications: 0, views: 0,
          featured: 0, urgent: 0, last30: 0, applicationsLast30: 0,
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

      const processedCompanies = (companiesData || []).map((company: any) => {
        const metrics = jobMetricsMap.get(company.id) || {
          count: 0, applications: 0, views: 0,
          featured: 0, urgent: 0, last30: 0, applicationsLast30: 0,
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
          avg_applications_per_job: metrics.count > 0 ? metrics.applications / metrics.count : 0,
        };
      });

      setCompanies(processedCompanies);

      const totalJobs = jobsData?.length || 0;
      const totalApps = jobsData?.reduce((sum, j) => sum + (j.applications_count || 0), 0) || 0;
      const totalViews = jobsData?.reduce((sum, j) => sum + (j.views_count || 0), 0) || 0;
      const withJobsCount = Array.from(jobMetricsMap.values()).filter(m => m.count > 0).length;

      const industryCount = new Map<string, number>();
      for (const company of companiesData || []) {
        if (company.industry) {
          industryCount.set(company.industry, (industryCount.get(company.industry) || 0) + 1);
        }
      }
      const topIndustries = Array.from(industryCount.entries())
        .map(([industry, count]) => ({ industry, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setStats({
        total: companiesData?.length || 0,
        verified: (companiesData || []).filter((c: any) => c.is_verified).length,
        featured: (companiesData || []).filter((c: any) => c.is_featured).length,
        with_jobs: withJobsCount,
        total_jobs: totalJobs,
        total_applications: totalApps,
        total_views: totalViews,
        new_this_week: (companiesData || []).filter((c: any) => 
          new Date(c.created_at) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        ).length,
        new_this_month: (companiesData || []).filter((c: any) => 
          new Date(c.created_at) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        ).length,
        avg_jobs_per_company: companiesData?.length > 0 ? totalJobs / companiesData.length : 0,
        avg_applications_per_company: companiesData?.length > 0 ? totalApps / companiesData.length : 0,
        top_industries: topIndustries,
        growth_rate: (companiesData || []).filter((c: any) => 
          new Date(c.created_at) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        ).length / Math.max(1, (companiesData || []).filter((c: any) => 
          new Date(c.created_at) < new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        ).length) * 100,
        engagement_rate: totalApps > 0 && totalViews > 0 ? (totalApps / totalViews) * 100 : 0,
      });

    } catch (error: any) {
      console.error('Error fetching data:', error);
      addError('Failed to load companies and stats');
    } finally {
      setIsLoading(false);
    }
  }, [supabase, addError]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
    addSuccess('Companies refreshed successfully');
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'name' && !editingCompany) {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = `company-logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('company-logos')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        const { error: fallbackError } = await supabase.storage
          .from('public')
          .upload(filePath, file);

        if (fallbackError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('public')
          .getPublicUrl(filePath);

        handleFormChange('logo_url', publicUrl);
      } else {
        const { data: { publicUrl } } = supabase.storage
          .from('company-logos')
          .getPublicUrl(filePath);

        handleFormChange('logo_url', publicUrl);
      }

      addSuccess('Logo uploaded successfully');
    } catch (error: any) {
      console.error('Error uploading logo:', error);
      addError(error.message || 'Failed to upload logo. You can also paste an image URL directly.');
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = 'Company name is required';
    if (!formData.slug?.trim()) errors.slug = 'Slug is required';
    else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }
    if (formData.website_url && !/^https?:\/\/.+/.test(formData.website_url)) {
      errors.website_url = 'Please enter a valid URL (e.g., https://example.com)';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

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
        referral_program: formData.referral_program?.trim() || null,
        is_verified: formData.is_verified || false,
        is_featured: formData.is_featured || false,
        founded_year: formData.founded_year ? Number(formData.founded_year) : null,
        headquarters: formData.headquarters?.trim() || null,
        company_size: formData.company_size || null,
        industry: formData.industry || null,
      };

      if (editingCompany) {
        const { data: existing } = await supabase
          .from('companies')
          .select('id')
          .eq('slug', payload.slug)
          .neq('id', editingCompany.id)
          .maybeSingle();

        if (existing) {
          setFormErrors({ slug: 'A company with this slug already exists' });
          setIsSubmitting(false);
          return;
        }

        const { error } = await supabase
          .from('companies')
          .update(payload)
          .eq('id', editingCompany.id);

        if (error) throw error;
        addSuccess('Company updated successfully');
      } else {
        const { data: existing } = await supabase
          .from('companies')
          .select('id, name, slug')
          .or(`name.ilike.${payload.name},slug.eq.${payload.slug}`)
          .maybeSingle();

        if (existing) {
          if (existing.name.toLowerCase() === payload.name?.toLowerCase()) {
            setFormErrors({ name: 'A company with this name already exists' });
          } else {
            setFormErrors({ slug: 'A company with this slug already exists' });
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

  const handleDelete = async (id: string) => {
    try {
      const { data: jobs, error: jobsError } = await supabase
        .from('jobs')
        .select('id')
        .eq('company_id', id)
        .limit(1);

      if (jobsError) throw jobsError;

      if (jobs && jobs.length > 0) {
        addError('Cannot delete company with active jobs. Remove jobs first.');
        return;
      }

      const { error } = await supabase
        .from('companies')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setSelectedCompanies(prev => prev.filter(item => item !== id));
      await fetchData();
      addSuccess('Company deleted successfully');
    } catch (error: any) {
      console.error('Delete error:', error);
      addError(error.message || 'Failed to delete company');
    }
  };

  // Bulk Operations
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCompanies(paginatedCompanies.map(c => c.id));
    } else {
      setSelectedCompanies([]);
    }
  };

  const handleSelectCompany = (id: string) => {
    setSelectedCompanies(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkVerify = async (verifiedState: boolean) => {
    if (selectedCompanies.length === 0) return;
    setIsBulkActionLoading(true);
    try {
      const { error } = await supabase
        .from('companies')
        .update({ 
          is_verified: verifiedState, 
          updated_at: new Date().toISOString() 
        })
        .in('id', selectedCompanies);

      if (error) throw error;
      addSuccess(`Successfully ${verifiedState ? 'verified' : 'unverified'} ${selectedCompanies.length} companies`);
      setSelectedCompanies([]);
      await fetchData();
    } catch (error: any) {
      addError('Failed to execute bulk update');
    } finally {
      setIsBulkActionLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedCompanies.length === 0) return;
    
    const { data: companiesWithJobs } = await supabase
      .from('jobs')
      .select('company_id')
      .in('company_id', selectedCompanies)
      .limit(1);

    if (companiesWithJobs && companiesWithJobs.length > 0) {
      addError('Some selected companies have active jobs. Remove jobs first.');
      return;
    }

    setIsBulkActionLoading(true);
    try {
      const { error } = await supabase
        .from('companies')
        .delete()
        .in('id', selectedCompanies);

      if (error) throw error;
      addSuccess(`Successfully deleted ${selectedCompanies.length} companies`);
      setSelectedCompanies([]);
      await fetchData();
    } catch (error: any) {
      addError('Failed to delete selected companies');
    } finally {
      setIsBulkActionLoading(false);
      setIsBulkDeleteDialogOpen(false);
    }
  };

  const handleBulkFeature = async (featuredState: boolean) => {
    if (selectedCompanies.length === 0) return;
    setIsBulkActionLoading(true);
    try {
      const { error } = await supabase
        .from('companies')
        .update({ 
          is_featured: featuredState, 
          updated_at: new Date().toISOString() 
        })
        .in('id', selectedCompanies);

      if (error) throw error;
      addSuccess(`Successfully ${featuredState ? 'featured' : 'unfeatured'} ${selectedCompanies.length} companies`);
      setSelectedCompanies([]);
      await fetchData();
    } catch (error: any) {
      addError('Failed to execute bulk update');
    } finally {
      setIsBulkActionLoading(false);
    }
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const dataToExport = selectedCompanies.length > 0
        ? filteredCompanies.filter(c => selectedCompanies.includes(c.id))
        : filteredCompanies;

      const headers = [
        'Name', 'Slug', 'Verified', 'Featured', 'Jobs', 'Applications', 'Views',
        'Location', 'Size', 'Industry', 'Website', 'Referral Program', 'Founded',
        'Joined', 'Last Updated'
      ];
      
      const rows = dataToExport.map(c => [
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
        c.created_at ? new Date(c.created_at).toLocaleDateString() : '',
        c.updated_at ? new Date(c.updated_at).toLocaleDateString() : '',
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `companies-export-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addSuccess(`Exported ${dataToExport.length} companies successfully`);
    } catch (error) {
      addError('Failed to export CSV');
    } finally {
      setIsExporting(false);
    }
  };

  // ============================================
  // FIXED: Modal Control Functions
  // ============================================

  const openCreateModal = () => {
    console.log('🔄 Opening Create Modal');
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

  const openEditModal = (company: Company) => {
    console.log('✏️ Opening Edit Modal for:', company.name);
    console.log('Company data:', company);
    
    // Set the editing company
    setEditingCompany(company);
    
    // Populate form data with company data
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
    console.log('✅ Modal should now be open');
  };

  const closeModal = () => {
    console.log('🔒 Closing Modal');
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

  // Pagination
  const totalPages = Math.ceil(filteredCompanies.length / itemsPerPage) || 1;
  const paginatedCompanies = filteredCompanies.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Render helpers
  const getIndustryColor = (industry: string) => {
    return INDUSTRY_COLORS[industry] || INDUSTRY_COLORS['other'];
  };

  const getIndustryLabel = (industry: string) => {
    const option = INDUSTRY_OPTIONS.find(i => i.value === industry);
    return option?.label || industry;
  };

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen p-4 sm:p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-border/40 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
              <Building2 className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Company Hub</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Manage AI companies, badges, and platform listings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Button 
              variant="outline" 
              onClick={handleExportCSV} 
              disabled={isExporting || filteredCompanies.length === 0} 
              className="rounded-xl gap-2"
            >
              {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              Export
            </Button>
            <Button 
              variant="outline" 
              onClick={handleRefresh} 
              disabled={isRefreshing} 
              className="rounded-xl gap-2"
            >
              <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
              Refresh
            </Button>
            <Button 
              onClick={openCreateModal} 
              className="rounded-xl gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Company
            </Button>
          </div>
        </header>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            <Card className="p-4 bg-card/30 backdrop-blur-md border-border/40">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-2xl font-bold mt-1">{stats.total}</p>
            </Card>
            <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
              <p className="text-xs text-muted-foreground">Verified</p>
              <p className="text-2xl font-bold text-emerald-500 mt-1">{stats.verified}</p>
            </Card>
            <Card className="p-4 bg-amber-500/5 border-amber-500/20">
              <p className="text-xs text-muted-foreground">Featured</p>
              <p className="text-2xl font-bold text-amber-500 mt-1">{stats.featured}</p>
            </Card>
            <Card className="p-4 bg-blue-500/5 border-blue-500/20">
              <p className="text-xs text-muted-foreground">With Jobs</p>
              <p className="text-2xl font-bold text-blue-500 mt-1">{stats.with_jobs}</p>
            </Card>
            <Card className="p-4 bg-purple-500/5 border-purple-500/20">
              <p className="text-xs text-muted-foreground">Total Jobs</p>
              <p className="text-2xl font-bold text-purple-500 mt-1">{stats.total_jobs}</p>
            </Card>
            <Card className="p-4 bg-indigo-500/5 border-indigo-500/20">
              <p className="text-xs text-muted-foreground">Applications</p>
              <p className="text-2xl font-bold text-indigo-500 mt-1">{stats.total_applications}</p>
            </Card>
            <Card className="p-4 bg-sky-500/5 border-sky-500/20">
              <p className="text-xs text-muted-foreground">Views</p>
              <p className="text-2xl font-bold text-sky-500 mt-1">{stats.total_views}</p>
            </Card>
            <Card className="p-4 bg-rose-500/5 border-rose-500/20">
              <p className="text-xs text-muted-foreground">This Week</p>
              <p className="text-2xl font-bold text-rose-500 mt-1">{stats.new_this_week}</p>
            </Card>
          </div>
        )}

        {/* Bulk Actions */}
        {selectedCompanies.length > 0 && (
          <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/10 border border-primary/20 animate-in fade-in-50">
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="rounded-lg px-3 py-1.5 text-sm font-semibold">
                {selectedCompanies.length} selected
              </Badge>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                disabled={isBulkActionLoading}
                onClick={() => handleBulkVerify(true)}
                className="rounded-xl gap-1 text-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Verify
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isBulkActionLoading}
                onClick={() => handleBulkVerify(false)}
                className="rounded-xl gap-1 text-xs"
              >
                <X className="h-3.5 w-3.5 text-amber-500" />
                Unverify
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isBulkActionLoading}
                onClick={() => handleBulkFeature(true)}
                className="rounded-xl gap-1 text-xs"
              >
                <Star className="h-3.5 w-3.5 text-amber-500" />
                Feature
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={isBulkActionLoading}
                onClick={() => setIsBulkDeleteDialogOpen(true)}
                className="rounded-xl gap-1 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete All
              </Button>
            </div>
          </div>
        )}

        {/* Filters & Search */}
        <Card className="p-4 bg-card/40 backdrop-blur-xl border-border/40">
          <div className="flex flex-col lg:flex-row items-center gap-4">
            <div className="relative w-full lg:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search companies, slugs, or locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-xl bg-background/50"
              />
            </div>

            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="rounded-xl gap-2 shrink-0"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              <Badge variant="secondary" className="ml-1 rounded-full px-2 py-0 text-[10px]">
                {Object.values(filters).filter(v => v !== 'all').length}
              </Badge>
            </Button>

            <div className="flex bg-background/40 border border-border/40 rounded-xl p-1 shrink-0">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 rounded-lg transition-all',
                  viewMode === 'grid' && 'bg-primary text-primary-foreground'
                )}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded-lg transition-all',
                  viewMode === 'list' && 'bg-primary text-primary-foreground'
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            <Select
              value={sortBy}
              onValueChange={setSortBy}
            >
              <SelectTrigger className="w-[180px] rounded-xl">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="rounded-xl shrink-0"
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </Button>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border/30 animate-in slide-in-from-top-2">
              <div>
                <Label className="text-xs font-medium text-muted-foreground">Verification</Label>
                <Select
                  value={filters.verified}
                  onValueChange={(value: any) => setFilters(prev => ({ ...prev, verified: value }))}
                >
                  <SelectTrigger className="mt-1.5 rounded-xl">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="verified">Verified Only</SelectItem>
                    <SelectItem value="unverified">Unverified Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-medium text-muted-foreground">Featured</Label>
                <Select
                  value={filters.featured}
                  onValueChange={(value: any) => setFilters(prev => ({ ...prev, featured: value }))}
                >
                  <SelectTrigger className="mt-1.5 rounded-xl">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="featured">Featured Only</SelectItem>
                    <SelectItem value="unfeatured">Unfeatured Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-medium text-muted-foreground">Jobs</Label>
                <Select
                  value={filters.hasJobs}
                  onValueChange={(value: any) => setFilters(prev => ({ ...prev, hasJobs: value }))}
                >
                  <SelectTrigger className="mt-1.5 rounded-xl">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="has-jobs">Has Jobs</SelectItem>
                    <SelectItem value="no-jobs">No Jobs</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-medium text-muted-foreground">Industry</Label>
                <Select
                  value={filters.industry}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, industry: value }))}
                >
                  <SelectTrigger className="mt-1.5 rounded-xl">
                    <SelectValue placeholder="All Industries" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Industries</SelectItem>
                    {INDUSTRY_OPTIONS.map(industry => (
                      <SelectItem key={industry.value} value={industry.value}>
                        {industry.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </Card>

        {/* Select All */}
        {paginatedCompanies.length > 0 && (
          <div className="flex items-center justify-between px-2 text-xs text-muted-foreground">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={selectedCompanies.length === paginatedCompanies.length && paginatedCompanies.length > 0}
                onChange={(e) => handleSelectAll(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary h-4 w-4"
              />
              <span>Select all on this page ({paginatedCompanies.length})</span>
            </label>
            <span>
              Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredCompanies.length)} of {filteredCompanies.length}
            </span>
          </div>
        )}

        {/* Company Grid/List */}
        {paginatedCompanies.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedCompanies.map(company => {
                const isSelected = selectedCompanies.includes(company.id);
                const industryColor = company.industry ? getIndustryColor(company.industry) : '';
                
                return (
                  <Card
                    key={company.id}
                    className={cn(
                      'group overflow-hidden transition-all duration-300 hover:shadow-xl',
                      'bg-card/30 backdrop-blur-xl border-border/40',
                      isSelected && 'border-primary/50 bg-primary/5 shadow-lg'
                    )}
                  >
                    <div className="p-6">
                      {/* Selection Checkbox */}
                      <div className="flex items-start justify-between mb-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectCompany(company.id)}
                          className="rounded border-border/60 text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                        />
                        
                        {/* Actions Dropdown - FIXED */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary/10"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48" sideOffset={5}>
                            <DropdownMenuItem 
                              className="cursor-pointer"
                              onClick={() => {
                                console.log('🔵 Edit clicked for:', company.name);
                                openEditModal(company);
                              }}
                            >
                              <Pencil className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="cursor-pointer"
                              onClick={() => {
                                navigator.clipboard.writeText(company.slug);
                                addSuccess('Slug copied to clipboard');
                              }}
                            >
                              <CopyIcon className="h-4 w-4 mr-2" />
                              Copy Slug
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-red-500 cursor-pointer"
                              onClick={() => {
                                setCompanyToDelete(company.id);
                                setIsDeleteDialogOpen(true);
                              }}
                            >
                              <Trash className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Logo & Name */}
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-secondary/30 flex items-center justify-center overflow-hidden border border-border/40 shrink-0">
                          {company.logo_url ? (
                            <img 
                              src={company.logo_url} 
                              alt={company.name} 
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <span className="text-2xl font-bold text-primary/60">
                              {company.name?.[0]?.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-lg truncate">{company.name}</h3>
                            {company.is_verified && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                                </TooltipTrigger>
                                <TooltipContent>Verified Company</TooltipContent>
                              </Tooltip>
                            )}
                            {company.is_featured && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <Star className="h-4 w-4 text-amber-500 fill-amber-500 shrink-0" />
                                </TooltipTrigger>
                                <TooltipContent>Featured Company</TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                          <p className="text-xs font-mono text-muted-foreground">/{company.slug}</p>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                        {company.description || 'No description provided.'}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {company.industry && (
                          <Badge className={cn('rounded-full px-3 py-1 text-xs', industryColor)}>
                            {getIndustryLabel(company.industry)}
                          </Badge>
                        )}
                        {company.headquarters && (
                          <Badge variant="outline" className="gap-1 rounded-full px-3 py-1 text-xs">
                            <MapPin className="h-3 w-3" />
                            {company.headquarters}
                          </Badge>
                        )}
                        {company.referral_program && (
                          <Badge variant="outline" className="gap-1 rounded-full px-3 py-1 text-xs text-emerald-500 border-emerald-500/30">
                            <Sparkles className="h-3 w-3" />
                            Referral
                          </Badge>
                        )}
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border/30">
                        <div className="text-center">
                          <p className="text-lg font-bold">{company.job_count}</p>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Jobs</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold">{company.total_applications}</p>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Apps</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold">{company.total_views}</p>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Views</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedCompanies.map(company => {
                const isSelected = selectedCompanies.includes(company.id);
                const industryColor = company.industry ? getIndustryColor(company.industry) : '';
                
                return (
                  <Card
                    key={company.id}
                    className={cn(
                      'p-4 bg-card/30 backdrop-blur-xl border-border/40 transition-all hover:shadow-lg',
                      isSelected && 'border-primary/50 bg-primary/5'
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectCompany(company.id)}
                        className="rounded border-border/60 text-primary focus:ring-primary h-4 w-4 cursor-pointer shrink-0"
                      />
                      
                      <div className="w-12 h-12 rounded-xl bg-secondary/30 flex items-center justify-center overflow-hidden border border-border/40 shrink-0">
                        {company.logo_url ? (
                          <img 
                            src={company.logo_url} 
                            alt={company.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <span className="text-xl font-bold text-primary/60">
                            {company.name?.[0]?.toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold">{company.name}</h3>
                          {company.is_verified && (
                            <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                          )}
                          {company.is_featured && (
                            <Star className="h-4 w-4 text-amber-500 fill-amber-500 shrink-0" />
                          )}
                          {company.industry && (
                            <Badge className={cn('rounded-full px-2 py-0 text-[10px]', industryColor)}>
                              {getIndustryLabel(company.industry)}
                            </Badge>
                          )}
                          {company.headquarters && (
                            <Badge variant="outline" className="gap-1 rounded-full px-2 py-0 text-[10px]">
                              <MapPin className="h-2.5 w-2.5" />
                              {company.headquarters}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {company.description || 'No description provided.'}
                        </p>
                      </div>

                      <div className="flex items-center gap-6 shrink-0">
                        <div className="text-center">
                          <p className="text-sm font-bold">{company.job_count}</p>
                          <p className="text-[10px] text-muted-foreground">Jobs</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold">{company.total_applications}</p>
                          <p className="text-[10px] text-muted-foreground">Apps</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold">{company.total_views}</p>
                          <p className="text-[10px] text-muted-foreground">Views</p>
                        </div>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full shrink-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem 
                            className="cursor-pointer"
                            onClick={() => openEditModal(company)}
                          >
                            <Pencil className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-500 cursor-pointer"
                            onClick={() => {
                              setCompanyToDelete(company.id);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            <Trash className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </Card>
                );
              })}
            </div>
          )
        ) : (
          <div className="text-center py-20 rounded-3xl bg-card/20 backdrop-blur-xl border-border/40 space-y-4">
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground" />
            <h3 className="text-lg font-bold">No companies found</h3>
            <p className="text-sm text-muted-foreground">Try adjusting your filters or search terms.</p>
            <Button onClick={openCreateModal}>Add Company</Button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-card/30 border border-border/40">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Rows per page:</span>
              <Select
                value={String(itemsPerPage)}
                onValueChange={(value) => {
                  setItemsPerPage(Number(value));
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-[70px] rounded-lg h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ITEMS_PER_PAGE_OPTIONS.map(opt => (
                    <SelectItem key={opt} value={String(opt)}>{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="rounded-xl gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="text-xs font-medium px-3">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="rounded-xl gap-1"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ============================================
            EDIT MODAL - FIXED with key prop
        ============================================ */}
        <Dialog 
          open={isModalOpen} 
          onOpenChange={(open) => {
            console.log('🔄 Dialog open state changing to:', open);
            if (!open) closeModal();
          }}
        >
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingCompany ? `Edit ${editingCompany.name}` : 'Create New Company'}
              </DialogTitle>
              <DialogDescription>
                {editingCompany 
                  ? 'Update company details, verification status, and brand metadata.'
                  : 'Configure platform settings, verification status, and brand metadata.'
                }
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* Logo Upload */}
              <div className="space-y-3">
                <Label className="text-xs font-semibold uppercase text-muted-foreground">Company Logo</Label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-secondary/30 border border-border/60 flex items-center justify-center overflow-hidden shrink-0">
                    {formData.logo_url ? (
                      <img src={formData.logo_url} alt="Logo preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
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
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-xl"
                      >
                        {isUploadingLogo ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Upload className="h-4 w-4 mr-2" />}
                        Upload
                      </Button>
                    </div>
                    <Input
                      placeholder="Or paste image URL"
                      value={formData.logo_url || ''}
                      onChange={(e) => handleFormChange('logo_url', e.target.value)}
                      className="rounded-xl text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Company Name *</Label>
                  <Input
                    value={formData.name || ''}
                    onChange={(e) => handleFormChange('name', e.target.value)}
                    placeholder="e.g. Scale AI"
                    className="mt-1.5 rounded-xl"
                  />
                  {formErrors.name && <p className="text-xs text-destructive mt-1">{formErrors.name}</p>}
                </div>

                <div>
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Slug *</Label>
                  <Input
                    value={formData.slug || ''}
                    onChange={(e) => handleFormChange('slug', e.target.value)}
                    placeholder="e.g. scale-ai"
                    className="mt-1.5 rounded-xl"
                    disabled={!!editingCompany}
                  />
                  {formErrors.slug && <p className="text-xs text-destructive mt-1">{formErrors.slug}</p>}
                  {editingCompany && (
                    <p className="text-xs text-muted-foreground mt-1">Slug cannot be changed after creation</p>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold uppercase text-muted-foreground">Description</Label>
                <Textarea
                  value={formData.description || ''}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  placeholder="Brief overview of the company..."
                  className="mt-1.5 rounded-xl"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Website URL</Label>
                  <Input
                    value={formData.website_url || ''}
                    onChange={(e) => handleFormChange('website_url', e.target.value)}
                    placeholder="https://company.com"
                    className="mt-1.5 rounded-xl"
                  />
                  {formErrors.website_url && <p className="text-xs text-destructive mt-1">{formErrors.website_url}</p>}
                </div>

                <div>
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Industry</Label>
                  <Select
                    value={formData.industry || ''}
                    onValueChange={(value) => handleFormChange('industry', value)}
                  >
                    <SelectTrigger className="mt-1.5 rounded-xl">
                      <SelectValue placeholder="Select Industry" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDUSTRY_OPTIONS.map(industry => (
                        <SelectItem key={industry.value} value={industry.value}>
                          {industry.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Company Size</Label>
                  <Select
                    value={formData.company_size || ''}
                    onValueChange={(value) => handleFormChange('company_size', value)}
                  >
                    <SelectTrigger className="mt-1.5 rounded-xl">
                      <SelectValue placeholder="Select Size" />
                    </SelectTrigger>
                    <SelectContent>
                      {COMPANY_SIZE_OPTIONS.map(size => (
                        <SelectItem key={size.value} value={size.value}>
                          {size.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Headquarters</Label>
                  <Input
                    value={formData.headquarters || ''}
                    onChange={(e) => handleFormChange('headquarters', e.target.value)}
                    placeholder="e.g. San Francisco, CA"
                    className="mt-1.5 rounded-xl"
                  />
                </div>

                <div>
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Founded Year</Label>
                  <Input
                    type="number"
                    value={formData.founded_year || ''}
                    onChange={(e) => handleFormChange('founded_year', e.target.value)}
                    placeholder="e.g. 2020"
                    className="mt-1.5 rounded-xl"
                    min={1900}
                    max={new Date().getFullYear()}
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold uppercase text-muted-foreground">Referral Program</Label>
                <Input
                  value={formData.referral_program || ''}
                  onChange={(e) => handleFormChange('referral_program', e.target.value)}
                  placeholder="e.g. $500 referral bonus"
                  className="mt-1.5 rounded-xl"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Switch
                    checked={formData.is_verified || false}
                    onCheckedChange={(checked) => handleFormChange('is_verified', checked)}
                  />
                  <span className="text-sm font-medium">Verified Company</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <Switch
                    checked={formData.is_featured || false}
                    onCheckedChange={(checked) => handleFormChange('is_featured', checked)}
                  />
                  <span className="text-sm font-medium">Featured Company</span>
                </label>
              </div>
            </div>

            <DialogFooter>
              <Button variant="ghost" onClick={closeModal} className="rounded-xl">Cancel</Button>
              <Button onClick={handleSave} disabled={isSubmitting} className="rounded-xl">
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {editingCompany ? 'Save Changes' : 'Create Company'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Company</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the company
                and all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  if (companyToDelete) {
                    handleDelete(companyToDelete);
                    setCompanyToDelete(null);
                  }
                  setIsDeleteDialogOpen(false);
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Bulk Delete Confirmation */}
        <AlertDialog open={isBulkDeleteDialogOpen} onOpenChange={setIsBulkDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Selected Companies</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete {selectedCompanies.length} companies                and all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleBulkDelete}
              >
                Delete All
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}