'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  Plus,
  Search,
  Edit,
  Trash2,
  Save,
  X,
  Loader2,
  CheckCircle2,
  RefreshCw,
  Grid,
  List,
  Globe,
  MapPin,
  Users,
  Briefcase,
  Star,
  ShieldCheck,
  Calendar,
  Sparkles,
  Layers,
  ArrowUpRight,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  Eye,
  Link as LinkIcon,
  Mail,
  Phone,
  Award,
  Target,
  UsersRound,
  BriefcaseBusiness,
  Coins,
  CalendarDays,
  Hourglass,
  BadgeCheck,
  Rocket,
  Flame,
  Crown,
  Sparkle,
  Wand2,
  Zap as ZapIcon,
  Settings,
  Bookmark,
  Tag,
  AlertCircle,
  HelpCircle,
  Clock,
  TrendingUp,
  BarChart3,
  Info,
  PlusCircle,
  MinusCircle,
  Upload,
  Image,
  ExternalLink,
  MoreVertical,
  Copy,
  Check
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
  is_verified?: boolean;
  is_featured?: boolean;
  founded_year?: number | null;
  headquarters?: string | null;
  company_size?: string | null;
  industry?: string | null;
  created_at?: string;
  updated_at?: string;
  job_count?: number;
  total_applications?: number;
  total_views?: number;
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
];

const ITEMS_PER_PAGE = 12;

// ============================================
// COMPONENT
// ============================================

