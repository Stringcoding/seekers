'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Link as LinkIcon,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  Search,
  RefreshCw,
  Sparkles,
  Loader2,
  Plus,
  Save,
  X,
  Grid,
  List,
  Copy,
  UserCheck,
  Mail,
  Calendar,
  Shield,
  Trash2,
  CheckCircle2,
  ArrowUpRight,
  Filter,
  BarChart3,
  Layers
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// ============================================
// TYPES
// ============================================

interface Referral {
  id: string;
  job_id: string | null;
  user_id: string | null;
  referral_code: string;
  referred_user_id: string | null;
  referred_email: string | null;
  status: 'pending' | 'converted' | 'paid' | 'expired';
  commission_amount: number;
  commission_currency: string;
  clicked_at: string | null;
  converted_at: string | null;
  paid_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  job_title: string;
  referrer_name: string;
  referred_name: string;
}

interface ReferralStats {
  total_referrals: number;
  total_conversions: number;
  total_paid: number;
  total_commission: number;
  pending_commission: number;
  conversion_rate: number;
  average_commission: number;
  monthly_data: MonthlyData[];
}

interface MonthlyData {
  month: string;
  referrals: number;
  conversions: number;
  commission: number;
}

interface FormData {
  referral_code: string;
  commission_amount: string;
  commission_currency: string;
  expires_at: string;
}

// ============================================
// CONSTANTS
// ============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'converted', label: 'Converted' },
  { value: 'paid', label: 'Paid' },
  { value: 'expired', label: 'Expired' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'commission-high', label: 'Commission: High to Low' },
  { value: 'commission-low', label: 'Commission: Low to High' },
  { value: 'status', label: 'By Status' },
];

// ============================================
// COMPONENT
// ============================================

