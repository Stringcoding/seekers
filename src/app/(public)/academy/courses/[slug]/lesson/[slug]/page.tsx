'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { FaTwitter, FaLinkedin } from "react-icons/fa";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Settings,
  Clock,
  BookOpen,
  CheckCircle2,
  Lock,
  GraduationCap,
  Award,
  Users,
  Star,
  Brain,
  Target,
  Zap,
  Flame,
  ArrowRight,
  FileText,
  Video,
  FileCheck,
  FileX,
  Download,
  Printer,
  Mail,
  Copy,
  Check,
  Eye,
  Info,
  AlertCircle,
  TrendingUp,
  BarChart3,
  Trophy,
  Medal,
  Gem,
  Diamond,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Sparkle,
  Wand2,
  Bookmark,
  Tag,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet,
  Printer as PrinterIcon,
  Send,
  Archive,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2 as MaximizeIcon,
  Minimize2 as MinimizeIcon,
  GripVertical,
  GripHorizontal,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List as ListIcon,
  ListOrdered,
  Quote,
  Code as CodeIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Video as VideoIcon,
  Music as MusicIcon,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck as FileCheckIcon,
  FileX as FileXIcon,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon2,
  Music as MusicIcon2,
  FileArchive,
  FileKey,
  FileLock,
  Save
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES - Aligned with V2 Schema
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
  is_completed: boolean;
  is_current: boolean;
  is_locked: boolean;
  module_title: string;
  module_order: number;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: { label: 'Beginner', emoji: '🌱' },
  intermediate: { label: 'Intermediate', emoji: '🌿' },
  advanced: { label: 'Advanced', emoji: '🚀' },
  expert: { label: 'Expert', emoji: '🏆' },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
};

