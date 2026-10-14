'use client';

import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { FaTwitter, FaLinkedin } from 'react-icons/fa';
import {
  GraduationCap,
  Clock,
  Award,
  Users,
  BookOpen,
  Star,
  CheckCircle2,
  Play,
  Lock,
  Share2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Target,
  Zap,
  ArrowRight,
  FileCheck,
  Mail,
  Copy,
  Check,
  Info,
  Sparkles,
  Crown,
  BarChart3,
  Briefcase,
  Menu,
  Layers3,
  CirclePlay,
  ShieldCheck,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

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
  views: number;

  instructor: string | null;
  instructor_avatar: string | null;
  instructor_bio: string | null;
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

  progress?: {
    is_completed: boolean;
    progress_percentage: number;
    watch_time_seconds: number;
    last_position: number;
  };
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

  progress?: {
    total: number;
    completed: number;
    percentage: number;
  };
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

interface Review {
  id: string;
  user_id: string;
  course_id: string;
  rating: number;
  title: string | null;
  content: string | null;
  pros: string | null;
  cons: string | null;
  would_recommend: boolean | null;
  created_at: string;

  user?: {
    full_name: string;
    avatar_url: string | null;
  };
}

type CourseTab = 'overview' | 'curriculum' | 'reviews';

// ============================================================
// CONSTANTS
// ============================================================

const DIFFICULTY_CONFIG = {
  beginner: {
    label: 'Beginner',
    emoji: '🌱',
    color:
      'border-emerald-500/20 bg-emerald-500/10 text-emerald-600',
  },
  intermediate: {
    label: 'Intermediate',
    emoji: '🌿',
    color:
      'border-amber-500/20 bg-amber-500/10 text-amber-600',
  },
  advanced: {
    label: 'Advanced',
    emoji: '🚀',
    color:
      'border-rose-500/20 bg-rose-500/10 text-rose-600',
  },
  expert: {
    label: 'Expert',
    emoji: '🏆',
    color:
      'border-purple-500/20 bg-purple-500/10 text-purple-600',
  },
};

// ============================================================
// HELPERS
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
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
};

const formatDuration = (minutes: number): string => {
  if (!minutes || minutes < 0) return '0 min';

  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
};

