'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Menu,
  Target,
  Trophy,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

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

interface Attempt {
  id: string;
  user_id: string;
  exam_id: string;
  attempt_number: number;
  started_at: string;
  expires_at: string;
  submitted_at: string | null;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded';

  academy_exams: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    question_count: number;
    duration_minutes: number;
    passing_percentage: number;
    max_attempts: number;
    randomize_questions: boolean;
    randomize_options: boolean;
    assessment_type: string;
  };
}

interface Question {
  id: string;
  question_text: string;
  question_type: 'multiple_choice' | 'true_false' | 'image_based';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  points: number;
  explanation: string | null;
  image_url: string | null;
  display_order: number;

  options: {
    id: string;
    option_key: string;
    option_text: string;
    display_order: number;
  }[];
}

interface Answer {
  question_id: string;
  selected_option_id: string | null;
  is_correct: boolean | null;
  answered_at: string | null;
}

// ============================================================
// CONFIG
// ============================================================

const DIFFICULTY_CONFIG = {
  easy: {
    label: 'Easy',
    emoji: '🌱',
    className:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },

  medium: {
    label: 'Medium',
    emoji: '🌿',
    className:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },

  hard: {
    label: 'Hard',
    emoji: '🚀',
    className:
      'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },

  expert: {
    label: 'Expert',
    emoji: '🏆',
    className:
      'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
};

// ============================================================
// HELPERS
// ============================================================

const formatTime = (seconds: number) => {
  const safeSeconds = Math.max(0, seconds);

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
      2,
      '0'
    )}:${String(secs).padStart(2, '0')}`;
  }

  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(
    2,
    '0'
  )}`;
};

const getDifficultyConfig = (difficulty: string) => {
  return (
    DIFFICULTY_CONFIG[
      difficulty as keyof typeof DIFFICULTY_CONFIG
    ] || DIFFICULTY_CONFIG.medium
  );
};

// ============================================================
// MAIN CONTENT
// ============================================================

