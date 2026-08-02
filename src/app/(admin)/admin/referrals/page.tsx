'use client';

import { useState, useEffect, useCallback } from 'react';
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
  Layers,
  Eye,
  Edit,
  MoreVertical,
  Download,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  AlertCircle,
  Award,
  Target,
  Rocket,
  Flame,
  Crown,
  BadgeCheck,
  Globe,
  Zap,
  Star,
  TrendingDown,
  PieChart,
  Activity,
  UsersRound,
  BriefcaseBusiness,
  Coins,
  CalendarDays,
  Hourglass,
  Sparkle,
  Wand2,
  Settings,
  Bookmark,
  Tag,
  Info,
  PlusCircle,
  MinusCircle,
  ChevronLeft,
  ChevronRight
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
// TYPES - MATCHING YOUR SCHEMA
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
  updated_at: string;
  job_title: string;
  referrer_name: string;
  referred_name: string;
  ip_address?: string | null;
  country?: string | null;
  user_agent?: string | null;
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
  top_referrer: string | null;
  top_job: string | null;
  countries: CountryData[];
}

interface MonthlyData {
  month: string;
  referrals: number;
  conversions: number;
  commission: number;
}

interface CountryData {
  country: string;
  count: number;
  conversions: number;
}

interface FormData {
  referral_code: string;
  commission_amount: string;
  commission_currency: string;
  expires_at: string;
  job_id: string;
  user_id: string;
}

// ============================================
// CONSTANTS
// ============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'pending', label: 'Pending', color: 'amber' },
  { value: 'converted', label: 'Converted', color: 'blue' },
  { value: 'paid', label: 'Paid Out', color: 'emerald' },
  { value: 'expired', label: 'Expired', color: 'gray' },
];

const STATUS_CONFIGS: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: 'Pending', color: 'amber', icon: Clock },
  converted: { label: 'Converted', color: 'blue', icon: CheckCircle2 },
  paid: { label: 'Paid Out', color: 'emerald', icon: DollarSign },
  expired: { label: 'Expired', color: 'gray', icon: AlertCircle },
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'commission-high', label: 'Commission: High to Low' },
  { value: 'commission-low', label: 'Commission: Low to High' },
  { value: 'status', label: 'By Status' },
  { value: 'referrer', label: 'By Referrer' },
];

const ITEMS_PER_PAGE = 12;

// ============================================
// HELPER FUNCTIONS
// ============================================

const formatCommission = (amount: number, currency: string): string => {
  return `${currency} ${amount.toFixed(2)}`;
};

// ============================================
// COMPONENT
// ============================================

