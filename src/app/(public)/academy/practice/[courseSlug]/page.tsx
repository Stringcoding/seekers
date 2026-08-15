'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Brain,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Clock3,
  BookOpen,
  Info,
  RefreshCw,
  ArrowLeft,
  Trophy,
  Target,
  SkipForward,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

/* =========================================================
   TYPES
========================================================= */

type CourseDifficulty =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'expert';

type QuestionDifficulty =
  | 'easy'
  | 'medium'
  | 'hard'
  | 'expert';

type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'image_based';

type SelectedType = 'all' | QuestionType;

interface Course {
  id: string;
  title: string;
  slug: string;
  difficulty: CourseDifficulty;
  is_free: boolean;
  category: string | null;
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
  question_type: QuestionType;
  difficulty: QuestionDifficulty;
  points: number;
  explanation: string | null;
  image_url: string | null;
  options: QuestionOption[];
}

interface PracticeSession {
  id: string;
  user_id: string;
  course_id: string;
  module_id: string | null;
  question_count: number;
  correct_count: number;
  incorrect_count: number;
  skipped_count: number;
  score: number;
  started_at: string;
  completed_at: string | null;
}

interface PracticeAnswer {
  question_id: string;
  selected_option_id: string | null;
  is_correct: boolean | null;
  answered_at: string | null;
}

/* =========================================================
   CONSTANTS
========================================================= */

const QUESTION_TYPES: Array<{
  value: SelectedType;
  label: string;
}> = [
  {
    value: 'all',
    label: 'All Types',
  },
  {
    value: 'multiple_choice',
    label: 'Multiple Choice',
  },
  {
    value: 'true_false',
    label: 'True / False',
  },
  {
    value: 'image_based',
    label: 'Image Based',
  },
];

const QUESTION_COUNTS = [5, 10, 15, 20, 25, 30] as const;

const DIFFICULTY_CONFIG: Record<
  QuestionDifficulty,
  {
    label: string;
    emoji: string;
    className: string;
  }
> = {
  easy: {
    label: 'Easy',
    emoji: '🌱',
    className:
      'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  },
  medium: {
    label: 'Medium',
    emoji: '🌿',
    className:
      'bg-amber-500/10 text-amber-600 border-amber-500/20',
  },
  hard: {
    label: 'Hard',
    emoji: '🚀',
    className:
      'bg-rose-500/10 text-rose-600 border-rose-500/20',
  },
  expert: {
    label: 'Expert',
    emoji: '🏆',
    className:
      'bg-purple-500/10 text-purple-600 border-purple-500/20',
  },
};

const QUESTION_TYPE_CONFIG: Record<
  QuestionType,
  {
    label: string;
    emoji: string;
  }
> = {
  multiple_choice: {
    label: 'Multiple Choice',
    emoji: '📝',
  },
  true_false: {
    label: 'True / False',
    emoji: '✅',
  },
  image_based: {
    label: 'Image Based',
    emoji: '🖼️',
  },
};

/* =========================================================
   HELPERS
========================================================= */

function shuffleArray<T>(items: T[]): T[] {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));

    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
}

/* =========================================================
   MAIN PRACTICE CONTENT
========================================================= */

