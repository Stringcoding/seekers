'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { FaTwitter, FaLinkedin } from 'react-icons/fa';

import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  Copy,
  Download,
  Eye,
  FileText,
  Mail,
  RefreshCw,
  Share2,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  XCircle,
  Printer,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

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

  academy_exam_attempts?: {
    id: string;
    attempt_number: number;
    started_at: string;
    submitted_at: string;

    academy_exams: {
      id: string;
      title: string;
      slug: string;
      description: string | null;
      passing_percentage: number;
      assessment_type: string;
      question_count: number;
      duration_minutes: number;
    } | null;
  } | null;

  academy_credentials?: {
    id: string;
    credential_number: string;
    title: string;
    issued_at: string;
    status: string;
  }[];
}

interface SkillBreakdown {
  name: string;
  score: number;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
}

// ============================================================
// CONSTANTS
// ============================================================

const SKILL_LEVELS = {
  beginner: {
    label: 'Beginner',
    emoji: '🌱',
    className:
      'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  },

  intermediate: {
    label: 'Intermediate',
    emoji: '🌿',
    className:
      'bg-amber-500/10 text-amber-600 border-amber-500/20',
  },

  advanced: {
    label: 'Advanced',
    emoji: '🚀',
    className:
      'bg-blue-500/10 text-blue-600 border-blue-500/20',
  },

  expert: {
    label: 'Expert',
    emoji: '🏆',
    className:
      'bg-purple-500/10 text-purple-600 border-purple-500/20',
  },
};

const TYPE_CONFIG: Record<
  string,
  {
    label: string;
    emoji: string;
    className: string;
  }
> = {
  practice: {
    label: 'Practice',
    emoji: '📝',
    className:
      'bg-blue-500/10 text-blue-600 border-blue-500/20',
  },

  course: {
    label: 'Course Assessment',
    emoji: '📚',
    className:
      'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  },

  professional: {
    label: 'Professional',
    emoji: '🏆',
    className:
      'bg-amber-500/10 text-amber-600 border-amber-500/20',
  },

  certification: {
    label: 'Certification',
    emoji: '🎓',
    className:
      'bg-purple-500/10 text-purple-600 border-purple-500/20',
  },
};

// ============================================================
// HELPERS
// ============================================================

function formatTime(seconds: number) {
  if (!seconds || seconds <= 0) return '0m';

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;

  return `${mins}m ${secs}s`;
}

function formatDate(dateString?: string) {
  if (!dateString) return '—';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDateTime(dateString?: string) {
  if (!dateString) return '—';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getSkillLevel(
  score: number,
): 'beginner' | 'intermediate' | 'advanced' | 'expert' {
  if (score >= 90) return 'expert';
  if (score >= 75) return 'advanced';
  if (score >= 50) return 'intermediate';

  return 'beginner';
}

function getScoreColor(score: number) {
  if (score >= 80) return 'text-emerald-500';
  if (score >= 60) return 'text-amber-500';

  return 'text-rose-500';
}

function getProgressColor(score: number) {
  if (score >= 80) return '[&>div]:bg-emerald-500';
  if (score >= 60) return '[&>div]:bg-amber-500';

  return '[&>div]:bg-rose-500';
}

// ============================================================
// MAIN CONTENT
// ============================================================

function ResultsContent() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = createClient();

  const resultId = params?.resultId as string;

  const [result, setResult] = useState<Result | null>(null);
  const [skills, setSkills] = useState<SkillBreakdown[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchedRef = useRef(false);

  // ============================================================
  // FETCH RESULT - ✅ FIXED
  // ============================================================

  const fetchResult = useCallback(async () => {
    if (!resultId || !user) return;

    setIsLoading(true);

    try {
      // ✅ STEP 1: Get result with attempt info
      const { data: resultData, error: resultError } = await supabase
        .from('academy_assessment_results')
        .select(`
          *,
          academy_exam_attempts!inner (
            id,
            attempt_number,
            started_at,
            submitted_at,
            exam_id
          )
        `)
        .eq('id', resultId)
        .eq('user_id', user.id)
        .single();

      if (resultError || !resultData) {
        console.error('Result error:', resultError);
        addError('Result not found.');
        router.push('/dashboard/academy');
        return;
      }

      // ✅ STEP 2: Fetch exam data separately
      const examId = resultData.exam_id;
      const { data: examData, error: examError } = await supabase
        .from('academy_exams')
        .select(`
          id,
          title,
          slug,
          description,
          passing_percentage,
          assessment_type,
          question_count,
          duration_minutes
        `)
        .eq('id', examId)
        .single();

      if (examError) {
        console.error('Exam error:', examError);
      }

      // ✅ STEP 3: Fetch credentials separately
      const { data: credentialData, error: credentialError } = await supabase
        .from('academy_credentials')
        .select(`
          id,
          credential_number,
          title,
          issued_at,
          status
        `)
        .eq('user_id', user.id)
        .eq('exam_id', examId)
        .maybeSingle();

      if (credentialError) {
        console.error('Credential error:', credentialError);
      }

      // ✅ STEP 4: Combine data
      const combinedData: Result = {
        ...resultData,
        academy_exam_attempts: resultData.academy_exam_attempts
          ? {
              ...resultData.academy_exam_attempts,
              academy_exams: examData || null,
            }
          : null,
        academy_credentials: credentialData ? [credentialData] : [],
      };

      setResult(combinedData);

      // ✅ STEP 5: Parse skills
      if (combinedData.skill_scores && typeof combinedData.skill_scores === 'object') {
        const parsedSkills = Object.entries(combinedData.skill_scores).map(([name, value]) => {
          const score = typeof value === 'number' ? value : 0;
          return {
            name,
            score,
            level: getSkillLevel(score),
          };
        });
        setSkills(parsedSkills);
      }

    } catch (error) {
      console.error('Error loading assessment result:', error);
      addError('Failed to load assessment result.');
    } finally {
      setIsLoading(false);
    }
  }, [resultId, user, supabase, addError, router]);

  useEffect(() => {
    if (!user || fetchedRef.current) return;

    fetchedRef.current = true;

    const timer = window.setTimeout(() => {
      fetchResult();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [user, fetchResult]);

  // ============================================================
  // ACTIONS
  // ============================================================

  const copyLink = async () => {
    try {
      const url = window.location.href;

      await navigator.clipboard.writeText(url);

      setCopied(true);
      addSuccess('Result link copied.');

      window.setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      addError('Unable to copy the result link.');
    }
  };

  const share = (platform: string) => {
    if (!result) return;

    const examTitle =
      result.academy_exam_attempts?.academy_exams?.title ||
      'AI Seeker Assessment';

    const url = encodeURIComponent(window.location.href);

    const text = encodeURIComponent(
      `🎉 I scored ${Math.round(
        result.percentage,
      )}% on ${examTitle} through AI Seeker Academy.`,
    );

    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,

      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,

      email: `mailto:?subject=${text}&body=${text}%0A%0A${url}`,
    };

    if (urls[platform]) {
      window.open(
        urls[platform],
        '_blank',
        'width=650,height=550',
      );
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (isLoading) {
    return <ResultsSkeleton />;
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="mx-auto mb-6 h-20 w-20 rounded-3xl border bg-muted/20 flex items-center justify-center">
            <Target className="h-9 w-9 text-muted-foreground/50" />
          </div>

          <h1 className="text-2xl font-bold">
            Result not found
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            We could not find the assessment result you are
            looking for.
          </p>

          <Button
            className="mt-6 rounded-xl"
            onClick={() =>
              router.push('/dashboard/academy')
            }
          >
            Back to Academy
          </Button>
        </div>
      </div>
    );
  }

  // ============================================================
  // DERIVED DATA
  // ============================================================

  const exam =
    result.academy_exam_attempts?.academy_exams;

  const attempt = result.academy_exam_attempts;

  const passed = result.passed;

  const percentage = Math.round(result.percentage);

  const credential =
    result.academy_credentials?.[0];

  const typeConfig =
    TYPE_CONFIG[
      exam?.assessment_type || 'professional'
    ] || TYPE_CONFIG.professional;

  const pointPercentage =
    result.total_points > 0
      ? Math.min(
          100,
          (result.earned_points /
            result.total_points) *
            100,
        )
      : 0;

  const timeLimitSeconds =
    (exam?.duration_minutes || 60) * 60;

  const timePercentage =
    timeLimitSeconds > 0
      ? Math.min(
          100,
          (result.time_spent_seconds /
            timeLimitSeconds) *
            100,
        )
      : 0;

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="min-h-screen bg-background">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-primary/[0.04] blur-[120px]" />

        <div className="absolute right-0 top-1/3 h-[350px] w-[350px] rounded-full bg-blue-500/[0.035] blur-[110px]" />

        <div className="absolute bottom-0 left-0 h-[350px] w-[350px] rounded-full bg-purple-500/[0.035] blur-[110px]" />
      </div>

      {/* ======================================================
          TOP NAV
      ====================================================== */}

      <header className="print:hidden border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/dashboard/academy">
            <Button
              variant="ghost"
              className="gap-2 rounded-xl px-2 text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">
                Academy
              </span>
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyLink}
              className="rounded-xl gap-2"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}

              <span className="hidden sm:inline">
                {copied ? 'Copied' : 'Copy'}
              </span>
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={handlePrint}
              className="rounded-xl"
            >
              <Printer className="h-4 w-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-xl"
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  Share Result
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() => share('twitter')}
                >
                  <FaTwitter className="mr-2 h-4 w-4 text-sky-500" />
                  Twitter / X
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => share('linkedin')}
                >
                  <FaLinkedin className="mr-2 h-4 w-4 text-blue-600" />
                  LinkedIn
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => share('email')}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Email
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        {/* PAGE INTRO */}
        <section className="mx-auto max-w-3xl text-center">
          <Badge
            variant="outline"
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium',
              typeConfig.className,
            )}
          >
            {typeConfig.emoji} {typeConfig.label}
          </Badge>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Assessment Complete
          </h1>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            {exam?.title}
          </p>

          <p className="mt-2 text-xs text-muted-foreground">
            Attempt #{attempt?.attempt_number || 1}
            {' • '}
            {formatDate(result.created_at)}
          </p>
        </section>

        {/* ====================================================
            RESULT HERO
        ==================================================== */}

        <section className="mx-auto mt-8 max-w-4xl">
          <Card
            className={cn(
              'relative overflow-hidden rounded-3xl border p-6 shadow-sm sm:p-10',
              passed
                ? 'border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.07] via-card to-card'
                : 'border-amber-500/25 bg-gradient-to-br from-amber-500/[0.07] via-card to-card',
            )}
          >
            {/* Decorative glow */}
            <div
              className={cn(
                'pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl',
                passed
                  ? 'bg-emerald-500/10'
                  : 'bg-amber-500/10',
              )}
            />

            <div className="relative flex flex-col items-center">
              <div
                className={cn(
                  'flex h-20 w-20 items-center justify-center rounded-full border-8 sm:h-24 sm:w-24',
                  passed
                    ? 'border-emerald-500/20 bg-emerald-500/10'
                    : 'border-amber-500/20 bg-amber-500/10',
                )}
              >
                {passed ? (
                  <Trophy className="h-9 w-9 text-emerald-500 sm:h-11 sm:w-11" />
                ) : (
                  <BookOpen className="h-9 w-9 text-amber-500 sm:h-11 sm:w-11" />
                )}
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Your Score
              </p>

              <div className="mt-1 text-7xl font-black tracking-tight sm:text-8xl">
                {percentage}
                <span className="text-4xl text-muted-foreground sm:text-5xl">
                  %
                </span>
              </div>

              <Badge
                className={cn(
                  'mt-4 rounded-full border-0 px-5 py-2 text-sm font-bold',
                  passed
                    ? 'bg-emerald-500 text-white'
                    : 'bg-amber-500 text-white',
                )}
              >
                {passed
                  ? '✓ Assessment Passed'
                  : 'Assessment Not Passed'}
              </Badge>

              <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>
                  Passing score:{' '}
                  <strong className="text-foreground">
                    {exam?.passing_percentage || 0}%
                  </strong>
                </span>

                <span className="hidden sm:inline">
                  •
                </span>

                <span>
                  {result.correct_answers} of{' '}
                  {result.total_questions} correct
                </span>
              </div>
            </div>
          </Card>
        </section>

        {/* ====================================================
            QUICK STATS
        ==================================================== */}

        <section className="mx-auto mt-5 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
          <ResultStat
            icon={FileText}
            label="Questions"
            value={result.total_questions}
          />

          <ResultStat
            icon={CheckCircle2}
            label="Correct"
            value={result.correct_answers}
            tone="emerald"
          />

          <ResultStat
            icon={XCircle}
            label="Incorrect"
            value={result.incorrect_answers}
            tone="rose"
          />

          <ResultStat
            icon={Clock3}
            label="Time Spent"
            value={formatTime(
              result.time_spent_seconds,
            )}
          />
        </section>

        {/* ====================================================
            MAIN GRID
        ==================================================== */}

        <section className="mx-auto mt-6 grid max-w-4xl gap-6 lg:grid-cols-[1.15fr_.85fr]">
          {/* LEFT */}
          <div className="space-y-6">
            {/* PERFORMANCE */}
            <Card className="rounded-2xl border-border/50 bg-card/70 p-5 backdrop-blur-xl sm:p-6">
              <SectionHeading
                icon={TrendingUp}
                title="Performance"
                description="A breakdown of your assessment result."
              />

              <div className="mt-6 space-y-5">
                <MetricRow
                  label="Points earned"
                  value={`${result.earned_points} / ${result.total_points}`}
                  progress={pointPercentage}
                  progressClass={getProgressColor(
                    pointPercentage,
                  )}
                />

                <MetricRow
                  label="Correct answers"
                  value={`${result.correct_answers} / ${result.total_questions}`}
                  progress={
                    result.total_questions > 0
                      ? (result.correct_answers /
                          result.total_questions) *
                        100
                      : 0
                  }
                  progressClass={getProgressColor(
                    percentage,
                  )}
                />

                <MetricRow
                  label="Time used"
                  value={`${formatTime(
                    result.time_spent_seconds,
                  )} / ${
                    exam?.duration_minutes || 60
                  } min`}
                  progress={timePercentage}
                  progressClass="[&>div]:bg-primary"
                />
              </div>
            </Card>

            {/* SKILLS */}
            {skills.length > 0 && (
              <Card className="rounded-2xl border-border/50 bg-card/70 p-5 backdrop-blur-xl sm:p-6">
                <SectionHeading
                  icon={Sparkles}
                  title="Skill Breakdown"
                  description="See where your strongest skills are."
                />

                <div className="mt-6 space-y-5">
                  {skills.map((skill) => {
                    const level =
                      SKILL_LEVELS[skill.level];

                    return (
                      <div key={skill.name}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              {skill.name}
                            </p>

                            <Badge
                              variant="outline"
                              className={cn(
                                'mt-1 rounded-full px-2 py-0 text-[10px]',
                                level.className,
                              )}
                            >
                              {level.emoji}{' '}
                              {level.label}
                            </Badge>
                          </div>

                          <span
                            className={cn(
                              'shrink-0 text-sm font-bold',
                              getScoreColor(
                                skill.score,
                              ),
                            )}
                          >
                            {Math.round(skill.score)}%
                          </span>
                        </div>

                        <Progress
                          value={skill.score}
                          className={cn(
                            'h-2 bg-muted/40',
                            getProgressColor(
                              skill.score,
                            ),
                          )}
                        />
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* DETAILS */}
            <Card className="rounded-2xl border-border/50 bg-card/70 p-5 backdrop-blur-xl sm:p-6">
              <SectionHeading
                icon={Target}
                title="Assessment Details"
                description="Information about this attempt."
              />

              <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-3">
                <Detail
                  label="Attempt"
                  value={`#${attempt?.attempt_number || 1}`}
                />

                <Detail
                  label="Questions"
                  value={`${result.total_questions}`}
                />

                <Detail
                  label="Passing score"
                  value={`${exam?.passing_percentage || 0}%`}
                />

                <Detail
                  label="Started"
                  value={formatDateTime(
                    attempt?.started_at,
                  )}
                />

                <Detail
                  label="Submitted"
                  value={formatDateTime(
                    attempt?.submitted_at,
                  )}
                />

                <Detail
                  label="Assessment"
                  value={typeConfig.label}
                />
              </div>
            </Card>
          </div>

          {/* RIGHT */}
          <div className="space-y-6">
            {/* CERTIFICATE */}
            {passed && credential ? (
              <Card className="relative overflow-hidden rounded-2xl border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.08] to-card p-6">
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl" />

                <div className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10">
                    <Award className="h-6 w-6 text-emerald-500" />
                  </div>

                  <Badge className="mt-5 rounded-full border-0 bg-emerald-500/10 text-emerald-600">
                    ✓ Credential Issued
                  </Badge>

                  <h2 className="mt-3 text-xl font-bold">
                    Congratulations!
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    You successfully completed this
                    assessment and earned a credential.
                  </p>

                  <div className="mt-5 rounded-xl border border-border/50 bg-background/60 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Credential Number
                    </p>

                    <p className="mt-1 break-all font-mono text-sm font-semibold">
                      {credential.credential_number}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    <Link
                      href={`/academy/certificates/${credential.id}`}
                      className="w-full"
                    >
                      <Button className="w-full rounded-xl gap-2">
                        <Eye className="h-4 w-4" />
                        View Certificate
                      </Button>
                    </Link>

                    <Button
                      variant="outline"
                      className="w-full rounded-xl gap-2"
                      onClick={handlePrint}
                    >
                      <Download className="h-4 w-4" />
                      Download / Print
                    </Button>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="rounded-2xl border-amber-500/20 bg-gradient-to-br from-amber-500/[0.06] to-card p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10">
                  <BookOpen className="h-6 w-6 text-amber-500" />
                </div>

                <h2 className="mt-5 text-xl font-bold">
                  Keep Learning
                </h2>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  You did not reach the passing score this
                  time. Review the material and try again
                  when you are ready.
                </p>

                {exam && (
                  <Link
                    href={`/academy/assessments/${exam.slug}`}
                    className="mt-5 block"
                  >
                    <Button className="w-full rounded-xl gap-2">
                      <RefreshCw className="h-4 w-4" />
                      Retake Assessment
                    </Button>
                  </Link>
                )}
              </Card>
            )}

            {/* SHARE */}
            <Card className="rounded-2xl border-border/50 bg-card/70 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <Share2 className="h-5 w-5 text-primary" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold">
                    Share your achievement
                  </h3>

                  <p className="text-xs text-muted-foreground">
                    Let your network know about your progress.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  onClick={() => share('twitter')}
                >
                  <FaTwitter className="h-4 w-4 text-sky-500" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  onClick={() => share('linkedin')}
                >
                  <FaLinkedin className="h-4 w-4 text-blue-600" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  onClick={copyLink}
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </Card>

            {/* NEXT STEPS */}
            <Card className="rounded-2xl border-border/50 bg-card/70 p-5 backdrop-blur-xl">
              <SectionHeading
                icon={Sparkles}
                title="What's Next?"
                description="Continue your AI Seeker journey."
              />

              <div className="mt-5 space-y-2">
                {exam && (
                  <Link
                    href={`/academy/assessments/${exam.slug}`}
                    className="group flex items-center gap-3 rounded-xl border border-border/40 p-3 transition hover:border-primary/30 hover:bg-muted/30"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <RefreshCw className="h-4 w-4 text-primary" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        Review Assessment
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Revisit the assessment content.
                      </p>
                    </div>

                    <ChevronLeft className="h-4 w-4 rotate-180 text-muted-foreground transition group-hover:text-foreground" />
                  </Link>
                )}

                <Link
                  href="/dashboard/academy"
                  className="group flex items-center gap-3 rounded-xl border border-border/40 p-3 transition hover:border-primary/30 hover:bg-muted/30"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
                    <BookOpen className="h-4 w-4 text-blue-500" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      Explore Academy
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Continue learning and build new skills.
                    </p>
                  </div>

                  <ChevronLeft className="h-4 w-4 rotate-180 text-muted-foreground transition group-hover:text-foreground" />
                </Link>
              </div>
            </Card>
          </div>
        </section>

        {/* ====================================================
            BOTTOM ACTIONS
        ==================================================== */}

        <section className="mx-auto mt-8 flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/dashboard/academy">
            <Button
              variant="outline"
              className="w-full rounded-xl gap-2 sm:w-auto"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Academy
            </Button>
          </Link>

          <div className="flex flex-col gap-3 sm:flex-row">
            {exam && (
              <Link
                href={`/academy/assessments/${exam.slug}`}
              >
                <Button
                  variant="outline"
                  className="w-full rounded-xl gap-2 sm:w-auto"
                >
                  <Eye className="h-4 w-4" />
                  View Assessment
                </Button>
              </Link>
            )}

            <Link href="/dashboard/academy">
              <Button className="w-full rounded-xl gap-2 sm:w-auto">
                <BookOpen className="h-4 w-4" />
                Continue Learning
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* PRINT ONLY */}
      <div className="hidden print:block">
        <div className="mx-auto max-w-3xl p-8">
          <h1 className="text-3xl font-bold">
            AI Seeker Academy — Assessment Result
          </h1>

          <p className="mt-2">
            {exam?.title}
          </p>

          <div className="mt-8 border p-6">
            <p className="text-sm text-muted-foreground">
              Score
            </p>

            <p className="text-6xl font-bold">
              {percentage}%
            </p>

            <p className="mt-2">
              {passed ? 'PASSED' : 'NOT PASSED'}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">
                Correct
              </p>
              <p className="font-bold">
                {result.correct_answers}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Incorrect
              </p>
              <p className="font-bold">
                {result.incorrect_answers}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Time
              </p>
              <p className="font-bold">
                {formatTime(
                  result.time_spent_seconds,
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// RESULT STAT
// ============================================================

function ResultStat({
  icon: Icon,
  label,
  value,
  tone = 'primary',
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  tone?: 'primary' | 'emerald' | 'rose';
}) {
  const tones = {
    primary:
      'bg-primary/5 text-primary border-primary/10',

    emerald:
      'bg-emerald-500/5 text-emerald-500 border-emerald-500/10',

    rose:
      'bg-rose-500/5 text-rose-500 border-rose-500/10',
  };

  return (
    <Card className="rounded-2xl border-border/50 bg-card/70 p-4 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
            tones[tone],
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="truncate text-lg font-bold">
            {value}
          </p>

          <p className="truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// SECTION HEADING
// ============================================================

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-4 w-4 text-primary" />
      </div>

      <div>
        <h2 className="text-sm font-semibold">
          {title}
        </h2>

        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

// ============================================================
// METRIC ROW
// ============================================================

function MetricRow({
  label,
  value,
  progress,
  progressClass,
}: {
  label: string;
  value: string;
  progress: number;
  progressClass?: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-4">
        <span className="text-sm text-muted-foreground">
          {label}
        </span>

        <span className="text-sm font-semibold">
          {value}
        </span>
      </div>

      <Progress
        value={Math.min(100, Math.max(0, progress))}
        className={cn(
          'h-2 bg-muted/40',
          progressClass,
        )}
      />
    </div>
  );
}

// ============================================================
// DETAIL
// ============================================================

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 truncate text-sm font-medium">
        {value}
      </p>
    </div>
  );
}

// ============================================================
// SKELETON
// ============================================================

function ResultsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="space-y-3 text-center">
            <Skeleton className="mx-auto h-6 w-28 rounded-full" />
            <Skeleton className="mx-auto h-10 w-72 rounded-xl" />
            <Skeleton className="mx-auto h-5 w-96 max-w-full rounded-lg" />
          </div>

          <Skeleton className="h-80 rounded-3xl" />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map(
              (_, index) => (
                <Skeleton
                  key={index}
                  className="h-20 rounded-2xl"
                />
              ),
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
            <div className="space-y-6">
              <Skeleton className="h-72 rounded-2xl" />
              <Skeleton className="h-80 rounded-2xl" />
            </div>

            <div className="space-y-6">
              <Skeleton className="h-72 rounded-2xl" />
              <Skeleton className="h-48 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// EXPORT
// ============================================================

export default function ResultsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'Academy results page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <ResultsContent />
    </ErrorBoundary>
  );
}