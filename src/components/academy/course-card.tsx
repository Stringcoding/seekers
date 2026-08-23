'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Clock,
  Users,
  Star,
  Sparkles,
  CheckCircle,
  Crown,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Loader2,
  BookOpen,
  GraduationCap,
  Award,
  Brain,
  Eye,
  Play,
  Lock,
  Share2,
  Copy,
  Check,
  Tag,
  Circle,
  DollarSign,
  Shield,
  CreditCard,
  Pause,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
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
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  short_description?: string | null;
  fullDescription?: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  difficulty?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  levelColor?: string;
  duration: string;
  estimated_duration?: number;
  lessons: number;
  lessons_count?: number;
  students: number;
  enrolled_count?: number;
  rating: number;
  category: string;
  icon: React.ReactNode;
  image?: string;
  cover_image_url?: string | null;
  thumbnail_url?: string | null;
  isPopular?: boolean;
  isNew?: boolean;
  isFeatured?: boolean;
  is_featured?: boolean;
  price: string | number;
  is_free?: boolean;
  currency?: string;
  progress?: number;
  instructor: {
    name: string;
    role: string;
    avatar: string;
    bio?: string;
  };
  instructor_name?: string | null;
  instructor_avatar?: string | null;
  instructor_bio?: string | null;
  curriculum?: {
    module: string;
    lessons: { title: string; duration: string; type: string }[];
  }[];
  prerequisites?: string[];
  learningOutcomes?: string[];
  includes?: string[];
  views?: number;
  created_at?: string;
  status?: 'draft' | 'published' | 'archived';
  lemon_squeezy_variant_id?: string | null;
  lemon_squeezy_product_id?: string | null;
  [key: string]: any;
}

export interface UserProgress {
  status?: 'not_enrolled' | 'active' | 'completed' | 'paused' | 'expired';
  progress?: number;
  completed_lessons?: number;
  total_lessons?: number;
  days_remaining?: number | null;
  current_lesson_id?: string | null;
  payment_status?: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid?: number;
}

export interface CourseCardProps {
  course: Course;
  userProgress?: UserProgress;
  className?: string;
  variant?: 'default' | 'compact' | 'minimal' | 'featured';
  viewMode?: 'grid' | 'list';
  showActions?: boolean;
  showProgress?: boolean;
  showInstructor?: boolean;
  onSave?: (courseId: string) => void;
  onEnroll?: (courseId: string) => void;
  onContinue?: (slug: string) => void;
  onCopyLink?: (slug: string) => void;
  onCheckout?: (courseId: string) => void;
  onPractice?: (slug: string) => void;
  onToggleSelect?: (id: string) => void;
  isSaved?: boolean;
  isSelected?: boolean;
  isEnrolled?: boolean;
  loading?: boolean;
  index?: number;
  copiedId?: string | null;
  isProcessing?: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const LEVEL_STYLES: Record<string, string> = {
  'Beginner': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  'Intermediate': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'Advanced': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'Expert': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
};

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
} as const;

