// app/(admin)/admin/academy/revenue/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  RefreshCw,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  PieChart,
  LineChart,
  Wallet,
  CreditCard,
  Banknote,
  Coins,
  Crown,
  Star,
  Users,
  BookOpen,
  Award,
  Clock,
  Filter,
  Search,
  X,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Eye,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
  FileText,
  Printer,
  Share2,
  Sparkles,
  Zap,
  Shield,
  Gift,
  Ticket,
  Percent,
  Receipt,
  FileCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatCurrency, formatDate, getInitials } from '@/lib/utils';

// =============================================
// TYPES
// =============================================

interface RevenueStats {
  total_revenue: number;
  monthly_revenue: number;
  weekly_revenue: number;
  today_revenue: number;
  total_orders: number;
  paid_orders: number;
  pending_orders: number;
  refunded_orders: number;
  average_order_value: number;
  revenue_growth: number;
  top_courses: {
    id: string;
    title: string;
    revenue: number;
    enrollments: number;
  }[];
  revenue_by_month: {
    month: string;
    revenue: number;
    orders: number;
  }[];
  recent_orders: {
    id: string;
    order_id: string;
    user_id: string;
    user_name: string;
    user_email: string;
    course_title: string;
    amount: number;
    currency: string;
    status: string;
    created_at: string;
  }[];
}

interface Order {
  id: string;
  order_id: string;
  user_id: string;
  course_id: string;
  variant_id: string | null;
  product_id: string | null;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount: number;
  currency: string;
  customer_email: string;
  customer_name: string;
  metadata: any;
  created_at: string;
  updated_at: string;
  user_name?: string;
  user_email?: string;
  course_title?: string;
  course_slug?: string;
}

// =============================================
// CONSTANTS
// =============================================

const TIME_RANGES = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'quarter', label: 'This Quarter' },
  { value: 'year', label: 'This Year' },
  { value: 'all', label: 'All Time' },
];

const STATUS_COLORS: Record<string, string> = {
  paid: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  failed: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  refunded: 'bg-muted/10 text-muted-foreground border-border/20',
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  paid: <Check className="h-3 w-3" />,
  pending: <Clock className="h-3 w-3" />,
  failed: <AlertCircle className="h-3 w-3" />,
  refunded: <ArrowUpRight className="h-3 w-3" />,
};

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  subValue?: string;
  tooltip?: string;
}

