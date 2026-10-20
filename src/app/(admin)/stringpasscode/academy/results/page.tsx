'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  BarChart3,
  CheckCircle2,
  Target,
  Clock,
  Download,
  RefreshCw,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Eye,
  LayoutGrid,
  List,
  FileText,
  X,
  Search,
  AlertCircle,
  List as ListIcon,
  DollarSign,
  Lock,
  XCircle,
  Circle,
  ChevronUp,
  MoreVertical,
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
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

interface Result {
  id: string;
  attempt_id: string;
  user_id: string;
  exam_id: string;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  skipped_answers: number;
  total_points: number;
  earned_points: number;
  percentage: number;
  passed: boolean;
  time_spent_seconds: number;
  skill_scores: Record<string, number>;
  created_at: string;
  user: {
    id: string;
    full_name: string;
    email: string;
    avatar_url: string | null;
  };
  exam: {
    id: string;
    title: string;
    slug: string;
    assessment_type: string;
    passing_percentage: number;
    question_count: number;
    duration_minutes: number;
    is_paid: boolean;
    price: number;
    currency: string;
    course: {
      id: string;
      title: string;
      slug: string;
    } | null;
  };
  attempt: {
    id: string;
    attempt_number: number;
    started_at: string;
    submitted_at: string;
  };
  credential?: {
    id: string;
    credential_number: string;
    issued_at: string;
  };
  purchase?: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    created_at: string;
  };
}

interface Stats {
  total: number;
  passed: number;
  failed: number;
  avg_score: number;
  pass_rate: number;
  total_time: number;
  avg_time: number;
  total_points: number;
  avg_points: number;
  total_paid_results: number;
  total_free_results: number;
  revenue_from_paid: number;
}

// =============================================
// CONSTANTS
// =============================================