const STATUS_CONFIG = {
  not_enrolled: {
    label: 'Not Enrolled',
    icon: Circle,
    className: 'bg-muted/10 text-muted-foreground border-border/20',
  },
  active: {
    label: 'In Progress',
    icon: Play,
    className: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  paused: {
    label: 'Paused',
    icon: Pause,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  expired: {
    label: 'Expired',
    icon: Clock,
    className: 'bg-muted/10 text-muted-foreground border-border/20',
  },
} as const;

const GRADIENT_COLORS = [
  'from-blue-500/30 to-indigo-600/20 border-blue-500/30 text-blue-300',
  'from-emerald-500/30 to-teal-600/20 border-emerald-500/30 text-emerald-300',
  'from-purple-500/30 to-pink-600/20 border-purple-500/30 text-purple-300',
  'from-amber-500/30 to-orange-600/20 border-amber-500/30 text-amber-300',
  'from-rose-500/30 to-red-600/20 border-rose-500/30 text-rose-300',
  'from-cyan-500/30 to-blue-600/20 border-cyan-500/30 text-cyan-300',
];

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (amount: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const getInitials = (name: string): string => {
  if (!name?.trim()) return '?';
  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const getDifficultyConfig = (difficulty: string) => {
  return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG] ?? DIFFICULTY_CONFIG.beginner;
};

const getStatusConfig = (status?: string) => {
  if (!status) return STATUS_CONFIG.not_enrolled;
  return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.not_enrolled;
};

const getCategoryIcon = (category: string | null): string => {
  const icons: Record<string, string> = {
    'AI Training': '🤖',
    'Prompt Engineering': '💬',
    'Data Annotation': '📊',
    'Machine Learning': '🧠',
    Languages: '🌍',
    'AI Safety': '🛡️',
    Career: '💼',
    'Software Engineering': '💻',
    Mathematics: '📐',
  };
  return icons[category ?? ''] ?? '📚';
};

// =============================================
// ENROLL BUTTON
// =============================================

interface EnrollButtonProps {
  courseId: string;
  isFree: boolean;
  price: number;
  currency: string;
  isEnrolled: boolean;
  isCompleted: boolean;
  isPaid: boolean;
  hasPaid: boolean;
  needsPayment: boolean;
  onEnroll?: () => void;
  onContinue?: () => void;
  onCheckout?: () => void;
  isProcessing?: boolean;
  className?: string;
  size?: 'default' | 'sm' | 'lg';
}

export function EnrollButton({
  price,
  currency,
  isEnrolled,
  isCompleted,
  isPaid,
  needsPayment,
  onEnroll,
  onContinue,
  onCheckout,
  isProcessing = false,
  className,
  size = 'default',
}: EnrollButtonProps) {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);

  const handleClick = () => {
    if (isEnrolled) {
      onContinue?.();
      return;
    }

    if (isPaid && needsPayment) {
      setShowPaymentDialog(true);
      return;
    }

    onEnroll?.();
  };

  const handleCheckoutConfirm = () => {
    setShowPaymentDialog(false);
    onCheckout?.();
  };

  const getButtonConfig = () => {
    if (isEnrolled) {
      return {
        text: isCompleted ? 'Review Course' : 'Continue Learning',
        icon: isCompleted ? Eye : Play,
        color: 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
      };
    }

    if (isPaid && needsPayment) {
      return {
        text: `Enroll - ${formatCurrency(price, currency)}`,
        icon: Lock,
        color: 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/30 hover:shadow-amber-500/50',
      };
    }

    return {
      text: 'Start Free Course',
      icon: Play,
      color: 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
    };
  };

  const config = getButtonConfig();
  const sizeClasses = {
    sm: 'h-8 text-xs px-3',
    default: 'h-10 text-sm px-4',
    lg: 'h-12 text-base px-6',
  };
  const Icon = config.icon;

  return (
    <>
      <Button
        type="button"
        onClick={handleClick}
        disabled={isProcessing || (isPaid && needsPayment && !onCheckout)}
        className={cn(
          'gap-2 rounded-xl font-semibold shadow-lg transition-all',
          sizeClasses[size],
          config.color,
          className,
        )}
      >
        {isProcessing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Icon className="h-4 w-4" />
            {config.text}
          </>
        )}
      </Button>

      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Crown className="h-5 w-5 text-amber-500" />
              </div>
              Premium Course
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              You're about to enroll in a premium course.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-5 bg-muted/20 rounded-2xl border border-border/40 space-y-2">
              <p className="font-bold text-base">Course Enrollment</p>
              <div className="flex items-center gap-2 pt-1">
                <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 px-3 py-1">
                  {formatCurrency(price, currency)}
                </Badge>
                <Badge variant="outline" className="rounded-full text-xs">
                  One-time payment
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                'Full course access',
                'Certificate of completion',
                'Lifetime access',
                'Practice quizzes',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 text-xs text-muted-foreground flex items-start gap-2.5">
              <Shield className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
              <span className="leading-relaxed">
                You'll be redirected to <strong>Lemon Squeezy</strong> to complete your payment securely.
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowPaymentDialog(false)}
              className="rounded-xl"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleCheckoutConfirm}
              disabled={isProcessing}
              className="rounded-xl gap-2 bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all min-w-[140px]"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Proceed to Checkout
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// =============================================
// MAIN COURSE CARD COMPONENT
// =============================================

export const CourseCard = ({
  course,
  userProgress,
  className,
  variant = 'default',
  viewMode = 'grid',
  showActions = true,
  showProgress = true,
  showInstructor = true,
  onSave,
  onEnroll,
  onContinue,
  onCopyLink,
  onCheckout,
  onPractice,
  onToggleSelect,
  isSaved = false,
  isSelected = false,
  isEnrolled: isEnrolledProp = false,
  loading = false,
  index = 0,
  copiedId = null,
  isProcessing = false,
}: CourseCardProps) => {
  const { addSuccess, addError } = useToast();
  const [isHovered, setIsHovered] = useState(false);
  const [isSavedState, setIsSavedState] = useState(isSaved);
  const [isEnrolling, setIsEnrolling] = useState(false);

  // Update saved state when prop changes
  useEffect(() => {
    setIsSavedState(isSaved);
  }, [isSaved]);

  // Normalize course data
  const normalizedCourse = {
    ...course,
    level: course.level || (course.difficulty ? 
      course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1) : 'Beginner'),
    duration: course.duration || `${course.estimated_duration || 0} min`,
    lessons: course.lessons || course.lessons_count || 0,
    students: course.students || course.enrolled_count || 0,
    isFeatured: course.isFeatured || course.is_featured || false,
    is_free: course.is_free !== undefined ? course.is_free : course.price === 'Free',
    image: course.image || course.cover_image_url || course.thumbnail_url || undefined,
    instructor: course.instructor || {
      name: course.instructor_name || 'AI Seeker Academy',
      role: 'Course Instructor',
      avatar: course.instructor_avatar || '',
      bio: course.instructor_bio || '',
    },
  };

  const isEnrolled = isEnrolledProp || (userProgress?.status && userProgress.status !== 'not_enrolled');
  const isCompleted = userProgress?.status === 'completed';
  const progress = userProgress?.progress ?? course.progress ?? 0;

  const isPaidCourse = !normalizedCourse.is_free && Number(normalizedCourse.price) > 0;
  const hasPaid = userProgress?.payment_status === 'paid' || (userProgress?.amount_paid ?? 0) > 0;
  const needsPayment = isPaidCourse && !hasPaid && !isEnrolled;

  const courseImage = normalizedCourse.image;
  const difficultyConfig = normalizedCourse.difficulty ? getDifficultyConfig(normalizedCourse.difficulty) : null;
  const statusConfig = userProgress?.status ? getStatusConfig(userProgress.status) : STATUS_CONFIG.not_enrolled;

  // Get gradient color
  const getGradientColor = (idx: number) => {
    return GRADIENT_COLORS[idx % GRADIENT_COLORS.length];
  };

  // Get level badge style
  const getLevelStyle = (level: string) => {
    return LEVEL_STYLES[level] || 'bg-white/10 text-muted-foreground border-white/10';
  };

  // Handle save toggle
  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newState = !isSavedState;
    setIsSavedState(newState);
    onSave?.(course.id);
    addSuccess(newState ? 'Course saved successfully' : 'Course removed from saved');
  };

  // Handle enroll
  const handleEnrollClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isEnrolled) {
      onContinue?.(course.slug);
      return;
    }

    if (isPaidCourse && needsPayment) {
      onCheckout?.(course.id);
      return;
    }

    setIsEnrolling(true);
    onEnroll?.(course.id);
    setTimeout(() => {
      setIsEnrolling(false);
      addSuccess('Successfully enrolled in the course! 🎉');
    }, 1500);
  };

  // Handle copy link
  const handleCopyLink = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onCopyLink?.(course.slug);
  };

  // ✅ FIXED: Handle practice - navigates to /academy/practice/[slug]
  const handlePractice = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onPractice) {
      onPractice(course.slug);
    } else {
      // Default navigation if onPractice not provided
      window.location.href = `/academy/practice/${course.slug}`;
    }
  };

  // Handle toggle select
  const handleToggleSelect = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleSelect?.(course.id);
  };

  // Loading state
  if (loading) {
    return (
      <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl space-y-4">
        <Skeleton className="h-44 w-full rounded-2xl bg-white/10" />
        <Skeleton className="h-5 w-3/4 bg-white/10 rounded-lg" />
        <Skeleton className="h-4 w-1/2 bg-white/10 rounded-lg" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 bg-white/10 rounded-full" />
          <Skeleton className="h-6 w-16 bg-white/10 rounded-full" />
        </div>
        <Skeleton className="h-11 w-full bg-white/10 rounded-2xl" />
      </div>
    );
  }

  // =============================================
  // MINIMAL VARIANT
  // =============================================

  if (variant === 'minimal') {
    return (
      <Link href={`/academy/courses/${course.slug}`} className="block group">
        <div
          className={cn(
            'flex items-center gap-3.5 p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10',
            'hover:bg-white/10 hover:border-primary/40 transition-all duration-300 shadow-lg',
            className
          )}
        >
          <div
            className={cn(
              'w-11 h-11 rounded-2xl bg-gradient-to-br flex items-center justify-center text-lg border shadow-inner flex-shrink-0',
              getGradientColor(index)
            )}
          >
            {getCategoryIcon(normalizedCourse.category)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                {normalizedCourse.title}
              </span>
              {normalizedCourse.isNew && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30 flex items-center gap-1">
                  <Sparkles className="h-2.5 w-2.5" />
                  New
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-primary/70" />
                {normalizedCourse.duration}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span className="flex items-center gap-1">
                <BookOpen className="h-3 w-3 text-primary/70" />
                {normalizedCourse.lessons} lessons
              </span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 group-hover:border-primary/30 transition-all">
            <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </Link>
    );
  }

  // =============================================
  // COMPACT VARIANT
  // =============================================

  if (variant === 'compact') {
    return (
      <div className="block group">
        <div
          className={cn(
            'p-5 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10',
            'hover:bg-white/10 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300',
            className
          )}
        >
          <div className="flex items-start gap-4">
            <div
              className={cn(
                'w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-xl border shadow-inner flex-shrink-0',
                getGradientColor(index)
              )}
            >
              {getCategoryIcon(normalizedCourse.category)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Link href={`/academy/courses/${course.slug}`}>
                  <h4 className="font-bold text-base text-foreground group-hover:text-primary transition-colors truncate">
                    {normalizedCourse.title}
                  </h4>
                </Link>
                {normalizedCourse.isPopular && (
                  <Sparkles className="h-4 w-4 text-primary flex-shrink-0 animate-pulse" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1.5">
                <span className={cn('px-2.5 py-0.5 rounded-full text-[10px] font-bold border', getLevelStyle(normalizedCourse.level))}>
                  {normalizedCourse.level}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3 text-primary/70" />
                  {normalizedCourse.duration}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3 text-primary/70" />
                  {normalizedCourse.students.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* ✅ Practice Button - Compact */}
          <div className="mt-3 flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePractice}
              className="flex-1 gap-1.5 rounded-xl text-xs h-8"
            >
              <Brain className="h-3.5 w-3.5" />
              Practice
            </Button>
            {showActions && (
              <button
                onClick={handleSave}
                className="p-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 text-foreground transition-all"
                aria-label="Save course"
              >
                {isSavedState ? (
                  <BookmarkCheck className="h-3.5 w-3.5 text-primary" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>

          {showProgress && normalizedCourse.progress !== undefined && (
            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground font-medium">
                <span>Progress</span>
                <span className="text-primary font-bold">{normalizedCourse.progress}%</span>
              </div>
              <Progress value={normalizedCourse.progress} className="h-1.5 bg-white/10" />
            </div>
          )}
        </div>
      </div>
    );
  }

  // =============================================
  // FEATURED VARIANT
  // =============================================

  if (variant === 'featured') {
    return (
      <div className="block group">
        <div
          className={cn(
            'p-6 md:p-8 rounded-3xl bg-gradient-to-br from-primary/10 via-white/5 to-purple-600/10 backdrop-blur-2xl',
            'border border-primary/30 hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 relative overflow-hidden',
            className
          )}
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          <div className="absolute top-4 right-4 z-10">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-primary to-purple-600 text-white text-xs font-bold shadow-lg shadow-primary/25 flex items-center gap-1.5 border border-white/20">
              <Crown className="h-3.5 w-3.5" />
              Featured Masterclass
            </span>
          </div>

          <div className="flex items-start gap-5 relative z-10">
            <div
              className={cn(
                'w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-gradient-to-br flex items-center justify-center text-3xl border shadow-xl flex-shrink-0',
                getGradientColor(index)
              )}
            >
              {getCategoryIcon(normalizedCourse.category)}
            </div>

            <div className="flex-1 min-w-0 pr-16 md:pr-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <Link href={`/academy/courses/${course.slug}`}>
                  <h3 className="text-xl md:text-2xl font-bold font-heading text-foreground group-hover:text-primary transition-colors">
                    {normalizedCourse.title}
                  </h3>
                </Link>
                {normalizedCourse.isNew && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    New
                  </span>
                )}
              </div>

              <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                {normalizedCourse.short_description || normalizedCourse.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-white/10 text-sm">
                <span className={cn('px-3 py-1 rounded-full text-xs font-bold border', getLevelStyle(normalizedCourse.level))}>
                  {normalizedCourse.level}
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-4 w-4 text-primary/70" />
                  {normalizedCourse.duration}
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="h-4 w-4 text-primary/70" />
                  {normalizedCourse.students.toLocaleString()} students
                </span>
                <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {normalizedCourse.rating}
                </span>
              </div>
            </div>
          </div>

          {showActions && (
            <div className="flex items-center justify-between mt-6 pt-5 border-t border-white/10 relative z-10">
              <div className="font-mono font-bold text-lg text-primary">
                {normalizedCourse.is_free ? 'Free Course' : `$${normalizedCourse.price}`}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSave}
                  className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 text-foreground transition-all"
                  aria-label="Save course"
                >
                  {isSavedState ? (
                    <BookmarkCheck className="h-4 w-4 text-primary" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </button>

                {/* ✅ Practice Button - Featured */}
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePractice}
                  className="rounded-2xl gap-1.5 border-white/20 hover:border-primary/40"
                >
                  <Brain className="h-4 w-4" />
                  Practice
                </Button>

                <Button
                  onClick={handleEnrollClick}
                  disabled={isEnrolling || isProcessing}
                  className="rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-lg shadow-primary/25 h-11 px-6"
                >
                  {isEnrolled ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      {isCompleted ? 'Review' : 'Continue'}
                    </>
                  ) : isEnrolling || isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Enrolling...
                    </>
                  ) : (
                    <>
                      {normalizedCourse.is_free ? 'Start Learning' : 'Enroll Now'}
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =============================================
  // DEFAULT VARIANT (Grid/List)
  // =============================================

  const StatusIcon = statusConfig.icon;

  return (
    <div className="block group h-full">
      <div
        className={cn(
          'p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10',
          'hover:bg-white/10 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10',
          'transition-all duration-300 flex flex-col justify-between h-full relative overflow-hidden',
          viewMode === 'list' && 'md:flex-row md:items-center gap-6',
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Top Glow Accent */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className="space-y-4 flex-1">
          {/* Card Media */}
          <div
            className={cn(
              'w-full h-44 rounded-2xl bg-gradient-to-br flex flex-col items-center justify-center text-4xl border shadow-inner relative overflow-hidden transition-transform duration-500',
              getGradientColor(index),
              isHovered && 'scale-[1.02]'
            )}
          >
            {courseImage ? (
              <img
                src={courseImage}
                alt={normalizedCourse.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 z-10">
                <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-primary shadow-xl">
                  {getCategoryIcon(normalizedCourse.category)}
                </div>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {normalizedCourse.category}
                </span>
              </div>
            )}

            {/* Badges over media */}
            <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-20">
              {normalizedCourse.isFeatured && (
                <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold shadow-lg flex items-center gap-1 border border-white/20">
                  <Crown className="h-3 w-3" />
                  Featured
                </span>
              )}
              {normalizedCourse.isPopular && (
                <span className="px-2.5 py-1 rounded-full bg-primary/80 backdrop-blur-md text-white text-[11px] font-bold shadow-lg flex items-center gap-1 border border-white/20">
                  <Star className="h-3 w-3 fill-white" />
                  Popular
                </span>
              )}
              {normalizedCourse.isNew && (
                <span className="px-2.5 py-1 rounded-full bg-amber-500/80 backdrop-blur-md text-white text-[11px] font-bold shadow-lg flex items-center gap-1 border border-white/20">
                  <Sparkles className="h-3 w-3" />
                  New
                </span>
              )}
              {isEnrolled && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/80 backdrop-blur-md text-white text-[11px] font-bold shadow-lg flex items-center gap-1 border border-white/20">
                  <CheckCircle className="h-3 w-3" />
                  {isCompleted ? 'Completed' : 'Enrolled'}
                </span>
              )}
              {needsPayment && (
                <span className="px-2.5 py-1 rounded-full bg-amber-500/80 backdrop-blur-md text-white text-[11px] font-bold shadow-lg flex items-center gap-1 border border-white/20 animate-pulse">
                  <Lock className="h-3 w-3" />
                  Premium
                </span>
              )}
            </div>

            {/* Price badge */}
            <div className="absolute bottom-3 left-3 z-20">
              <Badge
                className={cn(
                  'text-xs font-bold px-4 py-1.5 shadow-lg border-0',
                  normalizedCourse.is_free
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
                )}
              >
                {normalizedCourse.is_free ? 'Free' : formatCurrency(Number(normalizedCourse.price), normalizedCourse.currency || 'USD')}
              </Badge>
            </div>

            {/* Difficulty badge */}
            {difficultyConfig && (
              <div className="absolute bottom-3 right-3 z-20">
                <Badge
                  className={cn(
                    'text-[10px] font-semibold shadow-lg border-0',
                    difficultyConfig.color,
                  )}
                >
                  {difficultyConfig.emoji} {difficultyConfig.label}
                </Badge>
              </div>
            )}

            {/* Admin select checkbox */}
            {onToggleSelect && (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleSelect(course.id)}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleSelect(course.id);
                }}
                className="absolute top-3 left-3 rounded border-2 border-white/60 bg-white/20 backdrop-blur-sm z-20"
                aria-label={`Select ${normalizedCourse.title}`}
              />
            )}
          </div>

          {/* Title & Info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Link href={`/academy/courses/${course.slug}`}>
                <h3 className="font-bold text-lg font-heading text-foreground group-hover:text-primary transition-colors line-clamp-1">
                  {normalizedCourse.title}
                </h3>
              </Link>
              {isEnrolled && (
                <Badge className={cn('text-[10px] border-0', statusConfig.className)}>
                  <StatusIcon className="h-3 w-3 mr-1" />
                  {statusConfig.label}
                </Badge>
              )}
            </div>

            {viewMode === 'grid' && (
              <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                {normalizedCourse.short_description || normalizedCourse.description}
              </p>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold border', getLevelStyle(normalizedCourse.level))}>
                {normalizedCourse.level}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-muted-foreground text-xs font-medium border border-white/10 flex items-center gap-1">
                <Clock className="h-3 w-3 text-primary/70" />
                {normalizedCourse.duration}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-muted-foreground text-xs font-medium border border-white/10 flex items-center gap-1">
                <BookOpen className="h-3 w-3 text-primary/70" />
                {normalizedCourse.lessons} lessons
              </span>
              {normalizedCourse.rating > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-amber-400 text-xs font-medium border border-white/10 flex items-center gap-1">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {normalizedCourse.rating.toFixed(1)}
                </span>
              )}
            </div>
          </div>

          {/* Instructor */}
          {showInstructor && normalizedCourse.instructor && (
            <div className="flex items-center gap-2.5 pt-2 border-t border-white/5">
              <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary overflow-hidden">
                {normalizedCourse.instructor.avatar ? (
                  <img
                    src={normalizedCourse.instructor.avatar}
                    alt={normalizedCourse.instructor.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  getInitials(normalizedCourse.instructor.name)
                )}
              </div>
              <div className="text-xs">
                <span className="font-medium text-foreground">{normalizedCourse.instructor.name}</span>
                <span className="text-muted-foreground block text-[10px]">{normalizedCourse.instructor.role}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={cn(
          'mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-4',
          viewMode === 'list' && 'mt-0 pt-0 border-t-0 md:border-l md:pl-6 md:min-w-[240px] flex-col md:items-end justify-center'
        )}>
          <div>
            <div className="font-mono font-bold text-lg text-primary">
              {normalizedCourse.is_free ? 'Free' : `$${normalizedCourse.price}`}
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3 text-primary/70" />
                {normalizedCourse.students.toLocaleString()}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-amber-400 font-semibold">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {normalizedCourse.rating.toFixed(1)}
              </span>
            </div>
          </div>

          {showActions && (
            <div className="flex items-center gap-2">
              {/* ✅ PRACTICE BUTTON - FIXED WITH CORRECT LINK */}
              <Link href={`/academy/practice/${course.slug}`}>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-10 w-10 flex-shrink-0 rounded-xl border-border/40 hover:border-primary/30 transition-all"
                        aria-label="Practice"
                      >
                        <Brain className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Practice with random questions</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Link>

              {/* SAVE/BOOKMARK */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={handleSave}
                      className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 text-foreground transition-all"
                      aria-label="Save course"
                    >
                      {isSavedState ? (
                        <BookmarkCheck className="h-4 w-4 text-primary" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{isSavedState ? 'Unsave' : 'Save'}</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* COPY LINK */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handleCopyLink}
                      className="h-10 w-10 flex-shrink-0 rounded-xl border-border/40 hover:border-primary/30 transition-all"
                      aria-label="Copy link"
                    >
                      {copiedId === course.slug ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Copy link</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* ENROLL/CONTINUE */}
              <EnrollButton
                courseId={course.id}
                isFree={normalizedCourse.is_free ?? false}
                price={Number(normalizedCourse.price) || 0}
                currency={normalizedCourse.currency || 'USD'}
                isEnrolled={!!isEnrolled}
                isCompleted={isCompleted}
                isPaid={isPaidCourse}
                hasPaid={!!hasPaid}
                needsPayment={needsPayment}
                onEnroll={() => onEnroll?.(course.id)}
                onContinue={() => onContinue?.(course.slug)}
                onCheckout={() => onCheckout?.(course.id)}
                isProcessing={isProcessing || isEnrolling}
                size="default"
                className="flex-1"
              />
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {showProgress && isEnrolled && (
          <div className="mt-4 pt-3 border-t border-white/5 space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-muted-foreground">Course Progress</span>
              <span className="text-primary font-bold">{progress}%</span>
            </div>
            <Progress value={progress} className="h-1.5 bg-white/10" />
            {userProgress?.days_remaining !== undefined && userProgress.days_remaining !== null && 
             userProgress.days_remaining <= 7 && userProgress.days_remaining > 0 && (
              <p className="text-[10px] text-amber-500 mt-1 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {userProgress.days_remaining} days left
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseCard;