'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Target,
  ChevronLeft,
  ChevronRight,
  Clock,
  Award,
  Users,
  BookOpen,
  Star,
  CheckCircle2,
  Brain,
  Lock,
  Play,
  Share2,
  Copy,
  Check,
  Eye,
  Info,
  AlertCircle,
  TrendingUp,
  Trophy,
  ArrowUpRight,
  Activity,
  Timer,
  Sparkles,
  RefreshCw,
  Mail,
  FileText,
  GraduationCap,
  CircleHelp,
  ShieldCheck,
  Zap,
  BarChart3,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FaTwitter, FaLinkedin } from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';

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
// TYPES
// ============================================================

interface Assessment {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  assessment_type:
    | 'practice'
    | 'course'
    | 'professional'
    | 'certification';

  question_count: number;
  duration_minutes: number;
  passing_percentage: number;
  max_attempts: number;

  randomize_questions: boolean;
  randomize_options: boolean;
  show_results: boolean;
  show_correct_answers: boolean;
  allow_review: boolean;
  allow_resume: boolean;

  retake_delay_hours: number;

  attempt_policy: 'single' | 'multiple' | 'limited';

  is_paid: boolean;
  price: number;
  currency: string;

  status: 'draft' | 'published' | 'archived';

  created_at: string;
  updated_at: string;

  course_id: string | null;
  course_title: string | null;
  course_slug: string | null;

  attempt_count: number;
  completed_count: number;
  pass_count: number;
  avg_score: number;
}

interface UserAttempt {
  id: string;
  attempt_number: number;

  status:
    | 'in_progress'
    | 'submitted'
    | 'expired'
    | 'graded';

  started_at: string;
  submitted_at: string | null;
  expires_at: string | null;

  result?: {
    percentage: number;
    passed: boolean;
    total_questions: number;
    correct_answers: number;
    incorrect_answers: number;
    skipped_answers: number;
    earned_points: number;
    total_points: number;
  };
}

interface AssessmentRule {
  id: string;
  exam_id: string;
  difficulty: string | null;
  skill_id: string | null;
  topic: string | null;
  question_count: number;
  skill_name?: string;
}

// ============================================================
// CONSTANTS
// ============================================================

const TYPE_CONFIG = {
  practice: {
    label: 'Practice',
    emoji: '📝',
    color:
      'bg-blue-500/10 text-blue-500 border-blue-500/20',
    accent: 'from-blue-500/20 via-blue-500/5 to-transparent',
    icon: Brain,
    description:
      'Build confidence with unlimited practice.',
  },

  course: {
    label: 'Course Assessment',
    emoji: '📚',
    color:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    accent:
      'from-emerald-500/20 via-emerald-500/5 to-transparent',
    icon: BookOpen,
    description:
      'Complete your course and demonstrate what you learned.',
  },

  professional: {
    label: 'Professional',
    emoji: '🏆',
    color:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
    accent:
      'from-amber-500/20 via-amber-500/5 to-transparent',
    icon: Trophy,
    description:
      'Validate your professional-level skills.',
  },

  certification: {
    label: 'Certification',
    emoji: '🎓',
    color:
      'bg-purple-500/10 text-purple-500 border-purple-500/20',
    accent:
      'from-purple-500/20 via-purple-500/5 to-transparent',
    icon: Award,
    description:
      'Earn an official AI Seeker certification.',
  },
};

const DIFFICULTY_CONFIG = {
  easy: {
    label: 'Easy',
    emoji: '🌱',
    color:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },

  medium: {
    label: 'Medium',
    emoji: '🌿',
    color:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },

  hard: {
    label: 'Hard',
    emoji: '🚀',
    color:
      'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },

  expert: {
    label: 'Expert',
    emoji: '🏆',
    color:
      'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
};

// ============================================================
// HELPERS
// ============================================================

const formatCurrency = (
  amount: number,
  currency = 'USD'
): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

const shareOnPlatform = (
  platform: string,
  slug: string,
  title: string
) => {
  const url =
    `${window.location.origin}/academy/assessments/${slug}`;

  const text = `Check out "${title}" on AI Seeker Academy!`;

  const shareUrls: Record<string, string> = {
    twitter:
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        text
      )}&url=${encodeURIComponent(url)}`,

    linkedin:
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        url
      )}`,

    email:
      `mailto:?subject=${encodeURIComponent(
        title
      )}&body=${encodeURIComponent(`${text}\n\n${url}`)}`,
  };

  const shareUrl = shareUrls[platform];

  if (shareUrl) {
    window.open(
      shareUrl,
      '_blank',
      'noopener,noreferrer'
    );
  }
};

// ============================================================
// MAIN COMPONENT
// ============================================================

