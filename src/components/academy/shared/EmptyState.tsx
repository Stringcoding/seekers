'use client';

import Link from 'next/link';
import {
  BookOpen,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Sparkles,
  Wand2,
  Target,
  Brain,
  Award,
  GraduationCap,
  Users,
  Star,
  Clock,
  Calendar,
  FileText,
  List,
  LayoutGrid,
  Settings,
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
  Sparkles as SparklesIcon,
  Wand2 as Wand2Icon,
  Crown,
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
  Plus as PlusIcon,
  Minus,
  ChevronDown,
  ChevronUp,
  LayoutGrid as LayoutGridIcon,
  Sparkle as SparkleIcon,
  Wand2 as Wand2Icon2,
  Settings as SettingsIcon,
  Bookmark,
  Tag as TagIcon,
  SortAsc as SortAscIcon,
  SortDesc as SortDescIcon,
  Columns as ColumnsIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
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
  FileSpreadsheet as FileSpreadsheetIcon2,
  Image as ImageIcon4,
  Video as VideoIcon3,
  Music as MusicIcon3,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';

// =============================================
// TYPES
// =============================================

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode | 'book' | 'search' | 'filter' | 'plus' | 'target' | 'brain' | 'award' | 'graduation' | 'users' | 'star' | 'clock' | 'calendar' | 'file' | 'sparkles' | 'wand' | 'rocket';
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  variant?: 'default' | 'compact' | 'hero' | 'minimal';
  className?: string;
  showBackground?: boolean;
  children?: React.ReactNode;
}

// =============================================
// ICON MAP
// =============================================

const ICON_MAP: Record<string, React.ReactNode> = {
  book: <BookOpen className="h-12 w-12" />,
  search: <Search className="h-12 w-12" />,
  filter: <Filter className="h-12 w-12" />,
  plus: <Plus className="h-12 w-12" />,
  target: <Target className="h-12 w-12" />,
  brain: <Brain className="h-12 w-12" />,
  award: <Award className="h-12 w-12" />,
  graduation: <GraduationCap className="h-12 w-12" />,
  users: <Users className="h-12 w-12" />,
  star: <Star className="h-12 w-12" />,
  clock: <Clock className="h-12 w-12" />,
  calendar: <Calendar className="h-12 w-12" />,
  file: <FileText className="h-12 w-12" />,
  sparkles: <SparklesIcon className="h-12 w-12" />,
  wand: <Wand2Icon className="h-12 w-12" />,
  rocket: <Rocket className="h-12 w-12" />,
};

// =============================================
// MAIN COMPONENT
// =============================================

export function EmptyState({
  title,
  description,
  icon = 'book',
  actionLabel,
  actionHref,
  onAction,
  variant = 'default',
  className,
  showBackground = true,
  children,
}: EmptyStateProps) {
  // Get icon element
  const iconElement = typeof icon === 'string' 
    ? ICON_MAP[icon] || ICON_MAP.book 
    : icon || ICON_MAP.book;

  // Variant styles
  const variantStyles = {
    default: {
      container: 'p-12',
      icon: 'h-16 w-16',
      title: 'text-xl',
      description: 'text-sm max-w-sm',
      card: 'bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl',
    },
    compact: {
      container: 'p-6',
      icon: 'h-10 w-10',
      title: 'text-base',
      description: 'text-xs max-w-xs',
      card: 'bg-card/60 backdrop-blur-xl border-border/40 rounded-xl',
    },
    hero: {
      container: 'p-16',
      icon: 'h-24 w-24',
      title: 'text-3xl',
      description: 'text-base max-w-md',
      card: 'bg-card/40 backdrop-blur-2xl border-border/30 rounded-3xl',
    },
    minimal: {
      container: 'p-4',
      icon: 'h-8 w-8',
      title: 'text-sm',
      description: 'text-xs max-w-sm',
      card: 'bg-transparent border-0',
    },
  };

  const styles = variantStyles[variant] || variantStyles.default;

  // Background gradient
  const bgGradient = showBackground 
    ? 'bg-gradient-to-br from-primary/5 via-background to-primary/5' 
    : '';

  return (
    <Card className={cn(
      "text-center",
      styles.card,
      bgGradient,
      className
    )}>
      <div className={cn(
        "flex flex-col items-center gap-4",
        styles.container
      )}>
        {/* Icon */}
        <div className={cn(
          "rounded-full bg-muted/20 flex items-center justify-center border border-border/30",
          styles.icon === 'h-24 w-24' ? 'h-24 w-24' : 
          styles.icon === 'h-16 w-16' ? 'h-16 w-16' :
          styles.icon === 'h-10 w-10' ? 'h-10 w-10' :
          'h-12 w-12'
        )}>
          <div className={cn(
            "text-muted-foreground/40",
            styles.icon === 'h-24 w-24' ? 'h-12 w-12' :
            styles.icon === 'h-16 w-16' ? 'h-8 w-8' :
            styles.icon === 'h-10 w-10' ? 'h-5 w-5' :
            'h-6 w-6'
          )}>
            {iconElement}
          </div>
        </div>

        {/* Content */}
        <div className="space-y-2">
          <h3 className={cn(
            "font-bold",
            styles.title
          )}>
            {title}
          </h3>
          {description && (
            <p className={cn(
              "text-muted-foreground mx-auto",
              styles.description
            )}>
              {description}
            </p>
          )}
        </div>

        {/* Actions */}
        {(actionLabel || children) && (
          <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
            {actionLabel && actionHref && (
              <Link href={actionHref}>
                <Button className="gap-2 rounded-xl">
                  <Plus className="h-4 w-4" />
                  {actionLabel}
                </Button>
              </Link>
            )}
            {actionLabel && onAction && (
              <Button onClick={onAction} className="gap-2 rounded-xl">
                <Plus className="h-4 w-4" />
                {actionLabel}
              </Button>
            )}
            {children}
          </div>
        )}
      </div>
    </Card>
  );
}

