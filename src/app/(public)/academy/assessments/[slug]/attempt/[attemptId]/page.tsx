'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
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
  X,
  XCircle,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Image as ImageIcon,
  Video,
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

interface QuestionOption {
  id: string;
  option_key: string;
  option_text: string;
  display_order: number;
}

interface Question {
  id: string;
  question_text: string;
  question_type: 'multiple_choice' | 'true_false' | 'image_based' | 'video_based';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  points: number;
  explanation: string | null;
  image_url: string | null;
  video_url: string | null;
  display_order: number;
  options: QuestionOption[];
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

const formatVideoTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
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
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = createClient();

  const slug = params?.slug as string;
  const attemptId = params?.attemptId as string;

  // ----------------------------------------------------------
  // VIDEO STATE
  // ----------------------------------------------------------

  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [currentVideoTime, setCurrentVideoTime] = useState(0);
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);

  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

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

  // ----------------------------------------------------------
  // REFS
  // ----------------------------------------------------------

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
            video_url,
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
            video_url: question.video_url,
            display_order: item.display_order,
            options:
              question.academy_question_options || [],
          };
        });

      setQuestions(formattedQuestions);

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
  // VIDEO CONTROLS
  // ==========================================================

  const toggleVideoPlay = () => {
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsVideoPlaying(true);
    } else {
      videoRef.current.pause();
      setIsVideoPlaying(false);
    }
  };

  const toggleVideoMute = () => {
    if (!videoRef.current) return;

    videoRef.current.muted = !videoRef.current.muted;
    setIsVideoMuted(!isVideoMuted);
  };

  const handleVideoTimeUpdate = () => {
    if (!videoRef.current) return;

    const current = videoRef.current.currentTime;
    const duration = videoRef.current.duration;

    setCurrentVideoTime(current);
    setVideoDuration(duration);

    if (duration > 0) {
      setVideoProgress((current / duration) * 100);
    }
  };

  const handleVideoSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;

    const time = parseFloat(e.target.value);
    videoRef.current.currentTime = time;
    setCurrentVideoTime(time);
  };

  const toggleVideoFullscreen = () => {
    if (!videoRef.current) return;

    if (!document.fullscreenElement) {
      videoRef.current.requestFullscreen();
      setIsVideoFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsVideoFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsVideoFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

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
  // HELPERS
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

  // Check if question has video
  const hasVideo = currentQuestion?.video_url || currentQuestion?.question_type === 'video_based';
  const hasImage = currentQuestion?.image_url || currentQuestion?.question_type === 'image_based';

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
        <div className="relative w-full max-w-md">
          <div className="absolute inset-0 -z-10 bg-primary/10 blur-3xl rounded-full" />

          <Card className="rounded-3xl border-border/40 bg-card/70 p-8 text-center shadow-2xl backdrop-blur-xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
              <Target className="h-8 w-8 text-primary" />
            </div>

            <h2 className="text-2xl font-bold">
              Assessment Unavailable
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              This assessment attempt is no longer
              accessible.
            </p>

            <Button
              onClick={() =>
                router.push(
                  `/academy/assessments/${slug}`
                )
              }
              className="mt-6 w-full rounded-xl"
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
        <div className="absolute left-1/2 top-[-220px] h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-3xl" />

        <div className="absolute right-[-180px] top-[40%] h-[400px] w-[400px] rounded-full bg-purple-500/[0.04] blur-3xl" />

        <div className="absolute left-[-180px] bottom-[0] h-[400px] w-[400px] rounded-full bg-primary/[0.04] blur-3xl" />
      </div>

      {/* =====================================================
          TOP HEADER
      ===================================================== */}

      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/85 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* LEFT */}

          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={`/academy/assessments/${slug}`}
              className="shrink-0"
            >
              <Button
                variant="ghost"
                size="sm"
                className="-ml-2 rounded-xl gap-2"
              >
                <ArrowLeft className="h-4 w-4" />

                <span className="hidden sm:inline">
                  Exit
                </span>
              </Button>
            </Link>

            <Separator
              orientation="vertical"
              className="h-6"
            />

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Target className="h-3.5 w-3.5 text-primary" />
                </div>

                <p className="truncate text-sm font-semibold">
                  {attempt.academy_exams.title}
                </p>
              </div>

              <p className="truncate text-[11px] text-muted-foreground">
                AI Seeker Academy · Assessment
              </p>
            </div>
          </div>

          {/* RIGHT */}

          <div className="flex shrink-0 items-center gap-2">
            {/* PROGRESS */}

            <div className="hidden md:flex items-center gap-2 rounded-xl border border-border/40 bg-card/50 px-3 py-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />

              <span className="text-xs font-medium">
                {answeredCount}/{totalQuestions}
              </span>
            </div>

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

      <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7">
        {/* ===================================================
            COMPACT ASSESSMENT HEADER
        =================================================== */}

        <section className="mb-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="rounded-lg border-primary/20 bg-primary/5 text-primary"
                >
                  <Target className="mr-1.5 h-3 w-3" />
                  Assessment in progress
                </Badge>

                <Badge
                  variant="outline"
                  className="rounded-lg border-border/40"
                >
                  Attempt #{attempt.attempt_number}
                </Badge>

                <Badge
                  variant="outline"
                  className="rounded-lg border-border/40"
                >
                  {attempt.academy_exams.passing_percentage}% to pass
                </Badge>
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {attempt.academy_exams.title}
              </h1>

              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                Answer each question carefully. Your progress
                is saved as you move through the assessment.
              </p>
            </div>

            {/* PROGRESS SUMMARY */}

            <div className="w-full max-w-sm lg:w-80">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium">
                  Assessment progress
                </span>

                <span className="font-semibold text-primary">
                  {progress}%
                </span>
              </div>

              <Progress
                value={progress}
                className="h-2 bg-muted/40"
              />

              <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
                <span>
                  {answeredCount} answered
                </span>

                <span>
                  {unansweredCount} remaining
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================
            MOBILE QUESTION SELECTOR
        =================================================== */}

        <div className="mb-4 md:hidden">
          <Button
            variant="outline"
            onClick={() =>
              setShowQuestionNavigator(
                (previous) => !previous
              )
            }
            className="w-full justify-between rounded-xl border-border/40 bg-card/60"
          >
            <span className="flex items-center gap-2">
              <Menu className="h-4 w-4" />

              <span>
                Question {currentIndex + 1} of{' '}
                {totalQuestions}
              </span>

              {isAnswered && (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              )}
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
            MAIN WORKSPACE
        =================================================== */}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          {/* =================================================
              QUESTION COLUMN
          ================================================= */}

          <section className="min-w-0">
            <Card className="overflow-hidden rounded-3xl border-border/40 bg-card/65 shadow-xl shadow-black/[0.02] backdrop-blur-xl">
              {/* QUESTION TOP BAR */}

              <div className="border-b border-border/40 bg-muted/[0.025] px-5 py-4 sm:px-7">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className="rounded-lg border-border/40 bg-background/50"
                    >
                      Question {currentIndex + 1}
                      <span className="mx-1.5 text-muted-foreground">
                        /
                      </span>
                      {totalQuestions}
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
                    <Badge className="shrink-0 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-500">
                      <CheckCircle2 className="mr-1.5 h-3 w-3" />
                      Saved
                    </Badge>
                  )}
                </div>
              </div>

              {/* QUESTION BODY */}

              <div className="px-5 py-7 sm:px-8 sm:py-9">
                {/* =================================================
                    QUESTION
                ================================================= */}

                <div className="mx-auto max-w-3xl">
                  <h2 className="text-xl font-semibold leading-8 tracking-tight sm:text-2xl sm:leading-9">
                    {currentQuestion.question_text}
                  </h2>

                  {/* =================================================
                      ✅ FIXED: IMAGE SUPPORT
                  ================================================= */}

                  {hasImage && currentQuestion.image_url && (
                    <div className="relative mt-7 h-56 overflow-hidden rounded-2xl border border-border/40 bg-muted/10 sm:h-80">
                      <img
                        src={currentQuestion.image_url}
                        alt="Assessment question"
                        className="h-full w-full object-contain p-3"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <div className="absolute bottom-3 right-3 rounded-lg bg-black/60 px-2.5 py-1 text-[10px] text-white/80 backdrop-blur-sm">
                        <ImageIcon className="mr-1.5 inline h-3 w-3" />
                        Image
                      </div>
                    </div>
                  )}

                  {/* =================================================
                      ✅ ADDED: VIDEO SUPPORT
                  ================================================= */}

                  {hasVideo && currentQuestion.video_url && (
                    <div className="relative mt-7 overflow-hidden rounded-2xl border border-border/40 bg-black/5">
                      <video
                        ref={videoRef}
                        src={currentQuestion.video_url}
                        className="w-full aspect-video object-contain"
                        playsInline
                        onTimeUpdate={handleVideoTimeUpdate}
                        onPlay={() => setIsVideoPlaying(true)}
                        onPause={() => setIsVideoPlaying(false)}
                        onEnded={() => setIsVideoPlaying(false)}
                        onLoadedMetadata={() => {
                          if (videoRef.current) {
                            setVideoDuration(videoRef.current.duration);
                          }
                        }}
                      />
                      
                      {/* Video Controls Overlay */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-12">
                        {/* Progress Bar */}
                        <input
                          type="range"
                          min={0}
                          max={videoDuration || 100}
                          value={currentVideoTime}
                          onChange={handleVideoSeek}
                          className="mb-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-primary"
                        />
                        
                        <div className="flex items-center gap-3">
                          {/* Play/Pause */}
                          <button
                            type="button"
                            onClick={toggleVideoPlay}
                            className="rounded-full p-1.5 text-white hover:bg-white/10"
                          >
                            {isVideoPlaying ? (
                              <Pause className="h-5 w-5" />
                            ) : (
                              <Play className="h-5 w-5 fill-current" />
                            )}
                          </button>

                          {/* Time */}
                          <span className="font-mono text-xs text-white/80">
                            {formatVideoTime(currentVideoTime)} / {formatVideoTime(videoDuration)}
                          </span>

                          {/* Mute */}
                          <button
                            type="button"
                            onClick={toggleVideoMute}
                            className="ml-auto rounded-full p-1.5 text-white hover:bg-white/10"
                          >
                            {isVideoMuted ? (
                              <VolumeX className="h-4 w-4" />
                            ) : (
                              <Volume2 className="h-4 w-4" />
                            )}
                          </button>

                          {/* Fullscreen */}
                          <button
                            type="button"
                            onClick={toggleVideoFullscreen}
                            className="rounded-full p-1.5 text-white hover:bg-white/10"
                          >
                            {isVideoFullscreen ? (
                              <Minimize2 className="h-4 w-4" />
                            ) : (
                              <Maximize2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* OPTIONS */}

                  <div className="mt-8 space-y-3">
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
                            {/* KEY */}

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

                            {/* TEXT */}

                            <span className="min-w-0 flex-1 text-sm leading-6 sm:text-base">
                              {option.option_text}
                            </span>

                            {/* ACTIVE */}

                            {isSelected &&
                              !isAnswered && (
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary">
                                  <Check className="h-3 w-3 text-primary-foreground" />
                                </span>
                              )}

                            {/* SAVED */}

                            {isAnswered &&
                              isPreviouslySelected && (
                                <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                              )}
                          < </button>
                        );
                      }
                   Dialog )}

                  </div>

                  {/* SAVE */}

                  {!is       Answered &&
                    !isExpired && (
                      <div className=" openmt-7 flex justify-end">
                        <Button
                          onClick={
                            handleSubmitAnswer
                          }
                          disabled={
                            !selectedOption
                          }
                          className="rounded-xl bg-gradient-to-r from-primary to-primary/80 px-6 shadow-lg shadow-primary/20"
                        >
                          Save Answer

                          <Check className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    )}
                </div>
              </div>

              {/* NAVIGATION */}

              <div className="border-t border-border/40 bg-muted/[0.025] px-5 py-4 sm:px-7">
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

                  <div className="text-center">
                    <p className="text-xs font-medium">
                      {currentIndex + 1} /{' '}
                      {totalQuestions}
                    </p>

                    <p className="hidden text-[10px] text-muted-foreground sm:block">
                      Question
                    </p>
                  </div>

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
                        Finish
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
              SIDEBAR
          ================================================= */}

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              {/* QUESTION NAVIGATOR */}

              <Card className="rounded-2xl border-border/40 bg-card/55 p-4 backdrop-blur-xl">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">
                      Questions
                    </p>

                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Track your progress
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

              {/* TIMER */}

              <Card
                className={cn(
                  'rounded-2xl border-border/40 p-5 backdrop-blur-xl',
                  timerCritical
                    ? 'border-rose-500/20 bg-rose-500/[0.04]'
                    : 'bg-card/55'
                )}
              >
                <div className="flex items-center justify-between gap-4">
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

                  {timerCritical && (
                    <Badge
                      variant="outline"
                      className="border-rose-500/20 bg-rose-500/10 text-[10px] text-rose-500"
                    >
                      Hurry
                    </Badge>
                  )}
                </div>
              </Card>

              {/* PROGRESS */}

              <Card className="rounded-2xl border-border/40 bg-card/55 p-5 backdrop-blur-xl">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">
                      Progress
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Keep going
                    </p>
                  </div>

                  <span className="text-sm font-bold text-primary">
                    {progress}%
                  </span>
                </div>

                <Progress
                  value={progress}
                  className="h-2 bg-muted/40"
                />

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-border/30 bg-background/30 p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Answered
                    </p>

                    <p className="mt-1 text-sm font-bold text-emerald-500">
                      {answeredCount}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border/30 bg-background/30 p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Remaining
                    </p>

                    <p
                      className={cn(
                        'mt-1 text-sm font-bold',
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

              {/* TIP */}

              <Card className="rounded-2xl border-border/40 bg-card/55 p-5 backdrop-blur-xl">
                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <Info className="h-4 w-4 text-primary" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">
                      Assessment tip
                    </p>

                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      Read each question carefully and
                      save your answer before moving on.
                      You can return to previous questions
                      at any time.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </aside>
        </div>

        {/* ===================================================
            MOBILE STATUS
        =================================================== */}

        <div className="mt-4 lg:hidden">
          <Card className="rounded-2xl border-border/40 bg-card/45 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                  <Target className="h-4 w-4 text-primary" />
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Progress
                  </p>

                  <p className="mt-0.5 text-sm font-semibold">
                    {answeredCount} of{' '}
                    {totalQuestions} answered
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-muted-foreground">
                  Remaining
                </p>

                <p
                  className={cn(
                    'mt-0.5 text-sm font-semibold',
                    unansweredCount > 0
                      ? 'text-amber-500'
                      : 'text-emerald-500'
                  )}
                >
                  {unansweredCount}
                </p>
              </div>
            </div>

            <Progress
              value={progress}
              className="mt-4 h-1.5 bg-muted/40"
            />
          </Card>
        </div>
      </main>

      {/* =====================================================
          SUBMIT DIALOG
      ===================================================== */}

     ={showSubmitDialog}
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
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-20 rounded-xl" />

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
            <Skeleton className="hidden h-9 w-20 rounded-xl md:block" />
            <Skeleton className="h-9 w-24 rounded-xl" />
            <Skeleton className="h-9 w-20 rounded-xl" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-5 space-y-3">
          <Skeleton className="h-5 w-48 rounded-lg" />
          <Skeleton className="h-9 w-72 rounded-lg" />
          <Skeleton className="h-4 w-full max-w-xl rounded-lg" />
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <Skeleton className="h-[680px] rounded-3xl" />

          <div className="hidden space-y-4 lg:block">
            <Skeleton className="h-80 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        </div>
      </main>
    </div>
  );
}

// ============================================================
// ERROR BOUNDARY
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