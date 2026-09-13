'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';

import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Eye,
  GraduationCap,
  LayoutGrid,
  List as ListIcon,
  Medal,
  Search,
  Target,
  TrendingUp,
  Trophy,
  X,
  AlertCircle,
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

  exam: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    assessment_type:
      | 'practice'
      | 'course'
      | 'professional'
      | 'certification';
    passing_percentage: number;
    question_count: number;
    duration_minutes: number;
    course_id: string | null;
    course: {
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
    title: string;
    issued_at: string;
  };
}

interface Stats {
  total: number;
  passed: number;
  failed: number;
  avg_score: number;
  best_score: number;
  worst_score: number;
  total_questions: number;
  total_correct: number;
  total_time_spent: number;
  certifications: number;
  professional: number;
}

// ============================================================
// CONFIG
// ============================================================

const TYPE_CONFIG = {
  practice: {
    label: 'Practice',
    icon: Target,
    className:
      'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  },

  course: {
    label: 'Course',
    icon: BookOpen,
    className:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },

  professional: {
    label: 'Professional',
    icon: Trophy,
    className:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },

  certification: {
    label: 'Certification',
    icon: GraduationCap,
    className:
      'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  },
};

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'score_high', label: 'Highest Score' },
  { value: 'score_low', label: 'Lowest Score' },
  { value: 'duration', label: 'Time Taken' },
];

// ============================================================
// HELPERS
// ============================================================

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;

  return `${mins}m ${secs}s`;
}

function getScoreColor(score: number) {
  if (score >= 80) return 'text-emerald-500';
  if (score >= 60) return 'text-amber-500';
  return 'text-rose-500';
}

function getScoreRing(score: number) {
  if (score >= 80) return 'bg-emerald-500/10 border-emerald-500/20';
  if (score >= 60) return 'bg-amber-500/10 border-amber-500/20';
  return 'bg-rose-500/10 border-rose-500/20';
}

// ============================================================
// PAGE
// ============================================================

