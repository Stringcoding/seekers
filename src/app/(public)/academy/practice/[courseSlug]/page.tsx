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
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Info,
  RefreshCw,
  SkipForward,
  Trophy,
  XCircle,
  Image as ImageIcon,
  Video,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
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
  | 'image_based'
  | 'video_based';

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

interface QuestionMedia {
  id: string;
  question_id: string;
  media_type: 'image' | 'video';
  media_url: string;
  caption: string | null;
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
  video_url: string | null;
  options: QuestionOption[];
  media?: QuestionMedia[];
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
      'border-emerald-500/20 bg-emerald-500/10 text-emerald-600',
  },
  medium: {
    label: 'Medium',
    emoji: '🌿',
    className:
      'border-amber-500/20 bg-amber-500/10 text-amber-600',
  },
  hard: {
    label: 'Hard',
    emoji: '🚀',
    className:
      'border-rose-500/20 bg-rose-500/10 text-rose-600',
  },
  expert: {
    label: 'Expert',
    emoji: '🏆',
    className:
      'border-purple-500/20 bg-purple-500/10 text-purple-600',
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
    emoji: '✓',
  },
  image_based: {
    label: 'Image Based',
    emoji: '🖼️',
  },
  video_based: {
    label: 'Video Based',
    emoji: '🎬',
  },
};

/* =========================================================
   HELPERS
========================================================= */

