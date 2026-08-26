'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  Play,
  Receipt,
  RefreshCw,
  RotateCcw,
  Star,
  Target,
  Timer,
  Trophy,
  Users,
  X,
  XCircle,
  Zap,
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

interface Course {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  content: string | null;
  thumbnail_url: string | null;
  cover_image_url: string | null;
  category: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimated_duration: number;
  is_free: boolean;
  price: number;
  currency: string;
  is_featured: boolean;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  lessons_count: number;
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  instructor: string | null;
  instructor_avatar: string | null;
  instructor_bio: string | null;
  lemon_squeezy_variant_id: string | null;
  lemon_squeezy_product_id: string | null;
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
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid: number;
}

interface Purchase {
  id: string;
  user_id: string;
  product_id: string;
  product_price_id: string;
  amount: number;
  currency: string;
  payment_provider: string;
  transaction_reference: string;
  status:
    | 'pending'
    | 'completed'
    | 'failed'
    | 'refunded'
    | 'disputed';
  metadata: any;
  created_at: string;
  updated_at: string;
}

interface LessonProgress {
  is_completed: boolean;
  progress_percentage: number;
  watch_time_seconds: number;
  last_position: number;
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
  progress: LessonProgress | null;
}

interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order_number: number;
  created_at: string;
  updated_at: string;
  lessons: Lesson[];
  progress: {
    total: number;
    completed: number;
    percentage: number;
  };
}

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
  is_paid: boolean;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  attempt_count: number;
  passed: boolean;
  best_score: number | null;
}

interface Stats {
  total_lessons: number;
  completed_lessons: number;
  progress: number;
  total_duration: number;
  completed_duration: number;
  assessments_count: number;
  assessments_passed: number;
  days_remaining: number | null;
}

// ============================================================
// CONSTANTS
// ============================================================

