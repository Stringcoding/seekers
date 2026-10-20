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
  AlertTriangle,
  CreditCard,
  ShoppingBag,
  Wallet,
  Receipt,
  Lock,
  Shield,
  Sparkles as SparklesIcon,
  Crown as CrownIcon,
  Zap as ZapIcon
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
// SUPABASE CLIENT - Stable reference outside component
// =============================================

const supabase = createClient();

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
  revenue_last_month: number;
  revenue_growth: number;
  total_paid_enrollments: number;
  total_free_enrollments: number;
  avg_order_value: number;
  highest_revenue_day: number;
  highest_revenue_date: string | null;
  
  // Payment methods
  payment_methods: Record<string, number>;
  
  // Skills
  total_skills: number;
  verified_skills: number;
  avg_skills_per_user: number;
  
  // Practice
  total_practice_sessions: number;
  avg_practice_score: number;
}

interface DailyRevenue {
  date: string;
  revenue: number;
  enrollments: number;
  paid_enrollments: number;
  free_enrollments: number;
  avg_order_value: number;
}

interface RevenueByCourse {
  course_id: string;
  course_title: string;
  revenue: number;
  enrollments: number;
  paid_enrollments: number;
}

interface RevenueByMonth {
  month: string;
  revenue: number;
  enrollments: number;
}

interface PaymentStats {
  total_transactions: number;
  successful_transactions: number;
  failed_transactions: number;
  refunded_transactions: number;
  success_rate: number;
  average_transaction_value: number;
  total_refunded_amount: number;
}

interface PaymentMethodStats {
  method: string;
  count: number;
  amount: number;
  percentage: number;
}

// Extended types for Supabase responses
interface EnrollmentWithMetadata {
  status: string;
  enrolled_at: string;
  amount_paid: number;
  payment_status: string;
  course_id: string;
  metadata?: Record<string, any>;
}

interface PurchaseWithMetadata {
  status: string;
  amount: number;
  created_at: string;
  metadata?: Record<string, any>;
}

