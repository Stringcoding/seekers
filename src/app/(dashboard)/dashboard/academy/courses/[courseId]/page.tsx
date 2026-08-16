'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  BookOpen,
  GraduationCap,
  Clock,
  CheckCircle2,
  Award,
  Users,
  Star,
  Brain,
  Target,
  Calendar,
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
  Settings,
  Bookmark,
  Tag,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet,
  Printer,
  Send,
  Archive,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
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
  Video,
  Music,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck as FileCheckIcon,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Play,
  Eye,
  Info,
  AlertCircle,
  Sparkles,
  Crown,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Target as TargetIcon,
  Users as UsersIcon,
  Award as AwardIcon,
  Search,
  Filter,
  X,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Shield,
  CreditCard,
  ShoppingBag,
  Receipt,
  FileText as FileTextIcon2,
  Calendar as CalendarIcon,
  ExternalLink,
  Download,
  Printer as PrinterIcon,
  Mail,
  MessageSquare,
  Globe,
  MapPin,
  Phone,
  User,
  Settings as SettingsIcon,
  Bookmark as BookmarkIcon,
  Tag as TagIcon,
  SortAsc as SortAscIcon,
  SortDesc as SortDescIcon,
  Columns as ColumnsIcon,
  FileSpreadsheet as FileSpreadsheetIcon2,
  Printer as PrinterIcon2,
  Send as SendIcon,
  Archive as ArchiveIcon,
  Undo2 as Undo2Icon,
  Redo2 as Redo2Icon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Maximize2 as Maximize2Icon,
  Minimize2 as Minimize2Icon,
  GripVertical as GripVerticalIcon,
  GripHorizontal as GripHorizontalIcon,
  AlignLeft as AlignLeftIcon,
  AlignCenter as AlignCenterIcon,
  AlignRight as AlignRightIcon,
  AlignJustify as AlignJustifyIcon,
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  Strikethrough as StrikethroughIcon,
  List as ListIcon2,
  ListOrdered as ListOrderedIcon,
  Quote as QuoteIcon,
  Code as CodeIcon2,
  Link as LinkIcon2,
  Image as ImageIcon3,
  Video as VideoIcon2,
  Music as MusicIcon2,
  File as FileIcon,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  FolderPlus as FolderPlusIcon,
  FilePlus as FilePlusIcon,
  FileMinus as FileMinusIcon,
  FileCheck as FileCheckIcon2,
  FileX as FileXIcon,
  FileSearch as FileSearchIcon,
  FileText as FileTextIcon3,
  FileSpreadsheet as FileSpreadsheetIcon3,
  Image as ImageIcon4,
  Video as VideoIcon3,
  Music as MusicIcon3,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  Pause,
  XCircle,
  Circle,
  FilterX,
  HelpCircle,
  AlertTriangle,
  AlertCircle as AlertCircleIcon,
  Copy,
  Share2,
} from 'lucide-react';
import {
  FaGithub,
  FaLinkedin,
  FaTwitter,
  FaYoutube,
  FaInstagram,
  FaFacebook,
} from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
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
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'disputed';
  metadata: any;
  created_at: string;
  updated_at: string;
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
  progress: {
    is_completed: boolean;
    progress_percentage: number;
    watch_time_seconds: number;
    last_position: number;
  } | null;
}