const DIFFICULTY_CONFIG = {
  beginner: {
    label: 'Beginner',
    icon: '🌱',
    className:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  intermediate: {
    label: 'Intermediate',
    icon: '🌿',
    className:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  advanced: {
    label: 'Advanced',
    icon: '🚀',
    className: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },
  expert: {
    label: 'Expert',
    icon: '🏆',
    className:
      'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
};

const STATUS_CONFIG = {
  active: {
    label: 'In Progress',
    icon: Play,
    className:
      'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    className:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  paused: {
    label: 'Paused',
    icon: Clock,
    className:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  dropped: {
    label: 'Dropped',
    icon: X,
    className:
      'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },
  expired: {
    label: 'Expired',
    icon: Clock,
    className:
      'bg-muted text-muted-foreground border-border',
  },
};

const PAYMENT_CONFIG = {
  paid: {
    label: 'Paid',
    icon: CheckCircle2,
    className:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  pending: {
    label: 'Pending',
    icon: Clock,
    className:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  failed: {
    label: 'Failed',
    icon: XCircle,
    className:
      'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },
  refunded: {
    label: 'Refunded',
    icon: RefreshCw,
    className:
      'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
};

const ASSESSMENT_CONFIG = {
  practice: {
    label: 'Practice',
    className:
      'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  course: {
    label: 'Course',
    className:
      'bg-primary/10 text-primary border-primary/20',
  },
  professional: {
    label: 'Professional',
    className:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  certification: {
    label: 'Certification',
    className:
      'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
};

// ============================================================
// UTILITIES
// ============================================================

const formatCurrency = (
  amount: number,
  currency = 'USD',
): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
};

const formatDate = (dateString: string | null) => {
  if (!dateString) return 'N/A';

  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatDateTime = (dateString: string | null) => {
  if (!dateString) return 'N/A';

  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getDaysRemaining = (
  dateString: string | null,
): number | null => {
  if (!dateString) return null;

  return Math.ceil(
    (new Date(dateString).getTime() - Date.now()) /
      (1000 * 60 * 60 * 24),
  );
};

const getInitials = (name: string | null) => {
  if (!name) return '?';

  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const formatMinutes = (minutes: number) => {
  if (!minutes || minutes <= 0) return '0 min';

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0 && mins > 0) {
    return `${hours}h ${mins}m`;
  }

  if (hours > 0) {
    return `${hours}h`;
  }

  return `${mins}m`;
};

// ============================================================
// MAIN CONTENT
// ============================================================

function MyCourseDetailContent() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = useMemo(() => createClient(), []);

  const courseId = params?.courseId as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] =
    useState<Enrollment | null>(null);
  const [purchase, setPurchase] =
    useState<Purchase | null>(null);

  const [modules, setModules] = useState<Module[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>(
    [],
  );

  const [stats, setStats] = useState<Stats | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isUnenrolling, setIsUnenrolling] = useState(false);

  const [expandedModules, setExpandedModules] =
    useState<Set<string>>(new Set());

  const [showUnenrollDialog, setShowUnenrollDialog] =
    useState(false);

  const [showReceiptDialog, setShowReceiptDialog] =
    useState(false);

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  // ============================================================
  // FETCH - ✅ FIXED: Simplified with separate queries
  // ============================================================

  const fetchCourseDetail = useCallback(async () => {
    if (!courseId || !user) {
      return;
    }

    setIsLoading(true);

    try {
      // --------------------------------------------------------
      // 1. COURSE
      // --------------------------------------------------------

      const {
        data: courseData,
        error: courseError,
      } = await supabase
        .from('academy_courses')
        .select('*')
        .eq('id', courseId)
        .single();

      if (courseError || !courseData) {
        addError('Course not found');
        router.push('/dashboard/academy/courses');
        return;
      }

      if (!isMounted.current) return;
      setCourse(courseData);

      // --------------------------------------------------------
      // 2. ENROLLMENT
      // --------------------------------------------------------

      const {
        data: enrollmentData,
        error: enrollmentError,
      } = await supabase
        .from('academy_course_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .maybeSingle();

      if (enrollmentError || !enrollmentData) {
        addError(
          'You are not enrolled in this course',
        );
        router.push('/dashboard/academy/courses');
        return;
      }

      if (!isMounted.current) return;
      setEnrollment(enrollmentData);

      // --------------------------------------------------------
      // 3. PURCHASE
      // --------------------------------------------------------

      const {
        data: purchaseData,
        error: purchaseError,
      } = await supabase
        .from('academy_purchases')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', courseId)
        .eq('status', 'completed')
        .maybeSingle();

      if (
        !purchaseError &&
        purchaseData &&
        isMounted.current
      ) {
        setPurchase(purchaseData);
      }

      // --------------------------------------------------------
      // 4. MODULES + LESSONS
      // --------------------------------------------------------

      const {
        data: modulesData,
        error: modulesError,
      } = await supabase
        .from('academy_modules')
        .select(`
          *,
          academy_lessons (
            *,
            academy_lesson_progress!left (
              is_completed,
              progress_percentage,
              watch_time_seconds,
              last_position
            )
          )
        `)
        .eq('course_id', courseId)
        .order('order_number', {
          ascending: true,
        });

      if (modulesError) {
        console.error('Modules error:', modulesError);
      }

      const processedModules: Module[] =
        (modulesData ?? []).map((module: any) => {
          const lessons: Lesson[] = (
            module.academy_lessons ?? []
          ).map((lesson: any) => {
            const progress =
              lesson.academy_lesson_progress?.[0] ??
              null;

            return {
              ...lesson,
              progress,
            };
          });

          const completedLessons =
            lessons.filter(
              (lesson) =>
                lesson.progress?.is_completed === true,
            ).length;

          const totalLessons = lessons.length;

          return {
            ...module,
            lessons,
            progress: {
              total: totalLessons,
              completed: completedLessons,
              percentage:
                totalLessons > 0
                  ? Math.round(
                      (completedLessons /
                        totalLessons) *
                        100,
                    )
                  : 0,
            },
          };
        });

      if (!isMounted.current) return;
      setModules(processedModules);

      // --------------------------------------------------------
      // 5. AUTO EXPAND FIRST INCOMPLETE MODULE
      // --------------------------------------------------------

      const firstIncompleteModule =
        processedModules.find(
          (module) =>
            module.progress.completed <
            module.progress.total,
        );

      const moduleToOpen =
        firstIncompleteModule ??
        processedModules[0];

      if (moduleToOpen) {
        setExpandedModules(
          new Set([moduleToOpen.id]),
        );
      }

      // --------------------------------------------------------
      // 6. ASSESSMENTS - ✅ FIXED: Simplified
      // --------------------------------------------------------

      const {
        data: assessmentsData,
        error: assessmentsError,
      } = await supabase
        .from('academy_exams')
        .select('*')
        .eq('course_id', courseId)
        .eq('status', 'published')
        .order('created_at', {
          ascending: false,
        });

      if (assessmentsError) {
        console.error('Assessments error:', assessmentsError);
      }

      // ✅ Process assessments with attempts separately
      let processedAssessments: Assessment[] = [];

      if (assessmentsData && isMounted.current) {
        for (const exam of assessmentsData) {
          const { data: attemptsData } = await supabase
            .from('academy_exam_attempts')
            .select(`
              id,
              status,
              academy_assessment_results!left (
                percentage,
                passed
              )
            `)
            .eq('exam_id', exam.id)
            .eq('user_id', user.id);

          const attempts = attemptsData ?? [];

          const passedAttempt = attempts.find(
            (attempt: any) =>
              attempt.academy_assessment_results?.[0]
                ?.passed === true,
          );

          const bestScore = attempts
            .filter(
              (attempt: any) =>
                attempt.academy_assessment_results?.[0],
            )
            .reduce(
              (
                best: number | null,
                attempt: any,
              ) => {
                const score =
                  attempt
                    .academy_assessment_results?.[0]
                    ?.percentage ?? 0;

                return best === null ||
                  score > best
                  ? score
                  : best;
              },
              null,
            );

          processedAssessments.push({
            ...exam,
            attempt_count: attempts.length,
            passed: Boolean(passedAttempt),
            best_score: bestScore,
          });
        }

        setAssessments(processedAssessments);
      }

      // --------------------------------------------------------
      // 7. STATS
      // --------------------------------------------------------

      const totalLessons =
        processedModules.reduce(
          (total, module) =>
            total + module.lessons.length,
          0,
        );

      const completedLessons =
        processedModules.reduce(
          (total, module) =>
            total + module.progress.completed,
          0,
        );

      const totalDuration =
        processedModules.reduce(
          (total, module) =>
            total +
            module.lessons.reduce(
              (sum, lesson) =>
                sum + (lesson.duration || 0),
              0,
            ),
          0,
        );

      const completedDuration =
        processedModules.reduce(
          (total, module) =>
            total +
            module.lessons.reduce(
              (sum, lesson) =>
                lesson.progress?.is_completed
                  ? sum +
                    (lesson.duration || 0)
                  : sum,
              0,
            ),
          0,
        );

      const progress =
        totalLessons > 0
          ? Math.round(
              (completedLessons /
                totalLessons) *
                100,
            )
          : 0;

      const daysRemaining =
        getDaysRemaining(
          enrollmentData.expires_at,
        );

      const assessmentsCount =
        processedAssessments?.length ?? 0;

      const assessmentsPassed =
        processedAssessments?.filter(
          (exam) => exam.passed,
        ).length ?? 0;

      if (isMounted.current) {
        setStats({
          total_lessons: totalLessons,
          completed_lessons: completedLessons,
          progress,
          total_duration: totalDuration,
          completed_duration: completedDuration,
          assessments_count: assessmentsCount,
          assessments_passed: assessmentsPassed,
          days_remaining: daysRemaining,
        });
      }
    } catch (error) {
      console.error(
        'Error fetching course detail:',
        error,
      );

      if (isMounted.current) {
        addError(
          'Failed to load course details',
        );
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [
    addError,
    courseId,
    router,
    supabase,
    user,
  ]);

  useEffect(() => {
    void fetchCourseDetail();
  }, [fetchCourseDetail]);

  // ============================================================
  // ACTIONS
  // ============================================================

  const toggleModule = (moduleId: string) => {
    setExpandedModules((previous) => {
      const next = new Set(previous);

      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }

      return next;
    });
  };

  const expandAllModules = () => {
    setExpandedModules(
      new Set(modules.map((module) => module.id)),
    );
  };

  const collapseAllModules = () => {
    setExpandedModules(new Set());
  };

  const handleContinueLesson = (
    lessonId: string,
  ) => {
    if (!course) return;

    router.push(
      `/academy/courses/${course.slug}/learn/${lessonId}`,
    );
  };

  const handleStartAssessment = (
    assessmentId: string,
  ) => {
    router.push(
      `/academy/assessments/${assessmentId}`,
    );
  };

  const getNextLesson = (): Lesson | null => {
    for (const module of modules) {
      const incomplete = module.lessons.find(
        (lesson) =>
          !lesson.progress?.is_completed,
      );

      if (incomplete) {
        return incomplete;
      }
    }

    return modules[0]?.lessons[0] ?? null;
  };

  const handleContinueLearning = () => {
    const lesson = getNextLesson();

    if (lesson) {
      handleContinueLesson(lesson.id);
    }
  };

  const handleUnenroll = async () => {
    if (!enrollment) return;

    setIsUnenrolling(true);

    try {
      const { error } = await supabase
        .from('academy_course_enrollments')
        .update({
          status: 'dropped',
        })
        .eq('id', enrollment.id);

      if (error) {
        throw error;
      }

      addSuccess(
        'You have been unenrolled from the course',
      );

      setShowUnenrollDialog(false);

      await fetchCourseDetail();
    } catch (error) {
      console.error(
        'Error unenrolling:',
        error,
      );

      addError(
        'Failed to unenroll from course',
      );
    } finally {
      setIsUnenrolling(false);
    }
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (isLoading) {
    return <MyCourseDetailSkeleton />;
  }

  // ============================================================
  // EMPTY
  // ============================================================

  if (!course || !enrollment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-border/50 bg-muted/20">
            <BookOpen className="h-9 w-9 text-muted-foreground/50" />
          </div>

          <h2 className="text-2xl font-bold tracking-tight">
            Course Not Found
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            You are not enrolled in this course or
            the course is no longer available.
          </p>

          <Button
            onClick={() =>
              router.push(
                '/dashboard/academy/courses',
              )
            }
            className="mt-6 rounded-xl gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Courses
          </Button>
        </div>
      </div>
    );
  }

  // ============================================================
  // DERIVED DATA
  // ============================================================

  const difficulty =
    DIFFICULTY_CONFIG[course.difficulty] ??
    DIFFICULTY_CONFIG.beginner;

  const status =
    STATUS_CONFIG[enrollment.status] ??
    STATUS_CONFIG.active;

  const payment =
    PAYMENT_CONFIG[
      enrollment.payment_status
    ] ?? PAYMENT_CONFIG.pending;

  const totalLessons =
    stats?.total_lessons ?? 0;

  const completedLessons =
    stats?.completed_lessons ?? 0;

  const progress =
    stats?.progress ??
    enrollment.progress ??
    0;

  const assessmentsCount =
    stats?.assessments_count ?? 0;

  const assessmentsPassed =
    stats?.assessments_passed ?? 0;

  const daysRemaining =
    stats?.days_remaining ?? null;

  const isPaid =
    !course.is_free &&
    course.price > 0;

  const hasPaid =
    enrollment.payment_status === 'paid' &&
    enrollment.amount_paid > 0;

  const nextLesson =
    getNextLesson();

  const allCompleted =
    totalLessons > 0 &&
    completedLessons >= totalLessons;

  const statusIcon = status.icon;
  const paymentIcon = payment.icon;

  const imageUrl =
    course.cover_image_url ||
    course.thumbnail_url ||
    '';

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-background">
      {/* ====================================================== */}
      {/* BACKGROUND */}
      {/* ====================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-100 w-150 -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]" />

        <div className="absolute top-[45%] -right-30 h-100 w-100 rounded-full bg-blue-500/5 blur-[100px]" />

        <div className="absolute bottom-0 -left-30 h-100 w-100 rounded-full bg-purple-500/5 blur-[100px]" />
      </div>

      {/* ====================================================== */}
      {/* TOP NAV */}
      {/* ====================================================== */}

      <header className="sticky top-0 z-40 border-b border-border/40 bg-background/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/dashboard/academy/courses">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-xl"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>

            <Separator
              orientation="vertical"
              className="h-6"
            />

            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Academy
              </p>

              <h1 className="truncate text-sm font-semibold sm:text-base">
                {course.title}
              </h1>
            </div>
          </div>

          <Badge
            variant="outline"
            className={cn(
              'shrink-0 gap-1.5 rounded-full px-3 py-1',
              status.className,
            )}
          >
            {(() => {
              const Icon = statusIcon;

              return (
                <Icon className="h-3 w-3" />
              );
            })()}

            {status.label}
          </Badge>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:pt-8">
        {/* ==================================================== */}
        {/* COURSE HERO */}
        {/* ==================================================== */}

        <section className="relative overflow-hidden rounded-3xl border border-border/50 bg-card/70 shadow-sm backdrop-blur-xl">
          <div className="absolute inset-0 bg-linear-to-br from-primary/[0.07] via-transparent to-blue-500/[0.04]" />

          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="grid gap-7 lg:grid-cols-[240px_minmax(0,1fr)]">
              {/* IMAGE */}

              <div className="relative aspect-video overflow-hidden rounded-2xl border border-border/40 bg-muted/30 sm:aspect-square lg:h-60 lg:w-60">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={course.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 240px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary/15 to-primary/5">
                    <GraduationCap className="h-20 w-20 text-primary/30" />
                  </div>
                )}

                <div className="absolute inset-x-3 bottom-3">
                  <Badge
                    className={cn(
                      'rounded-full border backdrop-blur-md',
                      difficulty.className,
                    )}
                  >
                    {difficulty.icon} {difficulty.label}
                  </Badge>
                </div>
              </div>

              {/* INFO */}

              <div className="flex min-w-0 flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  {course.category && (
                    <Badge
                      variant="outline"
                      className="rounded-full bg-background/60 text-xs"
                    >
                      {course.category}
                    </Badge>
                  )}

                  {course.is_featured && (
                    <Badge className="rounded-full border-0 bg-amber-500/10 text-amber-500">
                      <Star className="mr-1 h-3 w-3 fill-current" />
                      Featured
                    </Badge>
                  )}

                  {hasPaid && (
                    <Badge className="rounded-full border-0 bg-emerald-500/10 text-emerald-500">
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                      Purchased
                    </Badge>
                  )}
                </div>

                <h2 className="mt-3 max-w-3xl text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                  {course.title}
                </h2>

                <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
                  {course.short_description ||
                    course.description ||
                    'Continue your learning journey with this Academy course.'}
                </p>

                {/* META */}

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-xs text-muted-foreground sm:text-sm">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4" />
                    {totalLessons} lessons
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {formatMinutes(
                      course.estimated_duration || 0,
                    )}
                  </span>

                  {course.rating > 0 && (
                    <span className="flex items-center gap-1.5 text-amber-500">
                      <Star className="h-4 w-4 fill-current" />
                      {course.rating.toFixed(1)}

                      {course.reviews_count > 0 && (
                        <span className="text-muted-foreground">
                          ({course.reviews_count})
                        </span>
                      )}
                    </span>
                  )}

                  {course.enrolled_count > 0 && (
                    <span className="flex items-center gap-1.5">
                      <Users className="h-4 w-4" />
                      {course.enrolled_count.toLocaleString()} students
                    </span>
                  )}
                </div>

                {/* INSTRUCTOR */}

                {course.instructor && (
                  <div className="mt-5 flex items-center gap-3">
                    {course.instructor_avatar ? (
                      <Image
                        src={
                          course.instructor_avatar
                        }
                        alt={course.instructor}
                        width={36}
                        height={36}
                        className="h-9 w-9 rounded-full object-cover ring-2 ring-background"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary ring-2 ring-background">
                        {getInitials(
                          course.instructor,
                        )}
                      </div>
                    )}

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Instructor
                      </p>

                      <p className="text-sm font-medium">
                        {course.instructor}
                      </p>
                    </div>
                  </div>
                )}

                {/* PROGRESS */}

                <div className="mt-7 max-w-3xl">
                  <div className="mb-2 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Your progress
                      </p>

                      <p className="mt-0.5 text-2xl font-bold">
                        {progress}%
                      </p>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      {completedLessons} of{' '}
                      {totalLessons} lessons
                    </p>
                  </div>

                  <Progress
                    value={progress}
                    className="h-2.5 bg-muted/50"
                  />
                </div>

                {/* ACTIONS */}

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  {!allCompleted &&
                    nextLesson && (
                      <Button
                        onClick={
                          handleContinueLearning
                        }
                        className="h-11 rounded-xl px-5 gap-2 shadow-lg shadow-primary/10"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        Continue Learning
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    )}

                  {allCompleted && (
                    <Button
                      onClick={() => {
                        const assessment =
                          assessments.find(
                            (item) =>
                              !item.passed,
                          );

                        if (assessment) {
                          handleStartAssessment(
                            assessment.id,
                          );
                        }
                      }}
                      className="h-11 rounded-xl px-5 gap-2"
                    >
                      <Trophy className="h-4 w-4" />
                      Take Final Assessment
                    </Button>
                  )}

                  {course.description && (
                    <Link
                      href={`/academy/courses/${course.slug}`}
                    >
                      <Button
                        variant="outline"
                        className="h-11 w-full rounded-xl gap-2 sm:w-auto"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Course Overview
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================== */}
        {/* EXPIRATION NOTICE */}
        {/* ==================================================== */}

        {enrollment.expires_at && (
          <div
            className={cn(
              'mt-5 flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between',
              daysRemaining !== null &&
                daysRemaining <= 7
                ? 'border-amber-500/20 bg-amber-500/5'
                : 'border-border/40 bg-card/50',
            )}
          >
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-muted/40 p-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
              </div>

              <div>
                <p className="text-sm font-medium">
                  Course access
                </p>

                <p className="text-xs text-muted-foreground">
                  Expires on{' '}
                  {formatDate(
                    enrollment.expires_at,
                  )}
                </p>
              </div>
            </div>

            {daysRemaining !== null && (
              <Badge
                variant="outline"
                className={cn(
                  'w-fit rounded-full',
                  daysRemaining <= 7 &&
                    daysRemaining > 0
                    ? 'border-amber-500/20 bg-amber-500/10 text-amber-500'
                    : daysRemaining <= 0
                      ? 'border-rose-500/20 bg-rose-500/10 text-rose-500'
                      : '',
                )}
              >
                {daysRemaining <= 0
                  ? 'Access expired'
                  : `${daysRemaining} days remaining`}
              </Badge>
            )}
          </div>
        )}

        {/* ==================================================== */}
        {/* LEARNING STATS */}
        {/* ==================================================== */}

        <section className="mt-6">
          <div className="mb-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">
              Your Learning
            </p>

            <h3 className="mt-1 text-xl font-bold tracking-tight">
              Course progress
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <LearningStat
              icon={Zap}
              label="Progress"
              value={`${progress}%`}
              description="Overall completion"
              className="text-primary"
              progress={progress}
            />

            <LearningStat
              icon={BookOpen}
              label="Lessons"
              value={`${completedLessons}/${totalLessons}`}
              description="Lessons completed"
              className="text-emerald-500"
              progress={
                totalLessons
                  ? (completedLessons /
                      totalLessons) *
                    100
                  : 0
              }
            />

            <LearningStat
              icon={Target}
              label="Assessments"
              value={`${assessmentsPassed}/${assessmentsCount}`}
              description="Assessments passed"
              className="text-amber-500"
              progress={
                assessmentsCount
                  ? (assessmentsPassed /
                      assessmentsCount) *
                    100
                  : 0
              }
            />

            <LearningStat
              icon={Timer}
              label="Time left"
              value={
                daysRemaining !== null
                  ? `${Math.max(
                      0,
                      daysRemaining,
                    )}d`
                  : '—'
              }
              description={
                daysRemaining !== null
                  ? 'Course access'
                  : 'No expiry'
              }
              className={
                daysRemaining !== null &&
                daysRemaining <= 7
                  ? 'text-rose-500'
                  : 'text-blue-500'
              }
              progress={
                daysRemaining !== null
                  ? Math.min(
                      100,
                      Math.max(
                        0,
                        (daysRemaining /
                          30) *
                          100,
                      ),
                    )
                  : 100
              }
            />
          </div>
        </section>

        {/* ==================================================== */}
        {/* MAIN WORKSPACE */}
        {/* ==================================================== */}

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* ================================================== */}
          {/* LEFT */}
          {/* ================================================== */}

          <div className="min-w-0 space-y-6">
            {/* ------------------------------------------------ */}
            {/* CURRICULUM */}
            {/* ------------------------------------------------ */}

            <Card className="overflow-hidden rounded-3xl border-border/50 bg-card/60 backdrop-blur-xl">
              <div className="border-b border-border/40 p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
                      Curriculum
                    </p>

                    <h3 className="mt-1 text-xl font-bold">
                      Course Content
                    </h3>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Work through each module at
                      your own pace.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={
                        expandAllModules
                      }
                      className="rounded-xl text-xs"
                    >
                      Expand all
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={
                        collapseAllModules
                      }
                      className="rounded-xl text-xs"
                    >
                      Collapse
                    </Button>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-border/30">
                {modules.length > 0 ? (
                  modules.map((module) => (
                    <ModuleRow
                      key={module.id}
                      module={module}
                      isExpanded={expandedModules.has(
                        module.id,
                      )}
                      onToggle={() =>
                        toggleModule(
                          module.id,
                        )
                      }
                      onContinueLesson={
                        handleContinueLesson
                      }
                    />
                  ))
                ) : (
                  <div className="px-6 py-16 text-center">
                    <BookOpen className="mx-auto h-10 w-10 text-muted-foreground/30" />

                    <p className="mt-3 text-sm font-medium">
                      No course content yet
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Lessons will appear here
                      when they are published.
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* ------------------------------------------------ */}
            {/* ASSESSMENTS */}
            {/* ------------------------------------------------ */}

            <Card className="overflow-hidden rounded-3xl border-border/50 bg-card/60 backdrop-blur-xl">
              <div className="border-b border-border/40 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
                      Test Your Knowledge
                    </p>

                    <h3 className="mt-1 text-xl font-bold">
                      Assessments
                    </h3>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Test what you have learned and
                      track your scores.
                    </p>
                  </div>

                  <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 sm:flex">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                {assessments.length > 0 ? (
                  <div className="space-y-3">
                    {assessments.map(
                      (assessment) => (
                        <AssessmentRow
                          key={assessment.id}
                          assessment={
                            assessment
                          }
                          onStart={
                            handleStartAssessment
                          }
                        />
                      ),
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-border/50 bg-muted/10 px-6 py-10 text-center">
                    <Target className="mx-auto h-9 w-9 text-muted-foreground/30" />

                    <p className="mt-3 text-sm font-medium">
                      No assessments yet
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Published assessments
                      for this course will
                      appear here.
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* ================================================== */}
          {/* RIGHT SIDEBAR */}
          {/* ================================================== */}

          <aside className="space-y-5">
            {/* ------------------------------------------------ */}
            {/* NEXT UP */}
            {/* ------------------------------------------------ */}

            <Card className="overflow-hidden rounded-3xl border-primary/20 bg-linear-to-br from-primary/[0.09] via-card/70 to-card/70 backdrop-blur-xl">
              <div className="p-5">
                <div className="flex items-center gap-2">
                  <div className="rounded-xl bg-primary/10 p-2">
                    <Play className="h-4 w-4 text-primary" />
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary">
                      Next Up
                    </p>

                    <p className="text-sm font-semibold">
                      Keep learning
                    </p>
                  </div>
                </div>

                {nextLesson ? (
                  <>
                    <div className="mt-5">
                      <p className="text-xs text-muted-foreground">
                        Continue with
                      </p>

                      <h4 className="mt-1 line-clamp-2 font-semibold">
                        {nextLesson.title}
                      </h4>

                      <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                        {nextLesson.duration >
                          0 && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {
                              nextLesson.duration
                            }{' '}
                            min
                          </span>
                        )}

                        {nextLesson.progress &&
                          nextLesson
                            .progress
                            .progress_percentage >
                            0 && (
                          <span>
                            {
                              nextLesson
                                .progress
                                .progress_percentage
                            }
                            % complete
                          </span>
                        )}
                      </div>
                    </div>

                    <Button
                      onClick={
                        handleContinueLearning
                      }
                      className="mt-5 w-full rounded-xl gap-2"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Continue Lesson
                      <ArrowRight className="ml-auto h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <div className="mt-5">
                    <div className="rounded-2xl bg-emerald-500/10 p-4 text-center">
                      <Trophy className="mx-auto h-8 w-8 text-emerald-500" />

                      <p className="mt-2 text-sm font-semibold">
                        Course completed!
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Great work. Check your
                        assessments for your
                        next achievement.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* ------------------------------------------------ */}
            {/* COURSE SNAPSHOT */}
            {/* ------------------------------------------------ */}

            <Card className="rounded-3xl border-border/50 bg-card/60 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <div className="rounded-xl bg-muted/50 p-2">
                  <Info className="h-4 w-4 text-muted-foreground" />
                </div>

                <h3 className="text-sm font-semibold">
                  Course Information
                </h3>
              </div>

              <div className="mt-5 space-y-4">
                <InfoRow
                  label="Category"
                  value={
                    course.category ||
                    'Uncategorized'
                  }
                />

                <InfoRow
                  label="Difficulty"
                  value={difficulty.label}
                />

                <InfoRow
                  label="Lessons"
                  value={`${totalLessons}`}
                />

                <InfoRow
                  label="Duration"
                  value={formatMinutes(
                    course.estimated_duration ||
                      0,
                  )}
                />

                <InfoRow
                  label="Students"
                  value={course.enrolled_count
                    ? course.enrolled_count.toLocaleString()
                    : '0'}
                />

                <InfoRow
                  label="Enrolled"
                  value={formatDate(
                    enrollment.enrolled_at,
                  )}
                />

                {enrollment.completed_at && (
                  <InfoRow
                    label="Completed"
                    value={formatDate(
                      enrollment.completed_at,
                    )}
                    valueClassName="text-emerald-500"
                  />
                )}
              </div>
            </Card>

            {/* ------------------------------------------------ */}
            {/* PAYMENT */}
            {/* ------------------------------------------------ */}

            <Card className="rounded-3xl border-border/50 bg-card/60 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="rounded-xl bg-muted/50 p-2">
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <h3 className="text-sm font-semibold">
                    Payment
                  </h3>
                </div>

                {(() => {
                  const Icon = paymentIcon;

                  return (
                    <Badge
                      className={cn(
                        'rounded-full text-[10px]',
                        payment.className,
                      )}
                    >
                      <Icon className="mr-1 h-3 w-3" />
                      {payment.label}
                    </Badge>
                  );
                })()}
              </div>

              <div className="mt-5 space-y-4">
                <InfoRow
                  label="Amount"
                  value={
                    enrollment.amount_paid >
                    0
                      ? formatCurrency(
                          enrollment.amount_paid,
                          course.currency,
                        )
                      : isPaid
                        ? formatCurrency(
                            course.price,
                            course.currency,
                          )
                        : 'Free'
                  }
                  valueClassName="font-semibold"
                />

                <InfoRow
                  label="Payment date"
                  value={formatDate(
                    enrollment.enrolled_at,
                  )}
                />

                {purchase?.payment_provider && (
                  <InfoRow
                    label="Provider"
                    value={purchase.payment_provider.replace(
                      '_',
                      ' ',
                    )}
                    capitalize
                  />
                )}

                {purchase?.transaction_reference && (
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Transaction ID
                    </p>

                    <p className="mt-1 break-all font-mono text-[11px]">
                      {
                        purchase.transaction_reference
                      }
                    </p>
                  </div>
                )}

                {isPaid &&
                  !hasPaid && (
                    <div className="flex gap-2 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />

                      <div>
                        <p className="text-xs font-semibold text-amber-500">
                          Payment pending
                        </p>

                        <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                          Complete your payment
                          to unlock all course
                          features.
                        </p>
                      </div>
                    </div>
                  )}

                {purchase && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      setShowReceiptDialog(
                        true,
                      )
                    }
                    className="w-full rounded-xl gap-2"
                  >
                    <Receipt className="h-4 w-4" />
                    View Receipt
                  </Button>
                )}
              </div>
            </Card>

            {/* ------------------------------------------------ */}
            {/* DANGER AREA */}
            {/* ------------------------------------------------ */}

            <div className="rounded-3xl border border-border/40 bg-card/30 p-5">
              <p className="text-xs font-medium text-muted-foreground">
                Course access
              </p>

              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Need to leave this course? Your
                progress will remain associated with
                your enrollment.
              </p>

              <Button
                variant="ghost"
                onClick={() =>
                  setShowUnenrollDialog(
                    true,
                  )
                }
                className="mt-3 w-full rounded-xl text-xs text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
              >
                Unenroll from course
              </Button>
            </div>
          </aside>
        </div>
      </main>

      {/* ====================================================== */}
      {/* UNENROLL DIALOG */}
      {/* ====================================================== */}

      <Dialog
        open={showUnenrollDialog}
        onOpenChange={
          setShowUnenrollDialog
        }
      >
        <DialogContent className="rounded-3xl border-border/50 bg-card/95 backdrop-blur-2xl sm:max-w-md">
          <DialogHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/10">
              <AlertCircle className="h-5 w-5 text-rose-500" />
            </div>

            <DialogTitle>
              Unenroll from course?
            </DialogTitle>

            <DialogDescription>
              Are you sure you want to unenroll
              from &quot;{course.title}&quot;?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-3">
            <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
              <p className="text-sm font-medium">
                What happens next?
              </p>

              <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                <li className="flex gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  Your progress is preserved.
                </li>

                <li className="flex gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  Your certificates remain
                  available.
                </li>

                <li className="flex gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  You can re-enroll later if
                  permitted.
                </li>
              </ul>
            </div>

            {isPaid &&
              hasPaid && (
                <div className="flex gap-2 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />

                  <p className="text-xs leading-5 text-muted-foreground">
                    Unenrolling from a paid course
                    does not automatically issue a
                    refund. Contact support for
                    refund requests.
                  </p>
                </div>
              )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() =>
                setShowUnenrollDialog(
                  false,
                )
              }
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={handleUnenroll}
              disabled={isUnenrolling}
              className="rounded-xl gap-2"
            >
              {isUnenrolling ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Unenrolling...
                </>
              ) : (
                <>
                  <X className="h-4 w-4" />
                  Unenroll
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ====================================================== */}
      {/* RECEIPT DIALOG */}
      {/* ====================================================== */}

      <Dialog
        open={showReceiptDialog}
        onOpenChange={
          setShowReceiptDialog
        }
      >
        <DialogContent className="rounded-3xl border-border/50 bg-card/95 backdrop-blur-2xl sm:max-w-md">
          <DialogHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10">
              <Receipt className="h-5 w-5 text-primary" />
            </div>

            <DialogTitle>
              Payment Receipt
            </DialogTitle>

            <DialogDescription>
              Your transaction details for this
              course.
            </DialogDescription>
          </DialogHeader>

          {purchase ? (
            <div className="space-y-4 py-3">
              <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Course
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {course.title}
                  </p>
                </div>

                <Separator className="my-4" />

                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Amount
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {formatCurrency(
                        purchase.amount,
                        purchase.currency,
                      )}
                    </p>
                  </div>

                  <Badge className="rounded-full border-0 bg-emerald-500/10 text-emerald-500">
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                    Completed
                  </Badge>
                </div>

                <Separator className="my-4" />

                <div className="space-y-3">
                  <InfoRow
                    label="Provider"
                    value={purchase.payment_provider.replace(
                      '_',
                      ' ',
                    )}
                    capitalize
                  />

                  <InfoRow
                    label="Date"
                    value={formatDateTime(
                      purchase.created_at,
                    )}
                  />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Transaction ID
                    </p>

                    <p className="mt-1 break-all font-mono text-[11px]">
                      {
                        purchase.transaction_reference
                      }
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    window.print()
                  }
                  className="rounded-xl gap-2"
                >
                  <Receipt className="h-4 w-4" />
                  Print
                </Button>

                <Button
                  variant="outline"
                  onClick={async () => {
                    const receipt =
                      `AI Seeker Academy Receipt\n\n` +
                      `Course: ${course.title}\n` +
                      `Amount: ${formatCurrency(
                        purchase.amount,
                        purchase.currency,
                      )}\n` +
                      `Date: ${formatDateTime(
                        purchase.created_at,
                      )}\n` +
                      `Transaction: ${purchase.transaction_reference}\n` +
                      `Status: Completed`;

                    try {
                      await navigator.clipboard.writeText(
                        receipt,
                      );

                      addSuccess(
                        'Receipt copied to clipboard',
                      );
                    } catch {
                      addError(
                        'Could not copy receipt',
                      );
                    }
                  }}
                  className="rounded-xl gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center">
              <Receipt className="mx-auto h-10 w-10 text-muted-foreground/30" />

              <p className="mt-3 text-sm font-medium">
                No receipt available
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {isPaid && !hasPaid
                  ? 'Your payment is still pending.'
                  : 'No completed transaction was found.'}
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setShowReceiptDialog(
                  false,
                )
              }
              className="rounded-xl"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================================
// LEARNING STAT
// ============================================================

interface LearningStatProps {
  icon: React.ElementType;
  label: string;
  value: string;
  description: string;
  className: string;
  progress: number;
}

function LearningStat({
  icon: Icon,
  label,
  value,
  description,
  className,
  progress,
}: LearningStatProps) {
  return (
    <Card className="rounded-2xl border-border/40 bg-card/60 p-4 backdrop-blur-xl transition-colors hover:border-primary/20 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            'rounded-xl bg-current/10 p-2',
            className,
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <span className="text-xl font-bold tracking-tight sm:text-2xl">
          {value}
        </span>
      </div>

      <p className="mt-4 text-xs font-medium">
        {label}
      </p>

      <p className="mt-0.5 text-[11px] text-muted-foreground">
        {description}
      </p>

      <Progress
        value={Math.min(100, Math.max(0, progress))}
        className="mt-3 h-1 bg-muted/40"
      />
    </Card>
  );
}

// ============================================================
// MODULE ROW
// ============================================================

interface ModuleRowProps {
  module: Module;
  isExpanded: boolean;
  onToggle: () => void;
  onContinueLesson: (
    lessonId: string,
  ) => void;
}

function ModuleRow({
  module,
  isExpanded,
  onToggle,
  onContinueLesson,
}: ModuleRowProps) {
  const total = module.lessons.length;
  const completed = module.progress.completed;
  const percentage = module.progress.percentage;

  const isComplete =
    total > 0 && completed === total;

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/20 sm:px-6"
      >
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-bold',
            isComplete
              ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-500'
              : 'border-border/50 bg-muted/30 text-muted-foreground',
          )}
        >
          {isComplete ? (
            <Check className="h-4 w-4" />
          ) : (
            module.order_number
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="truncate text-sm font-semibold sm:text-base">
              {module.title}
            </h4>

            {isComplete && (
              <Badge className="hidden rounded-full border-0 bg-emerald-500/10 text-[9px] text-emerald-500 sm:inline-flex">
                Completed
              </Badge>
            )}
          </div>

          {module.description && (
            <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
              {module.description}
            </p>
          )}

          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted/50 sm:w-28">
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  isComplete
                    ? 'bg-emerald-500'
                    : 'bg-primary',
                )}
                style={{
                  width: `${percentage}%`,
                }}
              />
            </div>

            <span className="text-[10px] text-muted-foreground">
              {completed}/{total}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-xs text-muted-foreground sm:block">
            {total}{' '}
            {total === 1
              ? 'lesson'
              : 'lessons'}
          </span>

          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-border/20 bg-muted/[0.04] px-3 pb-3 pt-2 sm:px-6">
          {module.lessons.length > 0 ? (
            <div className="space-y-1">
              {module.lessons.map(
                (lesson) => (
                  <LessonRow
                    key={lesson.id}
                    lesson={lesson}
                    onContinue={() =>
                      onContinueLesson(
                        lesson.id,
                      )
                    }
                  />
                ),
              )}
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-muted-foreground">
              No lessons in this module.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// LESSON ROW
// ============================================================

interface LessonRowProps {
  lesson: Lesson;
  onContinue: () => void;
}

function LessonRow({
  lesson,
  onContinue,
}: LessonRowProps) {
  const isCompleted =
    lesson.progress?.is_completed ===
    true;

  const lessonProgress =
    lesson.progress
      ?.progress_percentage ?? 0;

  const isStarted =
    !isCompleted &&
    lessonProgress > 0;

  return (
    <div className="group flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-muted/30 sm:px-4">
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
          isCompleted
            ? 'bg-emerald-500/10 text-emerald-500'
            : isStarted
              ? 'bg-primary/10 text-primary'
              : 'bg-muted/50 text-muted-foreground',
        )}
      >
        {isCompleted ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <Play
            className={cn(
              'h-3.5 w-3.5',
              isStarted &&
                'fill-current',
            )}
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium">
            {lesson.order_number}.{' '}
            {lesson.title}
          </p>

          {lesson.is_free_preview && (
            <Badge
              variant="outline"
              className="hidden rounded-full text-[9px] sm:inline-flex"
            >
              Preview
            </Badge>
          )}
        </div>

        {isStarted && (
          <div className="mt-1 flex items-center gap-2">
            <div className="h-1 w-20 overflow-hidden rounded-full bg-muted/50">
              <div
                className="h-full rounded-full bg-primary"
                style={{
                  width: `${lessonProgress}%`,
                }}
              />
            </div>

            <span className="text-[10px] text-muted-foreground">
              {lessonProgress}%
            </span>
          </div>
        )}
      </div>

      {lesson.duration > 0 && (
        <span className="hidden shrink-0 items-center gap-1 text-[11px] text-muted-foreground sm:flex">
          <Clock className="h-3 w-3" />
          {lesson.duration}m
        </span>
      )}

      <Button
        variant={
          isCompleted
            ? 'ghost'
            : 'outline'
        }
        size="sm"
        onClick={onContinue}
        className="h-8 shrink-0 rounded-xl px-3 text-xs"
      >
        {isCompleted
          ? 'Review'
          : isStarted
            ? 'Continue'
            : 'Start'}

        <ArrowUpRight className="ml-1 h-3 w-3" />
      </Button>
    </div>
  );
}

// ============================================================
// ASSESSMENT ROW
// ============================================================

interface AssessmentRowProps {
  assessment: Assessment;
  onStart: (
    assessmentId: string,
  ) => void;
}

function AssessmentRow({
  assessment,
  onStart,
}: AssessmentRowProps) {
  const config =
    ASSESSMENT_CONFIG[
      assessment.assessment_type
    ] ?? ASSESSMENT_CONFIG.practice;

  const hasAttempts =
    assessment.attempt_count > 0;

  return (
    <div
      className={cn(
        'rounded-2xl border p-4 transition-all',
        assessment.passed
          ? 'border-emerald-500/20 bg-emerald-500/[0.03]'
          : 'border-border/40 bg-muted/[0.04] hover:border-primary/20',
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
            config.className,
          )}
        >
          {assessment.passed ? (
            <Trophy className="h-5 w-5" />
          ) : (
            <Target className="h-5 w-5" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold">
              {assessment.title}
            </h4>

            <Badge
              className={cn(
                'rounded-full border text-[9px]',
                config.className,
              )}
            >
              {config.label}
            </Badge>

            {assessment.passed && (
              <Badge className="rounded-full border-0 bg-emerald-500/10 text-[9px] text-emerald-500">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Passed
              </Badge>
            )}
          </div>

          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <span>
              {assessment.question_count}{' '}
              questions
            </span>

            <span className="text-border">
              •
            </span>

            <span>
              {assessment.duration_minutes}{' '}
              min
            </span>

            <span className="text-border">
              •
            </span>

            <span>
              {assessment.passing_percentage}%
              to pass
            </span>

            {hasAttempts && (
              <>
                <span className="text-border">
                  •
                </span>

                <span>
                  {assessment.attempt_count}{' '}
                  attempt
                  {assessment.attempt_count !==
                  1
                    ? 's'
                    : ''}
                </span>
              </>
            )}

            {assessment.best_score !==
              null && (
              <>
                <span className="text-border">
                  •
                </span>

                <span
                  className={
                    assessment.passed
                      ? 'text-emerald-500'
                      : 'text-amber-500'
                  }
                >
                  Best: {
                    assessment.best_score
                  }%
                </span>
              </>
            )}
          </div>
        </div>

        <Button
          variant={
            assessment.passed
              ? 'outline'
              : 'default'
          }
          size="sm"
          onClick={() =>
            onStart(assessment.id)
          }
          className="w-full shrink-0 rounded-xl gap-2 sm:w-auto"
        >
          {assessment.passed
            ? 'Review'
            : hasAttempts
              ? 'Retry'
              : 'Start'}

          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

// ============================================================
// INFO ROW
// ============================================================

interface InfoRowProps {
  label: string;
  value: string;
  valueClassName?: string;
  capitalize?: boolean;
}

function InfoRow({
  label,
  value,
  valueClassName,
  capitalize,
}: InfoRowProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-xs text-muted-foreground">
        {label}
      </span>

      <span
        className={cn(
          'max-w-[60%] text-right text-xs font-medium',
          capitalize &&
            'capitalize',
          valueClassName,
        )}
      >
        {value}
      </span>
    </div>
  );
}

// ============================================================
// SKELETON
// ============================================================

function MyCourseDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/40">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <Skeleton className="h-9 w-9 rounded-xl" />

          <Separator
            orientation="vertical"
            className="h-6"
          />

          <div>
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-1 h-5 w-48" />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        {/* Hero */}

        <div className="rounded-3xl border border-border/40 p-5 sm:p-8">
          <div className="grid gap-7 lg:grid-cols-[240px_1fr]">
            <Skeleton className="aspect-video rounded-2xl lg:h-60 lg:w-60" />

            <div>
              <Skeleton className="h-6 w-32" />

              <Skeleton className="mt-4 h-10 w-3/4" />

              <Skeleton className="mt-3 h-12 w-full" />

              <div className="mt-5 flex gap-3">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-24" />
              </div>

              <Skeleton className="mt-8 h-3 w-full" />

              <Skeleton className="mt-6 h-11 w-48 rounded-xl" />
            </div>
          </div>
        </div>

        {/* Stats */}

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({
            length: 4,
          }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-32 rounded-2xl"
            />
          ))}
        </div>

        {/* Main */}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <Skeleton className="h-96 rounded-3xl" />
            <Skeleton className="h-72 rounded-3xl" />
          </div>

          <div className="space-y-5">
            <Skeleton className="h-56 rounded-3xl" />
            <Skeleton className="h-72 rounded-3xl" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>
        </div>
      </main>
    </div>
  );
}

// ============================================================
// EXPORT
// ============================================================

export default function MyCourseDetailPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'My course detail page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <MyCourseDetailContent />
    </ErrorBoundary>
  );
}