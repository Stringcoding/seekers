'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  FileText,
  Info,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Save,
  Settings,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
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

// =============================================
// TYPES
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  is_free: boolean;
}

interface Module {
  id: string;
  title: string;
  order_number: number;
}

interface Lesson {
  id: string;
  module_id: string;
  title: string;
  slug: string;
  content: string | null;
  video_url: string | null;
  duration: number;
  order_number: number;
  is_free_preview: boolean;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
}

interface LessonProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  is_completed: boolean;
  progress_percentage: number;
  watch_time_seconds: number;
  last_position: number;
  started_at: string;
  completed_at: string | null;
  updated_at: string;
}

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'paused' | 'dropped' | 'expired';
  progress: number;
  current_lesson_id: string | null;
  enrolled_at: string;
  completed_at: string | null;
  expires_at: string | null;
}

interface NavigationItem {
  id: string;
  title: string;
  slug: string;
  order_number: number;
  module_id: string;
  is_completed: boolean;
  is_current: boolean;
  is_locked: boolean;
  module_title: string;
  module_order: number;
}

// =============================================
// HELPERS
// =============================================

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(
    2,
    '0'
  )}`;
};

// =============================================
// MAIN COMPONENT
// =============================================

function LessonPlayerContent() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = createClient();

  const videoRef = useRef<HTMLVideoElement>(null);

  // Prevent duplicate initial fetches.
  const fetchedRef = useRef(false);

  // Prevent excessive progress writes.
  const lastSavedPercentageRef = useRef<number>(-1);

  // =============================================
  // ROUTE PARAMS
  // =============================================

  const courseId = params?.courseId as string;
  const lessonId = params?.lessonId as string;

  // =============================================
  // STATE
  // =============================================

  const [course, setCourse] = useState<Course | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [moduleInfo, setModuleInfo] = useState<Module | null>(null);

  const [enrollment, setEnrollment] =
    useState<Enrollment | null>(null);

  const [progress, setProgress] =
    useState<LessonProgress | null>(null);

  const [navigation, setNavigation] =
    useState<NavigationItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [isCompleted, setIsCompleted] = useState(false);

  const [showCompleteDialog, setShowCompleteDialog] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [notes, setNotes] = useState('');

  const [isNotesOpen, setIsNotesOpen] =
    useState(false);

  // Video state
  const [isFullscreen, setIsFullscreen] =
    useState(false);

  const [isMuted, setIsMuted] =
    useState(false);

  const [isPlaying, setIsPlaying] =
    useState(false);

  const [currentTime, setCurrentTime] =
    useState(0);

  const [duration, setDuration] =
    useState(0);

  const [volume, setVolume] =
    useState(1);

  const [playbackRate, setPlaybackRate] =
    useState(1);

  const [showSettings, setShowSettings] =
    useState(false);

  // =============================================
  // FETCH LESSON
  // =============================================

  const fetchLesson = useCallback(async () => {
    if (!courseId || !lessonId) {
      return;
    }

    setIsLoading(true);

    try {
      // -----------------------------------------
      // 1. FETCH COURSE
      // -----------------------------------------

      const { data: courseData, error: courseError } =
        await supabase
          .from('academy_courses')
          .select(
            'id, title, slug, difficulty, is_free'
          )
          .eq('slug', courseId)
          .eq('status', 'published')
          .single();

      if (courseError || !courseData) {
        addError('Course not found');

        router.push('/academy/courses');

        return;
      }

      setCourse(courseData);

      // -----------------------------------------
      // 2. FETCH LESSON + MODULE
      // -----------------------------------------

      const {
        data: lessonData,
        error: lessonError,
      } = await supabase
        .from('academy_lessons')
        .select(`
          *,
          academy_modules (
            id,
            title,
            order_number
          )
        `)
        .eq('id', lessonId)
        .eq('status', 'published')
        .single();

      if (
        lessonError ||
        !lessonData ||
        !lessonData.academy_modules
      ) {
        addError('Lesson not found');

        router.push(
          `/academy/courses/${courseId}`
        );

        return;
      }

      const moduleData =
        lessonData.academy_modules as Module;

      const lessonWithModule: Lesson = {
        ...lessonData,
        module_id: moduleData.id,
      };

      setLesson(lessonWithModule);
      setModuleInfo(moduleData);

      // -----------------------------------------
      // 3. FETCH ENROLLMENT
      // -----------------------------------------

      let userEnrollment: Enrollment | null = null;

      if (user) {
        const {
          data: enrollmentData,
          error: enrollmentError,
        } = await supabase
          .from('academy_course_enrollments')
          .select('*')
          .eq('user_id', user.id)
          .eq('course_id', courseData.id)
          .maybeSingle();

        if (!enrollmentError && enrollmentData) {
          userEnrollment = enrollmentData as Enrollment;

          setEnrollment(userEnrollment);
        }
      }

      // -----------------------------------------
      // 4. ACCESS CONTROL
      // -----------------------------------------

      const isFreePreview =
        lessonData.is_free_preview === true;

      const isEnrolled = !!userEnrollment;

      if (
        !isFreePreview &&
        !isEnrolled &&
        !courseData.is_free
      ) {
        addError(
          'You need to enroll to access this lesson'
        );

        router.push(
          `/academy/courses/${courseId}`
        );

        return;
      }

      // -----------------------------------------
      // 5. FETCH LESSON PROGRESS
      // -----------------------------------------

      if (user && isEnrolled) {
        const {
          data: progressData,
          error: progressError,
        } = await supabase
          .from('academy_lesson_progress')
          .select('*')
          .eq('user_id', user.id)
          .eq('lesson_id', lessonId)
          .maybeSingle();

        if (!progressError && progressData) {
          setProgress(
            progressData as LessonProgress
          );

          setIsCompleted(
            progressData.is_completed === true
          );

          lastSavedPercentageRef.current =
            progressData.progress_percentage ?? 0;
        }
      }

      // -----------------------------------------
      // 6. FETCH COURSE LESSONS
      // -----------------------------------------

      const {
        data: allLessons,
        error: navigationError,
      } = await supabase
        .from('academy_lessons')
        .select(`
          id,
          title,
          slug,
          order_number,
          module_id,
          academy_modules (
            id,
            title,
            order_number
          )
        `)
        .eq('status', 'published');

      if (!navigationError && allLessons) {
        // ---------------------------------------
        // COMPLETED LESSON IDS
        // ---------------------------------------

        let completedIds: string[] = [];

        if (user && isEnrolled) {
          const { data: completedData } =
            await supabase
              .from('academy_lesson_progress')
              .select('lesson_id')
              .eq('user_id', user.id)
              .eq('is_completed', true);

          completedIds =
            completedData?.map(
              (item) => item.lesson_id
            ) || [];
        }

        // ---------------------------------------
        // SORT BY MODULE + LESSON
        // ---------------------------------------

        const sortedLessons = [...allLessons].sort(
          (a: any, b: any) => {
            const moduleA =
              a.academy_modules?.order_number ?? 0;

            const moduleB =
              b.academy_modules?.order_number ?? 0;

            if (moduleA !== moduleB) {
              return moduleA - moduleB;
            }

            return (
              (a.order_number ?? 0) -
              (b.order_number ?? 0)
            );
          }
        );

        // ---------------------------------------
        // BUILD NAVIGATION
        // ---------------------------------------

        const navItems: NavigationItem[] =
          sortedLessons.map((item: any) => ({
            id: item.id,
            title: item.title,
            slug: item.slug,
            order_number: item.order_number,
            module_id: item.module_id,
            is_completed:
              completedIds.includes(item.id),
            is_current: item.id === lessonId,
            is_locked: false,
            module_title:
              item.academy_modules?.title ||
              'Module',
            module_order:
              item.academy_modules?.order_number ||
              0,
          }));

        setNavigation(navItems);
      }
    } catch (error) {
      console.error(
        'Error fetching lesson:',
        error
      );

      addError(
        'Failed to load lesson. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    courseId,
    lessonId,
    supabase,
    addError,
    router,
    user,
  ]);

  // =============================================
  // INITIAL FETCH
  // =============================================

  useEffect(() => {
    if (fetchedRef.current) {
      return;
    }

    fetchedRef.current = true;

    const timer = window.setTimeout(() => {
      fetchLesson();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [fetchLesson]);

  // =============================================
  // FULLSCREEN STATE
  // =============================================

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(
        document.fullscreenElement !== null
      );
    };

    document.addEventListener(
      'fullscreenchange',
      handleFullscreenChange
    );

    return () => {
      document.removeEventListener(
        'fullscreenchange',
        handleFullscreenChange
      );
    };
  }, []);

  // =============================================
  // VIDEO CONTROLS
  // =============================================

  const handlePlayPause = () => {
    if (!videoRef.current) {
      return;
    }

    if (videoRef.current.paused) {
      void videoRef.current.play();
    } else {
      videoRef.current.pause();
    }
  };

  const handleSeek = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!videoRef.current) {
      return;
    }

    const time = Number(event.target.value);

    videoRef.current.currentTime = time;

    setCurrentTime(time);
  };

  const handleVolumeChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newVolume = Number(
      event.target.value
    );

    setVolume(newVolume);

    if (videoRef.current) {
      videoRef.current.volume = newVolume;

      videoRef.current.muted =
        newVolume === 0;
    }

    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) {
      return;
    }

    const newMuted = !videoRef.current.muted;

    videoRef.current.muted = newMuted;

    setIsMuted(newMuted);
  };

  const toggleFullscreen = async () => {
    if (!videoRef.current) {
      return;
    }

    try {
      if (!document.fullscreenElement) {
        await videoRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error(
        'Fullscreen error:',
        error
      );
    }
  };

  const handlePlaybackRate = (
    rate: number
  ) => {
    if (!videoRef.current) {
      return;
    }

    videoRef.current.playbackRate = rate;

    setPlaybackRate(rate);
    setShowSettings(false);
  };

  // =============================================
  // UPDATE PROGRESS
  // =============================================

  const updateProgress = async (
    percentage: number,
    watchTime: number
  ) => {
    if (
      !user ||
      !lesson ||
      !enrollment
    ) {
      return;
    }

    const roundedPercentage = Math.min(
      100,
      Math.max(0, Math.round(percentage))
    );

    const wasCompleted =
      progress?.is_completed === true;

    const nowCompleted =
      roundedPercentage >= 95;

    // Don't write to Supabase on every
    // video timeupdate event.
    if (
      !nowCompleted &&
      Math.abs(
        roundedPercentage -
          lastSavedPercentageRef.current
      ) < 5
    ) {
      return;
    }

    try {
      const now =
        new Date().toISOString();

      let updatedProgress:
        | LessonProgress
        | null = null;

      if (progress) {
        const { data, error } =
          await supabase
            .from('academy_lesson_progress')
            .update({
              progress_percentage:
                roundedPercentage,
              watch_time_seconds:
                watchTime,
              last_position: watchTime,
              is_completed:
                nowCompleted ||
                wasCompleted,
              completed_at:
                nowCompleted ||
                wasCompleted
                  ? progress.completed_at ||
                    now
                  : null,
              updated_at: now,
            })
            .eq('id', progress.id)
            .select('*')
            .single();

        if (error) {
          throw error;
        }

        updatedProgress =
          data as LessonProgress;
      } else {
        const { data, error } =
          await supabase
            .from('academy_lesson_progress')
            .insert({
              user_id: user.id,
              lesson_id: lesson.id,
              progress_percentage:
                roundedPercentage,
              watch_time_seconds:
                watchTime,
              last_position: watchTime,
              is_completed:
                nowCompleted,
              started_at: now,
              completed_at:
                nowCompleted ? now : null,
            })
            .select('*')
            .single();

        if (error) {
          throw error;
        }

        updatedProgress =
          data as LessonProgress;
      }

      if (updatedProgress) {
        setProgress(updatedProgress);
      }

      lastSavedPercentageRef.current =
        roundedPercentage;

      // -----------------------------------------
      // COMPLETION EVENT
      // -----------------------------------------

      if (
        nowCompleted &&
        !wasCompleted
      ) {
        setIsCompleted(true);
        setShowCompleteDialog(true);

        addSuccess(
          '🎉 Lesson completed!'
        );
      }

      // -----------------------------------------
      // COURSE PROGRESS
      // -----------------------------------------

      const {
        data: allProgress,
      } = await supabase
        .from('academy_lesson_progress')
        .select(
          'lesson_id, is_completed'
        )
        .eq('user_id', user.id);

      const completedLessons =
        allProgress?.filter(
          (item) =>
            item.is_completed === true
        ).length || 0;

      const totalLessons =
        navigation.length || 1;

      const overallProgress =
        Math.round(
          (completedLessons /
            totalLessons) *
            100
        );

      await supabase
        .from('academy_course_enrollments')
        .update({
          progress: overallProgress,
          updated_at: now,
          completed_at:
            overallProgress >= 100
              ? now
              : null,
        })
        .eq(
          'id',
          enrollment.id
        );
    } catch (error) {
      console.error(
        'Error updating progress:',
        error
      );
    }
  };

  // =============================================
  // VIDEO TIME UPDATE
  // =============================================

  const handleTimeUpdate = () => {
    if (!videoRef.current) {
      return;
    }

    const video =
      videoRef.current;

    const current =
      video.currentTime;

    const videoDuration =
      video.duration;

    setCurrentTime(current);

    if (
      !Number.isFinite(videoDuration) ||
      videoDuration <= 0
    ) {
      return;
    }

    setDuration(videoDuration);

    if (user && enrollment) {
      const percentage =
        (current /
          videoDuration) *
        100;

      void updateProgress(
        percentage,
        Math.floor(current)
      );
    }
  };

  // =============================================
  // NAVIGATION
  // =============================================

  const getNavigationItems = () => {
    const currentIndex =
      navigation.findIndex(
        (item) =>
          item.id === lessonId
      );

    const previous =
      currentIndex > 0
        ? navigation[
            currentIndex - 1
          ]
        : null;

    const next =
      currentIndex >= 0 &&
      currentIndex <
        navigation.length - 1
        ? navigation[
            currentIndex + 1
          ]
        : null;

    return {
      previous,
      next,
      currentIndex:
        currentIndex >= 0
          ? currentIndex
          : 0,
      total: navigation.length,
    };
  };

  const navigateToLesson = (
    targetLessonId: string
  ) => {
    router.push(
      `/academy/courses/${courseId}/lesson/${targetLessonId}`
    );
  };

  // =============================================
  // COMPLETE LESSON
  // =============================================

  const handleCompleteLesson =
    async () => {
      if (
        !user ||
        !lesson ||
        !enrollment
      ) {
        return;
      }

      setIsSubmitting(true);

      try {
        const now =
          new Date().toISOString();

        let savedProgress:
          | LessonProgress
          | null = null;

        // ---------------------------------------
        // UPSERT PROGRESS
        // ---------------------------------------

        if (progress) {
          const {
            data,
            error,
          } = await supabase
            .from(
              'academy_lesson_progress'
            )
            .update({
              is_completed: true,
              progress_percentage: 100,
              watch_time_seconds:
                Math.floor(
                  videoRef.current
                    ?.currentTime ||
                    progress.watch_time_seconds ||
                    lesson.duration * 60 ||
                    0
                ),
              last_position:
                Math.floor(
                  videoRef.current
                    ?.currentTime ||
                    progress.last_position ||
                    0
                ),
              completed_at: now,
              updated_at: now,
            })
            .eq(
              'id',
              progress.id
            )
            .select('*')
            .single();

          if (error) {
            throw error;
          }

          savedProgress =
            data as LessonProgress;
        } else {
          const {
            data,
            error,
          } = await supabase
            .from(
              'academy_lesson_progress'
            )
            .insert({
              user_id: user.id,
              lesson_id: lesson.id,
              is_completed: true,
              progress_percentage: 100,
              watch_time_seconds:
                Math.floor(
                  videoRef.current
                    ?.currentTime ||
                    0
                ),
              last_position:
                Math.floor(
                  videoRef.current
                    ?.currentTime ||
                    0
                ),
              started_at: now,
              completed_at: now,
            })
            .select('*')
            .single();

          if (error) {
            throw error;
          }

          savedProgress =
            data as LessonProgress;
        }

        if (savedProgress) {
          setProgress(savedProgress);
        }

        setIsCompleted(true);

        lastSavedPercentageRef.current = 100;

        // ---------------------------------------
        // REFRESH COMPLETED LESSONS
        // ---------------------------------------

        const {
          data: allProgress,
        } = await supabase
          .from(
            'academy_lesson_progress'
          )
          .select(
            'lesson_id, is_completed'
          )
          .eq(
            'user_id',
            user.id
          );

        const completedLessons =
          allProgress?.filter(
            (item) =>
              item.is_completed ===
              true
          ).length || 0;

        const totalLessons =
          navigation.length || 1;

        const overallProgress =
          Math.min(
            100,
            Math.round(
              (completedLessons /
                totalLessons) *
                100
            )
          );

        // ---------------------------------------
        // UPDATE ENROLLMENT
        // ---------------------------------------

        const enrollmentUpdate =
          await supabase
            .from(
              'academy_course_enrollments'
            )
            .update({
              progress:
                overallProgress,
              current_lesson_id:
                next?.id ||
                lesson.id,
              updated_at: now,
              completed_at:
                overallProgress >= 100
                  ? now
                  : null,
              status:
                overallProgress >= 100
                  ? 'completed'
                  : enrollment.status,
            })
            .eq(
              'id',
              enrollment.id
            );

        if (
          enrollmentUpdate.error
        ) {
          console.error(
            'Enrollment progress update failed:',
            enrollmentUpdate.error
          );
        }

        setEnrollment((current) =>
          current
            ? {
                ...current,
                progress:
                  overallProgress,
                current_lesson_id:
                  next?.id ||
                  lesson.id,
                completed_at:
                  overallProgress >=
                  100
                    ? now
                    : current.completed_at,
                status:
                  overallProgress >=
                  100
                    ? 'completed'
                    : current.status,
              }
            : current
        );

        setShowCompleteDialog(false);

        addSuccess(
          '🎉 Lesson marked as complete!'
        );
      } catch (error) {
        console.error(
          'Error completing lesson:',
          error
        );

        addError(
          'Failed to mark lesson as complete'
        );
      } finally {
        setIsSubmitting(false);
      }
    };

  // =============================================
  // LOADING
  // =============================================

  if (isLoading) {
    return (
      <LessonPlayerSkeleton />
    );
  }

  // =============================================
  // NOT FOUND
  // =============================================

  if (!course || !lesson) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-border/40 bg-card">
            <BookOpen className="h-9 w-9 text-muted-foreground/50" />
          </div>

          <h1 className="text-2xl font-bold">
            Lesson Not Found
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            The lesson you're looking for
            doesn't exist or is no longer
            available.
          </p>

          <Button
            onClick={() =>
              router.push(
                `/academy/courses/${courseId}`
              )
            }
            className="mt-6 rounded-xl"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Course
          </Button>
        </div>
      </div>
    );
  }

  const {
    previous,
    next,
    currentIndex,
    total,
  } = getNavigationItems();

  const completedCount =
    navigation.filter(
      (item) =>
        item.is_completed
    ).length;

  const courseProgress =
    enrollment?.progress ??
    (navigation.length
      ? Math.round(
          (completedCount /
            navigation.length) *
            100
        )
      : 0);

  // =============================================
  // GROUP NAVIGATION BY MODULE
  // =============================================

  const groupedNavigation =
    navigation.reduce(
      (
        groups,
        item
      ) => {
        if (!groups[item.module_id]) {
          groups[item.module_id] = {
            moduleId:
              item.module_id,
            moduleTitle:
              item.module_title,
            moduleOrder:
              item.module_order,
            lessons: [],
          };
        }

        groups[
          item.module_id
        ].lessons.push(item);

        return groups;
      },
      {} as Record<
        string,
        {
          moduleId: string;
          moduleTitle: string;
          moduleOrder: number;
          lessons: NavigationItem[];
        }
      >
    );

  const modules =
    Object.values(
      groupedNavigation
    ).sort(
      (a, b) =>
        a.moduleOrder -
        b.moduleOrder
    );

  // =============================================
  // MAIN RENDER
  // =============================================

  return (
    <div className="min-h-screen bg-background">
      {/* ======================================= */}
      {/* AMBIENT BACKGROUND                      */}
      {/* ======================================= */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/[0.035] blur-[130px]" />

        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-sky-500/[0.025] blur-[120px]" />
      </div>

      {/* ======================================= */}
      {/* LEARNING HEADER                         */}
      {/* ======================================= */}

      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 lg:px-6">

          {/* Back */}
          <Link
            href={`/academy/courses/${courseId}`}
          >
            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>

          <Separator
            orientation="vertical"
            className="hidden h-7 sm:block"
          />

          {/* Course / lesson */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {course.title}
            </p>

            <p className="truncate text-xs text-muted-foreground">
              {moduleInfo?.title} ·{' '}
              {lesson.title}
            </p>
          </div>

          {/* Desktop progress */}
          <div className="hidden w-36 md:block">
            <div className="mb-1 flex items-center justify-between text-[10px]">
              <span className="text-muted-foreground">
                Course progress
              </span>

              <span className="font-semibold">
                {courseProgress}%
              </span>
            </div>

            <Progress
              value={courseProgress}
              className="h-1.5"
            />
          </div>

          {/* Lesson number */}
          <Badge
            variant="outline"
            className="hidden rounded-lg border-border/50 sm:flex"
          >
            {currentIndex + 1} / {total}
          </Badge>

          {/* Complete button */}
          {enrollment && (
            <Button
              size="sm"
              onClick={() =>
                setShowCompleteDialog(
                  true
                )
              }
              disabled={isCompleted}
              className={cn(
                'rounded-xl gap-2',
                isCompleted &&
                  'border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/10'
              )}
            >
              <CheckCircle2 className="h-4 w-4" />

              <span className="hidden sm:inline">
                {isCompleted
                  ? 'Completed'
                  : 'Complete'}
              </span>
            </Button>
          )}
        </div>
      </header>

      {/* ======================================= */}
      {/* MAIN                                    */}
      {/* ======================================= */}

      <main className="mx-auto w-full max-w-[1600px] px-4 py-5 lg:px-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">

          {/* =================================== */}
          {/* LEFT — LEARNING AREA                */}
          {/* =================================== */}

          <section className="min-w-0 space-y-5">

            {/* ================================= */}
            {/* VIDEO PLAYER                       */}
            {/* ================================= */}

            <Card className="group overflow-hidden rounded-2xl border-border/40 bg-black shadow-xl">
              <div className="relative aspect-video">

                {lesson.video_url ? (
                  <video
                    ref={videoRef}
                    src={lesson.video_url}
                    className="h-full w-full object-contain"
                    playsInline
                    onPlay={() =>
                      setIsPlaying(true)
                    }
                    onPause={() =>
                      setIsPlaying(false)
                    }
                    onTimeUpdate={
                      handleTimeUpdate
                    }
                    onLoadedMetadata={() => {
                      if (
                        videoRef.current
                      ) {
                        const video =
                          videoRef.current;

                        setDuration(
                          video.duration
                        );

                        if (
                          progress?.last_position &&
                          progress.last_position <
                            video.duration
                        ) {
                          video.currentTime =
                            progress.last_position;

                          setCurrentTime(
                            progress.last_position
                          );
                        }

                        video.volume =
                          volume;

                        video.playbackRate =
                          playbackRate;
                      }
                    }}
                    onEnded={() => {
                      setIsPlaying(false);

                      if (!isCompleted) {
                        setShowCompleteDialog(
                          true
                        );
                      }
                    }}
                    controls={false}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10">
                      <Video className="h-9 w-9 text-white/60" />
                    </div>

                    <p className="font-medium text-white">
                      No video available
                    </p>

                    <p className="mt-1 text-sm text-white/50">
                      Continue with the lesson
                      content below.
                    </p>
                  </div>
                )}

                {/* ============================= */}
                {/* VIDEO CONTROLS                 */}
                {/* ============================= */}

                {lesson.video_url && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/70 to-transparent p-4 pt-14 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">

                    <input
                      type="range"
                      min={0}
                      max={duration || 1}
                      value={currentTime}
                      onChange={handleSeek}
                      aria-label="Video progress"
                      className="mb-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-primary"
                    />

                    <div className="flex items-center gap-2 sm:gap-3">

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={
                          handlePlayPause
                        }
                        className="h-9 w-9 rounded-full text-white hover:bg-white/10"
                      >
                        {isPlaying ? (
                          <Pause className="h-5 w-5" />
                        ) : (
                          <Play className="h-5 w-5 fill-current" />
                        )}
                      </Button>

                      <span className="font-mono text-xs text-white/80">
                        {formatTime(
                          currentTime
                        )}
                      </span>

                      <span className="text-xs text-white/30">
                        /
                      </span>

                      <span className="font-mono text-xs text-white/80">
                        {formatTime(
                          duration
                        )}
                      </span>

                      <div className="ml-auto flex items-center gap-1">

                        {/* Volume */}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={
                            toggleMute
                          }
                          className="h-9 w-9 rounded-full text-white hover:bg-white/10"
                        >
                          {isMuted ? (
                            <VolumeX className="h-4 w-4" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </Button>

                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.01}
                          value={
                            isMuted
                              ? 0
                              : volume
                          }
                          onChange={
                            handleVolumeChange
                          }
                          aria-label="Volume"
                          className="hidden w-16 cursor-pointer accent-primary sm:block"
                        />

                        {/* Settings */}
                        <DropdownMenu
                          open={
                            showSettings
                          }
                          onOpenChange={
                            setShowSettings
                          }
                        >
                          <DropdownMenuTrigger
                            asChild
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 rounded-full text-white hover:bg-white/10"
                            >
                              <Settings className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent
                            align="end"
                            className="w-40"
                          >
                            <DropdownMenuLabel>
                              Playback speed
                            </DropdownMenuLabel>

                            <DropdownMenuSeparator />

                            {[
                              0.5,
                              0.75,
                              1,
                              1.25,
                              1.5,
                              2,
                            ].map(
                              (
                                rate
                              ) => (
                                <DropdownMenuItem
                                  key={
                                    rate
                                  }
                                  onClick={() =>
                                    handlePlaybackRate(
                                      rate
                                    )
                                  }
                                >
                                  {rate}x

                                  {playbackRate ===
                                    rate && (
                                    <Check className="ml-auto h-4 w-4" />
                                  )}
                                </DropdownMenuItem>
                              )
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Fullscreen */}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={
                            toggleFullscreen
                          }
                          className="h-9 w-9 rounded-full text-white hover:bg-white/10"
                        >
                          {isFullscreen ? (
                            <Minimize2 className="h-4 w-4" />
                          ) : (
                            <Maximize2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* ================================= */}
            {/* LESSON INFORMATION                 */}
            {/* ================================= */}

            <Card className="rounded-2xl border-border/40 bg-card/60 p-5 backdrop-blur-xl sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-2">

                    <Badge
                      variant="outline"
                      className="rounded-lg"
                    >
                      Lesson{' '}
                      {currentIndex +
                        1}
                    </Badge>

                    {lesson.is_free_preview && (
                      <Badge className="rounded-lg bg-primary/10 text-primary hover:bg-primary/10">
                        Free Preview
                      </Badge>
                    )}

                    {isCompleted && (
                      <Badge className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/10">
                        <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                        Completed
                      </Badge>
                    )}
                  </div>

                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {lesson.title}
                  </h1>

                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">

                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      {lesson.duration
                        ? `${lesson.duration} min`
                        : 'No duration'}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4" />
                      {moduleInfo?.title}
                    </span>
                  </div>
                </div>

                {enrollment && (
                  <div className="shrink-0 sm:text-right">
                    <p className="text-xs text-muted-foreground">
                      Lesson progress
                    </p>

                    <p className="text-lg font-bold">
                      {progress?.progress_percentage ??
                        0}
                      %
                    </p>
                  </div>
                )}
              </div>

              {enrollment && (
                <Progress
                  value={
                    progress?.progress_percentage ??
                    0
                  }
                  className="mt-5 h-1.5"
                />
              )}
            </Card>

            {/* ================================= */}
            {/* LESSON CONTENT                     */}
            {/* ================================= */}

            <Card className="overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl">

              <div className="border-b border-border/40 px-5 py-4 sm:px-6">
                <h2 className="font-semibold">
                  Lesson Overview
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Work through the material
                  before continuing to the
                  next lesson.
                </p>
              </div>

              <div className="px-5 py-6 sm:px-8 sm:py-8">
                <article className="prose prose-sm max-w-none dark:prose-invert sm:prose-base">
                  {lesson.content ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html:
                          lesson.content,
                      }}
                    />
                  ) : (
                    <p className="text-muted-foreground">
                      No content available
                      for this lesson.
                    </p>
                  )}
                </article>
              </div>
            </Card>

            {/* ================================= */}
            {/* NOTES                              */}
            {/* ================================= */}

            <Card className="overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl">

              <button
                type="button"
                onClick={() =>
                  setIsNotesOpen(
                    (value) =>
                      !value
                  )
                }
                className="flex w-full items-center justify-between p-5 text-left sm:p-6"
              >
                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>

                  <div>
                    <p className="font-semibold">
                      My Notes
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Save your thoughts
                      for this lesson
                    </p>
                  </div>
                </div>

                {isNotesOpen ? (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                )}
              </button>

              {isNotesOpen && (
                <div className="border-t border-border/40 p-5 sm:p-6">
                  <Textarea
                    value={notes}
                    onChange={(event) =>
                      setNotes(
                        event.target
                          .value
                      )
                    }
                    placeholder="Write something you want to remember from this lesson..."
                    className="min-h-[140px] resize-none rounded-xl border-border/40 bg-muted/20"
                  />

                  <div className="mt-3 flex justify-end">
                    <Button
                      className="gap-2 rounded-xl"
                      onClick={() => {
                        addSuccess(
                          'Notes saved locally for this session.'
                        );
                      }}
                    >
                      <Save className="h-4 w-4" />
                      Save Notes
                    </Button>
                  </div>
                </div>
              )}
            </Card>

            {/* ================================= */}
            {/* PREVIOUS / NEXT                    */}
            {/* ================================= */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {/* Previous */}
              <Button
                variant="outline"
                disabled={!previous}
                onClick={() =>
                  previous &&
                  navigateToLesson(
                    previous.id
                  )
                }
                className="h-auto justify-start rounded-2xl p-4 text-left"
              >
                <ChevronLeft className="mr-3 h-5 w-5 shrink-0" />

                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                    Previous lesson
                  </p>

                  <p className="mt-1 truncate text-sm font-medium">
                    {previous?.title ||
                      'This is the first lesson'}
                  </p>
                </div>
              </Button>

              {/* Next */}
              <Button
                disabled={!next}
                onClick={() =>
                  next &&
                  navigateToLesson(
                    next.id
                  )
                }
                className="h-auto justify-end rounded-2xl p-4 text-right"
              >
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide opacity-70">
                    Next lesson
                  </p>

                  <p className="mt-1 truncate text-sm font-medium">
                    {next?.title ||
                      'Course completed'}
                  </p>
                </div>

                <ChevronRight className="ml-3 h-5 w-5 shrink-0" />
              </Button>
            </div>
          </section>

          {/* =================================== */}
          {/* RIGHT — COURSE CONTENT              */}
          {/* =================================== */}

          <aside className="min-w-0">
            <Card className="sticky top-[84px] overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl">

              {/* Sidebar header */}
              <div className="border-b border-border/40 p-5">

                <div className="flex items-start justify-between gap-4">

                  <div>
                    <h2 className="font-semibold">
                      Course Content
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {completedCount}{' '}
                      of{' '}
                      {navigation.length}{' '}
                      lessons completed
                    </p>
                  </div>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                </div>

                <Progress
                  value={courseProgress}
                  className="mt-4 h-1.5"
                />

                <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
                  <span>
                    Your progress
                  </span>

                  <span className="font-medium text-foreground">
                    {courseProgress}%
                  </span>
                </div>
              </div>

              {/* Sidebar lessons */}
              <div className="max-h-[calc(100vh-250px)] overflow-y-auto p-3">

                {modules.map(
                  (module) => {
                    const moduleCompleted =
                      module.lessons.filter(
                        (item) =>
                          item.is_completed
                      ).length;

                    return (
                      <div
                        key={
                          module.moduleId
                        }
                        className="mb-5 last:mb-0"
                      >

                        {/* Module heading */}
                        <div className="mb-2 px-2">
                          <div className="flex items-center justify-between gap-2">

                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                Module{' '}
                                {
                                  module.moduleOrder
                                }
                              </p>

                              <p className="mt-0.5 truncate text-xs font-semibold">
                                {
                                  module.moduleTitle
                                }
                              </p>
                            </div>

                            <span className="shrink-0 text-[10px] text-muted-foreground">
                              {
                                moduleCompleted
                              }
                              /
                              {
                                module.lessons
                                  .length
                              }
                            </span>
                          </div>
                        </div>

                        {/* Lessons */}
                        <div className="space-y-1">

                          {module.lessons.map(
                            (
                              item
                            ) => {
                              const isActive =
                                item.id ===
                                lessonId;

                              const isLocked =
                                !enrollment &&
                                !item.is_completed &&
                                !course.is_free &&
                                !lesson.is_free_preview;

                              return (
                                <button
                                  key={
                                    item.id
                                  }
                                  type="button"
                                  disabled={
                                    isLocked
                                  }
                                  onClick={() => {
                                    if (
                                      !isLocked
                                    ) {
                                      navigateToLesson(
                                        item.id
                                      );
                                    }
                                  }}
                                  className={cn(
                                    'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all',
                                    isActive &&
                                      'bg-primary/10 ring-1 ring-primary/20',
                                    !isActive &&
                                      !isLocked &&
                                      'hover:bg-muted/50',
                                    isLocked &&
                                      'cursor-not-allowed opacity-40'
                                  )}
                                >
                                  {/* Lesson icon */}
                                  <div
                                    className={cn(
                                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                                      item.is_completed &&
                                        'bg-emerald-500/10',
                                      isActive &&
                                        !item.is_completed &&
                                        'bg-primary/10',
                                      !item.is_completed &&
                                        !isActive &&
                                        'bg-muted/50'
                                    )}
                                  >
                                    {item.is_completed ? (
                                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                    ) : isLocked ? (
                                      <Lock className="h-3.5 w-3.5" />
                                    ) : isActive ? (
                                      <Play className="h-3.5 w-3.5 fill-current text-primary" />
                                    ) : (
                                      <span className="text-[10px] font-semibold text-muted-foreground">
                                        {
                                          item.order_number
                                        }
                                      </span>
                                    )}
                                  </div>

                                  {/* Lesson title */}
                                  <span
                                    className={cn(
                                      'min-w-0 flex-1 truncate text-xs',
                                      isActive
                                        ? 'font-semibold text-primary'
                                        : 'text-foreground/80'
                                    )}
                                  >
                                    {
                                      item.title
                                    }
                                  </span>

                                  {/* Current indicator */}
                                  {isActive && (
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                                  )}
                                </button>
                              );
                            }
                          )}
                        </div>
                      </div>
                    );
                  }
                )}

                {navigation.length ===
                  0 && (
                  <div className="py-10 text-center">
                    <BookOpen className="mx-auto h-8 w-8 text-muted-foreground/40" />

                    <p className="mt-3 text-sm font-medium">
                      No lessons found
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Course content is
                      currently unavailable.
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </aside>
        </div>
      </main>

      {/* ======================================= */}
      {/* COMPLETE LESSON DIALOG                  */}
      {/* ======================================= */}

      <Dialog
        open={showCompleteDialog}
        onOpenChange={
          setShowCompleteDialog
        }
      >
        <DialogContent className="rounded-3xl border-border/40 bg-card/95 backdrop-blur-2xl sm:max-w-md">

          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>

              {isCompleted
                ? 'Lesson Completed'
                : 'Complete Lesson'}
            </DialogTitle>

            <DialogDescription>
              {isCompleted
                ? 'Great work! This lesson has been added to your course progress.'
                : 'You are ready to mark this lesson as complete and continue your learning journey.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">

            {/* Lesson card */}
            <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
              <p className="font-medium">
                {lesson.title}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {moduleInfo?.title}
              </p>
            </div>

            {!isCompleted && (
              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

                  <p className="text-sm text-muted-foreground">
                    Marking this lesson
                    complete will update
                    your overall course
                    progress.
                  </p>
                </div>
              </div>
            )}

            {isCompleted &&
              next && (
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    Up next
                  </p>

                  <p className="mt-1 text-sm font-medium">
                    {next.title}
                  </p>
                </div>
              )}
          </div>

          <DialogFooter className="gap-2">

            <Button
              variant="outline"
              onClick={() =>
                setShowCompleteDialog(
                  false
                )
              }
              className="rounded-xl"
            >
              Close
            </Button>

            {!isCompleted && (
              <Button
                onClick={
                  handleCompleteLesson
                }
                disabled={
                  isSubmitting
                }
                className="gap-2 rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-700"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Complete Lesson
                  </>
                )}
              </Button>
            )}

            {isCompleted &&
              next && (
                <Button
                  onClick={() => {
                    setShowCompleteDialog(
                      false
                    );

                    navigateToLesson(
                      next.id
                    );
                  }}
                  className="gap-2 rounded-xl"
                >
                  Next Lesson
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// SKELETON
// =============================================

function LessonPlayerSkeleton() {
  return (
    <div className="min-h-screen bg-background">

      {/* Header */}
      <header className="border-b border-border/40">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 lg:px-6">
          <Skeleton className="h-9 w-9 rounded-xl" />

          <Separator
            orientation="vertical"
            className="h-7"
          />

          <div className="flex-1">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="mt-1 h-3 w-32" />
          </div>

          <Skeleton className="hidden h-8 w-36 rounded-lg md:block" />

          <Skeleton className="h-9 w-24 rounded-xl" />
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-[1600px] px-4 py-5 lg:px-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">

          {/* Left */}
          <div className="space-y-5">
            <Skeleton className="aspect-video w-full rounded-2xl" />

            <Skeleton className="h-40 w-full rounded-2xl" />

            <Skeleton className="h-[400px] w-full rounded-2xl" />

            <Skeleton className="h-28 w-full rounded-2xl" />

            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-20 rounded-2xl" />
              <Skeleton className="h-20 rounded-2xl" />
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <Skeleton className="h-[650px] w-full rounded-2xl" />
          </div>
        </div>
      </main>
    </div>
  );
}

// =============================================
// ERROR BOUNDARY
// =============================================

export default function LessonPlayerPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Lesson player error:',
          error
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <LessonPlayerContent />
    </ErrorBoundary>
  );
}