const TYPE_CONFIG: Record<string, { label: string; emoji: string; color: string }> = {
  practice: {
    label: 'Practice',
    emoji: '📝',
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  course: {
    label: 'Course Assessment',
    emoji: '📚',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  professional: {
    label: 'Professional',
    emoji: '🏆',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  certification: {
    label: 'Certification',
    emoji: '🎓',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
};

const PAYMENT_STATUS_CONFIG = {
  paid: {
    label: 'Paid',
    icon: CheckCircle2,
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  free: {
    label: 'Free',
    icon: Circle,
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  premium: {
    label: 'Premium',
    icon: Lock,
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'score_high', label: 'Highest Score' },
  { value: 'score_low', label: 'Lowest Score' },
  { value: 'time', label: 'Fastest Completion' },
];

const ITEMS_PER_PAGE = 12;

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

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
};

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { isAdmin } = useAuth();

  // State
  const [results, setResults] = useState<Result[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams?.get('status') || 'all');
  const [examFilter, setExamFilter] = useState(searchParams?.get('exam') || 'all');
  const [paymentFilter, setPaymentFilter] = useState(searchParams?.get('payment') || 'all');
  const [sortBy, setSortBy] = useState(searchParams?.get('sort') || 'newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [exams, setExams] = useState<{ id: string; title: string; assessment_type: string }[]>([]);
  const [selectedResult, setSelectedResult] = useState<Result | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showStatsDialog, setShowStatsDialog] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [isExporting, setIsExporting] = useState(false);
  const [selectedResults, setSelectedResults] = useState<Set<string>>(new Set());

  // ============================================
  // TRACK FILTER CHANGES WITHOUT EFFECT
  // ============================================

  const prevFilterKeyRef = useRef<string>('');

  const currentFilterKey = useMemo(() => {
    return JSON.stringify({
      searchQuery,
      statusFilter,
      examFilter,
      paymentFilter,
      sortBy,
    });
  }, [searchQuery, statusFilter, examFilter, paymentFilter, sortBy]);

  // ============================================
  // FETCH DATA (Defined with useCallback)
  // ============================================

  const fetchResults = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoading(true);

    try {
      let query = supabase
        .from('academy_assessment_results')
        .select(`
          *,
          profiles!user_id (
            id,
            full_name,
            email,
            avatar_url
          ),
          academy_exams!exam_id (
            id,
            title,
            slug,
            assessment_type,
            passing_percentage,
            question_count,
            duration_minutes,
            is_paid,
            price,
            currency,
            academy_courses!left (
              id,
              title,
              slug
            )
          ),
          academy_exam_attempts!attempt_id (
            id,
            attempt_number,
            started_at,
            submitted_at
          ),
          academy_credentials!user_id (
            id,
            credential_number,
            issued_at
          ),
          academy_purchases!user_id (
            id,
            amount,
            currency,
            status,
            created_at
          )
        `, { count: 'exact' });

      if (searchQuery) {
        const queryText = searchQuery.toLowerCase();
        query = query.or(
          `profiles.full_name.ilike.%${queryText}%,` +
          `profiles.email.ilike.%${queryText}%,` +
          `academy_exams.title.ilike.%${queryText}%`
        );
      }

      if (statusFilter !== 'all') {
        query = query.eq('passed', statusFilter === 'passed');
      }

      if (examFilter !== 'all') {
        query = query.eq('exam_id', examFilter);
      }

      if (paymentFilter !== 'all') {
        if (paymentFilter === 'paid') {
          query = query.not('academy_purchases.amount', 'is', null);
        } else if (paymentFilter === 'free') {
          query = query.is('academy_purchases.amount', null);
        }
      }

      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        case 'score_high':
          query = query.order('percentage', { ascending: false });
          break;
        case 'score_low':
          query = query.order('percentage', { ascending: true });
          break;
        case 'time':
          query = query.order('time_spent_seconds', { ascending: true });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      const processedResults = data?.map((result: any) => {
        let purchase = null;
        if (result.academy_purchases && result.academy_purchases.length > 0) {
          purchase = result.academy_purchases[0];
        }

        let credential = null;
        if (result.academy_credentials && result.academy_credentials.length > 0) {
          credential = result.academy_credentials[0];
        }

        return {
          ...result,
          user: result.profiles || { id: result.user_id, full_name: 'Unknown', email: 'unknown@email.com' },
          exam: {
            ...result.academy_exams,
            course: result.academy_exams?.academy_courses || null,
          },
          attempt: result.academy_exam_attempts || { id: result.attempt_id, attempt_number: 1 },
          credential: credential,
          purchase: purchase,
        };
      }) || [];

      setResults(processedResults);
      setTotalCount(count || 0);

    } catch (error: any) {
      console.error('Error fetching results:', error);
      addError('Failed to load results');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, addError, searchQuery, statusFilter, examFilter, paymentFilter, sortBy, currentPage]);

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('academy_assessment_results')
        .select(`
          passed,
          percentage,
          time_spent_seconds,
          earned_points,
          total_points,
          academy_purchases!user_id (
            amount,
            currency,
            status
          )
        `);

      if (error) throw error;

      const total = data.length;
      const passed = data.filter((r: any) => r.passed).length;
      const failed = total - passed;
      const avgScore = total > 0 
        ? Math.round(data.reduce((sum: number, r: any) => sum + (r.percentage || 0), 0) / total)
        : 0;
      const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;
      const totalTime = data.reduce((sum: number, r: any) => sum + (r.time_spent_seconds || 0), 0);
      const avgTime = total > 0 ? Math.round(totalTime / total) : 0;
      const totalPoints = data.reduce((sum: number, r: any) => sum + (r.earned_points || 0), 0);
      const avgPoints = total > 0 ? Math.round(totalPoints / total) : 0;

      const paidResults = data.filter((r: any) => r.academy_purchases && r.academy_purchases.length > 0);
      const freeResults = data.filter((r: any) => !r.academy_purchases || r.academy_purchases.length === 0);
      const revenueFromPaid = paidResults.reduce((sum: number, r: any) => {
        const purchase = r.academy_purchases?.[0];
        return sum + (purchase?.amount || 0);
      }, 0);

      setStats({
        total,
        passed,
        failed,
        avg_score: avgScore,
        pass_rate: passRate,
        total_time: totalTime,
        avg_time: avgTime,
        total_points: totalPoints,
        avg_points: avgPoints,
        total_paid_results: paidResults.length,
        total_free_results: freeResults.length,
        revenue_from_paid: revenueFromPaid,
      });

    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [isAdmin]);

  const fetchExams = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('academy_exams')
        .select('id, title, assessment_type')
        .eq('status', 'published')
        .order('title', { ascending: true });

      if (error) throw error;
      setExams(data || []);
    } catch (error) {
      console.error('Error fetching exams:', error);
    }
  }, [isAdmin]);

  // ============================================
  // EFFECTS
  // ============================================

  const hasLoadedRef = useRef(false);

  // ✅ FIXED: Combined effect handles both initial load and filter changes
  useEffect(() => {
    if (!isAdmin) return;

    // Reset page if filters changed (and not first run)
    if (prevFilterKeyRef.current !== currentFilterKey && prevFilterKeyRef.current !== '') {
      setCurrentPage(1);
    }
    prevFilterKeyRef.current = currentFilterKey;

    // Fetch data only on initial load or when filters change
    if (!hasLoadedRef.current || prevFilterKeyRef.current === currentFilterKey) {
      hasLoadedRef.current = true;
      fetchResults();
      fetchStats();
      fetchExams();
    }
  }, [isAdmin, currentFilterKey, fetchResults, fetchStats, fetchExams]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (examFilter !== 'all') params.set('exam', examFilter);
    if (paymentFilter !== 'all') params.set('payment', paymentFilter);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    if (currentPage > 1) params.set('page', String(currentPage));
    
    const newUrl = `/admin/academy/results${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [searchQuery, statusFilter, examFilter, paymentFilter, sortBy, currentPage]);

  // ============================================
  // OPERATIONS
  // ============================================

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const rows = [
        ['Student', 'Email', 'Assessment', 'Type', 'Score', 'Passed', 'Time', 'Date', 'Payment Status', 'Amount'],
      ];

      results.forEach((r: any) => {
        rows.push([
          r.user.full_name || 'Unknown',
          r.user.email || '',
          r.exam.title || 'Unknown',
          r.exam.assessment_type || 'Unknown',
          `${r.percentage}%`,
          r.passed ? 'Yes' : 'No',
          formatDuration(r.time_spent_seconds || 0),
          formatDate(r.created_at),
          r.purchase ? 'Paid' : 'Free',
          r.purchase ? formatCurrency(r.purchase.amount, r.purchase.currency) : 'N/A',
        ]);
      });

      const csv = rows.map(row => row.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `results-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      
      addSuccess('Results exported successfully');

    } catch (error) {
      console.error('Error exporting results:', error);
      addError('Failed to export results');
    } finally {
      setIsExporting(false);
    }
  };

  const toggleSelectResult = (id: string) => {
    const newSet = new Set(selectedResults);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedResults(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedResults.size === results.length) {
      setSelectedResults(new Set());
    } else {
      setSelectedResults(new Set(results.map((r: Result) => r.id)));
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
          <p className="text-muted-foreground">You don&apos;t have permission to view results.</p>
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
    return <AdminResultsSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  const getTypeConfig = (type: string) => {
    return TYPE_CONFIG[type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.practice;
  };

  return (
    <div className="min-h-screen bg-background">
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
              <h1 className="text-3xl font-bold tracking-tight">Assessment Results</h1>
              <p className="text-muted-foreground text-sm mt-1">
                View and manage all assessment results
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  hasLoadedRef.current = true;
                  fetchResults();
                  fetchStats();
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
                disabled={isExporting || results.length === 0}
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
                onClick={() => setShowStatsDialog(true)}
                className="gap-2 rounded-xl"
              >
                <BarChart3 className="h-4 w-4" />
                Stats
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
              label="Total Results"
              value={stats.total}
              icon={FileText}
              color="primary"
            />
            <StatCard
              label="Passed"
              value={stats.passed}
              icon={CheckCircle2}
              color="emerald"
              subtext={`${stats.pass_rate}% pass rate`}
            />
            <StatCard
              label="Failed"
              value={stats.failed}
              icon={XCircle}
              color="rose"
            />
            <StatCard
              label="Avg Score"
              value={`${stats.avg_score}%`}
              icon={Target}
              color="amber"
            />
            <StatCard
              label="Avg Time"
              value={formatDuration(stats.avg_time)}
              icon={Clock}
              color="blue"
            />
            <StatCard
              label="Paid Results"
              value={stats.total_paid_results}
              icon={DollarSign}
              color="emerald"
              subtext={formatCurrency(stats.revenue_from_paid)}
            />
            <StatCard
              label="Free Results"
              value={stats.total_free_results}
              icon={Circle}
              color="blue"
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
              placeholder="Search by student, email, or assessment..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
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
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="passed">✅ Passed</SelectItem>
                <SelectItem value="failed">❌ Failed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={examFilter} onValueChange={setExamFilter}>
              <SelectTrigger className="h-10 w-45 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="All Assessments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Assessments</SelectItem>
                {exams.map((exam) => (
                  <SelectItem key={exam.id} value={exam.id}>
                    {exam.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="free">Free</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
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

            <div className="flex gap-0.5 border border-border/40 rounded-xl p-0.5 bg-background/50">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  viewMode === 'grid'
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  viewMode === 'list'
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                )}
              >
                <ListIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{results.length}</span> of{' '}
            <span className="font-medium">{totalCount}</span> results
          </p>
          <div className="flex items-center gap-2">
            {results.length !== totalCount && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setExamFilter('all');
                  setPaymentFilter('all');
                  setSortBy('newest');
                }}
                className="text-xs"
              >
                Clear filters
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSelectAll}
              className="text-xs"
              disabled={results.length === 0}
            >
              {selectedResults.size === results.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>
        </div>

        {/* Results View */}
        {results.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map((result) => (
                <ResultGridCard
                  key={result.id}
                  result={result}
                  isSelected={selectedResults.has(result.id)}
                  onToggleSelect={() => toggleSelectResult(result.id)}
                  onView={() => {
                    setSelectedResult(result);
                    setShowDetailsDialog(true);
                  }}
                  getTypeConfig={getTypeConfig}
                  formatCurrency={formatCurrency}
                  formatDate={formatDate}
                  formatDuration={formatDuration}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((result) => (
                <ResultListItem
                  key={result.id}
                  result={result}
                  isSelected={selectedResults.has(result.id)}
                  onToggleSelect={() => toggleSelectResult(result.id)}
                  onView={() => {
                    setSelectedResult(result);
                    setShowDetailsDialog(true);
                  }}
                  getTypeConfig={getTypeConfig}
                  formatCurrency={formatCurrency}
                  formatDate={formatDate}
                  formatDuration={formatDuration}
                />
              ))}
            </div>
          )
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            examFilter={examFilter}
            paymentFilter={paymentFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setExamFilter('all');
              setPaymentFilter('all');
            }}
          />
        )}

        {/* Pagination */}
        {totalCount > ITEMS_PER_PAGE && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-border/30">
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {Math.ceil(totalCount / ITEMS_PER_PAGE)}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p: number) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="gap-1 rounded-xl"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p: number) => p + 1)}
                disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
                className="gap-1 rounded-xl"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Target className="h-5 w-5 text-primary" />
              Result Details
            </DialogTitle>
            <DialogDescription>
              Detailed view of assessment result
            </DialogDescription>
          </DialogHeader>

          {selectedResult && (
            <div className="space-y-4 py-4">
              {/* User Info */}
              <div className="flex items-center gap-4 p-4 bg-muted/20 rounded-xl border border-border/30">
                <div className="h-12 w-12 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center text-lg font-bold text-primary border border-primary/20 overflow-hidden">
                  {selectedResult.user.avatar_url ? (
                    <Image
                      src={selectedResult.user.avatar_url}
                      alt={selectedResult.user.full_name || 'User avatar'}
                      width={48}
                      height={48}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(selectedResult.user.full_name)
                  )}
                </div>
                <div>
                  <p className="font-semibold">{selectedResult.user.full_name}</p>
                  <p className="text-sm text-muted-foreground">{selectedResult.user.email}</p>
                </div>
              </div>

              {/* Assessment Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Assessment</p>
                  <p className="font-medium">{selectedResult.exam.title}</p>
                  <Badge className={cn('text-[10px] font-medium border-0 mt-1', getTypeConfig(selectedResult.exam.assessment_type).color)}>
                    {getTypeConfig(selectedResult.exam.assessment_type).emoji} {getTypeConfig(selectedResult.exam.assessment_type).label}
                  </Badge>
                </div>
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Score</p>
                  <p className={cn(
                    "text-3xl font-bold",
                    selectedResult.passed ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {selectedResult.percentage}%
                  </p>
                  <p className="text-xs text-muted-foreground">{selectedResult.passed ? '✅ Passed' : '❌ Failed'}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-4 gap-3">
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30 text-center">
                  <p className="text-xs text-muted-foreground">Questions</p>
                  <p className="font-bold">{selectedResult.total_questions}</p>
                </div>
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30 text-center">
                  <p className="text-xs text-muted-foreground">Correct</p>
                  <p className="font-bold text-emerald-500">{selectedResult.correct_answers}</p>
                </div>
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30 text-center">
                  <p className="text-xs text-muted-foreground">Incorrect</p>
                  <p className="font-bold text-rose-500">{selectedResult.incorrect_answers}</p>
                </div>
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30 text-center">
                  <p className="text-xs text-muted-foreground">Skipped</p>
                  <p className="font-bold text-amber-500">{selectedResult.skipped_answers}</p>
                </div>
              </div>

              {/* Time & Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Time Spent</p>
                  <p className="font-medium">{formatDuration(selectedResult.time_spent_seconds)}</p>
                </div>
                <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="font-medium">{formatDate(selectedResult.created_at)}</p>
                </div>
              </div>

              {/* Payment Info */}
              {selectedResult.purchase && (
                <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/20">
                  <p className="text-xs text-muted-foreground">Payment</p>
                  <div className="flex items-center gap-4 mt-1">
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                      ✅ Paid
                    </Badge>
                    <span className="font-bold text-amber-500">
                      {formatCurrency(selectedResult.purchase.amount, selectedResult.purchase.currency)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(selectedResult.purchase.created_at)}
                    </span>
                  </div>
                </div>
              )}

              {/* Credential Info */}
              {selectedResult.credential && (
                <div className="p-3 bg-purple-500/5 rounded-xl border border-purple-500/20">
                  <p className="text-xs text-muted-foreground">Credential</p>
                  <div className="flex items-center gap-4 mt-1">
                    <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20">
                      🎓 Certificate
                    </Badge>
                    <span className="font-mono text-xs">{selectedResult.credential.credential_number}</span>
                    <span className="text-xs text-muted-foreground">
                      Issued: {formatDate(selectedResult.credential.issued_at)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)} className="rounded-xl">
              Close
            </Button>
            {selectedResult && (
              <Link href={`/admin/academy/results/${selectedResult.id}`}>
                <Button className="gap-2 rounded-xl">
                  <Eye className="h-4 w-4" />
                  View Full Report
                </Button>
              </Link>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stats Dialog */}
      <Dialog open={showStatsDialog} onOpenChange={setShowStatsDialog}>
        <DialogContent className="max-w-2xl rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <BarChart3 className="h-5 w-5 text-primary" />
              Detailed Statistics
            </DialogTitle>
            <DialogDescription>
              Comprehensive overview of assessment performance
            </DialogDescription>
          </DialogHeader>

          {stats && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-muted/20 rounded-xl border border-border/30 text-center">
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-xs text-muted-foreground">Total Results</p>
                </div>
                <div className="p-4 bg-muted/20 rounded-xl border border-border/30 text-center">
                  <p className="text-2xl font-bold text-emerald-500">{stats.pass_rate}%</p>
                  <p className="text-xs text-muted-foreground">Pass Rate</p>
                </div>
                <div className="p-4 bg-muted/20 rounded-xl border border-border/30 text-center">
                  <p className="text-2xl font-bold text-amber-500">{stats.avg_score}%</p>
                  <p className="text-xs text-muted-foreground">Avg Score</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Total Time</p>
                  <p className="text-lg font-bold">{formatDuration(stats.total_time)}</p>
                </div>
                <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Average Time</p>
                  <p className="text-lg font-bold">{formatDuration(stats.avg_time)}</p>
                </div>
                <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Total Points</p>
                  <p className="text-lg font-bold">{stats.total_points}</p>
                </div>
                <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                  <p className="text-xs text-muted-foreground">Average Points</p>
                  <p className="text-lg font-bold">{stats.avg_points}</p>
                </div>
              </div>

              <Separator className="border-border/40" />

              <div>
                <p className="text-sm font-medium mb-2">Payment Breakdown</p>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/20 text-center">
                    <p className="text-lg font-bold text-emerald-500">{stats.total_paid_results}</p>
                    <p className="text-xs text-muted-foreground">Paid</p>
                  </div>
                  <div className="p-4 bg-blue-500/5 rounded-xl border border-blue-500/20 text-center">
                    <p className="text-lg font-bold text-blue-500">{stats.total_free_results}</p>
                    <p className="text-xs text-muted-foreground">Free</p>
                  </div>
                  <div className="p-4 bg-amber-500/5 rounded-xl border border-amber-500/20 text-center">
                    <p className="text-lg font-bold text-amber-500">{formatCurrency(stats.revenue_from_paid)}</p>
                    <p className="text-xs text-muted-foreground">Revenue</p>
                  </div>
                </div>
              </div>

              <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                  <span className="text-sm">Passed: {stats.passed}</span>
                  <div className="h-3 w-3 rounded-full bg-rose-500 ml-4" />
                  <span className="text-sm">Failed: {stats.failed}</span>
                  <div className="h-3 w-3 rounded-full bg-amber-500 ml-4" />
                  <span className="text-sm">Pass Rate: {stats.pass_rate}%</span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStatsDialog(false)} className="rounded-xl">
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

function StatCard({ label, value, icon: Icon, color = 'primary', subtext }: any) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    rose: 'bg-rose-500/5 text-rose-500 border-rose-500/20',
  };

  return (
    <Card className="p-3 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-2">
        <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", colorClasses[color] || colorClasses.primary)}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0">
          <p className="text-lg font-bold truncate">{value}</p>
          <p className="text-[8px] text-muted-foreground uppercase tracking-wider truncate">{label}</p>
          {subtext && (
            <p className="text-[10px] text-muted-foreground truncate">{subtext}</p>
          )}
        </div>
      </div>
    </Card>
  );
}

function ResultGridCard({ result, isSelected, onToggleSelect, onView, getTypeConfig, formatCurrency, formatDate, formatDuration }: any) {
  const typeConfig = getTypeConfig(result.exam.assessment_type);

  return (
    <Card className={cn(
      "overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group",
      isSelected && "border-primary ring-2 ring-primary/20"
    )}>
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center text-lg font-bold text-primary border border-primary/20 overflow-hidden">
              {result.user.avatar_url ? (
                <Image
                  src={result.user.avatar_url}
                  alt={result.user.full_name || 'User avatar'}
                  width={48}
                  height={48}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(result.user.full_name)
              )}
            </div>
            <div>
              <p className="font-semibold text-sm">{result.user.full_name}</p>
              <p className="text-xs text-muted-foreground">{result.user.email}</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
            className="rounded border-border/60"
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Badge className={cn('text-[10px] font-medium border-0', typeConfig.color)}>
            {typeConfig.emoji} {typeConfig.label}
          </Badge>
          <Badge className={result.passed ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'}>
            {result.passed ? '✅ Passed' : '❌ Failed'}
          </Badge>
          {result.purchase && (
            <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
              <DollarSign className="h-3 w-3 mr-1" />
              Paid
            </Badge>
          )}
        </div>

        <div>
          <p className="font-medium text-sm">{result.exam.title}</p>
          <p className="text-xs text-muted-foreground">
            {result.total_questions} questions • {formatDuration(result.time_spent_seconds)}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-center">
            <p className={cn(
              "text-2xl font-bold",
              result.passed ? "text-emerald-500" : "text-rose-500"
            )}>
              {result.percentage}%
            </p>
            <p className="text-[10px] text-muted-foreground">Score</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold">{result.correct_answers}/{result.total_questions}</p>
            <p className="text-[10px] text-muted-foreground">Correct</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">{formatDate(result.created_at)}</p>
          </div>
        </div>

        <Button onClick={onView} className="w-full gap-2 rounded-xl bg-linear-to-r from-primary to-primary/80 shadow-primary/30" size="sm">
          <Eye className="h-3.5 w-3.5" />
          View Details
        </Button>
      </div>
    </Card>
  );
}

function ResultListItem({ result, isSelected, onToggleSelect, onView, getTypeConfig, formatCurrency, formatDate, formatDuration }: any) {
  const typeConfig = getTypeConfig(result.exam.assessment_type);

  return (
    <Card className={cn(
      "p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all",
      isSelected && "border-primary ring-2 ring-primary/20"
    )}>
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="rounded border-border/60 mt-1"
          onClick={(e) => e.stopPropagation()}
        />

        <div className="flex items-center gap-3 shrink-0">
          <div className="h-10 w-10 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center text-sm font-bold text-primary border border-primary/20 overflow-hidden">
            {result.user.avatar_url ? (
              <Image
                src={result.user.avatar_url}
                alt={result.user.full_name || 'User avatar'}
                width={40}
                height={40}
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(result.user.full_name)
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium">{result.user.full_name}</span>
            <span className="text-xs text-muted-foreground">{result.user.email}</span>
            <Badge className={cn('text-[10px] font-medium border-0', typeConfig.color)}>
              {typeConfig.emoji} {typeConfig.label}
            </Badge>
            <Badge className={result.passed ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'}>
              {result.passed ? '✅ Passed' : '❌ Failed'}
            </Badge>
            {result.purchase && (
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                <DollarSign className="h-3 w-3 mr-1" />
                Paid
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="font-medium">{result.exam.title}</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span>Score: <span className={result.passed ? 'text-emerald-500' : 'text-rose-500'}>{result.percentage}%</span></span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span>{result.correct_answers}/{result.total_questions} correct</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span>Time: {formatDuration(result.time_spent_seconds)}</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span>{formatDate(result.created_at)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onView} className="gap-1 rounded-xl">
            <Eye className="h-3.5 w-3.5" />
            View
          </Button>
        </div>
      </div>
    </Card>
  );
}

function EmptyState({ searchQuery, statusFilter, examFilter, paymentFilter, onClearFilters }: any) {
  const hasFilters = searchQuery || statusFilter !== 'all' || examFilter !== 'all' || paymentFilter !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <FileText className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching results' : 'No results yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Results will appear here when students complete assessments'}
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

function AdminResultsSkeleton() {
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
            <Skeleton className="h-10 w-24 rounded-xl" />
          </div>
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
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
          <div className="space-y-4 mt-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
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

export default function AdminResultsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin results page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminResultsContent />
    </ErrorBoundary>
  );
}