export default function AdminReferralsPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedReferrals, setSelectedReferrals] = useState<string[]>([]);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [viewingReferral, setViewingReferral] = useState<Referral | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [referralToDelete, setReferralToDelete] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('all');
  const [formProgress, setFormProgress] = useState(0);
  const [showHelp, setShowHelp] = useState<Record<string, boolean>>({});

  // Form state
  const [formData, setFormData] = useState<FormData>({
    referral_code: '',
    commission_amount: '',
    commission_currency: 'USD',
    expires_at: '',
    job_id: '',
    user_id: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check admin access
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
    fetchStats();
  }, [isAdmin]);

  // Calculate form progress
  useEffect(() => {
    const requiredFields = [
      formData.referral_code,
    ];
    const filledCount = requiredFields.filter(f => f && f.trim().length > 0).length;
    const progress = Math.round((filledCount / requiredFields.length) * 100);
    setFormProgress(progress);
  }, [formData]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortBy, sortOrder]);

  // ============================================
  // FETCH STATS - FIXED (using clicked_at)
  // ============================================

  const fetchStats = useCallback(async () => {
    try {
      // ✅ FIXED: Use clicked_at instead of created_at
      const { data, error } = await supabase
        .from('referral_clicks')
        .select('id, job_id, user_id, referral_code, status, commission_amount, commission_currency, clicked_at, converted_at, paid_at, expires_at, country, updated_at');

      if (error) throw error;

      const referralsList = data || [];
      const totalReferrals = referralsList.length;
      const totalConversions = referralsList.filter(
        (r: any) => r.status === 'converted' || r.status === 'paid'
      ).length;
      const totalPaid = referralsList.filter((r: any) => r.status === 'paid').length;
      const totalCommission = referralsList.reduce(
        (sum: number, r: any) => sum + (r.commission_amount || 0), 0
      );
      const pendingCommission = referralsList
        .filter((r: any) => r.status === 'pending' || r.status === 'converted')
        .reduce((sum: number, r: any) => sum + (r.commission_amount || 0), 0);

      // Get top referrer
      const referrerCounts: Record<string, { count: number; name: string }> = {};
      for (const ref of referralsList) {
        if (ref.user_id) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', ref.user_id)
            .single();
          const name = profile?.full_name || 'Unknown';
          if (!referrerCounts[ref.user_id]) {
            referrerCounts[ref.user_id] = { count: 0, name };
          }
          referrerCounts[ref.user_id].count++;
        }
      }
      let topReferrer = null;
      let maxCount = 0;
      for (const [id, data] of Object.entries(referrerCounts)) {
        if (data.count > maxCount) {
          maxCount = data.count;
          topReferrer = data.name;
        }
      }

      // Get top job
      const jobCounts: Record<string, { count: number; title: string }> = {};
      for (const ref of referralsList) {
        if (ref.job_id) {
          const { data: job } = await supabase
            .from('jobs')
            .select('title')
            .eq('id', ref.job_id)
            .single();
          const title = job?.title || 'Unknown';
          if (!jobCounts[ref.job_id]) {
            jobCounts[ref.job_id] = { count: 0, title };
          }
          jobCounts[ref.job_id].count++;
        }
      }
      let topJob = null;
      let maxJobCount = 0;
      for (const [id, data] of Object.entries(jobCounts)) {
        if (data.count > maxJobCount) {
          maxJobCount = data.count;
          topJob = data.title;
        }
      }

      // Country data
      const countries: CountryData[] = [];
      const countryMap: Record<string, { count: number; conversions: number }> = {};
      for (const ref of referralsList) {
        if (ref.country) {
          if (!countryMap[ref.country]) {
            countryMap[ref.country] = { count: 0, conversions: 0 };
          }
          countryMap[ref.country].count++;
          if (ref.status === 'converted' || ref.status === 'paid') {
            countryMap[ref.country].conversions++;
          }
        }
      }
      for (const [country, data] of Object.entries(countryMap)) {
        countries.push({
          country,
          count: data.count,
          conversions: data.conversions,
        });
      }
      countries.sort((a, b) => b.count - a.count);

      setStats({
        total_referrals: totalReferrals,
        total_conversions: totalConversions,
        total_paid: totalPaid,
        total_commission: totalCommission,
        pending_commission: pendingCommission,
        conversion_rate: totalReferrals > 0 ? (totalConversions / totalReferrals) * 100 : 0,
        average_commission: totalConversions > 0 ? totalCommission / totalConversions : 0,
        monthly_data: generateMonthlyData(referralsList),
        top_referrer: topReferrer,
        top_job: topJob,
        countries: countries.slice(0, 5),
      });

    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [supabase]);

  // ============================================
  // GENERATE MONTHLY DATA - FIXED
  // ============================================

  const generateMonthlyData = (referralsList: any[]): MonthlyData[] => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => {
      const monthReferrals = referralsList.filter((r) => {
        // ✅ FIXED: Use clicked_at instead of created_at
        const date = new Date(r.clicked_at || r.updated_at);
        return date.getMonth() === index;
      });
      return {
        month,
        referrals: monthReferrals.length,
        conversions: monthReferrals.filter((r) => r.status === 'converted' || r.status === 'paid').length,
        commission: monthReferrals.reduce((sum: number, r) => sum + (r.commission_amount || 0), 0),
      };
    });
  };

  // ============================================
  // FETCH REFERRALS - FIXED (using clicked_at)
  // ============================================

  const fetchReferrals = useCallback(async () => {
    setIsLoading(true);

    try {
      let query = supabase
        .from('referral_clicks')
        .select(`
          *,
          jobs:job_id (
            title
          ),
          profiles:user_id (
            full_name
          )
        `);

      // Apply search
      if (searchQuery) {
        query = query.or(
          `referral_code.ilike.%${searchQuery}%,jobs.title.ilike.%${searchQuery}%,profiles.full_name.ilike.%${searchQuery}%,referred_email.ilike.%${searchQuery}%`
        );
      }

      // Apply status filter
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      // ✅ FIXED: Use clicked_at instead of created_at for sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('clicked_at', { ascending: sortOrder === 'asc' });
          break;
        case 'oldest':
          query = query.order('clicked_at', { ascending: true });
          break;
        case 'commission-high':
          query = query.order('commission_amount', { ascending: false });
          break;
        case 'commission-low':
          query = query.order('commission_amount', { ascending: true });
          break;
        case 'status':
          query = query.order('status', { ascending: sortOrder === 'asc' });
          break;
        case 'referrer':
          query = query.order('profiles.full_name', { ascending: sortOrder === 'asc' });
          break;
        default:
          query = query.order('clicked_at', { ascending: false });
      }

      // Apply pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error } = await query;

      if (error) throw error;

      const transformedReferrals: Referral[] = (data || []).map((item: any) => ({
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
        updated_at: item.updated_at || item.clicked_at || new Date().toISOString(),
        job_title: item.jobs?.title || 'General Referral',
        referrer_name: item.profiles?.full_name || 'System / Anonymous',
        referred_name: item.referred_name || 'N/A',
        ip_address: item.ip_address || null,
        country: item.country || null,
        user_agent: item.user_agent || null,
      }));

      setReferrals(transformedReferrals);
    } catch (error: any) {
      console.error('Error fetching referrals:', error);
      addError('Failed to load referral data');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, statusFilter, sortBy, sortOrder, currentPage, addError, supabase]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchReferrals();
    await fetchStats();
    setIsRefreshing(false);
    addSuccess('Data refreshed');
  };

  // ============================================
  // HANDLE EXPORT CSV - FIXED
  // ============================================

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      // ✅ FIXED: Specify columns without created_at
      const { data, error } = await supabase
        .from('referral_clicks')
        .select(`
          referral_code,
          user_id,
          job_id,
          referred_email,
          status,
          commission_amount,
          commission_currency,
          country,
          clicked_at,
          jobs:job_id (title),
          profiles:user_id (full_name)
        `);

      if (error) throw error;

      const headers = ['Code', 'Referrer', 'Job', 'Email', 'Status', 'Commission', 'Currency', 'Country', 'Created'];
      const rows = (data || []).map((r: any) => [
        r.referral_code || '',
        r.profiles?.full_name || 'Unknown',
        r.jobs?.title || 'N/A',
        r.referred_email || '',
        r.status || 'pending',
        r.commission_amount || 0,
        r.commission_currency || 'USD',
        r.country || '',
        // ✅ FIXED: Use clicked_at instead of created_at
        r.clicked_at ? new Date(r.clicked_at).toLocaleDateString() : 'N/A',
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `referrals-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addSuccess('CSV exported successfully');
    } catch (error: any) {
      console.error('Error exporting referrals:', error);
      addError('Failed to export referrals');
    } finally {
      setIsExporting(false);
    }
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
      fetchStats();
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
      setSelectedReferrals(prev => prev.filter(selectedId => selectedId !== id));
      fetchStats();
      addSuccess('Referral record deleted');

    } catch (error: any) {
      console.error('Error deleting referral:', error);
      addError('Failed to delete referral');
    }
  };

  // Bulk actions
  const handleBulkAction = async (action: 'delete' | 'mark-converted' | 'mark-paid' | 'mark-expired') => {
    if (selectedReferrals.length === 0) return;

    const actionLabels = {
      delete: 'delete',
      'mark-converted': 'mark as converted',
      'mark-paid': 'mark as paid',
      'mark-expired': 'mark as expired',
    };

    if (!confirm(`Are you sure you want to ${actionLabels[action]} ${selectedReferrals.length} referrals?`)) return;

    setIsBulkAction(true);
    try {
      let updateData: any = {};
      let operation;

      switch (action) {
        case 'delete':
          operation = supabase.from('referral_clicks').delete().in('id', selectedReferrals);
          break;
        case 'mark-converted':
          updateData = { status: 'converted', converted_at: new Date().toISOString() };
          operation = supabase.from('referral_clicks').update(updateData).in('id', selectedReferrals);
          break;
        case 'mark-paid':
          updateData = { status: 'paid', paid_at: new Date().toISOString() };
          operation = supabase.from('referral_clicks').update(updateData).in('id', selectedReferrals);
          break;
        case 'mark-expired':
          updateData = { status: 'expired' };
          operation = supabase.from('referral_clicks').update(updateData).in('id', selectedReferrals);
          break;
      }

      const { error } = await operation;

      if (error) throw error;

      setSelectedReferrals([]);
      fetchReferrals();
      fetchStats();
      addSuccess(`${selectedReferrals.length} referrals ${actionLabels[action]}d successfully`);
    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError(`Failed to ${actionLabels[action]} referrals`);
    } finally {
      setIsBulkAction(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.referral_code.trim()) {
      setFormErrors({ referral_code: 'Referral code is required' });
      return;
    }

    setIsSubmitting(true);

    try {
      // Check if code exists
      const { data: existing, error: checkError } = await supabase
        .from('referral_clicks')
        .select('referral_code')
        .eq('referral_code', formData.referral_code)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        setFormErrors({ referral_code: 'This referral code already exists' });
        setIsSubmitting(false);
        return;
      }

      const { data, error } = await supabase
        .from('referral_clicks')
        .insert({
          referral_code: formData.referral_code,
          commission_amount: parseFloat(formData.commission_amount) || 0,
          commission_currency: formData.commission_currency,
          expires_at: formData.expires_at || null,
          job_id: formData.job_id || null,
          user_id: formData.user_id || null,
          status: 'pending',
          clicked_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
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
        updated_at: data.updated_at || new Date().toISOString(),
        job_title: 'General Referral',
        referrer_name: 'System Admin',
        referred_name: 'N/A',
        ip_address: null,
        country: null,
        user_agent: null,
      };

      setReferrals(prev => [newReferral, ...prev]);
      setIsCreating(false);
      resetForm();
      fetchStats();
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

  const resetForm = () => {
    setFormData({
      referral_code: '',
      commission_amount: '',
      commission_currency: 'USD',
      expires_at: '',
      job_id: '',
      user_id: '',
    });
    setFormErrors({});
  };

  const toggleHelp = (field: string) => {
    setShowHelp(prev => ({ ...prev, [field]: !prev[field] }));
  };

  // Toggle selection
  const toggleSelection = (id: string) => {
    setSelectedReferrals(prev =>
      prev.includes(id)
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedReferrals.length === paginatedReferrals.length) {
      setSelectedReferrals([]);
    } else {
      setSelectedReferrals(paginatedReferrals.map(r => r.id));
    }
  };

  const getStatusBadge = (status: string) => {
    const config = STATUS_CONFIGS[status] || STATUS_CONFIGS.pending;
    const Icon = config.icon;

    const colorClasses: Record<string, string> = {
      amber: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      blue: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      emerald: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      gray: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    };

    return (
      <Badge className={cn(
        'text-xs font-medium border rounded-lg px-2.5 py-0.5 gap-1.5',
        colorClasses[config.color]
      )}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  // ✅ FIXED: getTimeAgo using clicked_at
  const getTimeAgo = (dateString: string | null) => {
    if (!dateString) return 'N/A';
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
  const filteredReferrals = referrals;
  const paginatedReferrals = filteredReferrals.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Loading state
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
        <Skeleton className="h-44 rounded-2xl bg-card/40 backdrop-blur-md" />
        <Skeleton className="h-16 w-full rounded-2xl bg-card/40 backdrop-blur-md" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl bg-card/40 backdrop-blur-md" />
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
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold font-heading mb-2">Access Restricted</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Administrator rights are required to manage the referral network.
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
        {/* Background Glows */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 left-10 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-1/2 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto space-y-8">

          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 text-primary shadow-inner">
                <LinkIcon className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
                  Referral Network
                </h1>
                <p className="text-sm text-muted-foreground/80 mt-0.5 flex items-center gap-2">
                  <span>Monitor affiliate performance, manage promo codes, and track commissions</span>
                  <Badge variant="outline" className="text-[10px]">
                    {stats?.total_referrals || 0} referrals
                  </Badge>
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
                New Code
              </Button>
            </div>
          </header>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="p-5 bg-card/30 backdrop-blur-md border border-white/10 shadow-md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Total Referrals</p>
                    <p className="text-3xl font-bold mt-1">{stats.total_referrals}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                    <Users className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card className="p-5 bg-emerald-500/5 border-emerald-500/20">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Conversion Rate</p>
                    <p className="text-3xl font-bold text-emerald-500 mt-1">{stats.conversion_rate.toFixed(1)}%</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card className="p-5 bg-amber-500/5 border-amber-500/20">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Total Earned</p>
                    <p className="text-3xl font-bold text-amber-500 mt-1">
                      ${stats.total_commission.toFixed(2)}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    <DollarSign className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card className="p-5 bg-blue-500/5 border-blue-500/20">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Pending Payouts</p>
                    <p className="text-3xl font-bold text-blue-500 mt-1">
                      ${stats.pending_commission.toFixed(2)}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-500 border border-blue-500/20">
                    <Clock className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card className="p-5 bg-purple-500/5 border-purple-500/20">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Avg Commission</p>
                    <p className="text-3xl font-bold text-purple-500 mt-1">
                      ${stats.average_commission.toFixed(2)}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-500 border border-purple-500/20">
                    <Award className="h-5 w-5" />
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Bulk Actions Bar */}
          {selectedReferrals.length > 0 && (
            <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-md">
              <span className="text-sm font-medium">
                {selectedReferrals.length} referral{selectedReferrals.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedReferrals([])}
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
                    <DropdownMenuItem onClick={() => handleBulkAction('mark-converted')}>
                      <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                      Mark as Converted
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('mark-paid')}>
                      <DollarSign className="h-3.5 w-3.5 mr-2" />
                      Mark as Paid
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('mark-expired')}>
                      <AlertCircle className="h-3.5 w-3.5 mr-2" />
                      Mark as Expired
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

          {/* Analytics Chart */}
          {stats && stats.monthly_data.length > 0 && (
            <Card className="p-6 rounded-3xl bg-card/30 backdrop-blur-xl border border-white/10 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-base">Conversion Trends</h3>
                  {stats.top_referrer && (
                    <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                      <Award className="h-3 w-3 mr-1" />
                      Top Referrer: {stats.top_referrer}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Referrals
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Conversions
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Commission
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-4 border-t border-border/40">
                {stats.monthly_data.map((data, index) => {
                  const maxVal = Math.max(...stats.monthly_data.map((d) => d.referrals)) || 1;
                  const refHeight = Math.round((data.referrals / maxVal) * 100);
                  const convHeight = Math.round((data.conversions / maxVal) * 100);
                  const maxComm = Math.max(...stats.monthly_data.map((d) => d.commission)) || 1;
                  const commHeight = Math.round((data.commission / maxComm) * 100);

                  return (
                    <div key={index} className="flex flex-col items-center gap-2 group">
                      <div className="h-32 w-full flex items-end justify-center gap-1.5 bg-muted/20 rounded-xl p-1.5 relative overflow-hidden">
                        <div
                          className="w-2 sm:w-3 bg-primary/40 group-hover:bg-primary transition-all rounded-t-full"
                          style={{ height: `${Math.max(refHeight, 8)}%` }}
                        />
                        <div
                          className="w-2 sm:w-3 bg-emerald-500/40 group-hover:bg-emerald-500 transition-all rounded-t-full"
                          style={{ height: `${Math.max(convHeight, 8)}%` }}
                        />
                        <div
                          className="w-2 sm:w-3 bg-amber-500/40 group-hover:bg-amber-500 transition-all rounded-t-full"
                          style={{ height: `${Math.max(commHeight, 8)}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-muted-foreground">{data.month}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* Top Countries */}
          {stats && stats.countries.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {stats.countries.map((country) => (
                <Card key={country.country} className="p-3 rounded-xl bg-card/30 backdrop-blur-md border border-white/10 text-center">
                  <p className="text-2xl font-bold">{country.country}</p>
                  <p className="text-xs text-muted-foreground">{country.count} referrals</p>
                  <p className="text-[10px] text-emerald-500">{country.conversions} converted</p>
                </Card>
              ))}
            </div>
          )}

          {/* Create Referral Code Form */}
          {isCreating && (
            <Card className="p-6 rounded-3xl bg-card/60 backdrop-blur-2xl border border-primary/30 shadow-2xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-border/40">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <h3 className="font-bold text-lg">Generate New Referral Code</h3>
                  <Badge variant="outline" className="text-[10px]">
                    {formProgress}% complete
                  </Badge>
                </div>
                <Button size="icon" variant="ghost" onClick={() => { setIsCreating(false); resetForm(); }}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    Referral Code <span className="text-destructive">*</span>
                    <button type="button" onClick={() => toggleHelp('code')} className="text-muted-foreground hover:text-foreground">
                      <HelpCircle className="h-3.5 w-3.5" />
                    </button>
                  </label>
                  {showHelp.code && (
                    <p className="text-[10px] text-muted-foreground mt-0.5">Unique code that users will share</p>
                  )}
                  <Input
                    value={formData.referral_code}
                    onChange={(e) => setFormData(prev => ({ ...prev, referral_code: e.target.value }))}
                    className={cn(
                      'mt-1.5 rounded-xl bg-background/50',
                      formErrors.referral_code && 'border-destructive'
                    )}
                    placeholder="e.g. AI-PARADIGM-2026"
                  />
                  {formErrors.referral_code && (
                    <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {formErrors.referral_code}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Commission Amount ($)
                  </label>
                  <Input
                    type="number"
                    value={formData.commission_amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, commission_amount: e.target.value }))}
                    className="mt-1.5 rounded-xl bg-background/50"
                    placeholder="50.00"
                    step="0.01"
                    min="0"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Currency
                  </label>
                  <Select
                    value={formData.commission_currency}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, commission_currency: value }))}
                  >
                    <SelectTrigger className="mt-1.5 rounded-xl bg-background/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      <SelectItem value="NGN">NGN - Nigerian Naira</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Expiration Date
                  </label>
                  <Input
                    type="date"
                    value={formData.expires_at}
                    onChange={(e) => setFormData(prev => ({ ...prev, expires_at: e.target.value }))}
                    className="mt-1.5 rounded-xl bg-background/50"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border/40 justify-end">
                <Button variant="ghost" onClick={() => { setIsCreating(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button onClick={handleCreate} disabled={isSubmitting} className="gap-2">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Create Code
                </Button>
              </div>
            </Card>
          )}

          {/* Filter and View Bar */}
          <Card className="p-4 bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-lg">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search code, job, or user..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl bg-background/50 border-border/40 focus:border-primary/50 transition-all duration-200"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto flex-wrap justify-end">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-background/50 border border-border/40 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer transition-all"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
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

          {/* Display Content */}
          {filteredReferrals.length > 0 ? (
            <>
              <div className={viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
                : 'rounded-3xl bg-card/30 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl overflow-hidden'
              }>
                {viewMode === 'grid' ? (
                  /* Grid View */
                  paginatedReferrals.map((referral) => (
                    <div
                      key={referral.id}
                      className={cn(
                        "group relative rounded-3xl bg-card/30 backdrop-blur-xl border transition-all duration-300 p-5 flex flex-col justify-between shadow-lg hover:shadow-2xl",
                        selectedReferrals.includes(referral.id)
                          ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                          : "border-white/10 dark:border-white/5 hover:border-primary/40 hover:bg-card/50 hover:shadow-primary/5"
                      )}
                    >
                      {/* Selection Checkbox */}
                      <div className="absolute top-3 left-3 z-10">
                        <input
                          type="checkbox"
                          checked={selectedReferrals.includes(referral.id)}
                          onChange={() => toggleSelection(referral.id)}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>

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
                              {formatCommission(referral.commission_amount, referral.commission_currency)}
                            </span>
                          </div>

                          {referral.country && (
                            <div className="flex items-center justify-between text-muted-foreground">
                              <span className="flex items-center gap-1.5">
                                <Globe className="h-3.5 w-3.5 text-purple-500" /> Country
                              </span>
                              <span className="font-medium text-foreground">{referral.country}</span>
                            </div>
                          )}

                          <div className="flex items-center justify-between text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-emerald-500" /> Created
                            </span>
                            <span>{getTimeAgo(referral.clicked_at)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/30">
                        <select
                          value={referral.status}
                          onChange={(e) => handleUpdateStatus(referral.id, e.target.value)}
                          className="flex-1 bg-background/50 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary backdrop-blur-md cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="converted">Converted</option>
                          <option value="paid">Paid</option>
                          <option value="expired">Expired</option>
                        </select>

                        <button
                          onClick={() => {
                            setViewingReferral(referral);
                            setIsViewModalOpen(true);
                          }}
                          className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(referral.id)}
                          className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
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
                              checked={selectedReferrals.length === paginatedReferrals.length && paginatedReferrals.length > 0}
                              onChange={toggleSelectAll}
                              className="rounded border-border text-primary focus:ring-primary/40"
                            />
                          </th>
                          <th className="px-6 py-4">Code</th>
                          <th className="px-6 py-4">Referrer</th>
                          <th className="px-6 py-4">Job</th>
                          <th className="px-6 py-4">Commission</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Created</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/30">
                        {paginatedReferrals.map((referral) => (
                          <tr key={referral.id} className={cn(
                            "hover:bg-card/40 transition-colors",
                            selectedReferrals.includes(referral.id) && "bg-primary/5"
                          )}>
                            <td className="px-6 py-4">
                              <input
                                type="checkbox"
                                checked={selectedReferrals.includes(referral.id)}
                                onChange={() => toggleSelection(referral.id)}
                                className="rounded border-border text-primary focus:ring-primary/40"
                              />
                            </td>
                            <td className="px-6 py-4 font-mono font-medium">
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
                            <td className="px-6 py-4 text-muted-foreground">
                              {referral.referrer_name}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground max-w-xs truncate">
                              {referral.job_title}
                            </td>
                            <td className="px-6 py-4 font-semibold">
                              {formatCommission(referral.commission_amount, referral.commission_currency)}
                            </td>
                            <td className="px-6 py-4">
                              {getStatusBadge(referral.status)}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground text-xs">
                              {getTimeAgo(referral.clicked_at)}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => {
                                    setViewingReferral(referral);
                                    setIsViewModalOpen(true);
                                  }}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <select
                                  value={referral.status}
                                  onChange={(e) => handleUpdateStatus(referral.id, e.target.value)}
                                  className="bg-background/50 border border-white/10 rounded-lg px-2 py-1 text-xs focus:outline-none"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="converted">Converted</option>
                                  <option value="paid">Paid</option>
                                  <option value="expired">Expired</option>
                                </select>
                                <button
                                  onClick={() => handleDelete(referral.id)}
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
              {filteredReferrals.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredReferrals.length)} of {filteredReferrals.length} referrals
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
                      disabled={currentPage * ITEMS_PER_PAGE >= filteredReferrals.length}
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
                <Layers className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold">No Referrals Found</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                {searchQuery ? 'No referrals matched your search term or current filter setting.' : 'Get started by creating your first promotional referral code.'}
              </p>
              {!searchQuery && (
                <Button onClick={() => setIsCreating(true)} className="gap-2 rounded-xl">
                  <Plus className="h-4 w-4" />
                  Create Referral Code
                </Button>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Referral Details Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {viewingReferral && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary">
                    <LinkIcon className="h-5 w-5" />
                  </div>
                  <div>
                    {viewingReferral.referral_code}
                    <DialogDescription className="text-sm">
                      {getStatusBadge(viewingReferral.status)}
                    </DialogDescription>
                  </div>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Referrer</p>
                    <p className="font-medium">{viewingReferral.referrer_name}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Job</p>
                    <p>{viewingReferral.job_title}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Commission</p>
                    <p className="font-medium text-amber-500">
                      {formatCommission(viewingReferral.commission_amount, viewingReferral.commission_currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Status</p>
                    <p>{viewingReferral.status}</p>
                  </div>
                  {viewingReferral.referred_email && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground text-xs">Referred Email</p>
                      <p>{viewingReferral.referred_email}</p>
                    </div>
                  )}
                  {viewingReferral.country && (
                    <div>
                      <p className="text-muted-foreground text-xs">Country</p>
                      <p>{viewingReferral.country}</p>
                    </div>
                  )}
                  {viewingReferral.ip_address && (
                    <div>
                      <p className="text-muted-foreground text-xs">IP Address</p>
                      <p className="font-mono text-xs">{viewingReferral.ip_address}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground text-xs">Clicked At</p>
                    <p>{viewingReferral.clicked_at ? new Date(viewingReferral.clicked_at).toLocaleString() : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Updated At</p>
                    <p>{new Date(viewingReferral.updated_at).toLocaleString()}</p>
                  </div>
                  {viewingReferral.converted_at && (
                    <div>
                      <p className="text-muted-foreground text-xs">Converted At</p>
                      <p>{new Date(viewingReferral.converted_at).toLocaleString()}</p>
                    </div>
                  )}
                  {viewingReferral.paid_at && (
                    <div>
                      <p className="text-muted-foreground text-xs">Paid At</p>
                      <p>{new Date(viewingReferral.paid_at).toLocaleString()}</p>
                    </div>
                  )}
                  {viewingReferral.expires_at && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground text-xs">Expires</p>
                      <p>{new Date(viewingReferral.expires_at).toLocaleString()}</p>
                    </div>
                  )}
                </div>

                {viewingReferral.user_agent && (
                  <div>
                    <p className="text-muted-foreground text-xs">User Agent</p>
                    <p className="text-xs bg-muted/30 p-2 rounded-xl border border-border/30 break-all">
                      {viewingReferral.user_agent}
                    </p>
                  </div>
                )}
              </div>

              <DialogFooter>
                <div className="flex gap-2">
                  <select
                    value={viewingReferral.status}
                    onChange={(e) => {
                      handleUpdateStatus(viewingReferral.id, e.target.value);
                      setIsViewModalOpen(false);
                    }}
                    className="rounded-xl border border-border/60 bg-background/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="pending">Pending</option>
                    <option value="converted">Converted</option>
                    <option value="paid">Paid</option>
                    <option value="expired">Expired</option>
                  </select>
                  <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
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