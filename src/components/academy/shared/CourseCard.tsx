'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Clock,
  Users,
  Star,
  CheckCircle2,
  Play,
  Lock,
  Crown,
  Eye,
  Share2,
  Copy,
  Check,
  Tag,
  Circle,
  DollarSign,
  Shield,
  CreditCard,
  Loader2,
  Pause,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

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

// =============================================
// TYPES
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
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

  lemon_squeezy_variant_id: string | null;
  lemon_squeezy_product_id: string | null;
}

interface UserProgress {
  status?: 'not_enrolled' | 'active' | 'completed' | 'paused' | 'expired';
  progress?: number;
  completed_lessons?: number;
  total_lessons?: number;
  days_remaining?: number | null;
  current_lesson_id?: string | null;
  payment_status?: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid?: number;
}

interface CourseCardProps {
  course: Course;
  userProgress?: UserProgress;
  onClick?: () => void;
  onEnroll?: (courseId: string) => void;
  onContinue?: (slug: string) => void;
  onCopyLink?: (slug: string) => void;
  onCheckout?: (courseId: string) => void;
  viewMode?: 'grid' | 'list';
  className?: string;
  copiedId?: string | null;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
  showActions?: boolean;
  isProcessing?: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: {
    label: 'Beginner',
    emoji: '🌱',
    color:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  intermediate: {
    label: 'Intermediate',
    emoji: '🌿',
    color:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  advanced: {
    label: 'Advanced',
    emoji: '🚀',
    color:
      'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },
  expert: {
    label: 'Expert',
    emoji: '🏆',
    color:
      'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
} as const;

const STATUS_CONFIG = {
  not_enrolled: {
    label: 'Not Enrolled',
    icon: Circle,
    className:
      'bg-muted/10 text-muted-foreground border-border/20',
  },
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
    icon: Pause,
    className:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  expired: {
    label: 'Expired',
    icon: Clock,
    className:
      'bg-muted/10 text-muted-foreground border-border/20',
  },
} as const;

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (
  amount: number,
  currency = 'USD',
): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getInitials = (name: string): string => {
  if (!name.trim()) {
    return '?';
  }

  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const getDifficultyConfig = (
  difficulty: Course['difficulty'],
) => {
  return (
    DIFFICULTY_CONFIG[difficulty] ??
    DIFFICULTY_CONFIG.beginner
  );
};

const getStatusConfig = (
  status?: UserProgress['status'],
) => {
  if (!status) {
    return STATUS_CONFIG.not_enrolled;
  }

  return (
    STATUS_CONFIG[status] ??
    STATUS_CONFIG.not_enrolled
  );
};

const getCategoryIcon = (
  category: string | null,
): string => {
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
  courseId: _courseId,
  isFree: _isFree,
  price,
  currency,
  isEnrolled,
  isCompleted,
  isPaid,
  hasPaid: _hasPaid,
  needsPayment,
  onEnroll,
  onContinue,
  onCheckout,
  isProcessing = false,
  className,
  size = 'default',
}: EnrollButtonProps) {
  const [showPaymentDialog, setShowPaymentDialog] =
    useState(false);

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
        text: isCompleted
          ? 'Review Course'
          : 'Continue Learning',
        icon: isCompleted ? Eye : Play,
        color:
          'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
      };
    }

    if (isPaid && needsPayment) {
      return {
        text: `Enroll - ${formatCurrency(price, currency)}`,
        icon: Lock,
        color:
          'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/30 hover:shadow-amber-500/50',
      };
    }

    return {
      text: 'Start Free Course',
      icon: Play,
      color:
        'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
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
        disabled={
          isProcessing ||
          (isPaid && needsPayment && !onCheckout)
        }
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

      <Dialog
        open={showPaymentDialog}
        onOpenChange={setShowPaymentDialog}
      >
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
              <p className="font-bold text-base">
                Course Enrollment
              </p>

              <div className="flex items-center gap-2 pt-1">
                <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 px-3 py-1">
                  {formatCurrency(price, currency)}
                </Badge>

                <Badge
                  variant="outline"
                  className="rounded-full text-xs"
                >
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
                <div
                  key={item}
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 text-xs text-muted-foreground flex items-start gap-2.5">
              <Shield className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />

              <span className="leading-relaxed">
                You'll be redirected to{' '}
                <strong>Lemon Squeezy</strong> to complete
                your payment securely.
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
// COURSE CARD
// =============================================

export function CourseCard({
  course,
  userProgress,
  onClick,
  onEnroll,
  onContinue,
  onCopyLink,
  onCheckout,
  viewMode = 'grid',
  className,
  copiedId,
  isSelected = false,
  onToggleSelect,
  showActions = true,
  isProcessing = false,
}: CourseCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const difficultyConfig = getDifficultyConfig(
    course.difficulty,
  );

  const statusConfig = getStatusConfig(
    userProgress?.status,
  );

  const isEnrolled =
    userProgress?.status !== undefined &&
    userProgress.status !== 'not_enrolled';

  const isCompleted =
    userProgress?.status === 'completed';

  const progress = userProgress?.progress ?? 0;

  const isPaidCourse =
    !course.is_free && course.price > 0;

  const hasPaid =
    userProgress?.payment_status === 'paid' ||
    (userProgress?.amount_paid !== undefined &&
      userProgress.amount_paid > 0);

  const needsPayment =
    isPaidCourse && !hasPaid && !isEnrolled;

  /*
   * IMPORTANT:
   *
   * Using ?? gives us a value that is either a string
   * or undefined. This completely eliminates the
   * string | null TypeScript problem with <img src>.
   */
  const courseImage =
    course.cover_image_url ??
    course.thumbnail_url ??
    undefined;

  const handleEnroll = (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation();
    onEnroll?.(course.id);
  };

  const handleContinue = (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation();
    onContinue?.(course.slug);
  };

  const handleCheckout = (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation();
    onCheckout?.(course.id);
  };

  const handleCopyLink = (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation();
    onCopyLink?.(course.slug);
  };

  const handleCardClick = () => {
    onClick?.();
  };

  const handleToggleSelect = (
    e: React.MouseEvent<HTMLInputElement>,
  ) => {
    e.stopPropagation();
    onToggleSelect?.(course.id);
  };

  // =============================================
  // LIST VIEW
  // =============================================

  if (viewMode === 'list') {
    return (
      <Card
        className={cn(
          'overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 transition-all duration-300',
          'hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5',
          isHovered && 'transform scale-[1.01]',
          isSelected &&
            'border-primary ring-2 ring-primary/20',
          className,
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleCardClick}
      >
        <div className="flex flex-col md:flex-row gap-4 p-4">
          {/* Thumbnail */}
          <div className="relative w-full md:w-48 h-32 md:h-auto flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5">
            {courseImage ? (
              <img
                src={courseImage}
                alt={course.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl">
                {getCategoryIcon(course.category)}
              </div>
            )}

            {course.is_featured && (
              <Badge className="absolute top-2 right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg">
                <Crown className="h-3 w-3 mr-1 fill-white" />
                Featured
              </Badge>
            )}

            {isEnrolled && (
              <Badge className="absolute bottom-2 left-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 text-[10px] shadow-lg">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                {isCompleted
                  ? 'Completed'
                  : 'Enrolled'}
              </Badge>
            )}

            {needsPayment && (
              <Badge className="absolute bottom-2 right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg animate-pulse">
                <Lock className="h-3 w-3 mr-1" />
                Premium
              </Badge>
            )}

            {onToggleSelect && (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() =>
                  onToggleSelect(course.id)
                }
                onClick={handleToggleSelect}
                className="absolute top-2 left-2 rounded border-2 border-white/60 bg-white/20 backdrop-blur-sm"
                aria-label={`Select ${course.title}`}
              />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    className={cn(
                      'text-[10px] font-medium border-0',
                      difficultyConfig.color,
                    )}
                  >
                    {difficultyConfig.emoji}{' '}
                    {difficultyConfig.label}
                  </Badge>

                  <Badge
                    className={statusConfig.className}
                  >
                    <statusConfig.icon className="h-3 w-3 mr-1" />
                    {statusConfig.label}
                  </Badge>

                  {course.is_free ? (
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                      Free
                    </Badge>
                  ) : (
                    <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                      {formatCurrency(
                        course.price,
                        course.currency,
                      )}
                    </Badge>
                  )}
                </div>

                <Link
                  href={`/academy/courses/${course.slug}`}
                >
                  <h3 className="font-semibold hover:text-primary transition-colors mt-1">
                    {course.title}
                  </h3>
                </Link>

                {course.short_description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                    {course.short_description}
                  </p>
                )}

                {course.instructor && (
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    <div className="h-5 w-5 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-[8px] font-bold text-primary border border-primary/20 overflow-hidden">
                      {course.instructor_avatar ? (
                        <img
                          src={course.instructor_avatar}
                          alt={course.instructor}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(course.instructor)
                      )}
                    </div>

                    {course.instructor}
                  </div>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                {course.lessons_count || 0} lessons
              </span>

              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {course.estimated_duration || 0} min
              </span>

              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {course.enrolled_count || 0} students
              </span>

              {course.rating > 0 && (
                <>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

                  <span className="flex items-center gap-1 text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    {course.rating.toFixed(1)}
                  </span>
                </>
              )}

              {course.category && (
                <>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

                  <span className="flex items-center gap-1">
                    <Tag className="h-3.5 w-3.5" />
                    {course.category}
                  </span>
                </>
              )}
            </div>

            {/* Progress */}
            {isEnrolled && (
              <div className="mt-2">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">
                    Progress
                  </span>

                  <span className="font-medium">
                    {progress}%
                  </span>
                </div>

                <Progress
                  value={progress}
                  className="h-1.5 bg-muted/30"
                />

                {userProgress?.days_remaining !==
                  null &&
                  userProgress?.days_remaining !==
                    undefined &&
                  userProgress.days_remaining <= 7 &&
                  userProgress.days_remaining > 0 && (
                    <p className="text-[10px] text-amber-500 mt-1 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {userProgress.days_remaining}{' '}
                      days left
                    </p>
                  )}
              </div>
            )}

            {/* Actions */}
            {showActions && (
              <div className="flex items-center gap-2 mt-3">
                <EnrollButton
                  courseId={course.id}
                  isFree={course.is_free}
                  price={course.price}
                  currency={course.currency}
                  isEnrolled={!!isEnrolled}
                  isCompleted={isCompleted}
                  isPaid={isPaidCourse}
                  hasPaid={!!hasPaid}
                  needsPayment={needsPayment}
                  onEnroll={handleEnroll}
                  onContinue={handleContinue}
                  onCheckout={handleCheckout}
                  isProcessing={isProcessing}
                  size="sm"
                />

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 rounded-xl border-border/40 hover:border-primary/30 transition-all"
                        onClick={handleCopyLink}
                      >
                        {copiedId === course.slug ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </TooltipTrigger>

                    <TooltipContent>
                      Copy link
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <Link
                  href={`/academy/courses/${course.slug}`}
                >
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-xl text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </Card>
    );
  }

  // =============================================
  // GRID VIEW
  // =============================================

  return (
    <Card
      className={cn(
        'overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 transition-all duration-300 group',
        'hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5',
        isHovered && 'transform scale-[1.02]',
        isSelected &&
          'border-primary ring-2 ring-primary/20',
        className,
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
    >
      {/* Cover Image */}
      <div className="relative h-48 bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
        {courseImage ? (
          <img
            src={courseImage}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">
            {getCategoryIcon(course.category)}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {course.is_featured && (
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg px-3 py-1">
              <Crown className="h-3 w-3 mr-1 fill-white" />
              Featured
            </Badge>
          )}

          {isEnrolled && (
            <Badge className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 text-[10px] shadow-lg px-3 py-1">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              {isCompleted
                ? 'Completed'
                : 'Enrolled'}
            </Badge>
          )}

          {needsPayment && (
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg px-3 py-1 animate-pulse">
              <Lock className="h-3 w-3 mr-1" />
              Premium
            </Badge>
          )}
        </div>

        {/* Price */}
        <div className="absolute bottom-3 left-3">
          <Badge
            className={cn(
              'text-xs font-bold px-4 py-1.5 shadow-lg border-0',
              course.is_free
                ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
                : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
            )}
          >
            {course.is_free
              ? 'Free'
              : formatCurrency(
                  course.price,
                  course.currency,
                )}
          </Badge>
        </div>

        {/* Difficulty */}
        <div className="absolute bottom-3 right-3">
          <Badge
            className={cn(
              'text-[10px] font-semibold shadow-lg border-0',
              difficultyConfig.color,
            )}
          >
            {difficultyConfig.emoji}{' '}
            {difficultyConfig.label}
          </Badge>
        </div>

        {onToggleSelect && (
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() =>
              onToggleSelect(course.id)
            }
            onClick={handleToggleSelect}
            className="absolute top-3 left-3 rounded border-2 border-white/60 bg-white/20 backdrop-blur-sm"
            aria-label={`Select ${course.title}`}
          />
        )}
      </div>

      {/* Content */}
      <div className="p-5 space-y-3">
        {/* Category */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium">
            {course.category || 'Uncategorized'}
          </span>

          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {course.enrolled_count || 0}
          </span>

          {course.rating > 0 && (
            <>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

              <span className="flex items-center gap-1 text-amber-500">
                <Star className="h-3 w-3 fill-amber-500" />
                {course.rating.toFixed(1)}
              </span>
            </>
          )}
        </div>

        {/* Title */}
        <Link
          href={`/academy/courses/${course.slug}`}
          className="block"
        >
          <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
            {course.title}
          </h3>
        </Link>

        {/* Description */}
        {course.short_description && (
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {course.short_description}
          </p>
        )}

        {/* Instructor */}
        {course.instructor && (
          <div className="flex items-center gap-2 text-xs">
            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20 overflow-hidden">
              {course.instructor_avatar ? (
                <img
                  src={course.instructor_avatar}
                  alt={course.instructor}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(course.instructor)
              )}
            </div>

            <span className="text-muted-foreground">
              {course.instructor}
            </span>
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground pt-2 border-t border-border/30">
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {course.estimated_duration || 0} min
          </span>

          <span className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            {course.lessons_count || 0} lessons
          </span>

          <span className="flex items-center gap-1.5 ml-auto">
            <Eye className="h-3.5 w-3.5" />
            {course.views || 0}
          </span>
        </div>

        {/* Progress */}
        {isEnrolled && (
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">
                Progress
              </span>

              <span className="font-medium">
                {progress}%
              </span>
            </div>

            <Progress
              value={progress}
              className="h-1.5 bg-muted/30"
            />

            {userProgress?.days_remaining !==
              null &&
              userProgress?.days_remaining !==
                undefined &&
              userProgress.days_remaining <= 7 &&
              userProgress.days_remaining > 0 && (
                <p className="text-[10px] text-amber-500 mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {userProgress.days_remaining} days
                  left
                </p>
              )}
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex items-center gap-2 pt-1">
            <EnrollButton
              courseId={course.id}
              isFree={course.is_free}
              price={course.price}
              currency={course.currency}
              isEnrolled={!!isEnrolled}
              isCompleted={isCompleted}
              isPaid={isPaidCourse}
              hasPaid={!!hasPaid}
              needsPayment={needsPayment}
              onEnroll={handleEnroll}
              onContinue={handleContinue}
              onCheckout={handleCheckout}
              isProcessing={isProcessing}
              size="default"
              className="flex-1"
            />

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 flex-shrink-0 rounded-xl border-border/40 hover:border-primary/30 transition-all"
                    onClick={handleCopyLink}
                  >
                    {copiedId === course.slug ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Share2 className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>

                <TooltipContent>
                  Share
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Link
              href={`/academy/courses/${course.slug}`}
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-10 w-10 flex-shrink-0 rounded-xl text-muted-foreground hover:text-primary transition-colors"
              >
                <Eye className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Card>
  );
}

// =============================================
// DEFAULT EXPORT
// =============================================

export default CourseCard;