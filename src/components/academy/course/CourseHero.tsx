'use client';

import { useState } from 'react';
import Image from 'next/image';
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
  FileLock as FileLockIcon,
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
  GraduationCap,
  Target,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity as ActivityIcon,
  Calendar as CalendarIcon,
  Clock as ClockIcon,
  Users as UsersIcon,
  Award as AwardIcon,
  Star as StarIcon,
  CheckCircle2 as CheckCircleIcon,
  Play as PlayIcon,
  ExternalLink,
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
  Printer as PrinterIcon,
  Send as SendIcon,
  Archive as ArchiveIcon,
  Undo2 as Undo2Icon,
  Redo2 as Redo2Icon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Maximize2 as Maximize2Icon,
  Minimize2 as Minimize2Icon,
  GripVertical as GripVerticalIcon2,
  GripHorizontal as GripHorizontalIcon2,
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
  FileText as FileTextIcon2,
  FileSpreadsheet as FileSpreadsheetIcon3,
  Image as ImageIcon4,
  Video as VideoIcon3,
  Music as MusicIcon3,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon2,
  CreditCard,
  AlertCircle,
  Pause,
  Loader2,
  Undo2 as UndoIcon,
  Redo2 as RedoIcon,
  GripVertical as GripVerticalIcon,
  GripHorizontal as GripHorizontalIcon,
  Wand2 as Wand2Icon,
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
  // Aggregated
  lessons_count: number;
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  views: number;
  // Instructor
  instructor: string | null;
  instructor_avatar: string | null;
  instructor_bio: string | null;
  // Payment
  lemon_squeezy_variant_id: string | null;
  lemon_squeezy_product_id: string | null;
}

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'paused' | 'dropped' | 'expired';
  progress: number;
  enrolled_at: string;
  completed_at: string | null;
  expires_at: string | null;
  payment_status?: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid?: number;
}

interface CourseHeroProps {
  course: Course;
  enrollment?: Enrollment | null;
  progress?: number;
  onEnroll?: () => void;
  onContinue?: () => void;
  onShare?: () => void;
  onCheckout?: () => void;
  isProcessing?: boolean;
  className?: string;
  showPaymentDialog?: boolean;
  onPaymentDialogOpen?: (open: boolean) => void;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: {
    label: 'Beginner',
    emoji: '🌱',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    description: 'No prior experience needed'
  },
  intermediate: {
    label: 'Intermediate',
    emoji: '🌿',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    description: 'Some experience recommended'
  },
  advanced: {
    label: 'Advanced',
    emoji: '🚀',
    color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    description: 'Strong experience required'
  },
  expert: {
    label: 'Expert',
    emoji: '🏆',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    description: 'Mastery level'
  },
};

