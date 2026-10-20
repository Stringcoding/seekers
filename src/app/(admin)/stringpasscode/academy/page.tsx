'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  BookOpen,
  Target,
  Award,
  Clock,
  Calendar,
  Download,
  Printer,
  RefreshCw,
  Loader2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Eye,
  Star,
  Crown,
  Trophy,
  Medal,
  Gem,
  Diamond,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Plus,
  Minus,
  LayoutGrid,
  List,
  FileText,
  FileSpreadsheet,
  Settings,
  Tag,
  Filter,
  X,
  Search,
  AlertCircle,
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
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  DollarSign,
  Clock as ClockIcon,
  Calendar as CalendarIcon,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  ShoppingBag,
  Wallet,
  Receipt,
  Lock,
  Shield,
  Sparkles as SparklesIcon,
  Crown as CrownIcon,
  Zap as ZapIcon,
  Play,
  Video,
  FileText as FileTextIcon,
  Archive,
  PlusCircle,
  Settings as SettingsIcon,
  Globe,
  MapPin,
  Phone,
  Mail,
  MessageSquare,
  ExternalLink,
  Copy,
  Check,
  Trash2,
  Edit,
  MoreHorizontal,
  MoreVertical as MoreVerticalIcon,
  RefreshCw as RefreshCwIcon,
  Search as SearchIcon,
  Filter as FilterIcon,
  Sliders,
  Menu,
  Home,
  LayoutDashboard,
  FolderTree,
  FileCode,
  FileJson,
  FileSpreadsheet as FileSpreadsheetIcon,
  FileText as FileTextIcon2,
  FileVideo,
  FileAudio,
  FileImage,
  FileArchive as FileArchiveIcon,
  FileKey,
  FileLock as FileLockIcon,
  HelpCircle,
  AlertTriangle as AlertTriangleIcon,
  CheckCircle2 as CheckCircle2Icon,
  XCircle,
  Circle,
  FilterX,
  DollarSign as DollarSignIcon,
  Shield as ShieldIcon,
  CreditCard as CreditCardIcon,
  ShoppingBag as ShoppingBagIcon,
  Loader2 as Loader2Icon,
  RefreshCw as RefreshCwIcon2,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ExternalLink as ExternalLinkIcon,
  Mail as MailIcon,
  MessageSquare as MessageSquareIcon,
  Globe as GlobeIcon,
  MapPin as MapPinIcon,
  Phone as PhoneIcon,
  User,
  Settings as SettingsIcon2,
  Bookmark,
  Tag as TagIcon,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet as FileSpreadsheetIcon2,
  Printer as PrinterIcon,
  Send,
  Archive as ArchiveIcon,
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
  List as ListIcon,
  ListOrdered,
  Quote,
  Code,
  Link as LinkIcon,
  Image,
  Video as VideoIcon,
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
  FileText as FileTextIcon3,
  FileSpreadsheet as FileSpreadsheetIcon3,
  Image as ImageIcon,
  Video as VideoIcon2,
  Music as MusicIcon,
  FileArchive as FileArchiveIcon2,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT (Stable - outside component)
// =============================================

const supabase = createClient();

// =============================================
// TYPES
// =============================================

interface DashboardStats {
  total_courses: number;
  published_courses: number;
  draft_courses: number;
  featured_courses: number;
  total_students: number;
  active_students: number;
  new_students_this_month: number;
  total_enrollments: number;
  active_enrollments: number;
  completed_enrollments: number;
  total_revenue: number;
  revenue_this_month: number;
  revenue_growth: number;
  total_paid_enrollments: number;
  total_assessments: number;
  total_attempts: number;
  pass_rate: number;
  total_certificates: number;
  active_certificates: number;
  total_lessons: number;
  published_lessons: number;
}

interface RecentActivity {
  id: string;
  type: 'enrollment' | 'completion' | 'purchase' | 'assessment' | 'certificate';
  user_name: string;
  user_email: string;
  resource_title: string;
  created_at: string;
  amount?: number;
  currency?: string;
}

interface QuickAction {
  icon: any;
  label: string;
  href: string;
  color: string;
}

// =============================================
// CONSTANTS
// =============================================

