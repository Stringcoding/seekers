// app/(admin)/admin/academy/enrollments/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  Mail,
  DollarSign,
  Filter,
  ArrowLeft,
  Eye,
  Download,
  Filter as FilterIcon,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Award,
  BookOpen,
  GraduationCap,
  ExternalLink,
  Copy,
  Check,
  AlertTriangle,
  Shield,
  Zap,
  Layers,
  Info,
  HelpCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatDistanceToNow, format, formatCurrency } from '@/lib/utils';

// =============================================
// TYPES - Full Supabase Schema Alignment
// =============================================

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  enrolled_at: string;
  expires_at: string;
  completed_at: string | null;
  payment_id: string | null;
  amount_paid: number | null;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  user_name?: string;
  user_email?: string;
  course_title?: string;
  course_slug?: string;
  course_price?: number;
}

interface EnrollmentStats {
  total: number;
  active: number;
  completed: number;
  expired: number;
  dropped: number;
  paid: number;
  pending: number;
  failed: number;
  refunded: number;
  totalRevenue: number;
  avgProgress: number;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status', icon: Layers },
  { value: 'active', label: 'Active', icon: CheckCircle2 },
  { value: 'completed', label: 'Completed', icon: Award },
  { value: 'expired', label: 'Expired', icon: Clock },
  { value: 'dropped', label: 'Dropped', icon: X },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'all', label: 'All Payments', icon: DollarSign },
  { value: 'paid', label: 'Paid', icon: CheckCircle2 },
  { value: 'pending', label: 'Pending', icon: Clock },
  { value: 'failed', label: 'Failed', icon: AlertCircle },
  { value: 'refunded', label: 'Refunded', icon: ArrowLeft },
];

const ITEMS_PER_PAGE = 10;

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
  trend?: number;
}