interface Assessment {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  assessment_type: 'practice' | 'course' | 'professional' | 'certification';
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

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: { label: 'Beginner', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  intermediate: { label: 'Intermediate', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  advanced: { label: 'Advanced', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

const STATUS_CONFIG = {
  active: { label: 'In Progress', icon: Play, className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  completed: { label: 'Completed', icon: CheckCircle2, className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  paused: { label: 'Paused', icon: Pause, className: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  dropped: { label: 'Dropped', icon: X, className: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expired: { label: 'Expired', icon: Clock, className: 'bg-muted/10 text-muted-foreground border-border/20' },
};

const PAYMENT_STATUS_CONFIG = {
  paid: { label: 'Paid', icon: CheckCircle2, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  pending: { label: 'Pending', icon: Clock, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  failed: { label: 'Failed', icon: XCircle, color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  refunded: { label: 'Refunded', icon: ArrowUpRight, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
};

const COLOR_CLASSES = {
  primary: 'bg-primary/10 border-primary/20',
  emerald: 'bg-emerald-500/10 border-emerald-500/20',
  amber: 'bg-amber-500/10 border-amber-500/20',
  blue: 'bg-blue-500/10 border-blue-500/20',
  rose: 'bg-rose-500/10 border-rose-500/20',
};

const INDICATOR_CLASSES = {
  primary: 'bg-primary',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  blue: 'bg-blue-500',
  rose: 'bg-rose-500',
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getDaysRemaining = (dateString: string | null) => {
  if (!dateString) return null;
  const diff = Math.ceil((new Date(dateString).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
};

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
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
};

// =============================================
// MAIN COMPONENT
// =============================================

function MyCourseDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();
  const courseId = params?.courseId as string;

  // State
  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [showUnenrollDialog, setShowUnenrollDialog] = useState(false);
  const [showReceiptDialog, setShowReceiptDialog] = useState(false);

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchCourseDetail = useCallback(async () => {
    if (!courseId || !user) return;
    setIsLoading(true);

    try {
      // 1. Fetch course
      const { data: courseData, error: courseError } = await supabase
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

      // 2. Fetch enrollment
      const { data: enrollmentData, error: enrollmentError } = await supabase
        .from('academy_course_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .single();

      if (enrollmentError || !enrollmentData) {
        addError('You are not enrolled in this course');
        router.push('/dashboard/academy/courses');
        return;
      }
      if (!isMounted.current) return;
      setEnrollment(enrollmentData);

      // 3. Fetch purchase for this course
      const { data: purchaseData, error: purchaseError } = await supabase
        .from('academy_purchases')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', courseId)
        .eq('status', 'completed')
        .single();

      if (!purchaseError && purchaseData && isMounted.current) {
        setPurchase(purchaseData);
      }

      // 4. Fetch modules with lessons and progress
      const { data: modulesData, error: modulesError } = await supabase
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
        .order('order_number', { ascending: true });

      if (modulesError) throw modulesError;

      // Process modules with progress
      const processedModules = modulesData?.map((module: any) => {
        const lessons = module.academy_lessons || [];
        const totalLessons = lessons.length;
        const completedLessons = lessons.filter(
          (lesson: any) => lesson.academy_lesson_progress?.[0]?.is_completed
        ).length;

        return {
          ...module,
          lessons: lessons.map((lesson: any) => ({
            ...lesson,
            progress: lesson.academy_lesson_progress?.[0] || null,
          })),
          progress: {
            total: totalLessons,
            completed: completedLessons,
            percentage: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
          },
        };
      }) || [];

      if (!isMounted.current) return;
      setModules(processedModules);

      // Auto-expand first module
      if (processedModules.length > 0) {
        setExpandedModules(new Set([processedModules[0].id]));
      }

      // 5. Fetch assessments for this course
      const { data: assessmentsData, error: assessmentsError } = await supabase
        .from('academy_exams')
        .select(`
          *,
          academy_exam_attempts!left (
            id,
            status,
            academy_assessment_results!left (
              percentage,
              passed
            )
          )
        `)
        .eq('course_id', courseId)
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (!assessmentsError && assessmentsData && isMounted.current) {
        const processedAssessments = assessmentsData.map((exam: any) => {
          const attempts = exam.academy_exam_attempts || [];
          const passedAttempt = attempts.find((a: any) => a.academy_assessment_results?.[0]?.passed);
          const bestScore = attempts
            .filter((a: any) => a.academy_assessment_results?.[0])
            .reduce((best: number | null, a: any) => {
              const score = a.academy_assessment_results[0]?.percentage || 0;
              return best === null || score > best ? score : best;
            }, null);

          return {
            ...exam,
            attempt_count: attempts.length,
            passed: !!passedAttempt,
            best_score: bestScore,
          };
        });
        setAssessments(processedAssessments);
      }

      // 6. Calculate stats
      const totalLessons = processedModules.reduce((sum, m) => sum + m.lessons.length, 0);
      const completedLessons = processedModules.reduce((sum, m) => sum + m.progress.completed, 0);
      const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
      const totalDuration = processedModules.reduce((sum, m) => 
        sum + m.lessons.reduce((s: number, l: any) => s + (l.duration || 0), 0), 0
      );
      const daysRemaining = getDaysRemaining(enrollmentData.expires_at);

      if (isMounted.current) {
        setStats({
          total_lessons: totalLessons,
          completed_lessons: completedLessons,
          progress,
          total_duration: totalDuration,
          completed_duration: 0,
          assessments_count: assessmentsData?.length || 0,
          assessments_passed: assessmentsData?.filter((a: any) => 
            a.academy_exam_attempts?.some((att: any) => att.academy_assessment_results?.[0]?.passed)
          ).length || 0,
          days_remaining: daysRemaining,
        });
      }

    } catch (error: any) {
      console.error('Error fetching course detail:', error);
      addError('Failed to load course details');
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [courseId, user, supabase, addError, router]);

  // ============================================
  // EFFECT - Proper React 19 pattern with mounted flag
  // ============================================

  useEffect(() => {
    let isEffectMounted = true;

    const loadData = async () => {
      if (!isEffectMounted) return;
      await fetchCourseDetail();
    };

    void loadData();

    return () => {
      isEffectMounted = false;
    };
  }, [fetchCourseDetail]);

  // ============================================
  // HELPERS
  // ============================================

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId);
      } else {
        newSet.add(moduleId);
      }
      return newSet;
    });
  };

  const expandAllModules = () => {
    const allIds = new Set(modules.map(m => m.id));
    setExpandedModules(allIds);
  };

  const collapseAllModules = () => {
    setExpandedModules(new Set());
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.active;
  };

  const getDifficultyConfig = (difficulty: string) => {
    return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
  };

  const getPaymentStatusConfig = (status: string) => {
    return PAYMENT_STATUS_CONFIG[status as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG.pending;
  };

  const handleContinueLesson = (lessonId: string) => {
    if (!course) return;
    router.push(`/academy/courses/${course.slug}/learn/${lessonId}`);
  };

  const handleStartAssessment = (assessmentId: string) => {
    router.push(`/academy/assessments/${assessmentId}`);
  };

  const handleUnenroll = async () => {
    if (!enrollment) return;

    try {
      const { error } = await supabase
        .from('academy_course_enrollments')
        .update({ status: 'dropped' })
        .eq('id', enrollment.id);

      if (error) throw error;

      addSuccess('You have been unenrolled from the course');
      setShowUnenrollDialog(false);
      fetchCourseDetail();

    } catch (error: any) {
      console.error('Error unenrolling:', error);
      addError('Failed to unenroll from course');
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <MyCourseDetailSkeleton />;
  }

  if (!course || !enrollment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <BookOpen className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Course Not Found</h2>
          <p className="text-muted-foreground">You are not enrolled in this course.</p>
          <Button onClick={() => router.push('/dashboard/academy/courses')} className="rounded-xl">
            Back to My Courses
          </Button>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig(enrollment.status);
  const difficultyConfig = getDifficultyConfig(course.difficulty);
  const paymentStatusConfig = getPaymentStatusConfig(enrollment.payment_status);
  const isPaid = !course.is_free && course.price > 0;
  const hasPaid = enrollment.payment_status === 'paid' && enrollment.amount_paid > 0;

  // Handle image URL
  const imageUrl = course.cover_image_url || course.thumbnail_url || '/placeholder-course.jpg';
  const hasImage = !!(course.cover_image_url || course.thumbnail_url);

  // Safely access stats with null checks
  const totalLessons = stats?.total_lessons ?? 0;
  const completedLessons = stats?.completed_lessons ?? 0;
  const progress = stats?.progress ?? 0;
  const assessmentsCount = stats?.assessments_count ?? 0;
  const assessmentsPassed = stats?.assessments_passed ?? 0;
  const daysRemaining = stats?.days_remaining ?? null;

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-150 h-75 bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-100 h-100 bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-75 h-75 bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/academy/courses">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6" />
            <div className="min-w-0">
              <h1 className="text-xl font-semibold truncate">{course.title}</h1>
              <p className="text-xs text-muted-foreground">Course Details</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Course Info */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="relative h-48 md:h-auto md:w-48 shrink-0 rounded-xl overflow-hidden bg-linear-to-br from-primary/10 to-primary/5">
                  {hasImage ? (
                    <Image
                      src={imageUrl}
                      alt={course.title}
                      className="w-full h-full object-cover"
                      width={192}
                      height={192}
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">📚</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={cn('text-xs font-medium border-0', difficultyConfig.color)}>
                          {difficultyConfig.emoji} {difficultyConfig.label}
                        </Badge>
                        <Badge className={statusConfig.className}>
                          <statusConfig.icon className="h-3 w-3 mr-1" />
                          {statusConfig.label}
                        </Badge>
                        {isPaid && hasPaid && (
                          <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Paid
                          </Badge>
                        )}
                        {isPaid && !hasPaid && (
                          <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse">
                            <Clock className="h-3 w-3 mr-1" />
                            Payment Pending
                          </Badge>
                        )}
                        {enrollment.status === 'expired' && (
                          <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">
                            <Clock className="h-3 w-3 mr-1" />
                            Expired
                          </Badge>
                        )}
                      </div>
                      <h2 className="text-2xl font-bold mt-2">{course.title}</h2>
                      <p className="text-sm text-muted-foreground mt-1">
                        {course.short_description || 'No description available'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-4 w-4" />
                      {totalLessons} lessons
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {course.estimated_duration || 0} min
                    </span>
                    {course.rating > 0 && (
                      <span className="flex items-center gap-1 text-amber-500">
                        <Star className="h-4 w-4 fill-amber-500" />
                        {course.rating.toFixed(1)}
                      </span>
                    )}
                    {course.instructor && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                        <span className="flex items-center gap-1.5">
                          {course.instructor_avatar ? (
                            <Image
                              src={course.instructor_avatar}
                              alt={course.instructor}
                              className="h-5 w-5 rounded-full object-cover"
                              width={20}
                              height={20}
                              unoptimized
                            />
                          ) : (
                            <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-[8px] font-bold text-primary">
                              {getInitials(course.instructor)}
                            </div>
                          )}
                          {course.instructor}
                        </span>
                      </>
                    )}
                  </div>

                  {enrollment.expires_at && (
                    <div className="mt-3 p-3 bg-muted/10 rounded-xl border border-border/30">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Access expires</span>
                        <span className={cn(
                          "font-medium",
                          daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0
                            ? "text-amber-500"
                            : daysRemaining !== null && daysRemaining <= 0
                              ? "text-rose-500"
                              : ""
                        )}>
                          {formatDate(enrollment.expires_at)}
                          {daysRemaining !== null && (
                            <span className="ml-2 text-xs">
                              ({daysRemaining <= 0 ? 'Expired' : `${daysRemaining} days left`})
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Progress Overview */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h3 className="font-semibold text-sm mb-4">Your Progress</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <ProgressStat
                  label="Overall Progress"
                  value={`${progress}%`}
                  progress={progress}
                  color="primary"
                />
                <ProgressStat
                  label="Lessons Completed"
                  value={`${completedLessons}/${totalLessons}`}
                  progress={totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0}
                  color="emerald"
                />
                <ProgressStat
                  label="Assessments"
                  value={`${assessmentsPassed}/${assessmentsCount}`}
                  progress={assessmentsCount > 0 ? (assessmentsPassed / assessmentsCount) * 100 : 0}
                  color="amber"
                />
                <ProgressStat
                  label="Days Remaining"
                  value={daysRemaining !== null ? `${daysRemaining}d` : 'N/A'}
                  progress={daysRemaining !== null ? Math.max(0, (daysRemaining / 30) * 100) : 0}
                  color={daysRemaining !== null && daysRemaining <= 7 ? 'rose' : 'blue'}
                />
              </div>
            </Card>

            {/* Modules & Lessons */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm">Course Content</h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={expandAllModules}
                    className="rounded-xl text-xs"
                  >
                    Expand All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={collapseAllModules}
                    className="rounded-xl text-xs"
                  >
                    Collapse All
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                {modules.map((module) => (
                  <ModuleAccordion
                    key={module.id}
                    module={module}
                    isExpanded={expandedModules.has(module.id)}
                    onToggle={() => toggleModule(module.id)}
                    onContinueLesson={handleContinueLesson}
                    courseSlug={course.slug}
                  />
                ))}
                {modules.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No content available for this course yet.
                  </p>
                )}
              </div>
            </Card>

            {/* Assessments */}
            {assessments.length > 0 && (
              <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                <h3 className="font-semibold text-sm mb-4">Assessments</h3>
                <div className="space-y-3">
                  {assessments.map((assessment) => (
                    <AssessmentItem
                      key={assessment.id}
                      assessment={assessment}
                      onStart={handleStartAssessment}
                    />
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Quick Actions */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h4 className="font-medium text-sm mb-4">Quick Actions</h4>
              <div className="space-y-3">
                {enrollment.status === 'active' && progress < 100 && (
                  <Button
                    onClick={() => {
                      const firstIncomplete = modules.find(m => 
                        m.lessons.some(l => !l.progress?.is_completed)
                      );
                      if (firstIncomplete) {
                        const lesson = firstIncomplete.lessons.find(l => !l.progress?.is_completed);
                        if (lesson) {
                          handleContinueLesson(lesson.id);
                        }
                      }
                    }}
                    className="w-full gap-2 rounded-xl"
                  >
                    <Play className="h-4 w-4" />
                    Continue Learning
                  </Button>
                )}
                {enrollment.status === 'completed' && (
                  <Button
                    onClick={() => router.push(`/academy/courses/${course.slug}`)}
                    variant="outline"
                    className="w-full gap-2 rounded-xl"
                  >
                    <Eye className="h-4 w-4" />
                    View Course
                  </Button>
                )}
                {enrollment.status === 'active' && assessments.length > 0 && (
                  <Button
                    onClick={() => {
                      const firstAssessment = assessments.find(a => !a.passed);
                      if (firstAssessment) {
                        handleStartAssessment(firstAssessment.id);
                      } else {
                        handleStartAssessment(assessments[0].id);
                      }
                    }}
                    variant="outline"
                    className="w-full gap-2 rounded-xl"
                  >
                    <Target className="h-4 w-4" />
                    {assessments.some(a => !a.passed) ? 'Take Assessment' : 'Review Assessment'}
                  </Button>
                )}
                {isPaid && hasPaid && purchase && (
                  <Button
                    variant="outline"
                    onClick={() => setShowReceiptDialog(true)}
                    className="w-full gap-2 rounded-xl"
                  >
                    <Receipt className="h-4 w-4" />
                    View Receipt
                  </Button>
                )}
                <Button
                  variant="destructive"
                  onClick={() => setShowUnenrollDialog(true)}
                  className="w-full gap-2 rounded-xl"
                >
                  <X className="h-4 w-4" />
                  Unenroll
                </Button>
              </div>
            </Card>

            {/* Payment Information */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                Payment Information
              </h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge className={paymentStatusConfig.color}>
                    <paymentStatusConfig.icon className="h-3 w-3 mr-1" />
                    {paymentStatusConfig.label}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-medium">
                    {enrollment.amount_paid > 0 
                      ? formatCurrency(enrollment.amount_paid, course.currency)
                      : isPaid 
                        ? formatCurrency(course.price, course.currency)
                        : 'Free'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Date</span>
                  <span className="font-medium">
                    {enrollment.enrolled_at ? formatDate(enrollment.enrolled_at) : 'N/A'}
                  </span>
                </div>
                {purchase && purchase.transaction_reference && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction ID</span>
                    <span className="font-mono text-xs truncate max-w-30">
                      {purchase.transaction_reference}
                    </span>
                  </div>
                )}
                {purchase && purchase.payment_provider && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Provider</span>
                    <span className="font-medium capitalize">
                      {purchase.payment_provider.replace('_', ' ')}
                    </span>
                  </div>
                )}
                {isPaid && !hasPaid && (
                  <div className="bg-amber-500/5 p-3 rounded-xl border border-amber-500/20 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <div className="text-xs text-muted-foreground">
                      <p className="font-medium text-amber-500">Payment Pending</p>
                      <p>Please complete your payment to access all features.</p>
                    </div>
                  </div>
                )}
                {isPaid && hasPaid && (
                  <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/20 flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div className="text-xs text-muted-foreground">
                      <p className="font-medium text-emerald-500">Payment Confirmed</p>
                      <p>Your payment has been successfully processed.</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Course Info */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h4 className="font-medium text-sm mb-3">Course Information</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-medium">{course.category || 'Uncategorized'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Level</span>
                  <span className="font-medium">{difficultyConfig.label}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Lessons</span>
                  <span className="font-medium">{totalLessons}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Duration</span>
                  <span className="font-medium">{course.estimated_duration || 0} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Students</span>
                  <span className="font-medium">{course.enrolled_count || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Enrolled</span>
                  <span className="font-medium">{formatDate(enrollment.enrolled_at)}</span>
                </div>
                {enrollment.completed_at && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Completed</span>
                    <span className="font-medium text-emerald-500">{formatDate(enrollment.completed_at)}</span>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Unenroll Dialog */}
      <Dialog open={showUnenrollDialog} onOpenChange={setShowUnenrollDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertCircle className="h-5 w-5 text-rose-500" />
              </div>
              Unenroll from Course
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to unenroll from &quot;{course.title}&quot;?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
              <p>This action will:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                <li>Remove your access to this course</li>
                <li>Your progress will be preserved but you will need to re-enroll to continue</li>
                <li>Any certificates earned will remain in your profile</li>
              </ul>
            </div>
            {isPaid && hasPaid && (
              <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 text-xs text-amber-500 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Note:</strong> This was a paid course. Unenrolling does not automatically issue a refund.
                  Please contact support for refund requests.
                </span>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowUnenrollDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleUnenroll}
              className="rounded-xl gap-2"
            >
              <X className="h-4 w-4" />
              Unenroll
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={showReceiptDialog} onOpenChange={setShowReceiptDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Receipt className="h-5 w-5 text-primary" />
              Payment Receipt
            </DialogTitle>
            <DialogDescription>
              Transaction details for your course purchase
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {purchase ? (
              <>
                <div className="p-4 bg-muted/20 rounded-xl border border-border/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Course</span>
                    <span className="font-medium text-sm">{course.title}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Amount</span>
                    <span className="font-bold text-lg text-amber-500">
                      {formatCurrency(purchase.amount, purchase.currency)}
                    </span>
                  </div>
                  <Separator className="border-border/30" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Completed
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Provider</span>
                    <span className="text-sm font-medium capitalize">
                      {purchase.payment_provider.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Date</span>
                    <span className="text-sm">{formatDateTime(purchase.created_at)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Transaction ID</span>
                    <span className="text-xs font-mono truncate max-w-35">
                      {purchase.transaction_reference}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    className="w-full gap-2 rounded-xl"
                    onClick={() => window.print()}
                  >
                    <PrinterIcon className="h-4 w-4" />
                    Print Receipt
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full gap-2 rounded-xl"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `AI Seeker Academy Receipt\n\n` +
                        `Course: ${course.title}\n` +
                        `Amount: ${formatCurrency(purchase.amount, purchase.currency)}\n` +
                        `Date: ${formatDateTime(purchase.created_at)}\n` +
                        `Transaction: ${purchase.transaction_reference}\n` +
                        `Status: Completed`
                      );
                      addSuccess('Receipt copied to clipboard');
                    }}
                  >
                    <Copy className="h-4 w-4" />
                    Copy Receipt
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Receipt className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
                <p>No receipt available for this course.</p>
                {isPaid && !hasPaid && (
                  <p className="text-xs mt-2 text-amber-500">Payment is pending.</p>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReceiptDialog(false)} className="rounded-xl">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface ProgressStatProps {
  label: string;
  value: string | number;
  progress: number;
  color: keyof typeof COLOR_CLASSES;
}

function ProgressStat({ label, value, progress, color = 'primary' }: ProgressStatProps) {
  const colorClass = COLOR_CLASSES[color] || COLOR_CLASSES.primary;

  return (
    <div className={cn("p-3 rounded-xl border", colorClass)}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-bold">{value}</p>
      <Progress value={Math.min(100, progress)} className="h-1 mt-1 bg-muted/30" />
    </div>
  );
}

interface ModuleAccordionProps {
  module: Module;
  isExpanded: boolean;
  onToggle: () => void;
  onContinueLesson: (lessonId: string) => void;
  courseSlug: string;
}

function ModuleAccordion({
  module,
  isExpanded,
  onToggle,
  onContinueLesson,
  courseSlug,
}: ModuleAccordionProps) {
  const completedCount = module.lessons.filter((l: any) => l.progress?.is_completed).length;
  const totalCount = module.lessons.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-xl transition-all hover:border-primary/20">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-muted/10 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="shrink-0 text-muted-foreground">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0">
            <span className="font-medium text-sm truncate">
              {module.order_number}. {module.title}
            </span>
            {module.description && (
              <p className="text-xs text-muted-foreground truncate">{module.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0 ml-4">
          {totalCount > 0 && (
            <div className="flex items-center gap-2">
              <div className="w-16 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {progress}%
              </span>
            </div>
          )}
          <Badge variant="outline" className="text-[10px] border-border/50 whitespace-nowrap">
            {totalCount} lessons
          </Badge>
          {completedCount === totalCount && totalCount > 0 && (
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="px-4 pb-3 space-y-1 animate-in slide-in-from-top-2 duration-200">
          {module.lessons.length > 0 ? (
            module.lessons.map((lesson: any) => (
              <LessonItem
                key={lesson.id}
                lesson={lesson}
                onContinue={() => onContinueLesson(lesson.id)}
                courseSlug={courseSlug}
              />
            ))
          ) : (
            <p className="text-sm text-muted-foreground py-3 text-center">No lessons in this module</p>
          )}
        </div>
      )}
    </Card>
  );
}

interface LessonItemProps {
  lesson: Lesson;
  onContinue: () => void;
  courseSlug: string;
}

function LessonItem({ lesson, onContinue, courseSlug }: LessonItemProps) {
  const isCompleted = lesson.progress?.is_completed || false;
  const progress = lesson.progress?.progress_percentage || 0;

  return (
    <div className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-muted/10 transition-colors">
      <div className="shrink-0">
        {isCompleted ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        ) : progress > 0 ? (
          <div className="h-4 w-4 relative">
            <div className="absolute inset-0 rounded-full border-2 border-primary/30" />
            <div
              className="absolute inset-0 rounded-full border-2 border-primary"
              style={{ clipPath: `inset(0 ${100 - progress}% 0 0)` }}
            />
          </div>
        ) : (
          <Play className="h-4 w-4 text-primary" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm truncate">
          {lesson.order_number}. {lesson.title}
        </p>
        {progress > 0 && !isCompleted && (
          <p className="text-xs text-muted-foreground">{progress}% complete</p>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {lesson.duration > 0 && (
          <span className="text-xs text-muted-foreground">{lesson.duration} min</span>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={onContinue}
          className="h-7 px-2 rounded-lg text-xs gap-1"
        >
          {isCompleted ? 'Review' : 'Continue'}
          <ArrowUpRight className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}

interface AssessmentItemProps {
  assessment: Assessment;
  onStart: (id: string) => void;
}

function AssessmentItem({ assessment, onStart }: AssessmentItemProps) {
  const isPassed = assessment.passed;
  const bestScore = assessment.best_score;
  const hasAttempts = assessment.attempt_count > 0;

  return (
    <div className="flex items-center justify-between p-3 bg-muted/10 rounded-xl border border-border/30 hover:border-primary/20 transition-all">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-medium text-sm truncate">{assessment.title}</p>
          <Badge className={cn(
            'text-[10px] font-medium border-0',
            assessment.assessment_type === 'certification' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
            assessment.assessment_type === 'professional' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
            'bg-blue-500/10 text-blue-500 border-blue-500/20'
          )}>
            {assessment.assessment_type}
          </Badge>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{assessment.question_count} questions</span>
          <span>•</span>
          <span>{assessment.duration_minutes} min</span>
          <span>•</span>
          <span>{assessment.passing_percentage}% to pass</span>
          {hasAttempts && (
            <>
              <span>•</span>
              <span className="text-amber-500">{assessment.attempt_count} attempt{assessment.attempt_count > 1 ? 's' : ''}</span>
            </>
          )}
          {bestScore !== null && (
            <>
              <span>•</span>
              <span className={isPassed ? 'text-emerald-500' : 'text-amber-500'}>
                Best: {bestScore}%
              </span>
            </>
          )}
          {isPassed && (
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Passed
            </Badge>
          )}
        </div>
      </div>
      <Button
        variant={isPassed ? 'outline' : 'default'}
        size="sm"
        onClick={() => onStart(assessment.id)}
        className="rounded-xl gap-1 shrink-0"
      >
        {isPassed ? 'Review' : hasAttempts ? 'Retry' : 'Start'}
        <ArrowUpRight className="h-3 w-3" />
      </Button>
    </div>
  );
}

function MyCourseDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-24 rounded-xl" />
          <Separator orientation="vertical" className="h-6" />
          <div>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32 mt-1" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function MyCourseDetailPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('My course detail page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <MyCourseDetailContent />
    </ErrorBoundary>
  );
}