function AssessmentAttemptContent() {
  // ==========================================================
  // ROUTER / CONTEXT
  // ==========================================================

  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = createClient();

  const slug = params?.slug as string;
  const attemptId = params?.attemptId as string;

  // ==========================================================
  // STATE
  // ==========================================================

  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] =
    useState<string | null>(null);

  const [isAnswered, setIsAnswered] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showQuestionNavigator, setShowQuestionNavigator] =
    useState(false);

  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isExpired, setIsExpired] = useState(false);

  // ==========================================================
  // REFS
  // ==========================================================

  const timerInterval = useRef<NodeJS.Timeout | null>(null);
  const isSubmittingRef = useRef(false);
  const fetchedRef = useRef(false);

  // ==========================================================
  // FETCH ATTEMPT
  // ==========================================================

  const fetchAttempt = useCallback(async () => {
    if (!attemptId || !user) return;

    setIsLoading(true);

    try {
      // ------------------------------------------------------
      // ATTEMPT
      // ------------------------------------------------------

      const { data: attemptData, error: attemptError } =
        await supabase
          .from('academy_exam_attempts')
          .select(`
            *,
            academy_exams (
              id,
              title,
              slug,
              description,
              question_count,
              duration_minutes,
              passing_percentage,
              max_attempts,
              randomize_questions,
              randomize_options,
              assessment_type
            )
          `)
          .eq('id', attemptId)
          .eq('user_id', user.id)
          .single();

      if (attemptError || !attemptData) {
        addError('Assessment attempt not found.');
        router.push(`/academy/assessments/${slug}`);
        return;
      }

      if (
        attemptData.status === 'submitted' ||
        attemptData.status === 'graded'
      ) {
        addError('This assessment attempt has already been completed.');
        router.push(`/academy/assessments/${slug}`);
        return;
      }

      setAttempt(attemptData);

      // ------------------------------------------------------
      // TIMER
      // ------------------------------------------------------

      const expiresAt = new Date(attemptData.expires_at);
      const now = new Date();

      const remaining = Math.max(
        0,
        Math.floor(
          (expiresAt.getTime() - now.getTime()) / 1000
        )
      );

      setTimeRemaining(remaining);

      if (remaining <= 0) {
        setIsExpired(true);
      }

      // ------------------------------------------------------
      // FROZEN QUESTIONS
      // ------------------------------------------------------

      const {
        data: questionsData,
        error: questionsError,
      } = await supabase
        .from('academy_attempt_questions')
        .select(`
          question_id,
          display_order,
          points,
          academy_exam_questions (
            id,
            question_text,
            question_type,
            difficulty,
            points,
            explanation,
            image_url,
            academy_question_options (
              id,
              option_key,
              option_text,
              display_order
            )
          )
        `)
        .eq('attempt_id', attemptId)
        .order('display_order', {
          ascending: true,
        });

      if (questionsError) {
        throw questionsError;
      }

      const formattedQuestions: Question[] =
        (questionsData || []).map((item: any) => {
          const question = item.academy_exam_questions;

          return {
            id: question.id,
            question_text: question.question_text,
            question_type: question.question_type,
            difficulty: question.difficulty,
            points: item.points ?? question.points,
            explanation: question.explanation,
            image_url: question.image_url,
            display_order: item.display_order,
            options:
              question.academy_question_options || [],
          };
        });

      setQuestions(formattedQuestions);

      // ------------------------------------------------------
      // EXISTING ANSWERS
      // ------------------------------------------------------

      const {
        data: answersData,
        error: answersError,
      } = await supabase
        .from('academy_exam_answers')
        .select(
          'question_id, selected_option_id, is_correct, answered_at'
        )
        .eq('attempt_id', attemptId);

      if (!answersError && answersData) {
        const answerMap: Record<string, Answer> = {};

        answersData.forEach((answer: any) => {
          answerMap[answer.question_id] = {
            question_id: answer.question_id,
            selected_option_id:
              answer.selected_option_id,
            is_correct: answer.is_correct,
            answered_at: answer.answered_at,
          };
        });

        setAnswers(answerMap);

        const firstUnanswered =
          formattedQuestions.findIndex(
            (question) =>
              !answerMap[question.id]?.selected_option_id
          );

        if (firstUnanswered >= 0) {
          setCurrentIndex(firstUnanswered);
        } else if (formattedQuestions.length > 0) {
          setCurrentIndex(
            formattedQuestions.length - 1
          );
        }
      }
    } catch (error) {
      console.error('Error fetching assessment:', error);
      addError('Failed to load assessment.');
    } finally {
      setIsLoading(false);
    }
  }, [
    attemptId,
    user,
    slug,
    supabase,
    addError,
    router,
  ]);

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    if (fetchedRef.current) return;

    fetchedRef.current = true;

    const timer = setTimeout(() => {
      fetchAttempt();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchAttempt]);

  // ==========================================================
  // AUTO SUBMIT
  // ==========================================================

  const handleAutoSubmit = useCallback(async () => {
    if (
      isSubmittingRef.current ||
      !attempt
    ) {
      return;
    }

    isSubmittingRef.current = true;

    try {
      const answeredQuestions = Object.values(
        answers
      ).filter(
        (answer) => answer.selected_option_id
      );

      if (answeredQuestions.length === 0) {
        await supabase
          .from('academy_exam_attempts')
          .update({
            status: 'expired',
          })
          .eq('id', attempt.id);

        addError(
          'Time expired. No answers were submitted.'
        );

        router.push(
          `/academy/assessments/${slug}`
        );

        return;
      }

      const response = await fetch(
        '/api/academy/submit-assessment',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            attempt_id: attempt.id,
            user_id: user?.id,
            answers:
              answeredQuestions.map((answer) => ({
                question_id: answer.question_id,
                selected_option_id:
                  answer.selected_option_id,
              })),
            auto_submit: true,
          }),
        }
      );

      const result = await response.json();

      if (!result.success) {
        throw new Error(
          result.error || 'Auto-submit failed.'
        );
      }

      addSuccess(
        'Time expired. Your assessment was submitted automatically.'
      );

      router.push(
        `/academy/results/${result.result_id}`
      );
    } catch (error) {
      console.error('Auto-submit error:', error);

      addError(
        'Failed to auto-submit your assessment.'
      );

      isSubmittingRef.current = false;
    }
  }, [
    attempt,
    answers,
    supabase,
    addError,
    addSuccess,
    router,
    slug,
    user,
  ]);

  // ==========================================================
  // TIMER
  // ==========================================================

  useEffect(() => {
    if (
      isLoading ||
      isExpired ||
      attempt?.status !== 'in_progress'
    ) {
      return;
    }

    timerInterval.current = setInterval(() => {
      setTimeRemaining((previous) => {
        if (previous <= 1) {
          if (timerInterval.current) {
            clearInterval(timerInterval.current);
          }

          setIsExpired(true);

          handleAutoSubmit();

          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => {
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    };
  }, [
    isLoading,
    isExpired,
    attempt?.status,
    handleAutoSubmit,
  ]);

  // ==========================================================
  // ANSWER STATE
  // ==========================================================

  useEffect(() => {
    const question = questions[currentIndex];

    if (!question) {
      setSelectedOption(null);
      setIsAnswered(false);
      return;
    }

    const savedAnswer = answers[question.id];

    if (savedAnswer?.selected_option_id) {
      setSelectedOption(
        savedAnswer.selected_option_id
      );
      setIsAnswered(true);
    } else {
      setSelectedOption(null);
      setIsAnswered(false);
    }
  }, [currentIndex, questions, answers]);

  // ==========================================================
  // ANSWER HANDLING
  // ==========================================================

  const handleSelectOption = (
    optionId: string
  ) => {
    if (
      isAnswered ||
      isExpired ||
      attempt?.status !== 'in_progress'
    ) {
      return;
    }

    setSelectedOption(optionId);
  };

  const saveAnswer = useCallback(async () => {
    if (
      !selectedOption ||
      !attempt ||
      !questions[currentIndex]
    ) {
      return;
    }

    const questionId =
      questions[currentIndex].id;

    const answeredAt =
      new Date().toISOString();

    const answer: Answer = {
      question_id: questionId,
      selected_option_id: selectedOption,
      is_correct: null,
      answered_at: answeredAt,
    };

    setAnswers((previous) => ({
      ...previous,
      [questionId]: answer,
    }));

    setIsAnswered(true);

    try {
      const { error } = await supabase
        .from('academy_exam_answers')
        .upsert(
          {
            attempt_id: attempt.id,
            question_id: questionId,
            selected_option_id: selectedOption,
            answered_at: answeredAt,
          },
          {
            onConflict:
              'attempt_id, question_id',
          }
        );

      if (error) {
        console.error(
          'Error saving answer:',
          error
        );
      }
    } catch (error) {
      console.error(
        'Error saving answer:',
        error
      );
    }
  }, [
    selectedOption,
    attempt,
    questions,
    currentIndex,
    supabase,
  ]);

  const handleSubmitAnswer = async () => {
    if (!selectedOption || isAnswered) {
      return;
    }

    await saveAnswer();
  };

  // ==========================================================
  // NAVIGATION
  // ==========================================================

  const goToQuestion = (
    index: number
  ) => {
    if (
      index < 0 ||
      index >= questions.length
    ) {
      return;
    }

    setCurrentIndex(index);
    setShowQuestionNavigator(false);
  };

  const goToNextQuestion = () => {
    if (
      currentIndex <
      questions.length - 1
    ) {
      goToQuestion(currentIndex + 1);
    }
  };

  const goToPreviousQuestion = () => {
    if (currentIndex > 0) {
      goToQuestion(currentIndex - 1);
    }
  };

  // ==========================================================
  // SUBMIT ASSESSMENT
  // ==========================================================

  const handleSubmitAssessment =
    async () => {
      if (
        isSubmittingRef.current ||
        !attempt
      ) {
        return;
      }

      isSubmittingRef.current = true;
      setIsSubmitting(true);
      setShowSubmitDialog(false);

      try {
        const answeredQuestions =
          Object.values(answers).filter(
            (answer) =>
              answer.selected_option_id
          );

        if (
          answeredQuestions.length === 0
        ) {
          addError(
            'Please answer at least one question before submitting.'
          );

          setIsSubmitting(false);
          isSubmittingRef.current = false;

          return;
        }

        const response = await fetch(
          '/api/academy/submit-assessment',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              attempt_id: attempt.id,
              user_id: user?.id,
              answers:
                answeredQuestions.map(
                  (answer) => ({
                    question_id:
                      answer.question_id,
                    selected_option_id:
                      answer.selected_option_id,
                  })
                ),
              auto_submit: false,
            }),
          }
        );

        const result =
          await response.json();

        if (!result.success) {
          throw new Error(
            result.error ||
              'Failed to submit assessment.'
          );
        }

        addSuccess(
          'Assessment submitted successfully!'
        );

        router.push(
          `/academy/results/${result.result_id}`
        );
      } catch (error: any) {
        console.error(
          'Submit error:',
          error
        );

        addError(
          error.message ||
            'Failed to submit assessment.'
        );

        setIsSubmitting(false);
        isSubmittingRef.current = false;
      }
    };

  // ==========================================================
  // DERIVED STATE
  // ==========================================================

  const getAnsweredCount = () =>
    Object.values(answers).filter(
      (answer) =>
        answer.selected_option_id
    ).length;

  const currentQuestion =
    questions[currentIndex] || null;

  const totalQuestions =
    questions.length;

  const answeredCount =
    getAnsweredCount();

  const unansweredCount =
    totalQuestions - answeredCount;

  const progress =
    totalQuestions > 0
      ? Math.round(
          (answeredCount /
            totalQuestions) *
            100
        )
      : 0;

  const isComplete =
    answeredCount === totalQuestions;

  const currentAnswer =
    currentQuestion
      ? answers[currentQuestion.id]
      : null;

  const difficultyConfig =
    currentQuestion
      ? getDifficultyConfig(
          currentQuestion.difficulty
        )
      : DIFFICULTY_CONFIG.medium;

  const timerCritical =
    timeRemaining <= 300;

  // ==========================================================
  // LOADING
  // ==========================================================

  if (isLoading) {
    return (
      <AssessmentAttemptSkeleton />
    );
  }

  // ==========================================================
  // EMPTY
  // ==========================================================

  if (
    !attempt ||
    questions.length === 0
  ) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="relative w-full max-w-md text-center">
          <div className="absolute inset-0 -z-10 bg-primary/10 blur-3xl rounded-full" />

          <Card className="p-8 rounded-3xl border-border/40 bg-card/60 backdrop-blur-xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
              <Target className="h-8 w-8 text-primary" />
            </div>

            <h2 className="text-2xl font-bold">
              Assessment Unavailable
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              This assessment attempt is no longer
              accessible.
            </p>

            <Button
              onClick={() =>
                router.push(
                  `/academy/assessments/${slug}`
                )
              }
              className="mt-6 rounded-xl"
            >
              Back to Assessment
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">

      {/* =====================================================
          AMBIENT BACKGROUND
      ===================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-180px] h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute right-[-180px] top-[35%] h-[350px] w-[350px] rounded-full bg-purple-500/5 blur-3xl" />
        <div className="absolute left-[-180px] bottom-[5%] h-[350px] w-[350px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      {/* =====================================================
          ACADEMY HEADER
      ===================================================== */}

      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/75 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">

          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={`/academy/assessments/${slug}`}
            >
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl gap-2 -ml-2"
              >
                <ArrowLeft className="h-4 w-4" />

                <span className="hidden sm:inline">
                  Exit Assessment
                </span>
              </Button>
            </Link>

            <Separator
              orientation="vertical"
              className="h-6"
            />

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                  <Target className="h-3.5 w-3.5 text-primary" />
                </div>

                <p className="truncate text-sm font-semibold">
                  {attempt.academy_exams.title}
                </p>
              </div>

              <p className="truncate text-xs text-muted-foreground">
                AI Seeker Academy • Assessment
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">

            {/* TIMER */}

            <div
              className={cn(
                'flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-sm font-semibold transition-all',
                timerCritical
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-500 animate-pulse'
                  : 'border-border/40 bg-card/60'
              )}
            >
              <Clock className="h-4 w-4" />

              <span>
                {formatTime(timeRemaining)}
              </span>
            </div>

            {/* ANSWER COUNT */}

            <div className="hidden sm:flex items-center gap-2 rounded-xl border border-border/40 bg-card/60 px-3 py-2 text-xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />

              <span>
                {answeredCount}/{totalQuestions}
              </span>
            </div>

            {/* SUBMIT */}

            <Button
              size="sm"
              onClick={() =>
                setShowSubmitDialog(true)
              }
              disabled={
                isSubmitting ||
                isExpired
              }
              className="rounded-xl bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/20"
            >
              <span className="hidden sm:inline">
                Submit
              </span>

              <Check className="h-4 w-4 sm:hidden" />
            </Button>
          </div>
        </div>
      </header>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">

        {/* ===================================================
            ACADEMY JOURNEY
        =================================================== */}

        <div className="mb-6 hidden md:flex items-center justify-center">
          <div className="flex items-center gap-2 rounded-2xl border border-border/40 bg-card/50 p-1.5 backdrop-blur-xl">

            <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-muted-foreground">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px]">
                1
              </span>
              Learn
            </div>

            <ArrowRight className="h-3 w-3 text-muted-foreground/40" />

            <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-muted-foreground">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px]">
                2
              </span>
              Practice
            </div>

            <ArrowRight className="h-3 w-3 text-muted-foreground/40" />

            <div className="flex items-center gap-2 rounded-xl bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                3
              </span>
              Assess
            </div>

            <ArrowRight className="h-3 w-3 text-muted-foreground/40" />

            <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-muted-foreground">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px]">
                4
              </span>
              Certify
            </div>
          </div>
        </div>

        {/* ===================================================
            ASSESSMENT HERO
        =================================================== */}

        <section className="relative mb-6 overflow-hidden rounded-3xl border border-border/40 bg-card/50 p-5 backdrop-blur-xl sm:p-7">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative">

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">

                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="border-primary/20 bg-primary/5 text-primary"
                  >
                    <Target className="mr-1.5 h-3 w-3" />
                    Assessment in progress
                  </Badge>

                  <Badge
                    variant="outline"
                    className="border-border/40"
                  >
                    Attempt #{attempt.attempt_number}
                  </Badge>
                </div>

                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {attempt.academy_exams.title}
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Demonstrate what you&apos;ve learned and
                  prove your skills through the AI Seeker
                  Academy assessment.
                </p>
              </div>

              <div className="hidden shrink-0 sm:flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
                <Award className="h-8 w-8 text-primary" />
              </div>
            </div>

            {/* STATS */}

            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">

              <AssessmentStat
                label="Questions"
                value={totalQuestions}
              />

              <AssessmentStat
                label="Answered"
                value={answeredCount}
                valueClassName="text-emerald-500"
              />

              <AssessmentStat
                label="Remaining"
                value={unansweredCount}
                valueClassName={
                  unansweredCount > 0
                    ? 'text-amber-500'
                    : 'text-emerald-500'
                }
              />

              <AssessmentStat
                label="Pass mark"
                value={`${attempt.academy_exams.passing_percentage}%`}
                valueClassName="text-primary"
              />
            </div>

            {/* PROGRESS */}

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium">
                  Assessment progress
                </span>

                <span className="text-muted-foreground">
                  {progress}%
                </span>
              </div>

              <Progress
                value={progress}
                className="h-2 bg-muted/40"
              />
            </div>
          </div>
        </section>

        {/* ===================================================
            MOBILE QUESTION NAVIGATION
        =================================================== */}

        <div className="mb-4 md:hidden">

          <Button
            variant="outline"
            onClick={() =>
              setShowQuestionNavigator(
                (previous) => !previous
              )
            }
            className="w-full rounded-xl justify-between border-border/40 bg-card/50"
          >
            <span className="flex items-center gap-2">
              <Menu className="h-4 w-4" />
              Question {currentIndex + 1} of{' '}
              {totalQuestions}
            </span>

            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform',
                showQuestionNavigator &&
                  'rotate-180'
              )}
            />
          </Button>

          {showQuestionNavigator && (
            <QuestionGrid
              questions={questions}
              currentIndex={currentIndex}
              answers={answers}
              onSelect={goToQuestion}
              mobile
            />
          )}
        </div>

        {/* ===================================================
            CONTENT GRID
        =================================================== */}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">

          {/* =================================================
              QUESTION
          ================================================= */}

          <section>
            <Card className="overflow-hidden rounded-3xl border-border/40 bg-card/60 backdrop-blur-xl">

              {/* QUESTION HEADER */}

              <div className="border-b border-border/40 px-5 py-5 sm:px-7">
                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div className="flex flex-wrap items-center gap-2">

                    <Badge
                      variant="outline"
                      className="rounded-lg border-border/40"
                    >
                      Question {currentIndex + 1}
                    </Badge>

                    <Badge
                      variant="outline"
                      className={cn(
                        'rounded-lg',
                        difficultyConfig.className
                      )}
                    >
                      {difficultyConfig.emoji}{' '}
                      {difficultyConfig.label}
                    </Badge>

                    <Badge
                      variant="outline"
                      className="rounded-lg border-border/40"
                    >
                      {currentQuestion.points} pts
                    </Badge>
                  </div>

                  {isAnswered && (
                    <Badge className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-500">
                      <CheckCircle2 className="mr-1.5 h-3 w-3" />
                      Answered
                    </Badge>
                  )}
                </div>
              </div>

              {/* QUESTION BODY */}

              <div className="px-5 py-7 sm:px-7 sm:py-8">

                <div className="mb-7">

                  <h2 className="text-xl font-semibold leading-8 tracking-tight sm:text-2xl">
                    {currentQuestion.question_text}
                  </h2>

                  {currentQuestion.image_url && (
                    <div className="relative mt-6 h-56 overflow-hidden rounded-2xl border border-border/40 bg-muted/10 sm:h-72">
                      <Image
                        src={
                          currentQuestion.image_url
                        }
                        alt="Assessment question"
                        fill
                        className="object-contain"
                      />
                    </div>
                  )}
                </div>

                {/* OPTIONS */}

                <div className="space-y-3">

                  {currentQuestion.options.map(
                    (option) => {
                      const isSelected =
                        selectedOption ===
                        option.id;

                      const savedAnswer =
                        currentAnswer;

                      const isPreviouslySelected =
                        savedAnswer?.selected_option_id ===
                        option.id;

                      /*
                       * Important:
                       * We do NOT mark an option as correct
                       * merely because it was selected.
                       *
                       * Correctness is determined by the
                       * grading endpoint after submission.
                       */

                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() =>
                            handleSelectOption(
                              option.id
                            )
                          }
                          disabled={
                            isAnswered ||
                            isExpired ||
                            attempt.status !==
                              'in_progress'
                          }
                          className={cn(
                            'group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all sm:p-5',

                            !isAnswered &&
                              isSelected &&
                              'border-primary/50 bg-primary/10 ring-2 ring-primary/10',

                            !isAnswered &&
                              !isSelected &&
                              'border-border/40 bg-background/30 hover:border-primary/30 hover:bg-primary/[0.03]',

                            isAnswered &&
                              isPreviouslySelected &&
                              'border-primary/40 bg-primary/5',

                            isAnswered &&
                              !isPreviouslySelected &&
                              'border-border/30 opacity-55',

                            (isExpired ||
                              attempt.status !==
                                'in_progress') &&
                              'cursor-not-allowed'
                          )}
                        >

                          {/* OPTION KEY */}

                          <span
                            className={cn(
                              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-bold transition-all',

                              isSelected &&
                                !isAnswered &&
                                'border-primary bg-primary text-primary-foreground',

                              isAnswered &&
                                isPreviouslySelected &&
                                'border-primary bg-primary/10 text-primary',

                              !isSelected &&
                                !isAnswered &&
                                'border-border/40 bg-muted/20 text-muted-foreground'
                            )}
                          >
                            {option.option_key}
                          </span>

                          {/* OPTION TEXT */}

                          <span className="min-w-0 flex-1 text-sm leading-6 sm:text-base">
                            {option.option_text}
                          </span>

                          {/* SELECTED */}

                          {isSelected &&
                            !isAnswered && (
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary">
                                <Check className="h-3 w-3 text-primary-foreground" />
                              </span>
                            )}

                          {isAnswered &&
                            isPreviouslySelected && (
                              <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                            )}
                        </button>
                      );
                    }
                  )}
                </div>

                {/* SAVE ANSWER */}

                {!isAnswered &&
                  !isExpired && (
                    <div className="mt-6 flex justify-end">
                      <Button
                        onClick={
                          handleSubmitAnswer
                        }
                        disabled={
                          !selectedOption
                        }
                        className="rounded-xl bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/20"
                      >
                        Save Answer
                        <Check className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  )}
              </div>

              {/* QUESTION NAVIGATION */}

              <div className="border-t border-border/40 bg-muted/[0.03] px-5 py-4 sm:px-7">
                <div className="flex items-center justify-between gap-3">

                  <Button
                    variant="outline"
                    onClick={
                      goToPreviousQuestion
                    }
                    disabled={
                      currentIndex === 0
                    }
                    className="rounded-xl gap-2"
                  >
                    <ChevronLeft className="h-4 w-4" />

                    <span className="hidden sm:inline">
                      Previous
                    </span>
                  </Button>

                  <span className="text-xs text-muted-foreground">
                    {currentIndex + 1} /{' '}
                    {totalQuestions}
                  </span>

                  {currentIndex ===
                  totalQuestions - 1 ? (
                    <Button
                      onClick={() =>
                        setShowSubmitDialog(
                          true
                        )
                      }
                      disabled={
                        isSubmitting ||
                        isExpired
                      }
                      className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80"
                    >
                      <span className="hidden sm:inline">
                        Finish Assessment
                      </span>

                      <CheckCircle2 className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      onClick={
                        goToNextQuestion
                      }
                      className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80"
                    >
                      <span className="hidden sm:inline">
                        Next
                      </span>

                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </section>

          {/* =================================================
              DESKTOP SIDEBAR
          ================================================= */}

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">

              {/* QUESTION NAVIGATOR */}

              <Card className="rounded-2xl border-border/40 bg-card/50 p-4 backdrop-blur-xl">

                <div className="mb-4 flex items-center justify-between">

                  <div>
                    <p className="text-sm font-semibold">
                      Questions
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Navigate your assessment
                    </p>
                  </div>

                  <Badge
                    variant="outline"
                    className="border-border/40"
                  >
                    {answeredCount}/
                    {totalQuestions}
                  </Badge>
                </div>

                <QuestionGrid
                  questions={questions}
                  currentIndex={currentIndex}
                  answers={answers}
                  onSelect={goToQuestion}
                />

                <Separator className="my-4" />

                <div className="space-y-2 text-xs">

                  <LegendItem
                    className="bg-primary"
                    label="Current"
                  />

                  <LegendItem
                    className="bg-emerald-500"
                    label="Answered"
                  />

                  <LegendItem
                    className="bg-muted-foreground/30"
                    label="Unanswered"
                  />
                </div>
              </Card>

              {/* TIME CARD */}

              <Card
                className={cn(
                  'rounded-2xl border-border/40 p-5 backdrop-blur-xl',
                  timerCritical
                    ? 'border-rose-500/20 bg-rose-500/[0.04]'
                    : 'bg-card/50'
                )}
              >
                <div className="flex items-center gap-3">

                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      timerCritical
                        ? 'bg-rose-500/10 text-rose-500'
                        : 'bg-primary/10 text-primary'
                    )}
                  >
                    <Clock className="h-5 w-5" />
                  </div>

                  <div>

                    <p className="text-xs text-muted-foreground">
                      Time remaining
                    </p>

                    <p
                      className={cn(
                        'font-mono text-lg font-bold',
                        timerCritical &&
                          'text-rose-500'
                      )}
                    >
                      {formatTime(
                        timeRemaining
                      )}
                    </p>
                  </div>
                </div>
              </Card>

              {/* TIPS */}

              <Card className="rounded-2xl border-border/40 bg-card/50 p-5 backdrop-blur-xl">
                <div className="flex gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <Info className="h-4 w-4 text-primary" />
                  </div>

                  <div>

                    <p className="text-sm font-semibold">
                      Assessment tip
                    </p>

                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      Take your time, review your
                      answers, and make sure you
                      save each response before
                      moving on.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </aside>
        </div>

        {/* ===================================================
            MOBILE FOOTER STATUS
        =================================================== */}

        <div className="mt-6 lg:hidden">
          <Card className="rounded-2xl border-border/40 bg-card/40 p-4 backdrop-blur-xl">

            <div className="flex items-center justify-between gap-4">

              <div>
                <p className="text-xs text-muted-foreground">
                  Assessment progress
                </p>

                <p className="mt-1 text-sm font-semibold">
                  {answeredCount} of{' '}
                  {totalQuestions} answered
                </p>
              </div>

              <div className="text-right">

                <p className="text-xs text-muted-foreground">
                  Remaining
                </p>

                <p
                  className={cn(
                    'mt-1 text-sm font-semibold',
                    unansweredCount > 0
                      ? 'text-amber-500'
                      : 'text-emerald-500'
                  )}
                >
                  {unansweredCount}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </main>

      {/* =====================================================
          SUBMIT DIALOG
      ===================================================== */}

      <Dialog
        open={showSubmitDialog}
        onOpenChange={
          setShowSubmitDialog
        }
      >
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-3xl border-border/40 bg-card/95 p-6 backdrop-blur-2xl">

          <DialogHeader>

            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
              <Trophy className="h-6 w-6 text-primary" />
            </div>

            <DialogTitle className="text-xl font-bold">
              Submit Assessment?
            </DialogTitle>

            <DialogDescription className="leading-6">
              You&apos;re about to finish this assessment.
              Your answers will be graded and your results
              will be generated.
            </DialogDescription>

          </DialogHeader>

          <div className="space-y-3 py-5">

            {/* SUMMARY */}

            <div className="grid grid-cols-3 gap-2">

              <SubmitStat
                label="Answered"
                value={answeredCount}
                className="text-emerald-500"
              />

              <SubmitStat
                label="Unanswered"
                value={unansweredCount}
                className={
                  unansweredCount > 0
                    ? 'text-amber-500'
                    : 'text-emerald-500'
                }
              />

              <SubmitStat
                label="Progress"
                value={`${progress}%`}
                className="text-primary"
              />
            </div>

            {/* WARNING */}

            {unansweredCount > 0 && (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4">

                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />

                <div>

                  <p className="text-sm font-semibold text-amber-500">
                    You still have unanswered questions
                  </p>

                  <p className="mt-1 text-xs leading-5 text-amber-500/80">
                    You can submit now, but unanswered
                    questions may affect your final score.
                  </p>

                </div>
              </div>
            )}

            {/* INFO */}

            <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">

              <Award className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

              <p className="text-xs leading-5 text-muted-foreground">
                Your assessment will be graded automatically.
                Your result will be available immediately after
                submission.
              </p>

            </div>
          </div>

          <DialogFooter className="grid grid-cols-2 gap-2">

            <Button
              variant="outline"
              onClick={() =>
                setShowSubmitDialog(false)
              }
              className="rounded-xl"
            >
              Continue
            </Button>

            <Button
              onClick={
                handleSubmitAssessment
              }
              disabled={isSubmitting}
              className="rounded-xl bg-gradient-to-r from-primary to-primary/80"
            >
              {isSubmitting ? (
                <>
                  <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Submitting
                </>
              ) : (
                <>
                  Submit
                  <CheckCircle2 className="ml-2 h-4 w-4" />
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
// ASSESSMENT STAT
// ============================================================

function AssessmentStat({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string | number;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-2xl border border-border/30 bg-background/30 p-3">

      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>

      <p
        className={cn(
          'mt-1 text-lg font-bold',
          valueClassName
        )}
      >
        {value}
      </p>

    </div>
  );
}

// ============================================================
// SUBMIT STAT
// ============================================================

function SubmitStat({
  label,
  value,
  className,
}: {
  label: string;
  value: string | number;
  className?: string;
}) {
  return (
    <div className="rounded-2xl border border-border/40 bg-muted/10 p-3 text-center">

      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>

      <p
        className={cn(
          'mt-1 text-lg font-bold',
          className
        )}
      >
        {value}
      </p>

    </div>
  );
}

// ============================================================
// QUESTION GRID
// ============================================================

function QuestionGrid({
  questions,
  currentIndex,
  answers,
  onSelect,
  mobile = false,
}: {
  questions: Question[];
  currentIndex: number;
  answers: Record<string, Answer>;
  onSelect: (index: number) => void;
  mobile?: boolean;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border/40 bg-card/40 p-3 backdrop-blur-xl',
        mobile && 'mt-2'
      )}
    >
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-7">

        {questions.map(
          (question, index) => {
            const answered =
              !!answers[question.id]
                ?.selected_option_id;

            const current =
              index === currentIndex;

            return (
              <button
                key={question.id}
                type="button"
                onClick={() =>
                  onSelect(index)
                }
                className={cn(
                  'relative flex h-9 w-full items-center justify-center rounded-xl text-xs font-semibold transition-all',

                  current &&
                    'bg-primary text-primary-foreground shadow-lg shadow-primary/20',

                  !current &&
                    answered &&
                    'border border-emerald-500/20 bg-emerald-500/10 text-emerald-500',

                  !current &&
                    !answered &&
                    'border border-border/40 bg-muted/10 text-muted-foreground hover:border-primary/30 hover:text-foreground'
                )}
              >
                {index + 1}

                {answered &&
                  !current && (
                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  )}
              </button>
            );
          }
        )}

      </div>
    </div>
  );
}