function shuffleArray<T>(items: T[]): T[] {
  const shuffled = [...items];

  for (
    let index = shuffled.length - 1;
    index > 0;
    index -= 1
  ) {
    const randomIndex = Math.floor(
      Math.random() * (index + 1),
    );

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

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/* =========================================================
   PRACTICE CONTENT
========================================================= */

function PracticeContent() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const courseSlug =
    typeof params?.courseSlug === 'string'
      ? params.courseSlug
      : '';

  /* -------------------------------------------------------
     VIDEO STATE
  ------------------------------------------------------- */

  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [currentVideoTime, setCurrentVideoTime] = useState(0);
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);

  /* -------------------------------------------------------
     COURSE / QUESTIONS
  ------------------------------------------------------- */

  const [course, setCourse] =
    useState<Course | null>(null);

  const [questions, setQuestions] =
    useState<Question[]>([]);

  /* -------------------------------------------------------
     PRACTICE STATE
  ------------------------------------------------------- */

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const [answers, setAnswers] = useState<
    Record<string, PracticeAnswer>
  >({});

  const [selectedOption, setSelectedOption] =
    useState<string | null>(null);

  const [correctAnswerId, setCorrectAnswerId] =
    useState<string | null>(null);

  const [isAnswered, setIsAnswered] =
    useState(false);

  const [showExplanation, setShowExplanation] =
    useState(false);

  /* -------------------------------------------------------
     SESSION
  ------------------------------------------------------- */

  const [session, setSession] =
    useState<PracticeSession | null>(null);

  /* -------------------------------------------------------
     UI
  ------------------------------------------------------- */

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [showResults, setShowResults] =
    useState(false);

  const [questionCount, setQuestionCount] =
    useState<number>(10);

  /* -------------------------------------------------------
     TIMER
  ------------------------------------------------------- */

  const startTimeRef =
    useRef<number | null>(null);

  const [elapsedMinutes, setElapsedMinutes] =
    useState(0);

  /* -------------------------------------------------------
     REQUEST / FINISH REFS
  ------------------------------------------------------- */

  const requestIdRef = useRef(0);
  const finishingRef = useRef(false);

  /* =======================================================
     TIMER
  ======================================================= */

  useEffect(() => {
    startTimeRef.current = Date.now();

    const intervalId = window.setInterval(() => {
      const startedAt =
        startTimeRef.current;

      if (startedAt === null) {
        return;
      }

      const elapsedMs =
        Date.now() - startedAt;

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

  const totalQuestions =
    questions.length;

  const answeredCount =
    Object.keys(answers).length;

  const progress =
    totalQuestions > 0
      ? Math.round(
          (answeredCount /
            totalQuestions) *
            100,
        )
      : 0;

  const correctCount =
    Object.values(answers).filter(
      (answer) =>
        answer.is_correct === true,
    ).length;

  const incorrectCount =
    Object.values(answers).filter(
      (answer) =>
        answer.is_correct === false,
    ).length;

  const skippedCount =
    Object.values(answers).filter(
      (answer) =>
        answer.selected_option_id ===
        null,
    ).length;

  const score =
    totalQuestions > 0
      ? Math.round(
          (correctCount /
            totalQuestions) *
            100,
        )
      : 0;

  /* =======================================================
     LOAD PRACTICE
  ======================================================= */

  const loadPractice = useCallback(
    async () => {
      if (!courseSlug) {
        return;
      }

      const requestId =
        ++requestIdRef.current;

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
        /* -------------------------------------------------
           COURSE
        ------------------------------------------------- */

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

        if (
          requestId !==
          requestIdRef.current
        ) {
          return;
        }

        if (courseError) {
          throw courseError;
        }

        if (!courseData) {
          addError(
            'Course not found.',
          );

          router.push(
            '/academy/courses',
          );

          return;
        }

        setCourse(
          courseData as Course,
        );

        /* -------------------------------------------------
           QUESTIONS
        ------------------------------------------------- */

        const {
          data: questionData,
          error: questionError,
        } = await supabase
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
              video_url,
              academy_question_options (
                id,
                option_key,
                option_text,
                display_order
              ),
              academy_question_media (
                id,
                media_type,
                media_url,
                caption,
                display_order
              )
            `,
          )
          .eq(
            'course_id',
            courseData.id,
          )
          .eq(
            'status',
            'published',
          )
          .order('created_at', {
            ascending: false,
          });

        if (
          requestId !==
          requestIdRef.current
        ) {
          return;
        }

        if (questionError) {
          throw questionError;
        }

        const normalizedQuestions: Question[] =
          (questionData ?? []).map(
            (question) => ({
              id: question.id,
              question_text:
                question.question_text,
              question_type:
                question.question_type as QuestionType,
              difficulty:
                question.difficulty as QuestionDifficulty,
              points: question.points,
              explanation:
                question.explanation,
              image_url:
                question.image_url,
              video_url:
                question.video_url,
              options: (
                question.academy_question_options ??
                []
              )
                .map((option) => ({
                  id: option.id,
                  option_key:
                    option.option_key,
                  option_text:
                    option.option_text,
                  display_order:
                    option.display_order,
                }))
                .sort(
                  (a, b) =>
                    a.display_order -
                    b.display_order,
                ),
              media: (
                question.academy_question_media ??
                []
              )
                .map((media) => ({
                  id: media.id,
                  question_id:
                    media.question_id,
                  media_type:
                    media.media_type,
                  media_url:
                    media.media_url,
                  caption:
                    media.caption,
                  display_order:
                    media.display_order,
                }))
                .sort(
                  (a, b) =>
                    a.display_order -
                    b.display_order,
                ),
            }),
          );

        const selectedQuestions =
          shuffleArray(
            normalizedQuestions,
          ).slice(
            0,
            Math.min(
              questionCount,
              normalizedQuestions.length,
            ),
          );

        setQuestions(
          selectedQuestions,
        );

        /* -------------------------------------------------
           SESSION
        ------------------------------------------------- */

        if (
          user &&
          selectedQuestions.length > 0
        ) {
          const {
            data: sessionData,
            error: sessionError,
          } = await supabase
            .from(
              'academy_practice_sessions',
            )
            .insert({
              user_id: user.id,
              course_id:
                courseData.id,
              question_count:
                selectedQuestions.length,
              started_at:
                new Date().toISOString(),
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
            requestId !==
            requestIdRef.current
          ) {
            return;
          }

          if (sessionError) {
            console.error(
              'Failed to create practice session:',
              sessionError,
            );
          } else if (sessionData) {
            setSession(
              sessionData as PracticeSession,
            );
          }
        }

        startTimeRef.current =
          Date.now();

        setElapsedMinutes(0);
      } catch (error) {
        console.error(
          'Failed to load practice:',
          error,
        );

        if (
          requestId ===
          requestIdRef.current
        ) {
          addError(
            'Unable to load practice questions. Please try again.',
          );
        }
      } finally {
        if (
          requestId ===
          requestIdRef.current
        ) {
          setIsLoading(false);
        }
      }
    },
    [
      addError,
      courseSlug,
      questionCount,
      router,
      supabase,
      user,
    ],
  );

  /* =======================================================
     INITIAL LOAD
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

  const handleSelectOption =
    useCallback(
      (optionId: string) => {
        if (
          isAnswered ||
          isSubmitting
        ) {
          return;
        }

        setSelectedOption(
          optionId,
        );
      },
      [
        isAnswered,
        isSubmitting,
      ],
    );

  /* =======================================================
     GET CORRECT ANSWER
  ======================================================= */

  const getCorrectAnswer =
    useCallback(
      async (
        questionId: string,
      ) => {
        const {
          data,
          error,
        } = await supabase
          .from(
            'academy_question_answers',
          )
          .select(
            'correct_option_id',
          )
          .eq(
            'question_id',
            questionId,
          )
          .maybeSingle();

        if (error) {
          throw error;
        }

        return (
          data?.correct_option_id ??
          null
        );
      },
      [supabase],
    );

  /* =======================================================
     VIDEO CONTROLS
  ======================================================= */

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

  /* =======================================================
     SUBMIT ANSWER
  ======================================================= */

  const handleSubmitAnswer =
    useCallback(async () => {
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
        const correctId =
          await getCorrectAnswer(
            currentQuestion.id,
          );

        const isCorrect =
          correctId !== null &&
          correctId ===
            selectedOption;

        const answer: PracticeAnswer =
          {
            question_id:
              currentQuestion.id,
            selected_option_id:
              selectedOption,
            is_correct:
              isCorrect,
            answered_at:
              new Date().toISOString(),
          };

        setCorrectAnswerId(
          correctId,
        );

        setAnswers(
          (previous) => ({
            ...previous,
            [currentQuestion.id]:
              answer,
          }),
        );

        setIsAnswered(true);
        setShowExplanation(true);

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
            .eq(
              'id',
              session.id,
            );

          if (updateError) {
            console.error(
              'Failed to update practice session:',
              updateError,
            );
          }

          setSession(
            (previous) =>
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
    }, [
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
    ]);

  /* =======================================================
     SKIP
  ======================================================= */

  const handleSkipQuestion =
    useCallback(async () => {
      if (
        !currentQuestion ||
        isAnswered ||
        isSubmitting
      ) {
        return;
      }

      const answer: PracticeAnswer =
        {
          question_id:
            currentQuestion.id,
          selected_option_id:
            null,
          is_correct: null,
          answered_at:
            new Date().toISOString(),
        };

      setAnswers(
        (previous) => ({
          ...previous,
          [currentQuestion.id]:
            answer,
        }),
      );

      if (session) {
        const newSkippedCount =
          skippedCount + 1;

        const { error } =
          await supabase
            .from(
              'academy_practice_sessions',
            )
            .update({
              skipped_count:
                newSkippedCount,
            })
            .eq(
              'id',
              session.id,
            );

        if (error) {
          console.error(
            'Failed to update skipped count:',
            error,
          );
        }

        setSession(
          (previous) =>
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
        const nextIndex =
          currentIndex + 1;

        setCurrentIndex(
          nextIndex,
        );

        setSelectedOption(null);
        setCorrectAnswerId(null);
        setIsAnswered(false);
        setShowExplanation(false);
      } else {
        setShowResults(true);
      }
    }, [
      currentIndex,
      currentQuestion,
      isAnswered,
      isSubmitting,
      session,
      skippedCount,
      supabase,
      totalQuestions,
    ]);

  /* =======================================================
     NEXT
  ======================================================= */

  const handleNext =
    useCallback(() => {
      if (
        currentIndex >=
        totalQuestions - 1
      ) {
        setShowResults(true);
        return;
      }

      const nextIndex =
        currentIndex + 1;

      const nextQuestion =
        questions[nextIndex];

      setCurrentIndex(nextIndex);

      const previousAnswer =
        nextQuestion
          ? answers[
              nextQuestion.id
            ]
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
            previousAnswer.is_correct !==
              null,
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
     PREVIOUS
  ======================================================= */

  const handlePrevious =
    useCallback(async () => {
      if (currentIndex <= 0) {
        return;
      }

      const previousIndex =
        currentIndex - 1;

      const previousQuestion =
        questions[previousIndex];

      setCurrentIndex(
        previousIndex,
      );

      if (!previousQuestion) {
        return;
      }

      const previousAnswer =
        answers[
          previousQuestion.id
        ];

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
            previousAnswer.is_correct !==
              null,
        ),
      );

      if (previousAnswer) {
        try {
          const correctId =
            await getCorrectAnswer(
              previousQuestion.id,
            );

          setCorrectAnswerId(
            correctId,
          );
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
    }, [
      answers,
      currentIndex,
      getCorrectAnswer,
      questions,
    ]);

  /* =======================================================
     FINISH
  ======================================================= */

  const finishPractice =
    useCallback(async () => {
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
          Object.values(
            answers,
          ).filter(
            (answer) =>
              answer.is_correct ===
              true,
          ).length;

        const finalIncorrectCount =
          Object.values(
            answers,
          ).filter(
            (answer) =>
              answer.is_correct ===
              false,
          ).length;

        const finalSkippedCount =
          Object.values(
            answers,
          ).filter(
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

          const { error } =
            await supabase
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
                score:
                  finalScore,
                completed_at:
                  completedAt,
              })
              .eq(
                'id',
                session.id,
              );

          if (error) {
            throw error;
          }

          setSession(
            (previous) =>
              previous
                ? {
                    ...previous,
                    correct_count:
                      finalCorrectCount,
                    incorrect_count:
                      finalIncorrectCount,
                    skipped_count:
                      finalSkippedCount,
                    score:
                      finalScore,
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
        finishingRef.current =
          false;

        setIsSubmitting(false);
      }
    }, [
      addError,
      addSuccess,
      answers,
      isSubmitting,
      session,
      supabase,
      totalQuestions,
    ]);

  /* =======================================================
     RETRY
  ======================================================= */

  const handleRetry =
    useCallback(() => {
      setShowResults(false);
      setCurrentIndex(0);
      setAnswers({});
      setSelectedOption(null);
      setCorrectAnswerId(null);
      setIsAnswered(false);
      setShowExplanation(false);
      setSession(null);

      startTimeRef.current =
        Date.now();

      setElapsedMinutes(0);

      void loadPractice();
    }, [loadPractice]);

  /* =======================================================
     VIEW COURSE
  ======================================================= */

  const handleViewCourse =
    useCallback(() => {
      if (!courseSlug) {
        router.push(
          '/academy/courses',
        );
        return;
      }

      router.push(
        `/academy/courses/${courseSlug}`,
      );
    }, [
      courseSlug,
      router,
    ]);

  /* =======================================================
     CHECK FOR MEDIA
  ======================================================= */

  const hasImage = (question: Question | null): boolean => {
    if (!question) return false;
    return !!(question.image_url || question.media?.some(m => m.media_type === 'image'));
  };

  const hasVideo = (question: Question | null): boolean => {
    if (!question) return false;
    return !!(question.video_url || question.media?.some(m => m.media_type === 'video'));
  };

  const getMediaUrl = (question: Question | null): string | null => {
    if (!question) return null;
    
    // Check for media array first
    if (question.media && question.media.length > 0) {
      return question.media[0].media_url;
    }
    
    // Fallback to direct fields
    if (question.image_url) return question.image_url;
    if (question.video_url) return question.video_url;
    
    return null;
  };

  const getMediaType = (question: Question | null): 'image' | 'video' | null => {
    if (!question) return null;
    
    if (question.media && question.media.length > 0) {
      return question.media[0].media_type;
    }
    
    if (question.video_url) return 'video';
    if (question.image_url) return 'image';
    
    return null;
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <PracticeSkeleton />;
  }

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (
    !course ||
    questions.length === 0
  ) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-4">
          <Card className="w-full rounded-3xl border-border/40 bg-card/80 p-8 text-center shadow-xl backdrop-blur-xl">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10">
              <BookOpen className="size-7 text-primary" />
            </div>

            <h1 className="mt-5 text-2xl font-bold tracking-tight">
              No Practice Questions
            </h1>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              There are currently no published
              practice questions available
              for this course.
            </p>

            <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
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
                onClick={
                  handleViewCourse
                }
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
          <div className="absolute left-1/2 top-0 size-[28rem] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute bottom-0 right-0 size-96 rounded-full bg-purple-500/5 blur-3xl" />
        </div>

        {/* Results header */}
        <header className="border-b border-border/40 bg-background/80 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-4xl items-center px-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={
                handleViewCourse
              }
              className="rounded-xl px-2"
            >
              <ArrowLeft className="mr-2 size-4" />
              Course
            </Button>

            <Separator
              orientation="vertical"
              className="mx-3 h-6"
            />

            <span className="truncate text-sm font-semibold">
              Practice Results
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
          <Card className="overflow-hidden rounded-[2rem] border-border/40 bg-card/80 shadow-2xl backdrop-blur-xl">
            <div className="p-6 sm:p-10">
              {/* Result hero */}
              <div className="text-center">
                <div
                  className={cn(
                    'mx-auto flex size-20 items-center justify-center rounded-3xl border',
                    passed
                      ? 'border-emerald-500/20 bg-emerald-500/10'
                      : 'border-amber-500/20 bg-amber-500/10',
                  )}
                >
                  {passed ? (
                    <Trophy className="size-9 text-emerald-500" />
                  ) : (
                    <BookOpen className="size-9 text-amber-500" />
                  )}
                </div>

                <Badge
                  variant="outline"
                  className="mt-5 rounded-full border-border/40 px-3 py-1"
                >
                  Practice Complete
                </Badge>

                <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                  {passed
                    ? 'Excellent Work!'
                    : 'Keep Practicing!'}
                </h1>

                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                  {passed
                    ? 'You demonstrated a strong understanding of the material.'
                    : 'Review the explanations and practice again to improve your score.'}
                </p>
              </div>

              {/* Score */}
              <div className="mx-auto mt-8 flex size-44 items-center justify-center rounded-full border-[10px] border-primary/10 bg-primary/5">
                <div className="text-center">
                  <p className="text-5xl font-black tracking-tight">
                    {score}%
                  </p>

                  <p className="mt-1 text-xs font-medium text-muted-foreground">
                    Overall Score
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <ResultStat
                  label="Questions"
                  value={
                    totalQuestions
                  }
                />

                <ResultStat
                  label="Correct"
                  value={
                    correctCount
                  }
                  valueClassName="text-emerald-500"
                />

                <ResultStat
                  label="Incorrect"
                  value={
                    incorrectCount
                  }
                  valueClassName="text-rose-500"
                />

                <ResultStat
                  label="Skipped"
                  value={
                    skippedCount
                  }
                  valueClassName="text-muted-foreground"
                />
              </div>

              {/* Time */}
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-border/40 bg-muted/20 px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10">
                    <Clock3 className="size-4 text-primary" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">
                      Time spent
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Complete practice duration
                    </p>
                  </div>
                </div>

                <p className="text-sm font-bold">
                  {formatMinutes(
                    elapsedMinutes,
                  )}
                </p>
              </div>

              {/* Actions */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Button
                  onClick={
                    handleRetry
                  }
                  disabled={
                    isSubmitting
                  }
                  className="h-11 rounded-xl px-6"
                >
                  <RefreshCw className="mr-2 size-4" />
                  Practice Again
                </Button>

                <Button
                  variant="outline"
                  onClick={
                    handleViewCourse
                  }
                  className="h-11 rounded-xl px-6"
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
     CURRENT QUESTION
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

  const selectedOptionData =
    currentQuestion.options.find(
      (option) =>
        option.id ===
        selectedOption,
    );

  const mediaType = getMediaType(currentQuestion);
  const mediaUrl = getMediaUrl(currentQuestion);

  /* =======================================================
     MAIN PRACTICE UI
  ======================================================= */

  return (
    <div className="min-h-screen bg-background">
      {/* ===================================================
          AMBIENT BACKGROUND
      =================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-20 size-[32rem] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -left-20 top-1/2 size-72 rounded-full bg-purple-500/5 blur-3xl" />
        <div className="absolute -right-20 bottom-20 size-80 rounded-full bg-sky-500/5 blur-3xl" />
      </div>

      {/* ===================================================
          HEADER
      =================================================== */}

      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
          {/* Left */}
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={`/academy/courses/${courseSlug}`}
              aria-label="Exit practice"
            >
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl px-2 sm:px-3"
              >
                <ChevronLeft className="size-4" />

                <span className="ml-1 hidden sm:inline">
                  Exit
                </span>
              </Button>
            </Link>

            <Separator
              orientation="vertical"
              className="h-6"
            />

            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Practice Mode
              </p>

              <p className="max-w-[12rem] truncate text-sm font-semibold sm:max-w-sm">
                {course.title}
              </p>
            </div>
          </div>

          {/* Right */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-border/40 bg-muted/20 px-3 py-1.5 sm:flex">
              <Clock3 className="size-3.5 text-muted-foreground" />

              <span className="text-xs font-semibold">
                {formatMinutes(
                  elapsedMinutes,
                )}
              </span>
            </div>

            <Badge
              variant="outline"
              className="rounded-full border-border/40 px-3 py-1.5"
            >
              {currentIndex + 1}/
              {totalQuestions}
            </Badge>
          </div>
        </div>
      </header>

      {/* ===================================================
          MAIN
      =================================================== */}

      <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
        {/* =================================================
            TOP PROGRESS
        ================================================= */}

        <section className="mb-6">
          <div className="mb-3 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold">
                Practice Progress
              </p>

              <p className="mt-0.5 text-xs text-muted-foreground">
                {answeredCount} of{' '}
                {totalQuestions}{' '}
                questions completed
              </p>
            </div>

            <span className="text-sm font-black">
              {progress}%
            </span>
          </div>

          <Progress
            value={progress}
            className="h-2"
          />
        </section>

        {/* =================================================
            QUESTION CARD
        ================================================= */}

        <Card className="overflow-hidden rounded-[2rem] border-border/40 bg-card/80 shadow-xl backdrop-blur-xl">
          <div className="p-5 sm:p-8">
            {/* Question metadata */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-border/40"
                >
                  Question{' '}
                  {currentIndex + 1}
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
                  {currentQuestion.points ===
                  1
                    ? 'point'
                    : 'points'}
                </Badge>
              </div>
            </div>

            {/* Question title */}
            <div className="mt-7">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">
                Your Question
              </p>

              <h1 className="text-xl font-bold leading-relaxed tracking-tight sm:text-2xl">
                {
                  currentQuestion.question_text
                }
              </h1>
            </div>

            {/* =================================================
                ✅ FIXED: Question Media (Image or Video)
            ================================================= */}

            {mediaUrl && mediaType === 'image' && (
              <div className="relative mt-7 min-h-56 overflow-hidden rounded-2xl border border-border/40 bg-muted/20 sm:min-h-72">
                <img
                  src={mediaUrl}
                  alt="Question illustration"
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

            {mediaUrl && mediaType === 'video' && (
              <div className="relative mt-7 overflow-hidden rounded-2xl border border-border/40 bg-black/5">
                <video
                  ref={videoRef}
                  src={mediaUrl}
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
                      {formatTime(currentVideoTime)} / {formatTime(videoDuration)}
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
                        'group relative flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-200',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                        !isAnswered &&
                          !isSelected &&
                          'border-border/50 bg-background/40 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/[0.03] hover:shadow-md',
                        !isAnswered &&
                          isSelected &&
                          'border-primary bg-primary/[0.06] ring-2 ring-primary/10',
                        isCorrect &&
                          'border-emerald-500/40 bg-emerald-500/[0.08] ring-2 ring-emerald-500/10',
                        isWrong &&
                          'border-rose-500/40 bg-rose-500/[0.08] ring-2 ring-rose-500/10',
                        isAnswered &&
                          !isSelected &&
                          !isCorrect &&
                          'opacity-50',
                      )}
                    >
                      {/* Option letter */}
                      <span
                        className={cn(
                          'flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-all',
                          !isAnswered &&
                            !isSelected &&
                            'bg-muted/60 text-muted-foreground',
                          !isAnswered &&
                            isSelected &&
                            'bg-primary text-primary-foreground shadow-sm',
                          isCorrect &&
                            'bg-emerald-500 text-white',
                          isWrong &&
                            'bg-rose-500 text-white',
                        )}
                      >
                        {isCorrect ? (
                          <Check className="size-5" />
                        ) : isWrong ? (
                          <XCircle className="size-5" />
                        ) : (
                          option.option_key
                        )}
                      </span>

                      {/* Text */}
                      <span className="min-w-0 flex-1 text-sm font-medium leading-6">
                        {
                          option.option_text
                        }
                      </span>

                      {/* Status */}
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

            {/* Selected answer hint */}
            {!isAnswered &&
              selectedOptionData && (
                <div className="mt-4 rounded-xl bg-primary/[0.04] px-3 py-2 text-xs text-muted-foreground">
                  Selected:{' '}
                  <span className="font-semibold text-foreground">
                    {
                      selectedOptionData.option_text
                    }
                  </span>
                </div>
              )}
          </div>

          {/* =================================================
              ANSWER STATE
          ================================================= */}

          {isAnswered && (
            <div
              className={cn(
                'border-t px-5 py-4 sm:px-8',
                selectedOption ===
                  correctAnswerId
                  ? 'border-emerald-500/20 bg-emerald-500/[0.04]'
                  : 'border-rose-500/20 bg-rose-500/[0.04]',
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-xl',
                    selectedOption ===
                      correctAnswerId
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : 'bg-rose-500/10 text-rose-500',
                  )}
                >
                  {selectedOption ===
                  correctAnswerId ? (
                    <CheckCircle2 className="size-5" />
                  ) : (
                    <XCircle className="size-5" />
                  )}
                </div>

                <div>
                  <p className="text-sm font-bold">
                    {selectedOption ===
                    correctAnswerId
                      ? 'Correct answer!'
                      : 'Not quite.'}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {selectedOption ===
                    correctAnswerId
                      ? 'Great job. Keep going!'
                      : 'Review the explanation below and try again later.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* =================================================
            EXPLANATION
        ================================================= */}

        {showExplanation &&
          currentQuestion.explanation && (
            <Card className="mt-4 rounded-2xl border-primary/20 bg-primary/[0.04] p-5">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <Info className="size-4 text-primary" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-bold">
                    Explanation
                  </p>

                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {
                      currentQuestion.explanation
                    }
                  </p>
                </div>
              </div>
            </Card>
          )}

        {/* =================================================
            NAVIGATION
        ================================================= */}

        <div className="mt-5 rounded-2xl border border-border/40 bg-card/60 p-3 shadow-sm backdrop-blur-xl sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Previous */}
            <Button
              variant="outline"
              onClick={() => {
                void handlePrevious();
              }}
              disabled={
                currentIndex === 0 ||
                isSubmitting
              }
              className="h-11 w-full rounded-xl sm:w-auto"
            >
              <ChevronLeft className="mr-2 size-4" />
              Previous
            </Button>

            {/* Right controls */}
            <div className="flex w-full gap-2 sm:w-auto">
              {!isAnswered && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    void handleSkipQuestion();
                  }}
                  disabled={
                    isSubmitting
                  }
                  className="h-11 flex-1 rounded-xl sm:flex-none"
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
                  className="h-11 flex-1 rounded-xl sm:flex-none"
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
                      totalQuestions -
                        1
                    ) {
                      void finishPractice();
                    } else {
                      handleNext();
                    }
                  }}
                  disabled={
                    isSubmitting
                  }
                  className="h-11 flex-1 rounded-xl sm:flex-none"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="mr-2 size-4 animate-spin" />
                      Saving...
                    </>
                  ) : currentIndex ===
                    totalQuestions -
                      1 ? (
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
        </div>

        {/* Bottom progress indicator */}
        <div className="mt-5 flex items-center justify-center gap-1.5">
          {questions.map(
            (question, index) => {
              const answer =
                answers[question.id];

              const isCurrent =
                index === currentIndex;

              const isCorrect =
                answer?.is_correct ===
                true;

              const isIncorrect =
                answer?.is_correct ===
                false;

              const isSkipped =
                answer?.selected_option_id ===
                null;

              return (
                <button
                  key={question.id}
                  type="button"
                  onClick={() => {
                    if (
                      isSubmitting
                    ) {
                      return;
                    }

                    setCurrentIndex(
                      index,
                    );

                    setSelectedOption(
                      answer?.selected_option_id ??
                        null,
                    );

                    setIsAnswered(
                      Boolean(
                        answer &&
                          answer.selected_option_id,
                      ),
                    );

                    setShowExplanation(
                      Boolean(
                        answer &&
                          answer.is_correct !==
                            null,
                      ),
                    );

                    setCorrectAnswerId(
                      null,
                    );
                  }}
                  aria-label={`Go to question ${index + 1}`}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    isCurrent
                      ? 'w-7 bg-primary'
                      : 'w-2 bg-muted-foreground/20 hover:bg-muted-foreground/40',
                    isCorrect &&
                      !isCurrent &&
                      'bg-emerald-500',
                    isIncorrect &&
                      !isCurrent &&
                      'bg-rose-500',
                    isSkipped &&
                      !isCurrent &&
                      'bg-amber-500',
                  )}
                />
              );
            },
          )}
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
    <div className="rounded-2xl border border-border/40 bg-muted/20 p-4 text-center">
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
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>

          <div className="flex gap-2">
            <Skeleton className="h-8 w-16 rounded-full" />
            <Skeleton className="h-8 w-12 rounded-full" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {/* Progress */}
        <div className="mb-6 space-y-3">
          <div className="flex justify-between">
            <div className="space-y-1">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-40" />
            </div>

            <Skeleton className="h-4 w-10" />
          </div>

          <Skeleton className="h-2 w-full rounded-full" />
        </div>

        {/* Card */}
        <Card className="rounded-[2rem] border-border/40 p-5 sm:p-8">
          <div className="flex justify-between gap-3">
            <div className="flex gap-2">
              <Skeleton className="h-7 w-28 rounded-full" />
              <Skeleton className="h-7 w-24 rounded-full" />
            </div>

            <Skeleton className="h-7 w-20 rounded-full" />
          </div>

          <Skeleton className="mt-8 h-3 w-24" />
          <Skeleton className="mt-3 h-7 w-full" />
          <Skeleton className="mt-3 h-7 w-3/4" />

          <div className="mt-8 space-y-3">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        </Card>

        <div className="mt-5 rounded-2xl border border-border/40 p-4">
          <div className="flex justify-between">
            <Skeleton className="h-10 w-28 rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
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