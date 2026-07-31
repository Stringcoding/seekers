// app/(admin)/admin/academy/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  Users,
  Award,
  Plus,
  Search,
  Filter,
  X,
  Edit,
  Trash2,
  Eye,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Clock,
  DollarSign,
  TrendingUp,
  TrendingDown,
  User,
  CheckCircle2,
  AlertCircle,
  Crown,
  ExternalLink,
  Copy,
  Check,
  BarChart3,
  FileText,
  Settings,
  Share2,
  Star,
  StarHalf,
  PlayCircle,
  FileCheck,
  AlertTriangle,
  Sparkles,
  Zap,
  Shield,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Target,
  Award as AwardIcon,
  Gift,
  Rocket,
  Brain,
  Code,
  PenTool,
  Languages,
  Bot,
  Cpu,
  Network,
  Database,
  Cloud,
  Lock,
  Globe,
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatDistanceToNow, formatCurrency, getInitials } from '@/lib/utils';

// =============================================
// TYPES - Full Supabase Schema Alignment
// =============================================

interface DashboardStats {
  total_courses: number;
  published_courses: number;
  draft_courses: number;
  featured_courses: number;
  total_enrollments: number;
  active_enrollments: number;
  completed_enrollments: number;
  total_certificates: number;
  total_revenue: number;
  monthly_revenue: number;
  total_views: number;
  avg_rating: number;
  total_lessons: number;
  total_exams: number;
  unique_students: number;
}

interface RecentCourse {
  id: string;
  title: string;
  slug: string;
  cover_image: string | null;
  level: string;
  price_amount: number;
  price_type: 'free' | 'paid';
  is_published: boolean;
  is_featured: boolean;
  enrolled_count: number;
  created_at: string;
  instructor: string | null;
}

interface RecentEnrollment {
  id: string;
  user_id: string;
  course_id: string;
  user_name: string;
  user_email: string;
  course_title: string;
  course_slug: string;
  status: string;
  progress: number;
  enrolled_at: string;
  amount_paid: number;
  payment_status: string;
}

interface RecentCertificate {
  id: string;
  user_id: string;
  course_id: string;
  user_name: string;
  user_email: string;
  course_title: string;
  certificate_number: string;
  issued_at: string;
  verification_url: string | null;
}

interface ChartData {
  labels: string[];
  enrollments: number[];
  revenue: number[];
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  subValue?: string;
  href?: string;
}

function StatCard({ title, value, icon, color, trend, subValue, href }: StatCardProps) {
  const content = (
    <Card className={cn(
      "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
      "hover:border-primary/20 hover:shadow-lg group",
      href && "cursor-pointer"
    )}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground font-medium">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
          {subValue && <p className="text-xs text-muted-foreground">{subValue}</p>}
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
              <span>{Math.abs(trend)}% from last month</span>
            </div>
          )}
        </div>
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors group-hover:scale-110",
          color
        )}>
          {icon}
        </div>
      </div>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}

interface ActivityItemProps {
  icon: React.ReactNode;
  color: string;
  title: string;
  description: string;
  time: string;
}