interface PracticeSession {
  score: number;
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

const formatFullDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const formatNumber = (num: number) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

const getDateRange = (period: string) => {
  const now = new Date();
  let startDate = new Date();

  switch (period) {
    case '7d':
      startDate.setDate(now.getDate() - 7);
      break;
    case '30d':
      startDate.setDate(now.getDate() - 30);
      break;
    case '90d':
      startDate.setDate(now.getDate() - 90);
      break;
    case '1y':
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    case 'all':
    default:
      startDate = new Date(0);
      break;
  }

  return { startDate, endDate: now };
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminAnalyticsContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();

  // State
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [dailyRevenue, setDailyRevenue] = useState<DailyRevenue[]>([]);
  const [revenueByCourse, setRevenueByCourse] = useState<RevenueByCourse[]>([]);
  const [revenueByMonth, setRevenueByMonth] = useState<RevenueByMonth[]>([]);
  const [paymentStats, setPaymentStats] = useState<PaymentStats | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [timePeriod, setTimePeriod] = useState('30d');
  const [isExporting, setIsExporting] = useState(false);
  const [showRevenueDetails, setShowRevenueDetails] = useState(false);

  // ============================================
  // FETCH DATA - Single effect with Promise.all
  // ============================================
  //
  // IMPORTANT:
  // The component already starts with isLoading = true
  // so we don't need to set it again in the effect.

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    const fetchAnalytics = async () => {
      try {
        const { startDate, endDate } = getDateRange(timePeriod);
        const startDateStr = startDate.toISOString();
        const endDateStr = endDate.toISOString();

        // ========================================
        // FETCH ALL DATA IN PARALLEL
        // ========================================

        const [
          coursesResult,
          totalStudentsResult,
          activeUsersResult,
          enrollmentsResult,
          newStudentsResult,
          assessmentsResult,
          attemptsResult,
          resultsResult,
          certificatesResult,
          courseRevenueResult,
          purchasesResult,
          skillsResult,
          practiceResult
        ] = await Promise.all([
          // 1. Course stats
          supabase
            .from('academy_courses')
            .select('status, is_featured'),

          // 2. Total students
          supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true }),

          // 3. Active users
          supabase
            .from('profiles')
            .select('id')
            .eq('is_active', true),

          // 4. Enrollments
          supabase
            .from('academy_course_enrollments')
            .select('status, enrolled_at, amount_paid, payment_status, course_id')
            .gte('enrolled_at', startDateStr),

          // 5. New students
          (() => {
            const oneMonthAgo = new Date();
            oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
            return supabase
              .from('profiles')
              .select('created_at')
              .gt('created_at', oneMonthAgo.toISOString());
          })(),

          // 6. Assessments
          supabase
            .from('academy_exams')
            .select('status'),

          // 7. Attempts
          supabase
            .from('academy_exam_attempts')
            .select('status')
            .gte('started_at', startDateStr),

          // 8. Results
          supabase
            .from('academy_assessment_results')
            .select('passed, percentage')
            .gte('created_at', startDateStr),

          // 9. Certificates
          supabase
            .from('academy_credentials')
            .select('status'),

          // 10. Course revenue
          supabase
            .from('academy_course_enrollments')
            .select(`
              course_id,
              amount_paid,
              payment_status,
              academy_courses!inner (
                title
              )
            `)
            .eq('payment_status', 'paid')
            .gte('enrolled_at', startDateStr),

          // 11. Purchases
          supabase
            .from('academy_purchases')
            .select('status, amount, created_at')
            .gte('created_at', startDateStr),

          // 12. Skills
          supabase
            .from('academy_user_skills')
            .select('*'),

          // 13. Practice sessions
          supabase
            .from('academy_practice_sessions')
            .select('score')
            .gte('started_at', startDateStr)
        ]);

        if (cancelled) return;

        // ========================================
        // PROCESS DATA
        // ========================================

        // 1. Course stats
        const coursesData = coursesResult.data || [];
        const total_courses = coursesData.length;
        const published_courses = coursesData.filter(c => c.status === 'published').length;
        const draft_courses = coursesData.filter(c => c.status === 'draft').length;
        const archived_courses = coursesData.filter(c => c.status === 'archived').length;
        const featured_courses = coursesData.filter(c => c.is_featured).length;

        // 2. Student stats
        const totalStudents = totalStudentsResult.count || 0;
        const activeStudents = activeUsersResult.data?.length || 0;

        // 3. New students
        const newStudents = newStudentsResult.data || [];
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        const newStudentsThisMonth = newStudents.length;
        const newStudentsThisWeek = newStudents.filter(s => 
          new Date(s.created_at) > oneWeekAgo
        ).length;

        // 4. Enrollment stats
        const enrollmentsData = enrollmentsResult.data || [];
        const total_enrollments = enrollmentsData.length;
        const active_enrollments = enrollmentsData.filter(e => e.status === 'active').length;
        const completed_enrollments = enrollmentsData.filter(e => e.status === 'completed').length;
        const expired_enrollments = enrollmentsData.filter(e => e.status === 'expired').length;
        const dropped_enrollments = enrollmentsData.filter(e => e.status === 'dropped').length;

        // 5. Assessment stats
        const assessmentsData = assessmentsResult.data || [];
        const total_assessments = assessmentsData.length;
        const published_assessments = assessmentsData.filter(a => a.status === 'published').length;

        const attemptsData = attemptsResult.data || [];
        const total_attempts = attemptsData.length;
        const completed_attempts = attemptsData.filter(a => a.status === 'graded').length;

        // 6. Results stats
        const resultsData = resultsResult.data || [];
        const totalResults = resultsData.length;
        const passedResults = resultsData.filter(r => r.passed).length;
        const failedResults = totalResults - passedResults;
        const avgScore = totalResults > 0 
          ? Math.round(resultsData.reduce((sum, r) => sum + (r.percentage || 0), 0) / totalResults)
          : 0;
        const passRate = totalResults > 0 ? Math.round((passedResults / totalResults) * 100) : 0;

        // 7. Certificate stats
        const certificatesData = certificatesResult.data || [];
        const total_certificates = certificatesData.length;
        const active_certificates = certificatesData.filter(c => c.status === 'active').length;
        const expired_certificates = certificatesData.filter(c => c.status === 'expired').length;

        // 8. REVENUE STATS
        const paidEnrollments = enrollmentsData.filter(e => e.payment_status === 'paid');
        const freeEnrollments = enrollmentsData.filter(e => e.payment_status !== 'paid' || e.amount_paid === 0);

        const total_revenue = paidEnrollments.reduce((sum, e) => sum + (e.amount_paid || 0), 0);
        
        const oneMonthAgo = new Date();
        oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
        const revenueThisMonth = paidEnrollments
          .filter(e => new Date(e.enrolled_at) > oneMonthAgo)
          .reduce((sum, e) => sum + (e.amount_paid || 0), 0);

        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
        const revenueThisYear = paidEnrollments
          .filter(e => new Date(e.enrolled_at) > oneYearAgo)
          .reduce((sum, e) => sum + (e.amount_paid || 0), 0);

        // Revenue last month
        const lastMonthStart = new Date();
        lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
        lastMonthStart.setDate(1);
        const lastMonthEnd = new Date();
        lastMonthEnd.setDate(0);

        const revenueLastMonth = paidEnrollments
          .filter(e => {
            const date = new Date(e.enrolled_at);
            return date >= lastMonthStart && date <= lastMonthEnd;
          })
          .reduce((sum, e) => sum + (e.amount_paid || 0), 0);

        const revenueGrowth = revenueLastMonth > 0 
          ? ((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100 
          : 0;

        const total_paid_enrollments = paidEnrollments.length;
        const total_free_enrollments = freeEnrollments.length;
        const avg_order_value = total_paid_enrollments > 0 ? total_revenue / total_paid_enrollments : 0;

        // Highest revenue day
        const revenueByDay = new Map<string, number>();
        paidEnrollments.forEach(e => {
          const key = new Date(e.enrolled_at).toISOString().split('T')[0];
          revenueByDay.set(key, (revenueByDay.get(key) || 0) + (e.amount_paid || 0));
        });

        let highestRevenueDay = 0;
        let highestRevenueDate = null;
        for (const [date, amount] of revenueByDay) {
          if (amount > highestRevenueDay) {
            highestRevenueDay = amount;
            highestRevenueDate = date;
          }
        }

        // 9. Payment methods (from metadata - safe access)
        const paymentMethodsMap: Record<string, number> = {};
        paidEnrollments.forEach((e: any) => {
          const method = e.metadata?.payment_method || 'Credit Card';
          paymentMethodsMap[method] = (paymentMethodsMap[method] || 0) + 1;
        });

        // 10. Daily revenue
        const dailyMap = new Map<string, DailyRevenue>();
        
        for (let i = 0; i < 30; i++) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const key = d.toISOString().split('T')[0];
          dailyMap.set(key, {
            date: key,
            revenue: 0,
            enrollments: 0,
            paid_enrollments: 0,
            free_enrollments: 0,
            avg_order_value: 0,
          });
        }

        enrollmentsData.forEach(e => {
          const key = new Date(e.enrolled_at).toISOString().split('T')[0];
          const stat = dailyMap.get(key);
          if (stat) {
            stat.enrollments++;
            if (e.payment_status === 'paid') {
              stat.paid_enrollments++;
              stat.revenue += e.amount_paid || 0;
            } else {
              stat.free_enrollments++;
            }
          }
        });

        dailyMap.forEach(stat => {
          stat.avg_order_value = stat.paid_enrollments > 0 ? stat.revenue / stat.paid_enrollments : 0;
        });

        setDailyRevenue(Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)));

