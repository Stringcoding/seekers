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
  FileCheck,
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
  FileCheck as FileCheckIcon,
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
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FaFacebook ,FaTwitter, FaLinkedin } from 'react-icons/fa6';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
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
}

interface CourseSidebarProps {
  course: Course;
  enrollment?: Enrollment | null;
  progress?: number;
  totalLessons?: number;
  completedLessons?: number;
  onEnroll?: () => void;
  onContinue?: () => void;
  className?: string;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: {
    label: 'Beginner',
    emoji: '🌱',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  intermediate: {
    label: 'Intermediate',
    emoji: '🌿',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  },
  advanced: {
    label: 'Advanced',
    emoji: '🚀',
    color: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  },
  expert: {
    label: 'Expert',
    emoji: '🏆',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20'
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

// =============================================
// PURE HELPER FUNCTION - Calculates days remaining
// =============================================

const calculateDaysRemaining = (expiresAt: string | null): number | null => {
  if (!expiresAt) return null;
  const diff = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
};

// =============================================
// MAIN COMPONENT
// =============================================

export function CourseSidebar({
  course,
  enrollment,
  progress = 0,
  totalLessons = 0,
  completedLessons = 0,
  onEnroll,
  onContinue,
  className,
}: CourseSidebarProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const difficultyConfig = getDifficultyConfig(course.difficulty);
  const isEnrolled = !!enrollment;
  const isCompleted = enrollment?.status === 'completed';
  
  // ✅ DERIVED VALUE - Calculated directly during render using pure helper
  const daysRemaining = calculateDaysRemaining(enrollment?.expires_at ?? null);

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/academy/courses/${course.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId('link');
    setTimeout(() => setCopiedId(null), 3000);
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

  // Handle image URL
  const imageUrl = course.cover_image_url || course.thumbnail_url || '/placeholder-course.jpg';
  const hasImage = !!(course.cover_image_url || course.thumbnail_url);

  // Share handler
  const handleShare = (platform: string) => {
    const url = encodeURIComponent(window.location.href);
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
  };

  return (
    <Card className={cn(
      "sticky top-24 bg-card/80 backdrop-blur-xl border-border/40 shadow-2xl rounded-2xl overflow-hidden",
      className
    )}>
      {/* Course Image */}
      <div className="relative aspect-video bg-linear-to-br from-primary/10 to-primary/5 overflow-hidden">
        {hasImage ? (
          <Image
            src={imageUrl}
            alt={course.title}
            className="w-full h-full object-cover"
            width={400}
            height={225}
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

        {/* Course Stats */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/30">
          <div className="text-center">
            <p className="text-lg font-bold">{totalLessons || course.lessons_count || 0}</p>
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
        {isEnrolled ? (
          <Button
            onClick={onContinue}
            className="w-full h-12 text-base font-semibold rounded-xl shadow-lg shadow-primary/20"
          >
            <Play className="h-5 w-5 mr-2" />
            {isCompleted ? 'Review Course' : 'Continue Learning'}
          </Button>
        ) : (
          <Button
            onClick={onEnroll}
            className={cn(
              "w-full h-12 text-base font-semibold rounded-xl shadow-lg transition-all",
              course.is_free
                ? "bg-linear-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30"
                : "bg-linear-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50"
            )}
          >
            {course.is_free ? (
              <>
                <Play className="h-5 w-5 mr-2" />
                Start Free Course
              </>
            ) : (
              <>
                <Lock className="h-5 w-5 mr-2" />
                Enroll Now
              </>
            )}
          </Button>
        )}

        {/* Progress (if enrolled) */}
        {isEnrolled && (
          <div className="space-y-2 pt-2 border-t border-border/30">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{completedLessons || 0} of {totalLessons || course.lessons_count || 0} lessons</span>
              {daysRemaining !== null && daysRemaining > 0 && (
                <span className={cn(
                  daysRemaining <= 7 ? "text-amber-500" : ""
                )}>
                  {daysRemaining} days left
                </span>
              )}
            </div>
            {daysRemaining !== null && daysRemaining <= 0 && (
              <p className="text-xs text-rose-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                Access expired
              </p>
            )}
          </div>
        )}

        <Separator />

        {/* Course Details */}
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Category</span>
            <span className="font-medium">{course.category || 'Uncategorized'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Difficulty</span>
            <Badge className={cn('text-[10px] font-medium border-0', difficultyConfig.color)}>
              {difficultyConfig.emoji} {difficultyConfig.label}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Students</span>
            <span className="font-medium">{course.enrolled_count || 0}</span>
          </div>
          {course.rating > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Rating</span>
              <div className="flex items-center gap-1">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-3.5 w-3.5",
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
              </div>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created</span>
            <span className="font-medium">{formatDate(course.created_at)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Last Updated</span>
            <span className="font-medium">{formatDate(course.updated_at)}</span>
          </div>
        </div>

        <Separator />

        {/* Instructor */}
        {course.instructor && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Instructor</p>
            <div className="flex items-center gap-3 p-2 bg-muted/10 rounded-xl border border-border/30">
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
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{course.instructor}</p>
                {course.instructor_bio && (
                  <p className="text-xs text-muted-foreground line-clamp-2">{course.instructor_bio}</p>
                )}
              </div>
            </div>
          </div>
        )}

        <Separator />

        {/* Share & Actions */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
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

          {isEnrolled && (
            <p className="text-center text-xs text-muted-foreground">
              Enrolled {formatDate(enrollment.enrolled_at)}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// EXPORT
// =============================================

export default CourseSidebar;