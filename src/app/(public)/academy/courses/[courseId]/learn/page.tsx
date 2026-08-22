'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Lock,
  Play,
  Clock,
  Users,
  Star,
  Award,
  GraduationCap,
  Calendar,
  FileText,
  List,
  Target,
  Trophy,
  Sparkles,
  ArrowRight,
  RotateCw,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// =============================================
// TYPES
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  cover_image_url: string | null;
  category: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimated_duration: number;
  is_free: boolean;
  price: number;
  currency: string;
  is_featured: boolean;
  instructor: string | null;
  instructor_avatar: string | null;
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
  progress_percentage: number;
  is_completed: boolean;
  is_locked: boolean;
}

interface Module {
  id: string;
  title: string;
  description: string | null;
  order_number: number;
  lessons: Lesson[];
  total_lessons: number;
  completed_lessons: number;
  progress_percentage: number;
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

interface Assessment {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  question_count: number;
  duration_minutes: number;
  passing_percentage: number;
  is_paid: boolean;
  price: number;
  attempt_count: number;
  passed: boolean;
  avg_score: number;
  status: 'draft' | 'published' | 'archived';
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: {
    label: 'Beginner',
    emoji: '🌱',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  intermediate: {
    label: 'Intermediate',
    emoji: '🌿',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  advanced: {
    label: 'Advanced',
    emoji: '🚀',
    color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },
  expert: {
    label: 'Expert',
    emoji: '🏆',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDuration = (seconds: number): string => {
  if (!seconds) return '0 min';
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  const remaining = mins % 60;
  return remaining > 0 ? `${hours}h ${remaining}m` : `${hours}h`;
};

const getInitials = (name: string | null): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const getTimeAgo = (dateString: string): string => {
  const diff = Date.now() - new Date(dateString).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
};

// =============================================
// MAIN COMPONENT
// =============================================

function LearnPageContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const supabase = createClient();

  const courseSlug = params?.courseId as string;

  // ==========================================
  // STATE
  // ==========================================

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchedRef = useRef(false);

  // ==========================================
  // FETCH DATA
  // ==========================================

  const fetchData = useCallback(async () => {
    if (!courseSlug) return;

    setIsLoading(true);

    try {
      // 1. Fetch Course
      const { data: courseData, error: courseError } = await supabase
        .from('academy_courses')
        .select('*')
        .eq('slug', courseSlug)
        .eq('status', 'published')
        .single();

      if (courseError || !courseData) {
        addError('Course not found');
        router.push('/academy/courses');
        return;
      }

      setCourse(courseData);

      // 2. Check Enrollment
      let userEnrollment: Enrollment | null = null;
      if (user) {
        const { data: enrollmentData } = await supabase
          .from('academy_course_enrollments')
          .select('*')
          .eq('user_id', user.id)
          .eq('course_id', courseData.id)
          .single();

        if (enrollmentData) {
          userEnrollment = enrollmentData as Enrollment;
          setEnrollment(userEnrollment);
        }
      }

      // 3. Fetch Modules with Lessons
      const { data: modulesData, error: modulesError } = await supabase
        .from('academy_modules')
        .select(`
          *,
          academy_lessons (
            *,
            academy_lesson_progress (
              is_completed,
              progress_percentage,
              watch_time_seconds
            )
          )
        `)
        .eq('course_id', courseData.id)
        .order('order_number', { ascending: true });

      if (modulesError) throw modulesError;

      // 4. Get all completed lesson IDs for the user
      let completedLessonIds: Set<string> = new Set();
      if (user && userEnrollment) {
        const { data: progressData } = await supabase
          .from('academy_lesson_progress')
          .select('lesson_id, is_completed')
          .eq('user_id', user.id)
          .eq('is_completed', true);

        if (progressData) {
          completedLessonIds = new Set(progressData.map((p) => p.lesson_id));
        }
      }

      // 5. Process Modules
      const processedModules: Module[] = (modulesData || []).map((module: any) => {
        const lessons = (module.academy_lessons || []).map((lesson: any) => {
          const progress = lesson.academy_lesson_progress?.[0];
          const isCompleted = completedLessonIds.has(lesson.id);

          // Determine if lesson is locked
          // First lesson is always unlocked if enrolled or free preview
          // Subsequent lessons are locked until previous is completed
          const isFirstLesson = lesson.order_number === 1;
          const isFreePreview = lesson.is_free_preview === true;
          const isEnrolled = !!userEnrollment;
          const isCourseFree = courseData.is_free === true;

          // A lesson is unlocked if:
          // - It's a free preview, OR
          // - User is enrolled and it's the first lesson, OR
          // - User is enrolled and previous lesson is completed
          const isUnlocked =
            isFreePreview ||
            (isEnrolled && isFirstLesson) ||
            (isEnrolled && !isFirstLesson);

          // For the lock status, we need to check if the previous lesson is completed
          // This will be handled after sorting
          return {
            ...lesson,
            progress_percentage: progress?.progress_percentage || 0,
            is_completed: isCompleted,
            is_locked: !isUnlocked,
          };
        });

        // Sort lessons by order_number
        const sortedLessons = lessons.sort(
          (a: Lesson, b: Lesson) => a.order_number - b.order_number
        );

        // Now calculate locks based on previous lesson completion
        let previousCompleted = true;
        const lessonsWithLocks = sortedLessons.map((lesson: Lesson) => {
          const isFirstLesson = lesson.order_number === 1;
          const isFreePreview = lesson.is_free_preview === true;
          const isEnrolled = !!userEnrollment;

          // If it's the first lesson or free preview, it's unlocked
          if (isFirstLesson || isFreePreview) {
            previousCompleted = lesson.is_completed;
            return { ...lesson, is_locked: false };
          }

          // If not enrolled, all non-free-preview lessons are locked
          if (!isEnrolled) {
            return { ...lesson, is_locked: true };
          }

          // Otherwise, check if previous lesson is completed
          const isLocked = !previousCompleted;
          if (lesson.is_completed) {
            previousCompleted = true;
          } else {
            previousCompleted = false;
          }

          return { ...lesson, is_locked: isLocked };
        });

        const totalLessons = lessonsWithLocks.length;
        const completedLessons = lessonsWithLocks.filter(
          (l: Lesson) => l.is_completed
        ).length;

        return {
          ...module,
          lessons: lessonsWithLocks,
          total_lessons: totalLessons,
          completed_lessons: completedLessons,
          progress_percentage:
            totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
        };
      });

      setModules(processedModules);

      // Auto-expand modules with incomplete lessons or first module
      const modulesToExpand = processedModules
        .filter((m) => m.progress_percentage < 100 || m.order_number === 1)
        .map((m) => m.id);

      if (modulesToExpand.length > 0) {
        setExpandedModules(new Set(modulesToExpand));
      } else if (processedModules.length > 0) {
        setExpandedModules(new Set([processedModules[0].id]));
      }

      // 6. Fetch Assessments
      const { data: assessmentsData } = await supabase
        .from('academy_exams')
        .select('*')
        .eq('course_id', courseData.id)
        .eq('status', 'published')
        .order('created_at', { ascending: true });

      if (assessmentsData) {
        const formattedAssessments: Assessment[] = assessmentsData.map((exam: any) => ({
          ...exam,
          attempt_count: 0,
          passed: false,
          avg_score: 0,
        }));

        // Get attempt data for user
        if (user) {
          const { data: attemptsData } = await supabase
            .from('academy_exam_attempts')
            .select('exam_id, status, score')
            .eq('user_id', user.id)
            .in('exam_id', assessmentsData.map((a: any) => a.id));

          if (attemptsData) {
            attemptsData.forEach((attempt: any) => {
              const exam = formattedAssessments.find((e) => e.id === attempt.exam_id);
              if (exam) {
                exam.attempt_count = (exam.attempt_count || 0) + 1;
                if (attempt.status === 'graded' && attempt.score >= exam.passing_percentage) {
                  exam.passed = true;
                }
                if (attempt.score) {
                  exam.avg_score = Math.max(exam.avg_score || 0, attempt.score);
                }
              }
            });
          }
        }

        setAssessments(formattedAssessments);
      }

    } catch (error) {
      console.error('Error fetching learn page data:', error);
      addError('Failed to load course content');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [courseSlug, user, supabase, addError, router]);

  // ==========================================
  // INITIAL FETCH
  // ==========================================

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    fetchData();
  }, [fetchData]);

  // ==========================================
  // REFRESH
  // ==========================================

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchData();
  }, [fetchData]);

  // ==========================================
  // NAVIGATION
  // ==========================================

  const navigateToLesson = useCallback(
    (lessonId: string) => {
      router.push(`/academy/courses/${courseSlug}/lesson/${lessonId}`);
    },
    [courseSlug, router]
  );

  const navigateToAssessment = useCallback(
    (assessmentSlug: string) => {
      router.push(`/academy/assessments/${assessmentSlug}`);
    },
    [router]
  );

  const toggleModule = useCallback((moduleId: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    setExpandedModules(new Set(modules.map((m) => m.id)));
  }, [modules]);

  const collapseAll = useCallback(() => {
    setExpandedModules(new Set());
  }, []);

  // ==========================================
  // COMPUTED VALUES
  // ==========================================

  const totalLessons = useMemo(
    () => modules.reduce((sum, m) => sum + m.total_lessons, 0),
    [modules]
  );

  const completedLessons = useMemo(
    () => modules.reduce((sum, m) => sum + m.completed_lessons, 0),
    [modules]
  );

  const overallProgress = useMemo(
    () => (totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0),
    [totalLessons, completedLessons]
  );

  const isCompleted = overallProgress === 100 && totalLessons > 0;

  // ==========================================
  // LOADING
  // ==========================================

  if (isLoading) {
    return <LearnPageSkeleton />;
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="text-center max-w-md">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-border/40 bg-muted/20">
            <BookOpen className="h-9 w-9 text-muted-foreground/50" />
          </div>
          <h2 className="text-2xl font-bold">Course Not Found</h2>
          <p className="mt-2 text-muted-foreground">The course you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/academy/courses')} className="mt-6 rounded-xl">
            Browse Courses
          </Button>
        </div>
      </div>
    );
  }

