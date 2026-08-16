'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Copy,
  Check,
  TrendingUp,
  Users,
  DollarSign,
  Link as LinkIcon,
  X,
  AlertCircle,
  ChevronUp,
  RefreshCw,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import ErrorBoundary from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT (Stable - outside component)
// =============================================

const supabase = createClient();

// =============================================
// TYPES
// =============================================

interface ReferralCode {
  id: string;
  code: string;
  user_id: string | null;
  job_id: string | null;
  commission_type: 'percentage' | 'fixed';
  commission_value: number;
  commission_currency: string;
  max_uses: number | null;
  current_uses: number;
  status: 'active' | 'inactive' | 'expired' | 'suspended';
  is_public: boolean;
  starts_at: string;
  expires_at: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
  profiles?: { full_name: string | null } | null;
  jobs?: { title: string | null } | null;
}

interface Stats {
  totalClicks: number;
  totalConversions: number;
  activeCodes: number;
  totalCommissions: number;
}

interface FormData {
  code: string;
  commission_type: 'percentage' | 'fixed';
  commission_value: number;
  max_uses: string | number;
  status: 'active' | 'inactive' | 'expired' | 'suspended';
  is_public: boolean;
  description: string;
  expires_at: string;
}

interface FormErrors {
  code?: string;
  commission_value?: string;
  max_uses?: string;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'expired', label: 'Expired' },
  { value: 'suspended', label: 'Suspended' },
];

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  inactive: 'bg-muted/50 text-muted-foreground border-border/50',
  expired: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  suspended: 'bg-destructive/10 text-destructive border-destructive/20',
};

// =============================================
// COMPONENT
// =============================================