function ActivityItem({ icon, color, title, description, time }: ActivityItemProps) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/20 transition-colors">
      <div className={cn(
        "h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0",
        color
      )}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground truncate">{description}</p>
        <p className="text-[10px] text-muted-foreground/60 mt-0.5">{time}</p>
      </div>
    </div>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function AdminAcademyDashboard() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentCourses, setRecentCourses] = useState<RecentCourse[]>([]);
  const [recentEnrollments, setRecentEnrollments] = useState<RecentEnrollment[]>([]);
  const [recentCertificates, setRecentCertificates] = useState<RecentCertificate[]>([]);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH DASHBOARD DATA
  // ============================================

  const fetchDashboardData = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      // === STATS ===
      // Get courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('academy_courses')
        .select('is_published, is_featured, enrolled_count, rating, views, price_amount, price_type, lessons_count');

      if (coursesError) throw coursesError;

      const total_courses = coursesData.length;
      const published_courses = coursesData.filter(c => c.is_published).length;
      const draft_courses = coursesData.filter(c => !c.is_published).length;
      const featured_courses = coursesData.filter(c => c.is_featured).length;
      const total_enrollments = coursesData.reduce((sum, c) => sum + (c.enrolled_count || 0), 0);
      const total_views = coursesData.reduce((sum, c) => sum + (c.views || 0), 0);
      const avg_rating = coursesData
        .filter(c => c.rating > 0)
        .reduce((sum, c) => sum + c.rating, 0) / (coursesData.filter(c => c.rating > 0).length || 1);
      const total_lessons = coursesData.reduce((sum, c) => sum + (c.lessons_count || 0), 0);

      // Get enrollments
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('academy_enrollments')
        .select('status, amount_paid, payment_status, user_id');

      if (enrollmentsError) throw enrollmentsError;

      const active_enrollments = enrollmentsData.filter(e => e.status === 'active').length;
      const completed_enrollments = enrollmentsData.filter(e => e.status === 'completed').length;
      const total_revenue = enrollmentsData
        .filter(e => e.payment_status === 'paid')
        .reduce((sum, e) => sum + (e.amount_paid || 0), 0);
      const unique_students = new Set(enrollmentsData.map(e => e.user_id)).size;

      // Get certificates
      const { count: certificatesCount } = await supabase
        .from('academy_certificates')
        .select('*', { count: 'exact', head: true });

      // Get exams
      const { count: examsCount } = await supabase
        .from('academy_exams')
        .select('*', { count: 'exact', head: true });

      // Monthly revenue (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const { data: monthlyRevenueData } = await supabase
        .from('academy_enrollments')
        .select('amount_paid, enrolled_at')
        .eq('payment_status', 'paid')
        .gte('enrolled_at', thirtyDaysAgo.toISOString());

      const monthly_revenue = monthlyRevenueData?.reduce((sum, e) => sum + (e.amount_paid || 0), 0) || 0;

      setStats({
        total_courses,
        published_courses,
        draft_courses,
        featured_courses,
        total_enrollments,
        active_enrollments,
        completed_enrollments,
        total_certificates: certificatesCount || 0,
        total_revenue,
        monthly_revenue,
        total_views,
        avg_rating: avg_rating || 0,
        total_lessons,
        total_exams: examsCount || 0,
        unique_students,
      });

      // === RECENT COURSES ===
      const { data: recentCoursesData } = await supabase
        .from('academy_courses')
        .select('id, title, slug, cover_image, level, price_amount, price_type, is_published, is_featured, enrolled_count, created_at, instructor')
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentCourses(recentCoursesData || []);

      // === RECENT ENROLLMENTS ===
      const { data: recentEnrollmentsData } = await supabase
        .from('academy_enrollments')
        .select(`
          id,
          user_id,
          course_id,
          status,
          progress,
          enrolled_at,
          amount_paid,
          payment_status,
          profiles:user_id (full_name, email),
          courses:course_id (title, slug)
        `)
        .order('enrolled_at', { ascending: false })
        .limit(5);

      const transformedEnrollments: RecentEnrollment[] = (recentEnrollmentsData || []).map((item: any) => ({
        id: item.id,
        user_id: item.user_id,
        course_id: item.course_id,
        user_name: item.profiles?.full_name || 'Unknown User',
        user_email: item.profiles?.email || '',
        course_title: item.courses?.title || 'Unknown Course',
        course_slug: item.courses?.slug || '',
        status: item.status,
        progress: item.progress || 0,
        enrolled_at: item.enrolled_at,
        amount_paid: item.amount_paid || 0,
        payment_status: item.payment_status || 'pending',
      }));

      setRecentEnrollments(transformedEnrollments);

      // === RECENT CERTIFICATES ===
      const { data: recentCertificatesData } = await supabase
        .from('academy_certificates')
        .select(`
          id,
          user_id,
          course_id,
          certificate_number,
          issued_at,
          verification_url,
          profiles:user_id (full_name, email),
          courses:course_id (title)
        `)
        .order('issued_at', { ascending: false })
        .limit(5);

      const transformedCertificates: RecentCertificate[] = (recentCertificatesData || []).map((item: any) => ({
        id: item.id,
        user_id: item.user_id,
        course_id: item.course_id,
        user_name: item.profiles?.full_name || 'Unknown User',
        user_email: item.profiles?.email || '',
        course_title: item.courses?.title || 'Unknown Course',
        certificate_number: item.certificate_number,
        issued_at: item.issued_at,
        verification_url: item.verification_url,
      }));

      setRecentCertificates(transformedCertificates);

      // === CHART DATA ===
      // Get last 6 months of enrollment data
      const months = [];
      const enrollments = [];
      const revenue = [];

      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        
        months.push(date.toLocaleString('default', { month: 'short' }));

        const { count } = await supabase
          .from('academy_enrollments')
          .select('*', { count: 'exact', head: true })
          .gte('enrolled_at', monthStart.toISOString())
          .lte('enrolled_at', monthEnd.toISOString());

        enrollments.push(count || 0);

        const { data: monthRevenue } = await supabase
          .from('academy_enrollments')
          .select('amount_paid')
          .eq('payment_status', 'paid')
          .gte('enrolled_at', monthStart.toISOString())
          .lte('enrolled_at', monthEnd.toISOString());

        const total = monthRevenue?.reduce((sum, e) => sum + (e.amount_paid || 0), 0) || 0;
        revenue.push(total);
      }

      setChartData({
        labels: months,
        enrollments,
        revenue,
      });

    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      addError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError]);

  useEffect(() => {
    if (isAdmin) {
      fetchDashboardData();
    }
  }, [isAdmin, fetchDashboardData]);

  // ============================================
  // GET TIME AGO
  // ============================================

  const getTimeAgo = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      active: { className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', label: 'Active' },
      completed: { className: 'bg-blue-500/10 text-blue-500 border-blue-500/20', label: 'Completed' },
      expired: { className: 'bg-rose-500/10 text-rose-500 border-rose-500/20', label: 'Expired' },
      dropped: { className: 'bg-muted/10 text-muted-foreground border-border/20', label: 'Dropped' },
    };
    const variant = variants[status] || variants.dropped;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  const getLevelBadge = (level: string) => {
    const colors: Record<string, string> = {
      beginner: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      intermediate: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      advanced: 'bg-red-500/10 text-red-500 border-red-500/20',
    };
    const className = colors[level.toLowerCase()] || 'bg-muted/10 text-muted-foreground border-border/20';
    return (
      <Badge className={className}>
        {level.charAt(0).toUpperCase() + level.slice(1)}
      </Badge>
    );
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
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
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
              Academy Dashboard
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Overview of your academy's performance and metrics
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchDashboardData();
                addSuccess('Dashboard refreshed');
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
            <Link href="/admin/academy/new">
              <Button className="gap-2 shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" />
                New Course
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <StatCard
            title="Total Courses"
            value={stats.total_courses}
            icon={<BookOpen className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
            href="/admin/academy/courses"
          />
          <StatCard
            title="Published"
            value={stats.published_courses}
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
            subValue={`${stats.draft_courses} drafts`}
            href="/admin/academy/courses?status=published"
          />
          <StatCard
            title="Enrollments"
            value={stats.total_enrollments}
            icon={<Users className="h-5 w-5 text-purple-500" />}
            color="bg-purple-500/10"
            subValue={`${stats.active_enrollments} active`}
            href="/admin/academy/enrollments"
          />
          <StatCard
            title="Students"
            value={stats.unique_students}
            icon={<User className="h-5 w-5 text-cyan-500" />}
            color="bg-cyan-500/10"
            href="/admin/academy/enrollments"
          />
          <StatCard
            title="Revenue"
            value={formatCurrency(stats.total_revenue, 'USD')}
            icon={<DollarSign className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
            subValue={`${formatCurrency(stats.monthly_revenue, 'USD')} this month`}
            href="/admin/academy/revenue"
          />
          <StatCard
            title="Certificates"
            value={stats.total_certificates}
            icon={<Award className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
            href="/admin/academy/certificates"
          />
          <StatCard
            title="Rating"
            value={stats.avg_rating.toFixed(1)}
            icon={<Star className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
          />
          <StatCard
            title="Views"
            value={stats.total_views}
            icon={<Eye className="h-5 w-5 text-rose-500" />}
            color="bg-rose-500/10"
          />
        </div>
      )}

      {/* Quick Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-3 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                <GraduationCap className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Lessons</p>
                <p className="font-bold">{stats.total_lessons}</p>
              </div>
            </div>
          </Card>
          <Card className="p-3 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-purple-500/10 flex items-center justify-center">
                <FileText className="h-4 w-4 text-purple-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Exams</p>
                <p className="font-bold">{stats.total_exams}</p>
              </div>
            </div>
          </Card>
          <Card className="p-3 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Completed</p>
                <p className="font-bold">{stats.completed_enrollments}</p>
              </div>
            </div>
          </Card>
          <Card className="p-3 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center">
                <Crown className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Featured</p>
                <p className="font-bold">{stats.featured_courses}</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Charts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-2 p-4 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Monthly Performance</h3>
              <p className="text-xs text-muted-foreground">Enrollments & Revenue trends</p>
            </div>
            <Badge variant="outline" className="text-xs">
              Last 6 months
            </Badge>
          </div>
          {chartData && (
            <div className="space-y-4">
              {/* Enrollments Chart */}
              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>Enrollments</span>
                  <span>Total: {chartData.enrollments.reduce((a, b) => a + b, 0)}</span>
                </div>
                <div className="flex items-end gap-2 h-24">
                  {chartData.enrollments.map((value, index) => {
                    const max = Math.max(...chartData.enrollments, 1);
                    const height = (value / max) * 100;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full bg-primary/20 rounded-t transition-all hover:bg-primary/40"
                          style={{ height: `${Math.max(height, 4)}%` }}
                        />
                        <span className="text-[10px] text-muted-foreground">
                          {chartData.labels[index]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator />

              {/* Revenue Chart */}
              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>Revenue</span>
                  <span>Total: {formatCurrency(chartData.revenue.reduce((a, b) => a + b, 0), 'USD')}</span>
                </div>
                <div className="flex items-end gap-2 h-24">
                  {chartData.revenue.map((value, index) => {
                    const max = Math.max(...chartData.revenue, 1);
                    const height = (value / max) * 100;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full bg-emerald-500/20 rounded-t transition-all hover:bg-emerald-500/40"
                          style={{ height: `${Math.max(height, 4)}%` }}
                        />
                        <span className="text-[10px] text-muted-foreground">
                          {chartData.labels[index]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Quick Actions */}
        <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
          <h3 className="font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <Link href="/admin/academy/new">
              <Button className="w-full justify-start gap-2" variant="outline">
                <Plus className="h-4 w-4" />
                Create New Course
              </Button>
            </Link>
            <Link href="/admin/academy/enrollments/new">
              <Button className="w-full justify-start gap-2" variant="outline">
                <Users className="h-4 w-4" />
                Enroll Student
              </Button>
            </Link>
            <Link href="/admin/academy/certificates">
              <Button className="w-full justify-start gap-2" variant="outline">
                <Award className="h-4 w-4" />
                Issue Certificate
              </Button>
            </Link>
            <Link href="/admin/academy/courses">
              <Button className="w-full justify-start gap-2" variant="outline">
                <BookOpen className="h-4 w-4" />
                Manage Courses
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="courses">Recent Courses</TabsTrigger>
          <TabsTrigger value="enrollments">Recent Enrollments</TabsTrigger>
          <TabsTrigger value="certificates">Recent Certificates</TabsTrigger>
        </TabsList>

        {/* Recent Courses */}
        <TabsContent value="courses" className="mt-4">
          <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
            {recentCourses.length > 0 ? (
              <div className="divide-y divide-border/30">
                {recentCourses.map((course) => (
                  <div key={course.id} className="flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors">
                    <div className="w-16 h-16 rounded-lg bg-muted/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {course.cover_image ? (
                        <img src={course.cover_image} alt={course.title} className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="h-6 w-6 text-muted-foreground/30" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/academy/${course.id}/edit`} className="font-medium hover:text-primary transition-colors">
                          {course.title}
                        </Link>
                        {course.is_featured && <Crown className="h-3.5 w-3.5 text-amber-500" />}
                        {!course.is_published && (
                          <Badge variant="secondary" className="text-[10px]">Draft</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        {getLevelBadge(course.level)}
                        <span className="text-xs text-muted-foreground">
                          {course.price_type === 'free' ? 'Free' : formatCurrency(course.price_amount, 'USD')}
                        </span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{course.enrolled_count} enrolled</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{getTimeAgo(course.created_at)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Link href={`/academy/${course.slug}`} target="_blank">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/admin/academy/${course.id}/edit`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">No courses yet</p>
              </div>
            )}
            <div className="p-3 border-t border-border/30 bg-muted/10 text-center">
              <Link href="/admin/academy/courses" className="text-sm text-primary hover:underline">
                View all courses →
              </Link>
            </div>
          </Card>
        </TabsContent>

        {/* Recent Enrollments */}
        <TabsContent value="enrollments" className="mt-4">
          <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
            {recentEnrollments.length > 0 ? (
              <div className="divide-y divide-border/30">
                {recentEnrollments.map((enrollment) => (
                  <div key={enrollment.id} className="flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium flex-shrink-0">
                      {getInitials(enrollment.user_name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{enrollment.user_name}</span>
                        {getStatusBadge(enrollment.status)}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                        <span>{enrollment.course_title}</span>
                        <span>•</span>
                        <span>Progress: {enrollment.progress}%</span>
                        <span>•</span>
                        <span>{getTimeAgo(enrollment.enrolled_at)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(enrollment.amount_paid, 'USD')}
                      </p>
                      <p className="text-[10px] text-muted-foreground">{enrollment.payment_status}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">No enrollments yet</p>
              </div>
            )}
            <div className="p-3 border-t border-border/30 bg-muted/10 text-center">
              <Link href="/admin/academy/enrollments" className="text-sm text-primary hover:underline">
                View all enrollments →
              </Link>
            </div>
          </Card>
        </TabsContent>

        {/* Recent Certificates */}
        <TabsContent value="certificates" className="mt-4">
          <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
            {recentCertificates.length > 0 ? (
              <div className="divide-y divide-border/30">
                {recentCertificates.map((certificate) => (
                  <div key={certificate.id} className="flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors">
                    <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 flex-shrink-0">
                      <Award className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{certificate.user_name}</span>
                        <Badge variant="outline" className="text-[10px] font-mono">
                          {certificate.certificate_number}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                        <span>{certificate.course_title}</span>
                        <span>•</span>
                        <span>{getTimeAgo(certificate.issued_at)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                        onClick={() => {
                          navigator.clipboard.writeText(certificate.verification_url || '');
                          addSuccess('Verification link copied');
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Link href={`/academy/certificate/verify/${certificate.certificate_number}`} target="_blank">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">No certificates issued yet</p>
              </div>
            )}
            <div className="p-3 border-t border-border/30 bg-muted/10 text-center">
              <Link href="/admin/academy/certificates" className="text-sm text-primary hover:underline">
                View all certificates →
              </Link>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Bottom Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Target className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Published Rate</p>
                <p className="text-lg font-bold">
                  {stats.total_courses > 0 ? Math.round((stats.published_courses / stats.total_courses) * 100) : 0}%
                </p>
                <Progress 
                  value={stats.total_courses > 0 ? (stats.published_courses / stats.total_courses) * 100 : 0} 
                  className="h-1.5 w-32" 
                />
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <Activity className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Active Students</p>
                <p className="text-lg font-bold">{stats.active_enrollments}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.total_enrollments > 0 ? Math.round((stats.active_enrollments / stats.total_enrollments) * 100) : 0}% of total
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                <AwardIcon className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Completion Rate</p>
                <p className="text-lg font-bold">
                  {stats.total_enrollments > 0 ? Math.round((stats.completed_enrollments / stats.total_enrollments) * 100) : 0}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {stats.completed_enrollments} completed
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}