export default function AdminReferralsPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  // ✅ FIXED: Use individual toast methods
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [isCreating, setIsCreating] = useState(false);

  // Form state
  const [formData, setFormData] = useState<FormData>({
    referral_code: '',
    commission_amount: '',
    commission_currency: 'USD',
    expires_at: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Access restriction check
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch data
  useEffect(() => {
    if (!isAdmin) return;
    fetchReferrals();
  }, [isAdmin]);

  const fetchReferrals = async () => {
    setIsLoading(true);

    try {
      const { data: referralsData, error: referralsError } = await supabase
        .from('referral_clicks')
        .select(`
          *,
          jobs:job_id (
            title
          ),
          profiles:user_id (
            full_name
          )
        `)
        .order('created_at', { ascending: false });

      if (referralsError) throw referralsError;

      const transformedReferrals: Referral[] = (referralsData || []).map((item: any) => ({
        id: item.id,
        job_id: item.job_id,
        user_id: item.user_id,
        referral_code: item.referral_code || '',
        referred_user_id: item.referred_user_id || null,
        referred_email: item.referred_email || null,
        status: item.status || 'pending',
        commission_amount: item.commission_amount || 0,
        commission_currency: item.commission_currency || 'USD',
        clicked_at: item.clicked_at || null,
        converted_at: item.converted_at || null,
        paid_at: item.paid_at || null,
        expires_at: item.expires_at || null,
        created_at: item.created_at,
        updated_at: item.updated_at,
        job_title: item.jobs?.title || 'General Referral',
        referrer_name: item.profiles?.full_name || 'System / Anonymous',
        referred_name: item.referred_name || 'N/A',
      }));

      setReferrals(transformedReferrals);

      // Calculations for stats dashboard
      const totalReferrals = transformedReferrals.length;
      const totalConversions = transformedReferrals.filter(
        (r) => r.status === 'converted' || r.status === 'paid'
      ).length;
      const totalPaid = transformedReferrals.filter((r) => r.status === 'paid').length;
      const totalCommission = transformedReferrals.reduce(
        (sum, r) => sum + (r.commission_amount || 0), 0
      );
      const pendingCommission = transformedReferrals
        .filter((r) => r.status === 'pending' || r.status === 'converted')
        .reduce((sum, r) => sum + (r.commission_amount || 0), 0);

      setStats({
        total_referrals: totalReferrals,
        total_conversions: totalConversions,
        total_paid: totalPaid,
        total_commission: totalCommission,
        pending_commission: pendingCommission,
        conversion_rate: totalReferrals > 0 ? (totalConversions / totalReferrals) * 100 : 0,
        average_commission: totalConversions > 0 ? totalCommission / totalConversions : 0,
        monthly_data: generateMonthlyData(transformedReferrals),
      });

    } catch (error: any) {
      console.error('Error fetching referrals:', error);
      addError('Failed to load referral data');
    } finally {
      setIsLoading(false);
    }
  };

  const generateMonthlyData = (referralsList: Referral[]): MonthlyData[] => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => {
      const monthReferrals = referralsList.filter((r) => {
        const date = new Date(r.created_at);
        return date.getMonth() === index;
      });
      return {
        month,
        referrals: monthReferrals.length,
        conversions: monthReferrals.filter((r) => r.status === 'converted' || r.status === 'paid').length,
        commission: monthReferrals.reduce((sum, r) => sum + (r.commission_amount || 0), 0),
      };
    });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchReferrals();
    setIsRefreshing(false);
    addSuccess('Data refreshed');
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const updateData: any = { status, updated_at: new Date().toISOString() };

      if (status === 'converted') {
        updateData.converted_at = new Date().toISOString();
      } else if (status === 'paid') {
        updateData.paid_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('referral_clicks')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      setReferrals(prev => prev.map((r) =>
        r.id === id ? { ...r, status: status as Referral['status'] } : r
      ));

      addSuccess(`Status updated to ${status}`);

    } catch (error: any) {
      console.error('Error updating status:', error);
      addError('Failed to update referral status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this referral record?')) return;

    try {
      const { error } = await supabase
        .from('referral_clicks')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setReferrals(prev => prev.filter((r) => r.id !== id));
      addSuccess('Referral record deleted');

    } catch (error: any) {
      console.error('Error deleting referral:', error);
      addError('Failed to delete referral');
    }
  };

  const handleCreate = async () => {
    if (!formData.referral_code.trim()) {
      setFormErrors({ referral_code: 'Referral code is required' });
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase
        .from('referral_clicks')
        .insert({
          referral_code: formData.referral_code,
          commission_amount: parseFloat(formData.commission_amount) || 0,
          commission_currency: formData.commission_currency,
          expires_at: formData.expires_at || null,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      const newReferral: Referral = {
        id: data.id,
        job_id: data.job_id || null,
        user_id: data.user_id || null,
        referral_code: data.referral_code || '',
        referred_user_id: data.referred_user_id || null,
        referred_email: data.referred_email || null,
        status: data.status || 'pending',
        commission_amount: data.commission_amount || 0,
        commission_currency: data.commission_currency || 'USD',
        clicked_at: data.clicked_at || null,
        converted_at: data.converted_at || null,
        paid_at: data.paid_at || null,
        expires_at: data.expires_at || null,
        created_at: data.created_at,
        updated_at: data.updated_at,
        job_title: 'General Referral',
        referrer_name: 'System Admin',
        referred_name: 'N/A',
      };

      setReferrals(prev => [newReferral, ...prev]);
      setIsCreating(false);
      setFormData({
        referral_code: '',
        commission_amount: '',
        commission_currency: 'USD',
        expires_at: '',
      });
      setFormErrors({});
      addSuccess('Referral code created successfully');

    } catch (error: any) {
      console.error('Error creating referral:', error);
      addError('Failed to create referral');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    addSuccess('Code copied to clipboard!');
  };

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { label: string; style: string }> = {
      pending: {
        label: 'Pending',
        style: 'bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-amber-500/5',
      },
      converted: {
        label: 'Converted',
        style: 'bg-blue-500/10 text-blue-500 border-blue-500/20 shadow-blue-500/5',
      },
      paid: {
        label: 'Paid Out',
        style: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-emerald-500/5',
      },
      expired: {
        label: 'Expired',
        style: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
      },
    };

    const config = configs[status] || configs.expired;

    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border backdrop-blur-md shadow-sm',
          config.style
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
        {config.label}
      </span>
    );
  };

  // Filter logic
  const filteredReferrals = referrals.filter((ref) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        (ref.referral_code?.toLowerCase().includes(query) || false) ||
        (ref.job_title?.toLowerCase().includes(query) || false) ||
        (ref.referrer_name?.toLowerCase().includes(query) || false) ||
        (ref.referred_email?.toLowerCase().includes(query) || false);
      if (!matchesSearch) return false;
    }

    if (statusFilter !== 'all' && ref.status !== statusFilter) return false;
    return true;
  });

  // Sort logic
  const sortedReferrals = [...filteredReferrals].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'oldest':
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'commission-high':
        return (b.commission_amount || 0) - (a.commission_amount || 0);
      case 'commission-low':
        return (a.commission_amount || 0) - (b.commission_amount || 0);
      case 'status':
        return a.status.localeCompare(b.status);
      default:
        return 0;
    }
  });

  // Loading skeleton screen
  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-60 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
        <Skeleton className="h-44 rounded-2xl bg-card/40 backdrop-blur-md" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
      </div>
    );
  }

  // Admin Guard Fallback UI
  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <div className="p-8 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-4 text-destructive">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-sm text-muted-foreground mb-6">
            You require administrative permissions to access referral dashboard controls.
          </p>
          <Link href="/">
            <Button className="w-full rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pb-16">
      {/* Background Glow Elements */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-10 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl relative overflow-hidden">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
                <LinkIcon className="h-5 w-5" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight">Referral Network</h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Monitor affiliate performance, manage promo codes, and track commissions in real-time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => setIsCreating(true)}
              className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 gap-2 transition-all hover:scale-[1.02]"
            >
              <Plus className="h-4 w-4" />
              New Code
            </Button>
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="rounded-xl bg-background/50 backdrop-blur-md border-white/10 hover:bg-white/10 gap-2"
            >
              <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card className="p-5 rounded-3xl bg-card/40 backdrop-blur-xl border-white/10 dark:border-white/5 shadow-lg relative overflow-hidden group hover:border-primary/40 transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Referrals</p>
                  <p className="text-3xl font-bold mt-2">{stats.total_referrals}</p>
                </div>
                <div className="p-3 rounded-2xl bg-primary/10 text-primary border border-primary/20 group-hover:scale-110 transition-transform">
                  <Users className="h-5 w-5" />
                </div>
              </div>
            </Card>

            <Card className="p-5 rounded-3xl bg-card/40 backdrop-blur-xl border-white/10 dark:border-white/5 shadow-lg relative overflow-hidden group hover:border-emerald-500/40 transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Conversion Rate</p>
                  <p className="text-3xl font-bold mt-2 text-emerald-500">{stats.conversion_rate.toFixed(1)}%</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
            </Card>

            <Card className="p-5 rounded-3xl bg-card/40 backdrop-blur-xl border-white/10 dark:border-white/5 shadow-lg relative overflow-hidden group hover:border-amber-500/40 transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Earned</p>
                  <p className="text-3xl font-bold mt-2 text-amber-500">${stats.total_commission.toFixed(2)}</p>
                </div>
                <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 group-hover:scale-110 transition-transform">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>
            </Card>

            <Card className="p-5 rounded-3xl bg-card/40 backdrop-blur-xl border-white/10 dark:border-white/5 shadow-lg relative overflow-hidden group hover:border-blue-500/40 transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pending Payouts</p>
                  <p className="text-3xl font-bold mt-2 text-blue-500">${stats.pending_commission.toFixed(2)}</p>
                </div>
                <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-500 border border-blue-500/20 group-hover:scale-110 transition-transform">
                  <Clock className="h-5 w-5" />
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Analytics Chart Preview */}
        {stats && stats.monthly_data.length > 0 && (
          <Card className="p-6 rounded-3xl bg-card/40 backdrop-blur-xl border-white/10 dark:border-white/5 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-base">Conversion Trends</h3>
              </div>
              <div className="flex items-center gap-4 text-xs font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Referrals
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Conversions
                </span>
              </div>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-4 border-t border-border/40">
              {stats.monthly_data.map((data, index) => {
                const maxVal = Math.max(...stats.monthly_data.map((d) => d.referrals)) || 1;
                const refHeight = Math.round((data.referrals / maxVal) * 100);
                const convHeight = Math.round((data.conversions / maxVal) * 100);

                return (
                  <div key={index} className="flex flex-col items-center gap-2 group">
                    <div className="h-28 w-full flex items-end justify-center gap-1 bg-muted/20 rounded-xl p-1 relative overflow-hidden">
                      <div
                        className="w-1.5 sm:w-2.5 bg-primary/40 group-hover:bg-primary transition-all rounded-t-full"
                        style={{ height: `${Math.max(refHeight, 8)}%` }}
                      />
                      <div
                        className="w-1.5 sm:w-2.5 bg-emerald-500/40 group-hover:bg-emerald-500 transition-all rounded-t-full"
                        style={{ height: `${Math.max(convHeight, 8)}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-muted-foreground">{data.month}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Modal / Card overlay for Creation */}
        {isCreating && (
          <Card className="p-6 rounded-3xl bg-card/60 backdrop-blur-2xl border-primary/30 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-border/40">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <Plus className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-lg">Generate New Referral Code</h3>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsCreating(false)}
                className="rounded-full hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                  Referral Code *
                </label>
                <Input
                  value={formData.referral_code}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, referral_code: e.target.value }))}
                  className={cn(
                    'rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:border-primary',
                    formErrors.referral_code && 'border-destructive'
                  )}
                  placeholder="e.g. AI-PARADIGM-2026"
                />
                {formErrors.referral_code && (
                  <p className="text-xs text-destructive mt-1">{formErrors.referral_code}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                  Commission Amount ($)
                </label>
                <Input
                  type="number"
                  value={formData.commission_amount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, commission_amount: e.target.value }))}
                  className="rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:border-primary"
                  placeholder="e.g. 50.00"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                  Expiration Date
                </label>
                <Input
                  type="date"
                  value={formData.expires_at}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, expires_at: e.target.value }))}
                  className="rounded-xl bg-background/50 border-white/10 backdrop-blur-md focus:border-primary"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border/40">
              <Button
                variant="outline"
                onClick={() => setIsCreating(false)}
                className="rounded-xl border-white/10 backdrop-blur-md"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={isSubmitting}
                className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 gap-2"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Referral Code
              </Button>
            </div>
          </Card>
        )}

        {/* Controls: Search, Filters & View Switching */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-2 rounded-2xl bg-card/30 backdrop-blur-xl border border-white/10 dark:border-white/5">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search code, job, or user..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-xl bg-background/40 border-transparent focus:border-primary/50 text-sm"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
                className="bg-background/40 border border-white/10 text-xs font-medium rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 backdrop-blur-md cursor-pointer"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
                className="bg-background/40 border border-white/10 text-xs font-medium rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 backdrop-blur-md cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 p-1 bg-background/40 border border-white/10 rounded-xl">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-1.5 rounded-lg transition-all',
                  viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="Grid view"
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-1.5 rounded-lg transition-all',
                  viewMode === 'list'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Display */}
        {sortedReferrals.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {sortedReferrals.map((referral) => (
                <Card
                  key={referral.id}
                  className="p-5 rounded-3xl bg-card/40 backdrop-blur-xl border-white/10 dark:border-white/5 hover:border-primary/40 shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-base tracking-wide group-hover:text-primary transition-colors">
                            {referral.referral_code || 'UNTITLED'}
                          </span>
                          <button
                            onClick={() => handleCopy(referral.referral_code)}
                            className="text-muted-foreground hover:text-foreground p-1 rounded-md transition-colors"
                            title="Copy Code"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                          {referral.job_title}
                        </p>
                      </div>
                      {getStatusBadge(referral.status)}
                    </div>

                    <div className="p-3 rounded-2xl bg-background/40 border border-white/5 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <UserCheck className="h-3.5 w-3.5 text-primary" /> Referrer
                        </span>
                        <span className="font-medium text-foreground">{referral.referrer_name}</span>
                      </div>

                      {referral.referred_email && (
                        <div className="flex items-center justify-between text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-blue-500" /> Target
                          </span>
                          <span className="font-medium text-foreground truncate max-w-[140px]">
                            {referral.referred_email}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <DollarSign className="h-3.5 w-3.5 text-amber-500" /> Commission
                        </span>
                        <span className="font-bold text-foreground">
                          {referral.commission_currency} {Number(referral.commission_amount).toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-emerald-500" /> Created
                        </span>
                        <span>{new Date(referral.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/30">
                    <select
                      value={referral.status}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleUpdateStatus(referral.id, e.target.value)}
                      className="flex-1 bg-background/50 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary backdrop-blur-md cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="converted">Converted</option>
                      <option value="paid">Paid</option>
                      <option value="expired">Expired</option>
                    </select>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(referral.id)}
                      className="rounded-xl hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-colors"
                      title="Delete record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="rounded-3xl bg-card/40 backdrop-blur-xl border-white/10 dark:border-white/5 shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/40 bg-muted/20 text-xs font-semibold uppercase text-muted-foreground">
                      <th className="py-4 px-5">Code</th>
                      <th className="py-4 px-5">Referrer</th>
                      <th className="py-4 px-5">Associated Job</th>
                      <th className="py-4 px-5">Commission</th>
                      <th className="py-4 px-5">Status</th>
                      <th className="py-4 px-5">Created</th>
                      <th className="py-4 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30 text-sm">
                    {sortedReferrals.map((referral) => (
                      <tr key={referral.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3.5 px-5 font-mono font-medium">
                          <div className="flex items-center gap-2">
                            {referral.referral_code}
                            <button
                              onClick={() => handleCopy(referral.referral_code)}
                              className="text-muted-foreground hover:text-foreground"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-muted-foreground">{referral.referrer_name}</td>
                        <td className="py-3.5 px-5 text-muted-foreground max-w-xs truncate">
                          {referral.job_title}
                        </td>
                        <td className="py-3.5 px-5 font-semibold">
                          {referral.commission_currency} {Number(referral.commission_amount).toFixed(2)}
                        </td>
                        <td className="py-3.5 px-5">{getStatusBadge(referral.status)}</td>
                        <td className="py-3.5 px-5 text-muted-foreground text-xs">
                          {new Date(referral.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <select
                              value={referral.status}
                              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleUpdateStatus(referral.id, e.target.value)}
                              className="bg-background/50 border border-white/10 rounded-lg px-2 py-1 text-xs focus:outline-none"
                            >
                              <option value="pending">Pending</option>
                              <option value="converted">Converted</option>
                              <option value="paid">Paid</option>
                              <option value="expired">Expired</option>
                            </select>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(referral.id)}
                              className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )
        ) : (
          <Card className="p-12 text-center rounded-3xl bg-card/30 backdrop-blur-xl border-white/10 dark:border-white/5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4 text-primary">
              <Layers className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold mb-1">No Referrals Found</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
              {searchQuery
                ? 'No referrals matched your search term or current filter setting.'
                : 'Get started by creating your first promotional referral code.'}
            </p>
            {!searchQuery && (
              <Button
                onClick={() => setIsCreating(true)}
                className="rounded-xl bg-primary shadow-lg shadow-primary/20 gap-2"
              >
                <Plus className="h-4 w-4" /> Create Referral Code
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}