const getInitials = (name: string): string => {
  if (!name) return '?';

  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const getTimeAgo = (dateString: string): string => {
  const timestamp = new Date(dateString).getTime();

  if (!Number.isFinite(timestamp)) return 'Recently';

  const diff = Math.max(0, Date.now() - timestamp);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;

  return `${Math.floor(days / 365)} years ago`;
};

// ============================================================
// MAIN COURSE PAGE
// ============================================================

function CourseDetailContent() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = createClient();

  const slug =
    (params?.courseId as string) ||
    (params?.slug as string);

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);

  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set(),
  );

  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [copied, setCopied] = useState(false);

  const [activeTab, setActiveTab] = useState<CourseTab>('overview');

  const fetchedRef = useRef(false);

  // ==========================================================
  // FETCH COURSE
  // ==========================================================

  const fetchCourse = useCallback(async () => {
    if (!slug) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const {
        data: courseData,
        error: courseError,
      } = await supabase
        .from('academy_courses')
        .select(`
          *,
          academy_modules (
            id,
            course_id,
            academy_lessons (id)
          ),
          academy_course_enrollments (id)
        `)
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (courseError || !courseData) {
        addError('Course not found');
        router.push('/academy/courses');
        return;
      }

      const modulesData = courseData.academy_modules || [];

      const lessonsCount = modulesData.reduce(
        (total: number, module: any) =>
          total + (module.academy_lessons?.length || 0),
        0,
      );

      const transformedCourse: Course = {
        ...courseData,
        lessons_count: lessonsCount,
        enrolled_count:
          courseData.academy_course_enrollments?.length || 0,
      };

      setCourse(transformedCourse);

      // --------------------------------------------------------
      // MODULES AND LESSONS
      // --------------------------------------------------------

      const {
        data: modulesWithLessons,
        error: modulesError,
      } = await supabase
        .from('academy_modules')
        .select(`
          *,
          academy_lessons (
            *,
            academy_lesson_progress (
              is_completed,
              progress_percentage,
              watch_time_seconds,
              last_position
            )
          )
        `)
        .eq('course_id', courseData.id)
        .order('order_number', {
          ascending: true,
        });

      if (modulesError) {
        throw modulesError;
      }

      const processedModules: Module[] = (
        modulesWithLessons || []
      ).map((module: any) => {
        const lessons = module.academy_lessons || [];

        const completedLessons = lessons.filter(
          (lesson: any) =>
            lesson.academy_lesson_progress?.[0]?.is_completed,
        ).length;

        return {
          ...module,
          lessons: lessons.map((lesson: any) => ({
            ...lesson,
            progress:
              lesson.academy_lesson_progress?.[0] || undefined,
          })),
          progress: {
            total: lessons.length,
            completed: completedLessons,
            percentage:
              lessons.length > 0
                ? Math.round(
                    (completedLessons / lessons.length) * 100,
                  )
                : 0,
          },
        };
      });

      setModules(processedModules);

      if (processedModules.length > 0) {
        setExpandedModules(new Set([processedModules[0].id]));
      }

      // --------------------------------------------------------
      // ENROLLMENT
      // --------------------------------------------------------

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
          setEnrollment(enrollmentData);

          setExpandedModules(
            new Set(processedModules.map((module) => module.id)),
          );
        } else {
          setEnrollment(null);
        }
      } else {
        setEnrollment(null);
      }

      // --------------------------------------------------------
      // REVIEWS
      // --------------------------------------------------------

      const {
        data: reviewsData,
        error: reviewsError,
      } = await supabase
        .from('company_reviews')
        .select(`
          *,
          profiles!inner (
            full_name,
            avatar_url
          )
        `)
        .eq('course_id', courseData.id)
        .order('created_at', {
          ascending: false,
        })
        .limit(5);

      if (!reviewsError && reviewsData) {
        setReviews(
          reviewsData.map((review: any) => ({
            ...review,
            user: review.profiles,
          })),
        );
      }
    } catch (error) {
      console.error('Error fetching course:', error);
      addError('Failed to load course');
    } finally {
      setIsLoading(false);
    }
  }, [slug, user, supabase, addError, router]);

  useEffect(() => {
    if (fetchedRef.current) return;

    fetchedRef.current = true;

    const timer = setTimeout(() => {
      void fetchCourse();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchCourse]);

  // ==========================================================
  // ENROLLMENT
  // ==========================================================

  const handleEnroll = async () => {
    if (!user) {
      addError('Please sign in to enroll');

      router.push(
        `/sign-in?redirect=/academy/courses/${slug}`,
      );

      return;
    }

    if (!course) return;

    if (enrollment) {
      if (enrollment.current_lesson_id) {
        router.push(
          `/academy/courses/${slug}/lesson/${enrollment.current_lesson_id}`,
        );
      } else if (
        modules.length > 0 &&
        modules[0].lessons.length > 0
      ) {
        const firstLesson = modules[0].lessons[0];

        router.push(
          `/academy/courses/${slug}/lesson/${firstLesson.id}`,
        );
      } else {
        router.push(`/academy/courses/${slug}`);
      }

      return;
    }

    if (!course.is_free && course.price > 0) {
      setShowEnrollDialog(true);
      return;
    }

    setIsEnrolling(true);

    try {
      const expiresAt = new Date();

      expiresAt.setDate(expiresAt.getDate() + 90);

      const { error } = await supabase
        .from('academy_course_enrollments')
        .insert({
          user_id: user.id,
          course_id: course.id,
          status: 'active',
          progress: 0,
          enrolled_at: new Date().toISOString(),
          expires_at: expiresAt.toISOString(),
          payment_status: 'paid',
          amount_paid: 0,
        });

      if (error) throw error;

      addSuccess(`Successfully enrolled in "${course.title}"!`);

      await fetchCourse();

      if (
        modules.length > 0 &&
        modules[0].lessons.length > 0
      ) {
        const firstLesson = modules[0].lessons[0];

        router.push(
          `/academy/courses/${slug}/lesson/${firstLesson.id}`,
        );
      } else {
        router.push(`/academy/courses/${slug}`);
      }
    } catch (error) {
      console.error('Enrollment error:', error);
      addError('Failed to enroll in course');
    } finally {
      setIsEnrolling(false);
    }
  };

  // ==========================================================
  // COMPUTED VALUES
  // ==========================================================

  const totalLessons = modules.reduce(
    (total, module) => total + module.lessons.length,
    0,
  );

  const totalDuration = modules.reduce(
    (total, module) =>
      total +
      module.lessons.reduce(
        (sum, lesson) => sum + (lesson.duration || 0),
        0,
      ),
    0,
  );

  const completedLessons = modules.reduce(
    (total, module) =>
      total +
      module.lessons.filter(
        (lesson) => lesson.progress?.is_completed,
      ).length,
    0,
  );

  const overallProgress =
    totalLessons > 0
      ? Math.round((completedLessons / totalLessons) * 100)
      : 0;

  // ==========================================================
  // ACTIONS
  // ==========================================================

  const toggleModule = (id: string) => {
    setExpandedModules((previous) => {
      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  const expandAll = () => {
    setExpandedModules(
      new Set(modules.map((module) => module.id)),
    );
  };

  const collapseAll = () => {
    setExpandedModules(new Set());
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);

      setCopied(true);
      addSuccess('Course link copied to clipboard');

      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      addError('Unable to copy course link');
    }
  };

  const shareOnPlatform = (platform: string) => {
    const url = encodeURIComponent(window.location.href);

    const title = encodeURIComponent(
      course?.title || 'AI Seeker Academy Course',
    );

    const description = encodeURIComponent(
      course?.short_description || '',
    );

    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      email: `mailto:?subject=${title}&body=${title}%0A%0A${description}%0A%0A${url}`,
    };

    if (shareUrls[platform]) {
      window.open(
        shareUrls[platform],
        '_blank',
        'width=600,height=500',
      );
    }
  };

  // ==========================================================
  // LOADING AND EMPTY STATES
  // ==========================================================

  if (isLoading) {
    return <CourseDetailSkeleton />;
  }

  if (!course) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-border bg-muted/30">
            <BookOpen className="h-9 w-9 text-muted-foreground/60" />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            AI Seeker Academy
          </p>

          <h1 className="mt-3 text-2xl font-bold tracking-tight">
            Course not found
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            The course you&apos;re looking for doesn&apos;t exist
            or is no longer available.
          </p>

          <Button
            onClick={() => router.push('/academy/courses')}
            className="mt-6 rounded-xl"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Browse courses
          </Button>
        </div>
      </div>
    );
  }

  const difficulty =
    DIFFICULTY_CONFIG[course.difficulty] ||
    DIFFICULTY_CONFIG.beginner;

  const isFree = course.is_free || course.price === 0;

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="min-h-screen overflow-x-clip bg-background pb-24 lg:pb-0">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-primary/[0.055] blur-[140px]" />
        <div className="absolute right-0 top-[30%] h-[320px] w-[320px] rounded-full bg-blue-500/[0.035] blur-[110px]" />
      </div>

      {/* Top navigation */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/academy/courses"
            className="inline-flex min-w-0 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-card">
              <ChevronLeft className="h-4 w-4" />
            </span>

            <span className="hidden sm:inline">All courses</span>
            <span className="sm:hidden">Courses</span>
          </Link>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-muted-foreground">
              AI Seeker Academy
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyLink}
              className="h-9 rounded-xl"
              aria-label="Copy course link"
            >
              {copied ? (
                <Check className="mr-1.5 h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="mr-1.5 h-4 w-4" />
              )}
              <span>{copied ? 'Copied' : 'Share'}</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 rounded-xl"
                  aria-label="More sharing options"
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Share this course</DropdownMenuLabel>
                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() => shareOnPlatform('twitter')}
                >
                  <FaTwitter className="mr-2 h-4 w-4 text-sky-500" />
                  X / Twitter
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => shareOnPlatform('linkedin')}
                >
                  <FaLinkedin className="mr-2 h-4 w-4 text-blue-600" />
                  LinkedIn
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => shareOnPlatform('email')}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Email
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Course hero */}
      <section className="relative border-b border-border/50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
          <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,1fr)_370px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_400px]">
            <div className="min-w-0">
              {/* Breadcrumb */}
              <nav
                aria-label="Breadcrumb"
                className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
              >
                <Link
                  href="/academy/courses"
                  className="transition-colors hover:text-foreground"
                >
                  Academy
                </Link>

                <ChevronRight className="h-3 w-3" />

                <span>{course.category || 'Courses'}</span>

                <ChevronRight className="h-3 w-3" />

                <span className="max-w-[180px] truncate text-foreground">
                  {course.title}
                </span>
              </nav>

              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-border/70 bg-card/70 px-3 py-1"
                >
                  {course.category || 'AI Training'}
                </Badge>

                <Badge
                  variant="outline"
                  className={cn(
                    'rounded-full px-3 py-1',
                    difficulty.color,
                  )}
                >
                  {difficulty.emoji} {difficulty.label}
                </Badge>

                {course.is_featured && (
                  <Badge className="rounded-full border-0 bg-amber-500 px-3 py-1 text-white hover:bg-amber-500">
                    <Star className="mr-1 h-3 w-3 fill-current" />
                    Featured
                  </Badge>
                )}

                {!isFree && (
                  <Badge
                    variant="outline"
                    className="rounded-full border-primary/25 bg-primary/5 px-3 py-1 text-primary"
                  >
                    <Crown className="mr-1 h-3 w-3" />
                    Premium
                  </Badge>
                )}
              </div>

              {/* Title and description */}
              <h1 className="mt-5 max-w-4xl text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl md:text-5xl xl:text-[3.5rem]">
                {course.title}
              </h1>

              {course.short_description && (
                <p className="mt-5 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                  {course.short_description}
                </p>
              )}

              {/* Course metadata */}
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-border/50 py-4 text-sm">
                <CourseStat
                  icon={Users}
                  value={course.enrolled_count || 0}
                  label="students"
                />

                <CourseStat
                  icon={BookOpen}
                  value={totalLessons}
                  label="lessons"
                />

                <CourseStat
                  icon={Clock}
                  value={formatDuration(totalDuration)}
                  label="learning time"
                />

                {course.rating > 0 && (
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                    <span className="font-semibold">
                      {course.rating.toFixed(1)}
                    </span>
                    <span className="text-muted-foreground">
                      ({course.reviews_count || 0} reviews)
                    </span>
                  </div>
                )}
              </div>

              {/* Instructor */}
              {course.instructor && (
                <div className="mt-6 flex items-center gap-3">
                  <Avatar
                    name={course.instructor}
                    image={course.instructor_avatar}
                    size="lg"
                    rounded="full"
                  />

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      Created and presented by
                    </p>
                    <p className="mt-0.5 truncate text-sm font-semibold">
                      {course.instructor}
                    </p>
                  </div>
                </div>
              )}

              {/* Learning journey */}
              <div className="mt-9">
                <div className="mb-3 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    Your learning journey
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <LearningStep icon={BookOpen} label="Learn" active />
                  <LearningStep icon={Target} label="Practice" />
                  <LearningStep icon={FileCheck} label="Assessment" />
                  <LearningStep icon={Award} label="Certificate" />
                  <LearningStep icon={Briefcase} label="Career" />
                </div>
              </div>
            </div>

            {/* Enrollment card */}
            <div className="min-w-0 lg:sticky lg:top-24">
              <EnrollmentCard
                course={course}
                enrollment={enrollment}
                totalLessons={totalLessons}
                totalDuration={totalDuration}
                completedLessons={completedLessons}
                overallProgress={overallProgress}
                isEnrolling={isEnrolling}
                onEnroll={handleEnroll}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-10">
          <div className="min-w-0">
            <Tabs
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as CourseTab)}
            >
              <TabsList className="grid h-auto w-full grid-cols-3 rounded-2xl border border-border/60 bg-muted/30 p-1">
                <TabsTrigger
                  value="overview"
                  className="min-w-0 rounded-xl py-3 text-xs sm:text-sm"
                >
                  Overview
                </TabsTrigger>

                <TabsTrigger
                  value="curriculum"
                  className="min-w-0 rounded-xl py-3 text-xs sm:text-sm"
                >
                  <span>Curriculum</span>
                  <span className="ml-1.5 rounded-md bg-muted px-1.5 py-0.5 text-[10px] sm:ml-2">
                    {totalLessons}
                  </span>
                </TabsTrigger>

                <TabsTrigger
                  value="reviews"
                  className="min-w-0 rounded-xl py-3 text-xs sm:text-sm"
                >
                  Reviews
                  {course.reviews_count > 0 && (
                    <span className="ml-1.5 rounded-md bg-muted px-1.5 py-0.5 text-[10px] sm:ml-2">
                      {course.reviews_count}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>

              {/* OVERVIEW */}
              <TabsContent
                value="overview"
                className="mt-6 space-y-5 sm:mt-7 sm:space-y-6"
              >
                <Card className="overflow-hidden rounded-3xl border-border/60 bg-card/70">
                  <div className="p-5 sm:p-8">
                    <SectionHeading
                      icon={Info}
                      eyebrow="Course introduction"
                      title="About this course"
                    />

                    {course.description ? (
                      <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-muted-foreground sm:text-[15px] sm:leading-8">
                        {course.description}
                      </div>
                    ) : (
                      <p className="mt-5 text-sm leading-7 text-muted-foreground">
                        Build practical skills, strengthen your knowledge,
                        and prepare for relevant AI opportunities through
                        this structured learning experience.
                      </p>
                    )}
                  </div>
                </Card>

                <Card className="rounded-3xl border-border/60 bg-card/70 p-5 sm:p-8">
                  <SectionHeading
                    icon={Sparkles}
                    eyebrow="Your learning experience"
                    title="What you'll gain"
                  />

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <Benefit
                      icon={BookOpen}
                      title="Structured lessons"
                      text="Follow a clear, progressive curriculum designed to guide your learning."
                    />

                    <Benefit
                      icon={Target}
                      title="Practical learning"
                      text="Strengthen your understanding through exercises and real-world tasks."
                    />

                    <Benefit
                      icon={FileCheck}
                      title="Assessment"
                      text="Evaluate your knowledge and demonstrate what you have learned."
                    />

                    <Benefit
                      icon={Award}
                      title="Certification path"
                      text="Work toward a certificate by meeting the course completion requirements."
                    />

                    <Benefit
                      icon={Briefcase}
                      title="Career opportunities"
                      text="Explore relevant AI opportunities as you develop your skills."
                    />

                    <Benefit
                      icon={BarChart3}
                      title="Progress tracking"
                      text="Monitor your learning progress as you complete lessons."
                    />
                  </div>
                </Card>

                {/* Course summary */}
                <div>
                  <div className="mb-4">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                      At a glance
                    </p>
                    <h2 className="mt-1 text-xl font-bold tracking-tight">
                      Your course overview
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Highlight
                      icon={BookOpen}
                      value={totalLessons}
                      label="Lessons"
                    />

                    <Highlight
                      icon={Clock}
                      value={formatDuration(totalDuration)}
                      label="Duration"
                    />

                    <Highlight
                      icon={Users}
                      value={course.enrolled_count || 0}
                      label="Students"
                    />

                    <Highlight
                      icon={Award}
                      value="Included"
                      label="Certificate path"
                    />
                  </div>
                </div>

                {/* Instructor details */}
                {course.instructor && (
                  <Card className="rounded-3xl border-border/60 bg-card/70 p-5 sm:p-8">
                    <SectionHeading
                      icon={GraduationCap}
                      eyebrow="Learn from experience"
                      title="Meet your instructor"
                    />

                    <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start">
                      <Avatar
                        name={course.instructor}
                        image={course.instructor_avatar}
                        size="xl"
                        rounded="2xl"
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold">
                          {course.instructor}
                        </h3>

                        <p className="mt-1 text-xs font-medium text-primary">
                          Course instructor
                        </p>

                        <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                          {course.instructor_bio ||
                            'An instructor at AI Seeker Academy, helping learners develop practical skills and knowledge.'}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
              </TabsContent>

              {/* CURRICULUM */}
              <TabsContent
                value="curriculum"
                className="mt-6 sm:mt-7"
              >
                <Card className="overflow-hidden rounded-3xl border-border/60 bg-card/70">
                  <div className="border-b border-border/60 p-5 sm:p-7">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                            <Layers3 className="h-4 w-4 text-primary" />
                          </div>

                          <h2 className="text-xl font-bold tracking-tight">
                            Course curriculum
                          </h2>
                        </div>

                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                          Explore the course modules and see what you
                          will learn at each stage.
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <Badge
                            variant="outline"
                            className="rounded-full"
                          >
                            {modules.length} modules
                          </Badge>

                          <Badge
                            variant="outline"
                            className="rounded-full"
                          >
                            {totalLessons} lessons
                          </Badge>

                          <Badge
                            variant="outline"
                            className="rounded-full"
                          >
                            {formatDuration(totalDuration)}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={expandAll}
                          className="rounded-xl"
                        >
                          Expand all
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={collapseAll}
                          className="rounded-xl"
                        >
                          Collapse
                        </Button>
                      </div>
                    </div>

                    {enrollment && (
                      <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4 sm:p-5">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
                              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                            </div>

                            <div>
                              <p className="text-sm font-semibold">
                                Your learning progress
                              </p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {completedLessons} of {totalLessons}{' '}
                                lessons completed
                              </p>
                            </div>
                          </div>

                          <span className="text-lg font-bold text-emerald-500">
                            {overallProgress}%
                          </span>
                        </div>

                        <Progress
                          value={overallProgress}
                          className="mt-4 h-2"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 p-3 sm:p-5">
                    {modules.length > 0 ? (
                      modules.map((module) => (
                        <ModuleAccordion
                          key={module.id}
                          module={module}
                          isExpanded={expandedModules.has(module.id)}
                          onToggle={() => toggleModule(module.id)}
                          isEnrolled={!!enrollment}
                          courseSlug={slug}
                        />
                      ))
                    ) : (
                      <EmptyCurriculum />
                    )}
                  </div>
                </Card>
              </TabsContent>

              {/* REVIEWS */}
              <TabsContent
                value="reviews"
                className="mt-6 space-y-5 sm:mt-7"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    Student feedback
                  </p>
                  <h2 className="mt-1 text-xl font-bold tracking-tight">
                    Reviews and ratings
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    See what learners have shared about this course.
                  </p>
                </div>

                {reviews.length > 0 ? (
                  <>
                    <RatingSummary
                      rating={course.rating}
                      reviewsCount={course.reviews_count}
                      reviews={reviews}
                    />

                    <div className="space-y-4">
                      {reviews.map((review) => (
                        <ReviewCard
                          key={review.id}
                          review={review}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <EmptyReviews />
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Desktop sidebar */}
          <aside className="hidden min-w-0 lg:block">
            <div className="sticky top-24 space-y-4">
              <Card className="rounded-3xl border-border/60 bg-card/70 p-5">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                    <BarChart3 className="h-4 w-4 text-primary" />
                  </div>

                  <div>
                    <p className="text-sm font-bold">
                      Course at a glance
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Everything you need to know
                    </p>
                  </div>
                </div>

                <Separator className="my-5" />

                <div className="space-y-5">
                  <SidebarStat
                    icon={Layers3}
                    label="Modules"
                    value={String(modules.length)}
                  />

                  <SidebarStat
                    icon={BookOpen}
                    label="Lessons"
                    value={String(totalLessons)}
                  />

                  <SidebarStat
                    icon={Clock}
                    label="Learning time"
                    value={formatDuration(totalDuration)}
                  />

                  <SidebarStat
                    icon={GraduationCap}
                    label="Difficulty"
                    value={difficulty.label}
                  />

                  <SidebarStat
                    icon={Award}
                    label="Certification"
                    value="Learning path"
                  />

                  <SidebarStat
                    icon={Briefcase}
                    label="Career focus"
                    value="AI opportunities"
                  />
                </div>
              </Card>

              <Card className="relative overflow-hidden rounded-3xl border-primary/20 bg-primary/[0.04] p-5">
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary/[0.08] blur-2xl" />

                <div className="relative">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
                    <Zap className="h-5 w-5 text-primary" />
                  </div>

                  <h3 className="mt-4 font-bold tracking-tight">
                    Learn. Prove. Grow.
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Build your skills, work toward certification, and
                    discover relevant opportunities through AI Seeker.
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-primary">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Learn at your own pace</span>
                  </div>
                </div>
              </Card>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile bottom action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            {enrollment ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-semibold">
                    Your progress
                  </p>
                  <span className="text-xs font-bold text-emerald-500">
                    {overallProgress}%
                  </span>
                </div>

                <Progress
                  value={overallProgress}
                  className="mt-2 h-1.5"
                />
              </>
            ) : (
              <>
                <p className="text-[11px] text-muted-foreground">
                  Course price
                </p>
                <p className="truncate text-base font-bold">
                  {isFree
                    ? 'Free'
                    : formatCurrency(course.price, course.currency)}
                </p>
              </>
            )}
          </div>

          <Button
            onClick={handleEnroll}
            disabled={isEnrolling}
            className="h-11 shrink-0 rounded-xl px-5 font-semibold"
          >
            {isEnrolling ? (
              <>
                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Enrolling
              </>
            ) : enrollment ? (
              <>
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                {isFree ? 'Start course' : 'Enroll now'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Premium enrollment dialog */}
      <EnrollDialog
        open={showEnrollDialog}
        onOpenChange={setShowEnrollDialog}
        course={course}
        onConfirm={() => {
          setShowEnrollDialog(false);
          addSuccess('Redirecting to checkout...');
        }}
      />
    </div>
  );
}

// ============================================================
// COURSE STAT
// ============================================================

function CourseStat({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ElementType;
  value: string | number;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-2">
      <Icon
        className="h-4 w-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <span className="font-semibold">{value}</span>
      <span className="text-muted-foreground">{label}</span>
    </div>
  );
}

// ============================================================
// LEARNING STEP
// ============================================================

function LearningStep({
  icon: Icon,
  label,
  active = false,
}: {
  icon: React.ElementType;
  label: string;
  active?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex min-w-0 items-center gap-2 rounded-xl border px-3 py-3 text-xs font-medium transition-colors',
        active
          ? 'border-primary/30 bg-primary/[0.08] text-primary'
          : 'border-border/50 bg-card/50 text-muted-foreground',
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="truncate">{label}</span>
    </div>
  );
}

// ============================================================
// AVATAR
// ============================================================

function Avatar({
  name,
  image,
  size = 'md',
  rounded = 'full',
}: {
  name: string;
  image: string | null;
  size?: 'md' | 'lg' | 'xl';
  rounded?: 'full' | '2xl';
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const sizeClass = {
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-sm',
    xl: 'h-16 w-16 text-lg',
  }[size];

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden border border-primary/20 bg-primary/10 font-bold text-primary',
        sizeClass,
        rounded === 'full' ? 'rounded-full' : 'rounded-2xl',
      )}
    >
      {image && !imageFailed ? (
        <img
          src={image}
          alt={name}
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </div>
  );
}

// ============================================================
// ENROLLMENT CARD
// ============================================================

function EnrollmentCard({
  course,
  enrollment,
  totalLessons,
  totalDuration,
  completedLessons,
  overallProgress,
  isEnrolling,
  onEnroll,
}: {
  course: Course;
  enrollment: Enrollment | null;
  totalLessons: number;
  totalDuration: number;
  completedLessons: number;
  overallProgress: number;
  isEnrolling: boolean;
  onEnroll: () => void;
}) {
  const isFree = course.is_free || course.price === 0;

  return (
    <Card className="overflow-hidden rounded-3xl border-border/60 bg-card shadow-xl shadow-black/[0.06]">
      {/* Course cover */}
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-primary/20 via-muted/40 to-background">
        {course.cover_image_url || course.thumbnail_url ? (
          <img
            src={course.cover_image_url || course.thumbnail_url || ''}
            alt={course.title}
            className="absolute inset-0 h-full w-full object-cover"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-primary/20 bg-background/70 shadow-xl backdrop-blur">
              <GraduationCap className="h-10 w-10 text-primary" />
            </div>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />

        <div className="absolute left-4 top-4">
          <Badge className="rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md hover:bg-black/45">
            <CirclePlay className="mr-1.5 h-3.5 w-3.5" />
            Course preview
          </Badge>
        </div>

        {course.is_featured && (
          <Badge className="absolute right-4 top-4 rounded-full border-0 bg-amber-500 text-white shadow-lg hover:bg-amber-500">
            <Star className="mr-1 h-3 w-3 fill-current" />
            Featured
          </Badge>
        )}

        <div className="absolute bottom-4 left-4 right-4">
          <p className="text-xs font-medium text-white/80">
            AI SEEKER ACADEMY
          </p>
          <p className="mt-1 line-clamp-2 text-lg font-bold leading-snug text-white">
            {course.title}
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {/* Price */}
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Course access
            </p>

            <div className="mt-2">
              {isFree ? (
                <span className="text-3xl font-bold tracking-tight text-emerald-500">
                  Free
                </span>
              ) : (
                <span className="break-words text-3xl font-bold tracking-tight">
                  {formatCurrency(course.price, course.currency)}
                </span>
              )}
            </div>
          </div>

          {!isFree && (
            <Badge
              variant="outline"
              className="mb-1 shrink-0 rounded-full border-border/70"
            >
              One-time
            </Badge>
          )}
        </div>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {isFree
            ? 'Start learning and build your skills at no course cost.'
            : 'Get access to this premium learning experience.'}
        </p>

        {/* Enrolled progress */}
        {enrollment && (
          <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">
                  Your progress
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {completedLessons} of {totalLessons} lessons
                </p>
              </div>

              <span className="text-lg font-bold text-emerald-500">
                {overallProgress}%
              </span>
            </div>

            <Progress
              value={overallProgress}
              className="mt-3 h-2"
            />

            {enrollment.expires_at && (
              <p className="mt-3 text-xs text-muted-foreground">
                Access until{' '}
                {new Date(enrollment.expires_at).toLocaleDateString()}
              </p>
            )}
          </div>
        )}

        {/* CTA */}
        <Button
          onClick={onEnroll}
          disabled={isEnrolling}
          className={cn(
            'mt-5 h-12 w-full rounded-xl text-sm font-bold transition-all',
            enrollment || isFree
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : '',
          )}
        >
          {isEnrolling ? (
            <>
              <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Enrolling...
            </>
          ) : enrollment ? (
            <>
              <Play className="mr-2 h-4 w-4 fill-current" />
              Continue learning
              <ArrowRight className="ml-auto h-4 w-4" />
            </>
          ) : isFree ? (
            <>
              <Play className="mr-2 h-4 w-4 fill-current" />
              Start free course
              <ArrowRight className="ml-auto h-4 w-4" />
            </>
          ) : (
            <>
              <Crown className="mr-2 h-4 w-4" />
              Enroll now
              <ArrowRight className="ml-auto h-4 w-4" />
            </>
          )}
        </Button>

        {/* Included features */}
        <div className="mt-5 space-y-3 border-t border-border/60 pt-5">
          <IncludedFeature text="Structured course curriculum" />
          <IncludedFeature text="Learning progress tracking" />
          <IncludedFeature text="Course completion pathway" />
        </div>

        {/* Course metrics */}
        <div className="mt-5 grid grid-cols-3 divide-x divide-border/60 border-t border-border/60 pt-5">
          <MiniStat
            value={String(totalLessons)}
            label="Lessons"
          />

          <MiniStat
            value={formatDuration(totalDuration)}
            label="Duration"
          />

          <MiniStat
            value={
              DIFFICULTY_CONFIG[course.difficulty]?.label || 'Beginner'
            }
            label="Level"
          />
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// INCLUDED FEATURE
// ============================================================

function IncludedFeature({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
      <span>{text}</span>
    </div>
  );
}

// ============================================================
// MINI STAT
// ============================================================

function MiniStat({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="min-w-0 px-1.5 text-center">
      <p className="truncate text-sm font-bold">{value}</p>
      <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

// ============================================================
// SECTION HEADING
// ============================================================

function SectionHeading({
  icon: Icon,
  eyebrow,
  title,
}: {
  icon: React.ElementType;
  eyebrow?: string;
  title: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.08]">
        <Icon className="h-5 w-5 text-primary" />
      </div>

      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            {eyebrow}
          </p>
        )}

        <h2 className="mt-0.5 text-lg font-bold tracking-tight sm:text-xl">
          {title}
        </h2>
      </div>
    </div>
  );
}

// ============================================================
// BENEFIT
// ============================================================

function Benefit({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
}) {
  return (
    <div className="group flex gap-3 rounded-2xl border border-border/50 bg-background/50 p-4 transition-colors hover:border-primary/25 hover:bg-primary/[0.025]">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/[0.07] transition-colors group-hover:bg-primary/10">
        <Icon className="h-4 w-4 text-primary" />
      </div>

      <div className="min-w-0">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
          {text}
        </p>
      </div>
    </div>
  );
}

// ============================================================
// HIGHLIGHT
// ============================================================

function Highlight({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ElementType;
  value: string | number;
  label: string;
}) {
  return (
    <Card className="rounded-2xl border-border/60 bg-card/70 p-4 transition-colors hover:border-primary/20">
      <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-primary/[0.08]">
        <Icon className="h-4 w-4 text-primary" />
      </div>

      <p className="mt-3 break-words text-center text-lg font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-1 text-center text-xs text-muted-foreground">
        {label}
      </p>
    </Card>
  );
}

// ============================================================
// SIDEBAR STAT
// ============================================================

function SidebarStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-muted/30">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 truncate text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

// ============================================================
// MODULE ACCORDION
// ============================================================

function ModuleAccordion({
  module,
  isExpanded,
  onToggle,
  isEnrolled,
  courseSlug,
}: {
  module: Module;
  isExpanded: boolean;
  onToggle: () => void;
  isEnrolled: boolean;
  courseSlug: string;
}) {
  const completedCount = module.lessons.filter(
    (lesson) => lesson.progress?.is_completed,
  ).length;

  const totalCount = module.lessons.length;

  const progress =
    totalCount > 0
      ? Math.round((completedCount / totalCount) * 100)
      : 0;

  return (
    <section className="overflow-hidden rounded-2xl border border-border/60 bg-background/60 transition-colors hover:border-border">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-muted/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:gap-4 sm:p-5"
      >
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors',
            isExpanded
              ? 'border-primary/20 bg-primary/10 text-primary'
              : 'border-border/60 bg-muted/30 text-muted-foreground',
          )}
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-muted-foreground">
              Module {module.order_number}
            </span>

            {progress === 100 && totalCount > 0 && (
              <Badge className="rounded-full border-0 bg-emerald-500/10 px-2 py-0 text-[10px] text-emerald-600 hover:bg-emerald-500/10">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Complete
              </Badge>
            )}
          </div>

          <p className="mt-1 break-words text-sm font-semibold sm:text-[15px]">
            {module.title}
          </p>

          {module.description && (
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
              {module.description}
            </p>
          )}
        </div>

        <div className="hidden shrink-0 items-center gap-3 sm:flex">
          {isEnrolled && totalCount > 0 && (
            <div className="w-20">
              <Progress value={progress} className="h-1.5" />
            </div>
          )}

          <Badge
            variant="outline"
            className="rounded-full border-border/70 text-[10px]"
          >
            {totalCount} {totalCount === 1 ? 'lesson' : 'lessons'}
          </Badge>
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-border/50 bg-muted/[0.08] p-2 sm:p-3">
          {module.lessons.length > 0 ? (
            <div className="space-y-1">
              {module.lessons.map((lesson) => (
                <LessonItem
                  key={lesson.id}
                  lesson={lesson}
                  isEnrolled={isEnrolled}
                  courseSlug={courseSlug}
                />
              ))}
            </div>
          ) : (
            <div className="p-7 text-center">
              <BookOpen className="mx-auto h-6 w-6 text-muted-foreground/50" />
              <p className="mt-2 text-sm font-medium">
                No lessons yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Lessons for this module haven&apos;t been added yet.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ============================================================
// LESSON ITEM
// ============================================================

function LessonItem({
  lesson,
  isEnrolled,
  courseSlug,
}: {
  lesson: Lesson;
  isEnrolled: boolean;
  courseSlug: string;
}) {
  const completed = !!lesson.progress?.is_completed;
  const canAccess = isEnrolled || lesson.is_free_preview;

  const lessonHref = canAccess
    ? `/academy/courses/${courseSlug}/lesson/${lesson.id}`
    : '#';

  return (
    <Link
      href={lessonHref}
      onClick={(event) => {
        if (!canAccess) {
          event.preventDefault();
        }
      }}
      aria-disabled={!canAccess}
      className={cn(
        'group flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 transition-colors sm:px-4',
        canAccess
          ? 'hover:bg-background hover:shadow-sm'
          : 'cursor-not-allowed opacity-60',
      )}
    >
      <div
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
          completed
            ? 'border-emerald-500/20 bg-emerald-500/10'
            : lesson.is_free_preview
              ? 'border-primary/20 bg-primary/10'
              : 'border-border/50 bg-muted/30',
        )}
      >
        {completed ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        ) : lesson.is_free_preview ? (
          <Play className="h-4 w-4 text-primary" />
        ) : (
          <Lock className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-medium transition-colors group-hover:text-primary">
          {lesson.order_number}. {lesson.title}
        </p>

        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          {isEnrolled && lesson.progress && (
            <span>
              {lesson.progress.progress_percentage}% complete
            </span>
          )}

          {isEnrolled && lesson.progress && lesson.duration > 0 && (
            <span className="h-1 w-1 rounded-full bg-border" />
          )}

          {lesson.duration > 0 && (
            <span>{lesson.duration} min</span>
          )}
        </div>
      </div>

      {lesson.is_free_preview && !isEnrolled && (
        <Badge
          variant="outline"
          className="shrink-0 rounded-full border-primary/20 bg-primary/[0.05] text-[10px] text-primary"
        >
          Preview
        </Badge>
      )}

      {isEnrolled && (
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      )}
    </Link>
  );
}

// ============================================================
// RATING SUMMARY
// ============================================================

function RatingSummary({
  rating,
  reviewsCount,
  reviews,
}: {
  rating: number;
  reviewsCount: number;
  reviews: Review[];
}) {
  return (
    <Card className="rounded-3xl border-border/60 bg-card/70 p-5 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="sm:w-36 sm:shrink-0">
          <p className="text-center text-5xl font-bold tracking-tight sm:text-left">
            {rating?.toFixed(1) || '0.0'}
          </p>

          <div className="mt-2 flex justify-center sm:justify-start">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={cn(
                  'h-4 w-4',
                  star <= Math.round(rating || 0)
                    ? 'fill-amber-500 text-amber-500'
                    : 'text-muted-foreground/20',
                )}
              />
            ))}
          </div>

          <p className="mt-2 text-center text-xs text-muted-foreground sm:text-left">
            Based on {reviewsCount || 0} reviews
          </p>
        </div>

        <Separator
          orientation="vertical"
          className="hidden h-20 sm:block"
        />

        <div className="flex-1 space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter(
              (review) => Math.floor(review.rating) === star,
            ).length;

            const percentage =
              reviews.length > 0
                ? Math.round((count / reviews.length) * 100)
                : 0;

            return (
              <div
                key={star}
                className="flex items-center gap-2 text-xs"
              >
                <span className="w-3 text-muted-foreground">
                  {star}
                </span>

                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />

                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted/50">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="w-9 text-right text-muted-foreground">
                  {percentage}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// REVIEW CARD
// ============================================================

function ReviewCard({ review }: { review: Review }) {
  return (
    <Card className="rounded-3xl border-border/60 bg-card/70 p-5 sm:p-6">
      <div className="flex min-w-0 gap-3 sm:gap-4">
        <Avatar
          name={review.user?.full_name || 'User'}
          image={review.user?.avatar_url || null}
          size="lg"
          rounded="full"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {review.user?.full_name || 'Anonymous'}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {getTimeAgo(review.created_at)}
              </p>
            </div>

            <div
              className="flex shrink-0"
              aria-label={`${review.rating} out of 5 stars`}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    'h-3.5 w-3.5',
                    star <= review.rating
                      ? 'fill-amber-500 text-amber-500'
                      : 'text-muted-foreground/20',
                  )}
                />
              ))}
            </div>
          </div>

          {review.title && (
            <h3 className="mt-4 text-sm font-semibold">
              {review.title}
            </h3>
          )}

          {review.content && (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
              {review.content}
            </p>
          )}

          {review.would_recommend !== null && (
            <Badge
              variant="outline"
              className={cn(
                'mt-4 rounded-full px-3 py-1 text-[10px]',
                review.would_recommend
                  ? 'border-emerald-500/20 bg-emerald-500/[0.06] text-emerald-600'
                  : 'border-rose-500/20 bg-rose-500/[0.06] text-rose-600',
              )}
            >
              {review.would_recommend
                ? 'Would recommend this course'
                : 'Would not recommend this course'}
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// EMPTY CURRICULUM
// ============================================================

function EmptyCurriculum() {
  return (
    <div className="rounded-2xl border border-dashed border-border/70 px-5 py-12 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/40">
        <BookOpen className="h-7 w-7 text-muted-foreground/50" />
      </div>

      <h3 className="mt-4 font-semibold">
        Curriculum coming soon
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        Lessons for this course haven&apos;t been published yet.
        Check back soon for updates.
      </p>
    </div>
  );
}

// ============================================================
// EMPTY REVIEWS
// ============================================================

function EmptyReviews() {
  return (
    <Card className="rounded-3xl border-border/60 bg-card/70 px-5 py-12 text-center sm:py-16">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border/60 bg-muted/30">
        <Star className="h-7 w-7 text-muted-foreground/40" />
      </div>

      <h3 className="mt-4 text-base font-semibold">
        No reviews yet
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        Student feedback will appear here as learners share their
        experience with this course.
      </p>
    </Card>
  );
}

// ============================================================
// ENROLL DIALOG
// ============================================================

function EnrollDialog({
  open,
  onOpenChange,
  course,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  onConfirm: () => void;
}) {
  if (!course) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl border-border/60 bg-card p-5 shadow-2xl sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10">
              <Crown className="h-5 w-5 text-amber-500" />
            </span>

            Premium course
          </DialogTitle>

          <DialogDescription className="leading-6">
            Review your course details before proceeding to checkout.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-3">
          <div className="rounded-2xl border border-border/60 bg-muted/20 p-4 sm:p-5">
            <p className="break-words font-bold leading-6">
              {course.title}
            </p>

            <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
              {course.short_description || course.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge className="rounded-full border-0 bg-primary px-3 py-1 text-primary-foreground">
                {formatCurrency(course.price, course.currency)}
              </Badge>

              <Badge
                variant="outline"
                className="rounded-full capitalize"
              >
                {course.difficulty}
              </Badge>

              {course.category && (
                <Badge
                  variant="outline"
                  className="rounded-full"
                >
                  {course.category}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex gap-3 rounded-2xl border border-primary/20 bg-primary/[0.05] p-4">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

            <p className="text-xs leading-5 text-muted-foreground">
              Continue to the payment process to purchase access to
              this course. Access should become available after
              successful payment confirmation.
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full rounded-xl sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            onClick={onConfirm}
            className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 font-semibold text-white shadow-lg shadow-amber-500/15 hover:from-amber-600 hover:to-orange-600 sm:w-auto"
          >
            <Lock className="mr-2 h-4 w-4" />
            Proceed to checkout
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// LOADING SKELETON
// ============================================================

function CourseDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-9 w-28 rounded-xl" />
          <Skeleton className="h-9 w-24 rounded-xl" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,1fr)_370px]">
          <div className="space-y-6">
            <Skeleton className="h-4 w-40 rounded-full" />

            <div className="flex gap-2">
              <Skeleton className="h-7 w-24 rounded-full" />
              <Skeleton className="h-7 w-28 rounded-full" />
            </div>

            <Skeleton className="h-12 w-full max-w-2xl rounded-xl" />
            <Skeleton className="h-7 w-4/5 rounded-lg" />
            <Skeleton className="h-14 w-full rounded-xl" />

            <div className="flex gap-3">
              <Skeleton className="h-11 w-11 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="h-11 rounded-xl"
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Skeleton className="aspect-[16/10] w-full rounded-t-3xl" />
            <Skeleton className="h-72 w-full rounded-b-3xl" />
          </div>
        </div>

        <div className="mt-12 space-y-5">
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-52 w-full rounded-3xl" />
          <Skeleton className="h-44 w-full rounded-3xl" />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

export default function CourseDetailPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error('Course detail page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <CourseDetailContent />
    </ErrorBoundary>
  );
}
