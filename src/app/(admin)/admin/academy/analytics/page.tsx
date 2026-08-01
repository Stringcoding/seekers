// app/(admin)/admin/academy/analytics/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3,
  GraduationCap,
  TrendingUp,
  TrendingDown,
  Users,
  BookOpen,
  Award,
  DollarSign,
  Calendar,
  Download,
  RefreshCw,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  LineChart,
  Activity,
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
  Target,
  Flag,
  Star,
  Crown,
  Medal,
  Trophy,
  Gem,
  Diamond,
  Rocket,
  Brain,
  Users2,
  UserCheck,
  UserX,
  UserPlus,
  CalendarDays,
  Clock8,
  Timer,
  BarChart4,
  ChartColumn,
  ChartLine,
  ChartBar,
  ChartPie,
  Gauge,
  Compass,
  Globe,
  MapPin,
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
import { formatCurrency } from '@/lib/utils/index';

// =============================================
// TYPES
// =============================================

interface AnalyticsStats {
  // Course stats
  total_courses: number;
  published_courses: number;
  draft_courses: number;
  featured_courses: number;
  total_lessons: number;
  total_exams: number;

  // Enrollment stats
  total_enrollments: number;
  active_enrollments: number;
  completed_enrollments: number;
  expired_enrollments: number;
  dropped_enrollments: number;
  completion_rate: number;
  active_rate: number;

  // User stats
  total_students: number;
  new_students: number;
  returning_students: number;
  student_retention: number;

  // Revenue stats
  total_revenue: number;
  monthly_revenue: number;
  average_order_value: number;

  // Engagement stats
  total_views: number;
  average_progress: number;
  total_certificates: number;

  // Trends
  enrollment_trend: number;
  revenue_trend: number;
  completion_trend: number;

  // Top courses by enrollments
  top_courses: {
    id: string;
    title: string;
    enrollments: number;
    progress: number;
    rating: number;
  }[];

  // Monthly data for charts
  monthly_data: {
    month: string;
    enrollments: number;
    revenue: number;
    completions: number;
    students: number;
  }[];

  // Category breakdown
  category_data: {
    category: string;
    count: number;
    enrollments: number;
    revenue: number;
  }[];

  // Level breakdown
  level_data: {
    level: string;
    count: number;
    enrollments: number;
    completion_rate: number;
  }[];

  // Recent activity
  recent_activity: {
    id: string;
    user_id: string;
    user_name: string;
    user_email: string;
    action_type: string;
    entity_type: string;
    entity_id: string;
    entity_name?: string;
    metadata: any;
    created_at: string;
  }[];
}

// =============================================
// CONSTANTS
// =============================================

const TIME_RANGES = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'year', label: 'This Year' },
  { value: 'all', label: 'All Time' },
];

const LEVEL_COLORS: Record<string, string> = {
  Beginner: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  Intermediate: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  Advanced: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
};

const ACTION_ICONS: Record<string, React.ReactNode> = {
  course_enrolled: <UserPlus className="h-4 w-4 text-emerald-500" />,
  course_completed: <Award className="h-4 w-4 text-blue-500" />,
  lesson_completed: <Check className="h-4 w-4 text-purple-500" />,
  certificate_issued: <FileCheck className="h-4 w-4 text-amber-500" />,
  course_refunded: <ArrowDownRight className="h-4 w-4 text-rose-500" />,
};

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  subValue?: string;
  tooltip?: string;
}

