'use client';

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from 'react';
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

  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

// =============================================
// MAIN COMPONENT
// =============================================

function LessonPlayerContent() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = useMemo(() => createClient(), []);

  const videoRef = useRef<HTMLVideoElement>(null);

  const fetchedRef = useRef(false);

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

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [notes, setNotes] = useState('');

  const [isNotesOpen, setIsNotesOpen] = useState(false);

  // Video state
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [isMuted, setIsMuted] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);

  const [duration, setDuration] = useState(0);

  const [volume, setVolume] = useState(1);

  const [playbackRate, setPlaybackRate] = useState(1);

  const [showSettings, setShowSettings] = useState(false);

  // =============================================
// FETCH LESSON — DIAGNOSTIC VERSION
// =============================================

const fetchLesson = useCallback(async () => {
  console.group(
    '%c[LESSON PLAYER] Starting lesson fetch',
    'color: #2563eb; font-weight: bold;'
  );

  const startedAt = performance.now();

  try {
    // =========================================
    // 0. ROUTE / AUTH DIAGNOSTICS
    // =========================================

    console.log(
      '%c[1] ROUTE PARAMETERS',
      'color: #7c3aed; font-weight: bold;'
    );

    console.table({
      courseId,
      lessonId,
      courseIdType: typeof courseId,
      lessonIdType: typeof lessonId,
      courseIdLength: courseId?.length,
      lessonIdLength: lessonId?.length,
    });

    console.log(
      '[LESSON PLAYER] Current URL:',
      window.location.href
    );

    console.log(
      '[LESSON PLAYER] User:',
      user
        ? {
            id: user.id,
            email: user.email,
          }
        : null
    );

    if (!courseId || !lessonId) {
      console.error(
        '[LESSON PLAYER] ❌ Missing route parameters',
        {
          courseId,
          lessonId,
          params,
        }
      );

      addError(
        'Invalid lesson URL. Course or lesson ID is missing.'
      );

      return;
    }

    setIsLoading(true);

    // =========================================
    // 1. SUPABASE CLIENT
    // =========================================

    console.log(
      '%c[2] SUPABASE CLIENT',
      'color: #7c3aed; font-weight: bold;'
    );

    console.log(
      '[LESSON PLAYER] Supabase client:',
      supabase
    );

    // =========================================
    // 2. FETCH COURSE
    // =========================================

    console.log(
      '%c[3] FETCHING COURSE',
      'color: #0891b2; font-weight: bold;'
    );

    console.log(
      '[LESSON PLAYER] Query:',
      {
        table: 'academy_courses',
        select:
          'id, title, slug, difficulty, is_free',
        slug: courseId,
        status: 'published',
      }
    );

    const courseStartedAt =
      performance.now();

    const {
      data: courseData,
      error: courseError,
    } = await supabase
      .from('academy_courses')
      .select(
        'id, title, slug, difficulty, is_free'
      )
      .eq('slug', courseId)
      .eq('status', 'published')
      .maybeSingle();

    console.log(
      '[LESSON PLAYER] Course query completed in',
      `${Math.round(
        performance.now() -
          courseStartedAt
      )}ms`
    );

    console.log(
      '[LESSON PLAYER] Course data:',
      courseData
    );

    console.log(
      '[LESSON PLAYER] Course error:',
      courseError
    );

    if (courseError) {
      console.error(
        '%c[LESSON PLAYER] ❌ COURSE QUERY ERROR',
        'color: #dc2626; font-weight: bold;',
        {
          code: courseError.code,
          message: courseError.message,
          details: courseError.details,
          hint: courseError.hint,
          raw: courseError,
        }
      );

      addError(
        `Course database error: ${courseError.message}`
      );

      return;
    }

    if (!courseData) {
      console.error(
        '%c[LESSON PLAYER] ❌ COURSE NOT FOUND',
        'color: #dc2626; font-weight: bold;'
      );

      console.error(
        '[LESSON PLAYER] No course matched:',
        {
          slug: courseId,
          status: 'published',
        }
      );

      // DEBUG: Check whether slug exists
      const {
        data: courseSlugCheck,
        error: courseSlugCheckError,
      } = await supabase
        .from('academy_courses')
        .select(
          'id, title, slug, status, is_free'
        )
        .eq('slug', courseId);

      console.log(
        '[LESSON PLAYER] Course slug diagnostic:',
        {
          data: courseSlugCheck,
          error: courseSlugCheckError,
        }
      );

      addError(
        `Course not found for slug: ${courseId}`
      );

      return;
    }

    console.log(
      '%c[LESSON PLAYER] ✅ COURSE FOUND',
      'color: #16a34a; font-weight: bold;',
      courseData
    );

    setCourse(courseData);

    // =========================================
    // 3. FETCH LESSON
    // =========================================

    console.log(
      '%c[4] FETCHING LESSON',
      'color: #0891b2; font-weight: bold;'
    );

    console.log(
      '[LESSON PLAYER] Lesson query:',
      {
        table: 'academy_lessons',
        lessonId,
        status: 'published',
      }
    );

    const lessonStartedAt =
      performance.now();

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
      .maybeSingle();

    console.log(
      '[LESSON PLAYER] Lesson query completed in',
      `${Math.round(
        performance.now() -
          lessonStartedAt
      )}ms`
    );

    console.log(
      '[LESSON PLAYER] Raw lesson data:',
      lessonData
    );

    console.log(
      '[LESSON PLAYER] Raw lesson error:',
      lessonError
    );

    // =========================================
    // LESSON ERROR DETAILS
    // =========================================

    if (lessonError) {
      console.error(
        '%c[LESSON PLAYER] ❌ LESSON QUERY ERROR',
        'color: #dc2626; font-weight: bold; font-size: 14px;',
        lessonError
      );

      console.error(
        '[LESSON PLAYER] Supabase error details:',
        {
          code: lessonError.code,
          message: lessonError.message,
          details: lessonError.details,
          hint: lessonError.hint,
        }
      );

      // -----------------------------------------
      // Try lesson WITHOUT relationship
      // -----------------------------------------

      console.warn(
        '%c[LESSON PLAYER] Running fallback lesson query WITHOUT academy_modules relationship...',
        'color: #f59e0b; font-weight: bold;'
      );

      const {
        data: rawLesson,
        error: rawLessonError,
      } = await supabase
        .from('academy_lessons')
        .select('*')
        .eq('id', lessonId)
        .maybeSingle();

      console.log(
        '[LESSON PLAYER] Raw lesson fallback:',
        {
          data: rawLesson,
          error: rawLessonError,
        }
      );

      if (rawLessonError) {
        console.error(
          '%c[LESSON PLAYER] ❌ EVEN BASIC LESSON QUERY FAILED',
          'color: #dc2626; font-weight: bold;',
          {
            code: rawLessonError.code,
            message:
              rawLessonError.message,
            details:
              rawLessonError.details,
            hint: rawLessonError.hint,
          }
        );
      } else if (rawLesson) {
        console.warn(
          '%c[LESSON PLAYER] ⚠️ LESSON EXISTS — RELATIONSHIP QUERY IS THE PROBLEM',
          'color: #f59e0b; font-weight: bold;'
        );

        console.warn(
          '[LESSON PLAYER] The lesson exists but academy_modules relationship may be missing/misconfigured.'
        );
      }

      addError(
        `Lesson query failed: ${lessonError.message}`
      );

      return;
    }

    // =========================================
    // LESSON DOES NOT EXIST
    // =========================================

    if (!lessonData) {
      console.error(
        '%c[LESSON PLAYER] ❌ LESSON DOES NOT EXIST',
        'color: #dc2626; font-weight: bold;'
      );

      console.error(
        '[LESSON PLAYER] No lesson matched:',
        {
          lessonId,
          status: 'published',
        }
      );

      // -----------------------------------------
      // Diagnostic query without status filter
      // -----------------------------------------

      const {
        data: lessonAnyStatus,
        error: lessonAnyStatusError,
      } = await supabase
        .from('academy_lessons')
        .select(
          'id, title, slug, module_id, status'
        )
        .eq('id', lessonId)
        .maybeSingle();

      console.log(
        '[LESSON PLAYER] Lesson regardless of status:',
        {
          data: lessonAnyStatus,
          error: lessonAnyStatusError,
        }
      );

      if (lessonAnyStatus) {
        console.warn(
          '%c[LESSON PLAYER] ⚠️ LESSON EXISTS BUT IS NOT PUBLISHED',
          'color: #f59e0b; font-weight: bold;',
          {
            lessonId: lessonAnyStatus.id,
            status: lessonAnyStatus.status,
          }
        );
      }

      addError(
        `Lesson not found: ${lessonId}`
      );

      return;
    }

    console.log(
      '%c[LESSON PLAYER] ✅ LESSON FOUND',
      'color: #16a34a; font-weight: bold;',
      lessonData
    );

    // =========================================
    // 4. MODULE RELATIONSHIP
    // =========================================

    console.log(
      '%c[5] CHECKING MODULE RELATIONSHIP',
      'color: #0891b2; font-weight: bold;'
    );

    console.log(
      '[LESSON PLAYER] academy_modules:',
      lessonData.academy_modules
    );

    console.log(
      '[LESSON PLAYER] lesson.module_id:',
      lessonData.module_id
    );

    if (!lessonData.academy_modules) {
      console.error(
        '%c[LESSON PLAYER] ❌ MODULE RELATIONSHIP IS NULL',
        'color: #dc2626; font-weight: bold;'
      );

      console.error(
        '[LESSON PLAYER] Possible causes:',
        [
          'module_id does not match an existing academy_modules.id',
          'Foreign key relationship is missing',
          'Supabase relationship is not detected',
          'academy_modules row was deleted',
          'RLS is preventing the related module from being returned',
        ]
      );

      // -----------------------------------------
      // Direct module query
      // -----------------------------------------

      if (lessonData.module_id) {
        const {
          data: directModule,
          error: directModuleError,
        } = await supabase
          .from('academy_modules')
          .select(
            'id, title, order_number'
          )
          .eq(
            'id',
            lessonData.module_id
          )
          .maybeSingle();

        console.log(
          '[LESSON PLAYER] Direct module lookup:',
          {
            moduleId:
              lessonData.module_id,
            data: directModule,
            error: directModuleError,
          }
        );

        if (directModuleError) {
          console.error(
            '%c[LESSON PLAYER] ❌ DIRECT MODULE QUERY FAILED',
            'color: #dc2626; font-weight: bold;',
            {
              code:
                directModuleError.code,
              message:
                directModuleError.message,
              details:
                directModuleError.details,
              hint:
                directModuleError.hint,
            }
          );
        }

        if (!directModule) {
          console.error(
            '%c[LESSON PLAYER] ❌ MODULE ID DOES NOT EXIST',
            'color: #dc2626; font-weight: bold;',
            lessonData.module_id
          );
        }
      }

      addError(
        'Lesson module could not be loaded'
      );

      return;
    }

    console.log(
      '%c[LESSON PLAYER] ✅ MODULE RELATIONSHIP WORKING',
      'color: #16a34a; font-weight: bold;',
      lessonData.academy_modules
    );

    const moduleData =
      lessonData.academy_modules as Module;

    const lessonWithModule: Lesson = {
      ...lessonData,
      module_id: moduleData.id,
    };

    setLesson(lessonWithModule);
    setModuleInfo(moduleData);

    // =========================================
    // 5. ENROLLMENT
    // =========================================

    console.log(
      '%c[6] CHECKING ENROLLMENT',
      'color: #0891b2; font-weight: bold;'
    );

    let userEnrollment:
      | Enrollment
      | null = null;

    if (!user) {
      console.warn(
        '%c[LESSON PLAYER] ⚠️ NO AUTHENTICATED USER',
        'color: #f59e0b; font-weight: bold;'
      );
    }

    if (user) {
      console.log(
        '[LESSON PLAYER] Checking enrollment:',
        {
          userId: user.id,
          courseId: courseData.id,
        }
      );

      const {
        data: enrollmentData,
        error: enrollmentError,
      } = await supabase
        .from(
          'academy_course_enrollments'
        )
        .select('*')
        .eq('user_id', user.id)
        .eq(
          'course_id',
          courseData.id
        )
        .maybeSingle();

      console.log(
        '[LESSON PLAYER] Enrollment result:',
        {
          data: enrollmentData,
          error: enrollmentError,
        }
      );

      if (enrollmentError) {
        console.error(
          '%c[LESSON PLAYER] ❌ ENROLLMENT QUERY ERROR',
          'color: #dc2626; font-weight: bold;',
          {
            code:
              enrollmentError.code,
            message:
              enrollmentError.message,
            details:
              enrollmentError.details,
            hint:
              enrollmentError.hint,
          }
        );
      }

      if (enrollmentData) {
        userEnrollment =
          enrollmentData as Enrollment;

        setEnrollment(
          userEnrollment
        );

        console.log(
          '%c[LESSON PLAYER] ✅ ENROLLMENT FOUND',
          'color: #16a34a; font-weight: bold;',
          userEnrollment
        );
      } else {
        console.warn(
          '[LESSON PLAYER] No enrollment found for this user/course.'
        );
      }
    }

    // =========================================
    // 6. ACCESS CONTROL
    // =========================================

    const isFreePreview =
      lessonData.is_free_preview ===
      true;

    const isEnrolled =
      !!userEnrollment;

    console.log(
      '%c[7] ACCESS CONTROL',
      'color: #7c3aed; font-weight: bold;'
    );

    console.table({
      isFreePreview,
      isEnrolled,
      courseIsFree:
        courseData.is_free,
      lessonId,
      courseId,
    });

    if (
      !isFreePreview &&
      !isEnrolled &&
      !courseData.is_free
    ) {
      console.warn(
        '%c[LESSON PLAYER] ⚠️ ACCESS DENIED',
        'color: #f59e0b; font-weight: bold;'
      );

      addError(
        'You need to enroll to access this lesson'
      );

      router.push(
        `/academy/courses/${courseId}`
      );

      return;
    }

    // =========================================
    // 7. LESSON PROGRESS
    // =========================================

    console.log(
      '%c[8] FETCHING LESSON PROGRESS',
      'color: #0891b2; font-weight: bold;'
    );

    if (user && isEnrolled) {
      const {
        data: progressData,
        error: progressError,
      } = await supabase
        .from(
          'academy_lesson_progress'
        )
        .select('*')
        .eq('user_id', user.id)
        .eq(
          'lesson_id',
          lessonId
        )
        .maybeSingle();

      console.log(
        '[LESSON PLAYER] Progress:',
        {
          data: progressData,
          error: progressError,
        }
      );

      if (progressError) {
        console.error(
          '%c[LESSON PLAYER] ❌ PROGRESS QUERY ERROR',
          'color: #dc2626; font-weight: bold;',
          {
            code:
              progressError.code,
            message:
              progressError.message,
            details:
              progressError.details,
            hint:
              progressError.hint,
          }
        );
      }

      if (progressData) {
        setProgress(
          progressData as LessonProgress
        );

        setIsCompleted(
          progressData.is_completed ===
            true
        );

        lastSavedPercentageRef.current =
          progressData.progress_percentage ??
          0;

        console.log(
          '%c[LESSON PLAYER] ✅ PROGRESS FOUND',
          'color: #16a34a; font-weight: bold;',
          progressData
        );
      } else {
        console.log(
          '[LESSON PLAYER] No progress record yet. This may be a new lesson.'
        );
      }
    }

    // =========================================
    // 8. FETCH NAVIGATION
    // =========================================

    console.log(
      '%c[9] FETCHING COURSE NAVIGATION',
      'color: #0891b2; font-weight: bold;'
    );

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

    console.log(
      '[LESSON PLAYER] Navigation result:',
      {
        count:
          allLessons?.length ?? 0,
        data: allLessons,
        error: navigationError,
      }
    );

    if (navigationError) {
      console.error(
        '%c[LESSON PLAYER] ❌ NAVIGATION QUERY ERROR',
        'color: #dc2626; font-weight: bold;',
        {
          code:
            navigationError.code,
          message:
            navigationError.message,
          details:
            navigationError.details,
          hint:
            navigationError.hint,
        }
      );
    }

    if (
      !navigationError &&
      allLessons
    ) {
      let completedIds: string[] =
        [];

      if (user && isEnrolled) {
        console.log(
          '[LESSON PLAYER] Fetching completed lesson IDs...'
        );

        const {
          data: completedData,
          error: completedError,
        } = await supabase
          .from(
            'academy_lesson_progress'
          )
          .select('lesson_id')
          .eq(
            'user_id',
            user.id
          )
          .eq(
            'is_completed',
            true
          );

        console.log(
          '[LESSON PLAYER] Completed lessons:',
          {
            data: completedData,
            error: completedError,
          }
        );

        if (completedError) {
          console.error(
            '%c[LESSON PLAYER] ❌ COMPLETED LESSON QUERY ERROR',
            'color: #dc2626; font-weight: bold;',
            {
              code:
                completedError.code,
              message:
                completedError.message,
              details:
                completedError.details,
              hint:
                completedError.hint,
            }
          );
        }

        completedIds =
          completedData?.map(
            (item) =>
              item.lesson_id
          ) || [];
      }

      const sortedLessons =
        [...allLessons].sort(
          (a: any, b: any) => {
            const moduleA =
              a.academy_modules
                ?.order_number ??
              0;

            const moduleB =
              b.academy_modules
                ?.order_number ??
              0;

            if (
              moduleA !==
              moduleB
            ) {
              return (
                moduleA - moduleB
              );
            }

            return (
              (a.order_number ??
                0) -
              (b.order_number ??
                0)
            );
          }
        );

      const navItems: NavigationItem[] =
        sortedLessons.map(
          (item: any) => ({
            id: item.id,
            title: item.title,
            slug: item.slug,
            order_number:
              item.order_number,
            module_id:
              item.module_id,
            is_completed:
              completedIds.includes(
                item.id
              ),
            is_current:
              item.id ===
              lessonId,
            is_locked: false,
            module_title:
              item
                .academy_modules
                ?.title ||
              'Module',
            module_order:
              item
                .academy_modules
                ?.order_number ||
              0,
          })
        );

      console.log(
        '%c[LESSON PLAYER] ✅ NAVIGATION BUILT',
        'color: #16a34a; font-weight: bold;',
        {
          totalLessons:
            navItems.length,
          currentLesson:
            lessonId,
          currentIndex:
            navItems.findIndex(
              (item) =>
                item.id ===
                lessonId
            ),
          completedLessons:
            completedIds.length,
          navItems,
        }
      );

      setNavigation(
        navItems
      );
    }

    // =========================================
    // SUCCESS
    // =========================================

    console.log(
      '%c[LESSON PLAYER] ✅ ALL DATABASE CHECKS COMPLETED',
      'color: #16a34a; font-weight: bold; font-size: 14px;'
    );

    console.log(
      '[LESSON PLAYER] Total fetch time:',
      `${Math.round(
        performance.now() -
          startedAt
      )}ms`
    );
  } catch (error) {
    // =========================================
    // UNEXPECTED ERROR
    // =========================================

    console.error(
      '%c[LESSON PLAYER] 💥 UNEXPECTED EXCEPTION',
      'color: #dc2626; font-weight: bold; font-size: 16px;',
      error
    );

    if (
      error &&
      typeof error === 'object'
    ) {
      console.error(
        '[LESSON PLAYER] Exception details:',
        {
          name:
            'name' in error
              ? error.name
              : undefined,
          message:
            'message' in error
              ? error.message
              : undefined,
          stack:
            'stack' in error
              ? error.stack
              : undefined,
        }
      );
    }

    addError(
      'Failed to load lesson. Check the browser console for details.'
    );
  } finally {
    console.log(
      '%c[LESSON PLAYER] FETCH FINISHED',
      'color: #64748b; font-weight: bold;'
    );

    console.groupEnd();

    setIsLoading(false);
  }
}, [
  courseId,
  lessonId,
  supabase,
  addError,
  router,
  user,
  params,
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
  // FULLSCREEN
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
    const newVolume = Number(event.target.value);

    setVolume(newVolume);

    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      videoRef.current.muted = newVolume === 0;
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
      console.error('Fullscreen error:', error);
    }
  };

  const handlePlaybackRate = (rate: number) => {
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
    if (!user || !lesson || !enrollment) {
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
      const now = new Date().toISOString();

      let updatedProgress:
        | LessonProgress
        | null = null;

      if (progress) {
        const { data, error } =
          await supabase
            .from('academy_lesson_progress')
            .update({
              progress_percentage: roundedPercentage,
              watch_time_seconds: watchTime,
              last_position: watchTime,
              is_completed:
                nowCompleted || wasCompleted,
              completed_at:
                nowCompleted || wasCompleted
                  ? progress.completed_at || now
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
              progress_percentage: roundedPercentage,
              watch_time_seconds: watchTime,
              last_position: watchTime,
              is_completed: nowCompleted,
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

      if (
        nowCompleted &&
        !wasCompleted
      ) {
        setIsCompleted(true);
        setShowCompleteDialog(true);

        addSuccess('🎉 Lesson completed!');
      }

      const { data: allProgress } =
        await supabase
          .from('academy_lesson_progress')
          .select('lesson_id, is_completed')
          .eq('user_id', user.id);

      const completedLessons =
        allProgress?.filter(
          (item) => item.is_completed === true
        ).length || 0;

      const totalLessons =
        navigation.length || 1;

      const overallProgress = Math.round(
        (completedLessons / totalLessons) * 100
      );

      await supabase
        .from('academy_course_enrollments')
        .update({
          progress: overallProgress,
          updated_at: now,
          completed_at:
            overallProgress >= 100 ? now : null,
        })
        .eq('id', enrollment.id);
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

    const video = videoRef.current;

    const current = video.currentTime;

    const videoDuration = video.duration;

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
        (current / videoDuration) * 100;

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
        (item) => item.id === lessonId
      );

    const previous =
      currentIndex > 0
        ? navigation[currentIndex - 1]
        : null;

    const next =
      currentIndex >= 0 &&
      currentIndex < navigation.length - 1
        ? navigation[currentIndex + 1]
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

        const currentNavigation =
          navigation.findIndex(
            (item) =>
              item.id === lessonId
          );

        const nextLesson =
          currentNavigation >= 0 &&
          currentNavigation <
            navigation.length - 1
            ? navigation[
                currentNavigation + 1
              ]
            : null;

        let savedProgress:
          | LessonProgress
          | null = null;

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

        const { data: allProgress } =
          await supabase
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

        const enrollmentUpdate =
          await supabase
            .from(
              'academy_course_enrollments'
            )
            .update({
              progress:
                overallProgress,
              current_lesson_id:
                nextLesson?.id ||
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
                  nextLesson?.id ||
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
    return <LessonPlayerSkeleton />;
  }

  // =============================================
  // NOT FOUND
  // =============================================

  if (!course || !lesson) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[2rem] border border-border/50 bg-card shadow-sm">
            <BookOpen className="h-9 w-9 text-muted-foreground/50" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            Lesson Not Found
          </h1>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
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
            className="mt-6 rounded-xl px-5"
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
      (item) => item.is_completed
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
            moduleId: item.module_id,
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
        <div className="absolute left-[20%] top-[-180px] h-[520px] w-[520px] rounded-full bg-primary/[0.035] blur-[140px]" />

        <div className="absolute right-[-100px] top-[30%] h-[500px] w-[500px] rounded-full bg-sky-500/[0.025] blur-[150px]" />

        <div className="absolute bottom-[-200px] left-[35%] h-[500px] w-[500px] rounded-full bg-primary/[0.02] blur-[150px]" />
      </div>

      {/* ======================================= */}
      {/* LEARNING HEADER                         */}
      {/* ======================================= */}

      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-2xl">
        <div className="mx-auto flex h-[68px] max-w-[1680px] items-center gap-3 px-4 lg:px-7">
          {/* Back */}
          <Link
            href={`/academy/courses/${courseId}`}
            className="shrink-0"
          >
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-xl border border-transparent hover:border-border/40 hover:bg-muted/50"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>

          <Separator
            orientation="vertical"
            className="hidden h-7 sm:block"
          />

          {/* Course information */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold tracking-tight">
                {course.title}
              </p>

              {course.is_free && (
                <Badge
                  variant="secondary"
                  className="hidden rounded-md px-1.5 py-0 text-[9px] font-semibold uppercase tracking-wider sm:inline-flex"
                >
                  Free
                </Badge>
              )}
            </div>

            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
              {moduleInfo?.title} <span className="mx-1">·</span>{' '}
              {lesson.title}
            </p>
          </div>

          {/* Progress */}
          <div className="hidden w-44 lg:block">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Course progress
              </span>

              <span className="text-[10px] font-bold">
                {courseProgress}%
              </span>
            </div>

            <Progress
              value={courseProgress}
              className="h-1.5"
            />
          </div>

          {/* Lesson counter */}
          <div className="hidden items-center gap-1 rounded-xl border border-border/50 bg-muted/20 px-3 py-2 sm:flex">
            <span className="text-xs font-bold">
              {currentIndex + 1}
            </span>

            <span className="text-xs text-muted-foreground">
              /
            </span>

            <span className="text-xs text-muted-foreground">
              {total}
            </span>
          </div>

          {/* Complete */}
          {enrollment && (
            <Button
              size="sm"
              onClick={() =>
                setShowCompleteDialog(true)
              }
              disabled={isCompleted}
              className={cn(
                'h-10 gap-2 rounded-xl px-3 shadow-sm',
                isCompleted &&
                  'border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/10'
              )}
            >
              <CheckCircle2 className="h-4 w-4" />

              <span className="hidden font-semibold sm:inline">
                {isCompleted
                  ? 'Completed'
                  : 'Complete'}
              </span>
            </Button>
          )}
        </div>
      </header>

      {/* ======================================= */}
      {/* MAIN                                  */}
      {/* ======================================= */}

      <main className="mx-auto w-full max-w-[1680px] px-4 pb-10 pt-5 lg:px-7 lg:pt-7">
        <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1fr)_390px]">
          {/* =================================== */}
          {/* LEFT — LEARNING AREA                */}
          {/* =================================== */}

          <section className="min-w-0 space-y-6">
            {/* ================================= */}
            {/* VIDEO                              */}
            {/* ================================= */}

            <Card className="group relative overflow-hidden rounded-[1.5rem] border-border/40 bg-black shadow-2xl shadow-black/10">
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
                  <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                    <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-[1.5rem] border border-white/10 bg-white/[0.06]">
                      <Video className="h-9 w-9 text-white/50" />
                    </div>

                    <p className="text-base font-semibold text-white">
                      No video available
                    </p>

                    <p className="mt-1.5 max-w-sm text-sm leading-6 text-white/45">
                      Continue with the lesson
                      material below.
                    </p>
                  </div>
                )}

                {/* Video overlay */}
                {lesson.video_url && (
                  <>
                    {/* Top gradient */}
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    {/* Bottom controls */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-4 pt-16 opacity-0 transition-all duration-300 group-hover:opacity-100 group-focus-within:opacity-100 sm:p-5 sm:pt-20">
                      {/* Progress */}
                      <input
                        type="range"
                        min={0}
                        max={duration || 1}
                        value={currentTime}
                        onChange={handleSeek}
                        aria-label="Video progress"
                        className="mb-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-primary"
                      />

                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={
                            handlePlayPause
                          }
                          className="h-10 w-10 rounded-full text-white hover:bg-white/10"
                        >
                          {isPlaying ? (
                            <Pause className="h-5 w-5" />
                          ) : (
                            <Play className="h-5 w-5 fill-current" />
                          )}
                        </Button>

                        <div className="flex items-center gap-1.5 font-mono text-[11px] text-white/80">
                          <span>
                            {formatTime(
                              currentTime
                            )}
                          </span>

                          <span className="text-white/30">
                            /
                          </span>

                          <span>
                            {formatTime(
                              duration
                            )}
                          </span>
                        </div>

                        <div className="ml-auto flex items-center gap-0.5">
                          {/* Volume */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={
                              toggleMute
                            }
                            className="h-10 w-10 rounded-full text-white hover:bg-white/10"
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
                                className="h-10 w-10 rounded-full text-white hover:bg-white/10"
                              >
                                <Settings className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                              align="end"
                              className="w-44 rounded-xl"
                            >
                              <DropdownMenuLabel className="text-xs">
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
                                (rate) => (
                                  <DropdownMenuItem
                                    key={rate}
                                    onClick={() =>
                                      handlePlaybackRate(
                                        rate
                                      )
                                    }
                                    className="rounded-lg"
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
                            className="h-10 w-10 rounded-full text-white hover:bg-white/10"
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
                  </>
                )}
              </div>
            </Card>

            {/* ================================= */}
            {/* LESSON HERO INFO                  */}
            {/* ================================= */}

            <Card className="overflow-hidden rounded-[1.5rem] border-border/40 bg-card/60 backdrop-blur-xl">
              <div className="p-5 sm:p-7">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className="rounded-lg border-border/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
                      >
                        Lesson {currentIndex + 1}
                      </Badge>

                      {lesson.is_free_preview && (
                        <Badge className="rounded-lg bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary hover:bg-primary/10">
                          Free Preview
                        </Badge>
                      )}

                      {isCompleted && (
                        <Badge className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-500 hover:bg-emerald-500/10">
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                          Completed
                        </Badge>
                      )}
                    </div>

                    <h1 className="max-w-4xl text-2xl font-bold tracking-tight sm:text-3xl lg:text-[2rem]">
                      {lesson.title}
                    </h1>

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm text-muted-foreground">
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
                    <div className="shrink-0 rounded-2xl border border-border/40 bg-muted/20 px-5 py-4 lg:min-w-[145px] lg:text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Lesson progress
                      </p>

                      <p className="mt-1 text-2xl font-bold tracking-tight">
                        {progress?.progress_percentage ?? 0}
                        <span className="text-sm text-muted-foreground">
                          %
                        </span>
                      </p>
                    </div>
                  )}
                </div>

                {enrollment && (
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between text-[10px]">
                      <span className="font-medium uppercase tracking-wider text-muted-foreground">
                        Current lesson
                      </span>

                      <span className="font-semibold">
                        {progress?.progress_percentage ?? 0}%
                      </span>
                    </div>

                    <Progress
                      value={
                        progress?.progress_percentage ?? 0
                      }
                      className="h-2"
                    />
                  </div>
                )}
              </div>
            </Card>

            {/* ================================= */}
            {/* LESSON CONTENT                     */}
            {/* ================================= */}

            <Card className="overflow-hidden rounded-[1.5rem] border-border/40 bg-card/60 backdrop-blur-xl">
              <div className="border-b border-border/40 bg-muted/[0.08] px-5 py-5 sm:px-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/10">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>

                  <div>
                    <h2 className="font-semibold tracking-tight">
                      Lesson Overview
                    </h2>

                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Work through the material before
                      continuing to the next lesson.
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                <article className="prose prose-sm max-w-none leading-7 dark:prose-invert sm:prose-base sm:leading-8">
                  {lesson.content ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html:
                          lesson.content,
                      }}
                    />
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border/50 bg-muted/10 p-8 text-center">
                      <FileText className="mx-auto h-8 w-8 text-muted-foreground/40" />

                      <p className="mt-3 text-sm font-medium">
                        No lesson content available
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        This lesson does not have additional
                        written material yet.
                      </p>
                    </div>
                  )}
                </article>
              </div>
            </Card>

            {/* ================================= */}
            {/* NOTES                              */}
            {/* ================================= */}

            <Card className="overflow-hidden rounded-[1.5rem] border-border/40 bg-card/60 backdrop-blur-xl">
              <button
                type="button"
                onClick={() =>
                  setIsNotesOpen(
                    (value) => !value
                  )
                }
                className="flex w-full items-center justify-between p-5 text-left transition-colors hover:bg-muted/[0.04] sm:p-6"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/10">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>

                  <div>
                    <p className="font-semibold tracking-tight">
                      My Notes
                    </p>

                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Save your thoughts for this lesson
                    </p>
                  </div>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted/40">
                  {isNotesOpen ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </button>

              {isNotesOpen && (
                <div className="border-t border-border/40 p-5 sm:p-6">
                  <Textarea
                    value={notes}
                    onChange={(event) =>
                      setNotes(
                        event.target.value
                      )
                    }
                    placeholder="Write something you want to remember from this lesson..."
                    className="min-h-[150px] resize-none rounded-2xl border-border/40 bg-muted/20 px-4 py-3 leading-6"
                  />

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="hidden text-xs text-muted-foreground sm:block">
                      Notes are currently saved for this session.
                    </p>

                    <Button
                      className="ml-auto gap-2 rounded-xl"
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
                className="group h-auto min-h-[92px] justify-start rounded-[1.25rem] border-border/50 bg-card/40 p-4 text-left hover:bg-card sm:p-5"
              >
                <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted/60 transition-colors group-hover:bg-muted">
                  <ChevronLeft className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Previous lesson
                  </p>

                  <p className="mt-1.5 truncate text-sm font-semibold">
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
                className="group h-auto min-h-[92px] justify-end rounded-[1.25rem] p-4 text-right shadow-sm sm:p-5"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider opacity-70">
                    Next lesson
                  </p>

                  <p className="mt-1.5 truncate text-sm font-semibold">
                    {next?.title ||
                      'Course completed'}
                  </p>
                </div>

                <div className="ml-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Button>
            </div>
          </section>

          {/* =================================== */}
          {/* RIGHT — COURSE CONTENT              */}
          {/* =================================== */}

          <aside className="min-w-0">
            <Card className="overflow-hidden rounded-[1.5rem] border-border/40 bg-card/70 shadow-sm backdrop-blur-xl xl:sticky xl:top-[92px]">
              {/* Sidebar header */}
              <div className="border-b border-border/40 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />

                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                        Learning path
                      </span>
                    </div>

                    <h2 className="text-lg font-bold tracking-tight">
                      Course Content
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {completedCount} of {navigation.length}{' '}
                      lessons completed
                    </p>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/10">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      Your progress
                    </span>

                    <span className="text-xs font-bold">
                      {courseProgress}%
                    </span>
                  </div>

                  <Progress
                    value={courseProgress}
                    className="h-2"
                  />
                </div>
              </div>

              {/* Lessons */}
              <div className="max-h-[calc(100vh-270px)] overflow-y-auto p-3 scrollbar-thin">
                {modules.map(
                  (module) => {
                    const moduleCompleted =
                      module.lessons.filter(
                        (item) =>
                          item.is_completed
                      ).length;

                    const moduleProgress =
                      module.lessons.length
                        ? Math.round(
                            (moduleCompleted /
                              module.lessons.length) *
                              100
                          )
                        : 0;

                    return (
                      <div
                        key={
                          module.moduleId
                        }
                        className="mb-6 last:mb-0"
                      >
                        {/* Module heading */}
                        <div className="mb-2 px-2">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
                                Module{' '}
                                {
                                  module.moduleOrder
                                }
                              </p>

                              <p className="mt-1 truncate text-xs font-bold">
                                {
                                  module.moduleTitle
                                }
                              </p>
                            </div>

                            <div className="shrink-0 text-right">
                              <p className="text-[10px] font-semibold">
                                {
                                  moduleCompleted
                                }
                                /
                                {
                                  module.lessons
                                    .length
                                }
                              </p>

                              <div className="mt-1 h-1 w-8 overflow-hidden rounded-full bg-muted">
                                <div
                                  className="h-full rounded-full bg-primary transition-all"
                                  style={{
                                    width: `${moduleProgress}%`,
                                  }}
                                />
                              </div>
                            </div>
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
                                    'group relative flex w-full items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-all duration-200',
                                    isActive &&
                                      'bg-primary/[0.08] ring-1 ring-primary/20',
                                    !isActive &&
                                      !isLocked &&
                                      'hover:bg-muted/50',
                                    isLocked &&
                                      'cursor-not-allowed opacity-40'
                                  )}
                                >
                                  {/* Active indicator */}
                                  {isActive && (
                                    <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary" />
                                  )}

                                  {/* Icon */}
                                  <div
                                    className={cn(
                                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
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
                                      <span className="text-[10px] font-bold text-muted-foreground">
                                        {
                                          item.order_number
                                        }
                                      </span>
                                    )}
                                  </div>

                                  {/* Title */}
                                  <span
                                    className={cn(
                                      'min-w-0 flex-1 truncate text-xs leading-5',
                                      isActive
                                        ? 'font-bold text-primary'
                                        : item.is_completed
                                          ? 'font-medium text-foreground/70'
                                          : 'font-medium text-foreground/80'
                                    )}
                                  >
                                    {
                                      item.title
                                    }
                                  </span>

                                  {/* Active dot */}
                                  {isActive && (
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.1)]" />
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
                  <div className="rounded-2xl border border-dashed border-border/50 bg-muted/10 px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-muted/50">
                      <BookOpen className="h-5 w-5 text-muted-foreground/50" />
                    </div>

                    <p className="mt-4 text-sm font-semibold">
                      No lessons found
                    </p>

                    <p className="mx-auto mt-1.5 max-w-[220px] text-xs leading-5 text-muted-foreground">
                      Course content is currently
                      unavailable.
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
        <DialogContent className="overflow-hidden rounded-[1.75rem] border-border/40 bg-card/95 p-0 shadow-2xl backdrop-blur-2xl sm:max-w-md">
          <div className="p-6 sm:p-7">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3 text-xl font-bold tracking-tight">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                </div>

                {isCompleted
                  ? 'Lesson Completed'
                  : 'Complete Lesson'}
              </DialogTitle>

              <DialogDescription className="pt-1 leading-6">
                {isCompleted
                  ? 'Great work! This lesson has been added to your course progress.'
                  : 'You are ready to mark this lesson as complete and continue your learning journey.'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-5">
              {/* Lesson */}
              <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="min-w-0">
                    <p className="font-semibold leading-5">
                      {lesson.title}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {moduleInfo?.title}
                    </p>
                  </div>
                </div>
              </div>

              {!isCompleted && (
                <div className="rounded-2xl border border-primary/20 bg-primary/[0.05] p-4">
                  <div className="flex items-start gap-3">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

                    <p className="text-sm leading-6 text-muted-foreground">
                      Marking this lesson complete
                      will update your overall course
                      progress.
                    </p>
                  </div>
                </div>
              )}

              {isCompleted &&
                next && (
                  <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Up next
                    </p>

                    <p className="mt-1.5 text-sm font-semibold">
                      {next.title}
                    </p>
                  </div>
                )}
            </div>

            <DialogFooter className="gap-2 sm:justify-end">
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
          </div>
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
      <header className="border-b border-border/40 bg-background/80">
        <div className="mx-auto flex h-[68px] max-w-[1680px] items-center gap-3 px-4 lg:px-7">
          <Skeleton className="h-10 w-10 rounded-xl" />

          <Separator
            orientation="vertical"
            className="hidden h-7 sm:block"
          />

          <div className="flex-1">
            <Skeleton className="h-4 w-48 rounded-md" />
            <Skeleton className="mt-1.5 h-3 w-32 rounded-md" />
          </div>

          <Skeleton className="hidden h-9 w-44 rounded-xl lg:block" />

          <Skeleton className="hidden h-9 w-16 rounded-xl sm:block" />

          <Skeleton className="h-10 w-24 rounded-xl" />
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-[1680px] px-4 pb-10 pt-5 lg:px-7 lg:pt-7">
        <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1fr)_390px]">
          {/* Left */}
          <div className="space-y-6">
            <Skeleton className="aspect-video w-full rounded-[1.5rem]" />

            <Skeleton className="h-48 w-full rounded-[1.5rem]" />

            <Skeleton className="h-[430px] w-full rounded-[1.5rem]" />

            <Skeleton className="h-24 w-full rounded-[1.5rem]" />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Skeleton className="h-24 rounded-[1.25rem]" />
              <Skeleton className="h-24 rounded-[1.25rem]" />
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <Skeleton className="h-[700px] w-full rounded-[1.5rem]" />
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