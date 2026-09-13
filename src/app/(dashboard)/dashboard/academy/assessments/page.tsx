'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';

import Link from 'next/link';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  GraduationCap,
  LayoutGrid,
  List as ListIcon,
  Loader2,
  Medal,
  RefreshCw,
  Search,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================================
// TYPES
// ============================================================

type AssessmentType =
  | 'practice'
  | 'course'
  | 'professional'
  | 'certification';

type AttemptStatus =
  | 'in_progress'
  | 'submitted'
  | 'expired'
  | 'graded';

interface AssessmentResult {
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
  result?: AssessmentResult | null;
}

interface Assessment {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  assessment_type: AssessmentType;
  question_count: number;
  duration_minutes: number;
  passing_percentage: number;
  max_attempts: number;
  is_paid: boolean;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  course_id: string | null;
  course_title: string | null;
  course_slug: string | null;
  attempts: Attempt[];
}

interface Stats {
  total: number;
  attempted: number;
  completed: number;
  passed: number;
  failed: number;
  inProgress: number;
  avgScore: number;
  certifications: number;
  professional: number;
}

// ============================================================
// CONFIG
// ============================================================

const TYPE_CONFIG: Record<
  AssessmentType,
  {
    label: string;
    description: string;
    icon: typeof Target;
    className: string;
    iconClassName: string;
  }
> = {
  practice: {
    label: 'Practice',
    description: 'Build confidence',
    icon: Zap,
    className:
      'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    iconClassName: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },

  course: {
    label: 'Course Assessment',
    description: 'Test your learning',
    icon: BookOpen,
    className:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    iconClassName:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },

  professional: {
    label: 'Professional',
    description: 'Validate your skills',
    icon: Trophy,
    className:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    iconClassName:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },

  certification: {
    label: 'Certification',
    description: 'Earn your credential',
    icon: GraduationCap,
    className:
      'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    iconClassName:
      'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  },
};

const SORT_OPTIONS = [
  {
    value: 'recent',
    label: 'Recently Added',
  },
  {
    value: 'activity',
    label: 'Recent Activity',
  },
  {
    value: 'score',
    label: 'Highest Score',
  },
  {
    value: 'type',
    label: 'Assessment Type',
  },
];

// ============================================================
// HELPERS
// ============================================================

function formatPrice(
  price: number,
  currency: string,
): string {
  if (!price || price <= 0) {
    return 'Free';
  }

  try {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency || 'NGN',
      maximumFractionDigits: 0,
    }).format(price);
  } catch {
    return `${currency || 'NGN'} ${price}`;
  }
}

function getLatestAttempt(
  attempts: Attempt[],
): Attempt | null {
  if (!attempts.length) {
    return null;
  }

  return attempts.reduce((latest, current) => {
    return new Date(current.started_at).getTime() >
      new Date(latest.started_at).getTime()
      ? current
      : latest;
  }, attempts[0]);
}

function getBestAttempt(
  attempts: Attempt[],
): Attempt | null {
  const graded = attempts.filter(
    (attempt) =>
      attempt.status === 'graded' &&
      attempt.result,
  );

  if (!graded.length) {
    return null;
  }

  return graded.reduce((best, current) => {
    const bestScore = best.result?.percentage ?? 0;
    const currentScore =
      current.result?.percentage ?? 0;

    return currentScore > bestScore
      ? current
      : best;
  }, graded[0]);
}

function getBestScore(
  attempts: Attempt[],
): number | null {
  return getBestAttempt(attempts)?.result?.percentage ?? null;
}

function hasPassed(
  attempts: Attempt[],
): boolean {
  return attempts.some(
    (attempt) =>
      attempt.status === 'graded' &&
      attempt.result?.passed === true,
  );
}

function hasInProgress(
  attempts: Attempt[],
): boolean {
  return attempts.some(
    (attempt) => attempt.status === 'in_progress',
  );
}

function getAssessmentStatus(
  attempts: Attempt[],
): 'in_progress' | 'passed' | 'failed' | 'submitted' | 'expired' | 'not_started' {
  if (hasInProgress(attempts)) {
    return 'in_progress';
  }

  if (hasPassed(attempts)) {
    return 'passed';
  }

  if (
    attempts.some(
      (attempt) =>
        attempt.status === 'graded' &&
        attempt.result?.passed === false,
    )
  ) {
    return 'failed';
  }

  if (
    attempts.some(
      (attempt) => attempt.status === 'submitted',
    )
  ) {
    return 'submitted';
  }

  if (
    attempts.some(
      (attempt) => attempt.status === 'expired',
    )
  ) {
    return 'expired';
  }

  return 'not_started';
}