export default function AdminCompaniesPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [companies, setCompanies] = useState<Company[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState({
    verified: 'all' as 'all' | 'verified' | 'unverified',
    featured: 'all' as 'all' | 'featured' | 'unfeatured',
    hasJobs: 'all' as 'all' | 'has-jobs' | 'no-jobs',
    industry: 'all',
  });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [viewingCompany, setViewingCompany] = useState<Company | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [formProgress, setFormProgress] = useState(0);
  const [showHelp, setShowHelp] = useState<Record<string, boolean>>({});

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

  // Auth Guard
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch companies
  useEffect(() => {
    if (!isAdmin) return;
    fetchCompanies();
    fetchStats();
  }, [isAdmin]);

  // Calculate form progress
  useEffect(() => {
    const requiredFields = [
      formData.name,
      formData.slug,
    ];
    const filledCount = requiredFields.filter(f => f && f.trim && f.trim().length > 0).length;
    const progress = Math.round((filledCount / requiredFields.length) * 100);
    setFormProgress(progress);
  }, [formData]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filters, sortBy, sortOrder]);

  const fetchStats = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('companies')
        .select('*');

      if (error) throw error;

      const now = new Date();
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      const monthAgo = new Date(now);
      monthAgo.setMonth(monthAgo.getMonth() - 1);

      // Get job counts for each company
      let totalJobs = 0;
      let totalApps = 0;
      let totalViews = 0;
      let withJobs = 0;

      for (const company of data || []) {
        const { count: jobCount } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .eq('company_id', company.id);
        
        const jobCountNum = jobCount || 0;
        totalJobs += jobCountNum;
        if (jobCountNum > 0) withJobs++;

        const { data: jobs } = await supabase
          .from('jobs')
          .select('applications_count, views_count')
          .eq('company_id', company.id);
        
        totalApps += jobs?.reduce((sum, j) => sum + (j.applications_count || 0), 0) || 0;
        totalViews += jobs?.reduce((sum, j) => sum + (j.views_count || 0), 0) || 0;
      }

      const statsData: Stats = {
        total: data.length,
        verified: data.filter((c: any) => c.is_verified).length,
        featured: data.filter((c: any) => c.is_featured).length,
        with_jobs: withJobs,
        total_jobs: totalJobs,
        total_applications: totalApps,
        total_views: totalViews,
        new_this_week: data.filter((c: any) => new Date(c.created_at) >= weekAgo).length,
        new_this_month: data.filter((c: any) => new Date(c.created_at) >= monthAgo).length,
      };

      setStats(statsData);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [supabase]);

  const fetchCompanies = useCallback(async () => {
    setIsLoading(true);

    try {
      let query = supabase
        .from('companies')
        .select('*');

      // Apply search
      if (searchQuery) {
        query = query.or(
          `name.ilike.%${searchQuery}%,slug.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,headquarters.ilike.%${searchQuery}%`
        );
      }

      // Apply filters
      if (filters.verified === 'verified') {
        query = query.eq('is_verified', true);
      } else if (filters.verified === 'unverified') {
        query = query.eq('is_verified', false);
      }

      if (filters.featured === 'featured') {
        query = query.eq('is_featured', true);
      } else if (filters.featured === 'unfeatured') {
        query = query.eq('is_featured', false);
      }

      if (filters.industry !== 'all') {
        query = query.eq('industry', filters.industry);
      }

      // Apply sorting
      switch (sortBy) {
        case 'name':
          query = query.order('name', { ascending: sortOrder === 'asc' });
          break;
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        default:
          query = query.order('name', { ascending: true });
      }

      const { data, error } = await query;

      if (error) throw error;

      // Get job counts and other metrics
      const companiesWithData = await Promise.all(
        (data || []).map(async (company: Company) => {
          // Get job count
          const { count: jobCount, error: jobError } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .eq('company_id', company.id);

          if (jobError) throw jobError;

          // Get total applications
          const { data: jobs, error: jobsError } = await supabase
            .from('jobs')
            .select('applications_count, views_count')
            .eq('company_id', company.id);

          if (jobsError) throw jobsError;

          const totalApps = jobs?.reduce((sum, j) => sum + (j.applications_count || 0), 0) || 0;
          const totalViews = jobs?.reduce((sum, j) => sum + (j.views_count || 0), 0) || 0;

          return {
            ...company,
            job_count: jobCount || 0,
            total_applications: totalApps,
            total_views: totalViews,
          };
        })
      );

      // Post-process sorting for metrics that need aggregation
      let sortedCompanies = companiesWithData;
      if (sortBy === 'jobs') {
        sortedCompanies.sort((a, b) => {
          const aVal = a.job_count || 0;
          const bVal = b.job_count || 0;
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });
      } else if (sortBy === 'applications') {
        sortedCompanies.sort((a, b) => {
          const aVal = a.total_applications || 0;
          const bVal = b.total_applications || 0;
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });
      } else if (sortBy === 'views') {
        sortedCompanies.sort((a, b) => {
          const aVal = a.total_views || 0;
          const bVal = b.total_views || 0;
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });
      }

      // Apply hasJobs filter post-sorting
      if (filters.hasJobs === 'has-jobs') {
        sortedCompanies = sortedCompanies.filter(c => (c.job_count || 0) > 0);
      } else if (filters.hasJobs === 'no-jobs') {
        sortedCompanies = sortedCompanies.filter(c => (c.job_count || 0) === 0);
      }

      setCompanies(sortedCompanies);
    } catch (error: any) {
      console.error('Error fetching companies:', error);
      addError('Failed to load companies');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, filters, sortBy, sortOrder, addError, supabase]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchCompanies();
    await fetchStats();
    setIsRefreshing(false);
    addSuccess('Companies refreshed');
  };

  // Handle Export CSV
  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const { data, error } = await supabase
        .from('companies')
        .select('*');

      if (error) throw error;

      const headers = ['Name', 'Slug', 'Verified', 'Featured', 'Jobs', 'Applications', 'Views', 'Location', 'Size', 'Industry', 'Website', 'Referral Program', 'Founded', 'Joined'];
      const rows = (data || []).map((c: any) => [
        c.name,
        c.slug,
        c.is_verified ? 'Yes' : 'No',
        c.is_featured ? 'Yes' : 'No',
        c.job_count || 0,
        c.total_applications || 0,
        c.total_views || 0,
        c.headquarters || '',
        c.company_size || '',
        c.industry || '',
        c.website_url || '',
        c.referral_program || '',
        c.founded_year || '',
        new Date(c.created_at).toLocaleDateString(),
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `companies-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addSuccess('CSV exported successfully');
    } catch (error: any) {
      console.error('Error exporting companies:', error);
      addError('Failed to export companies');
    } finally {
      setIsExporting(false);
    }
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
      if (field === 'name') {
        updated.slug = generateSlug(value);
      }
      return updated;
    });

    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const toggleHelp = (field: string) => {
    setShowHelp(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      errors.name = 'Company name is required';
    } else if (formData.name.length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!formData.slug?.trim()) {
      errors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Check if slug exists
      const { data: existing, error: checkError } = await supabase
        .from('companies')
        .select('slug')
        .eq('slug', formData.slug)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        setFormErrors({ slug: 'A company with this slug already exists' });
        setIsSubmitting(false);
        return;
      }

      const { data, error } = await supabase
        .from('companies')
        .insert({
          name: formData.name,
          slug: formData.slug,
          description: formData.description || null,
          logo_url: formData.logo_url || null,
          website_url: formData.website_url || null,
          referral_program: formData.referral_program || null,
          is_verified: formData.is_verified || false,
          is_featured: formData.is_featured || false,
          founded_year: formData.founded_year || null,
          headquarters: formData.headquarters || null,
          company_size: formData.company_size || null,
          industry: formData.industry || null,
        })
        .select()
        .single();

      if (error) throw error;

      setCompanies(prev => [{ ...data, job_count: 0, total_applications: 0, total_views: 0 }, ...prev]);
      setIsCreating(false);
      resetForm();
      fetchStats();
      addSuccess('Company created successfully');

    } catch (error: any) {
      console.error('Error creating company:', error);
      addError('Failed to create company');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Check if slug exists for other companies
      const { data: existing, error: checkError } = await supabase
        .from('companies')
        .select('slug')
        .eq('slug', formData.slug)
        .neq('id', id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        setFormErrors({ slug: 'A company with this slug already exists' });
        setIsSubmitting(false);
        return;
      }

      const { data, error } = await supabase
        .from('companies')
        .update({
          name: formData.name,
          slug: formData.slug,
          description: formData.description || null,
          logo_url: formData.logo_url || null,
          website_url: formData.website_url || null,
          referral_program: formData.referral_program || null,
          is_verified: formData.is_verified || false,
          is_featured: formData.is_featured || false,
          founded_year: formData.founded_year || null,
          headquarters: formData.headquarters || null,
          company_size: formData.company_size || null,
          industry: formData.industry || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setCompanies(prev => prev.map(c => 
        c.id === id ? { ...data, job_count: c.job_count || 0, total_applications: c.total_applications || 0, total_views: c.total_views || 0 } : c
      ));
      setEditingId(null);
      resetForm();
      fetchStats();
      addSuccess('Company updated successfully');

    } catch (error: any) {
      console.error('Error updating company:', error);
      addError('Failed to update company');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this company? This action cannot be undone.')) return;

    try {
      // Check if company has jobs
      const { count, error: checkError } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('company_id', id);

      if (checkError) throw checkError;

      if (count && count > 0) {
        addError(`Cannot delete company with ${count} associated jobs. Remove the jobs first.`);
        return;
      }

      const { error } = await supabase
        .from('companies')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setCompanies(prev => prev.filter(c => c.id !== id));
      setSelectedCompanies(prev => prev.filter(selectedId => selectedId !== id));
      fetchStats();
      addSuccess('Company deleted successfully');

    } catch (error: any) {
      console.error('Error deleting company:', error);
      addError('Failed to delete company');
    }
  };

  // Bulk actions
  const handleBulkAction = async (action: 'delete' | 'verify' | 'unverify' | 'feature' | 'unfeature') => {
    if (selectedCompanies.length === 0) return;

    const actionLabels = {
      delete: 'delete',
      verify: 'verify',
      unverify: 'unverify',
      feature: 'feature',
      unfeature: 'unfeature',
    };

    if (!confirm(`Are you sure you want to ${actionLabels[action]} ${selectedCompanies.length} companies?`)) return;

    setIsBulkAction(true);
    try {
      let updateData: any = {};
      let operation;

      switch (action) {
        case 'delete':
          // Check if any companies have jobs
          const { data: jobsData } = await supabase
            .from('jobs')
            .select('company_id')
            .in('company_id', selectedCompanies);

          if (jobsData && jobsData.length > 0) {
            addError(`Cannot delete companies with associated jobs. Remove the jobs first.`);
            setIsBulkAction(false);
            return;
          }
          operation = supabase.from('companies').delete().in('id', selectedCompanies);
          break;
        case 'verify':
          updateData = { is_verified: true };
          operation = supabase.from('companies').update(updateData).in('id', selectedCompanies);
          break;
        case 'unverify':
          updateData = { is_verified: false };
          operation = supabase.from('companies').update(updateData).in('id', selectedCompanies);
          break;
        case 'feature':
          updateData = { is_featured: true };
          operation = supabase.from('companies').update(updateData).in('id', selectedCompanies);
          break;
        case 'unfeature':
          updateData = { is_featured: false };
          operation = supabase.from('companies').update(updateData).in('id', selectedCompanies);
          break;
      }

      const { error } = await operation;

      if (error) throw error;

      setSelectedCompanies([]);
      fetchCompanies();
      fetchStats();
      addSuccess(`${selectedCompanies.length} companies ${actionLabels[action]}d successfully`);
    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError(`Failed to ${actionLabels[action]} companies`);
    } finally {
      setIsBulkAction(false);
    }
  };

  const handleToggleVerified = async (id: string, currentStatus?: boolean) => {
    try {
      const { error } = await supabase
        .from('companies')
        .update({
          is_verified: !currentStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      setCompanies(prev => prev.map(c =>
        c.id === id ? { ...c, is_verified: !currentStatus } : c
      ));
      fetchStats();
      addSuccess(`Company ${!currentStatus ? 'verified' : 'unverified'}`);

    } catch (error: any) {
      console.error('Error toggling verification:', error);
      addError('Failed to update verification status');
    }
  };

  const handleToggleFeatured = async (id: string, currentStatus?: boolean) => {
    try {
      const { error } = await supabase
        .from('companies')
        .update({
          is_featured: !currentStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      setCompanies(prev => prev.map(c =>
        c.id === id ? { ...c, is_featured: !currentStatus } : c
      ));
      fetchStats();
      addSuccess(`Company ${!currentStatus ? 'featured' : 'unfeatured'}`);

    } catch (error: any) {
      console.error('Error toggling featured status:', error);
      addError('Failed to update featured status');
    }
  };

  const resetForm = () => {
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

  const startEditing = (company: Company) => {
    setEditingId(company.id);
    setFormData({
      name: company.name,
      slug: company.slug,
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
  };

  const cancelEditing = () => {
    setEditingId(null);
    resetForm();
  };

  // Toggle selection
  const toggleSelection = (id: string) => {
    setSelectedCompanies(prev =>
      prev.includes(id)
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedCompanies.length === paginatedCompanies.length) {
      setSelectedCompanies([]);
    } else {
      setSelectedCompanies(paginatedCompanies.map(c => c.id));
    }
  };

  const getStatusBadge = (company: Company) => {
    if (company.is_verified && company.is_featured) {
      return <Badge className="bg-gradient-to-r from-emerald-500 to-amber-500 text-white border-0">Premium Verified</Badge>;
    } else if (company.is_verified) {
      return <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">Verified</Badge>;
    } else if (company.is_featured) {
      return <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30">Featured</Badge>;
    }
    return <Badge variant="outline" className="text-muted-foreground">Standard</Badge>;
  };

  const getCompanySizeLabel = (size: string) => {
    const found = COMPANY_SIZE_OPTIONS.find(o => o.value === size);
    return found?.label || size || 'N/A';
  };

  const getIndustryLabel = (industry: string) => {
    const found = INDUSTRY_OPTIONS.find(o => o.value === industry);
    return found?.label || industry || 'N/A';
  };

  const getTimeAgo = (dateString: string) => {
    const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Filter & Pagination
  const filteredCompanies = companies;
  const paginatedCompanies = filteredCompanies.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Loading Skeleton
  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen relative p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Skeleton className="h-10 w-64 rounded-xl bg-card/60 backdrop-blur-md" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28 rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
        <Skeleton className="h-16 w-full rounded-2xl bg-card/40 backdrop-blur-md" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
      </div>
    );
  }

  // Access Denied
  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-md">
        <div className="p-8 backdrop-blur-xl bg-card/40 border border-destructive/20 rounded-3xl shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-5 text-destructive">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold font-heading mb-2">Access Restricted</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Administrator rights are required to manage company profiles.
          </p>
          <Link href="/admin">
            <Button className="w-full rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25">
              Return to Control Panel
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="relative min-h-screen text-foreground p-4 sm:p-6 md:p-10 transition-colors duration-300">
        {/* Background Ambient Glows */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-purple-500/5 blur-[120px] rounded-full" />
        </div>

        <div className="relative max-w-7xl mx-auto space-y-8">

          {/* Header Bar */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 text-primary shadow-inner">
                <Building2 className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
                  Company Hub
                </h1>
                <p className="text-sm text-muted-foreground/80 mt-0.5 flex items-center gap-2">
                  <span>Manage AI platforms, verification tags, and directory visibility</span>
                  <Badge variant="outline" className="text-[10px]">
                    {stats?.total || 0} companies                  </Badge>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <Button
                onClick={handleExportCSV}
                variant="outline"
                disabled={isExporting}
                className="gap-2 rounded-xl bg-background/50 backdrop-blur-md border border-border/50 hover:bg-card/60 transition-all duration-200"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Export CSV
              </Button>
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="gap-2 rounded-xl bg-background/50 backdrop-blur-md border border-border/50 hover:bg-card/60 transition-all duration-200"
              >
                <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
                <span>Refresh</span>
              </Button>
              <Button
                onClick={() => setIsCreating(true)}
                className="gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg shadow-primary/25 transition-all duration-200 active:scale-95"
              >
                <Plus className="h-4 w-4" />
                Add Company
              </Button>
            </div>
          </header>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              <Card className="p-4 bg-card/30 backdrop-blur-md border border-white/10 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Total</p>
                    <p className="text-2xl font-bold mt-1">{stats.total}</p>
                  </div>
                  <Layers className="h-8 w-8 text-muted-foreground/60" />
                </div>
              </Card>

              <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Verified</p>
                    <p className="text-2xl font-bold text-emerald-500">{stats.verified}</p>
                  </div>
                  <ShieldCheck className="h-8 w-8 text-emerald-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-amber-500/5 border-amber-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Featured</p>
                    <p className="text-2xl font-bold text-amber-500">{stats.featured}</p>
                  </div>
                  <Star className="h-8 w-8 text-amber-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-blue-500/5 border-blue-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">With Jobs</p>
                    <p className="text-2xl font-bold text-blue-500">{stats.with_jobs}</p>
                  </div>
                  <Briefcase className="h-8 w-8 text-blue-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-purple-500/5 border-purple-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Total Jobs</p>
                    <p className="text-2xl font-bold text-purple-500">{stats.total_jobs}</p>
                  </div>
                  <BriefcaseBusiness className="h-8 w-8 text-purple-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-indigo-500/5 border-indigo-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Applications</p>
                    <p className="text-2xl font-bold text-indigo-500">{stats.total_applications}</p>
                  </div>
                  <Users className="h-8 w-8 text-indigo-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-sky-500/5 border-sky-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Views</p>
                    <p className="text-2xl font-bold text-sky-500">{stats.total_views}</p>
                  </div>
                  <Eye className="h-8 w-8 text-sky-500/60" />
                </div>
              </Card>

              <Card className="p-4 bg-rose-500/5 border-rose-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">New This Week</p>
                    <p className="text-2xl font-bold text-rose-500">{stats.new_this_week}</p>
                  </div>
                  <Calendar className="h-8 w-8 text-rose-500/60" />
                </div>
              </Card>
            </div>
          )}

          {/* Bulk Actions Bar */}
          {selectedCompanies.length > 0 && (
            <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-md">
              <span className="text-sm font-medium">
                {selectedCompanies.length} company{selectedCompanies.length > 1 ? 'ies' : ''} selected
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedCompanies([])}
                  className="h-8 text-xs rounded-xl"
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  Deselect All
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 text-xs gap-1 rounded-xl">
                      <MoreVertical className="h-3.5 w-3.5" />
                      Actions
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleBulkAction('verify')}>
                      <ShieldCheck className="h-3.5 w-3.5 mr-2" />
                      Verify
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('unverify')}>
                      <X className="h-3.5 w-3.5 mr-2" />
                      Unverify
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('feature')}>
                      <Star className="h-3.5 w-3.5 mr-2" />
                      Feature
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('unfeature')}>
                      <Star className="h-3.5 w-3.5 mr-2" />
                      Unfeature
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleBulkAction('delete')}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          )}

          {/* Filter and View Bar */}
          <Card className="p-4 bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-lg">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by name, slug, location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl bg-background/50 border-border/40 focus:border-primary/50 transition-all duration-200"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto flex-wrap justify-end">
                <select
                  value={filters.verified}
                  onChange={(e) => setFilters(prev => ({ ...prev, verified: e.target.value as any }))}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  <option value="all">All Verification</option>
                  <option value="verified">Verified Only</option>
                  <option value="unverified">Unverified Only</option>
                </select>

                <select
                  value={filters.featured}
                  onChange={(e) => setFilters(prev => ({ ...prev, featured: e.target.value as any }))}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  <option value="all">All Status</option>
                  <option value="featured">Featured Only</option>
                  <option value="unfeatured">Standard Only</option>
                </select>

                <select
                  value={filters.hasJobs}
                  onChange={(e) => setFilters(prev => ({ ...prev, hasJobs: e.target.value as any }))}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  <option value="all">All Companies</option>
                  <option value="has-jobs">With Jobs</option>
                  <option value="no-jobs">No Jobs</option>
                </select>

                <select
                  value={filters.industry}
                  onChange={(e) => setFilters(prev => ({ ...prev, industry: e.target.value }))}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  <option value="all">All Industries</option>
                  {INDUSTRY_OPTIONS.map((industry) => (
                    <option key={industry.value} value={industry.value}>{industry.label}</option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                  className="h-10 w-10 rounded-xl border-border/40"
                >
                  {sortOrder === 'asc' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </Button>

                <div className="flex items-center gap-1 p-1 bg-background/40 backdrop-blur-md rounded-xl border border-border/40">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-2 rounded-lg transition-all duration-200',
                      viewMode === 'grid'
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                    )}
                    aria-label="Grid View"
                  >
                    <Grid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-2 rounded-lg transition-all duration-200',
                      viewMode === 'list'
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                    )}
                    aria-label="List View"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {/* Creation Card */}
          {isCreating && (
            <Card className="p-6 rounded-3xl bg-card/60 backdrop-blur-2xl border border-primary/30 shadow-2xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-border/40">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <h3 className="font-bold text-lg">Create New Platform Profile</h3>
                  <Badge variant="outline" className="text-[10px]">
                    {formProgress}% complete
                  </Badge>
                </div>
                <Button size="icon" variant="ghost" onClick={() => { setIsCreating(false); resetForm(); }}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid grid-cols-2 gap-2 p-1 bg-muted/30 rounded-xl mb-4">
                  <TabsTrigger value="basic" className="rounded-lg gap-2 text-xs">
                    <Building2 className="h-3.5 w-3.5" />
                    Basic Info
                  </TabsTrigger>
                  <TabsTrigger value="details" className="rounded-lg gap-2 text-xs">
                    <Settings className="h-3.5 w-3.5" />
                    Details
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                        Company Name <span className="text-destructive">*</span>
                        <button type="button" onClick={() => toggleHelp('name')} className="text-muted-foreground hover:text-foreground">
                          <HelpCircle className="h-3.5 w-3.5" />
                        </button>
                      </label>
                      {showHelp.name && (
                        <p className="text-[10px] text-muted-foreground mt-0.5">Official company name for the directory listing</p>
                      )}
                      <Input
                        value={formData.name || ''}
                        onChange={(e) => handleFormChange('name', e.target.value)}
                        className={cn('mt-1.5 rounded-xl bg-background/50', formErrors.name && 'border-destructive')}
                        placeholder="e.g. Scale AI"
                      />
                      {formErrors.name && <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {formErrors.name}
                      </p>}
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                        URL Slug <span className="text-destructive">*</span>
                        <button type="button" onClick={() => toggleHelp('slug')} className="text-muted-foreground hover:text-foreground">
                          <HelpCircle className="h-3.5 w-3.5" />
                        </button>
                      </label>
                      {showHelp.slug && (
                        <p className="text-[10px] text-muted-foreground mt-0.5">URL friendly identifier. Auto-generated from name.</p>
                      )}
                      <Input
                        value={formData.slug || ''}
                        onChange={(e) => handleFormChange('slug', e.target.value)}
                        className={cn('mt-1.5 rounded-xl bg-background/50', formErrors.slug && 'border-destructive')}
                        placeholder="e.g. scale-ai"
                      />
                      {formErrors.slug && <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {formErrors.slug}
                      </p>}
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Description
                      </label>
                      <Textarea
                        value={formData.description || ''}
                        onChange={(e) => handleFormChange('description', e.target.value)}
                        className="mt-1.5 rounded-xl bg-background/50"
                        placeholder="Brief overview of the company's core mission and work..."
                        rows={3}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Logo URL</label>
                      <div className="flex items-center gap-3 mt-1.5">
                        <div className="w-16 h-16 rounded-xl bg-muted/30 border border-dashed border-border/50 flex items-center justify-center overflow-hidden shrink-0">
                          {formData.logo_url ? (
                            <img src={formData.logo_url} alt="Logo preview" className="w-full h-full object-contain" />
                          ) : (
                            <Building2 className="h-6 w-6 text-muted-foreground/40" />
                          )}
                        </div>
                        <Input
                          value={formData.logo_url || ''}
                          onChange={(e) => handleFormChange('logo_url', e.target.value)}
                          className="flex-1 rounded-xl bg-background/50"
                          placeholder="https://..."
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Website URL</label>
                      <Input
                        value={formData.website_url || ''}
                        onChange={(e) => handleFormChange('website_url', e.target.value)}
                        className="mt-1.5 rounded-xl bg-background/50"
                        placeholder="https://..."
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Headquarters</label>
                      <Input
                        value={formData.headquarters || ''}
                        onChange={(e) => handleFormChange('headquarters', e.target.value)}
                        className="mt-1.5 rounded-xl bg-background/50"
                        placeholder="San Francisco, CA"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="details" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Company Size</label>
                      <Select
                        value={formData.company_size || ''}
                        onValueChange={(value) => handleFormChange('company_size', value)}
                      >
                        <SelectTrigger className="mt-1.5 rounded-xl bg-background/50">
                          <SelectValue placeholder="Select range..." />
                        </SelectTrigger>
                        <SelectContent>
                          {COMPANY_SIZE_OPTIONS.map((size) => (
                            <SelectItem key={size.value} value={size.value}>{size.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Industry</label>
                      <Select
                        value={formData.industry || ''}
                        onValueChange={(value) => handleFormChange('industry', value)}
                      >
                        <SelectTrigger className="mt-1.5 rounded-xl bg-background/50">
                          <SelectValue placeholder="Select industry..." />
                        </SelectTrigger>
                        <SelectContent>
                          {INDUSTRY_OPTIONS.map((industry) => (
                            <SelectItem key={industry.value} value={industry.value}>{industry.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Founded Year</label>
                      <Input
                        type="number"
                        value={formData.founded_year || ''}
                        onChange={(e) => handleFormChange('founded_year', e.target.value ? parseInt(e.target.value) : null)}
                        className="mt-1.5 rounded-xl bg-background/50"
                        placeholder="2021"
                        min="1900"
                        max={new Date().getFullYear()}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Referral Program</label>
                      <Input
                        value={formData.referral_program || ''}
                        onChange={(e) => handleFormChange('referral_program', e.target.value)}
                        className="mt-1.5 rounded-xl bg-background/50"
                        placeholder="e.g. $500 per successful hire"
                      />
                      <p className="text-[10px] text-emerald-500 mt-1 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Referral programs help support the platform
                      </p>
                    </div>

                    <div className="md:col-span-2 flex items-center gap-6 pt-2">
                      <label className="flex items-center gap-3 cursor-pointer p-2 rounded-xl hover:bg-muted/20 transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.is_verified || false}
                          onChange={(e) => handleFormChange('is_verified', e.target.checked)}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                        />
                        <span className="text-sm font-medium flex items-center gap-1.5">
                          <ShieldCheck className="h-4 w-4 text-emerald-500" />
                          Verified Status
                          <Badge variant="outline" className="text-[9px] ml-1">Trust</Badge>
                        </span>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer p-2 rounded-xl hover:bg-muted/20 transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.is_featured || false}
                          onChange={(e) => handleFormChange('is_featured', e.target.checked)}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                        />
                        <span className="text-sm font-medium flex items-center gap-1.5">
                          <Star className="h-4 w-4 text-amber-500" />
                          Featured Profile
                          <Badge variant="outline" className="text-[9px] ml-1 bg-amber-500/10 text-amber-500">Premium</Badge>
                        </span>
                      </label>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex gap-3 pt-4 border-t border-border/40 justify-end">
                <Button variant="ghost" onClick={() => { setIsCreating(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button onClick={handleCreate} disabled={isSubmitting} className="gap-2">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Create Company
                </Button>
              </div>
            </Card>
          )}

          {/* Display Content */}
          {filteredCompanies.length > 0 ? (
            <>
              <div className={viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'rounded-3xl bg-card/30 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl overflow-hidden'
              }>
                {viewMode === 'grid' ? (
                  /* Grid View */
                  paginatedCompanies.map((company) => (
                    <div
                      key={company.id}
                      className={cn(
                        "group relative rounded-3xl bg-card/30 backdrop-blur-xl border transition-all duration-300 p-6 flex flex-col justify-between shadow-lg hover:shadow-2xl",
                        selectedCompanies.includes(company.id)
                          ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                          : "border-white/10 dark:border-white/5 hover:border-primary/40 hover:bg-card/50 hover:shadow-primary/5"
                      )}
                    >
                      {/* Selection Checkbox */}
                      <div className="absolute top-3 left-3 z-10">
                        <input
                          type="checkbox"
                          checked={selectedCompanies.includes(company.id)}
                          onChange={() => toggleSelection(company.id)}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>

                      {editingId === company.id ? (
                        /* Inline Edit Form */
                        <div className="space-y-4">
                          <div>
                            <Input
                              value={formData.name || ''}
                              onChange={(e) => handleFormChange('name', e.target.value)}
                              placeholder="Name"
                              className="rounded-xl"
                            />
                          </div>
                          <div>
                            <Input
                              value={formData.slug || ''}
                              onChange={(e) => handleFormChange('slug', e.target.value)}
                              placeholder="Slug"
                              className="rounded-xl"
                            />
                          </div>
                          <div>
                            <Textarea
                              value={formData.description || ''}
                              onChange={(e) => handleFormChange('description', e.target.value)}
                              placeholder="Description"
                              className="rounded-xl"
                              rows={2}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleUpdate(company.id)} disabled={isSubmitting} className="flex-1">
                              {isSubmitting ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Save'}
                            </Button>
                            <Button size="sm" variant="outline" onClick={cancelEditing}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        /* Normal View */
                        <>
                          <div className="space-y-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 flex items-center justify-center font-bold text-lg text-primary shadow-inner overflow-hidden">
                                  {company.logo_url ? (
                                    <img src={company.logo_url} alt={company.name} className="w-full h-full object-cover" />
                                  ) : (
                                    company.name.charAt(0)
                                  )}
                                </div>
                                <div>
                                  <h3 className="font-bold text-foreground text-base tracking-tight group-hover:text-primary transition-colors line-clamp-1">
                                    {company.name}
                                  </h3>
                                  <div className="flex items-center gap-1.5">
                                    <p className="text-xs text-muted-foreground font-mono">/{company.slug}</p>
                                    {getStatusBadge(company)}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1">
                                {company.is_verified && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <span className="p-1 rounded-full bg-emerald-500/10 text-emerald-500" title="Verified">
                                        <ShieldCheck className="h-4 w-4" />
                                      </span>
                                    </TooltipTrigger>
                                    <TooltipContent>Verified Company</TooltipContent>
                                  </Tooltip>
                                )}
                                {company.is_featured && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <span className="p-1 rounded-full bg-amber-500/10 text-amber-500" title="Featured">
                                        <Star className="h-4 w-4 fill-amber-500" />
                                      </span>
                                    </TooltipTrigger>
                                    <TooltipContent>Featured Company</TooltipContent>
                                  </Tooltip>
                                )}
                                <Link href={`/companies/${company.slug}`} target="_blank">
                                  <button
                                    className="p-1 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                    title="View public page"
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </button>
                                </Link>
                              </div>
                            </div>

                            <p className="text-xs text-muted-foreground/90 line-clamp-2 leading-relaxed">
                              {company.description || 'No description available for this platform profile.'}
                            </p>

                            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-muted-foreground">
                              {company.headquarters && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background/40 border border-border/40">
                                  <MapPin className="h-3 w-3 text-primary" />
                                  {company.headquarters}
                                </span>
                              )}
                              {company.company_size && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background/40 border border-border/40">
                                  <Users className="h-3 w-3 text-primary" />
                                  {getCompanySizeLabel(company.company_size)}
                                </span>
                              )}
                              {company.industry && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background/40 border border-border/40">
                                  <Tag className="h-3 w-3 text-primary" />
                                  {getIndustryLabel(company.industry)}
                                </span>
                              )}
                              {company.founded_year && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background/40 border border-border/40">
                                  <Calendar className="h-3 w-3 text-primary" />
                                  Est. {company.founded_year}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20 font-medium">
                                <Briefcase className="h-3 w-3" />
                                {company.job_count || 0} jobs
                              </span>
                            </div>

                            {/* Metrics */}
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Users className="h-3.5 w-3.5" />
                                {company.total_applications || 0} apps
                              </span>
                              <span className="flex items-center gap-1">
                                <Eye className="h-3.5 w-3.5" />
                                {company.total_views || 0} views
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {company.created_at ? getTimeAgo(company.created_at) : 'N/A'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-4 mt-6 border-t border-border/30">
                            <div>
                              {company.website_url && (
                                <a
                                  href={company.website_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors inline-block"
                                  title="Visit Website"
                                >
                                  <Globe className="h-4 w-4" />
                                </a>
                              )}
                              {company.referral_program && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span className="p-2 rounded-xl text-emerald-500 bg-emerald-500/10 inline-block" title="Has referral program">
                                      <LinkIcon className="h-4 w-4" />
                                    </span>
                                  </TooltipTrigger>
                                  <TooltipContent>Referral Program: {company.referral_program}</TooltipContent>
                                </Tooltip>
                              )}
                            </div>

                            <div className="flex items-center gap-0.5">
                              <button
                                onClick={() => {
                                  setViewingCompany(company);
                                  setIsViewModalOpen(true);
                                }}
                                className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleToggleVerified(company.id, company.is_verified)}
                                className={cn(
                                  'p-2 rounded-xl transition-all duration-200',
                                  company.is_verified
                                    ? 'text-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20'
                                    : 'text-muted-foreground hover:bg-card/60'
                                )}
                                title="Toggle Verification"
                              >
                                <ShieldCheck className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleToggleFeatured(company.id, company.is_featured)}
                                className={cn(
                                  'p-2 rounded-xl transition-all duration-200',
                                  company.is_featured
                                    ? 'text-amber-500 bg-amber-500/10 hover:bg-amber-500/20'
                                    : 'text-muted-foreground hover:bg-card/60'
                                )}
                                title="Toggle Featured"
                              >
                                <Star className={cn('h-4 w-4', company.is_featured && 'fill-amber-500')} />
                              </button>
                              <button
                                onClick={() => startEditing(company)}
                                className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                                title="Edit"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(company.id)}
                                className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                ) : (
                  /* List View */
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-background/40 border-b border-border/40 text-xs uppercase tracking-wider text-muted-foreground">
                        <tr>
                          <th className="px-6 py-4 w-10">
                            <input
                              type="checkbox"
                              checked={selectedCompanies.length === paginatedCompanies.length && paginatedCompanies.length > 0}
                              onChange={toggleSelectAll}
                              className="rounded border-border text-primary focus:ring-primary/40"
                            />
                          </th>
                          <th className="px-6 py-4">Company</th>
                          <th className="px-6 py-4">Slug</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Jobs</th>
                          <th className="px-6 py-4">Apps</th>
                          <th className="px-6 py-4">Views</th>
                          <th className="px-6 py-4">Location</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/30">
                        {paginatedCompanies.map((company) => (
                          <tr key={company.id} className={cn(
                            "hover:bg-card/40 transition-colors",
                            selectedCompanies.includes(company.id) && "bg-primary/5"
                          )}>
                            <td className="px-6 py-4">
                              <input
                                type="checkbox"
                                checked={selectedCompanies.includes(company.id)}
                                onChange={() => toggleSelection(company.id)}
                                className="rounded border-border text-primary focus:ring-primary/40"
                              />
                            </td>
                            <td className="px-6 py-4 font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs overflow-hidden">
                                  {company.logo_url ? (
                                    <img src={company.logo_url} alt={company.name} className="w-full h-full object-cover" />
                                  ) : (
                                    company.name.charAt(0)
                                  )}
                                </div>
                                <div>
                                  <span className="text-foreground">{company.name}</span>
                                  {company.is_featured && (
                                    <Badge variant="outline" className="ml-2 text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20">
                                      Featured
                                    </Badge>
                                  )}
                                  <Link href={`/companies/${company.slug}`} target="_blank" className="ml-2 inline-block">
                                    <button className="text-muted-foreground hover:text-primary transition-colors" title="View public page">
                                      <ExternalLink className="h-3.5 w-3.5" />
                                    </button>
                                  </Link>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                              /{company.slug}
                            </td>
                            <td className="px-6 py-4">
                              {getStatusBadge(company)}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground">
                              {company.job_count || 0}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground">
                              {company.total_applications || 0}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground">
                              {company.total_views || 0}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground">
                              {company.headquarters || '—'}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => {
                                    setViewingCompany(company);
                                    setIsViewModalOpen(true);
                                  }}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => startEditing(company)}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                                  title="Edit"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleToggleVerified(company.id, company.is_verified)}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                                  title="Verify"
                                >
                                  <ShieldCheck className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDelete(company.id)}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Pagination */}
              {filteredCompanies.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredCompanies.length)} of {filteredCompanies.length} companies
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => p + 1)}
                      disabled={currentPage * ITEMS_PER_PAGE >= filteredCompanies.length}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Empty State */
            <div className="text-center py-20 rounded-3xl bg-card/20 backdrop-blur-xl border border-white/10 dark:border-white/5 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-muted/30 border border-border/40 flex items-center justify-center text-muted-foreground">
                <Building2 className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold">No companies found</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                {searchQuery ? 'No directory records matched your filter criteria.' : 'Start by building out your directory with new company profiles.'}
              </p>
              {!searchQuery && (
                <Button onClick={() => setIsCreating(true)} className="gap-2 rounded-xl">
                  <Plus className="h-4 w-4" />
                  Add Company
                </Button>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Company Details Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {viewingCompany && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary overflow-hidden">
                    {viewingCompany.logo_url ? (
                      <img src={viewingCompany.logo_url} alt={viewingCompany.name} className="w-full h-full object-cover" />
                    ) : (
                      viewingCompany.name.charAt(0)
                    )}
                  </div>
                  <div>
                    {viewingCompany.name}
                    <DialogDescription className="text-sm flex items-center gap-2">
                      <span>/{viewingCompany.slug}</span>
                      {getStatusBadge(viewingCompany)}
                    </DialogDescription>
                  </div>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Location</p>
                    <p>{viewingCompany.headquarters || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Company Size</p>
                    <p>{getCompanySizeLabel(viewingCompany.company_size || '')}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Industry</p>
                    <p>{getIndustryLabel(viewingCompany.industry || '')}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Founded</p>
                    <p>{viewingCompany.founded_year || 'Not specified'}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground text-xs">Website</p>
                    {viewingCompany.website_url ? (
                      <a href={viewingCompany.website_url} target="_blank" rel="noopener" className="text-primary hover:underline flex items-center gap-1">
                        Visit {viewingCompany.website_url.replace(/^https?:\/\//, '')}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      'Not specified'
                    )}
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground text-xs">Description</p>
                    <p className="mt-1 bg-muted/30 p-3 rounded-xl border border-border/30 text-sm">
                      {viewingCompany.description || 'No description available'}
                    </p>
                  </div>
                  {viewingCompany.referral_program && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground text-xs">Referral Program</p>
                      <p className="mt-1 text-emerald-500">{viewingCompany.referral_program}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground text-xs">Total Jobs</p>
                    <p className="font-medium">{viewingCompany.job_count || 0}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Joined</p>
                    <p>{viewingCompany.created_at ? new Date(viewingCompany.created_at).toLocaleDateString() : 'N/A'}</p>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      startEditing(viewingCompany);
                      setIsViewModalOpen(false);
                    }}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Company
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setIsViewModalOpen(false)}>
                    Close
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}