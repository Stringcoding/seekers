'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  BookOpen,
  Clock,
  CheckCircle2,
  Lock,
  Loader2,
  AlertCircle,
  Menu,
  X,
  Sparkles,
  GraduationCap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  level: string;
  category: string;
  price_amount: number;
  duration: string;
  lessons_count: number;
}

interface Lesson {
  id: string;
  title: string;
  content: string | null;
  video_url: string | null;
  duration: number | null;
  order_number: number;
  is_free_preview: boolean;
}

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  completed_lessons: string[];
  current_lesson_id: string | null;
  expires_at: string;
}

// =============================================
// COMPONENT
// =============================================

export default function LearnPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const slug = params['course-slug'] as string;
  const lessonParam = searchParams.get('lesson');

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    if (!user) {
      router.push('/sign-in');
      return;
    }

    setIsLoading(true);

    try {
      // Fetch course
      const { data: courseData, error: courseError } = await supabase
        .from('academy_courses')
        .select('id, title, slug, description, level, category, price_amount, duration, lessons_count')
        .eq('slug', slug)
        .single();

      if (courseError) throw courseError;

      if (!courseData) {
        router.push('/academy');
        return;
      }

      setCourse(courseData);

      // Fetch lessons
      const { data: lessonsData, error: lessonsError } = await supabase
        .from('academy_lessons')
        .select('*')
        .eq('course_id', courseData.id)
        .order('order_number', { ascending: true });

      if (lessonsError) throw lessonsError;

      setLessons(lessonsData || []);

      // Fetch enrollment
      const { data: enrollmentData, error: enrollmentError } = await supabase
        .from('academy_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .eq('course_id', courseData.id)
        .single();

      if (enrollmentError) {
        // Not enrolled - redirect to course detail
        router.push(`/academy/${slug}`);
        return;
      }

      if (enrollmentData.status === 'expired') {
        addError('Your enrollment has expired. Please re-enroll to continue.');
        router.push(`/academy/${slug}`);
        return;
      }

      setEnrollment(enrollmentData);

      // Determine current lesson
      let lessonIndex = 0;
      if (lessonParam) {
        const foundIndex = lessonsData.findIndex(l => l.id === lessonParam);
        if (foundIndex !== -1) {
          lessonIndex = foundIndex;
        } else if (enrollmentData.current_lesson_id) {
          const savedIndex = lessonsData.findIndex(l => l.id === enrollmentData.current_lesson_id);
          if (savedIndex !== -1) {
            lessonIndex = savedIndex;
          }
        }
      } else if (enrollmentData.current_lesson_id) {
        const savedIndex = lessonsData.findIndex(l => l.id === enrollmentData.current_lesson_id);
        if (savedIndex !== -1) {
          lessonIndex = savedIndex;
        }
      }

      setCurrentLessonIndex(lessonIndex);
      setCurrentLesson(lessonsData[lessonIndex] || null);

      // Update current lesson in enrollment
      if (lessonsData[lessonIndex] && lessonsData[lessonIndex].id !== enrollmentData.current_lesson_id) {
        await supabase
          .from('academy_enrollments')
          .update({
            current_lesson_id: lessonsData[lessonIndex].id,
          })
          .eq('id', enrollmentData.id);
      }

    } catch (error: any) {
      console.error('Error fetching learning data:', error);
      addError('Failed to load course content');
    } finally {
      setIsLoading(false);
    }
  }, [slug, user, supabase, addError, router, lessonParam]);

  useEffect(() => {
    if (user && slug) {
      fetchData();
    }
  }, [user, slug, fetchData]);

  // ============================================
  // MARK LESSON COMPLETE
  // ============================================

  const markLessonComplete = async () => {
    if (!currentLesson || !enrollment || !course) return;

    setIsCompleting(true);

    try {
      const completedLessons = enrollment.completed_lessons || [];
      if (completedLessons.includes(currentLesson.id)) {
        setIsCompleting(false);
        return;
      }

      const updatedCompleted = [...completedLessons, currentLesson.id];
      const progress = Math.round((updatedCompleted.length / lessons.length) * 100);

      const isComplete = progress >= 100;

      const { error } = await supabase
        .from('academy_enrollments')
        .update({
          completed_lessons: updatedCompleted,
          progress: progress,
          status: isComplete ? 'completed' : 'active',
          completed_at: isComplete ? new Date().toISOString() : null,
        })
        .eq('id', enrollment.id);

      if (error) throw error;

      setEnrollment({
        ...enrollment,
        completed_lessons: updatedCompleted,
        progress: progress,
        status: isComplete ? 'completed' : 'active',
      });

      if (isComplete) {
        addSuccess('🎉 Congratulations! You\'ve completed the course!');
      } else {
        addSuccess('Lesson marked as complete!');
      }

      // Auto-advance to next lesson
      if (currentLessonIndex < lessons.length - 1) {
        setTimeout(() => {
          goToLesson(currentLessonIndex + 1);
        }, 1000);
      }

    } catch (error: any) {
      console.error('Error marking lesson complete:', error);
      addError('Failed to mark lesson as complete');
    } finally {
      setIsCompleting(false);
    }
  };

  // ============================================
  // NAVIGATION
  // ============================================

  const goToLesson = (index: number) => {
    if (index < 0 || index >= lessons.length) return;
    setCurrentLessonIndex(index);
    setCurrentLesson(lessons[index]);

    // Update URL
    const url = new URL(window.location.href);
    url.searchParams.set('lesson', lessons[index].id);
    window.history.pushState({}, '', url);

    // Update enrollment
    if (enrollment) {
      supabase
        .from('academy_enrollments')
        .update({
          current_lesson_id: lessons[index].id,
        })
        .eq('id', enrollment.id)
        .then(() => {});
    }
  };

  // ============================================
  // CHECK IF LESSON IS COMPLETED
  // ============================================

  const isLessonCompleted = (lessonId: string) => {
    return enrollment?.completed_lessons?.includes(lessonId) || false;
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <div>
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!course || !enrollment || !currentLesson) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold">Content not available</h2>
          <p className="text-muted-foreground mt-2">Please enroll in the course to access the content.</p>
          <Link href={`/academy/${slug}`}>
            <Button className="mt-4">Back to Course</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isLessonCompleted = enrollment.completed_lessons?.includes(currentLesson.id) || false;

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b">
        <div className="container mx-auto px-4 py-3 max-w-6xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href={`/academy/${slug}`}
                className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Link>
              <div className="h-6 w-px bg-border" />
              <span className="text-sm font-medium truncate max-w-[200px] md:max-w-sm">
                {course.title}
              </span>
              <Badge variant="outline" className="text-xs hidden md:inline-flex">
                {enrollment.status === 'completed' ? 'Completed' : `${enrollment.progress}%`}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden md:block">
                <Progress value={enrollment.progress} className="w-32" />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              >
                {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="md:col-span-3 space-y-6">
            {/* Video/Content Area */}
            <div className="aspect-video bg-muted/30 rounded-xl border flex items-center justify-center relative overflow-hidden">
              {currentLesson.video_url ? (
                <iframe
                  src={currentLesson.video_url}
                  className="w-full h-full"
                  allowFullScreen
                  title={currentLesson.title}
                />
              ) : (
                <div className="text-center">
                  <BookOpen className="h-12 w-12 text-muted-foreground/60 mx-auto mb-4" />
                  <p className="text-muted-foreground">Lesson content coming soon</p>
                </div>
              )}
            </div>

            {/* Lesson Info */}
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                    Lesson {currentLessonIndex + 1} of {lessons.length}
                  </p>
                  <h2 className="text-xl font-bold">{currentLesson.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                  {currentLesson.duration && (
                    <Badge variant="outline" className="text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      {currentLesson.duration} min
                    </Badge>
                  )}
                </div>
              </div>

              {currentLesson.content && (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <p className="whitespace-pre-wrap">{currentLesson.content}</p>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => goToLesson(currentLessonIndex - 1)}
                disabled={currentLessonIndex === 0}
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              <Button
                onClick={markLessonComplete}
                disabled={isCompleting || isLessonCompleted}
                variant={isLessonCompleted ? 'outline' : 'default'}
              >
                {isCompleting ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : isLessonCompleted ? (
                  <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                ) : null}
                {isLessonCompleted ? 'Completed' : 'Mark Complete'}
              </Button>

              <Button
                variant="outline"
                onClick={() => goToLesson(currentLessonIndex + 1)}
                disabled={currentLessonIndex === lessons.length - 1}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>

          {/* Sidebar - Lesson List */}
          <div className={cn(
            'md:block',
            isSidebarOpen ? 'fixed inset-0 z-50 bg-background p-4 pt-16' : 'hidden'
          )}>
            {isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="absolute top-4 right-4 md:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            )}

            <div className="space-y-3">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                Course Content ({lessons.length} lessons)
              </h3>

              <div className="space-y-1 max-h-[60vh] overflow-y-auto pr-2">
                {lessons.map((lesson, index) => {
                  const completed = isLessonCompleted(lesson.id);
                  const isActive = currentLesson.id === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => {
                        goToLesson(index);
                        setIsSidebarOpen(false);
                      }}
                      className={cn(
                        'w-full text-left flex items-center gap-3 p-3 rounded-lg transition-all text-sm',
                        isActive
                          ? 'bg-primary/10 border border-primary/20 text-primary'
                          : 'hover:bg-muted/50 text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <span className="text-xs font-medium text-muted-foreground w-6">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="flex-1 line-clamp-1">{lesson.title}</span>
                      {completed && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                      )}
                      {!completed && lesson.is_free_preview && (
                        <Sparkles className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                      )}
                      {!completed && !lesson.is_free_preview && (
                        <Lock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Progress */}
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-semibold">{enrollment.progress}%</span>
                </div>
                <Progress value={enrollment.progress} className="mt-1" />
                {enrollment.expires_at && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Access expires: {new Date(enrollment.expires_at).toLocaleDateString()}
                  </p>
                )}
                {enrollment.status === 'completed' && (
                  <div className="mt-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <GraduationCap className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Course Completed!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}