// ============================================================
// LEGEND ITEM
// ============================================================

function LegendItem({
  className,
  label,
}: {
  className: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">

      <span
        className={cn(
          'h-2.5 w-2.5 rounded-full',
          className
        )}
      />

      <span>{label}</span>

    </div>
  );
}

// ============================================================
// SKELETON
// ============================================================

function AssessmentAttemptSkeleton() {
  return (
    <div className="min-h-screen bg-background">

      {/* HEADER */}

      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">

          <div className="flex items-center gap-3">

            <Skeleton className="h-9 w-28 rounded-xl" />

            <Separator
              orientation="vertical"
              className="h-6"
            />

            <div>
              <Skeleton className="h-4 w-40" />
              <Skeleton className="mt-1 h-3 w-28" />
            </div>

          </div>

          <div className="flex items-center gap-2">

            <Skeleton className="h-9 w-24 rounded-xl" />

            <Skeleton className="hidden h-9 w-16 rounded-xl sm:block" />

            <Skeleton className="h-9 w-20 rounded-xl" />

          </div>

        </div>
      </header>

      {/* MAIN */}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">

        <Skeleton className="mb-6 h-48 w-full rounded-3xl" />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">

          <Skeleton className="h-[650px] rounded-3xl" />

          <div className="hidden space-y-4 lg:block">

            <Skeleton className="h-80 rounded-2xl" />

            <Skeleton className="h-24 rounded-2xl" />

            <Skeleton className="h-32 rounded-2xl" />

          </div>

        </div>
      </main>
    </div>
  );
}

// ============================================================
// ERROR BOUNDARY / PAGE EXPORT
// ============================================================

export default function AssessmentAttemptPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'Assessment attempt page error:',
          error
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AssessmentAttemptContent />
    </ErrorBoundary>
  );
}