// =============================================
// VARIANT PRESETS
// =============================================

interface EmptyStatePresetProps {
  onAction?: () => void;
  className?: string;
}

// 1. No Courses
export function NoCoursesEmptyState({ onAction, className }: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon="book"
      title="No Courses Yet"
      description="Start your learning journey by enrolling in a course."
      actionLabel="Browse Courses"
      actionHref="/academy/courses"
      onAction={onAction}
      className={className}
    />
  );
}

// 2. No Assessments
export function NoAssessmentsEmptyState({ onAction, className }: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon="target"
      title="No Assessments Available"
      description="Complete courses to unlock assessments or browse available exams."
      actionLabel="Browse Assessments"
      actionHref="/academy/assessments"
      onAction={onAction}
      className={className}
    />
  );
}

// 3. No Results
export function NoResultsEmptyState({ onAction, className }: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon="search"
      title="No Results Found"
      description="Try adjusting your search or filters to find what you're looking for."
      actionLabel="Clear Filters"
      onAction={onAction}
      className={className}
    />
  );
}

// 4. No Enrollments
export function NoEnrollmentsEmptyState({ onAction, className }: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon="graduation"
      title="Not Enrolled in Any Course"
      description="Enroll in a course to start learning and track your progress."
      actionLabel="Browse Courses"
      actionHref="/academy/courses"
      onAction={onAction}
      className={className}
    />
  );
}

// 5. No Certificates
export function NoCertificatesEmptyState({ onAction, className }: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon="award"
      title="No Certificates Yet"
      description="Complete and pass assessments to earn certificates and showcase your skills."
      actionLabel="Browse Assessments"
      actionHref="/academy/assessments"
      onAction={onAction}
      className={className}
    />
  );
}

// 6. No Skills
export function NoSkillsEmptyState({ onAction, className }: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon="brain"
      title="No Skills Tracked"
      description="Complete assessments to build your skill profile and track your expertise."
      actionLabel="Browse Assessments"
      actionHref="/academy/assessments"
      onAction={onAction}
      className={className}
    />
  );
}

// 7. No Questions
export function NoQuestionsEmptyState({ onAction, className }: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon="file"
      title="No Questions in Bank"
      description="Create questions to build your question bank for assessments."
      actionLabel="Create Question"
      actionHref="/admin/academy/questions/new"
      onAction={onAction}
      className={className}
    />
  );
}

// 8. No Lessons
export function NoLessonsEmptyState({ onAction, className }: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon="book"
      title="No Lessons Yet"
      description="Add lessons to this module to start building course content."
      actionLabel="Add Lesson"
      onAction={onAction}
      className={className}
    />
  );
}

// 9. No Modules
export function NoModulesEmptyState({ onAction, className }: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon="folder"
      title="No Modules Yet"
      description="Create modules to organize your course content."
      actionLabel="Create Module"
      actionHref="/admin/academy/modules/new"
      onAction={onAction}
      className={className}
    />
  );
}

// 10. No Students
export function NoStudentsEmptyState({ onAction, className }: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon="users"
      title="No Students Yet"
      description="Students will appear here once they enroll in this course."
      actionLabel="Share Course"
      onAction={onAction}
      className={className}
    />
  );
}

// 11. No Data (Generic)
export function NoDataEmptyState({ 
  title = "No Data Available",
  description = "There's nothing to show here yet.",
  actionLabel,
  actionHref,
  onAction,
  className 
}: EmptyStatePresetProps & { title?: string; description?: string; actionLabel?: string; actionHref?: string }) {
  return (
    <EmptyState
      icon="sparkles"
      title={title}
      description={description}
      actionLabel={actionLabel}
      actionHref={actionHref}
      onAction={onAction}
      className={className}
    />
  );
}

// 12. Loading Empty State (Skeleton)
export function LoadingEmptyState({ className }: { className?: string }) {
  return (
    <Card className={cn(
      "p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl",
      className
    )}>
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 animate-pulse" />
        <div className="space-y-2">
          <div className="h-6 w-48 bg-muted/20 rounded-lg animate-pulse mx-auto" />
          <div className="h-4 w-64 bg-muted/20 rounded-lg animate-pulse mx-auto" />
        </div>
        <div className="h-10 w-32 bg-muted/20 rounded-xl animate-pulse" />
      </div>
    </Card>
  );
}

// =============================================
// EXPORT
// =============================================

export default EmptyState;