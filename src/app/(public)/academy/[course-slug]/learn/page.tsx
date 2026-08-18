// src/app/(public)/academy/[course-slug]/learn/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  User,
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
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  PlayCircle,
  PauseCircle,
  SkipForward,
  SkipBack,
  Settings,
  Share2,
  Download,
  Heart,
  Flag,
  Info,
  HelpCircle,
  Star,
  Crown,
  Trophy,
  Medal,
  Award,
  Users,
  Calendar,
  Timer,
  BarChart3,
  Target,
  Zap,
  Brain,
  Shield,
  Check,
  ChevronRightCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Card } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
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

// =============================================
// DATE HELPER FUNCTIONS
// =============================================

function formatDate(date: Date | string | null | undefined, format: 'short' | 'long' = 'short'): string {
  if (!date) return 'N/A';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) return 'Invalid Date';
  
  if (format === 'short') {
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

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
  price_type: 'free' | 'paid';
  duration: string;
  lessons_count: number;
  instructor: string | null;
  enrolled_count: number;
  rating: number;
  cover_image: string | null;
}

interface Lesson {
  id: string;
  title: string;
  content: string | null;
  video_url: string | null;
  duration: number | null;
  order_number: number;
  is_free_preview: boolean;
  created_at: string;
  updated_at: string;
}

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  completed_lessons: string[];
  current_lesson_id: string | null;
  enrolled_at: string;
  expires_at: string;
  completed_at: string | null;
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface LessonItemProps {
  lesson: Lesson;
  index: number;
  isActive: boolean;
  isCompleted: boolean;
  isFreePreview: boolean;
  onClick: () => void;
}

function LessonItem({ lesson, index, isActive, isCompleted, isFreePreview, onClick }: LessonItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'w-full text-left flex items-center gap-3 p-3 rounded-xl transition-all text-sm group',
        isActive
          ? 'bg-primary/10 border border-primary/20 text-primary shadow-sm'
          : isHovered
          ? 'bg-muted/50 text-foreground'
          : 'text-muted-foreground hover:text-foreground'
      )}
    >
      <span className={cn(
        'text-xs font-medium w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-colors',
        isActive
          ? 'bg-primary text-primary-foreground'
          : isCompleted
          ? 'bg-emerald-500/20 text-emerald-500'
          : 'bg-muted/30 text-muted-foreground'
      )}>
        {isCompleted ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          String(index + 1).padStart(2, '0')
        )}
      </span>
      <span className="flex-1 line-clamp-1 text-sm">{lesson.title}</span>
      <div className="flex items-center gap-1.5">
        {lesson.duration && (
          <span className="text-xs text-muted-foreground flex items-center gap-0.5">
            <Clock className="h-3 w-3" />
            {lesson.duration}m
          </span>
        )}
        {isCompleted && (
          <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
        )}
        {!isCompleted && lesson.is_free_preview && (
          <Sparkles className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
        )}
        {!isCompleted && !lesson.is_free_preview && (
          <Lock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
        )}
        {isActive && (
          <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
        )}
      </div>
    </button>
  );
}

