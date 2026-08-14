'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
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
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface AnalyticsData {
  // Overview
  total_courses: number;
  published_courses: number;
  draft_courses: number;
  archived_courses: number;
  featured_courses: number;
  
  // Students
  total_students: number;
  active_students: number;
  new_students_this_month: number;
  new_students_this_week: number;
  
  // Enrollments
  total_enrollments: number;
  active_enrollments: number;
  completed_enrollments: number;
  expired_enrollments: number;
  dropped_enrollments: number;
  
  // Assessments
  total_assessments: number;
  published_assessments: number;
  total_attempts: number;
  completed_attempts: number;
  passed_attempts: number;
  failed_attempts: number;
  avg_score: number;
  pass_rate: number;
  
  // Certificates
  total_certificates: number;
  active_certificates: number;
  expired_certificates: number;
  
  // Revenue
  total_revenue: number;
  revenue_this_month: number;
  revenue_this_year: number;
  
  // Skills
  total_skills: number;
  verified_skills: number;
  avg_skills_per_user: number;
  
  // Practice
  total_practice_sessions: number;
  avg_practice_score: number;
}

interface DailyStat {
  date: string;
  enrollments: number;
  attempts: number;
  completions: number;
  revenue: number;
}

interface CoursePerformance {
  id: string;
  title: string;
  slug: string;
  enrollments: number;
  completion_rate: number;
  avg_score: number;
  certificates: number;
}

interface AssessmentPerformance {
  id: string;
  title: string;
  slug: string;
  attempts: number;
  pass_rate: number;
  avg_score: number;
  completions: number;
}

interface SkillDistribution {
  skill: string;
  count: number;
  avg_score: number;
}

interface StudentActivity {
  date: string;
  active_users: number;
  new_users: number;
}

// =============================================
// CONSTANTS
// =============================================

const TIME_PERIODS = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: '1y', label: 'Last Year' },
  { value: 'all', label: 'All Time' },
];

const CHART_COLORS = {
  primary: '#6366f1',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#ef4444',
  blue: '#3b82f6',
  purple: '#8b5cf6',
};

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
  });
};