function PracticeContent() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  /*
   * Keep the Supabase browser client stable.
   * Creating it directly on every render can make callbacks/effects
   * unnecessarily unstable.
   */
  const supabase = useMemo(() => createClient(), []);

  const courseSlug =
    typeof params?.courseSlug === 'string'
      ? params.courseSlug
      : '';

  /* -------------------------------------------------------
     Course / question state
  ------------------------------------------------------- */

  const [course, setCourse] = useState<Course | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);

  /* -------------------------------------------------------
     Practice state
  ------------------------------------------------------- */

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<
    Record<string, PracticeAnswer>
  >({});

  const [selectedOption, setSelectedOption] =
    useState<string | null>(null);

  const [correctAnswerId, setCorrectAnswerId] =
    useState<string | null>(null);

  const [isAnswered, setIsAnswered] = useState(false);
  const [showExplanation, setShowExplanation] =
    useState(false);

  /* -------------------------------------------------------
     Session state
  ------------------------------------------------------- */

  const [session, setSession] =
    useState<PracticeSession | null>(null);

  /* -------------------------------------------------------
     UI state
  ------------------------------------------------------- */

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] =
    useState(false);
  const [showResults, setShowResults] = useState(false);

  const [selectedType, setSelectedType] =
    useState<SelectedType>('all');

  const [questionCount, setQuestionCount] =
    useState<number>(10);

  /*
   * IMPORTANT:
   *
   * Do NOT do:
   *
   * useRef(Date.now())
   *
   * React 19's purity rule rejects Date.now() during render.
   *
   * We initialize the ref inside useEffect instead.
   */
  const startTimeRef = useRef<number | null>(null);

  const [elapsedMinutes, setElapsedMinutes] =
    useState(0);

  /* -------------------------------------------------------
     Request / lifecycle refs
  ------------------------------------------------------- */

  const requestIdRef = useRef(0);
  const finishingRef = useRef(false);

  /* =======================================================
     TIMER
  ======================================================= */

  useEffect(() => {
    startTimeRef.current = Date.now();

    const intervalId = window.setInterval(() => {
      const startedAt = startTimeRef.current;

      if (startedAt === null) {
        return;
      }

      const elapsedMs = Date.now() - startedAt;
      const minutes = Math.floor(
        elapsedMs / 60_000,
      );

      setElapsedMinutes(minutes);
    }, 1_000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  /* =======================================================
     DERIVED VALUES
  ======================================================= */

  const currentQuestion =
    questions[currentIndex] ?? null;

  const totalQuestions = questions.length;

  const answeredCount = Object.keys(answers).length;

  const progress =
    totalQuestions > 0
      ? Math.round(
          (answeredCount / totalQuestions) * 100,
        )
      : 0;

  const correctCount = Object.values(answers).filter(
    (answer) => answer.is_correct === true,
  ).length;

  const incorrectCount = Object.values(answers).filter(
    (answer) => answer.is_correct === false,
  ).length;

  const skippedCount = Object.values(answers).filter(
    (answer) =>
      answer.selected_option_id === null,
  ).length;

  const score =
    totalQuestions > 0
      ? Math.round(
          (correctCount / totalQuestions) * 100,
        )
      : 0;

  /* =======================================================
     RESET CURRENT QUESTION
  ======================================================= */

  const resetCurrentQuestionState = useCallback(
    (question: Question | null) => {
      if (!question) {
        setSelectedOption(null);
        setCorrectAnswerId(null);
        setIsAnswered(false);
        setShowExplanation(false);
        return;
      }

      const previousAnswer = answers[question.id];

      setSelectedOption(
        previousAnswer?.selected_option_id ?? null,
      );

      setIsAnswered(
        previousAnswer !== undefined &&
          previousAnswer.selected_option_id !== null,
      );

      setShowExplanation(
        previousAnswer !== undefined &&
          previousAnswer.is_correct !== null,
      );

      setCorrectAnswerId(null);
    },
    [answers],
  );

  /* =======================================================
     LOAD PRACTICE
  ======================================================= */

  const loadPractice = useCallback(async () => {
    if (!courseSlug) {
      return;
    }

    const requestId = ++requestIdRef.current;

    setIsLoading(true);
    setShowResults(false);
    setQuestions([]);
    setCourse(null);
    setSession(null);
    setAnswers({});
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectAnswerId(null);
    setIsAnswered(false);
    setShowExplanation(false);

    try {
      /* ---------------------------------------------------
         1. Fetch course
      --------------------------------------------------- */

      const {
        data: courseData,
        error: courseError,
      } = await supabase
        .from('academy_courses')
        .select(
          `
            id,
            title,
            slug,
            difficulty,
            is_free,
            category
          `,
        )
        .eq('slug', courseSlug)
        .eq('status', 'published')
        .maybeSingle();

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (courseError) {
        throw courseError;
      }

      if (!courseData) {
        addError('Course not found.');

        router.push('/academy/courses');

        return;
      }

      setCourse(courseData as Course);

      /* ---------------------------------------------------
         2. Fetch published questions
      --------------------------------------------------- */

      let questionQuery = supabase
        .from('academy_exam_questions')
        .select(
          `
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
          `,
        )
        .eq('course_id', courseData.id)
        .eq('status', 'published');

      if (selectedType !== 'all') {
        questionQuery = questionQuery.eq(
          'question_type',
          selectedType,
        );
      }

      const {
        data: questionData,
        error: questionError,
      } = await questionQuery.order('created_at', {
        ascending: false,
      });

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (questionError) {
        throw questionError;
      }

      const normalizedQuestions: Question[] = (
        questionData ?? []
      ).map((question) => ({
        id: question.id,
        question_text: question.question_text,
        question_type:
          question.question_type as QuestionType,
        difficulty:
          question.difficulty as QuestionDifficulty,
        points: question.points,
        explanation: question.explanation,
        image_url: question.image_url,
        options: (
          question.academy_question_options ?? []
        )
          .map((option) => ({
            id: option.id,
            option_key: option.option_key,
            option_text: option.option_text,
            display_order: option.display_order,
          }))
          .sort(
            (a, b) =>
              a.display_order - b.display_order,
          ),
      }));

      const selectedQuestions = shuffleArray(
        normalizedQuestions,
      ).slice(
        0,
        Math.min(
          questionCount,
          normalizedQuestions.length,
        ),
      );

      setQuestions(selectedQuestions);

      /* ---------------------------------------------------
         3. Start practice session
      --------------------------------------------------- */

      if (user && selectedQuestions.length > 0) {
        const {
          data: sessionData,
          error: sessionError,
        } = await supabase
          .from('academy_practice_sessions')
          .insert({
            user_id: user.id,
            course_id: courseData.id,
            question_count:
              selectedQuestions.length,
            started_at: new Date().toISOString(),
          })
          .select(
            `
              id,
              user_id,
              course_id,
              module_id,
              question_count,
              correct_count,
              incorrect_count,
              skipped_count,
              score,
              started_at,
              completed_at
            `,
          )
          .single();

        if (
          requestId !== requestIdRef.current
        ) {
          return;
        }

        if (sessionError) {
          console.error(
            'Failed to create practice session:',
            sessionError,
          );

          /*
           * The questions can still be used even if
           * session creation fails.
           */
        } else if (sessionData) {
          setSession(
            sessionData as PracticeSession,
          );
        }
      }

      /*
       * Start timer from the actual practice load.
       * This happens inside an async callback, never during render.
       */
      startTimeRef.current = Date.now();
      setElapsedMinutes(0);
    } catch (error) {
      console.error(
        'Failed to load practice:',
        error,
      );

      if (requestId === requestIdRef.current) {
        addError(
          'Unable to load practice questions. Please try again.',
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [
    addError,
    courseSlug,
    questionCount,
    router,
    selectedType,
    supabase,
    user,
  ]);

  /* =======================================================
     INITIAL / FILTER LOAD - ✅ FIXED with setTimeout
  ======================================================= */

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPractice();
    }, 0);

    return () => {
      clearTimeout(timer);
      requestIdRef.current += 1;
    };
  }, [loadPractice]);

  /* =======================================================
     SELECT OPTION
  ======================================================= */

  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (isAnswered || isSubmitting) {
        return;
      }

      setSelectedOption(optionId);
    },
    [isAnswered, isSubmitting],
  );

  /* =======================================================
     LOAD CORRECT ANSWER
  ======================================================= */

  const getCorrectAnswer = useCallback(
    async (questionId: string) => {
      const {
        data,
        error,
      } = await supabase
        .from('academy_question_answers')
        .select('correct_option_id')
        .eq('question_id', questionId)
        .maybeSingle();

      if (error) {
        throw error;
      }

      return data?.correct_option_id ?? null;
    },
    [supabase],
  );

  /* =======================================================
     SUBMIT ANSWER
  ======================================================= */

  const handleSubmitAnswer = useCallback(
    async () => {
      if (
        !currentQuestion ||
        !selectedOption ||
        isAnswered ||
        isSubmitting
      ) {
        return;
      }

      setIsSubmitting(true);

      try {
        /*
         * IMPORTANT:
         *
         * Your current V2 RLS design protects
         * academy_question_answers from students.
         *
         * This direct query therefore requires either:
         *
         * 1. a suitable RLS/RPC implementation, or
         * 2. a server-side grading endpoint.
         *
         * See note after the code.
         */
        const correctId =
          await getCorrectAnswer(
            currentQuestion.id,
          );

        const isCorrect =
          correctId !== null &&
          correctId === selectedOption;

        const answer: PracticeAnswer = {
          question_id: currentQuestion.id,
          selected_option_id: selectedOption,
          is_correct: isCorrect,
          answered_at:
            new Date().toISOString(),
        };

        setCorrectAnswerId(correctId);
        setAnswers((previous) => ({
          ...previous,
          [currentQuestion.id]: answer,
        }));

        setIsAnswered(true);
        setShowExplanation(true);

        /* -----------------------------------------------
           Update session statistics
        ------------------------------------------------ */

        if (session) {
          const newCorrectCount =
            correctCount +
            (isCorrect ? 1 : 0);

          const newIncorrectCount =
            incorrectCount +
            (isCorrect ? 0 : 1);

          const updates = {
            correct_count:
              newCorrectCount,
            incorrect_count:
              newIncorrectCount,
          };

          const {
            error: updateError,
          } = await supabase
            .from(
              'academy_practice_sessions',
            )
            .update(updates)
            .eq('id', session.id);

          if (updateError) {
            console.error(
              'Failed to update practice session:',
              updateError,
            );
          }

          setSession((previous) =>
            previous
              ? {
                  ...previous,
                  ...updates,
                }
              : previous,
          );
        }
      } catch (error) {
        console.error(
          'Failed to submit answer:',
          error,
        );

        addError(
          'Unable to grade this answer. Please try again.',
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      addError,
      correctCount,
      currentQuestion,
      getCorrectAnswer,
      incorrectCount,
      isAnswered,
      isSubmitting,
      selectedOption,
      session,
      supabase,
    ],
  );

  /* =======================================================
     SAVE SKIPPED QUESTION
  ======================================================= */

  const handleSkipQuestion = useCallback(
    async () => {
      if (
        !currentQuestion ||
        isAnswered ||
        isSubmitting
      ) {
        return;
      }

      const answer: PracticeAnswer = {
        question_id: currentQuestion.id,
        selected_option_id: null,
        is_correct: null,
        answered_at:
          new Date().toISOString(),
      };

      setAnswers((previous) => ({
        ...previous,
        [currentQuestion.id]: answer,
      }));

      if (session) {
        const newSkippedCount =
          skippedCount + 1;

        const {
          error,
        } = await supabase
          .from(
            'academy_practice_sessions',
          )
          .update({
            skipped_count:
              newSkippedCount,
          })
          .eq('id', session.id);

        if (error) {
          console.error(
            'Failed to update skipped count:',
            error,
          );
        }

        setSession((previous) =>
          previous
            ? {
                ...previous,
                skipped_count:
                  newSkippedCount,
              }
            : previous,
        );
      }

      if (
        currentIndex <
        totalQuestions - 1
      ) {
        setCurrentIndex(
          (index) => index + 1,
        );
      } else {
        /*
         * The final skipped question is already included
         * in local answers before the results screen.
         */
        setShowResults(true);
      }
    },
    [
      currentIndex,
      currentQuestion,
      isAnswered,
      isSubmitting,
      session,
      skippedCount,
      supabase,
      totalQuestions,
    ],
  );

  /* =======================================================
     NEXT QUESTION
  ======================================================= */

  const handleNext = useCallback(() => {
    if (
      currentIndex >=
      totalQuestions - 1
    ) {
      setShowResults(true);
      return;
    }

    const nextIndex =
      currentIndex + 1;

    setCurrentIndex(nextIndex);

    const nextQuestion =
      questions[nextIndex];

    const previousAnswer =
      nextQuestion
        ? answers[nextQuestion.id]
        : undefined;

    setSelectedOption(
      previousAnswer?.selected_option_id ??
        null,
    );

    setIsAnswered(
      Boolean(
        previousAnswer &&
          previousAnswer.selected_option_id,
      ),
    );

    setShowExplanation(
      Boolean(
        previousAnswer &&
          previousAnswer.is_correct !== null,
      ),
    );

    setCorrectAnswerId(null);
  }, [
    answers,
    currentIndex,
    questions,
    totalQuestions,
  ]);

  /* =======================================================
     PREVIOUS QUESTION
  ======================================================= */

  const handlePrevious = useCallback(
    async () => {
      if (currentIndex <= 0) {
        return;
      }

      const previousIndex =
        currentIndex - 1;

      const previousQuestion =
        questions[previousIndex];

      setCurrentIndex(previousIndex);

      if (!previousQuestion) {
        return;
      }

      const previousAnswer =
        answers[previousQuestion.id];

      setSelectedOption(
        previousAnswer?.selected_option_id ??
          null,
      );

      setIsAnswered(
        Boolean(
          previousAnswer &&
            previousAnswer.selected_option_id,
        ),
      );

      setShowExplanation(
        Boolean(
          previousAnswer &&
            previousAnswer.is_correct !== null,
        ),
      );

      if (previousAnswer) {
        try {
          const correctId =
            await getCorrectAnswer(
              previousQuestion.id,
            );

          setCorrectAnswerId(correctId);
        } catch (error) {
          console.error(
            'Failed to load previous answer:',
            error,
          );

          setCorrectAnswerId(null);
        }
      } else {
        setCorrectAnswerId(null);
      }
    },
    [
      answers,
      currentIndex,
      getCorrectAnswer,
      questions,
    ],
  );

  /* =======================================================
     FINISH PRACTICE
  ======================================================= */

  const finishPractice = useCallback(
    async () => {
      if (
        finishingRef.current ||
        isSubmitting
      ) {
        return;
      }

      finishingRef.current = true;
      setIsSubmitting(true);

      try {
        const finalCorrectCount =
          Object.values(answers).filter(
            (answer) =>
              answer.is_correct === true,
          ).length;

        const finalIncorrectCount =
          Object.values(answers).filter(
            (answer) =>
              answer.is_correct === false,
          ).length;

        const finalSkippedCount =
          Object.values(answers).filter(
            (answer) =>
              answer.selected_option_id ===
              null,
          ).length;

        const finalScore =
          totalQuestions > 0
            ? Math.round(
                (finalCorrectCount /
                  totalQuestions) *
                  100,
              )
            : 0;

        if (session) {
          const completedAt =
            new Date().toISOString();

          const {
            error,
          } = await supabase
            .from(
              'academy_practice_sessions',
            )
            .update({
              correct_count:
                finalCorrectCount,
              incorrect_count:
                finalIncorrectCount,
              skipped_count:
                finalSkippedCount,
              score: finalScore,
              completed_at:
                completedAt,
            })
            .eq('id', session.id);

          if (error) {
            throw error;
          }

          setSession((previous) =>
            previous
              ? {
                  ...previous,
                  correct_count:
                    finalCorrectCount,
                  incorrect_count:
                    finalIncorrectCount,
                  skipped_count:
                    finalSkippedCount,
                  score: finalScore,
                  completed_at:
                    completedAt,
                }
              : previous,
          );
        }

        setShowResults(true);

        addSuccess(
          'Practice session completed.',
        );
      } catch (error) {
        console.error(
          'Failed to finish practice:',
          error,
        );

        addError(
          'We could not save your practice result.',
        );
      } finally {
        finishingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [
      addError,
      addSuccess,
      answers,
      isSubmitting,
      session,
      supabase,
      totalQuestions,
    ],
  );

  /* =======================================================
     RETRY
  ======================================================= */

  const handleRetry = useCallback(() => {
    setShowResults(false);
    setCurrentIndex(0);
    setAnswers({});
    setSelectedOption(null);
    setCorrectAnswerId(null);
    setIsAnswered(false);
    setShowExplanation(false);
    setSession(null);

    startTimeRef.current = Date.now();
    setElapsedMinutes(0);

    void loadPractice();
  }, [loadPractice]);

  /* =======================================================
     VIEW COURSE
  ======================================================= */

  const handleViewCourse = useCallback(() => {
    if (!courseSlug) {
      router.push('/academy/courses');
      return;
    }

    router.push(
      `/academy/courses/${courseSlug}`,
    );
  }, [courseSlug, router]);

  /* =======================================================
     AUTO FINISH WHEN FINAL ANSWER HAS BEEN SAVED
  ======================================================= */

  useEffect(() => {
    /*
     * We intentionally don't automatically finish here.
     * The user gets to see the explanation of the final
     * question before pressing Finish.
     */
  }, []);

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <PracticeSkeleton />;
  }

  /* =======================================================
     NO COURSE / QUESTIONS
  ======================================================= */

  if (
    !course ||
    questions.length === 0
  ) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-4">
          <Card className="w-full rounded-3xl border-border/40 bg-card/70 p-8 text-center shadow-xl backdrop-blur-xl">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
              <Brain className="size-8 text-primary" />
            </div>

            <h1 className="text-2xl font-bold tracking-tight">
              No Practice Questions
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              There are currently no published
              practice questions available for
              this course.
            </p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button
                onClick={() => {
                  void loadPractice();
                }}
                className="rounded-xl"
              >
                <RefreshCw className="mr-2 size-4" />
                Try Again
              </Button>

              <Button
                variant="outline"
                onClick={handleViewCourse}
                className="rounded-xl"
              >
                <ArrowLeft className="mr-2 size-4" />
                Back to Course
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  /* =======================================================
     RESULTS
  ======================================================= */

  if (showResults) {
    const passed = score >= 70;

    return (
      <div className="min-h-screen bg-background">
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-20 size-96 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute bottom-20 right-10 size-72 rounded-full bg-purple-500/5 blur-3xl" />
        </div>

        <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
          <Card className="overflow-hidden rounded-3xl border-border/40 bg-card/70 shadow-2xl backdrop-blur-xl">
            <div className="p-6 text-center sm:p-10">
              <div
                className={cn(
                  'mx-auto flex size-24 items-center justify-center rounded-full border-4 text-4xl',
                  passed
                    ? 'border-emerald-500/30 bg-emerald-500/10'
                    : 'border-amber-500/30 bg-amber-500/10',
                )}
              >
                {passed ? '🎉' : '📚'}
              </div>

              <div className="mt-6">
                <Badge
                  variant="outline"
                  className="rounded-full border-border/40 px-3 py-1"
                >
                  <Trophy className="mr-1.5 size-3.5" />
                  Practice Complete
                </Badge>
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                {passed
                  ? 'Excellent Work!'
                  : 'Keep Practicing!'}
              </h1>

              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                {passed
                  ? 'You demonstrated a strong understanding of the material.'
                  : 'Review the explanations and try the practice again to improve your score.'}
              </p>

              <div className="mx-auto mt-8 flex size-36 items-center justify-center rounded-full border-8 border-primary/10 bg-primary/5">
                <div>
                  <p className="text-4xl font-black">
                    {score}%
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    Score
                  </p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <ResultStat
                  label="Questions"
                  value={totalQuestions}
                />

                <ResultStat
                  label="Correct"
                  value={correctCount}
                  valueClassName="text-emerald-500"
                />

                <ResultStat
                  label="Incorrect"
                  value={incorrectCount}
                  valueClassName="text-rose-500"
                />

                <ResultStat
                  label="Skipped"
                  value={skippedCount}
                  valueClassName="text-muted-foreground"
                />
              </div>

              <div className="mt-8 rounded-2xl border border-border/40 bg-muted/20 p-4 text-left">
                <div className="flex items-center gap-3">
                  <Clock3 className="size-5 text-primary" />

                  <div>
                    <p className="text-sm font-semibold">
                      Time spent
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formatMinutes(
                        elapsedMinutes,
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Button
                  onClick={handleRetry}
                  disabled={isSubmitting}
                  className="rounded-xl"
                >
                  <RefreshCw className="mr-2 size-4" />
                  Practice Again
                </Button>

                <Button
                  variant="outline"
                  onClick={handleViewCourse}
                  className="rounded-xl"
                >
                  <BookOpen className="mr-2 size-4" />
                  Back to Course
                </Button>
              </div>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  /* =======================================================
     MAIN PRACTICE
  ======================================================= */

  if (!currentQuestion) {
    return <PracticeSkeleton />;
  }

  const difficulty =
    DIFFICULTY_CONFIG[
      currentQuestion.difficulty
    ];

  const questionType =
    QUESTION_TYPE_CONFIG[
      currentQuestion.question_type
    ];

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-1/4 size-150 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-1/3 right-0 size-100 rounded-full bg-sky-500/5 blur-3xl" />
        <div className="absolute left-0 top-1/2 size-75 rounded-full bg-purple-500/5 blur-3xl" />
      </div>

      {/* ===================================================
          HEADER
      =================================================== */}

      <header className="sticky top-0 z-40 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={`/academy/courses/${courseSlug}`}
              aria-label="Exit practice"
            >
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl px-2"
              >
                <ChevronLeft className="size-4" />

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
              <p className="text-sm font-semibold">
                Practice Mode
              </p>

              <p className="max-w-56 truncate text-xs text-muted-foreground sm:max-w-md">
                {course.title}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Badge
              variant="outline"
              className="rounded-full border-border/40"
            >
              <Target className="mr-1.5 size-3.5" />
              {answeredCount}/{totalQuestions}
            </Badge>

            <Badge
              variant="outline"
              className="rounded-full border-border/40"
            >
              <Clock3 className="mr-1.5 size-3.5" />
              {formatMinutes(
                elapsedMinutes,
              )}
            </Badge>
          </div>
        </div>
      </header>

      {/* ===================================================
          CONTENT
      =================================================== */}

      <main className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
        {/* Progress */}
        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">
                Practice Progress
              </p>

              <p className="text-xs text-muted-foreground">
                {answeredCount} of{' '}
                {totalQuestions} answered
              </p>
            </div>

            <span className="text-sm font-bold">
              {progress}%
            </span>
          </div>

          <Progress
            value={progress}
            className="h-2"
          />
        </section>

        {/* Question card */}
        <Card className="overflow-hidden rounded-3xl border-border/40 bg-card/70 shadow-xl backdrop-blur-xl">
          <div className="p-5 sm:p-7">
            {/* Question metadata */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-border/40"
                >
                  Question {currentIndex + 1}{' '}
                  of {totalQuestions}
                </Badge>

                <Badge
                  variant="outline"
                  className="rounded-full border-border/40"
                >
                  {questionType.emoji}{' '}
                  {questionType.label}
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Badge
                  className={cn(
                    'rounded-full border',
                    difficulty.className,
                  )}
                >
                  {difficulty.emoji}{' '}
                  {difficulty.label}
                </Badge>

                <Badge
                  variant="outline"
                  className="rounded-full border-border/40"
                >
                  {currentQuestion.points}{' '}
                  {currentQuestion.points === 1
                    ? 'point'
                    : 'points'}
                </Badge>
              </div>
            </div>

            {/* Question */}
            <div className="mt-7">
              <h1 className="text-xl font-bold leading-relaxed tracking-tight sm:text-2xl">
                {currentQuestion.question_text}
              </h1>
            </div>

            {/* Question image */}
            {currentQuestion.image_url && (
              <div className="relative mt-6 min-h-56 overflow-hidden rounded-2xl border border-border/40 bg-muted/20 sm:min-h-72">
                <Image
                  src={
                    currentQuestion.image_url
                  }
                  alt="Question illustration"
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-contain p-2"
                />
              </div>
            )}

            {/* Options */}
            <div className="mt-7 space-y-3">
              {currentQuestion.options.map(
                (option) => {
                  const isSelected =
                    selectedOption ===
                    option.id;

                  const isCorrect =
                    isAnswered &&
                    option.id ===
                      correctAnswerId;

                  const isWrong =
                    isAnswered &&
                    isSelected &&
                    option.id !==
                      correctAnswerId;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={
                        isAnswered ||
                        isSubmitting
                      }
                      onClick={() =>
                        handleSelectOption(
                          option.id,
                        )
                      }
                      className={cn(
                        'group flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-200',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                        !isAnswered &&
                          !isSelected &&
                          'border-border/40 bg-background/30 hover:border-primary/30 hover:bg-primary/[0.03]',
                        !isAnswered &&
                          isSelected &&
                          'border-primary bg-primary/5 ring-2 ring-primary/10',
                        isCorrect &&
                          'border-emerald-500/50 bg-emerald-500/10 ring-2 ring-emerald-500/10',
                        isWrong &&
                          'border-rose-500/50 bg-rose-500/10 ring-2 ring-rose-500/10',
                        isAnswered &&
                          !isSelected &&
                          !isCorrect &&
                          'opacity-60',
                      )}
                    >
                      <span
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors',
                          !isAnswered &&
                            !isSelected &&
                            'bg-muted/40 text-muted-foreground',
                          !isAnswered &&
                            isSelected &&
                            'bg-primary text-primary-foreground',
                          isCorrect &&
                            'bg-emerald-500 text-white',
                          isWrong &&
                            'bg-rose-500 text-white',
                        )}
                      >
                        {option.option_key}
                      </span>

                      <span className="min-w-0 flex-1 text-sm font-medium leading-6">
                        {option.option_text}
                      </span>

                      {isCorrect && (
                        <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />
                      )}

                      {isWrong && (
                        <XCircle className="size-5 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                },
              )}
            </div>
          </div>
        </Card>

        {/* Explanation */}
        {showExplanation &&
          currentQuestion.explanation && (
            <Card className="mt-4 rounded-2xl border-primary/20 bg-primary/5 p-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <Info className="size-4 text-primary" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-primary">
                    Explanation
                  </p>

                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {
                      currentQuestion.explanation
                    }
                  </p>
                </div>
              </div>
            </Card>
          )}

        {/* Navigation */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            variant="outline"
            onClick={() => {
              void handlePrevious();
            }}
            disabled={
              currentIndex === 0 ||
              isSubmitting
            }
            className="w-full rounded-xl sm:w-auto"
          >
            <ChevronLeft className="mr-2 size-4" />
            Previous
          </Button>

          <div className="flex w-full gap-2 sm:w-auto">
            {!isAnswered && (
              <Button
                variant="ghost"
                onClick={() => {
                  void handleSkipQuestion();
                }}
                disabled={isSubmitting}
                className="flex-1 rounded-xl sm:flex-none"
              >
                <SkipForward className="mr-2 size-4" />
                Skip
              </Button>
            )}

            {!isAnswered ? (
              <Button
                onClick={() => {
                  void handleSubmitAnswer();
                }}
                disabled={
                  !selectedOption ||
                  isSubmitting
                }
                className="flex-1 rounded-xl sm:flex-none"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="mr-2 size-4 animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mr-2 size-4" />
                    Submit Answer
                  </>
                )}
              </Button>
            ) : (
              <Button
                onClick={() => {
                  if (
                    currentIndex ===
                    totalQuestions - 1
                  ) {
                    void finishPractice();
                  } else {
                    handleNext();
                  }
                }}
                disabled={isSubmitting}
                className="flex-1 rounded-xl sm:flex-none"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="mr-2 size-4 animate-spin" />
                    Saving...
                  </>
                ) : currentIndex ===
                  totalQuestions - 1 ? (
                  <>
                    Finish Practice
                    <Trophy className="ml-2 size-4" />
                  </>
                ) : (
                  <>
                    Next Question
                    <ChevronRight className="ml-2 size-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

/* =========================================================
   RESULT STAT
========================================================= */

interface ResultStatProps {
  label: string;
  value: number;
  valueClassName?: string;
}

function ResultStat({
  label,
  value,
  valueClassName,
}: ResultStatProps) {
  return (
    <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
      <p
        className={cn(
          'text-2xl font-black',
          valueClassName,
        )}
      >
        {value}
      </p>

      <p className="mt-1 text-xs font-medium text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

/* =========================================================
   SKELETON
========================================================= */

function PracticeSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-20 rounded-xl" />

            <Separator
              orientation="vertical"
              className="h-6"
            />

            <div className="space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>

          <div className="flex gap-2">
            <Skeleton className="h-7 w-16 rounded-full" />
            <Skeleton className="h-7 w-16 rounded-full" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6 space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-12" />
          </div>

          <Skeleton className="h-2 w-full rounded-full" />
        </div>

        <Card className="rounded-3xl border-border/40 p-6">
          <div className="flex justify-between">
            <Skeleton className="h-7 w-32 rounded-full" />
            <Skeleton className="h-7 w-24 rounded-full" />
          </div>

          <Skeleton className="mt-8 h-8 w-full" />
          <Skeleton className="mt-3 h-8 w-3/4" />

          <div className="mt-8 space-y-3">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        </Card>

        <div className="mt-5 flex justify-between">
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      </main>
    </div>
  );
}

/* =========================================================
   ERROR BOUNDARY
========================================================= */

export default function PracticePage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'Academy practice page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <PracticeContent />
    </ErrorBoundary>
  );
}