// =============================================
// MAIN COMPONENT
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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [showVideoControls, setShowVideoControls] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLIFrameElement>(null);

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
        .select('id, title, slug, description, level, category, price_amount, price_type, duration, lessons_count, instructor, enrolled_count, rating, cover_image')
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
  // FULLSCREEN
  // ============================================

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    const videoContainer = document.getElementById('video-container');
    if (!document.fullscreenElement && videoContainer) {
      videoContainer.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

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
        setShowCompleteDialog(true);
      } else {
        addSuccess('Lesson marked as complete! ✓');
      }

      // Auto-advance to next lesson
      if (!isComplete && currentLessonIndex < lessons.length - 1) {
        setTimeout(() => {
          goToLesson(currentLessonIndex + 1);
        }, 1200);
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

    // Reset video progress
    setVideoProgress(0);
  };

  // ============================================
  // CHECK IF LESSON IS COMPLETED
  // ============================================

  const isLessonCompleted = (lessonId: string) => {
    return enrollment?.completed_lessons?.includes(lessonId) || false;
  };

  // ============================================
  // GET LESSON STATUS
  // ============================================

  const getLessonStatus = (lesson: Lesson, index: number) => {
    const completed = isLessonCompleted(lesson.id);
    const active = currentLesson?.id === lesson.id;
    const preview = lesson.is_free_preview;

    return { completed, active, preview };
  };

  // ============================================
  // CALCULATE COMPLETED LESSONS
  // ============================================

  const completedCount = enrollment?.completed_lessons?.length || 0;
  const totalLessons = lessons.length;
  const progress = enrollment?.progress || 0;

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3 space-y-4">
              <Skeleton className="aspect-video w-full rounded-xl" />
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-10 w-32" />
                <Skeleton className="h-10 w-32" />
                <Skeleton className="h-10 w-32" />
              </div>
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
        <div className="text-center max-w-md space-y-4">
          <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center mx-auto">
            <AlertCircle className="h-8 w-8 text-muted-foreground/60" />
          </div>
          <h2 className="text-xl font-bold">Content not available</h2>
          <p className="text-muted-foreground">Please enroll in the course to access the learning content.</p>
          <Link href={`/academy/${slug}`}>
            <Button className="mt-2 gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Course
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isCurrentLessonCompleted = isLessonCompleted(currentLesson.id);

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-xl border-b shadow-sm">
        <div className="container mx-auto px-4 py-3 max-w-6xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <Link
                href={`/academy/${slug}`}
                className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 group"
              >
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                <span className="hidden sm:inline">Back</span>
              </Link>
              <div className="hidden sm:block h-6 w-px bg-border" />
              <span className="text-sm font-medium truncate max-w-[150px] sm:max-w-[300px]">
                {course.title}
              </span>
              <Badge variant="outline" className="text-xs hidden md:inline-flex">
                {enrollment.status === 'completed' ? '✅ Completed' : `${progress}%`}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              {/* Progress Indicator */}
              <div className="hidden md:flex items-center gap-2">
                <div className="w-32">
                  <Progress value={progress} className="h-1.5" />
                </div>
                <span className="text-xs text-muted-foreground font-medium">
                  {completedCount}/{totalLessons}
                </span>
              </div>

              {/* Fullscreen Toggle */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hidden sm:flex"
                      onClick={toggleFullscreen}
                    >
                      {isFullscreen ? (
                        <Minimize2 className="h-4 w-4" />
                      ) : (
                        <Maximize2 className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Mobile Sidebar Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-8 w-8"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              >
                {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Progress Bar */}
          <div className="md:hidden mt-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Video/Content Area */}
            <div
              id="video-container"
              className="relative aspect-video bg-muted/30 rounded-xl border overflow-hidden group"
              onMouseEnter={() => setShowVideoControls(true)}
              onMouseLeave={() => setShowVideoControls(false)}
            >
              {currentLesson.video_url ? (
                <iframe
                  ref={videoRef}
                  src={currentLesson.video_url}
                  className="w-full h-full"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  title={currentLesson.title}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                    <BookOpen className="h-10 w-10 text-primary" />
                  </div>
                  <p className="text-muted-foreground text-sm mt-4">Lesson content coming soon</p>
                </div>
              )}

              {/* Lesson Badge */}
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <Badge className="bg-black/60 text-white border-0 backdrop-blur-sm">
                  <Play className="h-3 w-3 mr-1" />
                  Lesson {currentLessonIndex + 1}
                </Badge>
                {currentLesson.duration && (
                  <Badge className="bg-black/60 text-white border-0 backdrop-blur-sm">
                    <Clock className="h-3 w-3 mr-1" />
                    {currentLesson.duration} min
                  </Badge>
                )}
              </div>

              {/* Video Controls Overlay */}
              {currentLesson.video_url && (
                <div className={cn(
                  "absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent transition-opacity",
                  showVideoControls ? "opacity-100" : "opacity-0"
                )}>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-white hover:bg-white/20"
                      onClick={() => setIsMuted(!isMuted)}
                    >
                      {isMuted ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </Button>
                    <div className="flex-1">
                      <Progress value={videoProgress} className="h-1 bg-white/30" />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-white hover:bg-white/20"
                      onClick={toggleFullscreen}
                    >
                      <Maximize2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Lesson Info */}
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-2">
                    <span>Lesson {currentLessonIndex + 1} of {totalLessons}</span>
                    {currentLesson.is_free_preview && (
                      <Badge variant="outline" className="text-[10px] border-amber-500/30 text-amber-500">
                        <Sparkles className="h-3 w-3 mr-0.5" />
                        Free Preview
                      </Badge>
                    )}
                  </p>
                  <h2 className="text-xl md:text-2xl font-bold">{currentLesson.title}</h2>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {currentLesson.duration && (
                    <Badge variant="outline" className="text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      {currentLesson.duration} min
                    </Badge>
                  )}
                </div>
              </div>

              {currentLesson.content && (
                <div className="prose prose-sm dark:prose-invert max-w-none bg-muted/10 p-4 rounded-xl border border-border/50">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {currentLesson.content}
                  </div>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => goToLesson(currentLessonIndex - 1)}
                disabled={currentLessonIndex === 0}
                className="gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              <Button
                onClick={markLessonComplete}
                disabled={isCompleting || isCurrentLessonCompleted}
                className={cn(
                  "gap-2 min-w-[140px]",
                  isCurrentLessonCompleted && "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/20"
                )}
                variant={isCurrentLessonCompleted ? 'outline' : 'default'}
              >
                {isCompleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isCurrentLessonCompleted ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Completed
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Mark Complete
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                onClick={() => goToLesson(currentLessonIndex + 1)}
                disabled={currentLessonIndex === totalLessons - 1}
                className="gap-2"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Course Stats */}
            <div className="flex flex-wrap items-center gap-4 pt-4 border-t text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {course.enrolled_count || 0} students
              </span>
              {course.rating > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                  {course.rating.toFixed(1)}
                </span>
              )}
              <span className="flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                {totalLessons} lessons
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {course.duration}
              </span>
              {course.instructor && (
                <span className="flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  {course.instructor}
                </span>
              )}
            </div>
          </div>

          {/* Sidebar - Lesson List */}
          <div className={cn(
            'lg:block',
            isSidebarOpen ? 'fixed inset-0 z-50 bg-background p-4 pt-16 overflow-y-auto' : 'hidden'
          )}>
            {isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="absolute top-4 right-4 lg:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Course Content
                </h3>
                <Badge variant="secondary" className="text-xs">
                  {completedCount}/{totalLessons}
                </Badge>
              </div>

              <Separator />

              <div className="space-y-1 max-h-[60vh] overflow-y-auto pr-2">
                {lessons.map((lesson, index) => {
                  const status = getLessonStatus(lesson, index);
                  return (
                    <LessonItem
                      key={lesson.id}
                      lesson={lesson}
                      index={index}
                      isActive={status.active}
                      isCompleted={status.completed}
                      isFreePreview={status.preview}
                      onClick={() => {
                        goToLesson(index);
                        setIsSidebarOpen(false);
                      }}
                    />
                  );
                })}
              </div>

              <Separator />

              {/* Progress */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Overall Progress</span>
                  <span className="font-semibold">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Completed: {completedCount} lessons</span>
                  <span>Remaining: {totalLessons - completedCount}</span>
                </div>

                {enrollment.expires_at && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      Access until {formatDate(enrollment.expires_at, 'short')}
                    </span>
                  </div>
                )}

                {enrollment.status === 'completed' && (
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <GraduationCap className="h-6 w-6 text-emerald-500 mx-auto mb-2" />
                    <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                      Course Completed! 🎉
                    </p>
                    <p className="text-xs text-emerald-600/80 dark:text-emerald-400/80 mt-1">
                      You've successfully finished all lessons
                    </p>
                    <Link href={`/academy/certificate/${enrollment.id}`}>
                      <Button size="sm" className="mt-3 gap-2 text-xs" variant="outline">
                        <Award className="h-3.5 w-3.5" />
                        View Certificate
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Completion Dialog */}
      <Dialog open={showCompleteDialog} onOpenChange={setShowCompleteDialog}>
        <DialogContent className="sm:max-w-md text-center">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-center gap-2 text-2xl">
              <Trophy className="h-8 w-8 text-amber-500" />
              Course Complete! 🎉
            </DialogTitle>
            <DialogDescription className="text-center">
              Congratulations! You've successfully completed all lessons.
            </DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-4">
            <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
              <GraduationCap className="h-12 w-12 text-emerald-500" />
            </div>
            <div>
              <p className="font-bold text-lg">{course.title}</p>
              <p className="text-sm text-muted-foreground">Completed on {formatDate(new Date(), 'long')}</p>
            </div>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>All {totalLessons} lessons completed</span>
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Link href={`/academy/${slug}`} className="flex-1">
              <Button variant="outline" className="w-full">
                Back to Course
              </Button>
            </Link>
            <Link href={`/dashboard/academy/certificates`} className="flex-1">
              <Button className="w-full gap-2">
                <Award className="h-4 w-4" />
                View Certificate
              </Button>
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}