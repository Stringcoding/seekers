'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  Eye,
  FileText,
  Lock,
  Loader2,
  RefreshCw,
  Shield,
  Share2,
  Star,
  Target,
  Trophy,
  Users,
  XCircle,
  Crown,
  Brain,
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

  created_at: string;
  updated_at: string;

  // Aggregated
  attempt_count?: number;
  completed_count?: number;
  pass_count?: number;
  avg_score?: number;

  // Course information
  course_id?: string | null;
  course_title?: string | null;
  course_slug?: string | null;

  // Payment
  lemon_squeezy_variant_id?: string | null;
  lemon_squeezy_product_id?: string | null;
}

interface UserProgress {
  status?:
    | 'not_started'
    | 'in_progress'
    | 'completed'
    | 'passed'
    | 'failed';

  best_score?: number | null;
  attempts_count?: number;
  last_attempt_at?: string | null;

  is_passed?: boolean;

  payment_status?: 'pending' | 'paid' | 'failed' | 'refunded';

  amount_paid?: number;

  has_active_attempt?: boolean;
  active_attempt_id?: string | null;
}

interface AssessmentCardProps {
  assessment: Assessment;

  userProgress?: UserProgress;

  onClick?: () => void;

  onStart?: (assessmentId: string) => void;

  onContinue?: (assessmentId: string) => void;

  onRetry?: (assessmentId: string) => void;

  onCopyLink?: (slug: string) => void;

  onCheckout?: (assessmentId: string) => void;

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

const TYPE_CONFIG = {
  practice: {
    label: 'Practice',
    emoji: '📝',
    color:
      'bg-blue-500/10 text-blue-500 border-blue-500/20',
    description:
      'Test your knowledge with unlimited practice',
    icon: Brain,
  },

  course: {
    label: 'Course Assessment',
    emoji: '📚',
    color:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    description:
      'Complete your course with a final assessment',
    icon: BookOpen,
  },

  professional: {
    label: 'Professional',
    emoji: '🏆',
    color:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
    description:
      'Validate your skills with professional assessment',
    icon: Trophy,
  },

  certification: {
    label: 'Certification',
    emoji: '🎓',
    color:
      'bg-purple-500/10 text-purple-500 border-purple-500/20',
    description:
      'Earn a certification with official examination',
    icon: Award,
  },
} as const;

const STATUS_CONFIG = {
  not_started: {
    label: 'Not Started',
    icon: AlertCircle,
    className:
      'bg-muted/10 text-muted-foreground border-border/20',
  },

  in_progress: {
    label: 'In Progress',
    icon: Clock,
    className:
      'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },

  passed: {
    label: 'Passed',
    icon: CheckCircle2,
    className:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },

  failed: {
    label: 'Failed',
    icon: XCircle,
    className:
      'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },

  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    className:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
} as const;

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (
  amount: number,
  currency: string = 'USD',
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

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getStatusConfig = (
  status?: UserProgress['status'],
) => {
  if (!status) {
    return STATUS_CONFIG.not_started;
  }

  return (
    STATUS_CONFIG[status] ??
    STATUS_CONFIG.not_started
  );
};

// =============================================
// ENROLL BUTTON
// =============================================

interface AssessmentEnrollButtonProps {
  isFree: boolean;

  price: number;

  currency: string;

  isStarted: boolean;

  isInProgress: boolean;

  isPassed: boolean;

  isPaid: boolean;

  hasPaid: boolean;

  needsPayment: boolean;

  onStart?: () => void;

  onContinue?: () => void;

  onRetry?: () => void;

  onCheckout?: () => void;

  isProcessing?: boolean;

  className?: string;

  size?: 'sm' | 'default' | 'lg';
}

export function AssessmentEnrollButton({
  isFree,
  price,
  currency,
  isStarted,
  isInProgress,
  isPassed,
  isPaid,
  hasPaid,
  needsPayment,
  onStart,
  onContinue,
  onRetry,
  onCheckout,
  isProcessing = false,
  className,
  size = 'default',
}: AssessmentEnrollButtonProps) {
  const [showPaymentDialog, setShowPaymentDialog] =
    useState(false);

  // =============================================
  // BUTTON CLICK
  // =============================================

  const handleClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    // Prevent the AssessmentCard's onClick from firing.
    event.stopPropagation();

    // Continue an active assessment.
    if (isStarted && isInProgress) {
      onContinue?.();
      return;
    }

    // Premium assessment requiring payment.
    if (isPaid && needsPayment) {
      setShowPaymentDialog(true);
      return;
    }

    // Retry an assessment that has already been attempted.
    if (isStarted && !isInProgress) {
      onRetry?.();
      return;
    }

    // Start a new assessment.
    onStart?.();
  };

  // =============================================
  // CHECKOUT
  // =============================================

  const handleCheckoutConfirm = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();

    setShowPaymentDialog(false);

    onCheckout?.();
  };

  // =============================================
  // BUTTON CONFIG
  // =============================================

  const getButtonConfig = () => {
    if (isStarted && isInProgress) {
      return {
        text: 'Continue',
        icon: Clock,
        color:
          'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-amber-500/30',
      };
    }

    if (isPassed) {
      return {
        text: 'Review',
        icon: Eye,
        color:
          'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
      };
    }

    if (isStarted && !isInProgress) {
      return {
        text: 'Retry',
        icon: RefreshCw,
        color:
          'bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50',
      };
    }

    if (isPaid && needsPayment) {
      return {
        text: `Unlock - ${formatCurrency(
          price,
          currency,
        )}`,
        icon: Lock,
        color:
          'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/30 hover:shadow-amber-500/50',
      };
    }

    return {
      text: 'Start Assessment',
      icon: Target,
      color:
        'bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50',
    };
  };

  const config = getButtonConfig();

  const ConfigIcon = config.icon;

  const sizeClasses = {
    sm: 'h-8 text-xs px-3',
    default: 'h-10 text-sm px-4',
    lg: 'h-12 text-base px-6',
  };

  // =============================================
  // RENDER
  // =============================================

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
            <ConfigIcon className="h-4 w-4" />
            {config.text}
          </>
        )}
      </Button>