function StatsCard({ label, value, icon, color, subValue, trend }: StatsCardProps) {
  return (
    <Card className={cn(
      "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
      "hover:border-primary/20 hover:shadow-lg"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{value.toLocaleString()}</p>
          {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-0.5 text-xs mt-1",
              trend > 0 ? "text-emerald-500" : "text-rose-500"
            )}>
              {trend > 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
          color
        )}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// ✅ HELPER FUNCTIONS - Moved outside EnrollmentRow
// =============================================

const getStatusBadge = (status: string) => {
  const variants: Record<string, { className: string; label: string; icon: React.ReactNode }> = {
    active: {
      className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      label: 'Active',
      icon: <CheckCircle2 className="h-3 w-3 mr-1" />
    },
    completed: {
      className: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      label: 'Completed',
      icon: <Award className="h-3 w-3 mr-1" />
    },
    expired: {
      className: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
      label: 'Expired',
      icon: <Clock className="h-3 w-3 mr-1" />
    },
    dropped: {
      className: 'bg-muted/10 text-muted-foreground border-border/20',
      label: 'Dropped',
      icon: <X className="h-3 w-3 mr-1" />
    },
  };
  const variant = variants[status] || variants.dropped;
  return (
    <Badge className={cn("flex items-center", variant.className)}>
      {variant.icon}
      {variant.label}
    </Badge>
  );
};

const getPaymentBadge = (status: string) => {
  const variants: Record<string, { className: string; label: string; icon: React.ReactNode }> = {
    paid: {
      className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      label: 'Paid',
      icon: <CheckCircle2 className="h-3 w-3 mr-1" />
    },
    pending: {
      className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      label: 'Pending',
      icon: <Clock className="h-3 w-3 mr-1" />
    },
    failed: {
      className: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
      label: 'Failed',
      icon: <AlertCircle className="h-3 w-3 mr-1" />
    },
    refunded: {
      className: 'bg-muted/10 text-muted-foreground border-border/20',
      label: 'Refunded',
      icon: <ArrowLeft className="h-3 w-3 mr-1" />
    },
  };
  const variant = variants[status] || variants.pending;
  return (
    <Badge className={cn("flex items-center", variant.className)}>
      {variant.icon}
      {variant.label}
    </Badge>
  );
};

const getDaysRemaining = (expiresAt: string) => {
  const expiry = new Date(expiresAt);
  const now = new Date();
  const diff = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
};

const getTimeAgo = (dateString: string) => {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  } catch {
    return 'Unknown';
  }
};

// =============================================
// EnrollmentRow Component
// =============================================

interface EnrollmentRowProps {
  enrollment: Enrollment;
  onEdit: (id: string) => void;
  onDelete: (enrollment: Enrollment) => void;
  onView: (enrollment: Enrollment) => void;
}

function EnrollmentRow({ enrollment, onEdit, onDelete, onView }: EnrollmentRowProps) {
  const daysRemaining = getDaysRemaining(enrollment.expires_at);
  const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 7;
  const isExpired = daysRemaining <= 0;

  return (
    <tr className="border-b border-border/30 hover:bg-muted/20 transition-colors group">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div>
            <div className="font-medium text-sm">{enrollment.user_name || 'Unknown User'}</div>
            <div className="text-xs text-muted-foreground">{enrollment.user_email || 'No email'}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <div>
          <Link
            href={`/academy/${enrollment.course_slug}`}
            className="text-sm hover:text-primary transition-colors flex items-center gap-1"
            target="_blank"
          >
            {enrollment.course_title || 'Unknown Course'}
            <ExternalLink className="h-3 w-3 text-muted-foreground" />
          </Link>
          {enrollment.course_price && (
            <div className="text-xs text-muted-foreground mt-0.5">
              {formatCurrency(enrollment.course_price, 'USD')}
            </div>
          )}
        </div>
      </td>
      <td className="px-4 py-3">
        {getStatusBadge(enrollment.status)}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                enrollment.progress >= 70 ? 'bg-emerald-500' :
                  enrollment.progress >= 40 ? 'bg-amber-500' :
                    'bg-rose-500'
              )}
              style={{ width: `${enrollment.progress}%` }}
            />
          </div>
          <span className="text-xs font-medium w-8">{enrollment.progress}%</span>
        </div>
      </td>
      <td className="px-4 py-3">
        {getPaymentBadge(enrollment.payment_status)}
        {enrollment.amount_paid && enrollment.amount_paid > 0 && (
          <div className="text-xs text-muted-foreground mt-0.5">
            {formatCurrency(enrollment.amount_paid, 'USD')}
          </div>
        )}
      </td>
      <td className="px-4 py-3">
        <div>
          <div className="text-xs">
            {new Date(enrollment.expires_at).toLocaleDateString()}
          </div>
          {enrollment.status === 'active' && (
            <div className="mt-0.5">
              {isExpired ? (
                <Badge variant="destructive" className="text-[9px] py-0 px-1.5">
                  Expired
                </Badge>
              ) : isExpiringSoon ? (
                <Badge variant="destructive" className="text-[9px] py-0 px-1.5">
                  {daysRemaining} days left
                </Badge>
              ) : (
                <Badge variant="outline" className="text-[9px] py-0 px-1.5">
                  {daysRemaining} days left
                </Badge>
              )}
            </div>
          )}
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="text-xs text-muted-foreground">
          {getTimeAgo(enrollment.enrolled_at)}
        </div>
        {enrollment.completed_at && (
          <div className="text-[10px] text-muted-foreground/60 mt-0.5">
            Completed {getTimeAgo(enrollment.completed_at)}
          </div>
        )}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-0.5">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                  onClick={() => onView(enrollment)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>View details</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/admin/academy/enrollments/${enrollment.id}/edit`}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>Edit enrollment</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => onDelete(enrollment)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete enrollment</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </td>
    </tr>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function AdminAcademyEnrollments() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [stats, setStats] = useState<EnrollmentStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [dateRange, setDateRange] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [enrollmentToDelete, setEnrollmentToDelete] = useState<Enrollment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'progress' | 'expiring'>('newest');

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH ENROLLMENTS
  // ============================================

  const fetchEnrollments = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('academy_enrollments')
        .select(`
          *,
          profiles:user_id (full_name, email),
          courses:course_id (title, slug, price_amount)
        `, { count: 'exact' });

      // Search
      if (searchQuery) {
        query = query.or(
          `profiles.full_name.ilike.%${searchQuery}%,` +
          `profiles.email.ilike.%${searchQuery}%,` +
          `courses.title.ilike.%${searchQuery}%`
        );
      }

      // Status filter
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      // Payment filter
      if (paymentFilter !== 'all') {
        query = query.eq('payment_status', paymentFilter);
      }

      // Date range filter
      if (dateRange === 'today') {
        const today = new Date().toISOString().split('T')[0];
        query = query.gte('enrolled_at', today);
      } else if (dateRange === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        query = query.gte('enrolled_at', weekAgo.toISOString());
      } else if (dateRange === 'month') {
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        query = query.gte('enrolled_at', monthAgo.toISOString());
      }

      // Sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('enrolled_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('enrolled_at', { ascending: true });
          break;
        case 'progress':
          query = query.order('progress', { ascending: false });
          break;
        case 'expiring':
          query = query.order('expires_at', { ascending: true });
          break;
        default:
          query = query.order('enrolled_at', { ascending: false });
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      // Transform data
      const transformedEnrollments: Enrollment[] = (data || []).map((item: any) => ({
        ...item,
        user_name: item.profiles?.full_name || 'Unknown User',
        user_email: item.profiles?.email || '',
        course_title: item.courses?.title || 'Unknown Course',
        course_slug: item.courses?.slug || '',
        course_price: item.courses?.price_amount || 0,
      }));

      setEnrollments(transformedEnrollments);
      setTotalCount(count || 0);

      // Calculate stats
      const allData = data || [];
      const statsData: EnrollmentStats = {
        total: allData.length,
        active: allData.filter((e: any) => e.status === 'active').length,
        completed: allData.filter((e: any) => e.status === 'completed').length,
        expired: allData.filter((e: any) => e.status === 'expired').length,
        dropped: allData.filter((e: any) => e.status === 'dropped').length,
        paid: allData.filter((e: any) => e.payment_status === 'paid').length,
        pending: allData.filter((e: any) => e.payment_status === 'pending').length,
        failed: allData.filter((e: any) => e.payment_status === 'failed').length,
        refunded: allData.filter((e: any) => e.payment_status === 'refunded').length,
        totalRevenue: allData
          .filter((e: any) => e.payment_status === 'paid')
          .reduce((sum: number, e: any) => sum + (e.amount_paid || 0), 0),
        avgProgress: allData.length > 0
          ? Math.round(allData.reduce((sum: number, e: any) => sum + (e.progress || 0), 0) / allData.length)
          : 0,
      };

      setStats(statsData);

    } catch (error: any) {
      console.error('Error fetching enrollments:', error);
      addError('Failed to load enrollments');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, searchQuery, statusFilter, paymentFilter, dateRange, sortBy, currentPage]);

  useEffect(() => {
    if (isAdmin) {
      fetchEnrollments();
    }
  }, [isAdmin, fetchEnrollments]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, paymentFilter, dateRange, sortBy]);

  // ============================================
  // DELETE ENROLLMENT
  // ============================================

  const handleDeleteEnrollment = async () => {
    if (!enrollmentToDelete) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_enrollments')
        .delete()
        .eq('id', enrollmentToDelete.id);

      if (error) throw error;

      addSuccess('Enrollment deleted successfully');
      setDeleteDialogOpen(false);
      setEnrollmentToDelete(null);
      fetchEnrollments();

    } catch (error: any) {
      console.error('Error deleting enrollment:', error);
      addError('Failed to delete enrollment');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // VIEW ENROLLMENT DETAILS
  // ============================================

  const viewEnrollment = (enrollment: Enrollment) => {
    setSelectedEnrollment(enrollment);
    setViewDialogOpen(true);
  };

  // ============================================
  // EXPORT DATA
  // ============================================

  const exportData = () => {
    const headers = ['User', 'Email', 'Course', 'Status', 'Progress', 'Payment', 'Amount', 'Enrolled', 'Expires'];
    const rows = enrollments.map(e => [
      e.user_name || 'Unknown',
      e.user_email || '',
      e.course_title || 'Unknown',
      e.status,
      `${e.progress}%`,
      e.payment_status,
      e.amount_paid ? `$${e.amount_paid.toFixed(2)}` : '$0.00',
      new Date(e.enrolled_at).toLocaleDateString(),
      new Date(e.expires_at).toLocaleDateString(),
    ]);

    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enrollments-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addSuccess('Enrollments exported successfully');
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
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
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/academy"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Academy
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Enrollments
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage all course enrollments • {totalCount} total enrollments
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchEnrollments();
                addSuccess('Enrollments refreshed');
              }}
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
            <Button
              variant="outline"
              size="sm"
              onClick={exportData}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Link href="/admin/academy/enrollments/new">
              <Button className="gap-2 shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" />
                New Enrollment
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <StatsCard
            label="Total Enrollments"
            value={stats.total}
            icon={<Users className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
          />
          <StatsCard
            label="Active"
            value={stats.active}
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
            trend={stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}
          />
          <StatsCard
            label="Completed"
            value={stats.completed}
            icon={<Award className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
          />
          <StatsCard
            label="Revenue"
            value={stats.totalRevenue}
            icon={<DollarSign className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
            subValue={`${stats.paid} paid enrollments`}
          />
          <StatsCard
            label="Avg Progress"
            value={stats.avgProgress}
            icon={<TrendingUp className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
            subValue={`${stats.active} active learners`}
          />
          <StatsCard
            label="Expired"
            value={stats.expired}
            icon={<Clock className="h-5 w-5 text-rose-500" />}
            color="bg-rose-500/10"
          />
        </div>
      )}

      {/* Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user, email, or course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl focus:ring-2 focus:ring-primary/20"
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
                  {STATUS_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5" />
                          {option.label}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>

              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Payment" />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_STATUS_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5" />
                          {option.label}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>

              <Select value={dateRange} onValueChange={(v: any) => setDateRange(v)}>
                <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="progress">Highest Progress</SelectItem>
                  <SelectItem value="expiring">Expiring Soon</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters */}
          {(statusFilter !== 'all' || paymentFilter !== 'all' || dateRange !== 'all' || searchQuery) && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/30">
              <span className="text-xs text-muted-foreground">Active filters:</span>
              {statusFilter !== 'all' && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Status: {STATUS_OPTIONS.find(s => s.value === statusFilter)?.label}
                  <button onClick={() => setStatusFilter('all')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              {paymentFilter !== 'all' && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Payment: {PAYMENT_STATUS_OPTIONS.find(p => p.value === paymentFilter)?.label}
                  <button onClick={() => setPaymentFilter('all')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              {dateRange !== 'all' && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Date: {dateRange.charAt(0).toUpperCase() + dateRange.slice(1)}
                  <button onClick={() => setDateRange('all')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Search: {searchQuery}
                  <button onClick={() => setSearchQuery('')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStatusFilter('all');
                  setPaymentFilter('all');
                  setDateRange('all');
                  setSearchQuery('');
                  setSortBy('newest');
                }}
                className="h-6 text-xs text-muted-foreground hover:text-foreground"
              >
                Clear all
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Enrollments Table */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/20">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  User
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Course
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Progress
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Payment
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Expires
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Enrolled
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {enrollments.length > 0 ? (
                enrollments.map((enrollment) => (
                  <EnrollmentRow
                    key={enrollment.id}
                    enrollment={enrollment}
                    onEdit={(id) => router.push(`/admin/academy/enrollments/${id}/edit`)}
                    onDelete={(e) => {
                      setEnrollmentToDelete(e);
                      setDeleteDialogOpen(true);
                    }}
                    onView={viewEnrollment}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center">
                        <Users className="h-6 w-6 text-muted-foreground/60" />
                      </div>
                      <p className="text-sm font-medium">No enrollments found</p>
                      <p className="text-xs text-muted-foreground max-w-sm">
                        {searchQuery || statusFilter !== 'all' || paymentFilter !== 'all' || dateRange !== 'all'
                          ? 'Try adjusting your filters to see more results'
                          : 'Enrollments will appear here once students enroll in courses'}
                      </p>
                      {(searchQuery || statusFilter !== 'all' || paymentFilter !== 'all' || dateRange !== 'all') && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setStatusFilter('all');
                            setPaymentFilter('all');
                            setDateRange('all');
                            setSearchQuery('');
                          }}
                          className="mt-2"
                        >
                          Clear filters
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Showing <span className="font-semibold text-foreground">{enrollments.length}</span> of{' '}
              <span className="font-semibold text-foreground">{totalCount}</span> enrollments
              {stats && (
                <> • <span className="text-emerald-500">{stats.active} active</span></>
              )}
            </span>
            <span>
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </Card>

      {/* Pagination */}
      {totalCount > ITEMS_PER_PAGE && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} enrollments
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="gap-1"
            >
              <ChevronUp className="h-3 w-3" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
              className="gap-1"
            >
              Next
              <ChevronDown className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Enrollment Details</DialogTitle>
            <DialogDescription>
              Complete information about this enrollment
            </DialogDescription>
          </DialogHeader>
          {selectedEnrollment && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">User</p>
                  <p className="font-medium">{selectedEnrollment.user_name || 'Unknown'}</p>
                  <p className="text-xs text-muted-foreground">{selectedEnrollment.user_email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Course</p>
                  <Link
                    href={`/academy/${selectedEnrollment.course_slug}`}
                    className="font-medium hover:text-primary transition-colors flex items-center gap-1"
                    target="_blank"
                  >
                    {selectedEnrollment.course_title}
                    <ExternalLink className="h-3 w-3 text-muted-foreground" />
                  </Link>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <div>{getStatusBadge(selectedEnrollment.status)}</div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Progress</p>
                  <div className="flex items-center gap-2">
                    <Progress value={selectedEnrollment.progress} className="flex-1 h-2" />
                    <span className="text-sm font-medium">{selectedEnrollment.progress}%</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Payment Status</p>
                  <div>{getPaymentBadge(selectedEnrollment.payment_status)}</div>
                  {selectedEnrollment.amount_paid && selectedEnrollment.amount_paid > 0 && (
                    <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(selectedEnrollment.amount_paid, 'USD')}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Payment ID</p>
                  <p className="text-sm font-mono text-xs truncate">
                    {selectedEnrollment.payment_id || 'N/A'}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Enrolled At</p>
                  <p className="text-sm">
                    {new Date(selectedEnrollment.enrolled_at).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Expires At</p>
                  <p className="text-sm">
                    {new Date(selectedEnrollment.expires_at).toLocaleString()}
                  </p>
                  {selectedEnrollment.status === 'active' && (
                    <p className="text-xs text-muted-foreground">
                      {getDaysRemaining(selectedEnrollment.expires_at)} days remaining
                    </p>
                  )}
                </div>
              </div>

              {selectedEnrollment.completed_at && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Completed At</p>
                  <p className="text-sm">
                    {new Date(selectedEnrollment.completed_at).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Close
            </Button>
            {selectedEnrollment && (
              <Link href={`/admin/academy/enrollments/${selectedEnrollment.id}/edit`}>
                <Button className="gap-2">
                  <Edit className="h-4 w-4" />
                  Edit Enrollment
                </Button>
              </Link>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Enrollment
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the enrollment for "{enrollmentToDelete?.user_name}" in "{enrollmentToDelete?.course_title}"?
              <br />
              <span className="text-muted-foreground text-sm">
                This action cannot be undone. All enrollment data will be permanently removed.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteEnrollment}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Enrollment
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}