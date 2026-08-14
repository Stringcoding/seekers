'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Target,
  Clock,
  Users,
  Star,
  CheckCircle2,
  Lock,
  Crown,
  ArrowRight,
  Eye,
  Share2,
  Copy,
  Check,
  Calendar,
  FileText,
  Award,
  Brain,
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
  FileCheck,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Undo2 as UndoIcon,
  Redo2 as RedoIcon,
  GripVertical as GripVerticalIcon,
  GripHorizontal as GripHorizontalIcon,
  HelpCircle,
  XCircle,
  Circle,
  FilterX,
  DollarSign,
  Shield,
  Zap,
  Flame,
  Rocket,
  Sparkles,
  Wand2 as Wand2Icon,
  BookOpen,
  RefreshCw,
  Loader2,
  CreditCard,
  AlertCircle,
  Pause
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

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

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
  created_at: string;
  updated_at: string;
  // Aggregated
  attempt_count?: number;
  completed_count?: number;
  pass_count?: number;
  avg_score?: number;
  // Course info
  course_id?: string | null;
  course_title?: string | null;
  course_slug?: string | null;
  // Payment
  lemon_squeezy_variant_id?: string | null;
  lemon_squeezy_product_id?: string | null;
}

interface UserProgress {
  status?: 'not_started' | 'in_progress' | 'completed' | 'passed' | 'failed';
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
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    description: 'Test your knowledge with unlimited practice',
    icon: Brain
  },
  course: {
    label: 'Course Assessment',
    emoji: '📚',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    description: 'Complete your course with a final assessment',
    icon: BookOpen
  },
  professional: {
    label: 'Professional',
    emoji: '🏆',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    description: 'Validate your skills with professional assessment',
    icon: Trophy
  },
  certification: {
    label: 'Certification',
    emoji: '🎓',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    description: 'Earn a certification with official examination',
    icon: Award
  },
};

const STATUS_CONFIG = {
  not_started: {
    label: 'Not Started',
    icon: Circle,
    className: 'bg-muted/10 text-muted-foreground border-border/20'
  },
  in_progress: {
    label: 'In Progress',
    icon: Clock,
    className: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
  },
  passed: {
    label: 'Passed',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  failed: {
    label: 'Failed',
    icon: XCircle,
    className: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
};

// =============================================
// ENROLL BUTTON COMPONENT (Shared)
// =============================================

interface AssessmentEnrollButtonProps {
  assessmentId: string;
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
  onCheckout?: () => void;
  isProcessing?: boolean;
  className?: string;
  size?: 'sm' | 'default' | 'lg';
}

export function AssessmentEnrollButton({
  assessmentId,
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
  onCheckout,
  isProcessing = false,
  className,
  size = 'default',
}: AssessmentEnrollButtonProps) {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);

  const handleClick = () => {
    if (isStarted && isInProgress) {
      if (onContinue) onContinue();
      return;
    }

    if (isPaid && needsPayment) {
      setShowPaymentDialog(true);
      return;
    }

    if (onStart) onStart();
  };

  const handleCheckoutConfirm = () => {
    setShowPaymentDialog(false);
    if (onCheckout) onCheckout();
  };

  // Button text and styling
  const getButtonConfig = () => {
    if (isStarted && isInProgress) {
      return {
        text: 'Continue',
        icon: Clock,
        color: 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-amber-500/30',
      };
    }

    if (isPassed) {
      return {
        text: 'Review',
        icon: Eye,
        color: 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
      };
    }

    if (isStarted && !isInProgress) {
      return {
        text: 'Retry',
        icon: RefreshCw,
        color: 'bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50',
      };
    }

    if (isPaid && needsPayment) {
      return {
        text: `Unlock - ${formatCurrency(price, currency)}`,
        icon: Lock,
        color: 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/30 hover:shadow-amber-500/50',
      };
    }

    return {
      text: 'Start Assessment',
      icon: Target,
      color: 'bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50',
    };
  };

  const config = getButtonConfig();

  const sizeClasses = {
    sm: 'h-8 text-xs px-3',
    default: 'h-10 text-sm px-4',
    lg: 'h-12 text-base px-6',
  };

  return (
    <>
      <Button
        onClick={handleClick}
        disabled={isProcessing || (isPaid && needsPayment && !onCheckout)}
        className={cn(
          "gap-2 rounded-xl font-semibold shadow-lg transition-all",
          sizeClasses[size],
          config.color,
          className
        )}
      >
        {isProcessing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <config.icon className="h-4 w-4" />
            {config.text}
          </>
        )}
      </Button>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Crown className="h-5 w-5 text-amber-500" />
              </div>
              Premium Assessment
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              You're about to purchase access to this assessment.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-5 bg-muted/20 rounded-2xl border border-border/40 space-y-2">
              <p className="font-bold text-base">Assessment Access</p>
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

            <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 text-xs text-muted-foreground flex items-start gap-2.5">
              <Shield className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
              <span className="leading-relaxed">
                You'll be redirected to <strong>Lemon Squeezy</strong> to complete your payment securely.
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowPaymentDialog(false)} 
              className="rounded-xl"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCheckoutConfirm}
              disabled={isProcessing}
              className="rounded-xl gap-2 bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all min-w-[140px]"
            >
              {isProcessing ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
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
    month: 'short',
    day: 'numeric',
  });
};

