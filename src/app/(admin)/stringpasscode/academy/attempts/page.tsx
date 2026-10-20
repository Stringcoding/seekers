'use client';

import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  Lock,
  RefreshCw,
  Search,
  Target,
  TrendingUp,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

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

// ============================================================
// SUPABASE CLIENT
// ============================================================

const supabase = createClient();

// ============================================================
// TYPES
// ============================================================

type AttemptStatus =
  | 'in_progress'
  | 'submitted'
  | 'expired'
  | 'graded';

interface AttemptUser {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
}

interface AttemptExam {
  id: string;
  title: string;
  slug: string;
  assessment_type: string;
  passing_percentage: number;
  question_count: number;
  duration_minutes: number;
  course_id: string | null;
  course_title?: string | null;
}

interface AttemptResult {
  id: string;
  percentage: number;
  passed: boolean;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  skipped_answers: number;
  earned_points: number;
  total_points: number;
  created_at: string;
}

interface Attempt {
  id: string;
  user_id: string;
  exam_id: string;
  attempt_number: number;
  started_at: string;
  expires_at: string | null;
  submitted_at: string | null;
  status: AttemptStatus;
  created_at: string;
  user?: AttemptUser | null;
  exam?: AttemptExam | null;
  result?: AttemptResult | null;
}

interface Stats {
  total: number;
  in_progress: number;
  submitted: number;
  graded: number;
  expired: number;
  passed: number;
  failed: number;
  avg_score: number;
  pass_rate: number;
}

interface ExamOption {
  id: string;
  title: string;
}

interface StatusConfig {
  label: string;
  icon: ComponentType<{ className?: string }>;
  className: string;
}

interface AttemptQueryRow {
  id: string;
  user_id: string;
  exam_id: string;
  attempt_number: number;
  started_at: string;
  expires_at: string | null;
  submitted_at: string | null;
  status: AttemptStatus;
  created_at: string;
  profiles?: AttemptUser | null;
  academy_exams?: {
    id: string;
    title: string;
    slug: string;
    assessment_type: string;
    passing_percentage: number;
    question_count: number;
    duration_minutes: number;
    course_id: string | null;
    academy_courses?: {
      title: string;
    } | null;
  } | null;
  academy_assessment_results?: AttemptResult | null;
}

// ============================================================
// CONSTANTS
// ============================================================

const ITEMS_PER_PAGE = 15;