const formatTime = (seconds: number) => {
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
  const supabase = createClient();
  const videoRef = useRef<HTMLVideoElement>(null);

  const slug = params?.slug as string;
  const lessonId = params?.lessonId as string;

  // State
  const [course, setCourse] = useState<Course | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [moduleInfo, setModuleInfo] = useState<Module | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const [navigation, setNavigation] = useState<NavigationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notes, setNotes] = useState('');
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSettings, setShowSettings] = useState(false);

  // Refs
  const fetchedRef = useRef(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchLesson = useCallback(async () => {
    if (!slug || !lessonId) return;
    setIsLoading(true);

    try {
      // 1. Fetch course
      const { data: courseData, error: courseError } = await supabase
        .from('academy_courses')
        .select('id, title, slug, difficulty, is_free')
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (courseError || !courseData) {
        addError('Course not found');
        router.push('/academy/courses');
        return;
      }
      setCourse(courseData);

      // 2. Fetch lesson with module info
      const { data: lessonData, error: lessonError } = await supabase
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

      if (lessonError || !lessonData) {
        addError('Lesson not found');
        router.push(`/academy/courses/${slug}`);
        return;
      }

      const lessonWithModule = {
        ...lessonData,
        module_id: lessonData.academy_modules.id,
      };
      setLesson(lessonWithModule);
      setModuleInfo(lessonData.academy_modules);

      // 3. Check enrollment if logged in
      let userEnrollment = null;
      if (user) {
        const { data: enrollmentData, error: enrollmentError } = await supabase
          .from('academy_course_enrollments')
          .select('*')
          .eq('user_id', user.id)
          .eq('course_id', courseData.id)
          .maybeSingle();

        if (!enrollmentError && enrollmentData) {
          userEnrollment = enrollmentData;
          setEnrollment(userEnrollment);
        }
      }

      // 4. Check if lesson is accessible (free preview or enrolled)
      const isFreePreview = lessonData.is_free_preview || false;
      const isEnrolled = !!userEnrollment;

      if (!isFreePreview && !isEnrolled && !courseData.is_free) {
        addError('You need to enroll to access this lesson');
        router.push(`/academy/courses/${slug}`);
        return;
      }

      // 5. Fetch lesson progress
      if (user && isEnrolled) {
        const { data: progressData, error: progressError } = await supabase
          .from('academy_lesson_progress')
          .select('*')
          .eq('user_id', user.id)
          .eq('lesson_id', lessonId)
          .maybeSingle();

        if (!progressError && progressData) {
          setProgress(progressData);
          setIsCompleted(progressData.is_completed);
        }
      }

      // 6. Build navigation
      const { data: allLessons, error: navigationError } = await supabase
        .from('academy_lessons')
        .select(`
          id,
          title,
          slug,
          order_number,
          module_id,
          academy_modules (
            title,
            order_number
          )
        `)
        .eq('status', 'published')
        .order('module_id', { ascending: true })
        .order('order_number', { ascending: true });

      if (!navigationError && allLessons) {
        // Get completed lesson IDs if enrolled
        let completedIds: string[] = [];
        if (user && isEnrolled) {
          const { data: completedData } = await supabase
            .from('academy_lesson_progress')
            .select('lesson_id')
            .eq('user_id', user.id)
            .eq('is_completed', true);
          completedIds = completedData?.map(p => p.lesson_id) || [];
        }

        const navItems = allLessons.map((l: any) => ({
          id: l.id,
          title: l.title,
          slug: l.slug,
          order_number: l.order_number,
          is_completed: completedIds.includes(l.id),
          is_current: l.id === lessonId,
          is_locked: false,
          module_title: l.academy_modules.title,
          module_order: l.academy_modules.order_number,
        }));

        setNavigation(navItems);
      }

    } catch (error: any) {
      console.error('Error fetching lesson:', error);
      addError('Failed to load lesson');
    } finally {
      setIsLoading(false);
    }
  }, [slug, lessonId, supabase, addError, router, user]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchLesson();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchLesson]);

  // ============================================
  // VIDEO CONTROLS
  // ============================================

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 0);

      // Track progress
      if (videoRef.current.duration > 0 && user) {
        const percentage = Math.round((videoRef.current.currentTime / videoRef.current.duration) * 100);
        updateProgress(percentage, Math.floor(videoRef.current.currentTime));
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current) {
      const time = parseFloat(e.target.value);
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (videoRef.current) {
      videoRef.current.volume = vol;
    }
    if (vol === 0) {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (!document.fullscreenElement) {
        videoRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  const handlePlaybackRate = (rate: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
      setShowSettings(false);
    }
  };

  // ============================================
  // PROGRESS TRACKING
  // ============================================

  // ✅ FIXED: Simplified updateProgress without useCallback to avoid memoization issues
  const updateProgress = async (percentage: number, watchTime: number) => {
    if (!user || !lesson || !enrollment) return;

    // Only update if progress has changed significantly
    if (progress && Math.abs(percentage - progress.progress_percentage) < 5) return;

    try {
      const isCompleted = percentage >= 95;

      // Update or insert progress
      if (progress) {
        const { error } = await supabase
          .from('academy_lesson_progress')
          .update({
            progress_percentage: percentage,
            watch_time_seconds: watchTime,
            is_completed: isCompleted,
            completed_at: isCompleted ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', progress.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('academy_lesson_progress')
          .insert({
            user_id: user.id,
            lesson_id: lesson.id,
            progress_percentage: percentage,
            watch_time_seconds: watchTime,
            is_completed: isCompleted,
            started_at: new Date().toISOString(),
            completed_at: isCompleted ? new Date().toISOString() : null,
          });

        if (error) throw error;
      }

      // Update lesson progress state
      if (isCompleted && !isCompleted) {
        setIsCompleted(true);
        setShowCompleteDialog(true);
        addSuccess('🎉 Lesson completed!');
      }

      // Update enrollment progress
      const { data: allProgress } = await supabase
        .from('academy_lesson_progress')
        .select('lesson_id, is_completed')
        .eq('user_id', user.id);

      const completedLessons = allProgress?.filter(p => p.is_completed)?.length || 0;
      const totalLessons = navigation.length || 1;
      const overallProgress = Math.round((completedLessons / totalLessons) * 100);

      await supabase
        .from('academy_course_enrollments')
        .update({
          progress: overallProgress,
          updated_at: new Date().toISOString(),
          completed_at: overallProgress >= 100 ? new Date().toISOString() : null,
        })
        .eq('id', enrollment.id);

    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  // ============================================
  // NAVIGATION
  // ============================================

  const getNavigationItems = () => {
    const currentIndex = navigation.findIndex(n => n.id === lessonId);
    const prev = currentIndex > 0 ? navigation[currentIndex - 1] : null;
    const next = currentIndex < navigation.length - 1 ? navigation[currentIndex + 1] : null;

    return { prev, next, currentIndex, total: navigation.length };
  };

  const navigateToLesson = (lessonId: string) => {
    router.push(`/academy/courses/${slug}/learn/${lessonId}`);
  };

  // ============================================
  // COMPLETE LESSON
  // ============================================

  const handleCompleteLesson = async () => {
    if (!user || !lesson || !enrollment) return;

    setIsSubmitting(true);
    try {
      // Mark lesson as completed
      if (progress) {
        const { error } = await supabase
          .from('academy_lesson_progress')
          .update({
            is_completed: true,
            progress_percentage: 100,
            completed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', progress.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('academy_lesson_progress')
          .insert({
            user_id: user.id,
            lesson_id: lesson.id,
            is_completed: true,
            progress_percentage: 100,
            watch_time_seconds: lesson.duration || 0,
            started_at: new Date().toISOString(),
            completed_at: new Date().toISOString(),
          });

        if (error) throw error;
      }

      setIsCompleted(true);
      setShowCompleteDialog(false);
      addSuccess('🎉 Lesson marked as complete!');

      // Update enrollment progress
      const { data: allProgress } = await supabase
        .from('academy_lesson_progress')
        .select('lesson_id, is_completed')
        .eq('user_id', user.id);

      const completedLessons = allProgress?.filter(p => p.is_completed)?.length || 0;
      const totalLessons = navigation.length || 1;
      const overallProgress = Math.round((completedLessons / totalLessons) * 100);

      await supabase
        .from('academy_course_enrollments')
        .update({
          progress: overallProgress,
          updated_at: new Date().toISOString(),
          completed_at: overallProgress >= 100 ? new Date().toISOString() : null,
        })
        .eq('id', enrollment.id);

      // Save notes if any
      if (notes.trim()) {
        // TODO: Save notes to academy_lesson_notes table
      }

    } catch (error: any) {
      console.error('Error completing lesson:', error);
      addError('Failed to mark lesson as complete');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderProgressBar = () => {
    if (!progress) return null;
    return (
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-muted/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${progress.progress_percentage}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {progress.progress_percentage}%
        </span>
      </div>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <LessonPlayerSkeleton />;
  }

  if (!course || !lesson) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <BookOpen className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Lesson Not Found</h2>
          <p className="text-muted-foreground">The lesson you&apos;re looking for doesn&apos;t exist.</p>
          <Button onClick={() => router.push(`/academy/courses/${slug}`)} className="rounded-xl">
            Back to Course
          </Button>
        </div>
      </div>
    );
  }

  const { prev, next, currentIndex, total } = getNavigationItems();

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
          <div className="flex items-center gap-3 min-w-0">
            <Link href={`/academy/courses/${slug}`}>
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back</span>
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{lesson.title}</p>
              <p className="text-xs text-muted-foreground truncate">
                {course.title} • {moduleInfo?.title || 'Lesson'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {enrollment && (
              <Badge variant="outline" className="text-xs border-primary/30 bg-primary/5">
                <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-500" />
                {isCompleted ? 'Completed' : `${progress?.progress_percentage || 0}%`}
              </Badge>
            )}
            <Badge variant="outline" className="text-xs border-border/40">
              {currentIndex + 1} / {total}
            </Badge>
            {enrollment && !isCompleted && (
              <Button
                size="sm"
                onClick={() => setShowCompleteDialog(true)}
                className="rounded-xl gap-1.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30"
              >
                <CheckCircle2 className="h-4 w-4" />
                Mark Complete
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Player */}
            <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <div className="relative aspect-video bg-black">
                {lesson.video_url ? (
                  <video
                    ref={videoRef}
                    src={lesson.video_url}
                    className="w-full h-full"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onTimeUpdate={handleTimeUpdate}
                    onEnded={() => {
                      setIsPlaying(false);
                      if (!isCompleted) {
                        setShowCompleteDialog(true);
                      }
                    }}
                    controls={false}
                    playsInline
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
                    <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-4xl">
                      📹
                    </div>
                    <p className="text-sm text-muted-foreground mt-3">No video available</p>
                    <p className="text-xs text-muted-foreground/60">Read the content below</p>
                  </div>
                )}

                {/* Video Controls */}
                {lesson.video_url && (
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 hover:opacity-100 transition-opacity">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-white hover:bg-white/20 rounded-full"
                        onClick={handlePlayPause}
                      >
                        {isPlaying ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>

                      <div className="flex-1 flex items-center gap-2">
                        <span className="text-xs text-white/80 font-mono">
                          {formatTime(currentTime)}
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={duration || 100}
                          value={currentTime}
                          onChange={handleSeek}
                          className="flex-1 h-1 bg-white/30 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                        />
                        <span className="text-xs text-white/80 font-mono">
                          {formatTime(duration)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-white hover:bg-white/20 rounded-full"
                          onClick={toggleMute}
                        >
                          {isMuted || volume === 0 ? (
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
                          value={volume}
                          onChange={handleVolumeChange}
                          className="w-16 h-1 bg-white/30 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                        />

                        <DropdownMenu open={showSettings} onOpenChange={setShowSettings}>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-white hover:bg-white/20 rounded-full"
                            >
                              <Settings className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Playback Speed</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                              <DropdownMenuItem
                                key={rate}
                                onClick={() => handlePlaybackRate(rate)}
                                className={cn(
                                  playbackRate === rate && "bg-primary/10 text-primary"
                                )}
                              >
                                {rate}x
                                {playbackRate === rate && (
                                  <CheckCircle2 className="h-4 w-4 ml-auto text-primary" />
                                )}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>

                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-white hover:bg-white/20 rounded-full"
                          onClick={toggleFullscreen}
                        >
                          {isFullscreen ? (
                            <MinimizeIcon className="h-4 w-4" />
                          ) : (
                            <MaximizeIcon className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Lesson Content */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h2 className="text-xl font-bold">{lesson.title}</h2>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {lesson.duration ? `${lesson.duration} min` : 'No duration'}
                </span>
                {lesson.is_free_preview && (
                  <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">
                    Free Preview
                  </Badge>
                )}
                {isCompleted && (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Completed
                  </Badge>
                )}
              </div>

              <Separator className="my-4" />

              <div className="prose prose-sm max-w-none dark:prose-invert">
                {lesson.content ? (
                  <div dangerouslySetInnerHTML={{ __html: lesson.content }} />
                ) : (
                  <p className="text-muted-foreground">No content available for this lesson.</p>
                )}
              </div>

              {/* Notes Section */}
              <div className="mt-6 pt-4 border-t border-border/30">
                <button
                  onClick={() => setIsNotesOpen(!isNotesOpen)}
                  className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  Notes
                  <ChevronDown className={cn(
                    "h-4 w-4 transition-transform",
                    isNotesOpen && "rotate-180"
                  )} />
                </button>
                {isNotesOpen && (
                  <div className="mt-3 space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <Textarea
                      placeholder="Take notes for this lesson..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="min-h-[100px] bg-muted/20 border-border/40 rounded-xl resize-none"
                    />
                    <Button size="sm" className="rounded-xl gap-2">
                      <Save className="h-4 w-4" />
                      Save Notes
                    </Button>
                  </div>
                )}
              </div>
            </Card>

            {/* Navigation */}
            <div className="flex items-center justify-between gap-4">
              <Button
                variant="outline"
                onClick={() => prev && navigateToLesson(prev.id)}
                disabled={!prev}
                className="rounded-xl gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                {currentIndex + 1} of {total}
              </span>
              <Button
                variant="outline"
                onClick={() => next && navigateToLesson(next.id)}
                disabled={!next}
                className="rounded-xl gap-2"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Sidebar - Navigation */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl max-h-[calc(100vh-120px)] overflow-hidden">
              <div className="p-4 border-b border-border/30">
                <h3 className="font-semibold text-sm">Course Content</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {enrollment ? `${navigation.filter(n => n.is_completed).length} / ${navigation.length} completed` : `${navigation.length} lessons`}
                </p>
                {enrollment && (
                  <Progress 
                    value={(navigation.filter(n => n.is_completed).length / navigation.length) * 100} 
                    className="h-1.5 mt-2" 
                  />
                )}
              </div>
              <div className="overflow-y-auto max-h-[calc(100vh-200px)] p-2 space-y-1">
                {navigation.map((item) => {
                  const isActive = item.id === lessonId;
                  const isLocked = !enrollment && !item.is_completed && !course.is_free && !lesson?.is_free_preview;

                  return (
                    <button
                      key={item.id}
                      onClick={() => !isLocked && navigateToLesson(item.id)}
                      disabled={isLocked}
                      className={cn(
                        "w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left transition-all",
                        isActive
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : isLocked
                            ? "opacity-50 cursor-not-allowed"
                            : "hover:bg-muted/20 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <div className="flex-shrink-0">
                        {item.is_completed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : isLocked ? (
                          <Lock className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <span className="h-4 w-4 text-[10px] font-medium text-muted-foreground">
                            {item.order_number}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs truncate">{item.title}</p>
                        <p className="text-[10px] text-muted-foreground/60 truncate">
                          {item.module_title}
                        </p>
                      </div>
                      {isActive && (
                        <div className="flex-shrink-0 h-1.5 w-1.5 rounded-full bg-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Complete Lesson Dialog */}
      <Dialog open={showCompleteDialog} onOpenChange={setShowCompleteDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              Complete Lesson
            </DialogTitle>
            <DialogDescription>
              Mark this lesson as complete and continue your learning journey.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <p className="font-medium text-sm">{lesson.title}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {isCompleted ? 'You have already completed this lesson.' : 'You are about to mark this lesson as complete.'}
              </p>
            </div>
            {!isCompleted && (
              <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
                <p className="text-sm text-muted-foreground flex items-start gap-2">
                  <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
                  <span>Marking this lesson as complete will update your overall course progress.</span>
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowCompleteDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={handleCompleteLesson}
              disabled={isSubmitting || isCompleted}
              className="rounded-xl gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  Saving...
                </>
              ) : isCompleted ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Already Completed
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Complete Lesson
                </>
              )}
            </Button>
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
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-24 rounded-xl" />
            <Separator orientation="vertical" className="h-6" />
            <div>
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-32 mt-1" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-9 w-32 rounded-xl" />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="aspect-video rounded-2xl" />
            <Skeleton className="h-48 rounded-2xl" />
            <div className="flex justify-between">
              <Skeleton className="h-9 w-24 rounded-xl" />
              <Skeleton className="h-9 w-24 rounded-xl" />
            </div>
          </div>
          <div className="lg:col-span-1">
            <Skeleton className="h-[400px] rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function LessonPlayerPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Lesson player error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <LessonPlayerContent />
    </ErrorBoundary>
  );
}