function formatRelativeDate(
  dateString: string,
): string {
  const date = new Date(dateString);
  const now = new Date();

  const diff =
    now.getTime() - date.getTime();

  const minutes = Math.floor(
    diff / 1000 / 60,
  );

  if (minutes < 1) {
    return 'Just now';
  }

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days}d ago`;
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear()
      ? 'numeric'
      : undefined,
  });
}

// ============================================================
// STATUS BADGE
// ============================================================

function StatusBadge({
  attempts,
}: {
  attempts: Attempt[];
}) {
  const status = getAssessmentStatus(attempts);

  const config = {
    in_progress: {
      label: 'In Progress',
      icon: Clock,
      className:
        'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    },

    passed: {
      label: 'Passed',
      icon: CheckCircle2,
      className:
        'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    },

    failed: {
      label: 'Failed',
      icon: X,
      className:
        'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    },

    submitted: {
      label: 'Submitted',
      icon: Timer,
      className:
        'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    },

    expired: {
      label: 'Expired',
      icon: X,
      className:
        'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    },

    not_started: {
      label: 'Not Started',
      icon: Clock,
      className:
        'bg-muted text-muted-foreground border-border/50',
    },
  }[status];

  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1.5 text-[11px] font-medium',
        config.className,
      )}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}

// ============================================================
// MAIN CONTENT
// ============================================================

function MyAssessmentsContent() {
  const { user } = useAuth();
  const { addError } = useToast();

  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const isMounted = useRef(true);

  const [
    assessments,
    setAssessments,
  ] = useState<Assessment[]>([]);

  const [
    stats,
    setStats,
  ] = useState<Stats | null>(null);

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    isRefreshing,
    setIsRefreshing,
  ] = useState(false);

  const [
    searchQuery,
    setSearchQuery,
  ] = useState('');

  const [
    typeFilter,
    setTypeFilter,
  ] = useState('all');

  const [
    statusFilter,
    setStatusFilter,
  ] = useState('all');

  const [
    sortBy,
    setSortBy,
  ] = useState('activity');

  const [
    viewMode,
    setViewMode,
  ] = useState<'grid' | 'list'>('grid');

  // ============================================================
  // MOUNT
  // ============================================================

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  // ============================================================
  // FETCH ASSESSMENTS
  // ============================================================

  const fetchAssessments = useCallback(
    async (refresh = false) => {
      if (!user) {
        if (isMounted.current) {
          setIsLoading(false);
        }

        return;
      }

      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        // --------------------------------------------------------
        // 1. FETCH ALL PUBLISHED ASSESSMENTS
        // --------------------------------------------------------

        const {
          data: examsData,
          error: examsError,
        } = await supabase
          .from('academy_exams')
          .select(`
            id,
            title,
            slug,
            description,
            assessment_type,
            question_count,
            duration_minutes,
            passing_percentage,
            max_attempts,
            is_paid,
            price,
            currency,
            status,
            created_at,
            course_id,
            academy_courses!left (
              title,
              slug
            )
          `)
          .eq('status', 'published')
          .order('created_at', {
            ascending: false,
          });

        if (examsError) {
          throw examsError;
        }

        // --------------------------------------------------------
        // 2. FETCH CURRENT USER ATTEMPTS
        // --------------------------------------------------------

        const {
          data: attemptsData,
          error: attemptsError,
        } = await supabase
          .from('academy_exam_attempts')
          .select(`
            id,
            user_id,
            exam_id,
            attempt_number,
            started_at,
            expires_at,
            submitted_at,
            status,
            academy_assessment_results (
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
          `)
          .eq('user_id', user.id)
          .order('started_at', {
            ascending: false,
          });

        if (attemptsError) {
          throw attemptsError;
        }

        // --------------------------------------------------------
        // 3. MAP ATTEMPTS TO EXAMS
        // --------------------------------------------------------

        const attemptsByExam =
          new Map<string, Attempt[]>();

        (attemptsData || []).forEach(
          (rawAttempt: any) => {
            const resultData =
              rawAttempt.academy_assessment_results;

            const result: AssessmentResult | null =
              Array.isArray(resultData)
                ? resultData[0] ?? null
                : resultData ?? null;

            const attempt: Attempt = {
              id: rawAttempt.id,
              user_id: rawAttempt.user_id,
              exam_id: rawAttempt.exam_id,
              attempt_number:
                rawAttempt.attempt_number,
              started_at:
                rawAttempt.started_at,
              expires_at:
                rawAttempt.expires_at,
              submitted_at:
                rawAttempt.submitted_at,
              status:
                rawAttempt.status,
              result,
            };

            const existing =
              attemptsByExam.get(
                rawAttempt.exam_id,
              ) || [];

            existing.push(attempt);

            attemptsByExam.set(
              rawAttempt.exam_id,
              existing,
            );
          },
        );

        // --------------------------------------------------------
        // 4. BUILD ASSESSMENT LIST
        // --------------------------------------------------------

        const assessmentList: Assessment[] =
          (examsData || []).map(
            (exam: any) => ({
              id: exam.id,
              title: exam.title,
              slug: exam.slug,
              description:
                exam.description,
              assessment_type:
                exam.assessment_type,
              question_count:
                exam.question_count,
              duration_minutes:
                exam.duration_minutes,
              passing_percentage:
                exam.passing_percentage,
              max_attempts:
                exam.max_attempts,
              is_paid:
                exam.is_paid,
              price:
                exam.price,
              currency:
                exam.currency,
              status:
                exam.status,
              created_at:
                exam.created_at,
              course_id:
                exam.course_id || null,
              course_title:
                exam.academy_courses?.title ||
                null,
              course_slug:
                exam.academy_courses?.slug ||
                null,
              attempts:
                attemptsByExam.get(exam.id) ||
                [],
            }),
          );

        // --------------------------------------------------------
        // 5. CALCULATE USER STATS
        // --------------------------------------------------------

        const allAttempts =
          attemptsData || [];

        const completedAttempts =
          allAttempts.filter(
            (attempt: any) =>
              attempt.status === 'graded',
          );

        const passedAttempts =
          allAttempts.filter((attempt: any) => {
            const result =
              Array.isArray(
                attempt.academy_assessment_results,
              )
                ? attempt
                    .academy_assessment_results[0]
                : attempt.academy_assessment_results;

            return (
              attempt.status === 'graded' &&
              result?.passed === true
            );
          });

        const failedAttempts =
          allAttempts.filter(
            (attempt: any) => {
              const result =
                Array.isArray(
                  attempt.academy_assessment_results,
                )
                  ? attempt
                      .academy_assessment_results[0]
                  : attempt.academy_assessment_results;

              return (
                attempt.status === 'graded' &&
                result?.passed === false
              );
            },
          );

        const inProgressAttempts =
          allAttempts.filter(
            (attempt: any) =>
              attempt.status === 'in_progress',
          );

        const scores = allAttempts
          .map((attempt: any) => {
            const result =
              Array.isArray(
                attempt.academy_assessment_results,
              )
                ? attempt
                    .academy_assessment_results[0]
                : attempt.academy_assessment_results;

            return result?.percentage;
          })
          .filter(
            (score): score is number =>
              typeof score === 'number',
          );

        const avgScore =
          scores.length > 0
            ? Math.round(
                scores.reduce(
                  (sum, score) =>
                    sum + score,
                  0,
                ) / scores.length,
              )
            : 0;

        const certifications =
          allAttempts.filter(
            (attempt: any) => {
              const exam = assessmentList.find(
                (item) =>
                  item.id ===
                  attempt.exam_id,
              );

              const result =
                Array.isArray(
                  attempt.academy_assessment_results,
                )
                  ? attempt
                      .academy_assessment_results[0]
                  : attempt.academy_assessment_results;

              return (
                exam?.assessment_type ===
                  'certification' &&
                result?.passed === true
              );
            },
          ).length;

        const professional =
          allAttempts.filter(
            (attempt: any) => {
              const exam = assessmentList.find(
                (item) =>
                  item.id ===
                  attempt.exam_id,
              );

              const result =
                Array.isArray(
                  attempt.academy_assessment_results,
                )
                  ? attempt
                      .academy_assessment_results[0]
                  : attempt.academy_assessment_results;

              return (
                exam?.assessment_type ===
                  'professional' &&
                result?.passed === true
              );
            },
          ).length;

        if (!isMounted.current) {
          return;
        }

        setAssessments(
          assessmentList,
        );

        setStats({
          total:
            assessmentList.length,
          attempted:
            new Set(
              allAttempts.map(
                (attempt: any) =>
                  attempt.exam_id,
              ),
            ).size,
          completed:
            completedAttempts.length,
          passed:
            passedAttempts.length,
          failed:
            failedAttempts.length,
          inProgress:
            inProgressAttempts.length,
          avgScore,
          certifications,
          professional,
        });
      } catch (error) {
        console.error(
          'Error fetching assessments:',
          error,
        );

        if (isMounted.current) {
          addError(
            'Failed to load your assessments',
          );
        }
      } finally {
        if (isMounted.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [
      user,
      supabase,
      addError,
    ],
  );

  // ============================================================
  // INITIAL FETCH
  // ============================================================

  useEffect(() => {
    void fetchAssessments();
  }, [fetchAssessments]);

  // ============================================================
  // FILTER + SORT
  // ============================================================

  const filteredAssessments =
    useMemo(() => {
      let result = [
        ...assessments,
      ];

      // Search
      if (searchQuery.trim()) {
        const query =
          searchQuery
            .trim()
            .toLowerCase();

        result =
          result.filter(
            (assessment) =>
              assessment.title
                .toLowerCase()
                .includes(query) ||
              assessment.description
                ?.toLowerCase()
                .includes(query) ||
              assessment.course_title
                ?.toLowerCase()
                .includes(query),
          );
      }

      // Type
      if (typeFilter !== 'all') {
        result =
          result.filter(
            (assessment) =>
              assessment.assessment_type ===
              typeFilter,
          );
      }

      // Status
      if (statusFilter !== 'all') {
        result =
          result.filter(
            (assessment) =>
              getAssessmentStatus(
                assessment.attempts,
              ) === statusFilter,
          );
      }

      // Sort
      result.sort((a, b) => {
        switch (sortBy) {
          case 'recent':
            return (
              new Date(
                b.created_at,
              ).getTime() -
              new Date(
                a.created_at,
              ).getTime()
            );

          case 'activity': {
            const aLatest =
              getLatestAttempt(
                a.attempts,
              );

            const bLatest =
              getLatestAttempt(
                b.attempts,
              );

            const aDate =
              aLatest
                ? new Date(
                    aLatest.started_at,
                  ).getTime()
                : new Date(
                    a.created_at,
                  ).getTime();

            const bDate =
              bLatest
                ? new Date(
                    bLatest.started_at,
                  ).getTime()
                : new Date(
                    b.created_at,
                  ).getTime();

            return bDate - aDate;
          }

          case 'score':
            return (
              (getBestScore(
                b.attempts,
              ) ?? -1) -
              (getBestScore(
                a.attempts,
              ) ?? -1)
            );

          case 'type': {
            const order: Record<
              AssessmentType,
              number
            > = {
              certification: 0,
              professional: 1,
              course: 2,
              practice: 3,
            };

            return (
              order[
                b.assessment_type
              ] -
              order[
                a.assessment_type
              ]
            );
          }

          default:
            return 0;
        }
      });

      return result;
    }, [
      assessments,
      searchQuery,
      typeFilter,
      statusFilter,
      sortBy,
    ]);

  // ============================================================
  // RESET FILTERS
  // ============================================================

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setStatusFilter('all');
    setSortBy('activity');
  };

  const hasFilters =
    searchQuery.trim() ||
    typeFilter !== 'all' ||
    statusFilter !== 'all';

  // ============================================================
  // LOADING
  // ============================================================

  if (isLoading) {
    return <AssessmentsSkeleton />;
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-background">
      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 left-1/4 h-72 w-72 rounded-full bg-primary/8 blur-3xl" />
          <div className="absolute top-20 right-0 h-80 w-80 rounded-full bg-purple-500/6 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Target className="h-5 w-5" />
                </div>

                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  Academy
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                My Assessments
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Test your knowledge, track your progress,
                and earn credentials that help you stand out.
              </p>

              {stats && (
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span>
                      <strong className="text-foreground">
                        {stats.passed}
                      </strong>{' '}
                      passed
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    <span>
                      <strong className="text-foreground">
                        {stats.avgScore}%
                      </strong>{' '}
                      average
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-purple-500" />
                    <span>
                      <strong className="text-foreground">
                        {stats.certifications}
                      </strong>{' '}
                      certifications
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-xl"
                onClick={() =>
                  void fetchAssessments(true)
                }
                disabled={isRefreshing}
                aria-label="Refresh assessments"
              >
                {isRefreshing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>

              <Link href="/academy/assessments">
                <Button className="h-10 gap-2 rounded-xl px-5 shadow-lg shadow-primary/20">
                  <Target className="h-4 w-4" />
                  Browse Assessments
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================
          PERFORMANCE OVERVIEW
      ====================================================== */}

      {stats && (
        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <PerformanceCard
              label="Assessments"
              value={stats.total}
              helper={`${stats.attempted} attempted`}
              icon={Target}
              className="text-primary"
            />

            <PerformanceCard
              label="Passed"
              value={stats.passed}
              helper={`${stats.completed} completed`}
              icon={CheckCircle2}
              className="text-emerald-500"
            />

            <PerformanceCard
              label="Average Score"
              value={`${stats.avgScore}%`}
              helper={
                stats.avgScore >= 70
                  ? 'Strong performance'
                  : 'Keep improving'
              }
              icon={TrendingUp}
              className="text-amber-500"
            />

            <PerformanceCard
              label="Credentials"
              value={
                stats.certifications +
                stats.professional
              }
              helper={`${stats.certifications} certifications`}
              icon={Award}
              className="text-purple-500"
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3">
            <MiniStat
              label="In Progress"
              value={stats.inProgress}
              icon={Clock}
            />

            <MiniStat
              label="Failed"
              value={stats.failed}
              icon={X}
            />

            <MiniStat
              label="Professional"
              value={stats.professional}
              icon={Trophy}
            />
          </div>
        </section>
      )}

      {/* ======================================================
          TOOLBAR
      ====================================================== */}

      <section className="mx-auto max-w-7xl px-4 pb-5 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border/50 bg-card/50 p-3 shadow-sm backdrop-blur-xl">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search */}
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(
                    event.target.value,
                  )
                }
                placeholder="Search assessments, courses..."
                className="h-10 rounded-xl border-border/50 bg-background/60 pl-9 pr-9"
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

            {/* Filters */}
            <div className="flex gap-2 overflow-x-auto pb-0.5">
              <Select
                value={typeFilter}
                onValueChange={setTypeFilter}
              >
                <SelectTrigger className="h-10 w-36 shrink-0 rounded-xl border-border/50 bg-background/60">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">
                    All Types
                  </SelectItem>
                  <SelectItem value="practice">
                    Practice
                  </SelectItem>
                  <SelectItem value="course">
                    Course
                  </SelectItem>
                  <SelectItem value="professional">
                    Professional
                  </SelectItem>
                  <SelectItem value="certification">
                    Certification
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={setStatusFilter}
              >
                <SelectTrigger className="h-10 w-36 shrink-0 rounded-xl border-border/50 bg-background/60">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">
                    All Status
                  </SelectItem>
                  <SelectItem value="not_started">
                    Not Started
                  </SelectItem>
                  <SelectItem value="in_progress">
                    In Progress
                  </SelectItem>
                  <SelectItem value="passed">
                    Passed
                  </SelectItem>
                  <SelectItem value="failed">
                    Failed
                  </SelectItem>
                  <SelectItem value="expired">
                    Expired
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={sortBy}
                onValueChange={setSortBy}
              >
                <SelectTrigger className="h-10 w-40 shrink-0 rounded-xl border-border/50 bg-background/60">
                  <SelectValue placeholder="Sort" />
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

              <div className="flex shrink-0 items-center rounded-xl border border-border/50 bg-background/60 p-1">
                <button
                  type="button"
                  onClick={() =>
                    setViewMode('grid')
                  }
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg transition-all',
                    viewMode === 'grid'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setViewMode('list')
                  }
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg transition-all',
                    viewMode === 'list'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )}
                  aria-label="List view"
                >
                  <ListIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Result meta */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground sm:text-sm">
            Showing{' '}
            <span className="font-semibold text-foreground">
              {filteredAssessments.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-foreground">
              {assessments.length}
            </span>{' '}
            assessments
          </p>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-8 rounded-lg text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>
      </section>

      {/* ======================================================
          ASSESSMENTS
      ====================================================== */}

      <main className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        {filteredAssessments.length > 0 ? (
          <div
            className={cn(
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'
                : 'space-y-3',
            )}
          >
            {filteredAssessments.map(
              (assessment) =>
                viewMode === 'grid' ? (
                  <AssessmentCard
                    key={assessment.id}
                    assessment={assessment}
                  />
                ) : (
                  <AssessmentListItem
                    key={assessment.id}
                    assessment={assessment}
                  />
                ),
            )}
          </div>
        ) : (
          <EmptyState
            hasFilters={Boolean(
              hasFilters,
            )}
            onClear={clearFilters}
          />
        )}
      </main>
    </div>
  );
}

// ============================================================
// PERFORMANCE CARD
// ============================================================

function PerformanceCard({
  label,
  value,
  helper,
  icon: Icon,
  className,
}: {
  label: string;
  value: string | number;
  helper: string;
  icon: typeof Target;
  className: string;
}) {
  return (
    <Card className="relative overflow-hidden rounded-2xl border-border/50 bg-card/60 p-4 backdrop-blur-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {label}
          </p>

          <p className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            {value}
          </p>

          <p className="mt-1 text-[11px] text-muted-foreground">
            {helper}
          </p>
        </div>

        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-current/10',
            className,
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// MINI STAT
// ============================================================

function MiniStat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Target;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border/40 bg-card/30 px-3 py-2.5">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />

      <div className="min-w-0">
        <p className="truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>

        <p className="text-sm font-bold">
          {value}
        </p>
      </div>
    </div>
  );
}

// ============================================================
// ASSESSMENT CARD
// ============================================================

function AssessmentCard({
  assessment,
}: {
  assessment: Assessment;
}) {
  const config =
    TYPE_CONFIG[
      assessment.assessment_type
    ];

  const Icon = config.icon;

  const attempts =
    assessment.attempts;

  const bestScore =
    getBestScore(attempts);

  const passed =
    hasPassed(attempts);

  const inProgress =
    hasInProgress(attempts);

  const latestAttempt =
    getLatestAttempt(attempts);

  const attemptCount =
    attempts.length;

  const hasReachedMaxAttempts =
    assessment.max_attempts > 0 &&
    attemptCount >=
      assessment.max_attempts;

  return (
    <Card className="group relative overflow-hidden rounded-2xl border-border/50 bg-card/60 backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5">
      {/* Type accent */}
      <div
        className={cn(
          'absolute inset-x-0 top-0 h-0.5',
          assessment.assessment_type ===
            'practice' &&
            'bg-blue-500',
          assessment.assessment_type ===
            'course' &&
            'bg-emerald-500',
          assessment.assessment_type ===
            'professional' &&
            'bg-amber-500',
          assessment.assessment_type ===
            'certification' &&
            'bg-purple-500',
        )}
      />

      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3">
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
              config.iconClassName,
            )}
          >
            <Icon className="h-5 w-5" />
          </div>

          <div className="flex flex-wrap justify-end gap-1.5">
            <Badge
              variant="outline"
              className={cn(
                'text-[10px] font-medium',
                config.className,
              )}
            >
              {config.label}
            </Badge>

            <StatusBadge
              attempts={attempts}
            />
          </div>
        </div>

        {/* Title */}
        <div className="mt-4">
          <Link
            href={`/academy/assessments/${assessment.slug}`}
            className="group/title"
          >
            <h3 className="line-clamp-2 text-base font-bold leading-6 transition-colors group-hover/title:text-primary">
              {assessment.title}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
            {assessment.description ||
              config.description}
          </p>
        </div>

        {/* Course */}
        {assessment.course_title && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted/30 px-2.5 py-2 text-xs text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5 shrink-0" />

            <span className="truncate">
              {assessment.course_title}
            </span>
          </div>
        )}

        {/* Meta */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-border/40 py-3">
          <MetaItem
            icon={FileText}
            label="Questions"
            value={`${assessment.question_count}`}
          />

          <MetaItem
            icon={Clock}
            label="Duration"
            value={`${assessment.duration_minutes}m`}
          />

          <MetaItem
            icon={Target}
            label="Pass mark"
            value={`${assessment.passing_percentage}%`}
          />
        </div>

        {/* Score */}
        {bestScore !== null ? (
          <div className="mt-4 rounded-xl bg-muted/30 p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Best Score
                </p>

                <p
                  className={cn(
                    'mt-0.5 text-lg font-bold',
                    passed
                      ? 'text-emerald-500'
                      : 'text-amber-500',
                  )}
                >
                  {bestScore}%
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] text-muted-foreground">
                  {attemptCount}{' '}
                  attempt
                  {attemptCount !== 1
                    ? 's'
                    : ''}
                </p>

                {latestAttempt && (
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {formatRelativeDate(
                      latestAttempt.started_at,
                    )}
                  </p>
                )}
              </div>
            </div>

            <Progress
              value={bestScore}
              className="mt-2 h-1.5"
            />
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-border/50 bg-muted/20 px-3 py-2.5">
            <Target className="h-4 w-4 text-muted-foreground" />

            <span className="text-xs text-muted-foreground">
              You haven't attempted this assessment yet.
            </span>
          </div>
        )}

        {/* Bottom */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            {assessment.is_paid &&
            assessment.price > 0 ? (
              <div>
                <p className="text-[10px] text-muted-foreground">
                  Assessment fee
                </p>

                <p className="text-sm font-bold">
                  {formatPrice(
                    assessment.price,
                    assessment.currency,
                  )}
                </p>
              </div>
            ) : (
              <Badge
                variant="outline"
                className="border-emerald-500/20 bg-emerald-500/10 text-[10px] text-emerald-600 dark:text-emerald-400"
              >
                Free
              </Badge>
            )}
          </div>

          <AssessmentAction
            assessment={assessment}
            inProgress={inProgress}
            passed={passed}
            latestAttempt={latestAttempt}
            hasReachedMaxAttempts={
              hasReachedMaxAttempts
            }
          />
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// LIST ITEM
// ============================================================

function AssessmentListItem({
  assessment,
}: {
  assessment: Assessment;
}) {
  const config =
    TYPE_CONFIG[
      assessment.assessment_type
    ];

  const Icon = config.icon;

  const attempts =
    assessment.attempts;

  const bestScore =
    getBestScore(attempts);

  const passed =
    hasPassed(attempts);

  const inProgress =
    hasInProgress(attempts);

  const latestAttempt =
    getLatestAttempt(attempts);

  const hasReachedMaxAttempts =
    assessment.max_attempts > 0 &&
    attempts.length >=
      assessment.max_attempts;

  return (
    <Card className="rounded-2xl border-border/50 bg-card/60 p-4 backdrop-blur-xl transition-all hover:border-primary/20">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* Icon */}
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
            config.iconClassName,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>

        {/* Main */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="outline"
              className={cn(
                'text-[10px]',
                config.className,
              )}
            >
              {config.label}
            </Badge>

            <StatusBadge
              attempts={attempts}
            />

            {assessment.is_paid &&
              assessment.price > 0 && (
                <Badge
                  variant="outline"
                  className="border-amber-500/20 bg-amber-500/10 text-[10px] text-amber-600 dark:text-amber-400"
                >
                  Premium
                </Badge>
              )}
          </div>

          <Link
            href={`/academy/assessments/${assessment.slug}`}
          >
            <h3 className="mt-1 truncate font-semibold hover:text-primary">
              {assessment.title}
            </h3>
          </Link>

          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
            {assessment.description ||
              config.description}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>
              {assessment.question_count}{' '}
              questions
            </span>

            <span>•</span>

            <span>
              {assessment.duration_minutes}{' '}
              min
            </span>

            <span>•</span>

            <span>
              {assessment.passing_percentage}%
              {' '}to pass
            </span>

            {assessment.course_title && (
              <>
                <span>•</span>
                <span className="max-w-48 truncate">
                  {assessment.course_title}
                </span>
              </>
            )}

            {bestScore !== null && (
              <>
                <span>•</span>

                <span
                  className={
                    passed
                      ? 'text-emerald-500'
                      : 'text-amber-500'
                  }
                >
                  Best: {bestScore}%
                </span>
              </>
            )}
          </div>
        </div>

        {/* Action */}
        <div className="flex shrink-0 items-center gap-3">
          {assessment.is_paid &&
            assessment.price > 0 && (
              <div className="hidden text-right sm:block">
                <p className="text-[10px] text-muted-foreground">
                  Price
                </p>

                <p className="text-sm font-semibold">
                  {formatPrice(
                    assessment.price,
                    assessment.currency,
                  )}
                </p>
              </div>
            )}

          <AssessmentAction
            assessment={assessment}
            inProgress={inProgress}
            passed={passed}
            latestAttempt={latestAttempt}
            hasReachedMaxAttempts={
              hasReachedMaxAttempts
            }
          />
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// META ITEM
// ============================================================

function MetaItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof FileText;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
        <Icon className="h-3 w-3" />
        <span>{label}</span>
      </div>

      <p className="mt-0.5 truncate text-xs font-semibold">
        {value}
      </p>
    </div>
  );
}

// ============================================================
// ACTION
// ============================================================

function AssessmentAction({
  assessment,
  inProgress,
  passed,
  latestAttempt,
  hasReachedMaxAttempts,
}: {
  assessment: Assessment;
  inProgress: boolean;
  passed: boolean;
  latestAttempt: Attempt | null;
  hasReachedMaxAttempts: boolean;
}) {
  if (inProgress && latestAttempt) {
    return (
      <Link
        href={`/academy/assessments/${assessment.slug}/attempt/${latestAttempt.id}`}
      >
        <Button className="h-9 gap-1.5 rounded-xl px-4 text-xs">
          <Clock className="h-3.5 w-3.5" />
          Continue
        </Button>
      </Link>
    );
  }

  if (passed) {
    return (
      <Link
        href={`/academy/assessments/${assessment.slug}`}
      >
        <Button
          variant="outline"
          className="h-9 gap-1.5 rounded-xl px-4 text-xs"
        >
          <Eye className="h-3.5 w-3.5" />
          Review
        </Button>
      </Link>
    );
  }

  if (hasReachedMaxAttempts) {
    return (
      <Link
        href={`/academy/assessments/${assessment.slug}`}
      >
        <Button
          variant="outline"
          className="h-9 gap-1.5 rounded-xl px-4 text-xs"
        >
          View Details
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </Link>
    );
  }

  const hasAttempts =
    assessment.attempts.length > 0;

  return (
    <Link
      href={`/academy/assessments/${assessment.slug}`}
    >
      <Button className="h-9 gap-1.5 rounded-xl px-4 text-xs shadow-sm">
        {hasAttempts ? (
          <>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </>
        ) : (
          <>
            <Target className="h-3.5 w-3.5" />
            Start
          </>
        )}
      </Button>
    </Link>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

function EmptyState({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <Card className="rounded-2xl border-border/50 bg-card/50 px-6 py-16 text-center backdrop-blur-xl">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Search className="h-7 w-7" />
        </div>

        <h3 className="mt-5 text-lg font-bold">
          {hasFilters
            ? 'No matching assessments'
            : 'No assessments available'}
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {hasFilters
            ? 'Try changing your search or filters to find what you are looking for.'
            : 'Published assessments will appear here when they become available.'}
        </p>

        {hasFilters && (
          <Button
            variant="outline"
            onClick={onClear}
            className="mt-5 rounded-xl"
          >
            Clear filters
          </Button>
        )}
      </div>
    </Card>
  );
}

// ============================================================
// SKELETON
// ============================================================

function AssessmentsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="border-b border-border/40">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Skeleton className="h-5 w-24" />

          <Skeleton className="mt-4 h-10 w-64" />

          <Skeleton className="mt-3 h-5 w-full max-w-xl" />

          <Skeleton className="mt-5 h-5 w-80" />
        </div>
      </div>

      {/* Stats */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({
            length: 4,
          }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-24 rounded-2xl"
            />
          ))}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-3">
          {Array.from({
            length: 3,
          }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-14 rounded-xl"
            />
          ))}
        </div>
      </div>

      {/* Toolbar */}
      <div className="mx-auto max-w-7xl px-4 pb-5 sm:px-6 lg:px-8">
        <Skeleton className="h-16 rounded-2xl" />
      </div>

      {/* Cards */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 pb-12 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
        {Array.from({
          length: 6,
        }).map((_, index) => (
          <Skeleton
            key={index}
            className="h-96 rounded-2xl"
          />
        ))}
      </div>
    </div>
  );
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

export default function MyAssessmentsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'My assessments page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      
<ComingSoonWrapper pageKey="assessment_dashboard">
        <MyAssessmentsContent />
      </ComingSoonWrapper>
    </ErrorBoundary>
  );
}