        // 11. Revenue by course
        const courseRevenueData = courseRevenueResult.data || [];
        const courseRevenueMap = new Map<string, { title: string; revenue: number; enrollments: number; paid: number }>();
        courseRevenueData.forEach((e: any) => {
          const courseId = e.course_id;
          const title = e.academy_courses?.title || 'Unknown';
          if (!courseRevenueMap.has(courseId)) {
            courseRevenueMap.set(courseId, { title, revenue: 0, enrollments: 0, paid: 0 });
          }
          const stat = courseRevenueMap.get(courseId)!;
          stat.revenue += e.amount_paid || 0;
          stat.enrollments++;
          if (e.payment_status === 'paid') stat.paid++;
        });

        setRevenueByCourse(
          Array.from(courseRevenueMap.entries())
            .map(([course_id, data]) => ({
              course_id,
              course_title: data.title,
              revenue: data.revenue,
              enrollments: data.enrollments,
              paid_enrollments: data.paid,
            }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 10)
        );

        // 12. Revenue by month
        const monthlyMap = new Map<string, { revenue: number; enrollments: number }>();
        paidEnrollments.forEach(e => {
          const date = new Date(e.enrolled_at);
          const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          if (!monthlyMap.has(key)) {
            monthlyMap.set(key, { revenue: 0, enrollments: 0 });
          }
          const stat = monthlyMap.get(key)!;
          stat.revenue += e.amount_paid || 0;
          stat.enrollments++;
        });

        setRevenueByMonth(
          Array.from(monthlyMap.entries())
            .map(([month, data]) => ({
              month,
              revenue: data.revenue,
              enrollments: data.enrollments,
            }))
            .sort((a, b) => a.month.localeCompare(b.month))
        );

        // 13. Payment Stats
        const purchasesData = purchasesResult.data || [];
        const totalTransactions = purchasesData.length;
        const successfulTransactions = purchasesData.filter(p => p.status === 'completed').length;
        const failedTransactions = purchasesData.filter(p => p.status === 'failed').length;
        const refundedTransactions = purchasesData.filter(p => p.status === 'refunded').length;
        const successRate = totalTransactions > 0 ? (successfulTransactions / totalTransactions) * 100 : 0;
        const totalRefundedAmount = purchasesData
          .filter(p => p.status === 'refunded')
          .reduce((sum, p) => sum + (p.amount || 0), 0);

        const completedPurchases = purchasesData.filter(p => p.status === 'completed');
        const avgTransactionValue = completedPurchases.length > 0 
          ? completedPurchases.reduce((sum, p) => sum + (p.amount || 0), 0) / completedPurchases.length
          : 0;

        setPaymentStats({
          total_transactions: totalTransactions,
          successful_transactions: successfulTransactions,
          failed_transactions: failedTransactions,
          refunded_transactions: refundedTransactions,
          success_rate: Math.round(successRate),
          average_transaction_value: avgTransactionValue,
          total_refunded_amount: totalRefundedAmount,
        });

        // 14. Payment methods breakdown (from purchases metadata)
        const methodMap = new Map<string, { count: number; amount: number }>();
        purchasesData.filter(p => p.status === 'completed').forEach((p: any) => {
          const method = p.metadata?.payment_method || 'Lemon Squeezy';
          if (!methodMap.has(method)) {
            methodMap.set(method, { count: 0, amount: 0 });
          }
          const stat = methodMap.get(method)!;
          stat.count++;
          stat.amount += p.amount || 0;
        });

        const totalMethodAmount = Array.from(methodMap.values()).reduce((sum, m) => sum + m.amount, 0);
        setPaymentMethods(
          Array.from(methodMap.entries()).map(([method, data]) => ({
            method,
            count: data.count,
            amount: data.amount,
            percentage: totalMethodAmount > 0 ? (data.amount / totalMethodAmount) * 100 : 0,
          })).sort((a, b) => b.amount - a.amount)
        );

        // 15. Skills
        const skillsData = skillsResult.data || [];
        const total_skills = skillsData.length;
        const verified_skills = skillsData.filter(s => s.verification_status === 'verified' || s.verification_status === 'certified').length;
        const uniqueUsers = new Set(skillsData.map(s => s.user_id));
        const avg_skills_per_user = uniqueUsers.size > 0 ? Math.round(total_skills / uniqueUsers.size) : 0;

        // 16. Practice stats
        const practiceData = practiceResult.data || [];
        const total_practice_sessions = practiceData.length;
        const avg_practice_score = practiceData.length > 0
          ? Math.round(practiceData.reduce((sum, p) => sum + (p.score || 0), 0) / practiceData.length)
          : 0;

        // Set data
        setData({
          total_courses,
          published_courses,
          draft_courses,
          archived_courses,
          featured_courses,
          total_students: totalStudents,
          active_students: activeStudents,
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
          revenue_last_month: revenueLastMonth,
          revenue_growth: revenueGrowth,
          total_paid_enrollments,
          total_free_enrollments,
          avg_order_value,
          highest_revenue_day: highestRevenueDay,
          highest_revenue_date: highestRevenueDate,
          payment_methods: paymentMethodsMap,
          total_skills,
          verified_skills,
          avg_skills_per_user,
          total_practice_sessions,
          avg_practice_score,
        });

      } catch (error: any) {
        if (!cancelled) {
          console.error('Error fetching analytics:', error);
          addError('Failed to load analytics data');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchAnalytics();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, addError, timePeriod]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleRefresh = () => {
    setIsLoading(true);
    // The effect will re-run with the same timePeriod
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Create CSV data with all metrics including payment analytics
      const rows = [
        ['Metric', 'Value'],
        ['--- ACADEMY OVERVIEW ---', ''],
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
        ['--- ASSESSMENTS ---', ''],
        ['Total Assessments', data?.total_assessments || 0],
        ['Published Assessments', data?.published_assessments || 0],
        ['Total Attempts', data?.total_attempts || 0],
        ['Completed Attempts', data?.completed_attempts || 0],
        ['Passed Attempts', data?.passed_attempts || 0],
        ['Failed Attempts', data?.failed_attempts || 0],
        ['Average Score', `${data?.avg_score || 0}%`],
        ['Pass Rate', `${data?.pass_rate || 0}%`],
        ['--- CERTIFICATES ---', ''],
        ['Total Certificates', data?.total_certificates || 0],
        ['Active Certificates', data?.active_certificates || 0],
        ['Expired Certificates', data?.expired_certificates || 0],
        ['--- REVENUE & PAYMENTS ---', ''],
        ['Total Revenue', formatCurrency(data?.total_revenue || 0)],
        ['Revenue (This Month)', formatCurrency(data?.revenue_this_month || 0)],
        ['Revenue (This Year)', formatCurrency(data?.revenue_this_year || 0)],
        ['Revenue (Last Month)', formatCurrency(data?.revenue_last_month || 0)],
        ['Revenue Growth', `${data?.revenue_growth?.toFixed(1) || 0}%`],
        ['Total Paid Enrollments', data?.total_paid_enrollments || 0],
        ['Total Free Enrollments', data?.total_free_enrollments || 0],
        ['Average Order Value', formatCurrency(data?.avg_order_value || 0)],
        ['Highest Revenue Day', formatCurrency(data?.highest_revenue_day || 0)],
        ['Highest Revenue Date', data?.highest_revenue_date || 'N/A'],
        ['--- TRANSACTIONS ---', ''],
        ['Total Transactions', paymentStats?.total_transactions || 0],
        ['Successful Transactions', paymentStats?.successful_transactions || 0],
        ['Failed Transactions', paymentStats?.failed_transactions || 0],
        ['Refunded Transactions', paymentStats?.refunded_transactions || 0],
        ['Success Rate', `${paymentStats?.success_rate || 0}%`],
        ['Average Transaction Value', formatCurrency(paymentStats?.average_transaction_value || 0)],
        ['Total Refunded Amount', formatCurrency(paymentStats?.total_refunded_amount || 0)],
        ['--- SKILLS ---', ''],
        ['Total Skills', data?.total_skills || 0],
        ['Verified Skills', data?.verified_skills || 0],
        ['Avg Skills/User', data?.avg_skills_per_user || 0],
        ['--- PRACTICE ---', ''],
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
          <p className="text-muted-foreground">You don&apo;t have permission to view analytics.</p>
          <Button onClick={() => router.push('/stringpasscode/academy')} className="rounded-xl">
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
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-150 h-75 bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-100 h-100 bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-75 h-75 bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Academy Analytics</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Performance metrics, revenue insights, and payment analytics
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Select value={timePeriod} onValueChange={setTimePeriod}>
                <SelectTrigger className="w-37.5 h-10 rounded-xl border-border/60 bg-background/50">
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
                onClick={handleRefresh}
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
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowRevenueDetails(true)}
                className="gap-2 rounded-xl text-amber-500 border-amber-500/30 hover:bg-amber-500/10"
              >
                <DollarSign className="h-4 w-4" />
                Revenue Details
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      {data && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            <StatCard
              label="Total Revenue"
              value={formatCurrency(data.total_revenue)}
              icon={DollarSign}
              color="amber"
              change={data.revenue_this_month}
              changeLabel="this month"
              isCurrency
            />
            <StatCard
              label="Paid Enrollments"
              value={data.total_paid_enrollments}
              icon={CreditCard}
              color="emerald"
              change={data.revenue_growth?.toFixed(1) + '%'}
              changeLabel={data.revenue_growth >= 0 ? 'growth' : 'decline'}
            />
            <StatCard
              label="Avg Order Value"
              value={formatCurrency(data.avg_order_value)}
              icon={ShoppingBag}
              color="blue"
              isCurrency
            />
            <StatCard
              label="Free Enrollments"
              value={data.total_free_enrollments}
              icon={SparklesIcon}
              color="purple"
            />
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
              label="Pass Rate"
              value={`${data.pass_rate}%`}
              icon={Trophy}
              color="emerald"
              change={data.passed_attempts}
              changeLabel="passed"
            />
            <StatCard
              label="Certificates"
              value={data.total_certificates}
              icon={Award}
              color="purple"
              change={data.active_certificates}
              changeLabel="active"
            />
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Revenue Chart */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm">Daily Revenue</h3>
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                <DollarSign className="h-3 w-3 mr-1" />
                {dailyRevenue.reduce((sum, d) => sum + d.revenue, 0) > 0 
                  ? formatCurrency(dailyRevenue.reduce((sum, d) => sum + d.revenue, 0))
                  : 'No revenue'}
              </Badge>
            </div>
            <div className="h-64 flex items-end gap-1">
              {dailyRevenue.map((stat) => {
                const max = Math.max(...dailyRevenue.map(s => s.revenue), 1);
                const height = (stat.revenue / max) * 100;
                return (
                  <div key={stat.date} className="flex-1 flex flex-col items-center gap-1 group">
                    <div className="relative w-full flex flex-col items-center">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div 
                              className="w-full bg-linear-to-t from-amber-500/50 to-amber-500/80 rounded-t-sm hover:from-amber-500/70 hover:to-amber-500 transition-all cursor-pointer"
                              style={{ height: `${Math.max(height, 2)}px` }}
                            />
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="text-xs">
                              <p className="font-medium">{formatDate(stat.date)}</p>
                              <p className="text-amber-500 font-medium">Revenue: {formatCurrency(stat.revenue)}</p>
                              <p>Paid: {stat.paid_enrollments}</p>
                              <p>Free: {stat.free_enrollments}</p>
                              <p>Avg Order: {formatCurrency(stat.avg_order_value)}</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-center gap-6 mt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-amber-500/50" />
                Revenue
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-emerald-500/30" />
                Paid Enrollments
              </span>
            </div>
          </Card>

          {/* Revenue by Course */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm">Top Revenue Courses</h3>
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                {revenueByCourse.length} courses
              </Badge>
            </div>
            <div className="space-y-3">
              {revenueByCourse.slice(0, 5).map((course, index) => (
                <div key={course.course_id}>
                  <div className="flex justify-between text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-medium text-muted-foreground w-6">
                        #{index + 1}
                      </span>
                      <span className="truncate">{course.course_title}</span>
                    </div>
                    <span className="font-medium text-amber-500">
                      {formatCurrency(course.revenue)}
                    </span>
                  </div>
                  <div className="mt-1 h-2 bg-muted/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-linear-to-r from-amber-500 to-orange-500 rounded-full transition-all"
                      style={{ 
                        width: `${Math.min((course.revenue / (revenueByCourse[0]?.revenue || 1)) * 100, 100)}%` 
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-muted-foreground mt-0.5">
                    <span>{course.enrollments} enrollments</span>
                    <span>{course.paid_enrollments} paid</span>
                  </div>
                </div>
              ))}
              {revenueByCourse.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No course revenue data available
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* Payment Stats Section */}
        {paymentStats && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <PaymentStatCard
              label="Total Transactions"
              value={paymentStats.total_transactions}
              icon={Receipt}
              color="primary"
            />
            <PaymentStatCard
              label="Success Rate"
              value={`${paymentStats.success_rate}%`}
              icon={CheckCircle2}
              color="emerald"
              subtext={`${paymentStats.successful_transactions} successful`}
            />
            <PaymentStatCard
              label="Avg Transaction Value"
              value={formatCurrency(paymentStats.average_transaction_value)}
              icon={ShoppingBag}
              color="amber"
              isCurrency
            />
            <PaymentStatCard
              label="Refunded Amount"
              value={formatCurrency(paymentStats.total_refunded_amount)}
              icon={ArrowUpRight}
              color="rose"
              isCurrency
              subtext={`${paymentStats.refunded_transactions} refunds`}
            />
          </div>
        )}

        {/* Payment Methods */}
        {paymentMethods.length > 0 && (
          <Card className="mt-6 p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h3 className="font-semibold text-sm mb-4">Payment Methods</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paymentMethods.map((method) => (
                <div key={method.method} className="p-4 bg-muted/20 rounded-xl border border-border/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <CreditCard className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{method.method}</p>
                        <p className="text-xs text-muted-foreground">{method.count} transactions</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm text-amber-500">{formatCurrency(method.amount)}</p>
                      <p className="text-xs text-muted-foreground">{method.percentage.toFixed(1)}%</p>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-linear-to-r from-primary to-primary/60 rounded-full transition-all"
                      style={{ width: `${method.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Monthly Revenue Trend */}
        {revenueByMonth.length > 0 && (
          <Card className="mt-6 p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h3 className="font-semibold text-sm mb-4">Monthly Revenue Trend</h3>
            <div className="h-48 flex items-end gap-2">
              {revenueByMonth.map((month) => {
                const max = Math.max(...revenueByMonth.map(m => m.revenue), 1);
                const height = (month.revenue / max) * 100;
                return (
                  <div key={month.month} className="flex-1 flex flex-col items-center gap-1 group">
                    <div className="relative w-full flex flex-col items-center">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div 
                              className="w-full bg-linear-to-t from-emerald-500/50 to-emerald-500/80 rounded-t-sm hover:from-emerald-500/70 hover:to-emerald-500 transition-all cursor-pointer"
                              style={{ height: `${Math.max(height, 2)}px` }}
                            />
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="text-xs">
                              <p className="font-medium">{month.month}</p>
                              <p className="text-emerald-500 font-medium">Revenue: {formatCurrency(month.revenue)}</p>
                              <p>Enrollments: {month.enrollments}</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <span className="text-[8px] text-muted-foreground rotate-45 origin-left">
                      {month.month.slice(-2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Revenue Details Dialog */}
        <Dialog open={showRevenueDetails} onOpenChange={setShowRevenueDetails}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3 text-xl font-bold">
                <DollarSign className="h-5 w-5 text-amber-500" />
                Revenue Details
              </DialogTitle>
              <DialogDescription>
                Comprehensive revenue and payment analytics
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {data && (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                      <p className="text-xs text-muted-foreground">Total Revenue</p>
                      <p className="text-2xl font-bold text-amber-500">{formatCurrency(data.total_revenue)}</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                      <p className="text-xs text-muted-foreground">This Month</p>
                      <p className="text-xl font-bold">{formatCurrency(data.revenue_this_month)}</p>
                      <p className={cn(
                        "text-xs",
                        data.revenue_growth >= 0 ? "text-emerald-500" : "text-rose-500"
                      )}>
                        {data.revenue_growth >= 0 ? '↑' : '↓'} {Math.abs(data.revenue_growth).toFixed(1)}% from last month
                      </p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                      <p className="text-xs text-muted-foreground">This Year</p>
                      <p className="text-xl font-bold">{formatCurrency(data.revenue_this_year)}</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                      <p className="text-xs text-muted-foreground">Paid Enrollments</p>
                      <p className="text-xl font-bold">{data.total_paid_enrollments}</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                      <p className="text-xs text-muted-foreground">Free Enrollments</p>
                      <p className="text-xl font-bold">{data.total_free_enrollments}</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                      <p className="text-xs text-muted-foreground">Avg Order Value</p>
                      <p className="text-xl font-bold">{formatCurrency(data.avg_order_value)}</p>
                    </div>
                  </div>

                  {data.highest_revenue_date && (
                    <div className="p-4 bg-amber-500/5 rounded-xl border border-amber-500/20">
                      <p className="text-sm text-muted-foreground">🏆 Highest Revenue Day</p>
                      <p className="text-lg font-bold text-amber-500">
                        {formatCurrency(data.highest_revenue_day)} on {formatFullDate(data.highest_revenue_date)}
                      </p>
                    </div>
                  )}
                </>
              )}

              {paymentStats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-border/40">
                  <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                    <p className="text-xs text-muted-foreground">Success Rate</p>
                    <p className="text-lg font-bold text-emerald-500">{paymentStats.success_rate}%</p>
                  </div>
                  <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                    <p className="text-xs text-muted-foreground">Failed</p>
                    <p className="text-lg font-bold text-rose-500">{paymentStats.failed_transactions}</p>
                  </div>
                  <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                    <p className="text-xs text-muted-foreground">Refunded</p>
                    <p className="text-lg font-bold text-blue-500">{paymentStats.refunded_transactions}</p>
                  </div>
                  <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                    <p className="text-xs text-muted-foreground">Refunded Amount</p>
                    <p className="text-lg font-bold text-rose-500">{formatCurrency(paymentStats.total_refunded_amount)}</p>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button onClick={() => setShowRevenueDetails(false)} className="rounded-xl">
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple' | 'rose';
  change?: string | number;
  changeLabel?: string;
  isCurrency?: boolean;
}

function StatCard({ label, value, icon: Icon, color = 'primary', change, changeLabel, isCurrency }: StatCardProps) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
    rose: 'bg-rose-500/5 text-rose-500 border-rose-500/20',
  };

  const isPositive = change !== undefined && typeof change === 'string' 
    ? !change.startsWith('-') 
    : true;

  return (
    <Card className="p-3 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-2">
        <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shrink-0", colorClasses[color])}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold truncate">{value}</p>
          <p className="text-[8px] text-muted-foreground uppercase tracking-wider truncate">{label}</p>
          {change !== undefined && (
            <div className="flex items-center gap-1 mt-0.5">
              {isPositive ? (
                <TrendingUp className="h-2.5 w-2.5 text-emerald-500" />
              ) : (
                <TrendingDown className="h-2.5 w-2.5 text-rose-500" />
              )}
              <span className={cn(
                "text-[8px]",
                isPositive ? "text-emerald-500" : "text-rose-500"
              )}>
                {typeof change === 'string' ? change : formatNumber(change)}
                {changeLabel && ` ${changeLabel}`}
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

interface PaymentStatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple' | 'rose';
  subtext?: string;
  isCurrency?: boolean;
}

function PaymentStatCard({ label, value, icon: Icon, color = 'primary', subtext, isCurrency }: PaymentStatCardProps) {
  const colorClasses: Record<string, string> = {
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
        <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center", colorClasses[color])}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-medium">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
          {subtext && (
            <p className="text-[10px] text-muted-foreground">{subtext}</p>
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
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mt-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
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