function AssessmentDetailContent() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = createClient();

  const slug = params?.slug as string;

  console.group('📄 [ASSESSMENT DETAIL PAGE] LOADED');
  console.log('🌐 Current URL:', window.location.href);
  console.log('📍 Current pathname:', window.location.pathname);
  console.log('🔗 Received route slug:', slug);
  console.log('🔗 Route slug type:', typeof slug);
  console.trace('📍 Assessment detail page render');
  console.groupEnd();

  const [assessment, setAssessment] =
    useState<Assessment | null>(null);

  const [rules, setRules] =
    useState<AssessmentRule[]>([]);

  const [userAttempts, setUserAttempts] =
    useState<UserAttempt[]>([]);

  const [bestResult, setBestResult] =
    useState<UserAttempt['result'] | null>(null);

  const [hasActiveAttempt, setHasActiveAttempt] =
    useState(false);

  const [activeAttemptId, setActiveAttemptId] =
    useState<string | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isStarting, setIsStarting] =
    useState(false);

  const [showStartDialog, setShowStartDialog] =
    useState(false);

  const [copiedId, setCopiedId] =
    useState<string | null>(null);

  const fetchedRef = useRef(false);

  // ============================================================
  // FETCH ASSESSMENT - ✅ FIXED: Removed aggregate functions
  // ============================================================

  const fetchAssessment = useCallback(async () => {
    if (!slug) return;

    setIsLoading(true);

    console.group('🔎 [ASSESSMENT DETAIL] FETCH');
    console.log('Searching assessment with slug:', slug);

    try {
      // ✅ STEP 1: Fetch the assessment WITHOUT aggregates
      const {
        data: assessmentData,
        error: assessmentError,
      } = await supabase
        .from('academy_exams')
        .select(`
          *,
          academy_courses!left (
            id,
            title,
            slug
          )
        `)
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      console.log('📦 Assessment data:', assessmentData);
      console.log('❌ Assessment error:', assessmentError);

      if (assessmentError || !assessmentData) {
        console.error('🚨 [ASSESSMENT DETAIL] SUPABASE ERROR', {
          slug,
          error: assessmentError,
          code: assessmentError?.code,
          message: assessmentError?.message,
          details: assessmentError?.details,
          hint: assessmentError?.hint,
        });
        console.groupEnd();
        addError('Assessment not found');
        router.push('/academy/assessments');
        return;
      }

      console.log('✅ Assessment found:', assessmentData.title);

      // ✅ STEP 2: Get attempt count
      const { count: attemptCount, error: attemptCountError } = await supabase
        .from('academy_exam_attempts')
        .select('*', { count: 'exact', head: true })
        .eq('exam_id', assessmentData.id);

      if (attemptCountError) {
        console.error('Attempt count error:', attemptCountError);
      }

      // ✅ STEP 3: Get results count
      const { count: resultCount, error: resultCountError } = await supabase
        .from('academy_assessment_results')
        .select('*', { count: 'exact', head: true })
        .eq('exam_id', assessmentData.id);

      if (resultCountError) {
        console.error('Result count error:', resultCountError);
      }

      // ✅ STEP 4: Get passed results count
      const { count: passedCount, error: passedCountError } = await supabase
        .from('academy_assessment_results')
        .select('*', { count: 'exact', head: true })
        .eq('exam_id', assessmentData.id)
        .eq('passed', true);

      if (passedCountError) {
        console.error('Passed count error:', passedCountError);
      }

      // ✅ STEP 5: Get average score
      const { data: resultsData, error: resultsError } = await supabase
        .from('academy_assessment_results')
        .select('percentage')
        .eq('exam_id', assessmentData.id);

      let avgScore = 0;
      if (!resultsError && resultsData && resultsData.length > 0) {
        const total = resultsData.reduce((sum: number, r: any) => sum + (r.percentage || 0), 0);
        avgScore = Math.round(total / resultsData.length);
      }

      const transformed: Assessment = {
        ...assessmentData,

        attempt_count: attemptCount || 0,

        completed_count: resultCount || 0,

        pass_count: passedCount || 0,

        avg_score: avgScore,

        course_id: assessmentData.academy_courses?.id || null,
        course_title: assessmentData.academy_courses?.title || null,
        course_slug: assessmentData.academy_courses?.slug || null,
      };

      setAssessment(transformed);

      console.log('✅ Transformed assessment:', transformed);
      console.groupEnd();

      // ✅ STEP 6: Fetch Rules
      const {
        data: rulesData,
        error: rulesError,
      } = await supabase
        .from('academy_assessment_rules')
        .select(`
          *,
          academy_skills!left (
            name
          )
        `)
        .eq('exam_id', assessmentData.id);

      if (!rulesError && rulesData) {
        setRules(
          rulesData.map((rule: any) => ({
            ...rule,
            skill_name: rule.academy_skills?.name || null,
          }))
        );
      }

      // ✅ STEP 7: Fetch User Attempts
      if (user) {
        const {
          data: attemptsData,
          error: attemptsError,
        } = await supabase
          .from('academy_exam_attempts')
          .select(`
            *,
            academy_assessment_results!left (
              percentage,
              passed,
              total_questions,
              correct_answers,
              incorrect_answers,
              skipped_answers,
              earned_points,
              total_points
            )
          `)
          .eq('user_id', user.id)
          .eq('exam_id', assessmentData.id)
          .order('created_at', {
            ascending: false,
          });

        if (!attemptsError && attemptsData) {
          const formattedAttempts = attemptsData.map((attempt: any) => ({
            ...attempt,
            result: Array.isArray(attempt.academy_assessment_results)
              ? attempt.academy_assessment_results[0] || null
              : attempt.academy_assessment_results || null,
          }));

          setUserAttempts(formattedAttempts);

          const active = formattedAttempts.find(
            (attempt) => attempt.status === 'in_progress'
          );

          if (active) {
            setHasActiveAttempt(true);
            setActiveAttemptId(active.id);
          }

          const completed = formattedAttempts.filter(
            (attempt) => attempt.result && attempt.status === 'graded'
          );

          if (completed.length > 0) {
            const best = completed.reduce(
              (currentBest: any, current: any) => {
                const bestScore = currentBest.result?.percentage || 0;
                const currentScore = current.result?.percentage || 0;
                return currentScore > bestScore ? current : currentBest;
              },
              completed[0]
            );

            setBestResult(best.result);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching assessment:', error);
      addError('Failed to load assessment');
    } finally {
      setIsLoading(false);
    }
  }, [slug, supabase, addError, router, user]);

  useEffect(() => {
    if (fetchedRef.current) return;

    fetchedRef.current = true;

    const timer = setTimeout(() => {
      fetchAssessment();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchAssessment]);

  // ============================================================
  // START ASSESSMENT
  // ============================================================

  const handleStartAssessment = async () => {
    if (!user) {
      addError('Please sign in to start this assessment');
      router.push(`/sign-in?redirect=/academy/assessments/${slug}`);
      return;
    }

    if (!assessment) return;

    // Check max attempts
    const completedAttempts = userAttempts.filter(
      (attempt) => attempt.status === 'graded' || attempt.status === 'submitted'
    );

    if (completedAttempts.length >= assessment.max_attempts) {
      addError(`You've reached the maximum of ${assessment.max_attempts} attempts`);
      return;
    }

    // ✅ If there's an active attempt, route to it
    if (hasActiveAttempt) {
      router.push(`/academy/assessments/${slug}/attempt/${activeAttemptId}`);
      return;
    }

    // ✅ Handle paid assessments - redirect to checkout
    if (assessment.is_paid && assessment.price > 0) {
      addSuccess('Redirecting to checkout...');
      // TODO: Implement checkout flow
      return;
    }

    setShowStartDialog(false);
    setIsStarting(true);

    try {
      // ✅ Create new attempt via API
      const response = await fetch('/api/academy/start-assessment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          exam_id: assessment.id,
          user_id: user.id,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to start assessment');
      }

      addSuccess('Assessment started! Good luck! 🎯');

      // ✅ Route to the attempt page using the correct pattern
      router.push(`/academy/assessments/${slug}/attempt/${result.attempt_id}`);
    } catch (error: any) {
      console.error('Error starting assessment:', error);
      addError(error.message || 'Failed to start assessment');
    } finally {
      setIsStarting(false);
    }
  };

  // ============================================================
  // HELPERS
  // ============================================================

  const getAttemptsRemaining = () => {
    if (!assessment) return 0;

    const completed =
      userAttempts.filter(
        (attempt) =>
          attempt.status === 'graded' ||
          attempt.status === 'submitted'
      );

    return Math.max(
      0,
      assessment.max_attempts -
        completed.length
    );
  };

  const copyLink = async () => {
    try {
      const url =
        `${window.location.origin}/academy/assessments/${slug}`;

      await navigator.clipboard.writeText(url);

      setCopiedId('link');

      addSuccess(
        'Assessment link copied to clipboard'
      );

      setTimeout(
        () => setCopiedId(null),
        3000
      );
    } catch {
      addError('Unable to copy link');
    }
  };

  const getStatusBadge = () => {
    if (!user || userAttempts.length === 0) {
      return (
        <Badge
          variant="outline"
          className="rounded-full border-border/50 bg-background/60"
        >
          Not Started
        </Badge>
      );
    }

    if (hasActiveAttempt) {
      return (
        <Badge
          className="
            rounded-full
            border-amber-500/20
            bg-amber-500/10
            text-amber-500
          "
        >
          <Clock className="mr-1.5 h-3 w-3" />
          In Progress
        </Badge>
      );
    }

    if (bestResult?.passed) {
      return (
        <Badge
          className="
            rounded-full
            border-emerald-500/20
            bg-emerald-500/10
            text-emerald-500
          "
        >
          <CheckCircle2 className="mr-1.5 h-3 w-3" />
          Passed
        </Badge>
      );
    }

    if (
      userAttempts.some(
        (attempt) =>
          attempt.status === 'graded'
      )
    ) {
      return (
        <Badge
          className="
            rounded-full
            border-rose-500/20
            bg-rose-500/10
            text-rose-500
          "
        >
          <AlertCircle className="mr-1.5 h-3 w-3" />
          Needs Improvement
        </Badge>
      );
    }

    return (
      <Badge
        variant="outline"
        className="rounded-full border-border/50"
      >
        Not Started
      </Badge>
    );
  };

  const getButtonText = () => {
    if (!user) return 'Sign In to Start';

    if (hasActiveAttempt)
      return 'Continue Assessment';

    if (getAttemptsRemaining() === 0)
      return 'No Attempts Remaining';

    if (bestResult?.passed)
      return 'Review Assessment';

    if (
      userAttempts.some(
        (attempt) =>
          attempt.status === 'graded'
      )
    )
      return 'Retake Assessment';

    return 'Start Assessment';
  };

  const isButtonDisabled = () => {
    if (!user) return false;

    if (hasActiveAttempt) return false;

    return getAttemptsRemaining() === 0;
  };

  const renderDifficultyBadge = (
    difficulty: string
  ) => {
    const config =
      DIFFICULTY_CONFIG[
        difficulty as keyof typeof DIFFICULTY_CONFIG
      ];

    if (!config) return null;

    return (
      <Badge
        className={cn(
          'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
          config.color
        )}
      >
        {config.emoji} {config.label}
      </Badge>
    );
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (isLoading) {
    return <AssessmentDetailSkeleton />;
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4">
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-border/40 bg-muted/20">
              <Target className="h-9 w-9 text-muted-foreground/40" />
            </div>

            <h2 className="text-2xl font-bold">
              Assessment Not Found
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              The assessment you're looking for doesn't
              exist or is no longer available.
            </p>

            <Button
              onClick={() =>
                router.push(
                  '/academy/assessments'
                )
              }
              className="mt-6 rounded-xl"
            >
              Browse Assessments
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const config =
    TYPE_CONFIG[
      assessment.assessment_type
    ] || TYPE_CONFIG.practice;

  const attemptsRemaining =
    getAttemptsRemaining();

  const completionRate =
    assessment.attempt_count > 0
      ? Math.round(
          (assessment.completed_count /
            assessment.attempt_count) *
            100
        )
      : 0;

  const passRate =
    assessment.completed_count > 0
      ? Math.round(
          (assessment.pass_count /
            assessment.completed_count) *
            100
        )
      : 0;

  // ============================================================
  // MAIN UI
  // ============================================================

  return (
    <div className="min-h-screen bg-background">

      {/* ======================================================
          AMBIENT BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-primary/[0.035] blur-[140px]" />

        <div className="absolute right-[-120px] top-[35%] h-[420px] w-[420px] rounded-full bg-purple-500/[0.025] blur-[120px]" />

        <div className="absolute bottom-[10%] left-[-100px] h-[380px] w-[380px] rounded-full bg-sky-500/[0.025] blur-[110px]" />
      </div>

      {/* ======================================================
          ACADEMY TOP NAV / BREADCRUMB
      ====================================================== */}

      <div className="border-b border-border/40 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

          <div className="flex items-center gap-2 text-sm">
            <Link
              href="/academy"
              className="font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Academy
            </Link>

            <ChevronRight className="h-4 w-4 text-muted-foreground/40" />

            <Link
              href="/academy/assessments"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Assessments
            </Link>

            <ChevronRight className="h-4 w-4 text-muted-foreground/40" />

            <span className="hidden max-w-[180px] truncate font-medium text-foreground sm:block">
              {assessment.title}
            </span>
          </div>

          <Link
            href="/academy"
            className="hidden items-center gap-2 text-sm font-semibold text-primary sm:flex"
          >
            <GraduationCap className="h-4 w-4" />
            AI Seeker Academy
          </Link>
        </div>
      </div>

      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-border/40">

        <div
          className={cn(
            'absolute inset-0 bg-gradient-to-br opacity-80',
            config.accent
          )}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">

          <Link href="/academy/assessments">
            <Button
              variant="ghost"
              className="-ml-3 mb-8 gap-2 rounded-xl text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              All Assessments
            </Button>
          </Link>

          <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:items-center">

            {/* HERO CONTENT */}

            <div className="min-w-0">

              <div className="mb-5 flex flex-wrap items-center gap-2">
                <Badge
                  className={cn(
                    'rounded-full border px-3 py-1 font-semibold',
                    config.color
                  )}
                >
                  {config.emoji}
                  <span className="ml-1.5">
                    {config.label}
                  </span>
                </Badge>

                {getStatusBadge()}

                {assessment.is_paid &&
                  assessment.price > 0 && (
                    <Badge className="rounded-full border-0 bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 text-white">
                      <Lock className="mr-1.5 h-3 w-3" />
                      {formatCurrency(
                        assessment.price,
                        assessment.currency
                      )}
                    </Badge>
                  )}
              </div>

              <h1 className="max-w-4xl text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl xl:text-6xl">
                {assessment.title}
              </h1>

              {assessment.description && (
                <p className="mt-5 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg">
                  {assessment.description}
                </p>
              )}

              {/* Quick facts */}

              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm">

                <QuickFact
                  icon={FileText}
                  value={assessment.question_count}
                  label="Questions"
                />

                <QuickFact
                  icon={Clock}
                  value={`${assessment.duration_minutes}m`}
                  label="Duration"
                />

                <QuickFact
                  icon={Target}
                  value={`${assessment.passing_percentage}%`}
                  label="Passing score"
                />

                <QuickFact
                  icon={Users}
                  value={assessment.attempt_count || 0}
                  label="Attempts"
                />

              </div>

              {/* Course */}

              {assessment.course_title && (
                <Link
                  href={`/academy/courses/${assessment.course_slug}`}
                  className="group mt-7 inline-flex max-w-full items-center gap-3 rounded-2xl border border-border/40 bg-background/60 p-3 pr-5 backdrop-blur-xl transition-all hover:border-primary/30 hover:bg-background"
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <BookOpen className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Part of course
                    </p>

                    <p className="truncate text-sm font-semibold">
                      {assessment.course_title}
                    </p>
                  </div>

                  <ArrowUpRight className="ml-2 h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              )}

            </div>

            {/* HERO ACTION */}

            <div>
              <Card className="overflow-hidden rounded-3xl border-border/40 bg-card/80 shadow-2xl shadow-black/[0.04] backdrop-blur-2xl">

                <div className="h-1 bg-gradient-to-r from-primary via-purple-500 to-sky-500" />

                <div className="p-6 sm:p-7">

                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Your assessment
                      </p>

                      <h2 className="mt-1 text-xl font-bold">
                        Ready to test yourself?
                      </h2>
                    </div>

                    <div
                      className={cn(
                        'flex h-12 w-12 items-center justify-center rounded-2xl text-2xl',
                        config.color
                      )}
                    >
                      {config.emoji}
                    </div>
                  </div>

                  {/* Personal result */}

                  {bestResult ? (
                    <div
                      className={cn(
                        'mb-5 rounded-2xl border p-4',
                        bestResult.passed
                          ? 'border-emerald-500/20 bg-emerald-500/[0.06]'
                          : 'border-amber-500/20 bg-amber-500/[0.06]'
                      )}
                    >
                      <div className="flex items-center justify-between">

                        <div>
                          <p className="text-xs text-muted-foreground">
                            Your best score
                          </p>

                          <p
                            className={cn(
                              'mt-1 text-3xl font-black',
                              bestResult.passed
                                ? 'text-emerald-500'
                                : 'text-amber-500'
                            )}
                          >
                            {bestResult.percentage}%
                          </p>
                        </div>

                        {bestResult.passed ? (
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/10">
                            <Trophy className="h-5 w-5 text-emerald-500" />
                          </div>
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/10">
                            <TrendingUp className="h-5 w-5 text-amber-500" />
                          </div>
                        )}

                      </div>

                      <Progress
                        value={Math.min(
                          bestResult.percentage,
                          100
                        )}
                        className="mt-4 h-1.5"
                      />

                      <p className="mt-2 text-xs text-muted-foreground">
                        Passing score:{' '}
                        {assessment.passing_percentage}%
                      </p>
                    </div>
                  ) : (
                    <div className="mb-5 rounded-2xl border border-border/40 bg-muted/20 p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <Sparkles className="h-5 w-5" />
                        </div>

                        <div>
                          <p className="text-sm font-semibold">
                            Your first attempt awaits
                          </p>

                          <p className="text-xs text-muted-foreground">
                            Take the assessment and measure your skills.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Stats */}

                  <div className="mb-5 grid grid-cols-3 divide-x divide-border/40 rounded-2xl border border-border/40 bg-muted/10 py-3">

                    <MiniStat
                      value={`${assessment.duration_minutes}m`}
                      label="Time"
                    />

                    <MiniStat
                      value={`${assessment.passing_percentage}%`}
                      label="Pass"
                    />

                    <MiniStat
                      value={attemptsRemaining}
                      label="Attempts"
                    />

                  </div>

                  <Button
                    onClick={() => {
                      if (!user) {
                        handleStartAssessment();
                        return;
                      }

                      if (hasActiveAttempt) {
                        handleStartAssessment();
                        return;
                      }

                      if (
                        assessment.is_paid &&
                        assessment.price > 0
                      ) {
                        handleStartAssessment();
                        return;
                      }

                      setShowStartDialog(true);
                    }}
                    disabled={
                      isButtonDisabled() ||
                      isStarting
                    }
                    className={cn(
                      'h-13 w-full rounded-2xl text-base font-bold shadow-lg transition-all',
                      hasActiveAttempt
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/20'
                        : bestResult?.passed
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-emerald-500/20'
                          : 'bg-gradient-to-r from-primary to-primary/80 shadow-primary/20'
                    )}
                  >
                    {isStarting ? (
                      <>
                        <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                        Starting...
                      </>
                    ) : (
                      <>
                        {hasActiveAttempt ? (
                          <Timer className="mr-2 h-5 w-5" />
                        ) : bestResult?.passed ? (
                          <Eye className="mr-2 h-5 w-5" />
                        ) : user ? (
                          <Play className="mr-2 h-5 w-5 fill-current" />
                        ) : (
                          <Lock className="mr-2 h-5 w-5" />
                        )}

                        {getButtonText()}
                      </>
                    )}
                  </Button>

                  <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Your progress is saved securely
                  </div>

                  {/* Share */}

                  <div className="mt-5 flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyLink}
                      className="flex-1 rounded-xl border-border/40"
                    >
                      {copiedId === 'link' ? (
                        <Check className="mr-2 h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="mr-2 h-4 w-4" />
                      )}

                      {copiedId === 'link'
                        ? 'Copied'
                        : 'Copy link'}
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl border-border/40"
                        >
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>
                          Share assessment
                        </DropdownMenuLabel>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                          onClick={() =>
                            shareOnPlatform(
                              'twitter',
                              slug,
                              assessment.title
                            )
                          }
                        >
                          <FaTwitter className="mr-2 h-4 w-4 text-sky-500" />
                          Twitter / X
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() =>
                            shareOnPlatform(
                              'linkedin',
                              slug,
                              assessment.title
                            )
                          }
                        >
                          <FaLinkedin className="mr-2 h-4 w-4 text-blue-600" />
                          LinkedIn
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() =>
                            shareOnPlatform(
                              'email',
                              slug,
                              assessment.title
                            )
                          }
                        >
                          <Mail className="mr-2 h-4 w-4" />
                          Email
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================
          ACADEMY PATH
      ====================================================== */}

      <section className="border-b border-border/40 bg-muted/[0.12]">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">

          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
              Your Academy Journey
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">

            <JourneyStep
              icon={BookOpen}
              title="Learn"
              active={false}
            />

            <JourneyStep
              icon={Brain}
              title="Practice"
              active={assessment.assessment_type === 'practice'}
            />

            <JourneyStep
              icon={Target}
              title="Assess"
              active={true}
            />

            <JourneyStep
              icon={Award}
              title="Certify"
              active={
                assessment.assessment_type ===
                'certification'
              }
            />

            <JourneyStep
              icon={TrendingUp}
              title="Get Matched"
              active={false}
            />

          </div>
        </div>
      </section>

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">

        <div className="grid gap-6 lg:grid-cols-[1fr_330px]">

          {/* ==================================================
              LEFT
          ================================================== */}

          <div className="space-y-6">

            {/* Assessment overview */}

            <Card className="rounded-3xl border-border/40 bg-card/70 p-5 backdrop-blur-xl sm:p-7">

              <SectionHeading
                icon={Target}
                title="Assessment Overview"
                description="Everything you need to know before you begin."
              />

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">

                <DetailCard
                  icon={FileText}
                  label="Questions"
                  value={assessment.question_count.toString()}
                />

                <DetailCard
                  icon={Clock}
                  label="Duration"
                  value={`${assessment.duration_minutes} min`}
                />

                <DetailCard
                  icon={Target}
                  label="Passing"
                  value={`${assessment.passing_percentage}%`}
                />

                <DetailCard
                  icon={RefreshCw}
                  label="Max attempts"
                  value={assessment.max_attempts.toString()}
                />

              </div>

              <Separator className="my-6" />

              <div className="grid gap-3 sm:grid-cols-2">

                <FeatureRow
                  enabled={
                    assessment.randomize_questions
                  }
                  label={
                    assessment.randomize_questions
                      ? 'Questions are randomized'
                      : 'Questions use a fixed order'
                  }
                />

                <FeatureRow
                  enabled={
                    assessment.randomize_options
                  }
                  label={
                    assessment.randomize_options
                      ? 'Answer options are randomized'
                      : 'Answer options use a fixed order'
                  }
                />

                <FeatureRow
                  enabled={
                    assessment.allow_resume
                  }
                  label={
                    assessment.allow_resume
                      ? 'You can resume your attempt'
                      : 'Attempt cannot be resumed'
                  }
                />

                <FeatureRow
                  enabled={
                    assessment.show_results
                  }
                  label={
                    assessment.show_results
                      ? 'Results are shown after submission'
                      : 'Results remain hidden'
                  }
                />

              </div>

            </Card>

            {/* Rules */}

            {rules.length > 0 && (
              <Card className="rounded-3xl border-border/40 bg-card/70 p-5 backdrop-blur-xl sm:p-7">

                <SectionHeading
                  icon={BarChart3}
                  title="Assessment Coverage"
                  description="Topics and skills included in this assessment."
                />

                <div className="mt-6 grid gap-3 sm:grid-cols-2">

                  {rules.map((rule) => (
                    <div
                      key={rule.id}
                      className="rounded-2xl border border-border/40 bg-muted/[0.12] p-4 transition-colors hover:border-primary/20"
                    >
                      <div className="flex items-start justify-between gap-3">

                        <div className="min-w-0">

                          <div className="flex flex-wrap items-center gap-2">

                            {rule.difficulty &&
                              renderDifficultyBadge(
                                rule.difficulty
                              )}

                            {rule.skill_name && (
                              <span className="text-sm font-semibold">
                                {rule.skill_name}
                              </span>
                            )}

                          </div>

                          {rule.topic && (
                            <p className="mt-2 text-sm text-muted-foreground">
                              {rule.topic}
                            </p>
                          )}

                        </div>

                        <div className="flex-shrink-0 rounded-xl bg-background px-2.5 py-1 text-xs font-bold">
                          {rule.question_count}
                        </div>

                      </div>
                    </div>
                  ))}

                </div>
              </Card>
            )}

            {/* Attempt history */}

            {user && userAttempts.length > 0 && (
              <Card className="rounded-3xl border-border/40 bg-card/70 p-5 backdrop-blur-xl sm:p-7">

                <SectionHeading
                  icon={Activity}
                  title="Your Attempts"
                  description="Track your assessment progress and results."
                />

                <div className="mt-6 space-y-3">

                  {userAttempts.map(
                    (attempt) => (
                      <AttemptHistoryItem
                        key={attempt.id}
                        attempt={attempt}
                        passingPercentage={
                          assessment.passing_percentage
                        }
                      />
                    )
                  )}

                </div>

              </Card>
            )}

          </div>

          {/* ==================================================
              RIGHT SIDEBAR
          ================================================== */}

          <aside className="space-y-6">

            {/* Course */}

            {assessment.course_id && (
              <Card className="rounded-3xl border-border/40 bg-card/70 p-5 backdrop-blur-xl">

                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
                  Continue Learning
                </p>

                <h3 className="mt-2 text-lg font-bold">
                  Related Course
                </h3>

                <Link
                  href={`/academy/courses/${assessment.course_slug}`}
                  className="group mt-4 block rounded-2xl border border-border/40 bg-muted/[0.12] p-4 transition-all hover:border-primary/30 hover:bg-muted/20"
                >

                  <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <BookOpen className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">
                        {assessment.course_title}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Return to course
                      </p>
                    </div>

                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />

                  </div>

                </Link>

              </Card>
            )}

            {/* Rules */}

            <Card className="rounded-3xl border-border/40 bg-card/70 p-5 backdrop-blur-xl">

              <SectionHeading
                icon={CircleHelp}
                title="Before You Start"
                description="Keep these rules in mind."
              />

              <div className="mt-5 space-y-4">

                <RuleItem>
                  Score at least{' '}
                  <strong className="text-foreground">
                    {assessment.passing_percentage}%
                  </strong>{' '}
                  to pass.
                </RuleItem>

                <RuleItem>
                  You have{' '}
                  <strong className="text-foreground">
                    {assessment.max_attempts}
                  </strong>{' '}
                  attempt
                  {assessment.max_attempts !== 1
                    ? 's'
                    : ''}
                  .
                </RuleItem>

                <RuleItem>
                  The assessment has a{' '}
                  <strong className="text-foreground">
                    {assessment.duration_minutes}
                    -minute
                  </strong>{' '}
                  time limit.
                </RuleItem>

                {assessment.retake_delay_hours >
                  0 && (
                  <RuleItem icon={Clock}>
                    Wait{' '}
                    <strong className="text-foreground">
                      {
                        assessment.retake_delay_hours
                      }{' '}
                      hours
                    </strong>{' '}
                    between attempts.
                  </RuleItem>
                )}

                <RuleItem icon={ShieldCheck}>
                  Your progress is securely saved.
                </RuleItem>

              </div>

            </Card>

            {/* Community stats */}

            <Card className="rounded-3xl border-border/40 bg-card/70 p-5 backdrop-blur-xl">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Users className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-sm font-bold">
                    Academy Community
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Learners are taking this assessment
                  </p>
                </div>

              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">

                <div className="rounded-2xl bg-muted/20 p-3">
                  <p className="text-xl font-black">
                    {assessment.attempt_count || 0}
                  </p>

                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Attempts
                  </p>
                </div>

                <div className="rounded-2xl bg-muted/20 p-3">
                  <p className="text-xl font-black">
                    {passRate}%
                  </p>

                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Pass rate
                  </p>
                </div>

              </div>

              {assessment.avg_score > 0 && (
                <div className="mt-3 flex items-center gap-2 rounded-2xl border border-amber-500/10 bg-amber-500/[0.04] p-3">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />

                  <p className="text-xs text-muted-foreground">
                    Average score:{' '}
                    <strong className="text-foreground">
                      {assessment.avg_score}%
                    </strong>
                  </p>
                </div>
              )}

            </Card>

          </aside>

        </div>
      </main>

      {/* ======================================================
          START DIALOG
      ====================================================== */}

      <Dialog
        open={showStartDialog}
        onOpenChange={setShowStartDialog}
      >
        <DialogContent className="rounded-3xl border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl sm:max-w-md">

          <DialogHeader>

            <DialogTitle className="flex items-center gap-3 text-xl font-bold">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Target className="h-5 w-5" />
              </div>

              Ready to begin?

            </DialogTitle>

            <DialogDescription className="leading-6">
              Make sure you have enough uninterrupted time
              before starting this assessment.
            </DialogDescription>

          </DialogHeader>

          <div className="space-y-4 py-4">

            <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">

              <p className="font-semibold">
                {assessment.title}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2">

                <DialogStat
                  icon={FileText}
                  value={
                    assessment.question_count
                  }
                  label="Questions"
                />

                <DialogStat
                  icon={Clock}
                  value={`${assessment.duration_minutes}m`}
                  label="Duration"
                />

                <DialogStat
                  icon={Target}
                  value={`${assessment.passing_percentage}%`}
                  label="Passing"
                />

              </div>

            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/[0.05] p-4">

              <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />

              <p className="text-sm leading-6 text-muted-foreground">
                Once started, the timer will begin. Make
                sure you're ready before continuing.
              </p>

            </div>

          </div>

          <DialogFooter className="gap-2">

            <Button
              variant="outline"
              onClick={() =>
                setShowStartDialog(false)
              }
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              onClick={handleStartAssessment}
              disabled={isStarting}
              className="rounded-xl bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/20"
            >
              {isStarting ? (
                <>
                  <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  Starting...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4 fill-current" />
                  Start Assessment
                </>
              )}
            </Button>

          </DialogFooter>

        </DialogContent>
      </Dialog>

    </div>
  );
}

// ============================================================
// SMALL UI COMPONENTS
// ============================================================

function QuickFact({
  icon: Icon,
  value,
  label,
}: {
  icon: any;
  value: string | number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-primary" />

      <span className="font-semibold">
        {value}
      </span>

      <span className="text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

function MiniStat({
  value,
  label,
}: {
  value: string | number;
  label: string;
}) {
  return (
    <div className="text-center">
      <p className="text-lg font-black">
        {value}
      </p>

      <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

function DetailCard({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border/40 bg-muted/[0.12] p-4 text-center transition-colors hover:border-primary/20">

      <Icon className="mx-auto h-5 w-5 text-primary" />

      <p className="mt-2 text-base font-black">
        {value}
      </p>

      <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>

    </div>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: any;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-3">

      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>

      <div>
        <h2 className="text-lg font-bold">
          {title}
        </h2>

        {description && (
          <p className="mt-0.5 text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>

    </div>
  );
}

function FeatureRow({
  enabled,
  label,
}: {
  enabled: boolean;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border/30 bg-muted/[0.08] p-3">

      <div
        className={cn(
          'flex h-5 w-5 items-center justify-center rounded-full',
          enabled
            ? 'bg-emerald-500/10 text-emerald-500'
            : 'bg-muted text-muted-foreground'
        )}
      >
        {enabled ? (
          <Check className="h-3 w-3" />
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
        )}
      </div>

      <span className="text-xs text-muted-foreground">
        {label}
      </span>

    </div>
  );
}

function RuleItem({
  children,
  icon: Icon = CheckCircle2,
}: {
  children: React.ReactNode;
  icon?: any;
}) {
  return (
    <div className="flex items-start gap-2.5">

      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />

      <p className="text-sm leading-5 text-muted-foreground">
        {children}
      </p>

    </div>
  );
}

function JourneyStep({
  icon: Icon,
  title,
  active,
}: {
  icon: any;
  title: string;
  active: boolean;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all',
        active
          ? 'border-primary/20 bg-primary/10 text-primary'
          : 'border-border/30 bg-background/40 text-muted-foreground'
      )}
    >
      <Icon className="h-4 w-4" />
      {title}
    </div>
  );
}

function DialogStat({
  icon: Icon,
  value,
  label,
}: {
  icon: any;
  value: string | number;
  label: string;
}) {
  return (
    <div className="rounded-xl bg-background/60 p-2.5 text-center">

      <Icon className="mx-auto h-4 w-4 text-primary" />

      <p className="mt-1 text-sm font-bold">
        {value}
      </p>

      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>

    </div>
  );
}

// ============================================================
// ATTEMPT HISTORY
// ============================================================

function AttemptHistoryItem({
  attempt,
  passingPercentage,
}: {
  attempt: UserAttempt;
  passingPercentage: number;
}) {
  const isPassed =
    attempt.result?.passed || false;

  const isInProgress =
    attempt.status === 'in_progress';

  const isGraded =
    attempt.status === 'graded';

  const percentage =
    attempt.result?.percentage ?? 0;

  return (
    <div
      className={cn(
        'rounded-2xl border p-4 transition-colors',
        isPassed
          ? 'border-emerald-500/15 bg-emerald-500/[0.025]'
          : isInProgress
            ? 'border-amber-500/15 bg-amber-500/[0.025]'
            : 'border-border/40 bg-muted/[0.08]'
      )}
    >

      <div className="flex items-center justify-between gap-4">

        <div className="flex min-w-0 items-center gap-3">

          <div
            className={cn(
              'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-sm font-bold',
              isPassed
                ? 'bg-emerald-500/10 text-emerald-500'
                : isInProgress
                  ? 'bg-amber-500/10 text-amber-500'
                  : isGraded
                    ? 'bg-rose-500/10 text-rose-500'
                    : 'bg-muted/30 text-muted-foreground'
            )}
          >
            {isPassed
              ? '✓'
              : isInProgress
                ? '⏳'
                : isGraded
                  ? '✗'
                  : '○'}
          </div>

          <div className="min-w-0">

            <p className="text-sm font-bold">
              Attempt #{attempt.attempt_number}
            </p>

            <p className="mt-0.5 text-xs text-muted-foreground">
              {attempt.status ===
              'in_progress'
                ? 'In progress'
                : attempt.status ===
                    'submitted'
                  ? 'Submitted'
                  : attempt.status ===
                      'graded'
                    ? 'Graded'
                    : 'Expired'}
            </p>

          </div>

        </div>

        <div className="text-right">

          {attempt.result ? (
            <>
              <p
                className={cn(
                  'text-lg font-black',
                  isPassed
                    ? 'text-emerald-500'
                    : 'text-rose-500'
                )}
              >
                {percentage}%
              </p>

              <p className="text-[10px] text-muted-foreground">
                {attempt.result.correct_answers}/
                {attempt.result.total_questions}{' '}
                correct
              </p>
            </>
          ) : (
            <p className="text-xs font-medium text-muted-foreground">
              {isInProgress
                ? 'In progress'
                : 'No result'}
            </p>
          )}

        </div>

      </div>

      {attempt.result && (
        <div className="mt-4">

          <div className="mb-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
            <span>Score</span>

            <span>
              Passing: {passingPercentage}%
            </span>
          </div>

          <Progress
            value={Math.min(
              percentage,
              100
            )}
            className="h-1.5"
          />

        </div>
      )}

    </div>
  );
}

// ============================================================
// SKELETON
// ============================================================

function AssessmentDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">

      <div className="border-b border-border/40">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <Skeleton className="h-6 w-48 rounded-lg" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        <Skeleton className="mb-8 h-9 w-40 rounded-xl" />

        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">

          <div className="space-y-5">

            <div className="flex gap-2">
              <Skeleton className="h-7 w-28 rounded-full" />
              <Skeleton className="h-7 w-24 rounded-full" />
            </div>

            <Skeleton className="h-14 w-4/5 rounded-xl" />

            <Skeleton className="h-6 w-3/5 rounded-lg" />

            <div className="flex gap-5">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-24" />
            </div>

            <Skeleton className="h-20 w-80 rounded-2xl" />

          </div>

          <Skeleton className="h-[500px] rounded-3xl" />

        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_330px]">

          <div className="space-y-6">
            <Skeleton className="h-72 rounded-3xl" />
            <Skeleton className="h-56 rounded-3xl" />
          </div>

          <div className="space-y-6">
            <Skeleton className="h-48 rounded-3xl" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>

        </div>

      </div>

    </div>
  );
}

// ============================================================
// EXPORT
// ============================================================

export default function AssessmentDetailPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Assessment detail page error:',
          error
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AssessmentDetailContent />
    </ErrorBoundary>
  );
}