const formatNumber = (num: number) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminAnalyticsContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const supabase = createClient();

  // State
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStat[]>([]);
  const [coursePerformance, setCoursePerformance] = useState<CoursePerformance[]>([]);
  const [assessmentPerformance, setAssessmentPerformance] = useState<AssessmentPerformance[]>([]);
  const [skillDistribution, setSkillDistribution] = useState<SkillDistribution[]>([]);
  const [studentActivity, setStudentActivity] = useState<StudentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [timePeriod, setTimePeriod] = useState('30d');
  const [isExporting, setIsExporting] = useState(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchAnalytics = useCallback(async () => {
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
      const archived_courses = coursesData?.filter(c => c.status === 'archived').length || 0;
      const featured_courses = coursesData?.filter(c => c.is_featured).length || 0;

      // 2. Student stats
      const { count: totalStudents } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      const { data: activeUsers } = await supabase
        .from('profiles')
        .select('id')
        .eq('is_active', true);

      // 3. Enrollment stats
      const { data: enrollmentsData } = await supabase
        .from('academy_course_enrollments')
        .select('status, enrolled_at, amount_paid, payment_status');

      const total_enrollments = enrollmentsData?.length || 0;
      const active_enrollments = enrollmentsData?.filter(e => e.status === 'active').length || 0;
      const completed_enrollments = enrollmentsData?.filter(e => e.status === 'completed').length || 0;
      const expired_enrollments = enrollmentsData?.filter(e => e.status === 'expired').length || 0;
      const dropped_enrollments = enrollmentsData?.filter(e => e.status === 'dropped').length || 0;

      // New students this month/week
      const oneMonthAgo = new Date();
      oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const { data: newStudents } = await supabase
        .from('profiles')
        .select('created_at')
        .gt('created_at', oneMonthAgo.toISOString());

      const newStudentsThisMonth = newStudents?.length || 0;
      const newStudentsThisWeek = newStudents?.filter(s => 
        new Date(s.created_at) > oneWeekAgo
      ).length || 0;

      // 4. Assessment stats
      const { data: assessmentsData } = await supabase
        .from('academy_exams')
        .select('status');

      const total_assessments = assessmentsData?.length || 0;
      const published_assessments = assessmentsData?.filter(a => a.status === 'published').length || 0;

      const { data: attemptsData } = await supabase
        .from('academy_exam_attempts')
        .select('status');

      const total_attempts = attemptsData?.length || 0;
      const completed_attempts = attemptsData?.filter(a => a.status === 'graded').length || 0;

      const { data: resultsData } = await supabase
        .from('academy_assessment_results')
        .select('passed, percentage');

      const totalResults = resultsData?.length || 0;
      const passedResults = resultsData?.filter(r => r.passed).length || 0;
      const failedResults = totalResults - passedResults;
      const avgScore = totalResults > 0 
        ? Math.round(resultsData?.reduce((sum, r) => sum + (r.percentage || 0), 0) / totalResults)
        : 0;
      const passRate = totalResults > 0 ? Math.round((passedResults / totalResults) * 100) : 0;

      // 5. Certificate stats
      const { data: certificatesData } = await supabase
        .from('academy_credentials')
        .select('status');

      const total_certificates = certificatesData?.length || 0;
      const active_certificates = certificatesData?.filter(c => c.status === 'active').length || 0;
      const expired_certificates = certificatesData?.filter(c => c.status === 'expired').length || 0;

      // 6. Revenue
      const total_revenue = enrollmentsData
        ?.filter(e => e.payment_status === 'paid')
        .reduce((sum, e) => sum + (e.amount_paid || 0), 0) || 0;

      const revenueThisMonth = enrollmentsData
        ?.filter(e => e.payment_status === 'paid' && new Date(e.enrolled_at) > oneMonthAgo)
        .reduce((sum, e) => sum + (e.amount_paid || 0), 0) || 0;

      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      const revenueThisYear = enrollmentsData
        ?.filter(e => e.payment_status === 'paid' && new Date(e.enrolled_at) > oneYearAgo)
        .reduce((sum, e) => sum + (e.amount_paid || 0), 0) || 0;

      // 7. Skills
      const { data: skillsData } = await supabase
        .from('academy_user_skills')
        .select('*');

      const total_skills = skillsData?.length || 0;
      const verified_skills = skillsData?.filter(s => s.verification_status === 'verified' || s.verification_status === 'certified').length || 0;
      const uniqueUsers = new Set(skillsData?.map(s => s.user_id) || []);
      const avg_skills_per_user = uniqueUsers.size > 0 ? Math.round(total_skills / uniqueUsers.size) : 0;

      // 8. Practice stats
      const { data: practiceData } = await supabase
        .from('academy_practice_sessions')
        .select('score');

      const total_practice_sessions = practiceData?.length || 0;
      const avg_practice_score = practiceData?.length > 0
        ? Math.round(practiceData.reduce((sum, p) => sum + (p.score || 0), 0) / practiceData.length)
        : 0;

      // 9. Daily stats (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const dateStr = thirtyDaysAgo.toISOString();

      const { data: dailyEnrollments } = await supabase
        .from('academy_course_enrollments')
        .select('enrolled_at, amount_paid, payment_status')
        .gt('enrolled_at', dateStr);

      const { data: dailyAttempts } = await supabase
        .from('academy_exam_attempts')
        .select('started_at, status')
        .gt('started_at', dateStr);

      const { data: dailyCompletions } = await supabase
        .from('academy_assessment_results')
        .select('created_at')
        .gt('created_at', dateStr);

      const dailyStatsMap = new Map<string, DailyStat>();
      
      for (let i = 0; i < 30; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        dailyStatsMap.set(key, {
          date: key,
          enrollments: 0,
          attempts: 0,
          completions: 0,
          revenue: 0,
        });
      }

      dailyEnrollments?.forEach(e => {
        const key = new Date(e.enrolled_at).toISOString().split('T')[0];
        const stat = dailyStatsMap.get(key);
        if (stat) {
          stat.enrollments++;
          if (e.payment_status === 'paid') {
            stat.revenue += e.amount_paid || 0;
          }
        }
      });

      dailyAttempts?.forEach(a => {
        const key = new Date(a.started_at).toISOString().split('T')[0];
        const stat = dailyStatsMap.get(key);
        if (stat) stat.attempts++;
      });

      dailyCompletions?.forEach(c => {
        const key = new Date(c.created_at).toISOString().split('T')[0];
        const stat = dailyStatsMap.get(key);
        if (stat) stat.completions++;
      });

      setDailyStats(Array.from(dailyStatsMap.values()).sort((a, b) => a.date.localeCompare(b.date)));

      // 10. Course performance
      const { data: coursePerfData } = await supabase
        .from('academy_courses')
        .select(`
          id,
          title,
          slug,
          academy_course_enrollments(count),
          academy_assessment_results(count),
          academy_assessment_results(percentage)
        `)
        .eq('status', 'published')
        .limit(10);

      const coursePerf = coursePerfData?.map((course: any) => {
        const results = course.academy_assessment_results || [];
        const avgScore = results.length > 0
          ? Math.round(results.reduce((sum: number, r: any) => sum + (r.percentage || 0), 0) / results.length)
          : 0;
        return {
          id: course.id,
          title: course.title,
          slug: course.slug,
          enrollments: course.academy_course_enrollments?.[0]?.count || 0,
          completion_rate: 0,
          avg_score: avgScore,
          certificates: 0,
        };
      }) || [];

      setCoursePerformance(coursePerf);

      // 11. Assessment performance
      const { data: assessmentPerfData } = await supabase
        .from('academy_exams')
        .select(`
          id,
          title,
          slug,
          academy_exam_attempts(count),
          academy_assessment_results(count),
          academy_assessment_results(passed, percentage)
        `)
        .eq('status', 'published')
        .limit(10);

      const assessmentPerf = assessmentPerfData?.map((exam: any) => {
        const results = exam.academy_assessment_results || [];
        const passed = results.filter((r: any) => r.passed).length;
        const avgScore = results.length > 0
          ? Math.round(results.reduce((sum: number, r: any) => sum + (r.percentage || 0), 0) / results.length)
          : 0;
        return {
          id: exam.id,
          title: exam.title,
          slug: exam.slug,
          attempts: exam.academy_exam_attempts?.[0]?.count || 0,
          pass_rate: results.length > 0 ? Math.round((passed / results.length) * 100) : 0,
          avg_score: avgScore,
          completions: results.length,
        };
      }) || [];

      setAssessmentPerformance(assessmentPerf);

      // 12. Skill distribution
      const { data: skillData } = await supabase
        .from('academy_user_skills')
        .select(`
          score,
          academy_skills!inner (
            name
          )
        `);

      const skillMap = new Map<string, { count: number; totalScore: number }>();
      skillData?.forEach((s: any) => {
        const name = s.academy_skills?.name || 'Unknown';
        if (!skillMap.has(name)) {
          skillMap.set(name, { count: 0, totalScore: 0 });
        }
        const current = skillMap.get(name)!;
        current.count++;
        current.totalScore += s.score || 0;
      });

      const skillDist = Array.from(skillMap.entries()).map(([name, data]) => ({
        skill: name,
        count: data.count,
        avg_score: Math.round(data.totalScore / data.count),
      })).sort((a, b) => b.count - a.count);

      setSkillDistribution(skillDist);

      // 13. Student activity
      const { data: activityData } = await supabase
        .from('user_activity')
        .select('created_at, user_id')
        .gt('created_at', dateStr);

      const activityMap = new Map<string, { users: Set<string>; newUsers: number }>();
      
      for (let i = 0; i < 30; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        activityMap.set(key, { users: new Set(), newUsers: 0 });
      }

      // For simplicity, we'll use enrollments as activity proxy
      dailyEnrollments?.forEach(e => {
        const key = new Date(e.enrolled_at).toISOString().split('T')[0];
        const stat = activityMap.get(key);
        if (stat) {
          stat.users.add(e.user_id);
          stat.newUsers++;
        }
      });

      const studentActivityData = Array.from(activityMap.entries()).map(([date, data]) => ({
        date,
        active_users: data.users.size,
        new_users: data.newUsers,
      })).sort((a, b) => a.date.localeCompare(b.date));

      setStudentActivity(studentActivityData);

      // Set data
      setData({
        total_courses,
        published_courses,
        draft_courses,
        archived_courses,
        featured_courses,
        total_students: totalStudents || 0,
        active_students: activeUsers?.length || 0,
        new_students_this_month: newStudentsThisMonth,
        new_students_this_week: newStudentsThisWeek,
        total_enrollments,
        active_enrollments,
        completed_enrollments,
        expired_enrollments,
        dropped_enrollments,
        total_assessments,
        published_assessments,
        total_attempts,
        completed_attempts,
        passed_attempts: passedResults,
        failed_attempts: failedResults,
        avg_score: avgScore,
        pass_rate: passRate,
        total_certificates,
        active_certificates,
        expired_certificates,
        total_revenue,
        revenue_this_month: revenueThisMonth,
        revenue_this_year: revenueThisYear,
        total_skills,
        verified_skills,
        avg_skills_per_user,
        total_practice_sessions,
        avg_practice_score,
      });

    } catch (error: any) {
      console.error('Error fetching analytics:', error);
      addError('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, supabase, addError]);

  useEffect(() => {
    if (isAdmin) {
      fetchAnalytics();
    }
  }, [isAdmin, fetchAnalytics]);

  // ============================================
  // EXPORT
  // ============================================

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Create CSV data
      const rows = [
        ['Metric', 'Value'],
        ['Total Courses', data?.total_courses || 0],
        ['Published Courses', data?.published_courses || 0],
        ['Draft Courses', data?.draft_courses || 0],
        ['Archived Courses', data?.archived_courses || 0],
        ['Featured Courses', data?.featured_courses || 0],
        ['Total Students', data?.total_students || 0],
        ['Active Students', data?.active_students || 0],
        ['New Students (Month)', data?.new_students_this_month || 0],
        ['New Students (Week)', data?.new_students_this_week || 0],
        ['Total Enrollments', data?.total_enrollments || 0],
        ['Active Enrollments', data?.active_enrollments || 0],
        ['Completed Enrollments', data?.completed_enrollments || 0],
        ['Expired Enrollments', data?.expired_enrollments || 0],
        ['Dropped Enrollments', data?.dropped_enrollments || 0],
        ['Total Assessments', data?.total_assessments || 0],
        ['Published Assessments', data?.published_assessments || 0],
        ['Total Attempts', data?.total_attempts || 0],
        ['Completed Attempts', data?.completed_attempts || 0],
        ['Passed Attempts', data?.passed_attempts || 0],
        ['Failed Attempts', data?.failed_attempts || 0],
        ['Average Score', `${data?.avg_score || 0}%`],
        ['Pass Rate', `${data?.pass_rate || 0}%`],
        ['Total Certificates', data?.total_certificates || 0],
        ['Active Certificates', data?.active_certificates || 0],
        ['Expired Certificates', data?.expired_certificates || 0],
        ['Total Revenue', formatCurrency(data?.total_revenue || 0)],
        ['Revenue (Month)', formatCurrency(data?.revenue_this_month || 0)],
        ['Revenue (Year)', formatCurrency(data?.revenue_this_year || 0)],
        ['Total Skills', data?.total_skills || 0],
        ['Verified Skills', data?.verified_skills || 0],
        ['Avg Skills/User', data?.avg_skills_per_user || 0],
        ['Total Practice Sessions', data?.total_practice_sessions || 0],
        ['Avg Practice Score', `${data?.avg_practice_score || 0}%`],
      ];

      const csv = rows.map(row => row.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `academy-analytics-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      
      addSuccess('Analytics exported successfully');

    } catch (error) {
      console.error('Error exporting analytics:', error);
      addError('Failed to export analytics');
    } finally {
      setIsExporting(false);
    }
  };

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
          <p className="text-muted-foreground">You don't have permission to view analytics.</p>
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
    return <AdminAnalyticsSkeleton />;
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
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Academy Analytics</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Performance metrics and insights for your academy
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Select value={timePeriod} onValueChange={setTimePeriod}>
                <SelectTrigger className="w-[150px] h-10 rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Time Period" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_PERIODS.map((period) => (
                    <SelectItem key={period.value} value={period.value}>
                      {period.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  fetchAnalytics();
                  addSuccess('Data refreshed');
                }}
                className="gap-2 rounded-xl"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                disabled={isExporting}
                className="gap-2 rounded-xl"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      {data && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <StatCard
              label="Total Courses"
              value={data.total_courses}
              icon={BookOpen}
              color="primary"
              change={data.published_courses}
              changeLabel="published"
            />
            <StatCard
              label="Students"
              value={data.total_students}
              icon={Users}
              color="blue"
              change={data.new_students_this_month}
              changeLabel="new this month"
            />
            <StatCard
              label="Enrollments"
              value={data.total_enrollments}
              icon={Target}
              color="emerald"
              change={data.active_enrollments}
              changeLabel="active"
            />
            <StatCard
              label="Assessments"
              value={data.total_assessments}
              icon={Brain}
              color="purple"
              change={data.published_assessments}
              changeLabel="published"
            />
            <StatCard
              label="Pass Rate"
              value={`${data.pass_rate}%`}
              icon={Trophy}
              color="amber"
              change={data.passed_attempts}
              changeLabel="passed"
            />
            <StatCard
              label="Certificates"
              value={data.total_certificates}
              icon={Award}
              color="emerald"
              change={data.active_certificates}
              changeLabel="active"
            />
            <StatCard
              label="Revenue"
              value={formatCurrency(data.total_revenue)}
              icon={DollarSign}
              color="amber"
              change={data.revenue_this_month}
              changeLabel="this month"
              isCurrency
            />
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Activity */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h3 className="font-semibold text-sm mb-4">Daily Activity</h3>
            <div className="h-64 flex items-end gap-1">
              {dailyStats.map((stat, index) => {
                const max = Math.max(
                  ...dailyStats.map(s => Math.max(s.enrollments, s.attempts, s.completions))
                );
                const height = max > 0 ? (stat.enrollments / max) * 100 : 0;
                return (
                  <div key={stat.date} className="flex-1 flex flex-col items-center gap-1 group">
                    <div className="relative w-full flex flex-col items-center">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div 
                              className="w-full bg-primary/20 rounded-t-sm hover:bg-primary/30 transition-all cursor-pointer"
                              style={{ height: `${Math.max(height, 2)}px` }}
                            />
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="text-xs">
                              <p className="font-medium">{formatDate(stat.date)}</p>
                              <p>Enrollments: {stat.enrollments}</p>
                              <p>Attempts: {stat.attempts}</p>
                              <p>Completions: {stat.completions}</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-center gap-4 mt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-primary/20" />
                Activity
              </span>
            </div>
          </Card>

          {/* Skill Distribution */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h3 className="font-semibold text-sm mb-4">Skill Distribution</h3>
            <div className="space-y-3">
              {skillDistribution.slice(0, 6).map((skill) => (
                <div key={skill.skill}>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{skill.skill}</span>
                    <span className="font-medium">{skill.count} users</span>
                  </div>
                  <div className="mt-1 h-2 bg-muted/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-full transition-all"
                      style={{ width: `${Math.min((skill.count / (skillDistribution[0]?.count || 1)) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
              {skillDistribution.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">No skills data available</p>
              )}
            </div>
          </Card>
        </div>

        {/* Course Performance */}
        <Card className="mt-6 p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
          <h3 className="font-semibold text-sm mb-4">Top Performing Courses</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Course</th>
                  <th className="text-right py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Enrollments</th>
                  <th className="text-right py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Avg Score</th>
                  <th className="text-right py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Certificates</th>
                </tr>
              </thead>
              <tbody>
                {coursePerformance.map((course) => (
                  <tr key={course.id} className="border-b border-border/30 hover:bg-muted/10 transition-colors">
                    <td className="py-3">
                      <Link href={`/admin/academy/courses/${course.id}`} className="hover:text-primary transition-colors">
                        {course.title}
                      </Link>
                    </td>
                    <td className="py-3 text-right">{course.enrollments}</td>
                    <td className="py-3 text-right">
                      <span className={cn(
                        "font-medium",
                        course.avg_score >= 80 ? "text-emerald-500" :
                        course.avg_score >= 60 ? "text-amber-500" :
                        "text-rose-500"
                      )}>
                        {course.avg_score}%
                      </span>
                    </td>
                    <td className="py-3 text-right">{course.certificates}</td>
                  </tr>
                ))}
                {coursePerformance.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-muted-foreground">No course data available</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Assessment Performance */}
        <Card className="mt-6 p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
          <h3 className="font-semibold text-sm mb-4">Assessment Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Assessment</th>
                  <th className="text-right py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Attempts</th>
                  <th className="text-right py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pass Rate</th>
                  <th className="text-right py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Avg Score</th>
                </tr>
              </thead>
              <tbody>
                {assessmentPerformance.map((assessment) => (
                  <tr key={assessment.id} className="border-b border-border/30 hover:bg-muted/10 transition-colors">
                    <td className="py-3">
                      <Link href={`/admin/academy/assessments/${assessment.id}`} className="hover:text-primary transition-colors">
                        {assessment.title}
                      </Link>
                    </td>
                    <td className="py-3 text-right">{assessment.attempts}</td>
                    <td className="py-3 text-right">
                      <span className={cn(
                        "font-medium",
                        assessment.pass_rate >= 70 ? "text-emerald-500" :
                        assessment.pass_rate >= 50 ? "text-amber-500" :
                        "text-rose-500"
                      )}>
                        {assessment.pass_rate}%
                      </span>
                    </td>
                    <td className="py-3 text-right">{assessment.avg_score}%</td>
                  </tr>
                ))}
                {assessmentPerformance.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-muted-foreground">No assessment data available</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Student Activity Chart */}
        <Card className="mt-6 p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
          <h3 className="font-semibold text-sm mb-4">Student Activity</h3>
          <div className="h-48 flex items-end gap-1">
            {studentActivity.map((day) => {
              const max = Math.max(...studentActivity.map(d => d.active_users));
              const height = max > 0 ? (day.active_users / max) * 100 : 0;
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="relative w-full flex flex-col items-center">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div 
                            className="w-full bg-emerald-500/30 rounded-t-sm hover:bg-emerald-500/50 transition-all cursor-pointer"
                            style={{ height: `${Math.max(height, 2)}px` }}
                          />
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-xs">
                            <p className="font-medium">{formatDate(day.date)}</p>
                            <p>Active: {day.active_users}</p>
                            <p>New: {day.new_users}</p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-center gap-4 mt-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-emerald-500/30" />
              Active Students
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

function StatCard({ label, value, icon: Icon, color = 'primary', change, changeLabel, isCurrency }: any) {
  const colorClasses = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  };

  const isPositive = change && !isCurrency ? change > 0 : true;

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClasses[color])}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-lg font-bold truncate">{value}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider truncate">{label}</p>
          {change !== undefined && (
            <div className="flex items-center gap-1 mt-0.5">
              {isPositive ? (
                <TrendingUp className="h-3 w-3 text-emerald-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-rose-500" />
              )}
              <span className={cn(
                "text-[10px]",
                isPositive ? "text-emerald-500" : "text-rose-500"
              )}>
                {changeLabel || change}
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function AdminAnalyticsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-24 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mt-6">
          {[...Array(7)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
        <div className="mt-6">
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminAnalyticsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin analytics page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminAnalyticsContent />
    </ErrorBoundary>
  );
}