const QUICK_ACTIONS: QuickAction[] = [
  {
    icon: PlusCircle,
    label: 'New Course',
    href: '/stringpasscode/academy/courses/new',
    color: 'bg-primary/10 text-primary hover:bg-primary/20',
  },
  {
    icon: Target,
    label: 'New Assessment',
    href: '/stringpasscode/academy/assessments/new',
    color: 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20',
  },
  {
    icon: Play,
    label: 'New Lesson',
    href: '/stringpasscode/academy/lessons/new',
    color: 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20',
  },
  {
    icon: FileText,
    label: 'New Module',
    href: '/stringpasscode/academy/modules/new',
    color: 'bg-purple-500/10 text-purple-500 hover:bg-purple-500/20',
  },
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
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatNumber = (num: number) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

const getTimeAgo = (dateString: string) => {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminAcademyContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();

  // State
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showActivityDialog, setShowActivityDialog] = useState(false);

  // ============================================
  // FETCH DATA (Defined with useCallback)
  // ============================================

  const fetchDashboard = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoading(true);

    try {
      // 1. Course stats
      const { data: coursesData } = await supabase
        .from('academy_courses')
        .select('status, is_featured');

      const total_courses = coursesData?.length || 0;
      const published_courses = coursesData?.filter(c => c.status === 'published').length || 0;
      const draft_courses = coursesData?.filter(c => c.status === 'draft').length || 0;
      const featured_courses = coursesData?.filter(c => c.is_featured).length || 0;

      // 2. Student stats
      const { count: totalStudents } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      const { data: activeUsers } = await supabase
        .from('profiles')
        .select('id')
        .eq('is_active', true);

      const oneMonthAgo = new Date();
      oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
      const { data: newStudents } = await supabase
        .from('profiles')
        .select('created_at')
        .gt('created_at', oneMonthAgo.toISOString());

      // 3. Enrollment stats
      const { data: enrollmentsData } = await supabase
        .from('academy_course_enrollments')
        .select('status, payment_status, amount_paid, created_at');

      const total_enrollments = enrollmentsData?.length || 0;
      const active_enrollments = enrollmentsData?.filter(e => e.status === 'active').length || 0;
      const completed_enrollments = enrollmentsData?.filter(e => e.status === 'completed').length || 0;

      // 4. Revenue stats
      const paidEnrollments = enrollmentsData?.filter(e => e.payment_status === 'paid') || [];
      const total_revenue = paidEnrollments.reduce((sum, e) => sum + (e.amount_paid || 0), 0);
      
      const revenueThisMonth = paidEnrollments
        .filter(e => new Date(e.created_at) > oneMonthAgo)
        .reduce((sum, e) => sum + (e.amount_paid || 0), 0);

      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      const revenueLastMonth = paidEnrollments
        .filter(e => new Date(e.created_at) > lastMonth && new Date(e.created_at) <= oneMonthAgo)
        .reduce((sum, e) => sum + (e.amount_paid || 0), 0);

      const revenue_growth = revenueLastMonth > 0 
        ? ((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100 
        : 0;

      const total_paid_enrollments = paidEnrollments.length;

      // 5. Assessment stats
      const { data: assessmentsData } = await supabase
        .from('academy_exams')
        .select('status');

      const total_assessments = assessmentsData?.length || 0;

      const { data: attemptsData } = await supabase
        .from('academy_exam_attempts')
        .select('status');

      const total_attempts = attemptsData?.length || 0;

      const { data: resultsData } = await supabase
        .from('academy_assessment_results')
        .select('passed');

      const totalResults = resultsData?.length || 0;
      const passedResults = resultsData?.filter(r => r.passed).length || 0;
      const pass_rate = totalResults > 0 ? Math.round((passedResults / totalResults) * 100) : 0;

      // 6. Certificate stats
      const { data: certificatesData } = await supabase
        .from('academy_credentials')
        .select('status');

      const total_certificates = certificatesData?.length || 0;
      const active_certificates = certificatesData?.filter(c => c.status === 'active').length || 0;

      // 7. Lesson stats
      const { data: lessonsData } = await supabase
        .from('academy_lessons')
        .select('status');

      const total_lessons = lessonsData?.length || 0;
      const published_lessons = lessonsData?.filter(l => l.status === 'published').length || 0;

      setStats({
        total_courses,
        published_courses,
        draft_courses,
        featured_courses,
        total_students: totalStudents || 0,
        active_students: activeUsers?.length || 0,
        new_students_this_month: newStudents?.length || 0,
        total_enrollments,
        active_enrollments,
        completed_enrollments,
        total_revenue,
        revenue_this_month: revenueThisMonth,
        revenue_growth,
        total_paid_enrollments,
        total_assessments,
        total_attempts,
        pass_rate,
        total_certificates,
        active_certificates,
        total_lessons,
        published_lessons,
      });

      // 8. Recent activity
      const activities: RecentActivity[] = [];

      // Recent enrollments
      const { data: recentEnrollments } = await supabase
        .from('academy_course_enrollments')
        .select(`
          id,
          created_at,
          profiles!user_id (
            full_name,
            email
          ),
          academy_courses!course_id (
            title
          )
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      recentEnrollments?.forEach((e: any) => {
        activities.push({
          id: e.id,
          type: 'enrollment',
          user_name: e.profiles?.full_name || 'Unknown User',
          user_email: e.profiles?.email || '',
          resource_title: e.academy_courses?.title || 'Unknown Course',
          created_at: e.created_at,
        });
      });

      // Recent purchases
      const { data: recentPurchases } = await supabase
        .from('academy_purchases')
        .select(`
          id,
          created_at,
          amount,
          currency,
          profiles!user_id (
            full_name,
            email
          ),
          academy_products!product_id (
            name
          )
        `)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(5);

      recentPurchases?.forEach((p: any) => {
        activities.push({
          id: p.id,
          type: 'purchase',
          user_name: p.profiles?.full_name || 'Unknown User',
          user_email: p.profiles?.email || '',
          resource_title: p.academy_products?.name || 'Unknown Product',
          created_at: p.created_at,
          amount: p.amount,
          currency: p.currency,
        });
      });

      // Recent certificate issuances
      const { data: recentCertificates } = await supabase
        .from('academy_credentials')
        .select(`
          id,
          issued_at,
          title,
          profiles!user_id (
            full_name,
            email
          )
        `)
        .eq('status', 'active')
        .order('issued_at', { ascending: false })
        .limit(5);

      recentCertificates?.forEach((c: any) => {
        activities.push({
          id: c.id,
          type: 'certificate',
          user_name: c.profiles?.full_name || 'Unknown User',
          user_email: c.profiles?.email || '',
          resource_title: c.title,
          created_at: c.issued_at,
        });
      });

      // Recent assessment completions
      const { data: recentResults } = await supabase
        .from('academy_assessment_results')
        .select(`
          id,
          created_at,
          percentage,
          passed,
          profiles!user_id (
            full_name,
            email
          ),
          academy_exams!exam_id (
            title
          )
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      recentResults?.forEach((r: any) => {
        activities.push({
          id: r.id,
          type: 'assessment',
          user_name: r.profiles?.full_name || 'Unknown User',
          user_email: r.profiles?.email || '',
          resource_title: r.academy_exams?.title || 'Unknown Assessment',
          created_at: r.created_at,
        });
      });

      // Sort by date and take top 10
      activities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setRecentActivity(activities.slice(0, 10));

    } catch (error: any) {
      console.error('Error fetching dashboard:', error);
      addError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, addError]);

  // ============================================
  // EFFECTS
  // ============================================

  // Check admin access
  useEffect(() => {
    if (!isAdmin) {
      router.push('/');
    }
  }, [isAdmin, router]);

  // ✅ FIXED: Use ref to track initial load
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (isAdmin && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      fetchDashboard();
    }
  }, [isAdmin, fetchDashboard]);

  // ============================================
  // ACCESS DENIED
  // ============================================

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">You don&apos;t have permission to access the admin panel.</p>
          <Button onClick={() => router.push('/')} className="rounded-xl">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AdminAcademySkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-150 h-75 bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-100 h-100 bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-75 h-75 bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Academy Dashboard</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Manage your academy, courses, assessments, and students
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  fetchDashboard();
                  addSuccess('Dashboard refreshed');
                }}
                className="gap-2 rounded-xl"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
              <Link href="/stringpasscode/academy/analytics">
                <Button variant="outline" size="sm" className="gap-2 rounded-xl">
                  <BarChart3 className="h-4 w-4" />
                  Analytics
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <StatCard
              label="Total Courses"
              value={stats.total_courses}
              icon={BookOpen}
              color="primary"
              subtext={`${stats.published_courses} published`}
            />
            <StatCard
              label="Total Students"
              value={stats.total_students}
              icon={Users}
              color="blue"
              subtext={`+${stats.new_students_this_month} this month`}
            />
            <StatCard
              label="Enrollments"
              value={stats.total_enrollments}
              icon={Target}
              color="emerald"
              subtext={`${stats.active_enrollments} active`}
            />
            <StatCard
              label="Total Revenue"
              value={formatCurrency(stats.total_revenue)}
              icon={DollarSign}
              color="amber"
              subtext={stats.revenue_growth !== 0 ? `${stats.revenue_growth > 0 ? '+' : ''}${stats.revenue_growth.toFixed(1)}% growth` : 'No growth data'}
              trend={stats.revenue_growth}
            />
            <StatCard
              label="Assessments"
              value={stats.total_assessments}
              icon={TargetIcon}
              color="purple"
              subtext={`${stats.total_attempts} attempts`}
            />
            <StatCard
              label="Pass Rate"
              value={`${stats.pass_rate}%`}
              icon={Award}
              color="emerald"
              subtext={`${stats.total_certificates} certificates`}
            />
            <StatCard
              label="Lessons"
              value={stats.total_lessons}
              icon={Play}
              color="blue"
              subtext={`${stats.published_lessons} published`}
            />
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="container mx-auto px-4 pb-6 max-w-7xl">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map((action) => (
            <Link key={action.href} href={action.href}>
              <Card className={cn(
                "p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl transition-all cursor-pointer",
                "hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 hover:scale-[1.02]"
              )}>
                <div className="flex items-center gap-3">
                  <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center", action.color)}>
                    <action.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{action.label}</p>
                    <p className="text-xs text-muted-foreground">Click to create</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Recent Activity
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowActivityDialog(true)}
            className="text-xs"
          >
            View all
            <ArrowUpRight className="h-3 w-3 ml-1" />
          </Button>
        </div>

        <div className="space-y-2">
          {recentActivity.slice(0, 5).map((activity) => (
            <ActivityItem key={activity.id} activity={activity} />
          ))}
          {recentActivity.length === 0 && (
            <Card className="p-8 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <p className="text-muted-foreground">No recent activity</p>
            </Card>
          )}
        </div>
      </div>

      {/* Activity Dialog */}
      <Dialog open={showActivityDialog} onOpenChange={setShowActivityDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Activity className="h-5 w-5 text-primary" />
              All Recent Activity
            </DialogTitle>
            <DialogDescription>
              Latest actions across your academy
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            {recentActivity.length > 0 ? (
              recentActivity.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} detailed />
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No activity to show
              </p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowActivityDialog(false)} className="rounded-xl">
              Close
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

function StatCard({ label, value, icon: Icon, color = 'primary', subtext, trend }: any) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  };

  const colorClass = colorClasses[color] || colorClasses.primary;

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-start justify-between">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClass)}>
          <Icon className="h-4 w-4" />
        </div>
        {trend !== undefined && trend !== 0 && (
          <div className={cn(
            "flex items-center gap-0.5 text-xs font-medium",
            trend > 0 ? "text-emerald-500" : "text-rose-500"
          )}>
            {trend > 0 ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            <span>{Math.abs(trend).toFixed(1)}%</span>
          </div>
        )}
      </div>
      <div className="mt-2">
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        {subtext && (
          <p className="text-xs text-muted-foreground mt-0.5">{subtext}</p>
        )}
      </div>
    </Card>
  );
}