const getStatusConfig = (status?: string) => {
  if (!status) return STATUS_CONFIG.not_started;
  return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.not_started;
};

// =============================================
// MAIN COMPONENT
// =============================================

export function AssessmentCard({
  assessment,
  userProgress,
  onClick,
  onStart,
  onContinue,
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

  const typeConfig = TYPE_CONFIG[assessment.assessment_type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.practice;
  const statusConfig = getStatusConfig(userProgress?.status);

  const isStarted = userProgress?.status !== undefined && userProgress.status !== 'not_started';
  const isInProgress = userProgress?.status === 'in_progress';
  const isPassed = userProgress?.status === 'passed' || userProgress?.is_passed === true;
  const isPaidAssessment = assessment.is_paid && assessment.price > 0;
  const hasPaid = userProgress?.payment_status === 'paid' || (userProgress?.amount_paid && userProgress.amount_paid > 0);
  const needsPayment = isPaidAssessment && !hasPaid && !isStarted;

  const handleStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPaidAssessment && needsPayment) {
      if (onCheckout) onCheckout(assessment.id);
      return;
    }
    if (onStart) onStart(assessment.id);
  };

  const handleContinue = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onContinue) onContinue(assessment.id);
  };

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCopyLink) onCopyLink(assessment.slug);
  };

  const handleToggleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleSelect) onToggleSelect(assessment.id);
  };

  const handleCardClick = () => {
    if (onClick) onClick();
  };

  // Determine button state
  const getButtonState = () => {
    if (isInProgress) {
      return { label: 'Continue', variant: 'default', icon: Clock };
    }
    if (isPassed) {
      return { label: 'Review', variant: 'outline', icon: Eye };
    }
    if (isStarted && !isInProgress) {
      return { label: 'Retry', variant: 'default', icon: RefreshCw };
    }
    if (isPaidAssessment && needsPayment) {
      return { label: `Unlock - ${formatCurrency(assessment.price, assessment.currency)}`, variant: 'default', icon: Lock };
    }
    return { label: 'Start Assessment', variant: 'default', icon: Target };
  };

  const buttonState = getButtonState();

  // List view
  if (viewMode === 'list') {
    return (
      <Card
        className={cn(
          "overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 transition-all duration-300",
          "hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5",
          isHovered && "transform scale-[1.01]",
          isSelected && "border-primary ring-2 ring-primary/20",
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleCardClick}
      >
        <div className="flex flex-col md:flex-row gap-4 p-4">
          {/* Icon/Type */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className={cn(
              "h-12 w-12 rounded-xl flex items-center justify-center text-2xl",
              typeConfig.color
            )}>
              {typeConfig.emoji}
            </div>
            {onToggleSelect && (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleSelect(assessment.id)}
                className="rounded border-border/60"
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className={cn('text-[10px] font-medium border-0', typeConfig.color)}>
                    {typeConfig.emoji} {typeConfig.label}
                  </Badge>
                  <Badge className={statusConfig.className}>
                    <statusConfig.icon className="h-3 w-3 mr-1" />
                    {statusConfig.label}
                  </Badge>
                  {assessment.is_paid && assessment.price > 0 && (
                    <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                      <DollarSign className="h-3 w-3 mr-1" />
                      {formatCurrency(assessment.price, assessment.currency)}
                    </Badge>
                  )}
                  {needsPayment && (
                    <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20 text-[10px] animate-pulse">
                      <Lock className="h-3 w-3 mr-1" />
                      Payment Required
                    </Badge>
                  )}
                </div>
                <Link href={`/academy/assessments/${assessment.slug}`}>
                  <h3 className="font-semibold hover:text-primary transition-colors mt-1">
                    {assessment.title}
                  </h3>
                </Link>
                {assessment.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                    {assessment.description}
                  </p>
                )}
                {assessment.course_title && (
                  <p className="text-xs text-muted-foreground mt-1">
                    📚 {assessment.course_title}
                  </p>
                )}
              </div>
            </div>

            {/* Stats */}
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
              {assessment.attempt_count !== undefined && assessment.attempt_count > 0 && (
                <>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {assessment.attempt_count} attempts
                  </span>
                </>
              )}
              {userProgress?.best_score !== undefined && userProgress.best_score !== null && (
                <>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <span className={cn(
                    "flex items-center gap-1 font-medium",
                    userProgress.is_passed ? "text-emerald-500" : "text-amber-500"
                  )}>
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

            {/* Actions */}
            {showActions && (
              <div className="flex items-center gap-2 mt-3">
                <AssessmentEnrollButton
                  assessmentId={assessment.id}
                  isFree={assessment.is_free !== undefined ? assessment.is_free : !assessment.is_paid}
                  price={assessment.price}
                  currency={assessment.currency}
                  isStarted={isStarted}
                  isInProgress={isInProgress}
                  isPassed={isPassed}
                  isPaid={isPaidAssessment}
                  hasPaid={!!hasPaid}
                  needsPayment={needsPayment}
                  onStart={handleStart}
                  onContinue={handleContinue}
                  onCheckout={() => onCheckout && onCheckout(assessment.id)}
                  isProcessing={isProcessing}
                  size="sm"
                />
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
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
                    <TooltipContent>Copy link</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <Link href={`/academy/assessments/${assessment.slug}`}>
                  <Button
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

  // Grid view
  return (
    <Card
      className={cn(
        "overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 transition-all duration-300 group",
        "hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5",
        isHovered && "transform scale-[1.02]",
        isSelected && "border-primary ring-2 ring-primary/20",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
    >
      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex flex-wrap gap-1.5">
            <Badge className={cn('text-[10px] font-medium border-0', typeConfig.color)}>
              {typeConfig.emoji} {typeConfig.label}
            </Badge>
            {assessment.is_paid && assessment.price > 0 && (
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                <DollarSign className="h-3 w-3 mr-1" />
                {formatCurrency(assessment.price, assessment.currency)}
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
              <statusConfig.icon className="h-3 w-3 mr-1" />
              {statusConfig.label}
            </Badge>
            {onToggleSelect && (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleSelect(assessment.id)}
                className="rounded border-border/60 ml-1"
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </div>
        </div>

        {/* Title */}
        <Link href={`/academy/assessments/${assessment.slug}`}>
          <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
            {assessment.title}
          </h3>
        </Link>

        {/* Description */}
        {assessment.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {assessment.description}
          </p>
        )}

        {assessment.course_title && (
          <p className="text-xs text-muted-foreground">
            📚 {assessment.course_title}
          </p>
        )}

        {/* Stats */}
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
          {assessment.attempt_count !== undefined && assessment.attempt_count > 0 && (
            <span className="flex items-center gap-1 ml-auto">
              <Users className="h-3.5 w-3.5" />
              {assessment.attempt_count}
            </span>
          )}
          {assessment.is_paid && assessment.price > 0 && (
            <span className="flex items-center gap-1 text-amber-500">
              <DollarSign className="h-3.5 w-3.5" />
              {formatCurrency(assessment.price, assessment.currency)}
            </span>
          )}
        </div>

        {/* User Progress */}
        {userProgress?.best_score !== undefined && userProgress.best_score !== null && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Best score</span>
              <span className={cn(
                "font-medium",
                userProgress.is_passed ? "text-emerald-500" : "text-amber-500"
              )}>
                {userProgress.best_score}%
              </span>
            </div>
            <Progress 
              value={userProgress.best_score} 
              className="h-1.5" 
              indicatorClassName={userProgress.is_passed ? "bg-emerald-500" : "bg-amber-500"}
            />
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex items-center gap-2 pt-1">
            <AssessmentEnrollButton
              assessmentId={assessment.id}
              isFree={assessment.is_free !== undefined ? assessment.is_free : !assessment.is_paid}
              price={assessment.price}
              currency={assessment.currency}
              isStarted={isStarted}
              isInProgress={isInProgress}
              isPassed={isPassed}
              isPaid={isPaidAssessment}
              hasPaid={!!hasPaid}
              needsPayment={needsPayment}
              onStart={handleStart}
              onContinue={handleContinue}
              onCheckout={() => onCheckout && onCheckout(assessment.id)}
              isProcessing={isProcessing}
              size="default"
              className="flex-1"
            />
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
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
                <TooltipContent>Share</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <Link href={`/academy/assessments/${assessment.slug}`}>
              <Button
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
// EXPORT
// =============================================

export default AssessmentCard;