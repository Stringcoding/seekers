'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  DollarSign,
  CreditCard,
  Users,
  BookOpen,
  Search,
  Filter,
  X,
  RefreshCw,
  Loader2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  FileText,
  Receipt,
  Trash2,
  Mail,
  Send,
  Ban,
  Undo,
  Shield,
  Lock,
  Plus,
  Minus,
  LayoutGrid,
  List,
  Settings,
  Tag,
  Info,
  Sparkles,
  Wand2,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Target as TargetIcon,
  Users as UsersIcon,
  Award as AwardIcon,
  GraduationCap,
  Brain,
  BarChart,
  PieChart,
  LineChart,
  AreaChart,
  Activity as ActivityIcon,
  TrendingUp,
  TrendingDown,
  Clock as ClockIcon,
  Calendar as CalendarIcon,
  Award,
  Medal,
  Gem,
  Diamond,
  ArrowUpRight as ArrowUpRightIcon,
  ArrowDownRight as ArrowDownRightIcon,
  Timer,
  MessageCircle,
  Heart,
  LayoutGrid as LayoutGridIcon,
  List as ListIcon,
  FileText as FileTextIcon,
  FileSpreadsheet,
  Printer,
  Download,
  Archive,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  GripVertical,
  GripHorizontal,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Quote,
  Code,
  Link as LinkIcon,
  Image,
  Video,
  Music,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck,
  FileX,
  FileSearch,
  FileText as FileTextIcon2,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Undo2 as UndoIcon,
  Redo2 as RedoIcon,
  GripVertical as GripVerticalIcon,
  GripHorizontal as GripHorizontalIcon,
  HelpCircle,
  FilterX,
  Sparkles as SparklesIcon,
  Wand2 as Wand2Icon,
  Shield as ShieldIcon,
  Zap as ZapIcon,
  Flame as FlameIcon,
  Rocket as RocketIcon,
  AlertTriangle as AlertTriangleIcon,
  CheckCircle2 as CheckCircle2Icon,
  XCircle as XCircleIcon,
  Clock as ClockIcon2,
  AlertCircle as AlertCircleIcon,
  ArrowUpRight as ArrowUpRightIcon2,
  ArrowDownRight as ArrowDownRightIcon2,
  Calendar as CalendarIcon2,
  FileText as FileTextIcon3,
  Receipt as ReceiptIcon,
  Trash2 as Trash2Icon,
  Mail as MailIcon,
  Send as SendIcon,
  Ban as BanIcon,
  Undo as UndoIcon2,
  Shield as ShieldIcon2,
  Lock as LockIcon,
  Plus as PlusIcon,
  Minus as MinusIcon,
  LayoutGrid as LayoutGridIcon2,
  List as ListIcon2,
  Settings as SettingsIcon,
  Tag as TagIcon,
  Info as InfoIcon,
  Sparkles as SparklesIcon2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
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
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

interface Refund {
  id: string;
  purchase_id: string;
  user_id: string;
  amount: number;
  currency: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'processed' | 'failed';
  requested_at: string;
  processed_at: string | null;
  notes: string | null;
  // Joined data
  user: {
    id: string;
    full_name: string;
    email: string;
  };
  purchase: {
    id: string;
    product_id: string;
    transaction_reference: string;
    product_name: string;
    resource_type: string;
  };
}

interface RefundStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  processed: number;
  failed: number;
  total_amount: number;
  pending_amount: number;
  processed_amount: number;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  approved: {
    label: 'Approved',
    icon: CheckCircle2,
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  rejected: {
    label: 'Rejected',
    icon: XCircle,
    color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },
  processed: {
    label: 'Processed',
    icon: CheckCircle2,
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  failed: {
    label: 'Failed',
    icon: AlertCircle,
    color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'amount_high', label: 'Highest Amount' },
  { value: 'amount_low', label: 'Lowest Amount' },
];

const REFUND_REASONS = [
  'Duplicate payment',
  'Accidental purchase',
  'Not satisfied with course',
  'Course not as described',
  'Technical issues',
  'Billing error',
  'Subscription cancellation',
  'Other',
];

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatFullDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminRefundsContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const supabase = createClient();

  // State
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [stats, setStats] = useState<RefundStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedRefund, setSelectedRefund] = useState<Refund | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showProcessDialog, setShowProcessDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processNotes, setProcessNotes] = useState('');
  const [refundSuccess, setRefundSuccess] = useState(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchRefunds = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoading(true);

    try {
      // 1. Fetch refund requests with user and purchase data
      const { data: refundsData, error: refundsError } = await supabase
        .from('academy_refund_requests')
        .select(`
          *,
          profiles!user_id (
            id,
            full_name,
            email
          ),
          academy_purchases!purchase_id (
            id,
            product_id,
            transaction_reference,
            metadata
          ),
          academy_products!product_id (
            name,
            resource_type
          )
        `)
        .order('requested_at', { ascending: false });

      if (refundsError) throw refundsError;

      // Transform data
      const transformedRefunds = refundsData?.map((r: any) => ({
        ...r,
        user: r.profiles || { id: r.user_id, full_name: 'Unknown', email: 'unknown@email.com' },
        purchase: {
          ...r.academy_purchases,
          product_name: r.academy_products?.name || 'Unknown Product',
          resource_type: r.academy_products?.resource_type || 'unknown',
        },
      })) || [];

      setRefunds(transformedRefunds);

      // 2. Calculate stats
      const total = transformedRefunds.length;
      const pending = transformedRefunds.filter(r => r.status === 'pending').length;
      const approved = transformedRefunds.filter(r => r.status === 'approved').length;
      const rejected = transformedRefunds.filter(r => r.status === 'rejected').length;
      const processed = transformedRefunds.filter(r => r.status === 'processed').length;
      const failed = transformedRefunds.filter(r => r.status === 'failed').length;
      
      const totalAmount = transformedRefunds.reduce((sum, r) => sum + (r.amount || 0), 0);
      const pendingAmount = transformedRefunds
        .filter(r => r.status === 'pending')
        .reduce((sum, r) => sum + (r.amount || 0), 0);
      const processedAmount = transformedRefunds
        .filter(r => r.status === 'processed' || r.status === 'approved')
        .reduce((sum, r) => sum + (r.amount || 0), 0);

      setStats({
        total,
        pending,
        approved,
        rejected,
        processed,
        failed,
        total_amount: totalAmount,
        pending_amount: pendingAmount,
        processed_amount: processedAmount,
      });

    } catch (error: any) {
      console.error('Error fetching refunds:', error);
      addError('Failed to load refund data');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, supabase, addError]);

  useEffect(() => {
    if (isAdmin) {
      fetchRefunds();
    }
  }, [isAdmin, fetchRefunds]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleApproveRefund = async () => {
    if (!selectedRefund) return;
    setIsProcessing(true);

    try {
      // 1. Update refund status
      const { error: updateError } = await supabase
        .from('academy_refund_requests')
        .update({
          status: 'approved',
          processed_at: new Date().toISOString(),
          notes: processNotes || null,
        })
        .eq('id', selectedRefund.id);

      if (updateError) throw updateError;

      // 2. Process refund in payment provider (Lemon Squeezy)
      // This would call the Lemon Squeezy API to process the refund
      const refundResult = await processRefundWithProvider(selectedRefund);

      if (refundResult.success) {
        // 3. Update purchase status
        await supabase
          .from('academy_purchases')
          .update({ status: 'refunded' })
          .eq('id', selectedRefund.purchase_id);

        // 4. Revoke access (deactivate entitlement)
        await supabase
          .from('academy_entitlements')
          .update({ is_active: false })
          .eq('user_id', selectedRefund.user_id)
          .eq('resource_id', selectedRefund.purchase.product_id);

        // 5. Update refund status to processed
        await supabase
          .from('academy_refund_requests')
          .update({
            status: 'processed',
            processed_at: new Date().toISOString(),
          })
          .eq('id', selectedRefund.id);

        // 6. Send notification email
        await sendRefundNotification(selectedRefund, 'approved');

        setRefundSuccess(true);
        addSuccess('Refund processed successfully');
        setTimeout(() => {
          setShowProcessDialog(false);
          setRefundSuccess(false);
          fetchRefunds();
        }, 2000);
      } else {
        // If refund fails, update status to failed
        await supabase
          .from('academy_refund_requests')
          .update({
            status: 'failed',
            notes: `Failed to process: ${refundResult.error || 'Unknown error'}`,
          })
          .eq('id', selectedRefund.id);

        addError(`Refund failed: ${refundResult.error || 'Unknown error'}`);
      }

    } catch (error: any) {
      console.error('Error processing refund:', error);
      addError(error.message || 'Failed to process refund');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectRefund = async () => {
    if (!selectedRefund) return;
    setIsProcessing(true);

    try {
      const { error } = await supabase
        .from('academy_refund_requests')
        .update({
          status: 'rejected',
          notes: rejectionReason || null,
          processed_at: new Date().toISOString(),
        })
        .eq('id', selectedRefund.id);

      if (error) throw error;

      // Send rejection notification
      await sendRefundNotification(selectedRefund, 'rejected');

      addSuccess('Refund rejected successfully');
      setShowRejectDialog(false);
      setRejectionReason('');
      fetchRefunds();

    } catch (error: any) {
      console.error('Error rejecting refund:', error);
      addError(error.message || 'Failed to reject refund');
    } finally {
      setIsProcessing(false);
    }
  };

  const processRefundWithProvider = async (refund: Refund) => {
    try {
      // Call Lemon Squeezy API to process refund
      const response = await fetch('/api/academy/refunds/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purchaseId: refund.purchase_id,
          transactionReference: refund.purchase.transaction_reference,
          amount: refund.amount,
          reason: refund.reason,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process refund');
      }

      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const sendRefundNotification = async (refund: Refund, action: 'approved' | 'rejected') => {
    try {
      const response = await fetch('/api/academy/refunds/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          refundId: refund.id,
          action,
          email: refund.user.email,
          name: refund.user.full_name,
          amount: refund.amount,
          currency: refund.currency,
          reason: refund.reason,
          notes: action === 'approved' ? processNotes : rejectionReason,
        }),
      });

      if (!response.ok) {
        console.error('Failed to send refund notification');
      }
    } catch (error) {
      console.error('Error sending refund notification:', error);
    }
  };

  // ============================================
  // FILTER & SORT
  // ============================================

  const filteredRefunds = useMemo(() => {
    let filtered = [...refunds];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r =>
        r.user.full_name?.toLowerCase().includes(query) ||
        r.user.email?.toLowerCase().includes(query) ||
        r.purchase.transaction_reference?.toLowerCase().includes(query) ||
        r.purchase.product_name?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.status === statusFilter);
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.requested_at).getTime() - new Date(b.requested_at).getTime());
        break;
      case 'amount_high':
        filtered.sort((a, b) => (b.amount || 0) - (a.amount || 0));
        break;
      case 'amount_low':
        filtered.sort((a, b) => (a.amount || 0) - (b.amount || 0));
        break;
      default:
        break;
    }

    return filtered;
  }, [refunds, searchQuery, statusFilter, sortBy]);

  // ============================================
  // CHECK ADMIN ACCESS
  // ============================================

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to manage refunds.</p>
          <Button onClick={() => router.push('/admin/academy')} className="rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AdminRefundsSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Refund Management</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Process refund requests and manage refunds
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchRefunds}
                className="gap-2 rounded-xl"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <StatCard
              label="Total"
              value={stats.total}
              icon={Receipt}
              color="primary"
            />
            <StatCard
              label="Pending"
              value={stats.pending}
              icon={Clock}
              color="amber"
              subtext={formatCurrency(stats.pending_amount)}
            />
            <StatCard
              label="Approved"
              value={stats.approved}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Processed"
              value={stats.processed}
              icon={CheckCircle2}
              color="blue"
              subtext={formatCurrency(stats.processed_amount)}
            />
            <StatCard
              label="Rejected"
              value={stats.rejected}
              icon={XCircle}
              color="rose"
            />
            <StatCard
              label="Failed"
              value={stats.failed}
              icon={AlertCircle}
              color="rose"
            />
            <StatCard
              label="Total Amount"
              value={formatCurrency(stats.total_amount)}
              icon={DollarSign}
              color="amber"
            />
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by user, transaction ID, or product..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2 flex-wrap">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="processed">Processed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{filteredRefunds.length}</span> of{' '}
            <span className="font-medium">{refunds.length}</span> refunds
          </p>
          {filteredRefunds.length !== refunds.length && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setSortBy('newest');
              }}
              className="text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Refunds List */}
        {filteredRefunds.length > 0 ? (
          <div className="space-y-4">
            {filteredRefunds.map((refund) => (
              <RefundCard
                key={refund.id}
                refund={refund}
                onView={() => {
                  setSelectedRefund(refund);
                  setShowDetailsDialog(true);
                }}
                onProcess={() => {
                  setSelectedRefund(refund);
                  setProcessNotes('');
                  setShowProcessDialog(true);
                }}
                onReject={() => {
                  setSelectedRefund(refund);
                  setRejectionReason('');
                  setShowRejectDialog(true);
                }}
                getStatusConfig={(status) => STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending}
                formatCurrency={formatCurrency}
                formatDate={formatDate}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setSortBy('newest');
            }}
          />
        )}
      </div>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Receipt className="h-5 w-5 text-primary" />
              Refund Details
            </DialogTitle>
            <DialogDescription>
              Detailed view of the refund request
            </DialogDescription>
          </DialogHeader>

          {selectedRefund && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <Badge className={STATUS_CONFIG[selectedRefund.status as keyof typeof STATUS_CONFIG]?.color}>
                    {STATUS_CONFIG[selectedRefund.status as keyof typeof STATUS_CONFIG]?.icon && 
                      React.createElement(STATUS_CONFIG[selectedRefund.status as keyof typeof STATUS_CONFIG]!.icon, { className: "h-3 w-3 mr-1" })}
                    {STATUS_CONFIG[selectedRefund.status as keyof typeof STATUS_CONFIG]?.label || selectedRefund.status}
                  </Badge>
                </div>
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Amount</p>
                  <p className="text-lg font-bold text-amber-500">
                    {formatCurrency(selectedRefund.amount, selectedRefund.currency)}
                  </p>
                </div>
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Requested</p>
                  <p className="font-medium">{formatFullDate(selectedRefund.requested_at)}</p>
                </div>
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">User</p>
                  <p className="font-medium">{selectedRefund.user.full_name}</p>
                  <p className="text-xs text-muted-foreground">{selectedRefund.user.email}</p>
                </div>
              </div>

              <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                <p className="text-xs text-muted-foreground">Product</p>
                <p className="font-medium">{selectedRefund.purchase.product_name}</p>
                <p className="text-xs text-muted-foreground">Type: {selectedRefund.purchase.resource_type}</p>
                <p className="text-xs text-muted-foreground font-mono">
                  Transaction: {selectedRefund.purchase.transaction_reference}
                </p>
              </div>

              <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                <p className="text-xs text-muted-foreground">Reason</p>
                <p className="text-sm">{selectedRefund.reason}</p>
              </div>

              {selectedRefund.notes && (
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Admin Notes</p>
                  <p className="text-sm">{selectedRefund.notes}</p>
                </div>
              )}

              {selectedRefund.processed_at && (
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Processed</p>
                  <p className="text-sm">{formatFullDate(selectedRefund.processed_at)}</p>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                {selectedRefund.status === 'pending' && (
                  <>
                    <Button
                      className="flex-1 gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600"
                      onClick={() => {
                        setShowDetailsDialog(false);
                        setShowProcessDialog(true);
                      }}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve & Process
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1 gap-2 rounded-xl"
                      onClick={() => {
                        setShowDetailsDialog(false);
                        setShowRejectDialog(true);
                      }}
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                  </>
                )}
                <Button variant="outline" onClick={() => setShowDetailsDialog(false)} className="rounded-xl">
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Process Refund Dialog */}
      <Dialog open={showProcessDialog} onOpenChange={setShowProcessDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              Process Refund
            </DialogTitle>
            <DialogDescription>
              Approve and process this refund request
            </DialogDescription>
          </DialogHeader>

          {selectedRefund && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-bold text-amber-500">
                    {formatCurrency(selectedRefund.amount, selectedRefund.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-muted-foreground">User</span>
                  <span className="font-medium">{selectedRefund.user.full_name}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-muted-foreground">Product</span>
                  <span className="font-medium truncate max-w-[150px]">
                    {selectedRefund.purchase.product_name}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="process_notes" className="text-sm font-medium">
                  Notes (Optional)
                </Label>
                <Textarea
                  id="process_notes"
                  placeholder="Add any notes about this refund..."
                  value={processNotes}
                  onChange={(e) => setProcessNotes(e.target.value)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-[80px]"
                />
              </div>

              {refundSuccess ? (
                <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20 flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  <p className="text-sm text-emerald-500">Refund processed successfully!</p>
                </div>
              ) : (
                <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-muted-foreground">
                    <p className="font-medium text-amber-500">⚠️ This action cannot be undone</p>
                    <p className="leading-relaxed mt-0.5">
                      Processing this refund will revoke the user's access to the product.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowProcessDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={handleApproveRefund}
              disabled={isProcessing || refundSuccess}
              className="rounded-xl gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/30"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : refundSuccess ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Done
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Approve & Refund
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Refund Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <XCircle className="h-5 w-5 text-rose-500" />
              </div>
              Reject Refund
            </DialogTitle>
            <DialogDescription>
              Reject this refund request
            </DialogDescription>
          </DialogHeader>

          {selectedRefund && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-bold text-amber-500">
                    {formatCurrency(selectedRefund.amount, selectedRefund.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-muted-foreground">User</span>
                  <span className="font-medium">{selectedRefund.user.full_name}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rejection_reason" className="text-sm font-medium">
                  Rejection Reason <span className="text-rose-500">*</span>
                </Label>
                <Textarea
                  id="rejection_reason"
                  placeholder="Explain why this refund is being rejected..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-[100px]"
                />
                <p className="text-xs text-muted-foreground">
                  This reason will be sent to the user via email.
                </p>
              </div>

              <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-muted-foreground">
                  <p className="font-medium text-amber-500">⚠️ This action cannot be undone</p>
                  <p className="leading-relaxed mt-0.5">
                    The user will be notified that their refund request was rejected.
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowRejectDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRejectRefund}
              disabled={isProcessing || !rejectionReason.trim()}
              className="rounded-xl gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" />
                  Reject Refund
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

function StatCard({ label, value, icon: Icon, color = 'primary', subtext }: any) {
  const colorClasses = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
    rose: 'bg-rose-500/5 text-rose-500 border-rose-500/20',
  };

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClasses[color])}>
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
          {subtext && (
            <p className="text-xs text-muted-foreground">{subtext}</p>
          )}
        </div>
      </div>
    </Card>
  );
}

function RefundCard({ refund, onView, onProcess, onReject, getStatusConfig, formatCurrency, formatDate }: any) {
  const statusConfig = getStatusConfig(refund.status);

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={statusConfig.color}>
              <statusConfig.icon className="h-3 w-3 mr-1" />
              {statusConfig.label}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {formatCurrency(refund.amount, refund.currency)}
            </Badge>
          </div>
          <div className="mt-1">
            <p className="font-medium">{refund.user.full_name}</p>
            <p className="text-sm text-muted-foreground">{refund.user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span>{refund.purchase.product_name}</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span>{formatDate(refund.requested_at)}</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="font-mono truncate max-w-[100px]">
              {refund.purchase.transaction_reference}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button variant="outline" size="sm" onClick={onView} className="gap-1 rounded-xl">
            <Eye className="h-3.5 w-3.5" />
            View
          </Button>
          {refund.status === 'pending' && (
            <>
              <Button
                size="sm"
                onClick={onProcess}
                className="gap-1 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={onReject}
                className="gap-1 rounded-xl"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

function EmptyState({ searchQuery, statusFilter, onClearFilters }: any) {
  const hasFilters = searchQuery || statusFilter !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <Receipt className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching refunds' : 'No refund requests'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Refund requests will appear here when users request refunds'}
          </p>
        </div>
        {hasFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="rounded-xl mt-2"
          >
            Clear filters
          </Button>
        )}
      </div>
    </Card>
  );
}

function AdminRefundsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-24 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mt-6">
          {[...Array(7)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
          <div className="space-y-4 mt-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminRefundsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin refunds page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminRefundsContent />
    </ErrorBoundary>
  );
}