  if (!enrollment && !course.is_free) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="text-center max-w-md">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-500/20 bg-amber-500/10">
            <Lock className="h-9 w-9 text-amber-500" />
          </div>
          <h2 className="text-2xl font-bold">Enrollment Required</h2>
          <p className="mt-2 text-muted-foreground">You need to enroll in this course to access the content.</p>
          <Link href={`/academy/courses/${courseSlug}`}>
            <Button className="mt-6 rounded-xl">View Course Details</Button>
          </Link>
        </div>
      </div>
    );
  }

  const difficultyConfig = DIFFICULTY_CONFIG[course.difficulty] || DIFFICULTY_CONFIG.beginner;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-sky-500/5 blur-[100px]" />
        <div className="absolute bottom-1/3 left-0 h-[250px] w-[250px] rounded-full bg-purple-500/5 blur-[80px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <Link href={`/academy/courses/${courseSlug}`}>
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl shrink-0">
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6 hidden sm:block" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{course.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {overallProgress}% complete · {completedLessons}/{totalLessons} lessons
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="rounded-xl h-9"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RotateCw className="h-4 w-4" />
              )}
              <span className="hidden sm:inline ml-1.5">Refresh</span>
            </Button>
            {isCompleted && (
              <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 h-9">
                <Trophy className="h-4 w-4 mr-1.5" />
                Completed
              </Badge>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6">
        {/* Course Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 p-5 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-sm">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={cn('rounded-full border-0', difficultyConfig.color)}>
                {difficultyConfig.emoji} {difficultyConfig.label}
              </Badge>
              {course.category && (
                <Badge variant="outline" className="rounded-full text-xs">
                  {course.category}
                </Badge>
              )}
              {course.is_featured && (
                <Badge className="rounded-full bg-amber-500/10 text-amber-500 border-amber-500/20">
                  <Star className="h-3 w-3 mr-1 fill-current" />
                  Featured
                </Badge>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight mt-2">{course.title}</h1>
            {course.short_description && (
              <p className="text-sm text-muted-foreground mt-1">{course.short_description}</p>
            )}
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <p className="text-sm font-semibold">{overallProgress}%</p>
              <p className="text-xs text-muted-foreground">{completedLessons}/{totalLessons} lessons</p>
            </div>
            <div className="w-20 h-20">
              <Progress
                value={overallProgress}
                className="h-2 w-full rounded-full"
              />
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6 p-4 rounded-2xl border border-border/40 bg-card/40">
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1">
              <Progress value={overallProgress} className="h-3 rounded-full" />
            </div>
            <span className="text-sm font-bold min-w-12 text-right">{overallProgress}%</span>
          </div>
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{isCompleted ? '🎉 Course Complete!' : `${totalLessons - completedLessons} lessons remaining`}</span>
          </div>
        </div>

        {/* Module Controls */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold">Course Content</h2>
            <Badge variant="outline" className="text-xs">
              {modules.length} modules
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={expandAll} className="rounded-xl text-xs">
              Expand All
            </Button>
            <Button variant="ghost" size="sm" onClick={collapseAll} className="rounded-xl text-xs">
              Collapse All
            </Button>
          </div>
        </div>

        {/* Modules */}
        <div className="space-y-4">
          {modules.map((module) => (
            <ModuleAccordion
              key={module.id}
              module={module}
              isExpanded={expandedModules.has(module.id)}
              onToggle={() => toggleModule(module.id)}
              onNavigateToLesson={navigateToLesson}
              isEnrolled={!!enrollment}
              courseSlug={courseSlug}
            />
          ))}
        </div>

        {/* Assessments Section */}
        {assessments.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <Target className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold">Assessments</h2>
              <Badge variant="outline" className="text-xs">
                {assessments.length} available
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assessments.map((assessment) => (
                <AssessmentCard
                  key={assessment.id}
                  assessment={assessment}
                  onNavigate={navigateToAssessment}
                  isEnrolled={!!enrollment}
                  courseSlug={courseSlug}
                />
              ))}
            </div>
          </div>
        )}

        {/* Course Completion */}
        {isCompleted && (
          <Card className="mt-8 p-6 border-emerald-500/20 bg-emerald-500/5 rounded-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                <Trophy className="h-7 w-7 text-emerald-500" />
              </div>
              <h3 className="mt-4 text-xl font-bold">🎉 Course Complete!</h3>
              <p className="mt-2 text-sm text-muted-foreground max-w-md">
                Congratulations! You've completed all lessons in this course.
                {assessments.length > 0 && ' Take the assessments to earn your certificate.'}
              </p>
              {assessments.length > 0 && (
                <Button className="mt-4 rounded-xl gap-2" onClick={() => {
                  const firstAssessment = assessments[0];
                  if (firstAssessment) navigateToAssessment(firstAssessment.slug);
                }}>
                  <Target className="h-4 w-4" />
                  Take Assessment
                </Button>
              )}
            </div>
          </Card>
        )}

        {/* Instructor Info */}
        // Find this section in your LearnPage component
{course.instructor_avatar ? (
  <Image
    src={course.instructor_avatar}
    alt={course.instructor}
    fill
    className="object-cover"
    sizes="40px"
    onError={(e) => {
      // ✅ Add this fallback: hide the broken image and show initials
      (e.target as HTMLImageElement).style.display = 'none';
      // Show the initials fallback div
      const parent = (e.target as HTMLImageElement).parentElement;
      if (parent) {
        const fallback = parent.querySelector('.fallback-initials') as HTMLElement;
        if (fallback) fallback.style.display = 'flex';
      }
    }}
  />
) : (
  <div className="flex h-full w-full items-center justify-center text-sm font-bold text-primary fallback-initials">
    {getInitials(course.instructor)}
  </div>
)}
              </div>
              <div>
                <p className="text-sm font-medium">{course.instructor}</p>
                <p className="text-xs text-muted-foreground">Course Instructor</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// =============================================
// MODULE ACCORDION
// =============================================

interface ModuleAccordionProps {
  module: Module;
  isExpanded: boolean;
  onToggle: () => void;
  onNavigateToLesson: (lessonId: string) => void;
  isEnrolled: boolean;
  courseSlug: string;
}

function ModuleAccordion({
  module,
  isExpanded,
  onToggle,
  onNavigateToLesson,
  isEnrolled,
}: ModuleAccordionProps) {
  return (
    <Card className="overflow-hidden border-border/40 bg-card/60 rounded-2xl">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-muted/20"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          {module.progress_percentage === 100 && module.total_lessons > 0 ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          ) : (
            <List className="h-4 w-4 text-primary" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">
              Module {module.order_number}
            </span>
            {module.progress_percentage === 100 && module.total_lessons > 0 && (
              <Badge className="border-0 bg-emerald-500/10 text-[10px] text-emerald-500">
                Complete
              </Badge>
            )}
          </div>
          <p className="mt-0.5 truncate text-sm font-medium">{module.title}</p>
          {module.description && (
            <p className="mt-1 truncate text-xs text-muted-foreground">{module.description}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {isEnrolled && module.total_lessons > 0 && (
            <>
              <div className="w-16 hidden sm:block">
                <Progress value={module.progress_percentage} className="h-1.5" />
              </div>
              <span className="text-xs text-muted-foreground hidden sm:block">
                {module.progress_percentage}%
              </span>
            </>
          )}
          <Badge variant="outline" className="rounded-full text-[10px]">
            {module.total_lessons} {module.total_lessons === 1 ? 'lesson' : 'lessons'}
          </Badge>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-border/30 bg-muted/[0.06] p-2">
          {module.lessons.length > 0 ? (
            module.lessons.map((lesson) => (
              <LessonItem
                key={lesson.id}
                lesson={lesson}
                onNavigate={onNavigateToLesson}
                isEnrolled={isEnrolled}
              />
            ))
          ) : (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No lessons have been added to this module yet.
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

// =============================================
// LESSON ITEM
// =============================================

interface LessonItemProps {
  lesson: Lesson;
  onNavigate: (lessonId: string) => void;
  isEnrolled: boolean;
}

function LessonItem({ lesson, onNavigate, isEnrolled }: LessonItemProps) {
  const canAccess = !lesson.is_locked && (isEnrolled || lesson.is_free_preview);

  return (
    <button
      type="button"
      onClick={() => canAccess && onNavigate(lesson.id)}
      className={cn(
        'group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors sm:px-4',
        canAccess
          ? 'hover:bg-background cursor-pointer'
          : 'cursor-not-allowed opacity-60'
      )}
      disabled={!canAccess}
    >
      {/* Icon */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted/50">
        {lesson.is_completed ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        ) : lesson.is_locked ? (
          <Lock className="h-3.5 w-3.5 text-muted-foreground" />
        ) : lesson.is_free_preview ? (
          <Play className="h-3.5 w-3.5 text-primary" />
        ) : (
          <Circle className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="truncate text-sm font-medium group-hover:text-primary">
            {lesson.order_number}. {lesson.title}
          </span>
          {lesson.is_free_preview && !isEnrolled && (
            <Badge className="rounded-full border-primary/20 bg-primary/5 text-[9px] text-primary h-5 px-1.5">
              Preview
            </Badge>
          )}
          {lesson.is_completed && (
            <Badge className="rounded-full bg-emerald-500/10 text-[9px] text-emerald-500 h-5 px-1.5">
              Done
            </Badge>
          )}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
          {lesson.duration > 0 && (
            <>
              <Clock className="h-3 w-3" />
              {formatDuration(lesson.duration)}
            </>
          )}
          {lesson.is_locked && !isEnrolled && !lesson.is_free_preview && (
            <>
              <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
              <span className="text-amber-500">Enroll to unlock</span>
            </>
          )}
          {lesson.is_locked && isEnrolled && !lesson.is_free_preview && (
            <>
              <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
              <span className="text-amber-500">Complete previous lesson</span>
            </>
          )}
          {lesson.progress_percentage > 0 && lesson.progress_percentage < 100 && (
            <>
              <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
              <span>{lesson.progress_percentage}% complete</span>
            </>
          )}
        </div>
      </div>

      {/* Action */}
      {canAccess && (
        <ChevronRight
          className={cn(
            'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
            'group-hover:translate-x-0.5'
          )}
        />
      )}
      {!canAccess && !lesson.is_free_preview && (
        <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
      )}
    </button>
  );
}

// =============================================
// ASSESSMENT CARD
// =============================================

interface AssessmentCardProps {
  assessment: Assessment;
  onNavigate: (slug: string) => void;
  isEnrolled: boolean;
  courseSlug: string;
}

function AssessmentCard({ assessment, onNavigate, isEnrolled }: AssessmentCardProps) {
  const isPassed = assessment.passed;
  const hasAttempted = assessment.attempt_count > 0;

  return (
    <Card className="border-border/40 bg-card/60 rounded-2xl p-5 hover:border-primary/20 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary shrink-0" />
            <h3 className="truncate font-semibold">{assessment.title}</h3>
          </div>
          <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
            {assessment.description || `Test your knowledge with ${assessment.question_count} questions.`}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <FileText className="h-3 w-3" />
              {assessment.question_count} questions
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {assessment.duration_minutes} min
            </span>
            <span className="flex items-center gap-1">
              <Target className="h-3 w-3" />
              {assessment.passing_percentage}% to pass
            </span>
            {assessment.is_paid && assessment.price > 0 && (
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[9px]">
                💰 ${assessment.price}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          {isPassed ? (
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Passed
            </Badge>
          ) : hasAttempted ? (
            <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
              Attempted
            </Badge>
          ) : null}
          <Button
            size="sm"
            onClick={() => onNavigate(assessment.slug)}
            className="rounded-xl text-xs h-8 gap-1"
            disabled={!isEnrolled}
          >
            {isPassed ? (
              'Review'
            ) : hasAttempted ? (
              'Retake'
            ) : (
              'Start'
            )}
            <ArrowRight className="h-3 w-3" />
          </Button>
          {!isEnrolled && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="text-[9px] text-muted-foreground">Enroll to take</span>
                </TooltipTrigger>
                <TooltipContent>Enroll in the course to take this assessment</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// SKELETON
// =============================================

function LearnPageSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/40 bg-background/90">
        <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-xl" />
            <Separator orientation="vertical" className="h-6" />
            <div>
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-32 mt-1" />
            </div>
          </div>
          <Skeleton className="h-9 w-24 rounded-xl" />
        </div>
      </div>

      {/* Main */}
      <div className="mx-auto max-w-6xl px-4 py-6">
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-16 rounded-2xl mt-4" />

        <div className="flex items-center justify-between mt-6">
          <Skeleton className="h-8 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-24 rounded-xl" />
            <Skeleton className="h-8 w-24 rounded-xl" />
          </div>
        </div>

        <div className="space-y-4 mt-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>

        <Skeleton className="h-48 rounded-2xl mt-8" />
      </div>
    </div>
  );
}

// =============================================
// EXPORT
// =============================================

export default function LearnPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error('Learn page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <LearnPageContent />
    </ErrorBoundary>
  );
}