const STATUS_CONFIG = {
  active: {
    label: 'In Progress',
    icon: Play,
    className: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  paused: {
    label: 'Paused',
    icon: Pause,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  },
  expired: {
    label: 'Expired',
    icon: Clock,
    className: 'bg-muted/10 text-muted-foreground border-border/20'
  },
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

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const getDifficultyConfig = (difficulty: string) => {
  return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
};

const getStatusConfig = (status?: string) => {
  if (!status) return null;
  return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || null;
};

// =============================================
// PURE HELPER FUNCTION - Calculates days remaining
// =============================================

function calculateDaysRemaining(expiresAt: string | null): number | null {
  if (!expiresAt) return null;
  const diff = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
}

// =============================================
// MAIN COMPONENT
// =============================================

export function CourseHero({
  course,
  enrollment,
  progress = 0,
  onEnroll,
  onContinue,
  onShare,
  onCheckout,
  isProcessing = false,
  className,
  showPaymentDialog = false,
  onPaymentDialogOpen,
}: CourseHeroProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [localPaymentDialogOpen, setLocalPaymentDialogOpen] = useState(showPaymentDialog);

  const difficultyConfig = getDifficultyConfig(course.difficulty);
  const statusConfig = getStatusConfig(enrollment?.status);

  const isEnrolled = !!enrollment;
  const isCompleted = enrollment?.status === 'completed';
  const isPaidCourse = !course.is_free && course.price > 0;
  const hasPaid = enrollment?.payment_status === 'paid' || (enrollment?.amount_paid && enrollment.amount_paid > 0);
  const needsPayment = isPaidCourse && !hasPaid && !isEnrolled;

  // ✅ DERIVED VALUE - Calculated directly during render, no state or effect needed
  const daysRemaining = calculateDaysRemaining(enrollment?.expires_at ?? null);

  // Handle payment dialog
  const handlePaymentDialogChange = (open: boolean) => {
    setLocalPaymentDialogOpen(open);
    if (onPaymentDialogOpen) {
      onPaymentDialogOpen(open);
    }
  };

  // Handle enroll click - shows payment dialog for paid courses
  const handleEnrollClick = () => {
    if (isPaidCourse) {
      handlePaymentDialogChange(true);
    } else if (onEnroll) {
      onEnroll();
    }
  };

  // Handle checkout confirmation
  const handleCheckoutConfirm = () => {
    handlePaymentDialogChange(false);
    if (onCheckout) {
      onCheckout();
    }
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/academy/courses/${course.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId('link');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const handleShare = (platform: string) => {
    const url = encodeURIComponent(`${window.location.origin}/academy/courses/${course.slug}`);
    const title = encodeURIComponent(course.title);
    const description = encodeURIComponent(course.short_description || '');

    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      email: `mailto:?subject=${title}&body=${description}%0A%0A${url}`,
    };

    const shareUrl = shareUrls[platform];
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=500');
    }
    if (onShare) onShare();
  };

  // Get category icon
  const getCategoryIcon = (category: string | null) => {
    const icons: Record<string, string> = {
      'AI Training': '🤖',
      'Prompt Engineering': '💬',
      'Data Annotation': '📊',
      'Machine Learning': '🧠',
      'Languages': '🌍',
      'AI Safety': '🛡️',
      'Career': '💼',
      'Software Engineering': '💻',
      'Mathematics': '📐',
    };
    return icons[category || ''] || '📚';
  };

  // Get button text and state
  const getButtonConfig = () => {
    if (isEnrolled) {
      return {
        text: isCompleted ? 'Review Course' : 'Continue Learning',
        icon: isCompleted ? Eye : Play,
        color: 'bg-linear-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
        action: onContinue
      };
    }

    if (isPaidCourse) {
      return {
        text: `Enroll - ${formatCurrency(course.price, course.currency)}`,
        icon: Lock,
        color: 'bg-linear-to-r from-amber-500 to-orange-500 shadow-amber-500/30 hover:shadow-amber-500/50',
        action: handleEnrollClick
      };
    }

    return {
      text: 'Start Free Course',
      icon: Play,
      color: 'bg-linear-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
      action: onEnroll
    };
  };

  const buttonConfig = getButtonConfig();

  // Handle image URL
  const imageUrl = course.cover_image_url || course.thumbnail_url || '/placeholder-course.jpg';
  const hasImage = !!(course.cover_image_url || course.thumbnail_url);

  return (
    <>
      <div className={cn(
        "relative overflow-hidden border-b border-border/40 bg-linear-to-b from-primary/5 via-background to-background",
        className
      )}>
        {/* Ambient Glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-8 max-w-7xl relative">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column - Content */}
            <div className="flex-1 min-w-0">
              {/* Badges */}
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <Badge variant="outline" className="bg-background/60 text-muted-foreground border-border/40 px-3 py-1 rounded-full text-xs">
                  {course.category || 'Uncategorized'}
                </Badge>
                <Badge className={cn('text-xs font-semibold border-0', difficultyConfig.color)}>
                  {difficultyConfig.emoji} {difficultyConfig.label}
                </Badge>
                {course.is_featured && (
                  <Badge className="bg-linear-to-r from-amber-500 to-orange-500 text-white border-0">
                    <Crown className="h-3 w-3 mr-1 fill-white" />
                    Featured
                  </Badge>
                )}
                {course.is_free ? (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                    Free
                  </Badge>
                ) : (
                  <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                    <DollarSign className="h-3 w-3 mr-1" />
                    {formatCurrency(course.price, course.currency)}
                  </Badge>
                )}
                {statusConfig && (
                  <Badge className={statusConfig.className}>
                    <statusConfig.icon className="h-3 w-3 mr-1" />
                    {statusConfig.label}
                  </Badge>
                )}
                {needsPayment && (
                  <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20 animate-pulse">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Payment Required
                  </Badge>
                )}
              </div>

              {/* Title */}
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                {course.title}
              </h1>

              {/* Description */}
              {course.short_description && (
                <p className="text-lg text-muted-foreground mt-4 max-w-2xl leading-relaxed">
                  {course.short_description}
                </p>
              )}

              {/* Stats */}
              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{course.enrolled_count || 0}</span>
                  <span className="text-muted-foreground">students</span>
                </div>
                {course.rating > 0 && (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-4 w-4",
                            i < Math.floor(course.rating)
                              ? "fill-amber-500 text-amber-500"
                              : i < course.rating
                              ? "fill-amber-500/50 text-amber-500"
                              : "text-muted-foreground/30"
                          )}
                        />
                      ))}
                    </div>
                    <span className="font-medium">{course.rating.toFixed(1)}</span>
                    <span className="text-muted-foreground">({course.reviews_count || 0} reviews)</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{course.estimated_duration || 0}</span>
                  <span className="text-muted-foreground">min</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{course.lessons_count || 0}</span>
                  <span className="text-muted-foreground">lessons</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Updated {formatDate(course.updated_at)}</span>
                </div>
              </div>

              {/* Instructor */}
              {course.instructor && (
                <div className="flex items-center gap-3 mt-4 p-3 bg-muted/20 rounded-xl border border-border/30 max-w-sm">
                  <div className="h-10 w-10 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center text-sm font-bold text-primary border border-primary/20 overflow-hidden">
                    {course.instructor_avatar ? (
                      <Image
                        src={course.instructor_avatar}
                        alt={course.instructor}
                        className="h-full w-full object-cover"
                        width={40}
                        height={40}
                        unoptimized
                      />
                    ) : (
                      getInitials(course.instructor)
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{course.instructor}</p>
                    <p className="text-xs text-muted-foreground">Course Instructor</p>
                  </div>
                </div>
              )}

              {/* Progress (if enrolled) */}
              {isEnrolled && (
                <div className="mt-4 max-w-md">
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-muted-foreground">Course Progress</span>
                    <span className="font-medium">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                  {daysRemaining !== null && daysRemaining > 0 && daysRemaining <= 7 && (
                    <p className="text-xs text-amber-500 mt-1.5 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {daysRemaining} days left to complete
                    </p>
                  )}
                  {daysRemaining !== null && daysRemaining <= 0 && (
                    <p className="text-xs text-rose-500 mt-1.5 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Access expired
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right Column - Action Card */}
            <div className="lg:w-90 shrink-0">
              <div className="sticky top-24 bg-card/80 backdrop-blur-xl border-border/40 shadow-2xl rounded-2xl overflow-hidden">
                {/* Preview Image */}
                <div className="relative aspect-video bg-linear-to-br from-primary/10 to-primary/5 overflow-hidden">
                  {hasImage ? (
                    <Image
                      src={imageUrl}
                      alt={course.title}
                      className="w-full h-full object-cover"
                      width={360}
                      height={202}
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">
                      {getCategoryIcon(course.category)}
                    </div>
                  )}
                  {course.is_featured && (
                    <Badge className="absolute top-3 right-3 bg-linear-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg">
                      <Crown className="h-3 w-3 mr-1 fill-white" />
                      Featured
                    </Badge>
                  )}
                  {isCompleted && (
                    <Badge className="absolute bottom-3 right-3 bg-linear-to-r from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Completed
                    </Badge>
                  )}
                  {needsPayment && (
                    <Badge className="absolute bottom-3 right-3 bg-linear-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg animate-pulse">
                      <Lock className="h-3 w-3 mr-1" />
                      Premium
                    </Badge>
                  )}
                </div>

                <div className="p-6 space-y-4">
                  {/* Price */}
                  <div className="flex items-baseline gap-2">
                    {course.is_free ? (
                      <span className="text-3xl font-bold text-emerald-500">Free</span>
                    ) : (
                      <>
                        <span className="text-3xl font-bold">
                          {formatCurrency(course.price, course.currency)}
                        </span>
                        <span className="text-sm text-muted-foreground">one-time</span>
                      </>
                    )}
                  </div>

                  {/* Payment Security Badge */}
                  {isPaidCourse && !isEnrolled && (
                    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                      <Shield className="h-3.5 w-3.5" />
                      <span>Secure checkout via Lemon Squeezy</span>
                    </div>
                  )}

                  {/* Course Stats */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/30">
                    <div className="text-center">
                      <p className="text-lg font-bold">{course.lessons_count}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Lessons</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold">{course.estimated_duration || 0}m</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Duration</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold capitalize">{course.difficulty}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Level</p>
                    </div>
                  </div>

                  {/* Action Button */}
                  <Button
                    onClick={buttonConfig.action}
                    disabled={isProcessing || (isPaidCourse && !isEnrolled && !onCheckout)}
                    className={cn(
                      "w-full h-12 text-base font-semibold rounded-xl shadow-lg transition-all",
                      buttonConfig.color
                    )}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <buttonConfig.icon className="h-5 w-5 mr-2" />
                        {buttonConfig.text}
                      </>
                    )}
                  </Button>

                  {/* Share Actions */}
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2 rounded-xl border-border/40"
                      onClick={handleCopyLink}
                    >
                      {copiedId === 'link' ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      Copy Link
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="rounded-xl border-border/40">
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Share</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleShare('twitter')}>
                          <FaTwitter className="h-4 w-4 mr-2 text-sky-500" />
                          Twitter
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleShare('linkedin')}>
                          <FaLinkedin className="h-4 w-4 mr-2 text-blue-600" />
                          LinkedIn
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleShare('facebook')}>
                          <FaFacebook className="h-4 w-4 mr-2 text-blue-500" />
                          Facebook
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleShare('email')}>
                          <Mail className="h-4 w-4 mr-2" />
                          Email
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Enrollment Info */}
                  {isEnrolled && (
                    <div className="text-center text-xs text-muted-foreground pt-2 border-t border-border/30">
                      <p>Enrolled {formatDate(enrollment.enrolled_at)}</p>
                      {enrollment.expires_at && (
                        <p className="mt-0.5">
                          Access until {formatDate(enrollment.expires_at)}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Dialog - For Paid Courses */}
      <Dialog open={localPaymentDialogOpen} onOpenChange={handlePaymentDialogChange}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Crown className="h-5 w-5 text-amber-500" />
              </div>
              Premium Course
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              You&apos;re about to enroll in a premium course.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-5 bg-muted/20 rounded-2xl border border-border/40 space-y-2">
              <p className="font-bold text-base">{course.title}</p>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {course.short_description || course.description}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <Badge className="bg-linear-to-r from-amber-500 to-orange-500 text-white border-0 px-3 py-1">
                  {formatCurrency(course.price, course.currency)}
                </Badge>
                <Badge variant="outline" className="rounded-full text-xs capitalize">
                  {course.difficulty}
                </Badge>
                <Badge variant="outline" className="rounded-full text-xs">
                  {course.estimated_duration || 0} min
                </Badge>
              </div>
            </div>

            {/* Payment Benefits */}
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Full course access</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Certificate of completion</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Lifetime access</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Practice quizzes</span>
              </div>
            </div>

            <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 text-xs text-muted-foreground flex items-start gap-2.5">
              <Shield className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
              <span className="leading-relaxed">
                You&apos;ll be redirected to <strong>Lemon Squeezy</strong> to complete your payment securely. 
                After successful payment, you&apos;ll get instant access to this course.
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => handlePaymentDialogChange(false)} 
              className="rounded-xl"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCheckoutConfirm}
              disabled={isProcessing}
              className="rounded-xl gap-2 bg-linear-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all min-w-35"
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
// EXPORT
// =============================================

export default CourseHero;