function ActivityItem({ activity, detailed = false }: { activity: RecentActivity; detailed?: boolean }) {
  const getIcon = () => {
    switch (activity.type) {
      case 'enrollment':
        return <Users className="h-4 w-4 text-blue-500" />;
      case 'purchase':
        return <DollarSign className="h-4 w-4 text-amber-500" />;
      case 'certificate':
        return <Award className="h-4 w-4 text-purple-500" />;
      case 'assessment':
        return <Target className="h-4 w-4 text-emerald-500" />;
      case 'completion':
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      default:
        return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTypeLabel = () => {
    switch (activity.type) {
      case 'enrollment':
        return 'Enrolled in';
      case 'purchase':
        return 'Purchased';
      case 'certificate':
        return 'Earned certificate';
      case 'assessment':
        return 'Completed assessment';
      case 'completion':
        return 'Completed';
      default:
        return 'Activity';
    }
  };

  return (
    <div className={cn(
      "flex items-center gap-4 p-3 rounded-xl transition-all",
      detailed ? "bg-muted/10 border border-border/30" : "hover:bg-muted/10"
    )}>
      <div className="h-9 w-9 rounded-full bg-muted/20 flex items-center justify-center flex-shrink-0">
        {getIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm truncate">{activity.user_name}</span>
          <span className="text-xs text-muted-foreground hidden sm:inline">{activity.user_email}</span>
          <span className="text-xs text-muted-foreground">{getTypeLabel()}</span>
          <span className="font-medium text-sm truncate">{activity.resource_title}</span>
          {activity.amount && (
            <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
              {formatCurrency(activity.amount, activity.currency)}
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          {formatDate(activity.created_at)}
          <span className="ml-2 text-muted-foreground/50">•</span>
          <span className="ml-2 text-muted-foreground/70">{getTimeAgo(activity.created_at)}</span>
        </p>
      </div>
    </div>
  );
}

function AdminAcademySkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-24 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mt-6">
          {[...Array(7)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <Skeleton className="h-8 w-32 mb-4" />
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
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

export default function AdminAcademyPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin academy page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminAcademyContent />
    </ErrorBoundary>
  );
}