function StatsCard({ label, value, icon, color, trend, subValue, tooltip }: StatsCardProps) {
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

interface ActivityItemProps {
  activity: {
    id: string;
    user_name: string;
    user_email: string;
    action_type: string;
    entity_name?: string;
    created_at: string;
    metadata: any;
  };
}

function ActivityItem({ activity }: ActivityItemProps) {
  const icon = ACTION_ICONS[activity.action_type] || <Activity className="h-4 w-4 text-muted-foreground" />;

  const getActionLabel = (type: string) => {
    const labels: Record<string, string> = {
      course_enrolled: 'enrolled in',
      course_completed: 'completed',
      lesson_completed: 'completed lesson',
      certificate_issued: 'received certificate for',
      course_refunded: 'refunded',
    };
    return labels[type] || type.replace('_', ' ');
  };

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/20 transition-colors">
      <div className="h-8 w-8 rounded-full bg-muted/20 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm">
          <span className="font-medium">{activity.user_name}</span>
          <span className="text-muted-foreground"> {getActionLabel(activity.action_type)} </span>
          {activity.entity_name && (
            <span className="font-medium">{activity.entity_name}</span>
          )}
        </p>
        <p className="text-xs text-muted-foreground">
          {new Date(activity.created_at).toLocaleString()}
        </p>
      </div>
    </div>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function AdminAnalyticsPage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH ANALYTICS DATA
  // ============================================

  const fetchAnalyticsData = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      // Get date range
      const now = new Date();
      let startDate: Date | null = null;

      switch (timeRange) {
        case '7d':
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 90);
          break;
        case 'year':
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        case 'all':
        default:
          startDate = null;
          break;
      }

      const startDateStr = startDate ? startDate.toISOString() : null;

      // === COURSE STATS ===
      const { data: coursesData, error: coursesError } = await supabase
        .from('academy_courses')
        .select('id, title, is_published, is_featured, lessons_count, enrolled_count, rating, views, category, level');

      if (coursesError) throw coursesError;

      const total_courses = coursesData.length;
      const published_courses = coursesData.filter(c => c.is_published).length;
      const draft_courses = coursesData.filter(c => !c.is_published).length;
      const featured_courses = coursesData.filter(c => c.is_featured).length;
      const total_lessons = coursesData.reduce((sum, c) => sum + (c.lessons_count || 0), 0);
      const total_views = coursesData.reduce((sum, c) => sum + (c.views || 0), 0);

      // === ENROLLMENT STATS ===
      // ✅ FIXED: Added user_id to select
      let enrollmentsQuery = supabase
        .from('academy_enrollments')
        .select('id, user_id, status, progress, amount_paid, payment_status, enrolled_at, completed_at, course_id');

      if (startDateStr) {
        enrollmentsQuery = enrollmentsQuery.gte('enrolled_at', startDateStr);
      }

      const { data: enrollmentsData, error: enrollmentsError } = await enrollmentsQuery;

      if (enrollmentsError) throw enrollmentsError;

      const total_enrollments = enrollmentsData.length;
      const active_enrollments = enrollmentsData.filter(e => e.status === 'active').length;
      const completed_enrollments = enrollmentsData.filter(e => e.status === 'completed').length;
      const expired_enrollments = enrollmentsData.filter(e => e.status === 'expired').length;
      const dropped_enrollments = enrollmentsData.filter(e => e.status === 'dropped').length;

      const completion_rate = total_enrollments > 0
        ? (completed_enrollments / total_enrollments) * 100
        : 0;
      const active_rate = total_enrollments > 0
        ? (active_enrollments / total_enrollments) * 100
        : 0;

      const total_revenue = enrollmentsData
        .filter(e => e.payment_status === 'paid')
        .reduce((sum, e) => sum + (e.amount_paid || 0), 0);

      // === STUDENT STATS ===
      // ✅ FIXED: user_id is now available
      const uniqueStudents = new Set(enrollmentsData.map(e => e.user_id)).size;

      // New students (first enrollment in range)
      const newStudents = new Set(
        enrollmentsData
          .filter(e => e.enrolled_at >= (startDateStr || '1970-01-01'))
          .map(e => e.user_id)
      ).size;

      // Returning students
      const returningStudents = uniqueStudents - newStudents;

      // Student retention
      const student_retention = uniqueStudents > 0 ? (1 - (newStudents / uniqueStudents)) * 100 : 0;

      // === CERTIFICATE STATS ===
      let certQuery = supabase
        .from('academy_certificates')
        .select('id', { count: 'exact', head: true });

      if (startDateStr) {
        certQuery = certQuery.gte('issued_at', startDateStr);
      }

      const { count: certificatesCount } = await certQuery;

      // === TOP COURSES ===
      // ✅ FIXED: Changed 'count' to 'enrollments'
      const courseEnrollments = new Map<string, {
        title: string;
        enrollments: number;
        progress: number;
        rating: number
      }>();

      coursesData.forEach(c => {
        const enrolled = enrollmentsData.filter(e => e.course_id === c.id).length;
        const avgProgress = enrollmentsData
          .filter(e => e.course_id === c.id)
          .reduce((sum, e) => sum + (e.progress || 0), 0) / (enrolled || 1);

        courseEnrollments.set(c.id, {
          title: c.title,
          enrollments: enrolled,
          progress: avgProgress || 0,
          rating: c.rating || 0,
        });
      });

      // ✅ FIXED: Use 'enrollments' instead of 'count'
      const topCourses = Array.from(courseEnrollments.entries())
        .map(([id, data]) => ({
          id,
          title: data.title,
          enrollments: data.enrollments,
          progress: data.progress,
          rating: data.rating
        }))
        .sort((a, b) => b.enrollments - a.enrollments)
        .slice(0, 5);

      // === MONTHLY DATA ===
      const monthMap = new Map<string, { month: string; enrollments: number; revenue: number; completions: number; students: Set<string> }>();

      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = d.toISOString().slice(0, 7);
        monthMap.set(key, {
          month: d.toLocaleString('default', { month: 'short', year: 'numeric' }),
          enrollments: 0,
          revenue: 0,
          completions: 0,
          students: new Set(),
        });
      }

      enrollmentsData.forEach(e => {
        const key = e.enrolled_at.slice(0, 7);
        const data = monthMap.get(key);
        if (data) {
          data.enrollments += 1;
          if (e.payment_status === 'paid') {
            data.revenue += e.amount_paid || 0;
          }
          if (e.status === 'completed') {
            data.completions += 1;
          }
          data.students.add(e.user_id);
        }
      });

      const monthlyData = Array.from(monthMap.entries()).map(([key, data]) => ({
        month: data.month,
        enrollments: data.enrollments,
        revenue: data.revenue,
        completions: data.completions,
        students: data.students.size,
      }));

      // === CATEGORY BREAKDOWN ===
      const categoryMap = new Map<string, { count: number; enrollments: number; revenue: number }>();
      coursesData.forEach(c => {
        const cat = c.category || 'Other';
        const existing = categoryMap.get(cat) || { count: 0, enrollments: 0, revenue: 0 };
        existing.count += 1;
        const courseEnrollments = enrollmentsData.filter(e => e.course_id === c.id);
        existing.enrollments += courseEnrollments.length;
        existing.revenue += courseEnrollments
          .filter(e => e.payment_status === 'paid')
          .reduce((sum, e) => sum + (e.amount_paid || 0), 0);
        categoryMap.set(cat, existing);
      });

      const categoryData = Array.from(categoryMap.entries())
        .map(([category, data]) => ({ category, ...data }))
        .sort((a, b) => b.enrollments - a.enrollments);

      // === LEVEL BREAKDOWN ===
      const levelMap = new Map<string, { count: number; enrollments: number; completions: number }>();
      coursesData.forEach(c => {
        const level = c.level || 'Beginner';
        const existing = levelMap.get(level) || { count: 0, enrollments: 0, completions: 0 };
        existing.count += 1;
        const courseEnrollments = enrollmentsData.filter(e => e.course_id === c.id);
        existing.enrollments += courseEnrollments.length;
        existing.completions += courseEnrollments.filter(e => e.status === 'completed').length;
        levelMap.set(level, existing);
      });

      const levelData = Array.from(levelMap.entries()).map(([level, data]) => ({
        level,
        count: data.count,
        enrollments: data.enrollments,
        completion_rate: data.enrollments > 0 ? (data.completions / data.enrollments) * 100 : 0,
      }));

      // === RECENT ACTIVITY ===
      let activityQuery = supabase
        .from('user_activity')
        .select(`
          id,
          user_id,
          action_type,
          entity_type,
          entity_id,
          metadata,
          created_at,
          profiles:user_id (full_name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      if (startDateStr) {
        activityQuery = activityQuery.gte('created_at', startDateStr);
      }

      const { data: activityData, error: activityError } = await activityQuery;

      if (activityError) throw activityError;

      const recentActivity = (activityData || []).map((item: any) => ({
        ...item,
        user_name: item.profiles?.full_name || 'Unknown User',
        user_email: item.profiles?.email || '',
        entity_name: item.metadata?.course_title || item.metadata?.lesson_title || null,
      }));

      // === TRENDS ===
      const previousPeriodEnrollments = enrollmentsData
        .filter(e => {
          const date = new Date(e.enrolled_at);
          const prevStart = startDate ? new Date(startDate) : new Date(0);
          prevStart.setDate(prevStart.getDate() - (startDate ? 30 : 0));
          return date >= prevStart && (!startDate || date < startDate);
        }).length;

      const enrollmentTrend = previousPeriodEnrollments > 0
        ? ((total_enrollments - previousPeriodEnrollments) / previousPeriodEnrollments) * 100
        : 0;

      // === AVERAGE ORDER VALUE ===
      const paidOrders = enrollmentsData.filter(e => e.payment_status === 'paid');
      const averageOrderValue = paidOrders.length > 0
        ? paidOrders.reduce((sum, e) => sum + (e.amount_paid || 0), 0) / paidOrders.length
        : 0;

      // === MONTHLY REVENUE ===
      const monthlyRevenue = monthlyData[monthlyData.length - 1]?.revenue || 0;

      setStats({
        total_courses,
        published_courses,
        draft_courses,
        featured_courses,
        total_lessons,
        total_exams: 0,
        total_enrollments,
        active_enrollments,
        completed_enrollments,
        expired_enrollments,
        dropped_enrollments,
        completion_rate,
        active_rate,
        total_students: uniqueStudents,
        new_students: newStudents,
        returning_students: returningStudents,
        student_retention: student_retention,
        total_revenue,
        monthly_revenue: monthlyRevenue,
        average_order_value: averageOrderValue,
        total_views,
        average_progress: enrollmentsData.length > 0
          ? enrollmentsData.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollmentsData.length
          : 0,
        total_certificates: certificatesCount || 0,
        enrollment_trend: enrollmentTrend,
        revenue_trend: 0,
        completion_trend: 0,
        top_courses: topCourses,
        monthly_data: monthlyData,
        category_data: categoryData,
        level_data: levelData,
        recent_activity: recentActivity,
      });

    } catch (error: any) {
      console.error('Error fetching analytics data:', error);
      addError('Failed to load analytics data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, timeRange]);

  useEffect(() => {
    if (isAdmin) {
      fetchAnalyticsData();
    }
  }, [isAdmin, fetchAnalyticsData]);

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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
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
              Analytics Dashboard
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track your academy's performance and growth metrics
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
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
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchAnalyticsData();
                addSuccess('Analytics data refreshed');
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
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            <StatsCard
              label="Students"
              value={stats.total_students}
              icon={<Users className="h-5 w-5 text-blue-500" />}
              color="bg-blue-500/10"
              trend={stats.enrollment_trend}
              tooltip="Total unique students"
            />
            <StatsCard
              label="Enrollments"
              value={stats.total_enrollments}
              icon={<UserPlus className="h-5 w-5 text-emerald-500" />}
              color="bg-emerald-500/10"
              subValue={`${stats.active_enrollments} active`}
            />
            <StatsCard
              label="Completion Rate"
              value={`${stats.completion_rate.toFixed(1)}%`}
              icon={<Target className="h-5 w-5 text-purple-500" />}
              color="bg-purple-500/10"
              subValue={`${stats.completed_enrollments} completed`}
            />
            <StatsCard
              label="Courses"
              value={stats.total_courses}
              icon={<BookOpen className="h-5 w-5 text-cyan-500" />}
              color="bg-cyan-500/10"
              subValue={`${stats.published_courses} published`}
            />
            <StatsCard
              label="Revenue"
              value={formatCurrency(stats.total_revenue, 'USD')}
              icon={<DollarSign className="h-5 w-5 text-emerald-500" />}
              color="bg-emerald-500/10"
              subValue={`${formatCurrency(stats.monthly_revenue, 'USD')} this month`}
            />
            <StatsCard
              label="Certificates"
              value={stats.total_certificates}
              icon={<Award className="h-5 w-5 text-amber-500" />}
              color="bg-amber-500/10"
            />
            <StatsCard
              label="Lessons"
              value={stats.total_lessons}
              icon={<FileText className="h-5 w-5 text-rose-500" />}
              color="bg-rose-500/10"
            />
            <StatsCard
              label="Avg Progress"
              value={`${stats.average_progress.toFixed(1)}%`}
              icon={<Activity className="h-5 w-5 text-indigo-500" />}
              color="bg-indigo-500/10"
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Trends */}
            <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold">Monthly Trends</h3>
                  <p className="text-xs text-muted-foreground">Enrollments & completions</p>
                </div>
                <Badge variant="outline" className="text-xs">
                  Last 6 months
                </Badge>
              </div>
              {stats.monthly_data.length > 0 ? (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                      <span>Enrollments</span>
                      <span>Total: {stats.monthly_data.reduce((sum, m) => sum + m.enrollments, 0)}</span>
                    </div>
                    <div className="flex items-end gap-2 h-24">
                      {stats.monthly_data.map((data, index) => {
                        const max = Math.max(...stats.monthly_data.map(d => d.enrollments), 1);
                        const height = (data.enrollments / max) * 100;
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
                                  <p className="font-semibold">{data.enrollments} enrollments</p>
                                  <p className="text-xs text-muted-foreground">{data.completions} completions</p>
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

                  <div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                      <span>Completions</span>
                      <span>Total: {stats.monthly_data.reduce((sum, m) => sum + m.completions, 0)}</span>
                    </div>
                    <div className="flex items-end gap-2 h-20">
                      {stats.monthly_data.map((data, index) => {
                        const max = Math.max(...stats.monthly_data.map(d => d.completions), 1);
                        const height = (data.completions / max) * 100;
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
                                  <p className="font-semibold">{data.completions} completions</p>
                                  <p className="text-xs text-muted-foreground">{data.enrollments} enrollments</p>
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
                <div className="text-center py-8">
                  <BarChart3 className="h-8 w-8 text-muted-foreground/60 mx-auto" />
                  <p className="text-sm text-muted-foreground mt-2">No monthly data available</p>
                </div>
              )}
            </Card>

            {/* Revenue Trend */}
            <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold">Revenue Trend</h3>
                  <p className="text-xs text-muted-foreground">Monthly revenue</p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {formatCurrency(stats.total_revenue, 'USD')} total
                </Badge>
              </div>
              {stats.monthly_data.length > 0 ? (
                <div>
                  <div className="flex items-end gap-2 h-48">
                    {stats.monthly_data.map((data, index) => {
                      const max = Math.max(...stats.monthly_data.map(d => d.revenue), 1);
                      const height = (data.revenue / max) * 100;
                      return (
                        <div key={index} className="flex-1 flex flex-col items-center gap-1">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div
                                  className="w-full bg-emerald-500/30 rounded-t transition-all hover:bg-emerald-500/50 cursor-pointer relative"
                                  style={{ height: `${Math.max(height, 4)}%` }}
                                >
                                  <div className="absolute bottom-0 left-0 right-0 h-full bg-gradient-to-t from-emerald-500/20 to-transparent rounded-t" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{data.month}</p>
                                <p className="font-semibold">{formatCurrency(data.revenue, 'USD')}</p>
                                <p className="text-xs text-muted-foreground">{data.enrollments} enrollments</p>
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
                  <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Monthly revenue</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(stats.monthly_revenue, 'USD')} avg/month
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <DollarSign className="h-8 w-8 text-muted-foreground/60 mx-auto" />
                  <p className="text-sm text-muted-foreground mt-2">No revenue data available</p>
                </div>
              )}
            </Card>
          </div>

          {/* Breakdown Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Top Courses */}
            <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                Top Courses
              </h3>
              {stats.top_courses.length > 0 ? (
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
                          <span>{course.progress.toFixed(0)}% avg progress</span>
                          {course.rating > 0 && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-0.5">
                                <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                                {course.rating.toFixed(1)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <Progress
                        value={stats.top_courses.length > 0 ? (course.enrollments / stats.top_courses[0].enrollments) * 100 : 0}
                        className="w-12 h-1.5"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookOpen className="h-8 w-8 text-muted-foreground/60 mx-auto" />
                  <p className="text-sm text-muted-foreground">No course data available</p>
                </div>
              )}
            </Card>

            {/* Category Breakdown */}
            <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <ChartPie className="h-4 w-4 text-primary" />
                By Category
              </h3>
              {stats.category_data.length > 0 ? (
                <div className="space-y-3">
                  {stats.category_data.slice(0, 5).map((category) => (
                    <div key={category.category}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{category.category}</span>
                        <span className="font-medium">{category.enrollments} enrollments</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress
                          value={stats.category_data.length > 0 ? (category.enrollments / stats.category_data[0].enrollments) * 100 : 0}
                          className="flex-1 h-1.5"
                        />
                        <span className="text-xs text-muted-foreground">
                          {formatCurrency(category.revenue, 'USD')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <PieChart className="h-8 w-8 text-muted-foreground/60 mx-auto" />
                  <p className="text-sm text-muted-foreground">No category data</p>
                </div>
              )}
            </Card>

            {/* Level Breakdown */}
            <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-primary" />
                By Level
              </h3>
              {stats.level_data.length > 0 ? (
                <div className="space-y-4">
                  {stats.level_data.map((level) => (
                    <div key={level.level}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{level.level}</span>
                        <span className="font-medium">{level.enrollments} enrollments</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress
                          value={stats.level_data.length > 0 ? (level.enrollments / stats.level_data[0].enrollments) * 100 : 0}
                          className="flex-1 h-1.5"
                        />
                        <span className="text-xs text-muted-foreground">
                          {level.completion_rate.toFixed(0)}% completion
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span>{level.count} courses</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Target className="h-8 w-8 text-muted-foreground/60 mx-auto" />
                  <p className="text-sm text-muted-foreground">No level data</p>
                </div>
              )}
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                Recent Activity
              </h3>
              <Badge variant="outline" className="text-xs">
                Latest {stats.recent_activity.length} events
              </Badge>
            </div>
            {stats.recent_activity.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {stats.recent_activity.map((activity) => (
                  <ActivityItem key={activity.id} activity={activity} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="h-8 w-8 text-muted-foreground/60 mx-auto" />
                <p className="text-sm text-muted-foreground">No recent activity</p>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}