const STATUS_CONFIG: Record<AttemptStatus, StatusConfig> = {
  in_progress: {
    label: 'In Progress',
    icon: Clock,
    className:
      'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },

  submitted: {
    label: 'Submitted',
    icon: Clock,
    className:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },

  graded: {
    label: 'Graded',
    icon: CheckCircle2,
    className:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },

  expired: {
    label: 'Expired',
    icon: XCircle,
    className:
      'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },
};

const SORT_OPTIONS = [
  {
    value: 'newest',
    label: 'Newest First',
  },
  {
    value: 'oldest',
    label: 'Oldest First',
  },
  {
    value: 'score',
    label: 'Highest Score',
  },
  {
    value: 'status',
    label: 'Status',
  },
];

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getInitials(name: string): string {
  if (!name) {
    return '?';
  }

  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getStatusConfig(status: AttemptStatus): StatusConfig {
  return STATUS_CONFIG[status] ?? STATUS_CONFIG.in_progress;
}

// ============================================================
// MAIN CONTENT
// ============================================================

function AdminAttemptsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { addError, addSuccess } = useToast();
  const { isAdmin } = useAuth();

  // ----------------------------------------------------------
  // State
  // ----------------------------------------------------------

  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState(
    searchParams?.get('q') || '',
  );

  const [statusFilter, setStatusFilter] = useState(
    searchParams?.get('status') || 'all',
  );

  const [examFilter, setExamFilter] = useState(
    searchParams?.get('exam') || 'all',
  );

  const [sortBy, setSortBy] = useState(
    searchParams?.get('sort') || 'newest',
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [exams, setExams] = useState<ExamOption[]>([]);

  const [selectedAttempt, setSelectedAttempt] =
    useState<Attempt | null>(null);

  const [detailDialogOpen, setDetailDialogOpen] =
    useState(false);

  const [copiedId, setCopiedId] =
    useState<string | null>(null);

  const isResettingPage = useRef(false);

  // ----------------------------------------------------------
  // Admin access check
  // ----------------------------------------------------------

  useEffect(() => {
    if (!isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [isAdmin, router, addError]);

  // ----------------------------------------------------------
  // Load data
  // ----------------------------------------------------------

  useEffect(() => {
    if (!isAdmin) {
      return;
    }

    let cancelled = false;

    const loadData = async () => {
      try {
        // ------------------------------------------------------
        // Attempts query
        // ------------------------------------------------------

        let attemptsQuery = supabase
          .from('academy_exam_attempts')
          .select(
            `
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
                course_id,
                academy_courses!course_id (
                  title
                )
              ),
              academy_assessment_results!left (
                id,
                percentage,
                passed,
                total_questions,
                correct_answers,
                incorrect_answers,
                skipped_answers,
                earned_points,
                total_points,
                created_at
              )
            `,
            { count: 'exact' },
          );

        // ------------------------------------------------------
        // Search
        // ------------------------------------------------------

        if (searchQuery) {
          const queryText = searchQuery.toLowerCase();

          attemptsQuery = attemptsQuery.or(
            `profiles.full_name.ilike.%${queryText}%,` +
              `profiles.email.ilike.%${queryText}%,` +
              `academy_exams.title.ilike.%${queryText}%`,
          );
        }

        // ------------------------------------------------------
        // Status filter
        // ------------------------------------------------------

        if (statusFilter !== 'all') {
          attemptsQuery = attemptsQuery.eq(
            'status',
            statusFilter,
          );
        }

        // ------------------------------------------------------
        // Exam filter
        // ------------------------------------------------------

        if (examFilter !== 'all') {
          attemptsQuery = attemptsQuery.eq(
            'exam_id',
            examFilter,
          );
        }

        // ------------------------------------------------------
        // Sorting
        // ------------------------------------------------------

        switch (sortBy) {
          case 'newest':
            attemptsQuery = attemptsQuery.order(
              'created_at',
              { ascending: false },
            );
            break;

          case 'oldest':
            attemptsQuery = attemptsQuery.order(
              'created_at',
              { ascending: true },
            );
            break;

          case 'score':
            attemptsQuery = attemptsQuery.order(
              'percentage',
              { ascending: false },
            );
            break;

          case 'status':
            attemptsQuery = attemptsQuery.order(
              'status',
              { ascending: true },
            );
            break;

          default:
            attemptsQuery = attemptsQuery.order(
              'created_at',
              { ascending: false },
            );
        }

        // ------------------------------------------------------
        // Pagination
        // ------------------------------------------------------

        const from =
          (currentPage - 1) * ITEMS_PER_PAGE;

        const to =
          from + ITEMS_PER_PAGE - 1;

        attemptsQuery = attemptsQuery.range(from, to);

        // ------------------------------------------------------
        // Fetch data in parallel
        // ------------------------------------------------------

        const [
          attemptsResult,
          statsResult,
          examsResult,
        ] = await Promise.all([
          attemptsQuery,

          supabase
            .from('academy_exam_attempts')
            .select('status'),

          supabase
            .from('academy_exams')
            .select('id, title')
            .eq('status', 'published')
            .order('title', {
              ascending: true,
            }),
        ]);

        if (cancelled) {
          return;
        }

        // ------------------------------------------------------
        // Process attempts
        // ------------------------------------------------------

        if (attemptsResult.error) {
          console.error(
            'Error fetching attempts:',
            attemptsResult.error,
          );

          addError('Failed to load attempts');
        } else {
          const rows =
            (attemptsResult.data || []) as unknown as AttemptQueryRow[];

          const transformedAttempts: Attempt[] =
            rows.map((attempt) => ({
              ...attempt,

              user: attempt.profiles || null,

              exam: attempt.academy_exams
                ? {
                    ...attempt.academy_exams,
                    course_title:
                      attempt.academy_exams
                        .academy_courses?.title || null,
                  }
                : null,

              result:
                attempt.academy_assessment_results ||
                null,
            }));

          setAttempts(transformedAttempts);
          setTotalCount(attemptsResult.count || 0);
        }

        // ------------------------------------------------------
        // Process stats
        // ------------------------------------------------------

        if (statsResult.error) {
          console.error(
            'Error fetching stats:',
            statsResult.error,
          );
        } else {
          const data = statsResult.data || [];

          const total = data.length;

          const in_progress = data.filter(
            (attempt) =>
              attempt.status === 'in_progress',
          ).length;

          const submitted = data.filter(
            (attempt) =>
              attempt.status === 'submitted',
          ).length;

          const graded = data.filter(
            (attempt) =>
              attempt.status === 'graded',
          ).length;

          const expired = data.filter(
            (attempt) =>
              attempt.status === 'expired',
          ).length;

          // ----------------------------------------------------
          // Results for pass/fail statistics
          // ----------------------------------------------------

          const {
            data: results,
            error: resultsError,
          } = await supabase
            .from('academy_assessment_results')
            .select('passed, percentage');

          if (!resultsError) {
            const passed =
              results?.filter(
                (result) => result.passed,
              ).length || 0;

            const failed =
              (results?.length || 0) - passed;

            const avgScore =
              results && results.length > 0
                ? Math.round(
                    results.reduce(
                      (sum, result) =>
                        sum +
                        (result.percentage || 0),
                      0,
                    ) / results.length,
                  )
                : 0;

            const passRate =
              results && results.length > 0
                ? Math.round(
                    (passed / results.length) * 100,
                  )
                : 0;

            setStats({
              total,
              in_progress,
              submitted,
              graded,
              expired,
              passed,
              failed,
              avg_score: avgScore,
              pass_rate: passRate,
            });
          }
        }

        // ------------------------------------------------------
        // Process exams
        // ------------------------------------------------------

        if (examsResult.error) {
          console.error(
            'Error fetching exams:',
            examsResult.error,
          );
        } else {
          setExams(examsResult.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            'Error loading attempts data:',
            error,
          );

          addError('Failed to load attempts data');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          isResettingPage.current = false;
        }
      }
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [
    isAdmin,
    addError,
    searchQuery,
    statusFilter,
    examFilter,
    sortBy,
    currentPage,
  ]);

  // ----------------------------------------------------------
  // Reset page when filters change
  // ----------------------------------------------------------

  useEffect(() => {
    if (
      isAdmin &&
      !isResettingPage.current
    ) {
      isResettingPage.current = true;
      setCurrentPage(1);
    }
  }, [
    isAdmin,
    searchQuery,
    statusFilter,
    examFilter,
    sortBy,
  ]);

  // ----------------------------------------------------------
  // Update URL
  // ----------------------------------------------------------

  useEffect(() => {
    const params = new URLSearchParams();

    if (searchQuery) {
      params.set('q', searchQuery);
    }

    if (statusFilter !== 'all') {
      params.set('status', statusFilter);
    }

    if (examFilter !== 'all') {
      params.set('exam', examFilter);
    }

    if (sortBy !== 'newest') {
      params.set('sort', sortBy);
    }

    if (currentPage > 1) {
      params.set(
        'page',
        String(currentPage),
      );
    }

    const queryString = params.toString();

    const newUrl = `/stringpasscode/academy/attempts${
      queryString ? `?${queryString}` : ''
    }`;

    window.history.replaceState(
      {},
      '',
      newUrl,
    );
  }, [
    searchQuery,
    statusFilter,
    examFilter,
    sortBy,
    currentPage,
  ]);

  // ==========================================================
  // HANDLERS
  // ==========================================================

  const viewAttemptDetail = useCallback(
    (attempt: Attempt) => {
      setSelectedAttempt(attempt);
      setDetailDialogOpen(true);
    },
    [],
  );

  const copyAttemptLink = useCallback(
    async (attemptId: string) => {
      const url = `${window.location.origin}/stringpasscode/academy/attempts/${attemptId}`;

      await navigator.clipboard.writeText(url);

      setCopiedId(attemptId);

      addSuccess(
        'Attempt link copied to clipboard',
      );

      setTimeout(() => {
        setCopiedId(null);
      }, 3000);
    },
    [addSuccess],
  );

  const handleRefresh = () => {
    setIsLoading(true);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setExamFilter('all');
    setSortBy('newest');
  };

  // ==========================================================
  // ACCESS DENIED
  // ==========================================================

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="w-full max-w-md p-8 text-center rounded-3xl border-border/40 bg-card/60 backdrop-blur-xl">
          <div className="mx-auto mb-5 h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>

          <h2 className="text-2xl font-bold">
            Access Denied
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            You don't have permission to view attempts.
          </p>

          <Button
            onClick={() =>
              router.push('/stringpasscode/academy')
            }
            className="mt-6 rounded-xl"
          >
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  // ==========================================================
  // LOADING
  // ==========================================================

  if (isLoading) {
    return <AdminAttemptsSkeleton />;
  }

  // ==========================================================
  // MAIN UI
  // ==========================================================

  const hasActiveFilters =
    Boolean(searchQuery) ||
    statusFilter !== 'all' ||
    examFilter !== 'all' ||
    sortBy !== 'newest';

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-1/4 h-75 w-150 -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]" />

        <div className="absolute right-10 bottom-1/3 h-100 w-100 rounded-full bg-sky-500/5 blur-[100px]" />

        <div className="absolute left-10 top-1/2 h-75 w-75 rounded-full bg-purple-500/5 blur-[80px]" />
      </div>

      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto max-w-7xl px-4 py-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Target className="h-5 w-5" />
                </div>

                <div>
                  <h1 className="text-3xl font-bold tracking-tight">
                    Assessment Attempts
                  </h1>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Monitor and manage all student assessment attempts
                  </p>
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="gap-2 rounded-xl"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      {/* ======================================================
          STATS
      ====================================================== */}

      {stats && (
        <section className="container mx-auto max-w-7xl px-4 py-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
            <StatCard
              label="Total"
              value={stats.total}
              icon={Target}
              color="primary"
            />

            <StatCard
              label="In Progress"
              value={stats.in_progress}
              icon={Clock}
              color="blue"
            />

            <StatCard
              label="Submitted"
              value={stats.submitted}
              icon={Clock}
              color="amber"
            />

            <StatCard
              label="Graded"
              value={stats.graded}
              icon={CheckCircle2}
              color="emerald"
            />

            <StatCard
              label="Expired"
              value={stats.expired}
              icon={XCircle}
              color="rose"
            />

            <StatCard
              label="Pass Rate"
              value={`${stats.pass_rate}%`}
              icon={Trophy}
              color="emerald"
            />

            <StatCard
              label="Avg Score"
              value={`${stats.avg_score}%`}
              icon={TrendingUp}
              color="amber"
            />
          </div>
        </section>
      )}

      {/* ======================================================
          CONTENT
      ====================================================== */}

      <main className="container mx-auto max-w-7xl px-4 pb-8">
        {/* Filters */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Search by student name, email, or assessment..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              className="h-10 rounded-xl border-border/40 bg-background/50 pl-9 focus-visible:ring-2 focus-visible:ring-primary/30"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() =>
                  setSearchQuery('')
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Select filters */}
          <div className="flex flex-wrap gap-2">
            <Select
              value={statusFilter}
              onValueChange={setStatusFilter}
            >
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">
                  All Status
                </SelectItem>

                <SelectItem value="in_progress">
                  In Progress
                </SelectItem>

                <SelectItem value="submitted">
                  Submitted
                </SelectItem>

                <SelectItem value="graded">
                  Graded
                </SelectItem>

                <SelectItem value="expired">
                  Expired
                </SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={examFilter}
              onValueChange={setExamFilter}
            >
              <SelectTrigger className="h-10 w-45 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="All Assessments" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">
                  All Assessments
                </SelectItem>

                {exams.map((exam) => (
                  <SelectItem
                    key={exam.id}
                    value={exam.id}
                  >
                    {exam.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={sortBy}
              onValueChange={setSortBy}
            >
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>

              <SelectContent>
                {SORT_OPTIONS.map(
                  (option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results toolbar */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Showing{' '}
            <span className="font-medium text-foreground">
              {attempts.length}
            </span>{' '}
            of{' '}
            <span className="font-medium text-foreground">
              {totalCount}
            </span>{' '}
            attempts
          </p>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="gap-1.5 text-xs"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          )}
        </div>

        {/* ====================================================
            TABLE
        ==================================================== */}

        <Card className="overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/20">
                  <TableHeader>
                    Student
                  </TableHeader>

                  <TableHeader>
                    Assessment
                  </TableHeader>

                  <TableHeader>
                    Attempt
                  </TableHeader>

                  <TableHeader>
                    Score
                  </TableHeader>

                  <TableHeader>
                    Status
                  </TableHeader>

                  <TableHeader>
                    Started
                  </TableHeader>

                  <TableHeader align="right">
                    Actions
                  </TableHeader>
                </tr>
              </thead>

              <tbody>
                {attempts.length > 0 ? (
                  attempts.map((attempt) => (
                    <AttemptRow
                      key={attempt.id}
                      attempt={attempt}
                      copiedId={copiedId}
                      onView={viewAttemptDetail}
                      onCopy={copyAttemptLink}
                    />
                  ))
                ) : (
                  <EmptyAttempts
                    hasFilters={hasActiveFilters}
                  />
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalCount > ITEMS_PER_PAGE && (
            <Pagination
              currentPage={currentPage}
              totalCount={totalCount}
              onPrevious={() =>
                setCurrentPage((page) =>
                  Math.max(1, page - 1),
                )
              }
              onNext={() =>
                setCurrentPage((page) =>
                  page + 1,
                )
              }
            />
          )}
        </Card>
      </main>

      {/* ======================================================
          DETAIL DIALOG
      ====================================================== */}

      <AttemptDetailDialog
        attempt={selectedAttempt}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        onCopyId={(id) => {
          navigator.clipboard.writeText(id);
          addSuccess('Attempt ID copied');
        }}
      />
    </div>
  );
}

// ============================================================
// TABLE HEADER
// ============================================================

interface TableHeaderProps {
  children: React.ReactNode;
  align?: 'left' | 'right';
}

function TableHeader({
  children,
  align = 'left',
}: TableHeaderProps) {
  return (
    <th
      className={cn(
        'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground',
        align === 'right'
          ? 'text-right'
          : 'text-left',
      )}
    >
      {children}
    </th>
  );
}

// ============================================================
// ATTEMPT ROW
// ============================================================

interface AttemptRowProps {
  attempt: Attempt;
  copiedId: string | null;
  onView: (attempt: Attempt) => void;
  onCopy: (attemptId: string) => void;
}

function AttemptRow({
  attempt,
  copiedId,
  onView,
  onCopy,
}: AttemptRowProps) {
  const statusConfig =
    getStatusConfig(attempt.status);

  const StatusIcon = statusConfig.icon;

  const hasResult = Boolean(attempt.result);

  return (
    <tr className="border-b border-border/30 transition-colors hover:bg-muted/10">
      {/* Student */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Avatar
            src={attempt.user?.avatar_url}
            name={
              attempt.user?.full_name ||
              'Unknown'
            }
            size="sm"
          />

          <div className="min-w-0">
            <p className="max-w-30 truncate text-sm font-medium">
              {attempt.user?.full_name ||
                'Unknown'}
            </p>

            <p className="max-w-30 truncate text-xs text-muted-foreground">
              {attempt.user?.email ||
                'No email'}
            </p>
          </div>
        </div>
      </td>

      {/* Assessment */}
      <td className="px-4 py-3">
        <div className="min-w-0">
          <p className="max-w-37.5 truncate text-sm font-medium">
            {attempt.exam?.title ||
              'Unknown Assessment'}
          </p>

          {attempt.exam?.course_title && (
            <p className="text-xs text-muted-foreground">
              {attempt.exam.course_title}
            </p>
          )}
        </div>
      </td>

      {/* Attempt number */}
      <td className="px-4 py-3">
        <Badge
          variant="outline"
          className="text-xs"
        >
          #{attempt.attempt_number}
        </Badge>
      </td>

      {/* Score */}
      <td className="px-4 py-3">
        {hasResult ? (
          <div>
            <span
              className={cn(
                'text-sm font-bold',
                attempt.result?.passed
                  ? 'text-emerald-500'
                  : 'text-rose-500',
              )}
            >
              {attempt.result?.percentage}%
            </span>

            <div className="mt-0.5 flex items-center gap-1">
              <span className="text-xs text-muted-foreground">
                {
                  attempt.result
                    ?.correct_answers
                }
                /
                {
                  attempt.result
                    ?.total_questions
                }
              </span>

              {attempt.result?.passed ? (
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
              ) : (
                <XCircle className="h-3 w-3 text-rose-500" />
              )}
            </div>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">
            —
          </span>
        )}
      </td>

      {/* Status */}
      <td className="px-4 py-3">
        <Badge
          className={statusConfig.className}
        >
          <StatusIcon className="mr-1 h-3 w-3" />
          {statusConfig.label}
        </Badge>
      </td>

      {/* Started */}
      <td className="px-4 py-3">
        <span className="text-xs text-muted-foreground">
          {formatDate(
            attempt.started_at,
          )}
        </span>
      </td>

      {/* Actions */}
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() =>
              onView(attempt)
            }
            aria-label="View attempt"
          >
            <Eye className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() =>
              onCopy(attempt.id)
            }
            aria-label="Copy attempt link"
          >
            {copiedId === attempt.id ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>
      </td>
    </tr>
  );
}

// ============================================================
// AVATAR
// ============================================================

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: 'sm' | 'md';
}

function Avatar({
  src,
  name,
  size = 'md',
}: AvatarProps) {
  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : 'h-10 w-10 text-sm';

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/20 bg-linear-to-br from-primary/20 to-primary/5 font-bold text-primary',
        sizeClass,
      )}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

interface EmptyAttemptsProps {
  hasFilters: boolean;
}

function EmptyAttempts({
  hasFilters,
}: EmptyAttemptsProps) {
  return (
    <tr>
      <td
        colSpan={7}
        className="px-4 py-12 text-center"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted/20">
            <Target className="h-6 w-6 text-muted-foreground/40" />
          </div>

          <p className="text-sm font-medium">
            No attempts found
          </p>

          <p className="max-w-sm text-xs text-muted-foreground">
            {hasFilters
              ? 'Try adjusting your search or filters'
              : 'Students will appear here once they start assessments'}
          </p>
        </div>
      </td>
    </tr>
  );
}

// ============================================================
// PAGINATION
// ============================================================

interface PaginationProps {
  currentPage: number;
  totalCount: number;
  onPrevious: () => void;
  onNext: () => void;
}

function Pagination({
  currentPage,
  totalCount,
  onPrevious,
  onNext,
}: PaginationProps) {
  const start =
    (currentPage - 1) *
      ITEMS_PER_PAGE +
    1;

  const end = Math.min(
    currentPage * ITEMS_PER_PAGE,
    totalCount,
  );

  const isFirstPage =
    currentPage === 1;

  const isLastPage =
    currentPage * ITEMS_PER_PAGE >=
    totalCount;

  return (
    <div className="border-t border-border/50 bg-muted/10 px-4 py-3">
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p className="text-sm text-muted-foreground">
          Showing {start} to {end} of{' '}
          {totalCount} attempts
        </p>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onPrevious}
            disabled={isFirstPage}
            className="gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onNext}
            disabled={isLastPage}
            className="gap-1"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ComponentType<{ className?: string }>;
  color?:
    | 'primary'
    | 'emerald'
    | 'amber'
    | 'blue'
    | 'purple'
    | 'rose';
}

function StatCard({
  label,
  value,
  icon: Icon,
  color = 'primary',
}: StatCardProps) {
  const colorClasses: Record<
    NonNullable<StatCardProps['color']>,
    string
  > = {
    primary:
      'bg-primary/5 text-primary border-primary/20',

    emerald:
      'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',

    amber:
      'bg-amber-500/5 text-amber-500 border-amber-500/20',

    blue:
      'bg-blue-500/5 text-blue-500 border-blue-500/20',

    purple:
      'bg-purple-500/5 text-purple-500 border-purple-500/20',

    rose:
      'bg-rose-500/5 text-rose-500 border-rose-500/20',
  };

  return (
    <Card className="rounded-2xl border-border/40 bg-card/60 p-4 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
            colorClasses[color],
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="text-2xl font-bold">
            {value}
          </p>

          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// ATTEMPT DETAIL DIALOG
// ============================================================

interface AttemptDetailDialogProps {
  attempt: Attempt | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCopyId: (id: string) => void;
}

function AttemptDetailDialog({
  attempt,
  open,
  onOpenChange,
  onCopyId,
}: AttemptDetailDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="max-h-[80vh] max-w-2xl overflow-y-auto rounded-3xl border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Attempt Details
          </DialogTitle>

          <DialogDescription>
            Detailed information about this assessment attempt
          </DialogDescription>
        </DialogHeader>

        {attempt && (
          <div className="space-y-6 py-4">
            <AttemptDetailHeader
              attempt={attempt}
            />

            <Separator />

            <StudentInformation
              attempt={attempt}
            />

            <Timeline
              attempt={attempt}
            />

            {attempt.result && (
              <>
                <Separator />

                <ResultsBreakdown
                  result={attempt.result}
                />
              </>
            )}

            <Separator />

            <div className="flex flex-wrap gap-2">
              {attempt.result && (
                <Link
                  href={`/academy/results/${attempt.result.id}`}
                >
                  <Button className="gap-2 rounded-xl">
                    <Eye className="h-4 w-4" />
                    View Results
                  </Button>
                </Link>
              )}

              <Button
                variant="outline"
                className="gap-2 rounded-xl"
                onClick={() =>
                  onCopyId(attempt.id)
                }
              >
                <Copy className="h-4 w-4" />
                Copy ID
              </Button>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() =>
              onOpenChange(false)
            }
            className="rounded-xl"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// DETAIL HEADER
// ============================================================

function AttemptDetailHeader({
  attempt,
}: {
  attempt: Attempt;
}) {
  const statusConfig =
    getStatusConfig(attempt.status);

  const StatusIcon = statusConfig.icon;

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            className={
              statusConfig.className
            }
          >
            <StatusIcon className="mr-1 h-3 w-3" />
            {statusConfig.label}
          </Badge>

          <Badge
            variant="outline"
            className="text-xs"
          >
            Attempt #
            {attempt.attempt_number}
          </Badge>
        </div>

        <h3 className="mt-2 text-lg font-bold">
          {attempt.exam?.title ||
            'Unknown Assessment'}
        </h3>

        {attempt.exam?.course_title && (
          <p className="text-sm text-muted-foreground">
            Course:{' '}
            {attempt.exam.course_title}
          </p>
        )}
      </div>

      {attempt.result && (
        <div className="shrink-0 text-right">
          <p
            className={cn(
              'text-3xl font-bold',
              attempt.result.passed
                ? 'text-emerald-500'
                : 'text-rose-500',
            )}
          >
            {attempt.result.percentage}%
          </p>

          <p className="text-xs text-muted-foreground">
            {attempt.result.passed
              ? '✅ Passed'
              : '❌ Failed'}
          </p>
        </div>
      )}
    </div>
  );
}

// ============================================================
// STUDENT INFORMATION
// ============================================================

function StudentInformation({
  attempt,
}: {
  attempt: Attempt;
}) {
  return (
    <section>
      <h4 className="mb-3 text-sm font-medium">
        Student Information
      </h4>

      <div className="flex items-center gap-3 rounded-xl border border-border/30 bg-muted/10 p-3">
        <Avatar
          src={attempt.user?.avatar_url}
          name={
            attempt.user?.full_name ||
            'Unknown'
          }
        />

        <div className="min-w-0">
          <p className="truncate font-medium">
            {attempt.user?.full_name ||
              'Unknown'}
          </p>

          <p className="truncate text-sm text-muted-foreground">
            {attempt.user?.email ||
              'No email'}
          </p>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// TIMELINE
// ============================================================

function Timeline({
  attempt,
}: {
  attempt: Attempt;
}) {
  return (
    <section>
      <h4 className="mb-3 text-sm font-medium">
        Timeline
      </h4>

      <div className="space-y-2 text-sm">
        <TimelineItem
          label="Started"
          value={formatDate(
            attempt.started_at,
          )}
        />

        {attempt.submitted_at && (
          <TimelineItem
            label="Submitted"
            value={formatDate(
              attempt.submitted_at,
            )}
          />
        )}

        {attempt.expires_at && (
          <TimelineItem
            label="Expires"
            value={formatDate(
              attempt.expires_at,
            )}
          />
        )}
      </div>
    </section>
  );
}

// ============================================================
// TIMELINE ITEM
// ============================================================

function TimelineItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between gap-4 rounded-lg border border-border/30 bg-muted/10 p-2">
      <span className="text-muted-foreground">
        {label}
      </span>

      <span className="text-right font-medium">
        {value}
      </span>
    </div>
  );
}

// ============================================================
// RESULTS BREAKDOWN
// ============================================================

function ResultsBreakdown({
  result,
}: {
  result: AttemptResult;
}) {
  const pointsPercentage =
    result.total_points > 0
      ? (result.earned_points /
          result.total_points) *
        100
      : 0;

  return (
    <section>
      <h4 className="mb-3 text-sm font-medium">
        Results Breakdown
      </h4>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <ResultMetric
          value={result.correct_answers}
          label="Correct"
          className="text-emerald-500"
        />

        <ResultMetric
          value={result.incorrect_answers}
          label="Incorrect"
          className="text-rose-500"
        />

        <ResultMetric
          value={result.skipped_answers}
          label="Skipped"
          className="text-amber-500"
        />

        <ResultMetric
          value={result.total_questions}
          label="Total"
          className="text-blue-500"
        />
      </div>

      <div className="mt-3 rounded-xl border border-border/30 bg-muted/10 p-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">
            Points
          </span>

          <span className="font-medium">
            {result.earned_points} /{' '}
            {result.total_points}
          </span>
        </div>

        <Progress
          value={pointsPercentage}
          className="mt-1 h-1.5"
        />
      </div>
    </section>
  );
}

// ============================================================
// RESULT METRIC
// ============================================================

function ResultMetric({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className: string;
}) {
  return (
    <div className="rounded-xl border border-border/30 bg-muted/10 p-3 text-center">
      <p
        className={cn(
          'text-2xl font-bold',
          className,
        )}
      >
        {value}
      </p>

      <p className="text-xs text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

// ============================================================
// SKELETON
// ============================================================

function AdminAttemptsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>

          <Skeleton className="h-10 w-24 rounded-xl" />
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
          {Array.from(
            { length: 7 },
            (_, index) => (
              <Skeleton
                key={index}
                className="h-20 rounded-2xl"
              />
            ),
          )}
        </div>

        {/* Filters */}
        <div className="mt-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
            <Skeleton className="h-10 w-45 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
          </div>

          <Skeleton className="mt-4 h-100 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// ERROR BOUNDARY EXPORT
// ============================================================

export default function AdminAttemptsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'Admin attempts page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminAttemptsContent />
    </ErrorBoundary>
  );
}