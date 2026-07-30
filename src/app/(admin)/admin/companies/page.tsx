'use client';

import { useState, useEffect } from 'react';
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
  Eye
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { Pagination } from '@/components/shared/pagination';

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
  created_at?: string;
  updated_at?: string;
  job_count?: number;
}

const COMPANY_SIZE_OPTIONS = [
  '1-10',
  '11-50',
  '51-200',
  '201-500',
  '501-1000',
  '1001-5000',
  '5001-10000',
  '10000+',
];

// ============================================
// COMPONENT
// ============================================

export default function AdminCompaniesPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = createClient();

  // State
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterVerified, setFilterVerified] = useState<'all' | 'verified' | 'unverified'>('all');
  const [filterFeatured, setFilterFeatured] = useState<'all' | 'featured' | 'unfeatured'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // ✅ Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);

  // ✅ Selection state for bulk actions
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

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
  }, [isAdmin]);

  // ✅ Real-time subscription
  useEffect(() => {
    if (!isAdmin) return;

    const subscription = supabase
      .channel('companies-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'companies' },
        () => { fetchCompanies(); }
      )
      .subscribe();

    return () => { subscription.unsubscribe(); };
  }, [isAdmin]);

  const fetchCompanies = async () => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;

      // Get job counts - manual aggregation
      const companiesWithCounts = await Promise.all(
        (data || []).map(async (company: Company) => {
          const { count, error: countError } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .eq('company_id', company.id);

          if (countError) throw countError;

          return {
            ...company,
            job_count: count || 0,
          };
        })
      );

      setCompanies(companiesWithCounts);
    } catch (error: any) {
      console.error('Error fetching companies:', error);
      addError('Failed to load companies');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchCompanies();
    setIsRefreshing(false);
    addSuccess('Companies updated');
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

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      errors.name = 'Company name is required';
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
        })
        .select()
        .single();

      if (error) throw error;

      setCompanies(prev => [...prev, { ...data, job_count: 0 }]);
      setIsCreating(false);
      resetForm();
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
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setCompanies(prev => prev.map(c => c.id === id ? { ...data, job_count: c.job_count || 0 } : c));
      setEditingId(null);
      resetForm();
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
      const { data: jobData, error: checkError } = await supabase
        .from('jobs')
        .select('id')
        .eq('company_id', id);

      if (checkError) throw checkError;

      if (jobData && jobData.length > 0) {
        addError(`Cannot delete company with ${jobData.length} associated jobs. Remove the jobs first.`);
        return;
      }

      const { error } = await supabase
        .from('companies')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setCompanies(prev => prev.filter(c => c.id !== id));
      // ✅ Remove from selection
      setSelectedCompanies(prev => prev.filter(selectedId => selectedId !== id));
      addSuccess('Company deleted successfully');

    } catch (error: any) {
      console.error('Error deleting company:', error);
      addError('Failed to delete company');
    }
  };

  // ✅ Bulk delete handler
  const handleBulkDelete = async () => {
    if (selectedCompanies.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedCompanies.length} companies?`)) return;

    setIsBulkDeleting(true);

    try {
      // Check if any companies have jobs
      const { data: jobsData } = await supabase
        .from('jobs')
        .select('company_id')
        .in('company_id', selectedCompanies);

      if (jobsData && jobsData.length > 0) {
        addError(`Cannot delete companies with associated jobs. Remove the jobs first.`);
        setIsBulkDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('companies')
        .delete()
        .in('id', selectedCompanies);

      if (error) throw error;

      setCompanies(prev => prev.filter(c => !selectedCompanies.includes(c.id)));
      setSelectedCompanies([]);
      addSuccess(`${selectedCompanies.length} companies deleted successfully`);

    } catch (error: any) {
      console.error('Error bulk deleting companies:', error);
      addError('Failed to delete companies');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  // ✅ Select all toggle
  const toggleSelectAll = () => {
    if (selectedCompanies.length === paginatedCompanies.length) {
      setSelectedCompanies([]);
    } else {
      setSelectedCompanies(paginatedCompanies.map(c => c.id));
    }
  };

  // ✅ Toggle single selection
  const toggleSelection = (id: string) => {
    setSelectedCompanies(prev =>
      prev.includes(id)
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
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
    });
    setFormErrors({});
  };

  const cancelEditing = () => {
    setEditingId(null);
    resetForm();
  };

  // ✅ Export CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'Slug', 'Verified', 'Featured', 'Jobs', 'Location', 'Website', 'Size'];
    const rows = filteredCompanies.map(c => [
      c.name,
      c.slug,
      c.is_verified ? 'Yes' : 'No',
      c.is_featured ? 'Yes' : 'No',
      c.job_count || 0,
      c.headquarters || '',
      c.website_url || '',
      c.company_size || ''
    ]);

    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `companies-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    addSuccess('CSV exported successfully');
  };

  // Filter Logic
  const filteredCompanies = companies.filter(company => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        company.name.toLowerCase().includes(query) ||
        company.slug.toLowerCase().includes(query) ||
        (company.description?.toLowerCase().includes(query) ?? false) ||
        (company.headquarters?.toLowerCase().includes(query) ?? false);
      if (!matchesSearch) return false;
    }

    if (filterVerified === 'verified' && !company.is_verified) return false;
    if (filterVerified === 'unverified' && company.is_verified) return false;

    if (filterFeatured === 'featured' && !company.is_featured) return false;
    if (filterFeatured === 'unfeatured' && company.is_featured) return false;

    return true;
  });

  // ✅ Pagination
  const paginatedCompanies = filteredCompanies.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterVerified, filterFeatured]);

  // Loading Skeleton
  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen relative p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Skeleton className="h-10 w-64 rounded-xl bg-card/60 backdrop-blur-md" />
          <Skeleton className="h-10 w-36 rounded-xl bg-card/60 backdrop-blur-md" />
        </div>
        <Skeleton className="h-16 w-full rounded-2xl bg-card/40 backdrop-blur-md" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl bg-card/40 backdrop-blur-md" />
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
    <div className="relative min-h-screen text-foreground p-4 sm:p-6 md:p-10 transition-colors duration-300">
      {/* Background Ambient Glows */}
      <div className="pointer-events-none absolute top-10 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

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
              <p className="text-sm text-muted-foreground/80 mt-0.5">
                Manage AI platforms, verification tags, and directory visibility
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Button
              onClick={handleExportCSV}
              variant="outline"
              className="gap-2 rounded-xl bg-background/50 backdrop-blur-md border border-border/50 hover:bg-card/60 transition-all duration-200"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button
              onClick={() => setIsCreating(true)}
              className="gap-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Add Company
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
          </div>
        </header>

        {/* Stats Row */}
        {companies.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-card/30 backdrop-blur-md border border-white/10 dark:border-white/5 shadow-md flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Total Directory</p>
                <p className="text-2xl font-bold text-foreground mt-1">{companies.length}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <Layers className="h-5 w-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-card/30 backdrop-blur-md border border-white/10 dark:border-white/5 shadow-md flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Verified</p>
                <p className="text-2xl font-bold text-emerald-500 mt-1">
                  {companies.filter(c => c.is_verified).length}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-card/30 backdrop-blur-md border border-white/10 dark:border-white/5 shadow-md flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Featured</p>
                <p className="text-2xl font-bold text-amber-500 mt-1">
                  {companies.filter(c => c.is_featured).length}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500">
                <Star className="h-5 w-5 fill-amber-500/30" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-card/30 backdrop-blur-md border border-white/10 dark:border-white/5 shadow-md flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Active Jobs</p>
                <p className="text-2xl font-bold text-indigo-500 mt-1">
                  {companies.reduce((acc, c) => acc + (c.job_count || 0), 0)}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500">
                <Briefcase className="h-5 w-5" />
              </div>
            </div>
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
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBulkDelete}
                disabled={isBulkDeleting}
                className="h-8 text-xs rounded-xl"
              >
                {isBulkDeleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                )}
                Delete Selected
              </Button>
            </div>
          </div>
        )}

        {/* Filter and View Bar */}
        <div className="p-4 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, slug, or location..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-xl bg-background/50 border-border/40 focus:border-primary/50 transition-all duration-200"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto flex-wrap justify-end">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={filterVerified}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterVerified(e.target.value as any)}
                className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
              >
                <option value="all">All Verification</option>
                <option value="verified">Verified Only</option>
                <option value="unverified">Unverified Only</option>
              </select>

              <select
                value={filterFeatured}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterFeatured(e.target.value as any)}
                className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
              >
                <option value="all">All Status</option>
                <option value="featured">Featured Only</option>
                <option value="unfeatured">Standard Only</option>
              </select>
            </div>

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

        {/* Creation Card */}
        {isCreating && (
          <Card className="p-6 rounded-3xl bg-card/60 backdrop-blur-2xl border border-primary/30 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-border/40">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h3 className="font-bold text-lg">Create New Platform Profile</h3>
              </div>
              <Button size="icon" variant="ghost" onClick={() => { setIsCreating(false); resetForm(); }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Company Name *</label>
                <Input
                  value={formData.name || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
                  className={cn('mt-1.5 rounded-xl bg-background/50', formErrors.name && 'border-destructive')}
                  placeholder="e.g. Scale AI"
                />
                {formErrors.name && <p className="text-xs text-destructive mt-1">{formErrors.name}</p>}
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">URL Slug *</label>
                <Input
                  value={formData.slug || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('slug', e.target.value)}
                  className={cn('mt-1.5 rounded-xl bg-background/50', formErrors.slug && 'border-destructive')}
                  placeholder="e.g. scale-ai"
                />
                {formErrors.slug && <p className="text-xs text-destructive mt-1">{formErrors.slug}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
                <Textarea
                  value={formData.description || ''}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('description', e.target.value)}
                  className="mt-1.5 rounded-xl bg-background/50"
                  placeholder="Brief overview of the company's core mission and work..."
                  rows={3}
                />
              </div>

              {/* ✅ Logo URL with Preview */}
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
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('logo_url', e.target.value)}
                    className="flex-1 rounded-xl bg-background/50"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Website URL</label>
                <Input
                  value={formData.website_url || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('website_url', e.target.value)}
                  className="mt-1.5 rounded-xl bg-background/50"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Headquarters</label>
                <Input
                  value={formData.headquarters || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('headquarters', e.target.value)}
                  className="mt-1.5 rounded-xl bg-background/50"
                  placeholder="San Francisco, CA"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Company Size</label>
                <select
                  value={formData.company_size || ''}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('company_size', e.target.value)}
                  className="w-full mt-1.5 rounded-xl bg-background/50 border border-border/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="">Select range...</option>
                  {COMPANY_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>{size} employees</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Founded Year</label>
                <Input
                  type="number"
                  value={formData.founded_year || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('founded_year', e.target.value ? parseInt(e.target.value) : null)}
                  className="mt-1.5 rounded-xl bg-background/50"
                  placeholder="2021"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Referral Program</label>
                <Input
                  value={formData.referral_program || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('referral_program', e.target.value)}
                  className="mt-1.5 rounded-xl bg-background/50"
                  placeholder="e.g. $500 per successful hire"
                />
              </div>

              <div className="md:col-span-2 flex items-center gap-8 pt-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_verified || false}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('is_verified', e.target.checked)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                  />
                  <span className="text-sm font-medium">Verified Status</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_featured || false}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('is_featured', e.target.checked)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                  />
                  <span className="text-sm font-medium">Featured Profile</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-border/40 justify-end">
              <Button variant="ghost" onClick={() => { setIsCreating(false); resetForm(); }}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={isSubmitting} className="gap-2">
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Company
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
                      // Inline Edit Form
                      <div className="space-y-4">
                        <div>
                          <Input
                            value={formData.name || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
                            placeholder="Name"
                            className="rounded-xl"
                          />
                        </div>
                        <div>
                          <Input
                            value={formData.slug || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('slug', e.target.value)}
                            placeholder="Slug"
                            className="rounded-xl"
                          />
                        </div>
                        <div>
                          <Textarea
                            value={formData.description || ''}
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('description', e.target.value)}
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
                      // Normal View
                      <>
                        <div className="space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 flex items-center justify-center font-bold text-lg text-primary shadow-inner">
                                {company.logo_url ? (
                                  <img src={company.logo_url} alt={company.name} className="w-8 h-8 object-contain" />
                                ) : (
                                  company.name.charAt(0)
                                )}
                              </div>
                              <div>
                                <h3 className="font-bold text-foreground text-base tracking-tight group-hover:text-primary transition-colors">
                                  {company.name}
                                </h3>
                                <p className="text-xs text-muted-foreground font-mono">/{company.slug}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {company.is_verified && (
                                <span className="p-1 rounded-full bg-emerald-500/10 text-emerald-500" title="Verified">
                                  <ShieldCheck className="h-4 w-4" />
                                </span>
                              )}
                              {company.is_featured && (
                                <span className="p-1 rounded-full bg-amber-500/10 text-amber-500" title="Featured">
                                  <Star className="h-4 w-4 fill-amber-500" />
                                </span>
                              )}
                              {/* ✅ Public View Link */}
                              <Link href={`/companies/${company.slug}`} target="_blank">
                                <button
                                  className="p-1 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                  title="View public page"
                                >
                                  <Eye className="h-4 w-4" />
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
                                {company.company_size}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20 font-medium">
                              <Briefcase className="h-3 w-3" />
                              {company.job_count || 0} active jobs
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
                          </div>

                          <div className="flex items-center gap-1">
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
                        <th className="px-6 py-4">Verification</th>
                        <th className="px-6 py-4">Active Jobs</th>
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
                          <td className="px-6 py-4 font-medium flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                              {company.name.charAt(0)}
                            </div>
                            <div>
                              <span className="text-foreground">{company.name}</span>
                              {company.is_featured && (
                                <Badge variant="outline" className="ml-2 text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20">
                                  Featured
                                </Badge>
                              )}
                              {/* ✅ Public View Link */}
                              <Link href={`/companies/${company.slug}`} target="_blank" className="ml-2 inline-block">
                                <button className="text-muted-foreground hover:text-primary transition-colors" title="View public page">
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                              </Link>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                            /{company.slug}
                          </td>
                          <td className="px-6 py-4">
                            <Badge
                              variant="outline"
                              className={cn(
                                'text-xs border-transparent',
                                company.is_verified
                                  ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                  : 'bg-muted text-muted-foreground'
                              )}
                            >
                              {company.is_verified ? 'Verified' : 'Unverified'}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-muted-foreground">
                            {company.job_count || 0}
                          </td>
                          <td className="px-6 py-4 text-muted-foreground">
                            {company.headquarters || '—'}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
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

            {/* ✅ Pagination */}
            {filteredCompanies.length > itemsPerPage && (
              <div className="flex items-center justify-between pt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredCompanies.length)} of {filteredCompanies.length} companies
                </p>
                <Pagination
                  currentPage={currentPage}
                  totalPages={Math.ceil(filteredCompanies.length / itemsPerPage)}
                  onPageChange={setCurrentPage}
                />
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
  );
}