function StatCard({ label, value, icon, color, trend, subValue, tooltip }: StatCardProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className={cn(
            "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
            "hover:border-primary/20 hover:shadow-lg"
          )}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">{label}</p>
                <p className="text-2xl font-bold mt-1">{value}</p>
                {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
                {trend !== undefined && (
                  <div className={cn(
                    "flex items-center gap-0.5 text-xs mt-1",
                    trend > 0 ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {trend > 0 ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    <span>{Math.abs(trend)}% from last period</span>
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
        </TooltipTrigger>
        {tooltip && <TooltipContent>{tooltip}</TooltipContent>}
      </Tooltip>
    </TooltipProvider>
  );
}

interface OrderRowProps {
  order: Order;
  onView: (order: Order) => void;
}

function OrderRow({ order, onView }: OrderRowProps) {
  const statusColor = STATUS_COLORS[order.status] || STATUS_COLORS.pending;
  const StatusIcon = STATUS_ICONS[order.status] || <Clock className="h-3 w-3" />;

  return (
    <tr className="border-b border-border/30 hover:bg-muted/20 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium flex-shrink-0">
            {getInitials(order.customer_name || 'Unknown')}
          </div>
          <div>
            <p className="text-sm font-medium">{order.customer_name || 'Unknown'}</p>
            <p className="text-xs text-muted-foreground">{order.customer_email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <div>
          <p className="text-sm font-medium">{order.course_title || 'Unknown Course'}</p>
          <p className="text-xs text-muted-foreground font-mono">{order.order_id}</p>
        </div>
      </td>
      <td className="px-4 py-3">
        <Badge className={cn("flex items-center gap-1", statusColor)}>
          {StatusIcon}
          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </Badge>
      </td>
      <td className="px-4 py-3">
        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
          {formatCurrency(order.amount, order.currency || 'USD')}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-muted-foreground">
          {new Date(order.created_at).toLocaleDateString()}
        </span>
      </td>
      <td className="px-4 py-3 text-right">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-primary"
          onClick={() => onView(order)}
        >
          <Eye className="h-4 w-4" />
        </Button>
      </td>
    </tr>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function AdminRevenuePage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [stats, setStats] = useState<RevenueStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH REVENUE DATA
  // ============================================

  const fetchRevenueData = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      // Fetch orders
      let query = supabase
        .from('academy_orders')
        .select(`
          *,
          profiles:user_id (full_name, email),
          courses:course_id (title, slug)
        `)
        .order('created_at', { ascending: false });

      // Time range filter
      const now = new Date();
      let startDate: Date | null = null;

      switch (timeRange) {
        case 'today':
          startDate = new Date(now.setHours(0, 0, 0, 0));
          break;
        case 'week':
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'quarter':
          startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
          break;
        case 'year':
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        case 'all':
        default:
          startDate = null;
          break;
      }

      if (startDate) {
        query = query.gte('created_at', startDate.toISOString());
      }

      // Status filter
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      // Search
      if (searchQuery) {
        query = query.or(
          `customer_email.ilike.%${searchQuery}%,` +
          `customer_name.ilike.%${searchQuery}%,` +
          `order_id.ilike.%${searchQuery}%`
        );
      }

      const { data: ordersData, error: ordersError } = await query;

      if (ordersError) throw ordersError;

      const transformedOrders: Order[] = (ordersData || []).map((item: any) => ({
        ...item,
        user_name: item.profiles?.full_name || 'Unknown User',
        user_email: item.profiles?.email || '',
        course_title: item.courses?.title || 'Unknown Course',
        course_slug: item.courses?.slug || '',
      }));

      setOrders(transformedOrders);

      // Calculate stats
      const totalOrders = transformedOrders.length;
      const paidOrders = transformedOrders.filter(o => o.status === 'paid');
      const pendingOrders = transformedOrders.filter(o => o.status === 'pending');
      const refundedOrders = transformedOrders.filter(o => o.status === 'refunded');
      
      const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.amount || 0), 0);
      const averageOrderValue = paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0;

      // Monthly revenue (last 6 months)
      const monthMap = new Map<string, { revenue: number; orders: number }>();
      const now2 = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now2.getFullYear(), now2.getMonth() - i, 1);
        const key = d.toISOString().slice(0, 7);
        monthMap.set(key, { revenue: 0, orders: 0 });
      }

      paidOrders.forEach(order => {
        const key = order.created_at.slice(0, 7);
        const existing = monthMap.get(key);
        if (existing) {
          existing.revenue += order.amount || 0;
          existing.orders += 1;
        }
      });

      const revenueByMonth = Array.from(monthMap.entries()).map(([month, data]) => ({
        month: new Date(month + '-01').toLocaleString('default', { month: 'short', year: 'numeric' }),
        revenue: data.revenue,
        orders: data.orders,
      }));

      // Top courses by revenue
      const courseRevenue = new Map<string, { id: string; title: string; revenue: number; enrollments: number }>();
      paidOrders.forEach(order => {
        const id = order.course_id;
        const title = order.course_title || 'Unknown';
        const existing = courseRevenue.get(id);
        if (existing) {
          existing.revenue += order.amount || 0;
          existing.enrollments += 1;
        } else {
          courseRevenue.set(id, {
            id,
            title,
            revenue: order.amount || 0,
            enrollments: 1,
          });
        }
      });

      const topCourses = Array.from(courseRevenue.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

      // Calculate growth
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const sixtyDaysAgo = new Date();
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

      const recentRevenue = paidOrders
        .filter(o => new Date(o.created_at) >= thirtyDaysAgo)
        .reduce((sum, o) => sum + (o.amount || 0), 0);

      const previousRevenue = paidOrders
        .filter(o => new Date(o.created_at) >= sixtyDaysAgo && new Date(o.created_at) < thirtyDaysAgo)
        .reduce((sum, o) => sum + (o.amount || 0), 0);

      const revenueGrowth = previousRevenue > 0 
        ? ((recentRevenue - previousRevenue) / previousRevenue) * 100 
        : 0;

      // Today's revenue
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayRevenue = paidOrders
        .filter(o => new Date(o.created_at) >= today)
        .reduce((sum, o) => sum + (o.amount || 0), 0);

      // Weekly revenue
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weeklyRevenue = paidOrders
        .filter(o => new Date(o.created_at) >= weekAgo)
        .reduce((sum, o) => sum + (o.amount || 0), 0);

      setStats({
        total_revenue: totalRevenue,
        monthly_revenue: revenueByMonth[revenueByMonth.length - 1]?.revenue || 0,
        weekly_revenue: weeklyRevenue,
        today_revenue: todayRevenue,
        total_orders: totalOrders,
        paid_orders: paidOrders.length,
        pending_orders: pendingOrders.length,
        refunded_orders: refundedOrders.length,
        average_order_value: averageOrderValue,
        revenue_growth: revenueGrowth,
        top_courses: topCourses,
        revenue_by_month: revenueByMonth,
        recent_orders: transformedOrders.slice(0, 5).map(o => ({
          id: o.id,
          order_id: o.order_id,
          user_id: o.user_id,
          user_name: o.user_name || 'Unknown',
          user_email: o.user_email || '',
          course_title: o.course_title || 'Unknown',
          amount: o.amount || 0,
          currency: o.currency || 'USD',
          status: o.status,
          created_at: o.created_at,
        })),
      });

    } catch (error: any) {
      console.error('Error fetching revenue data:', error);
      addError('Failed to load revenue data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, timeRange, statusFilter, searchQuery]);

  useEffect(() => {
    if (isAdmin) {
      fetchRevenueData();
    }
  }, [isAdmin, fetchRevenueData]);

  // ============================================
  // EXPORT DATA
  // ============================================

  const exportData = async () => {
    setExporting(true);

    try {
      const headers = ['Order ID', 'Customer', 'Email', 'Course', 'Amount', 'Currency', 'Status', 'Date'];
      const rows = orders.map(o => [
        o.order_id,
        o.customer_name || 'Unknown',
        o.customer_email,
        o.course_title || 'Unknown',
        o.amount || 0,
        o.currency || 'USD',
        o.status,
        new Date(o.created_at).toLocaleDateString(),
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `revenue-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      addSuccess('Revenue data exported successfully');
    } catch (error) {
      addError('Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  // ============================================
  // VIEW ORDER
  // ============================================

  const viewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsViewDialogOpen(true);
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Revenue Dashboard
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track and manage your academy's revenue and payments
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchRevenueData();
                addSuccess('Revenue data refreshed');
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
              disabled={exporting}
              className="gap-2"
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <StatCard
            label="Total Revenue"
            value={formatCurrency(stats.total_revenue, 'USD')}
            icon={<DollarSign className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
            trend={stats.revenue_growth}
            tooltip="Total revenue from all paid orders"
          />
          <StatCard
            label="This Month"
            value={formatCurrency(stats.monthly_revenue, 'USD')}
            icon={<Calendar className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
            subValue={`${stats.revenue_by_month[stats.revenue_by_month.length - 1]?.orders || 0} orders`}
          />
          <StatCard
            label="This Week"
            value={formatCurrency(stats.weekly_revenue, 'USD')}
            icon={<TrendingUp className="h-5 w-5 text-purple-500" />}
            color="bg-purple-500/10"
          />
          <StatCard
            label="Today"
            value={formatCurrency(stats.today_revenue, 'USD')}
            icon={<Zap className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
          />
          <StatCard
            label="Total Orders"
            value={stats.total_orders}
            icon={<Receipt className="h-5 w-5 text-cyan-500" />}
            color="bg-cyan-500/10"
            subValue={`${stats.paid_orders} paid, ${stats.pending_orders} pending`}
          />
          <StatCard
            label="Average Order"
            value={formatCurrency(stats.average_order_value, 'USD')}
            icon={<Banknote className="h-5 w-5 text-rose-500" />}
            color="bg-rose-500/10"
          />
        </div>
      )}

      {/* Revenue Chart & Top Courses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Chart */}
        <Card className="lg:col-span-2 p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Monthly Revenue</h3>
              <p className="text-xs text-muted-foreground">Revenue & order trends</p>
            </div>
            <Badge variant="outline" className="text-xs">
              Last 6 months
            </Badge>
          </div>
          {stats && stats.revenue_by_month.length > 0 ? (
            <div className="space-y-4">
              {/* Revenue Chart */}
              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>Revenue</span>
                  <span>Total: {formatCurrency(stats.revenue_by_month.reduce((sum, m) => sum + m.revenue, 0), 'USD')}</span>
                </div>
                <div className="flex items-end gap-2 h-32">
                  {stats.revenue_by_month.map((data, index) => {
                    const max = Math.max(...stats.revenue_by_month.map(d => d.revenue), 1);
                    const height = (data.revenue / max) * 100;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div
                                className="w-full bg-emerald-500/30 rounded-t transition-all hover:bg-emerald-500/50 cursor-pointer"
                                style={{ height: `${Math.max(height, 4)}%` }}
                              />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{data.month}</p>
                              <p className="font-semibold">{formatCurrency(data.revenue, 'USD')}</p>
                              <p className="text-xs text-muted-foreground">{data.orders} orders</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <span className="text-[10px] text-muted-foreground">
                          {data.month.split(' ')[0]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator />

              {/* Orders Chart */}
              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>Orders</span>
                  <span>Total: {stats.revenue_by_month.reduce((sum, m) => sum + m.orders, 0)}</span>
                </div>
                <div className="flex items-end gap-2 h-20">
                  {stats.revenue_by_month.map((data, index) => {
                    const max = Math.max(...stats.revenue_by_month.map(d => d.orders), 1);
                    const height = (data.orders / max) * 100;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div
                                className="w-full bg-blue-500/30 rounded-t transition-all hover:bg-blue-500/50 cursor-pointer"
                                style={{ height: `${Math.max(height, 4)}%` }}
                              />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{data.month}</p>
                              <p className="font-semibold">{data.orders} orders</p>
                              <p className="text-xs text-muted-foreground">{formatCurrency(data.revenue, 'USD')} revenue</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <BarChart3 className="h-12 w-12 text-muted-foreground/60 mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">No revenue data available</p>
            </div>
          )}
        </Card>

        {/* Top Courses */}
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Crown className="h-4 w-4 text-amber-500" />
            Top Courses
          </h3>
          {stats && stats.top_courses.length > 0 ? (
            <div className="space-y-4">
              {stats.top_courses.map((course, index) => (
                <div key={course.id} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{course.title}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{course.enrollments} enrollments</span>
                      <span>•</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(course.revenue, 'USD')}
                      </span>
                    </div>
                  </div>
                  <Progress
                    value={stats.top_courses.length > 0 ? (course.revenue / stats.top_courses[0].revenue) * 100 : 0}
                    className="w-12 h-1.5"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="h-8 w-8 text-muted-foreground/60 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No course revenue data</p>
            </div>
          )}
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search orders by customer, email, or order ID..."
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
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Time Range" />
              </SelectTrigger>
              <SelectContent>
                {TIME_RANGES.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Active Filters */}
        {(timeRange !== 'month' || statusFilter !== 'all' || searchQuery) && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/30 mt-3">
            <span className="text-xs text-muted-foreground">Active filters:</span>
            {timeRange !== 'month' && (
              <Badge variant="secondary" className="text-xs gap-1">
                Time: {TIME_RANGES.find(t => t.value === timeRange)?.label}
                <button onClick={() => setTimeRange('month')}>
                  <X className="h-3 w-3 ml-1 hover:text-destructive" />
                </button>
              </Badge>
            )}
            {statusFilter !== 'all' && (
              <Badge variant="secondary" className="text-xs gap-1">
                Status: {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                <button onClick={() => setStatusFilter('all')}>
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
                setTimeRange('month');
                setStatusFilter('all');
                setSearchQuery('');
              }}
              className="h-6 text-xs text-muted-foreground hover:text-foreground"
            >
              Clear all
            </Button>
          </div>
        )}
      </Card>

      {/* Orders Table */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="p-3 border-b border-border/30 bg-muted/10 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            {stats && (
              <> • Total: {formatCurrency(stats.total_revenue, 'USD')}</>
            )}
          </span>
          <span>Latest orders shown</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/20">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Customer
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Course / Order
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Amount
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Date
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.length > 0 ? (
                orders.map((order) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    onView={viewOrder}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center">
                        <Receipt className="h-6 w-6 text-muted-foreground/60" />
                      </div>
                      <p className="text-sm font-medium">No orders found</p>
                      <p className="text-xs text-muted-foreground max-w-sm">
                        {searchQuery || timeRange !== 'month' || statusFilter !== 'all'
                          ? 'Try adjusting your filters to see more results'
                          : 'Orders will appear here once students enroll in paid courses'}
                      </p>
                      {(searchQuery || timeRange !== 'month' || statusFilter !== 'all') && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setTimeRange('month');
                            setStatusFilter('all');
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
              Showing {orders.length} orders
              {stats && (
                <> • Total revenue: <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(stats.total_revenue, 'USD')}
                </span></>
              )}
            </span>
            <span>
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </Card>

      {/* View Order Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-primary" />
                  Order Details
                </DialogTitle>
                <DialogDescription>
                  Order #{selectedOrder.order_id}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Customer</p>
                    <p className="font-medium">{selectedOrder.customer_name || 'Unknown'}</p>
                    <p className="text-xs text-muted-foreground">{selectedOrder.customer_email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge className={cn("flex items-center gap-1 mt-1", STATUS_COLORS[selectedOrder.status] || STATUS_COLORS.pending)}>
                      {STATUS_ICONS[selectedOrder.status] || <Clock className="h-3 w-3" />}
                      {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Course</p>
                    <p className="font-medium">{selectedOrder.course_title || 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Amount</p>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(selectedOrder.amount, selectedOrder.currency || 'USD')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Order Date</p>
                    <p className="font-medium">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Order ID</p>
                    <p className="font-mono text-xs">{selectedOrder.order_id}</p>
                  </div>
                </div>

                {selectedOrder.metadata && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Metadata</p>
                      <pre className="text-xs bg-muted/20 p-3 rounded-lg overflow-auto max-h-32">
                        {JSON.stringify(selectedOrder.metadata, null, 2)}
                      </pre>
                    </div>
                  </>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                  Close
                </Button>
                <Link href={`/admin/academy/enrollments?order=${selectedOrder.order_id}`}>
                  <Button variant="outline" className="gap-2">
                    <Users className="h-4 w-4" />
                    View Enrollment
                  </Button>
                </Link>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}