function MyResultsContent() {
  const { user } = useAuth();
  const { addError } = useToast();

  const supabase = createClient();

  const [results, setResults] = useState<Result[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  // ==========================================================
  // FETCH
  // ==========================================================

  const fetchMyResults = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('academy_assessment_results')
        .select(`
          *,
          academy_exam_attempts!attempt_id (
            id,
            attempt_number,
            started_at,
            submitted_at,
            academy_exams!exam_id (
              id,
              title,
              slug,
              description,
              assessment_type,
              passing_percentage,
              question_count,
              duration_minutes,
              course_id,
              academy_courses!left (
                title,
                slug
              )
            )
          ),
          academy_credentials!left (
            id,
            credential_number,
            title,
            issued_at
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const processedResults: Result[] =
        data?.map((result: any) => {
          const attempt = result.academy_exam_attempts;
          const exam = attempt?.academy_exams;
          const course = exam?.academy_courses;

          const credential = Array.isArray(result.academy_credentials)
            ? result.academy_credentials[0]
            : result.academy_credentials;

          return {
            ...result,

            exam: {
              ...exam,
              course: course || null,
            },

            attempt: {
              id: attempt?.id,
              attempt_number: attempt?.attempt_number,
              started_at: attempt?.started_at,
              submitted_at: attempt?.submitted_at,
            },

            credential: credential || undefined,
          };
        }) || [];

      if (!isMounted.current) return;

      setResults(processedResults);

      const total = processedResults.length;

      const passed = processedResults.filter((r) => r.passed).length;

      const failed = processedResults.filter((r) => !r.passed).length;

      const scores = processedResults.map((r) => Number(r.percentage) || 0);

      const avgScore =
        scores.length > 0
          ? Math.round(
              scores.reduce((sum, score) => sum + score, 0) /
                scores.length,
            )
          : 0;

      const bestScore = scores.length ? Math.max(...scores) : 0;
      const worstScore = scores.length ? Math.min(...scores) : 0;

      const totalQuestions = processedResults.reduce(
        (sum, r) => sum + Number(r.total_questions || 0),
        0,
      );

      const totalCorrect = processedResults.reduce(
        (sum, r) => sum + Number(r.correct_answers || 0),
        0,
      );

      const totalTimeSpent = processedResults.reduce(
        (sum, r) => sum + Number(r.time_spent_seconds || 0),
        0,
      );

      const certifications = processedResults.filter(
        (r) =>
          r.exam?.assessment_type === 'certification' && r.passed,
      ).length;

      const professional = processedResults.filter(
        (r) =>
          r.exam?.assessment_type === 'professional' && r.passed,
      ).length;

      setStats({
        total,
        passed,
        failed,
        avg_score: avgScore,
        best_score: bestScore,
        worst_score: worstScore,
        total_questions: totalQuestions,
        total_correct: totalCorrect,
        total_time_spent: totalTimeSpent,
        certifications,
        professional,
      });
    } catch (error) {
      console.error('Error fetching results:', error);

      if (isMounted.current) {
        addError('Failed to load your assessment results');
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    void fetchMyResults();
  }, [fetchMyResults]);

  // ==========================================================
  // FILTERING
  // ==========================================================

  const filteredResults = useMemo(() => {
    let filtered = [...results];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();

      filtered = filtered.filter(
        (result) =>
          result.exam?.title?.toLowerCase().includes(query) ||
          result.exam?.description?.toLowerCase().includes(query) ||
          result.exam?.course?.title?.toLowerCase().includes(query),
      );
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(
        (result) =>
          result.exam?.assessment_type === typeFilter,
      );
    }

    if (statusFilter !== 'all') {
      const passed = statusFilter === 'passed';

      filtered = filtered.filter(
        (result) => result.passed === passed,
      );
    }

    switch (sortBy) {
      case 'score_high':
        filtered.sort((a, b) => b.percentage - a.percentage);
        break;

      case 'score_low':
        filtered.sort((a, b) => a.percentage - b.percentage);
        break;

      case 'duration':
        filtered.sort(
          (a, b) =>
            a.time_spent_seconds - b.time_spent_seconds,
        );
        break;

      default:
        filtered.sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime(),
        );
    }

    return filtered;
  }, [
    results,
    searchQuery,
    typeFilter,
    statusFilter,
    sortBy,
  ]);

  // ==========================================================
  // LOADING
  // ==========================================================

  if (isLoading) {
    return <MyResultsSkeleton />;
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-background">
      {/* =====================================================
          AMBIENT BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-125 w-125 -translate-x-1/2 rounded-full bg-primary/5 blur-[140px]" />

        <div className="absolute right-0 top-1/3 h-100 w-100 rounded-full bg-purple-500/5 blur-[120px]" />

        <div className="absolute bottom-0 left-0 h-100 w-100 rounded-full bg-sky-500/5 blur-[120px]" />
      </div>

      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="border-b border-border/40 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-primary/20 bg-primary/5 text-primary"
                >
                  <Target className="mr-1.5 h-3.5 w-3.5" />
                  Academy
                </Badge>

                {stats && stats.total > 0 && (
                  <Badge
                    variant="outline"
                    className="rounded-full border-border/50"
                  >
                    {stats.total} assessment
                    {stats.total === 1 ? '' : 's'}
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                My Results
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Review your assessment performance, track your
                progress, and see how your skills are developing.
              </p>
            </div>

            <Link href="/academy/assessments">
              <Button className="h-11 rounded-xl px-5 shadow-lg shadow-primary/20">
                <Target className="mr-2 h-4 w-4" />
                Take Assessment
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================
          OVERVIEW
      ====================================================== */}

      {stats && (
        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
            <OverviewCard
              label="Assessments"
              value={stats.total}
              icon={Target}
            />

            <OverviewCard
              label="Passed"
              value={stats.passed}
              icon={CheckCircle2}
              accent="emerald"
            />

            <OverviewCard
              label="Average"
              value={`${stats.avg_score}%`}
              icon={TrendingUp}
              accent="amber"
            />

            <OverviewCard
              label="Best Score"
              value={`${stats.best_score}%`}
              icon={Trophy}
              accent="purple"
            />

            <OverviewCard
              label="Certificates"
              value={stats.certifications}
              icon={Medal}
              accent="purple"
            />

            <OverviewCard
              label="Professional"
              value={stats.professional}
              icon={Award}
              accent="amber"
            />
          </div>
        </section>
      )}

      {/* =====================================================
          PERFORMANCE SUMMARY
      ====================================================== */}

      {stats && stats.total > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <Card className="overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl">
            <div className="grid gap-0 lg:grid-cols-[1.4fr_1fr]">
              <div className="p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Zap className="h-4 w-4" />
                  </div>

                  <div>
                    <h2 className="font-semibold">
                      Performance Overview
                    </h2>

                    <p className="text-xs text-muted-foreground">
                      Your overall assessment performance
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        'flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-8',
                        getScoreRing(stats.avg_score),
                      )}
                    >
                      <div className="text-center">
                        <p
                          className={cn(
                            'text-2xl font-bold',
                            getScoreColor(stats.avg_score),
                          )}
                        >
                          {stats.avg_score}%
                        </p>

                        <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Average
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="font-semibold">
                        {stats.passed > stats.failed
                          ? 'Strong progress'
                          : 'Keep practicing'}
                      </p>

                      <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                        {stats.passed > stats.failed
                          ? 'You are successfully passing most of your assessments.'
                          : 'Continue practicing and reviewing your weak areas.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3">
                    <MiniMetric
                      label="Correct Answers"
                      value={`${stats.total_correct}/${stats.total_questions}`}
                    />

                    <MiniMetric
                      label="Pass Rate"
                      value={
                        stats.total
                          ? `${Math.round(
                              (stats.passed / stats.total) * 100,
                            )}%`
                          : '0%'
                      }
                    />

                    <MiniMetric
                      label="Time Spent"
                      value={formatTime(stats.total_time_spent)}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-border/40 bg-muted/10 p-5 sm:p-6 lg:border-l lg:border-t-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Score Range
                </p>

                <div className="mt-5 space-y-4">
                  <ScoreRange
                    label="Best Score"
                    value={stats.best_score}
                    accent="emerald"
                  />

                  <ScoreRange
                    label="Average Score"
                    value={stats.avg_score}
                    accent="primary"
                  />

                  <ScoreRange
                    label="Lowest Score"
                    value={stats.worst_score}
                    accent="rose"
                  />
                </div>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* =====================================================
          RESULTS
      ====================================================== */}

      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        {/* FILTER BAR */}

        <Card className="mb-5 rounded-2xl border-border/40 bg-card/60 p-3 backdrop-blur-xl">
          <div className="flex flex-col gap-3 xl:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                placeholder="Search assessments..."
                className="h-10 rounded-xl border-border/40 bg-background/60 pl-9 pr-9"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Select
                value={typeFilter}
                onValueChange={setTypeFilter}
              >
                <SelectTrigger className="h-10 w-35 rounded-xl border-border/40 bg-background/60">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="practice">Practice</SelectItem>
                  <SelectItem value="course">Course</SelectItem>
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
                <SelectTrigger className="h-10 w-35 rounded-xl border-border/40 bg-background/60">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="passed">Passed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-10 w-35 rounded-xl border-border/40 bg-background/60">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex h-10 rounded-xl border border-border/40 bg-background/60 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'flex w-9 items-center justify-center rounded-lg transition',
                    viewMode === 'grid'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'flex w-9 items-center justify-center rounded-lg transition',
                    viewMode === 'list'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                  aria-label="List view"
                >
                  <ListIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Card>

        {/* RESULTS HEADER */}

        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Assessment History</h2>

            <p className="mt-0.5 text-xs text-muted-foreground">
              {filteredResults.length} of {results.length} results
            </p>
          </div>

          {(searchQuery ||
            typeFilter !== 'all' ||
            statusFilter !== 'all') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('all');
                setStatusFilter('all');
                setSortBy('recent');
              }}
              className="rounded-lg text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* RESULTS */}

        {filteredResults.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredResults.map((result) => (
                <ResultCard
                  key={result.id}
                  result={result}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredResults.map((result) => (
                <ResultListItem
                  key={result.id}
                  result={result}
                />
              ))}
            </div>
          )
        ) : (
          <EmptyState
            hasFilters={
              !!searchQuery ||
              typeFilter !== 'all' ||
              statusFilter !== 'all'
            }
            onClear={() => {
              setSearchQuery('');
              setTypeFilter('all');
              setStatusFilter('all');
              setSortBy('recent');
            }}
          />
        )}
      </section>
    </div>
  );
}

// ============================================================
// OVERVIEW CARD
// ============================================================

function OverviewCard({
  label,
  value,
  icon: Icon,
  accent = 'primary',
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  accent?: string;
}) {
  const accents: Record<string, string> = {
    primary: 'bg-primary/10 text-primary',
    emerald: 'bg-emerald-500/10 text-emerald-500',
    amber: 'bg-amber-500/10 text-amber-500',
    purple: 'bg-purple-500/10 text-purple-500',
  };

  return (
    <Card className="rounded-2xl border-border/40 bg-card/60 p-4 backdrop-blur-xl">
      <div
        className={cn(
          'mb-3 flex h-9 w-9 items-center justify-center rounded-xl',
          accents[accent] || accents.primary,
        )}
      >
        <Icon className="h-4 w-4" />
      </div>

      <p className="text-xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </Card>
  );
}

// ============================================================
// MINI METRIC
// ============================================================

function MiniMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border/40 bg-background/40 p-3">
      <p className="text-sm font-semibold">{value}</p>
      <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

// ============================================================
// SCORE RANGE
// ============================================================

function ScoreRange({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  const barColors: Record<string, string> = {
    emerald: 'bg-emerald-500',
    primary: 'bg-primary',
    rose: 'bg-rose-500',
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>

        <span className="font-semibold">{value}%</span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full rounded-full transition-all',
            barColors[accent] || barColors.primary,
          )}
          style={{
            width: `${Math.min(Math.max(value, 0), 100)}%`,
          }}
        />
      </div>
    </div>
  );
}

// ============================================================
// RESULT CARD
// ============================================================

function ResultCard({ result }: { result: Result }) {
  const config =
    TYPE_CONFIG[result.exam?.assessment_type] ||
    TYPE_CONFIG.practice;

  const TypeIcon = config.icon;

  const score = Math.round(result.percentage || 0);

  return (
    <Card className="group overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5">
      <div className="p-5">
        {/* TOP */}

        <div className="flex items-center justify-between gap-3">
          <Badge
            variant="outline"
            className={cn(
              'rounded-full px-2.5 py-1 text-[10px]',
              config.className,
            )}
          >
            <TypeIcon className="mr-1.5 h-3 w-3" />
            {config.label}
          </Badge>

          <StatusBadge passed={result.passed} />
        </div>

        {/* TITLE */}

        <Link
          href={`/academy/results/${result.id}`}
          className="block"
        >
          <h3 className="mt-4 line-clamp-2 min-h-12 text-base font-semibold leading-6 transition-colors group-hover:text-primary">
            {result.exam?.title || 'Assessment'}
          </h3>
        </Link>

        {/* SCORE */}

        <div className="mt-5 flex items-center gap-4">
          <div
            className={cn(
              'flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border',
              getScoreRing(score),
            )}
          >
            <div className="text-center">
              <p
                className={cn(
                  'text-2xl font-bold',
                  getScoreColor(score),
                )}
              >
                {score}%
              </p>

              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                Score
              </p>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            <ResultProgress
              label="Correct"
              value={result.correct_answers}
              total={result.total_questions}
              className="bg-emerald-500"
            />

            <ResultProgress
              label="Incorrect"
              value={result.incorrect_answers}
              total={result.total_questions}
              className="bg-rose-500"
            />

            {result.skipped_answers > 0 && (
              <ResultProgress
                label="Skipped"
                value={result.skipped_answers}
                total={result.total_questions}
                className="bg-muted-foreground"
              />
            )}
          </div>
        </div>

        {/* META */}

        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-border/40 pt-4">
          <MetaItem
            icon={Clock3}
            value={formatTime(result.time_spent_seconds)}
          />

          <MetaItem
            icon={Calendar}
            value={formatDate(result.created_at)}
          />
        </div>

        {result.exam?.course?.title && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5 shrink-0" />

            <span className="truncate">
              {result.exam.course.title}
            </span>
          </div>
        )}

        {/* ACTION */}

        <div className="mt-4 flex gap-2">
          <Link
            href={`/academy/results/${result.id}`}
            className="flex-1"
          >
            <Button className="h-10 w-full rounded-xl">
              <Eye className="mr-2 h-3.5 w-3.5" />
              View Result
            </Button>
          </Link>

          {result.credential && (
            <Link
              href={`/academy/certificates/${result.credential.id}`}
            >
              <Button
                variant="outline"
                className="h-10 rounded-xl px-3"
              >
                <Award className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// RESULT PROGRESS
// ============================================================

function ResultProgress({
  label,
  value,
  total,
  className,
}: {
  label: string;
  value: number;
  total: number;
  className: string;
}) {
  const percentage =
    total > 0 ? (value / total) * 100 : 0;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[10px]">
        <span className="text-muted-foreground">{label}</span>

        <span className="font-medium">
          {value}/{total}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full rounded-full transition-all',
            className,
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// ============================================================
// META ITEM
// ============================================================

function MetaItem({
  icon: Icon,
  value,
}: {
  icon: React.ElementType;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
      <Icon className="h-3.5 w-3.5 shrink-0" />

      <span className="truncate">{value}</span>
    </div>
  );
}

// ============================================================
// LIST ITEM
// ============================================================

function ResultListItem({ result }: { result: Result }) {
  const config =
    TYPE_CONFIG[result.exam?.assessment_type] ||
    TYPE_CONFIG.practice;

  const TypeIcon = config.icon;

  const score = Math.round(result.percentage || 0);

  return (
    <Card className="rounded-2xl border-border/40 bg-card/60 p-4 backdrop-blur-xl transition hover:border-primary/20">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* SCORE */}

        <div
          className={cn(
            'flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border',
            getScoreRing(score),
          )}
        >
          <span
            className={cn(
              'text-lg font-bold',
              getScoreColor(score),
            )}
          >
            {score}%
          </span>
        </div>

        {/* MAIN */}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={cn(
                'rounded-full text-[10px]',
                config.className,
              )}
            >
              <TypeIcon className="mr-1 h-3 w-3" />
              {config.label}
            </Badge>

            <StatusBadge passed={result.passed} />

            {result.credential && (
              <Badge
                variant="outline"
                className="rounded-full border-purple-500/20 bg-purple-500/10 text-[10px] text-purple-500"
              >
                <Award className="mr-1 h-3 w-3" />
                Certified
              </Badge>
            )}
          </div>

          <Link
            href={`/academy/results/${result.id}`}
            className="block"
          >
            <h3 className="mt-2 truncate font-semibold hover:text-primary">
              {result.exam?.title || 'Assessment'}
            </h3>
          </Link>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>
              {result.correct_answers}/
              {result.total_questions} correct
            </span>

            <span>•</span>

            <span>
              {formatTime(result.time_spent_seconds)}
            </span>

            <span>•</span>

            <span>{formatDate(result.created_at)}</span>

            {result.exam?.course?.title && (
              <>
                <span>•</span>

                <span className="truncate">
                  {result.exam.course.title}
                </span>
              </>
            )}
          </div>
        </div>

        {/* ACTION */}

        <div className="flex shrink-0 gap-2">
          <Link href={`/academy/results/${result.id}`}>
            <Button className="h-10 rounded-xl">
              <Eye className="mr-2 h-3.5 w-3.5" />
              View Result
            </Button>
          </Link>

          {result.credential && (
            <Link
              href={`/academy/certificates/${result.credential.id}`}
            >
              <Button
                variant="outline"
                className="h-10 rounded-xl"
              >
                <Award className="mr-2 h-3.5 w-3.5" />
                Certificate
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// STATUS
// ============================================================

function StatusBadge({ passed }: { passed: boolean }) {
  return passed ? (
    <Badge
      variant="outline"
      className="rounded-full border-emerald-500/20 bg-emerald-500/10 text-[10px] text-emerald-500"
    >
      <CheckCircle2 className="mr-1 h-3 w-3" />
      Passed
    </Badge>
  ) : (
    <Badge
      variant="outline"
      className="rounded-full border-rose-500/20 bg-rose-500/10 text-[10px] text-rose-500"
    >
      <AlertCircle className="mr-1 h-3 w-3" />
      Failed
    </Badge>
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
    <Card className="rounded-2xl border-border/40 bg-card/60 p-10 text-center backdrop-blur-xl sm:p-16">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border/40 bg-muted/20">
          <Target className="h-7 w-7 text-muted-foreground/50" />
        </div>

        <h3 className="mt-5 text-lg font-semibold">
          {hasFilters
            ? 'No matching results'
            : 'Your results will appear here'}
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {hasFilters
            ? 'Try changing your search or filters to find another assessment.'
            : 'Complete an Academy assessment and your performance history will appear here.'}
        </p>

        {hasFilters ? (
          <Button
            variant="outline"
            onClick={onClear}
            className="mt-5 rounded-xl"
          >
            Clear Filters
          </Button>
        ) : (
          <Link href="/academy/assessments">
            <Button className="mt-5 rounded-xl">
              <Target className="mr-2 h-4 w-4" />
              Browse Assessments
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

// ============================================================
// SKELETON
// ============================================================

function MyResultsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <section className="border-b border-border/40">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="mt-4 h-10 w-56" />
          <Skeleton className="mt-2 h-5 w-full max-w-xl" />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-28 rounded-2xl"
            />
          ))}
        </div>

        <Skeleton className="mt-6 h-65 rounded-2xl" />

        <Skeleton className="mt-6 h-16 rounded-2xl" />

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-100 rounded-2xl"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// EXPORT
// ============================================================

export default function MyResultsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'My results page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      
<ComingSoonWrapper pageKey="result_dashboard">
        <MyResultsContent />
      </ComingSoonWrapper>
    </ErrorBoundary>
  );
}