function AdminReferralsPageContent() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();

  // State
  const [referrals, setReferrals] = useState<ReferralCode[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalClicks: 0,
    totalConversions: 0,
    activeCodes: 0,
    totalCommissions: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedReferral, setSelectedReferral] = useState<ReferralCode | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState<FormData>({
    code: '',
    commission_type: 'percentage',
    commission_value: 10,
    max_uses: '',
    status: 'active',
    is_public: true,
    description: '',
    expires_at: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  // ============================================
  // DATA FETCHING FUNCTIONS (with useCallback)
  // ============================================

  const fetchReferrals = useCallback(async () => {
    if (!isAdmin) return;

    try {
      let query = supabase
        .from('referral_codes')
        .select(`
          *,
          profiles:user_id (full_name),
          jobs:job_id (title)
        `)
        .order('created_at', { ascending: false });

      if (searchQuery) {
        query = query.or(
          `code.ilike.%${searchQuery}%,` +
          `description.ilike.%${searchQuery}%,` +
          `profiles.full_name.ilike.%${searchQuery}%`
        );
      }

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;

      if (error) throw error;

      setReferrals(data || []);
    } catch (error: any) {
      console.error('Error fetching referral codes:', error);
      addError('Failed to load referral codes');
    }
  }, [isAdmin, searchQuery, statusFilter, addError]);

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;

    try {
      // Fetch clicks count
      const { count: clicksCount, error: clicksError } = await supabase
        .from('referral_clicks')
        .select('*', { count: 'exact', head: true });

      if (clicksError) throw clicksError;

      // Fetch conversions and sum commissions
      const { data: conversionsData, error: conversionsError } = await supabase
        .from('referral_conversions')
        .select('commission_amount');

      if (conversionsError) throw conversionsError;

      const totalCommissions = conversionsData?.reduce((acc, curr) => acc + Number(curr.commission_amount), 0) || 0;
      const totalConversions = conversionsData?.length || 0;

      // Fetch active codes count
      const { count: activeCount, error: activeError } = await supabase
        .from('referral_codes')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');

      if (activeError) throw activeError;

      setStats({
        totalClicks: clicksCount || 0,
        totalConversions,
        activeCodes: activeCount || 0,
        totalCommissions,
      });
    } catch (error: any) {
      console.error('Error fetching stats:', error);
      addError('Failed to load statistics');
    }
  }, [isAdmin, addError]);

  // ============================================
  // SINGLE UNIFIED DATA LOADING EFFECT
  // ============================================

  useEffect(() => {
    // Check admin access first
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
      return;
    }

    if (!isAdmin) return;

    let cancelled = false;

    const loadData = async () => {
      try {
        // Fetch both datasets in parallel
        await Promise.all([
          fetchReferrals(),
          fetchStats(),
        ]);
      } catch (error) {
        if (!cancelled) {
          console.error('Error loading referral data:', error);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          setIsLoadingStats(false);
          setIsRefreshing(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, authLoading, router, addError, fetchReferrals, fetchStats]);

  // ============================================
  // DERIVED VALUES (useMemo instead of effect)
  // ============================================

  // Reset search when filter changes - using useMemo to track filter change
  const previousFilterRef = React.useRef(statusFilter);
  
  // Use useEffect with controlled reset - this is a legitimate side effect
  // because it's responding to a user action (filter change) not a data fetch
  useEffect(() => {
    if (previousFilterRef.current !== statusFilter) {
      setSearchQuery('');
      previousFilterRef.current = statusFilter;
    }
  }, [statusFilter]);

  // ============================================
  // FORM HANDLING
  // ============================================

  const generateCode = () => {
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();
    setFormData(prev => ({ ...prev, code }));
    setHasChanges(true);
  };

  const handleFormChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.code.trim()) {
      newErrors.code = 'Code is required';
    }
    if (formData.commission_value <= 0) {
      newErrors.commission_value = 'Commission value must be greater than 0';
    }
    if (formData.commission_type === 'percentage' && formData.commission_value > 100) {
      newErrors.commission_value = 'Percentage cannot exceed 100%';
    }
    if (formData.max_uses && Number(formData.max_uses) < 0) {
      newErrors.max_uses = 'Max uses must be a positive number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenCreateModal = () => {
    setModalMode('create');
    setSelectedReferral(null);
    setFormData({
      code: Math.random().toString(36).substring(2, 10).toUpperCase(),
      commission_type: 'percentage',
      commission_value: 10,
      max_uses: '',
      status: 'active',
      is_public: true,
      description: '',
      expires_at: '',
    });
    setErrors({});
    setHasChanges(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (ref: ReferralCode) => {
    setModalMode('edit');
    setSelectedReferral(ref);
    setFormData({
      code: ref.code,
      commission_type: ref.commission_type,
      commission_value: ref.commission_value,
      max_uses: ref.max_uses ?? '',
      status: ref.status,
      is_public: ref.is_public,
      description: ref.description || '',
      expires_at: ref.expires_at ? ref.expires_at.split('T')[0] : '',
    });
    setErrors({});
    setHasChanges(false);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    if (hasChanges && !confirm('You have unsaved changes. Are you sure you want to close?')) {
      return;
    }
    setIsModalOpen(false);
    setSelectedReferral(null);
    setErrors({});
    setHasChanges(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const payload = {
        code: formData.code.trim(),
        commission_type: formData.commission_type,
        commission_value: Number(formData.commission_value),
        commission_currency: 'USD',
        max_uses: formData.max_uses === '' ? null : Number(formData.max_uses),
        status: formData.status,
        is_public: formData.is_public,
        description: formData.description || null,
        expires_at: formData.expires_at ? new Date(formData.expires_at).toISOString() : null,
        updated_at: new Date().toISOString(),
      };

      if (modalMode === 'create') {
        const { error } = await supabase.from('referral_codes').insert([{
          ...payload,
          created_at: new Date().toISOString(),
        }]);

        if (error) throw error;
        addSuccess('Referral code created successfully.');
      } else if (modalMode === 'edit' && selectedReferral) {
        const { error } = await supabase
          .from('referral_codes')
          .update(payload)
          .eq('id', selectedReferral.id);

        if (error) throw error;
        addSuccess('Referral code updated successfully.');
      }

      setIsModalOpen(false);
      setSelectedReferral(null);
      setErrors({});
      setHasChanges(false);
      
      // Refresh data after successful save
      setIsLoading(true);
      setIsLoadingStats(true);
      
      const [refsResult, statsResult] = await Promise.all([
        fetchReferrals(),
        fetchStats(),
      ]);
      
      setIsLoading(false);
      setIsLoadingStats(false);
    } catch (error: any) {
      console.error('Error saving referral code:', error);
      addError(error.message || 'Failed to save referral code');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this referral code?')) return;

    try {
      const { error } = await supabase.from('referral_codes').delete().eq('id', id);
      if (error) throw error;

      setReferrals(referrals.filter(r => r.id !== id));
      
      // Refresh stats after deletion
      await fetchStats();
      addSuccess('Referral code deleted successfully.');
    } catch (error: any) {
      console.error('Error deleting referral code:', error);
      addError(error.message || 'Failed to delete referral code');
    }
  };

  const copyToClipboard = (code: string, id: string) => {
    const link = `${window.location.origin}/ref/${code}`;
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    addSuccess(`Link copied: ${link}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusBadge = (status: string) => {
    const colorClass = STATUS_COLORS[status] || STATUS_COLORS.inactive;
    return (
      <Badge className={cn('text-xs capitalize font-medium', colorClass)}>
        {status}
      </Badge>
    );
  };

  // Refresh handler
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    Promise.all([fetchReferrals(), fetchStats()])
      .then(() => {
        addSuccess('Referrals refreshed');
      })
      .catch(() => {
        addError('Failed to refresh');
      })
      .finally(() => {
        setIsRefreshing(false);
      });
  }, [fetchReferrals, fetchStats, addSuccess, addError]);

  // ============================================
  // RENDER
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2 group"
          >
            <ChevronUp className="h-4 w-4 group-hover:-translate-x-1 transition-transform rotate-270" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Referral Network Management</h1>
          <p className="text-muted-foreground text-sm">
            Monitor attribution metrics, commission payouts, and manage partner links.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="gap-2"
          >
            {isRefreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </Button>
          <Button onClick={handleOpenCreateModal} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Referral Code
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {isLoadingStats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Card className="p-5 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Total Clicks
                </p>
                <h3 className="text-2xl font-bold mt-1">{stats.totalClicks.toLocaleString()}</h3>
              </div>
              <div className="p-3 bg-primary/10 text-primary rounded-xl">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>
          </Card>

          <Card className="p-5 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Total Conversions
                </p>
                <h3 className="text-2xl font-bold mt-1">{stats.totalConversions.toLocaleString()}</h3>
              </div>
              <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
                <Users className="h-6 w-6" />
              </div>
            </div>
          </Card>

          <Card className="p-5 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Active Codes
                </p>
                <h3 className="text-2xl font-bold mt-1">{stats.activeCodes}</h3>
              </div>
              <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
                <Check className="h-6 w-6" />
              </div>
            </div>
          </Card>

          <Card className="p-5 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Total Commissions
                </p>
                <h3 className="text-2xl font-bold mt-1">
                  ${stats.totalCommissions.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </h3>
              </div>
              <div className="p-3 bg-primary/10 text-primary rounded-xl">
                <DollarSign className="h-6 w-6" />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Filter and Search Bar */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search referral code or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 bg-background/50 border-border/60 rounded-xl"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-full sm:w-45 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Data Table */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/20">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Code / Link
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Creator / Job
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Commission
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Usage
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {referrals.length > 0 ? (
                referrals.map((ref) => (
                  <tr
                    key={ref.id}
                    className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-mono font-semibold flex items-center gap-2">
                        {ref.code}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => copyToClipboard(ref.code, ref.id)}
                          className="h-7 w-7 text-muted-foreground hover:text-primary"
                          title="Copy Link"
                        >
                          {copiedId === ref.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                      {ref.description && (
                        <p className="text-xs text-muted-foreground truncate max-w-xs mt-0.5">
                          {ref.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">
                        {ref.profiles?.full_name || 'System Admin'}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {ref.jobs?.title || 'Global Campaign'}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {ref.commission_type === 'percentage'
                        ? `${ref.commission_value}%`
                        : `$${ref.commission_value} ${ref.commission_currency}`}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium">{ref.current_uses}</span>
                      <span className="text-muted-foreground"> / {ref.max_uses ?? '∞'}</span>
                    </td>
                    <td className="px-4 py-3">{getStatusBadge(ref.status)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => handleOpenEditModal(ref)}
                          title="Edit Code"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDelete(ref.id)}
                          title="Delete Code"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <LinkIcon className="h-8 w-8 text-muted-foreground/60" />
                      <p className="text-sm font-medium">No referral codes found</p>
                      <p className="text-xs text-muted-foreground">
                        {searchQuery || statusFilter !== 'all'
                          ? 'Try adjusting your filters'
                          : 'Create your first referral code to get started'}
                      </p>
                      {!searchQuery && statusFilter === 'all' && (
                        <Button
                          size="sm"
                          onClick={handleOpenCreateModal}
                          className="mt-2 gap-2"
                        >
                          <Plus className="h-4 w-4" />
                          Create Referral Code
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Showing <span className="font-semibold text-foreground">{referrals.length}</span> referral codes
            </span>
            <span>
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </Card>

      {/* Create/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={handleModalClose}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {modalMode === 'create' ? 'Create New Referral Code' : 'Update Referral Code'}
            </DialogTitle>
            <DialogDescription>
              {modalMode === 'create'
                ? 'Create a new referral code to track commissions and referrals.'
                : 'Update the referral code details below.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              {/* Code */}
              <div className="space-y-2">
                <label className="text-sm font-semibold">
                  Code Token <span className="text-destructive">*</span>
                </label>
                <div className="flex gap-2">
                  <Input
                    value={formData.code}
                    onChange={(e) => handleFormChange('code', e.target.value.toUpperCase())}
                    className={cn(errors.code && 'border-destructive', 'font-mono')}
                    placeholder="e.g. SUMMER2026"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={generateCode}
                    className="gap-1 shrink-0"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Generate
                  </Button>
                </div>
                {errors.code && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.code}
                  </p>
                )}
              </div>

              {/* Commission */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">
                    Commission Type
                  </label>
                  <Select
                    value={formData.commission_type}
                    onValueChange={(value) => handleFormChange('commission_type', value as 'percentage' | 'fixed')}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">
                    Commission Value <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.commission_value}
                    onChange={(e) => handleFormChange('commission_value', Number(e.target.value))}
                    className={cn(errors.commission_value && 'border-destructive')}
                  />
                  {errors.commission_value && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.commission_value}
                    </p>
                  )}
                </div>
              </div>

              {/* Max Uses & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">
                    Max Uses <span className="text-muted-foreground font-normal">(optional)</span>
                  </label>
                  <Input
                    type="number"
                    placeholder="Unlimited"
                    value={formData.max_uses}
                    onChange={(e) => handleFormChange('max_uses', e.target.value)}
                    className={cn(errors.max_uses && 'border-destructive')}
                  />
                  {errors.max_uses && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.max_uses}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">
                    Status
                  </label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleFormChange('status', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Expiration Date */}
              <div className="space-y-2">
                <label className="text-sm font-semibold">
                  Expiration Date <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <Input
                  type="date"
                  value={formData.expires_at}
                  onChange={(e) => handleFormChange('expires_at', e.target.value)}
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="text-sm font-semibold">
                  Description <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <Textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  placeholder="Optional notes regarding this campaign..."
                  className="resize-none"
                />
              </div>

              {/* Public */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="is_public"
                  checked={formData.is_public}
                  onChange={(e) => handleFormChange('is_public', e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
                />
                <label htmlFor="is_public" className="text-sm font-medium">
                  Publicly accessible referral link
                </label>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" type="button" onClick={handleModalClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {modalMode === 'create' ? 'Creating...' : 'Updating...'}
                  </>
                ) : (
                  <>
                    {modalMode === 'create' ? (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Code
                      </>
                    ) : (
                      <>
                        <Edit2 className="h-4 w-4 mr-2" />
                        Update Code
                      </>
                    )}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminReferralsPage() {
  return (
    <ErrorBoundary variant="default" showReport>
      <AdminReferralsPageContent />
    </ErrorBoundary>
  );
}