      {/* =========================================
          PAYMENT DIALOG
          ========================================= */}

      <Dialog
        open={showPaymentDialog}
        onOpenChange={setShowPaymentDialog}
      >
        <DialogContent
          className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Crown className="h-5 w-5 text-amber-500" />
              </div>

              Premium Assessment
            </DialogTitle>

            <DialogDescription className="text-muted-foreground">
              You're about to purchase access to this
              assessment.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Price */}
            <div className="p-5 bg-muted/20 rounded-2xl border border-border/40 space-y-2">
              <p className="font-bold text-base">
                Assessment Access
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

            {/* Benefits */}
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                <span>Full assessment access</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                <span>Certificate on passing</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                <span>Multiple attempts included</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                <span>Detailed score report</span>
              </div>
            </div>

            {/* Security message */}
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
              onClick={(event) => {
                event.stopPropagation();
                setShowPaymentDialog(false);
              }}
              className="rounded-xl"
              disabled={isProcessing}
            >
              Cancel
            </Button>

            <Button
              type="button"
              onClick={handleCheckoutConfirm}
              disabled={isProcessing || !onCheckout}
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
// MAIN ASSESSMENT CARD
// =============================================

export function AssessmentCard({
  assessment,
  userProgress,
  onClick,
  onStart,
  onContinue,
  onRetry,
  onCopyLink,
  onCheckout,
  viewMode = 'grid',
  className,
  copiedId,
  isSelected,
  onToggleSelect,
  showActions = true,
  isProcessing = false,
}: AssessmentCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  // =============================================
  // CONFIG
  // =============================================

  const typeConfig =
    TYPE_CONFIG[
      assessment.assessment_type
    ] ?? TYPE_CONFIG.practice;

  const statusConfig = getStatusConfig(
    userProgress?.status,
  );

  // =============================================
  // USER STATE
  // =============================================

  const isStarted =
    userProgress?.status !== undefined &&
    userProgress.status !== 'not_started';

  const isInProgress =
    userProgress?.status === 'in_progress';

  const isPassed =
    userProgress?.status === 'passed' ||
    userProgress?.is_passed === true;

  const isPaidAssessment =
    assessment.is_paid && assessment.price > 0;

  const hasPaid =
    userProgress?.payment_status === 'paid' ||
    Boolean(
      userProgress?.amount_paid &&
        userProgress.amount_paid > 0,
    );

  const needsPayment =
    isPaidAssessment &&
    !hasPaid &&
    !isStarted;

  // =============================================
  // ACTION HANDLERS
  // =============================================

  /*
   * IMPORTANT:
   *
   * These handlers intentionally do NOT receive
   * React.MouseEvent.
   *
   * AssessmentEnrollButton owns the actual click
   * event and handles stopPropagation().
   *
   * This fixes:
   *
   * Type '(e: React.MouseEvent) => void'
   * is not assignable to type '() => void'
   */

  const handleStart = () => {
    if (isPaidAssessment && needsPayment) {
      onCheckout?.(assessment.id);
      return;
    }

    onStart?.(assessment.id);
  };

  const handleContinue = () => {
    onContinue?.(assessment.id);
  };

  const handleRetry = () => {
    onRetry?.(assessment.id);
  };

  const handleCopyLink = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();

    onCopyLink?.(assessment.slug);
  };

  const handleToggleSelect = (
    event: React.MouseEvent,
  ) => {
    event.stopPropagation();

    onToggleSelect?.(assessment.id);
  };

  const handleCardClick = () => {
    onClick?.();
  };

  // =============================================
  // STATUS ICON
  // =============================================

  const StatusIcon = statusConfig.icon;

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
          {/* =====================================
              ICON / TYPE
              ===================================== */}

          <div className="flex items-center gap-3 flex-shrink-0">
            <div
              className={cn(
                'h-12 w-12 rounded-xl flex items-center justify-center text-2xl',
                typeConfig.color,
              )}
            >
              {typeConfig.emoji}
            </div>

            {onToggleSelect && (
              <input
                type="checkbox"
                checked={Boolean(isSelected)}
                onChange={() =>
                  onToggleSelect(assessment.id)
                }
                onClick={(event) =>
                  event.stopPropagation()
                }
                className="rounded border-border/60"
                aria-label={`Select ${assessment.title}`}
              />
            )}
          </div>

          {/* =====================================
              CONTENT
              ===================================== */}

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                {/* Badges */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    className={cn(
                      'text-[10px] font-medium border-0',
                      typeConfig.color,
                    )}
                  >
                    {typeConfig.emoji}{' '}
                    {typeConfig.label}
                  </Badge>

                  <Badge
                    className={statusConfig.className}
                  >
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {statusConfig.label}
                  </Badge>

                  {assessment.is_paid &&
                    assessment.price > 0 && (
                      <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                        <DollarSign className="h-3 w-3 mr-1" />
                        {formatCurrency(
                          assessment.price,
                          assessment.currency,
                        )}
                      </Badge>
                    )}

                  {needsPayment && (
                    <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20 text-[10px] animate-pulse">
                      <Lock className="h-3 w-3 mr-1" />
                      Payment Required
                    </Badge>
                  )}
                </div>

                {/* Title */}
                <Link
                  href={`/academy/assessments/${assessment.slug}`}
                  onClick={(event) =>
                    event.stopPropagation()
                  }
                >
                  <h3 className="font-semibold hover:text-primary transition-colors mt-1">
                    {assessment.title}
                  </h3>
                </Link>

                {/* Description */}
                {assessment.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                    {assessment.description}
                  </p>
                )}

                {/* Course */}
                {assessment.course_title && (
                  <p className="text-xs text-muted-foreground mt-1">
                    📚 {assessment.course_title}
                  </p>
                )}
              </div>
            </div>

            {/* =====================================
                STATS
                ===================================== */}

            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" />
                {assessment.question_count} questions
              </span>

              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {assessment.duration_minutes} min
              </span>

              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

              <span className="flex items-center gap-1">
                <Target className="h-3.5 w-3.5" />
                {assessment.passing_percentage}% to pass
              </span>

              {assessment.attempt_count !== undefined &&
                assessment.attempt_count > 0 && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {assessment.attempt_count} attempts
                    </span>
                  </>
                )}

              {userProgress?.best_score !== undefined &&
                userProgress.best_score !== null && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

                    <span
                      className={cn(
                        'flex items-center gap-1 font-medium',
                        userProgress.is_passed
                          ? 'text-emerald-500'
                          : 'text-amber-500',
                      )}
                    >
                      <Star className="h-3.5 w-3.5 fill-amber-500" />
                      Best: {userProgress.best_score}%
                    </span>
                  </>
                )}

              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />

              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(assessment.created_at)}
              </span>
            </div>

            {/* =====================================
                ACTIONS
                ===================================== */}

            {showActions && (
              <div className="flex items-center gap-2 mt-3">
                <AssessmentEnrollButton
                  isFree={!assessment.is_paid}
                  price={assessment.price}
                  currency={assessment.currency}
                  isStarted={isStarted}
                  isInProgress={isInProgress}
                  isPassed={isPassed}
                  isPaid={isPaidAssessment}
                  hasPaid={Boolean(hasPaid)}
                  needsPayment={needsPayment}
                  onStart={handleStart}
                  onContinue={handleContinue}
                  onRetry={handleRetry}
                  onCheckout={() =>
                    onCheckout?.(assessment.id)
                  }
                  isProcessing={isProcessing}
                  size="sm"
                />

                {/* Copy */}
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
                        {copiedId === assessment.slug ? (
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

                {/* View */}
                <Link
                  href={`/academy/assessments/${assessment.slug}`}
                  onClick={(event) =>
                    event.stopPropagation()
                  }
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
      <div className="p-5 space-y-4">
        {/* =======================================
            HEADER
            ======================================= */}

        <div className="flex items-start justify-between">
          <div className="flex flex-wrap gap-1.5">
            <Badge
              className={cn(
                'text-[10px] font-medium border-0',
                typeConfig.color,
              )}
            >
              {typeConfig.emoji} {typeConfig.label}
            </Badge>

            {assessment.is_paid &&
              assessment.price > 0 && (
                <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                  <DollarSign className="h-3 w-3 mr-1" />

                  {formatCurrency(
                    assessment.price,
                    assessment.currency,
                  )}
                </Badge>
              )}

            {needsPayment && (
              <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20 text-[10px] animate-pulse">
                <Lock className="h-3 w-3 mr-1" />
                Payment Required
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1">
            <Badge className={statusConfig.className}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {statusConfig.label}
            </Badge>

            {onToggleSelect && (
              <input
                type="checkbox"
                checked={Boolean(isSelected)}
                onChange={() =>
                  onToggleSelect(assessment.id)
                }
                onClick={(event) =>
                  event.stopPropagation()
                }
                className="rounded border-border/60 ml-1"
                aria-label={`Select ${assessment.title}`}
              />
            )}
          </div>
        </div>

        {/* =======================================
            TITLE
            ======================================= */}

        <Link
          href={`/academy/assessments/${assessment.slug}`}
          onClick={(event) =>
            event.stopPropagation()
          }
        >
          <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
            {assessment.title}
          </h3>
        </Link>

        {/* =======================================
            DESCRIPTION
            ======================================= */}

        {assessment.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {assessment.description}
          </p>
        )}

        {/* Course */}
        {assessment.course_title && (
          <p className="text-xs text-muted-foreground">
            📚 {assessment.course_title}
          </p>
        )}

        {/* =======================================
            STATS
            ======================================= */}

        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground pt-2 border-t border-border/30">
          <span className="flex items-center gap-1">
            <FileText className="h-3.5 w-3.5" />
            {assessment.question_count}
          </span>

          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {assessment.duration_minutes}m
          </span>

          <span className="flex items-center gap-1">
            <Target className="h-3.5 w-3.5" />
            {assessment.passing_percentage}%
          </span>

          {assessment.attempt_count !== undefined &&
            assessment.attempt_count > 0 && (
              <span className="flex items-center gap-1 ml-auto">
                <Users className="h-3.5 w-3.5" />
                {assessment.attempt_count}
              </span>
            )}

          {assessment.is_paid &&
            assessment.price > 0 && (
              <span className="flex items-center gap-1 text-amber-500">
                <DollarSign className="h-3.5 w-3.5" />

                {formatCurrency(
                  assessment.price,
                  assessment.currency,
                )}
              </span>
            )}
        </div>

        {/* =======================================
            USER PROGRESS
            ======================================= */}

        {userProgress?.best_score !== undefined &&
          userProgress.best_score !== null && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">
                  Best score
                </span>

                <span
                  className={cn(
                    'font-medium',
                    userProgress.is_passed
                      ? 'text-emerald-500'
                      : 'text-amber-500',
                  )}
                >
                  {userProgress.best_score}%
                </span>
              </div>

              <Progress
                value={Math.max(
                  0,
                  Math.min(
                    100,
                    userProgress.best_score,
                  ),
                )}
                className="h-1.5"
              />
            </div>
          )}

        {/* =======================================
            ACTIONS
            ======================================= */}

        {showActions && (
          <div className="flex items-center gap-2 pt-1">
            <AssessmentEnrollButton
              isFree={!assessment.is_paid}
              price={assessment.price}
              currency={assessment.currency}
              isStarted={isStarted}
              isInProgress={isInProgress}
              isPassed={isPassed}
              isPaid={isPaidAssessment}
              hasPaid={Boolean(hasPaid)}
              needsPayment={needsPayment}
              onStart={handleStart}
              onContinue={handleContinue}
              onRetry={handleRetry}
              onCheckout={() =>
                onCheckout?.(assessment.id)
              }
              isProcessing={isProcessing}
              className="flex-1"
            />

            {/* Share */}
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
                    {copiedId === assessment.slug ? (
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

            {/* View */}
            <Link
              href={`/academy/assessments/${assessment.slug}`}
              onClick={(event) =>
                event.stopPropagation()
              }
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

export default AssessmentCard;