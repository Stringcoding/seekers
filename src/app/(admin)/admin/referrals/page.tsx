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
// TYPES
// ============================================

interface ReferralCode {
  id: string;
  code: string;
  user_id: string | null;
  job_id: string | null;
  company_id: string | null;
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
  deleted_at: string | null;
  // Joined fields
  user_name?: string;
  user_email?: string;
  job_title?: string;
  company_name?: string;
}

interface ReferralClick {
  id: string;
  referral_code: string | null;
  job_id: string | null;
  user_id: string | null;
  referrer_id: string | null;
  ip_address: string | null;
  country: string | null;
  user_agent: string | null;
  clicked_at: string;
  created_at: string;
  updated_at: string;
  job_title?: string;
  referrer_name?: string;
}

interface ReferralStats {
  total_codes: number;
  active_codes: number;
  total_clicks: number;
  unique_clicks: number;
  total_conversions: number;
  total_paid_conversions: number;
  total_commission_earned: number;
  pending_commission: number;
  conversion_rate: number;
  click_to_conversion_rate: number;
  average_commission: number;
  top_referrer: string | null;
  top_referrer_count: number;
  top_job: string | null;
  countries: CountryData[];
  monthly_data: MonthlyData[];
}

interface CountryData {
  country: string;
  count: number;
  conversions: number;
}

interface MonthlyData {
  month: string;
  clicks: number;
  conversions: number;
  commission: number;
}

interface FormData {
  code: string;
  commission_type: 'percentage' | 'fixed';
  commission_value: string;
  commission_currency: string;
  max_uses: string;
  expires_at: string;
  description: string;
  job_id: string;
  company_id: string;
  is_public: boolean;
}

// ============================================
// CONSTANTS
// ============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'active', label: 'Active', color: 'emerald' },
  { value: 'inactive', label: 'Inactive', color: 'gray' },
  { value: 'expired', label: 'Expired', color: 'amber' },
  { value: 'suspended', label: 'Suspended', color: 'rose' },
];

const STATUS_CONFIGS: Record<string, { label: string; color: string; icon: any }> = {
  active: { label: 'Active', color: 'emerald', icon: CheckCircle2 },
  inactive: { label: 'Inactive', color: 'gray', icon: X },
  expired: { label: 'Expired', color: 'amber', icon: Clock },
  suspended: { label: 'Suspended', color: 'rose', icon: AlertCircle },
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'clicks', label: 'Most Clicks' },
  { value: 'conversions', label: 'Most Conversions' },
  { value: 'commission-high', label: 'Commission: High to Low' },
  { value: 'status', label: 'By Status' },
];

const ITEMS_PER_PAGE = 12;

// ============================================
// HELPERS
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
  const [referralCodes, setReferralCodes] = useState<ReferralCode[]>([]);
  const [referralClicks, setReferralClicks] = useState<ReferralClick[]>([]);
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
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [viewingCode, setViewingCode] = useState<ReferralCode | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [codeToDelete, setCodeToDelete] = useState<string | null>(null);
  const [formProgress, setFormProgress] = useState(0);

  // Form state
  const [formData, setFormData] = useState<FormData>({
    code: '',
    commission_type: 'percentage',
    commission_value: '10.00',
    commission_currency: 'USD',
    max_uses: '',
    expires_at: '',
    description: '',
    job_id: '',
    company_id: '',
    is_public: true,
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
    fetchReferralCodes();
    fetchReferralClicks();
    fetchStats();
  }, [isAdmin]);

  // Calculate form progress
  useEffect(() => {
    const requiredFields = [
      formData.code,
      formData.commission_value,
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
  // FETCH REFERRAL CODES
  // ============================================

  const fetchReferralCodes = useCallback(async () => {
    try {
      let query = supabase
        .from('referral_codes')
        .select(`
          *,
          profiles:user_id (full_name),
          jobs:job_id (title),
          companies:company_id (name)
        `);

      if (searchQuery) {
        query = query.or(
          `code.ilike.%${searchQuery}%,profiles.full_name.ilike.%${searchQuery}%,jobs.title.ilike.%${searchQuery}%,companies.name.ilike.%${searchQuery}%`
        );
      }

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: sortOrder === 'asc' });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        case 'clicks':
          query = query.order('current_uses', { ascending: false });
          break;
        case 'commission-high':
          query = query.order('commission_value', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      const { data, error } = await query;

      if (error) throw error;

      const transformedCodes: ReferralCode[] = (data || []).map((item: any) => ({
        ...item,
        user_name: item.profiles?.full_name || 'Unknown',
        user_email: item.profiles?.email || null,
        job_title: item.jobs?.title || null,
        company_name: item.companies?.name || null,
      }));

      setReferralCodes(transformedCodes);
    } catch (error: any) {
      console.error('Error fetching referral codes:', error);
    }
  }, [searchQuery, statusFilter, sortBy, sortOrder, supabase]);

  // ============================================
  // FETCH REFERRAL CLICKS
  // ============================================

  const fetchReferralClicks = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('referral_clicks')
        .select(`
          *,
          jobs:job_id (title),
          profiles:user_id (full_name)
        `)
        .order('clicked_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      const transformedClicks: ReferralClick[] = (data || []).map((item: any) => ({
        ...item,
        job_title: item.jobs?.title || null,
        referrer_name: item.profiles?.full_name || null,
      }));

      setReferralClicks(transformedClicks);
    } catch (error: any) {
      console.error('Error fetching referral clicks:', error);
    }
  }, [supabase]);

  // ============================================
  // FETCH STATS
  // ============================================

  const fetchStats = useCallback(async () => {
    try {
      // Get referral codes stats
      const { data: codesData } = await supabase
        .from('referral_codes')
        .select('status, current_uses, commission_value, commission_currency');

      const totalCodes = codesData?.length || 0;
      const activeCodes = codesData?.filter(c => c.status === 'active').length || 0;
      const totalClicks = codesData?.reduce((sum, c) => sum + (c.current_uses || 0), 0) || 0;

      // Get referral clicks stats
      const { data: clicksData } = await supabase
        .from('referral_clicks')
        .select('country, clicked_at');

      const uniqueClicks = clicksData?.length || 0;

      // Country data
      const countryMap: Record<string, { count: number }> = {};
      (clicksData || []).forEach((click: any) => {
        if (click.country) {
          if (!countryMap[click.country]) {
            countryMap[click.country] = { count: 0 };
          }
          countryMap[click.country].count++;
        }
      });
      const countries = Object.entries(countryMap)
        .map(([country, data]) => ({ country, count: data.count, conversions: 0 }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Get referral conversions stats
      const { data: conversionsData } = await supabase
        .from('referral_conversions')
        .select('commission_amount, commission_status, converted_at');

      const totalConversions = conversionsData?.length || 0;
      const totalPaid = conversionsData?.filter(c => c.commission_status === 'paid').length || 0;
      const totalCommission = conversionsData?.reduce((sum, c) => sum + (c.commission_amount || 0), 0) || 0;
      const pendingCommission = conversionsData
        ?.filter(c => c.commission_status === 'pending' || c.commission_status === 'approved')
        .reduce((sum, c) => sum + (c.commission_amount || 0), 0) || 0;

      // Monthly data
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthlyData = months.map((month, index) => {
        const monthClicks = (clicksData || []).filter((c: any) => {
          const date = new Date(c.clicked_at);
          return date.getMonth() === index;
        });
        const monthConversions = (conversionsData || []).filter((c: any) => {
          const date = new Date(c.converted_at);
          return date.getMonth() === index;
        });
        const monthCommission = monthConversions.reduce((sum: number, c: any) => sum + (c.commission_amount || 0), 0);
        return {
          month,
          clicks: monthClicks.length,
          conversions: monthConversions.length,
          commission: monthCommission,
        };
      });

      setStats({
        total_codes: totalCodes,
        active_codes: activeCodes,
        total_clicks: totalClicks,
        unique_clicks: uniqueClicks,
        total_conversions: totalConversions,
        total_paid_conversions: totalPaid,
        total_commission_earned: totalCommission,
        pending_commission: pendingCommission,
        conversion_rate: totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0,
        click_to_conversion_rate: totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0,
        average_commission: totalConversions > 0 ? totalCommission / totalConversions : 0,
        top_referrer: null,
        top_referrer_count: 0,
        top_job: null,
        countries: countries,
        monthly_data: monthlyData,
      });

    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [supabase]);

  // ============================================
  // CREATE REFERRAL CODE
  // ============================================

  const handleCreate = async () => {
    if (!formData.code.trim()) {
      setFormErrors({ code: 'Referral code is required' });
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase
        .from('referral_codes')
        .insert({
          code: formData.code.toUpperCase().replace(/\s+/g, '-'),
          commission_type: formData.commission_type,
          commission_value: parseFloat(formData.commission_value) || 0,
          commission_currency: formData.commission_currency,
          max_uses: formData.max_uses ? parseInt(formData.max_uses) : null,
          expires_at: formData.expires_at || null,
          description: formData.description || null,
          is_public: formData.is_public,
          status: 'active',
          starts_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      addSuccess(`Referral code "${data.code}" created successfully!`);
      setIsCreating(false);
      resetForm();
      fetchReferralCodes();
      fetchStats();

    } catch (error: any) {
      if (error.code === '23505') {
        setFormErrors({ code: 'This referral code already exists' });
      } else {
        console.error('Error creating referral:', error);
        addError('Failed to create referral code');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // UPDATE STATUS
  // ============================================

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('referral_codes')
        .update({
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      setReferralCodes(prev => prev.map((r) =>
        r.id === id ? { ...r, status: status as ReferralCode['status'] } : r
      ));
      fetchStats();
      addSuccess(`Status updated to ${status}`);

    } catch (error: any) {
      console.error('Error updating status:', error);
      addError('Failed to update status');
    }
  };

  // ============================================
  // DELETE REFERRAL CODE
  // ============================================

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this referral code?')) return;

    try {
      const { error } = await supabase
        .from('referral_codes')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setReferralCodes(prev => prev.filter((r) => r.id !== id));
      setSelectedCodes(prev => prev.filter(selectedId => selectedId !== id));
      fetchStats();
      addSuccess('Referral code deleted');

    } catch (error: any) {
      console.error('Error deleting referral:', error);
      addError('Failed to delete referral');
    }
  };

  // ============================================
  // BULK ACTIONS
  // ============================================

  const handleBulkAction = async (action: 'delete' | 'activate' | 'deactivate') => {
    if (selectedCodes.length === 0) return;

    const actionLabels = {
      delete: 'delete',
      activate: 'activate',
      deactivate: 'deactivate',
    };

    if (!confirm(`Are you sure you want to ${actionLabels[action]} ${selectedCodes.length} referral codes?`)) return;

    setIsBulkAction(true);
    try {
      let updateData: any = {};
      let operation;

      switch (action) {
        case 'delete':
          operation = supabase.from('referral_codes').delete().in('id', selectedCodes);
          break;
        case 'activate':
          updateData = { status: 'active', updated_at: new Date().toISOString() };
          operation = supabase.from('referral_codes').update(updateData).in('id', selectedCodes);
          break;
        case 'deactivate':
          updateData = { status: 'inactive', updated_at: new Date().toISOString() };
          operation = supabase.from('referral_codes').update(updateData).in('id', selectedCodes);
          break;
      }

      const { error } = await operation;

      if (error) throw error;

      setSelectedCodes([]);
      fetchReferralCodes();
      fetchStats();
      addSuccess(`${selectedCodes.length} referral codes ${actionLabels[action]}d successfully`);
    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError(`Failed to ${actionLabels[action]} referral codes`);
    } finally {
      setIsBulkAction(false);
    }
  };

  // ============================================
  // HANDLE COPY
  // ============================================

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    addSuccess('Code copied to clipboard!');
  };

  // ============================================
  // RESET FORM
  // ============================================

  const resetForm = () => {
    setFormData({
      code: '',
      commission_type: 'percentage',
      commission_value: '10.00',
      commission_currency: 'USD',
      max_uses: '',
      expires_at: '',
      description: '',
      job_id: '',
      company_id: '',
      is_public: true,
    });
    setFormErrors({});
  };

  // ============================================
  // HANDLE EXPORT CSV
  // ============================================

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const { data, error } = await supabase
        .from('referral_codes')
        .select('code, status, commission_type, commission_value, commission_currency, current_uses, max_uses, created_at');

      if (error) throw error;

      const headers = ['Code', 'Status', 'Commission Type', 'Commission Value', 'Currency', 'Uses', 'Max Uses', 'Created'];
      const rows = (data || []).map((r: any) => [
        r.code || '',
        r.status || 'active',
        r.commission_type || 'percentage',
        r.commission_value || 0,
        r.commission_currency || 'USD',
        r.current_uses || 0,
        r.max_uses || 'Unlimited',
        new Date(r.created_at).toLocaleDateString(),
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `referral-codes-${new Date().toISOString().split('T')[0]}.csv`;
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

  // ============================================
  // TOGGLE SELECTION
  // ============================================

  const toggleSelection = (id: string) => {
    setSelectedCodes(prev =>
      prev.includes(id)
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedCodes.length === paginatedCodes.length) {
      setSelectedCodes([]);
    } else {
      setSelectedCodes(paginatedCodes.map(r => r.id));
    }
  };

  // ============================================
  // GET STATUS BADGE
  // ============================================

  const getStatusBadge = (status: string) => {
    const config = STATUS_CONFIGS[status] || STATUS_CONFIGS.active;
    const Icon = config.icon;

    const colorClasses: Record<string, string> = {
      emerald: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      gray: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
      amber: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      rose: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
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

  // ============================================
  // GET TIME AGO
  // ============================================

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

  // ============================================
  // FILTER & PAGINATION
  // ============================================

  const filteredCodes = referralCodes;
  const paginatedCodes = filteredCodes.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // ============================================
  // LOADING STATE
  // ============================================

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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {[...Array(5)].map((_, i) => (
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

  // ============================================
  // ACCESS DENIED
  // ============================================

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

  // ============================================
  // MAIN RENDER
  // ============================================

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
                  <span>Manage referral codes, track clicks, and monitor commissions</span>
                  <Badge variant="outline" className="text-[10px]">
                    {stats?.total_codes || 0} codes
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
                onClick={() => {
                  setIsRefreshing(true);
                  Promise.all([fetchReferralCodes(), fetchReferralClicks(), fetchStats()])
                    .then(() => addSuccess('Data refreshed'))
                    .finally(() => setIsRefreshing(false));
                }}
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
                    <p className="text-xs text-muted-foreground font-medium">Total Codes</p>
                    <p className="text-3xl font-bold mt-1">{stats.total_codes}</p>
                    <p className="text-xs text-emerald-500">{stats.active_codes} active</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                    <LinkIcon className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card className="p-5 bg-blue-500/5 border-blue-500/20">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Total Clicks</p>
                    <p className="text-3xl font-bold text-blue-500 mt-1">{stats.total_clicks}</p>
                    <p className="text-xs text-muted-foreground">{stats.unique_clicks} unique</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-500 border border-blue-500/20">
                    <Users className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card className="p-5 bg-emerald-500/5 border-emerald-500/20">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Conversions</p>
                    <p className="text-3xl font-bold text-emerald-500 mt-1">{stats.total_conversions}</p>
                    <p className="text-xs text-muted-foreground">{stats.conversion_rate.toFixed(1)}% rate</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card className="p-5 bg-amber-500/5 border-amber-500/20">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Earned</p>
                    <p className="text-3xl font-bold text-amber-500 mt-1">
                      {formatCommission(stats.total_commission_earned, 'USD')}
                    </p>
                    <p className="text-xs text-muted-foreground">Avg {formatCommission(stats.average_commission, 'USD')}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    <DollarSign className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card className="p-5 bg-purple-500/5 border-purple-500/20">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Pending</p>
                    <p className="text-3xl font-bold text-purple-500 mt-1">
                      {formatCommission(stats.pending_commission, 'USD')}
                    </p>
                    <p className="text-xs text-muted-foreground">{stats.total_paid_conversions} paid</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-500 border border-purple-500/20">
                    <Clock className="h-5 w-5" />
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Bulk Actions Bar */}
          {selectedCodes.length > 0 && (
            <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/10 border border-primary/20 backdrop-blur-md">
              <span className="text-sm font-medium">
                {selectedCodes.length} code{selectedCodes.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedCodes([])}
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
                    <DropdownMenuItem onClick={() => handleBulkAction('activate')}>
                      <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                      Activate
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('deactivate')}>
                      <X className="h-3.5 w-3.5 mr-2" />
                      Deactivate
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
                  <h3 className="font-semibold text-base">Monthly Performance</h3>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Clicks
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
                  const maxClicks = Math.max(...stats.monthly_data.map((d) => d.clicks)) || 1;
                  const clickHeight = Math.round((data.clicks / maxClicks) * 100);
                  const maxConv = Math.max(...stats.monthly_data.map((d) => d.conversions)) || 1;
                  const convHeight = Math.round((data.conversions / maxConv) * 100);
                  const maxComm = Math.max(...stats.monthly_data.map((d) => d.commission)) || 1;
                  const commHeight = Math.round((data.commission / maxComm) * 100);

                  return (
                    <div key={index} className="flex flex-col items-center gap-2 group">
                      <div className="h-32 w-full flex items-end justify-center gap-1.5 bg-muted/20 rounded-xl p-1.5 relative overflow-hidden">
                        <div
                          className="w-2 sm:w-3 bg-primary/40 group-hover:bg-primary transition-all rounded-t-full"
                          style={{ height: `${Math.max(clickHeight, 8)}%` }}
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
                  <p className="text-xs text-muted-foreground">{country.count} clicks</p>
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
                  </label>
                  <Input
                    value={formData.code}
                    onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase().replace(/\s+/g, '-') }))}
                    className={cn(
                      'mt-1.5 rounded-xl bg-background/50 font-mono',
                      formErrors.code && 'border-destructive'
                    )}
                    placeholder="e.g. WELCOME-2026"
                  />
                  {formErrors.code && (
                    <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {formErrors.code}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Commission Type
                  </label>
                  <Select
                    value={formData.commission_type}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, commission_type: value as 'percentage' | 'fixed' }))}
                  >
                    <SelectTrigger className="mt-1.5 rounded-xl bg-background/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Commission Value <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="number"
                    value={formData.commission_value}
                    onChange={(e) => setFormData(prev => ({ ...prev, commission_value: e.target.value }))}
                    className="mt-1.5 rounded-xl bg-background/50"
                    placeholder={formData.commission_type === 'percentage' ? '10' : '50.00'}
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
                    Max Uses (optional)
                  </label>
                  <Input
                    type="number"
                    value={formData.max_uses}
                    onChange={(e) => setFormData(prev => ({ ...prev, max_uses: e.target.value }))}
                    className="mt-1.5 rounded-xl bg-background/50"
                    placeholder="Unlimited"
                    min="1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Expiration Date (optional)
                  </label>
                  <Input
                    type="date"
                    value={formData.expires_at}
                    onChange={(e) => setFormData(prev => ({ ...prev, expires_at: e.target.value }))}
                    className="mt-1.5 rounded-xl bg-background/50"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Description (optional)
                  </label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="mt-1.5 rounded-xl bg-background/50 resize-none"
                    placeholder="What is this referral code for?"
                    rows={2}
                  />
                </div>

                <div className="md:col-span-2">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/20 border border-border/40">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Public Code
                    </label>
                    <div
                      className={cn(
                        'relative w-12 h-6 rounded-full cursor-pointer transition-colors',
                        formData.is_public ? 'bg-primary' : 'bg-muted'
                      )}
                      onClick={() => setFormData(prev => ({ ...prev, is_public: !prev.is_public }))}
                    >
                      <div className={cn(
                        'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm',
                        formData.is_public ? 'translate-x-6' : 'translate-x-0.5'
                      )} />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formData.is_public ? 'Visible to everyone' : 'Only accessible via direct link'}
                    </span>
                  </div>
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
                  placeholder="Search codes, users, jobs..."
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
          {filteredCodes.length > 0 ? (
            <>
              <div className={viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
                : 'rounded-3xl bg-card/30 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl overflow-hidden'
              }>
                {viewMode === 'grid' ? (
                  /* Grid View */
                  paginatedCodes.map((code) => (
                    <div
                      key={code.id}
                      className={cn(
                        "group relative rounded-3xl bg-card/30 backdrop-blur-xl border transition-all duration-300 p-5 flex flex-col justify-between shadow-lg hover:shadow-2xl",
                        selectedCodes.includes(code.id)
                          ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                          : "border-white/10 dark:border-white/5 hover:border-primary/40 hover:bg-card/50 hover:shadow-primary/5"
                      )}
                    >
                      {/* Selection Checkbox */}
                      <div className="absolute top-3 left-3 z-10">
                        <input
                          type="checkbox"
                          checked={selectedCodes.includes(code.id)}
                          onChange={() => toggleSelection(code.id)}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary/40"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-base tracking-wide group-hover:text-primary transition-colors">
                                {code.code}
                              </span>
                              <button
                                onClick={() => handleCopy(code.code)}
                                className="text-muted-foreground hover:text-foreground p-1 rounded-md transition-colors"
                                title="Copy Code"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            {code.description && (
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                {code.description}
                              </p>
                            )}
                            {code.job_title && (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {code.job_title}
                              </p>
                            )}
                          </div>
                          {getStatusBadge(code.status)}
                        </div>

                        <div className="p-3 rounded-2xl bg-background/40 border border-white/5 space-y-2 text-xs">
                          <div className="flex items-center justify-between text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <UserCheck className="h-3.5 w-3.5 text-primary" /> Created By
                            </span>
                            <span className="font-medium text-foreground">{code.user_name || 'System'}</span>
                          </div>

                          <div className="flex items-center justify-between text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <DollarSign className="h-3.5 w-3.5 text-amber-500" /> Commission
                            </span>
                            <span className="font-bold text-foreground">
                              {code.commission_type === 'percentage'
                                ? `${code.commission_value}%`
                                : formatCommission(code.commission_value, code.commission_currency)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5 text-blue-500" /> Uses
                            </span>
                            <span className="font-medium text-foreground">
                              {code.current_uses} / {code.max_uses || '∞'}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-emerald-500" /> Created
                            </span>
                            <span>{getTimeAgo(code.created_at)}</span>
                          </div>

                          {code.expires_at && (
                            <div className="flex items-center justify-between text-muted-foreground">
                              <span className="flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5 text-amber-500" /> Expires
                              </span>
                              <span className="text-foreground">{new Date(code.expires_at).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/30">
                        <select
                          value={code.status}
                          onChange={(e) => handleUpdateStatus(code.id, e.target.value)}
                          className="flex-1 bg-background/50 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary backdrop-blur-md cursor-pointer"
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                          <option value="expired">Expired</option>
                          <option value="suspended">Suspended</option>
                        </select>

                        <button
                          onClick={() => {
                            setViewingCode(code);
                            setIsViewModalOpen(true);
                          }}
                          className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(code.id)}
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
                              checked={selectedCodes.length === paginatedCodes.length && paginatedCodes.length > 0}
                              onChange={toggleSelectAll}
                              className="rounded border-border text-primary focus:ring-primary/40"
                            />
                          </th>
                          <th className="px-6 py-4">Code</th>
                          <th className="px-6 py-4">Created By</th>
                          <th className="px-6 py-4">Commission</th>
                          <th className="px-6 py-4">Uses</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Created</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/30">
                        {paginatedCodes.map((code) => (
                          <tr key={code.id} className={cn(
                            "hover:bg-card/40 transition-colors",
                            selectedCodes.includes(code.id) && "bg-primary/5"
                          )}>
                            <td className="px-6 py-4">
                              <input
                                type="checkbox"
                                checked={selectedCodes.includes(code.id)}
                                onChange={() => toggleSelection(code.id)}
                                className="rounded border-border text-primary focus:ring-primary/40"
                              />
                            </td>
                            <td className="px-6 py-4 font-mono font-medium">
                              <div className="flex items-center gap-2">
                                {code.code}
                                <button
                                  onClick={() => handleCopy(code.code)}
                                  className="text-muted-foreground hover:text-foreground"
                                >
                                  <Copy className="h-3 w-3" />
                                </button>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-muted-foreground">
                              {code.user_name || 'System'}
                            </td>
                            <td className="px-6 py-4 font-semibold">
                              {code.commission_type === 'percentage'
                                ? `${code.commission_value}%`
                                : formatCommission(code.commission_value, code.commission_currency)}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground">
                              {code.current_uses} / {code.max_uses || '∞'}
                            </td>
                            <td className="px-6 py-4">
                              {getStatusBadge(code.status)}
                            </td>
                            <td className="px-6 py-4 text-muted-foreground text-xs">
                              {getTimeAgo(code.created_at)}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => {
                                    setViewingCode(code);
                                    setIsViewModalOpen(true);
                                  }}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <select
                                  value={code.status}
                                  onChange={(e) => handleUpdateStatus(code.id, e.target.value)}
                                  className="bg-background/50 border border-white/10 rounded-lg px-2 py-1 text-xs focus:outline-none"
                                >
                                  <option value="active">Active</option>
                                  <option value="inactive">Inactive</option>
                                  <option value="expired">Expired</option>
                                  <option value="suspended">Suspended</option>
                                </select>
                                <button
                                  onClick={() => handleDelete(code.id)}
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
              {filteredCodes.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredCodes.length)} of {filteredCodes.length} codes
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
                      disabled={currentPage * ITEMS_PER_PAGE >= filteredCodes.length}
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
              <h3 className="text-lg font-bold">No Referral Codes Found</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                {searchQuery ? 'No codes matched your search term or current filter setting.' : 'Get started by creating your first referral code.'}
              </p>
              {!searchQuery && (
                <Button onClick={() => setIsCreating(true)} className="gap-2 rounded-xl">
                  <Plus className="h-4 w-4" />
                  Create Referral Code
                </Button>
              )}
            </div>
          )}

          {/* Recent Clicks Section */}
          {referralClicks.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Recent Referral Clicks
                <Badge variant="outline" className="text-[10px]">
                  {referralClicks.length} clicks
                </Badge>
              </h3>
              <div className="rounded-xl bg-card/30 backdrop-blur-xl border border-white/10 overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-background/40 border-b border-border/40 text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Referral Code</th>
                      <th className="px-4 py-3">Referrer</th>
                      <th className="px-4 py-3">Job</th>
                      <th className="px-4 py-3">Country</th>
                      <th className="px-4 py-3">Clicked At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {referralClicks.map((click) => (
                      <tr key={click.id} className="hover:bg-card/40 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs">{click.referral_code || 'N/A'}</td>
                        <td className="px-4 py-3 text-muted-foreground">{click.referrer_name || 'Anonymous'}</td>
                        <td className="px-4 py-3 text-muted-foreground">{click.job_title || 'N/A'}</td>
                        <td className="px-4 py-3 text-muted-foreground">{click.country || 'N/A'}</td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">{getTimeAgo(click.clicked_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* View Code Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {viewingCode && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary">
                    <LinkIcon className="h-5 w-5" />
                  </div>
                  <div>
                    {viewingCode.code}
                    <DialogDescription className="text-sm">
                      {getStatusBadge(viewingCode.status)}
                    </DialogDescription>
                  </div>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Created By</p>
                    <p className="font-medium">{viewingCode.user_name || 'System'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Description</p>
                    <p>{viewingCode.description || 'No description'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Commission</p>
                    <p className="font-medium text-amber-500">
                      {viewingCode.commission_type === 'percentage'
                        ? `${viewingCode.commission_value}%`
                        : formatCommission(viewingCode.commission_value, viewingCode.commission_currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Uses</p>
                    <p>{viewingCode.current_uses} / {viewingCode.max_uses || 'Unlimited'}</p>
                  </div>
                  {viewingCode.job_title && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground text-xs">Job</p>
                      <p>{viewingCode.job_title}</p>
                    </div>
                  )}
                  {viewingCode.company_name && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground text-xs">Company</p>
                      <p>{viewingCode.company_name}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground text-xs">Created At</p>
                    <p>{new Date(viewingCode.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Updated At</p>
                    <p>{new Date(viewingCode.updated_at).toLocaleString()}</p>
                  </div>
                  {viewingCode.expires_at && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground text-xs">Expires At</p>
                      <p>{new Date(viewingCode.expires_at).toLocaleString()}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground text-xs">Public</p>
                    <p>{viewingCode.is_public ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <div className="flex gap-2">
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