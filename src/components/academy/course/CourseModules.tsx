'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Play,
  Lock,
  ChevronDown,
  ChevronRight,
  FileText,
  Video,
  List,
  Grid3X3,
  LayoutGrid,
  Sparkles,
  Wand2,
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
  Video as VideoIcon,
  Music as MusicIcon,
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
  Video as VideoIcon2,
  Music as MusicIcon2,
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
  Plus,
  Minus,
  ChevronDown as ChevronDownIcon,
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
  Video as VideoIcon3,
  Music as MusicIcon3,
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
  Video as VideoIcon4,
  Music as MusicIcon4,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  Eye,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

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
  progress?: {
    is_completed: boolean;
    progress_percentage: number;
    watch_time_seconds: number;
    last_position: number;
  } | null;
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
  progress?: {
    total: number;
    completed: number;
    percentage: number;
  };
}

interface CourseModulesProps {
  modules: Module[];
  userId?: string | null;
  courseId: string;
  courseSlug: string;
  isEnrolled: boolean;
  onLessonClick?: (lessonId: string) => void;
  onModuleToggle?: (moduleId: string, isExpanded: boolean) => void;
  className?: string;
  defaultExpanded?: boolean;
  showProgress?: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_CONFIG = {
  completed: {
    icon: CheckCircle2,
    className: 'text-emerald-500',
    label: 'Completed'
  },
  in_progress: {
    icon: Play,
    className: 'text-blue-500',
    label: 'In Progress'
  },
  locked: {
    icon: Lock,
    className: 'text-muted-foreground',
    label: 'Locked'
  },
  free_preview: {
    icon: Eye,
    className: 'text-primary',
    label: 'Free Preview'
  },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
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

// =============================================
// EMPTY STATE SUB-COMPONENT
// =============================================

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: 'folder' | 'search' | 'lock';
}

function EmptyState({ title, description, icon = 'folder' }: EmptyStateProps) {
  const icons = {
    folder: <Folder className="h-12 w-12 text-muted-foreground/30" />,
    search: <Search className="h-12 w-12 text-muted-foreground/30" />,
    lock: <Lock className="h-12 w-12 text-muted-foreground/30" />,
  };

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          {icons[icon]}
        </div>
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground max-w-sm">{description}</p>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export function CourseModules({
  modules,
  userId,
  courseId,
  courseSlug,
  isEnrolled,
  onLessonClick,
  onModuleToggle,
  className,
  defaultExpanded = false,
  showProgress = true,
}: CourseModulesProps) {
  const [expandedModules, setExpandedModules] = useState<Set<string>>(() => {
    if (defaultExpanded && modules.length > 0) {
      return new Set([modules[0].id]);
    }
    return new Set();
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'in_progress' | 'locked'>('all');

  // Toggle module expansion
  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId);
      } else {
        newSet.add(moduleId);
      }
      if (onModuleToggle) {
        onModuleToggle(moduleId, newSet.has(moduleId));
      }
      return newSet;
    });
  };

  // Expand all modules
  const expandAll = () => {
    const allIds = new Set(modules.map(m => m.id));
    setExpandedModules(allIds);
  };

  // Collapse all modules
  const collapseAll = () => {
    setExpandedModules(new Set());
  };

  // Get lesson status
  const getLessonStatus = (lesson: Lesson) => {
    if (lesson.progress?.is_completed) {
      return 'completed';
    }
    if (lesson.progress?.progress_percentage && lesson.progress.progress_percentage > 0) {
      return 'in_progress';
    }
    if (lesson.is_free_preview) {
      return 'free_preview';
    }
    if (!isEnrolled) {
      return 'locked';
    }
    return 'locked';
  };

  // Filter lessons
  const getFilteredLessons = (lessons: Lesson[]) => {
    let filtered = [...lessons];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(lesson =>
        lesson.title.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(lesson => {
        const status = getLessonStatus(lesson);
        return status === filterStatus;
      });
    }

    return filtered;
  };

  // Calculate module progress
  const getModuleProgress = (module: Module) => {
    const total = module.lessons.length;
    const completed = module.lessons.filter(l => l.progress?.is_completed).length;
    return {
      total,
      completed,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  };

  // Check if all lessons are completed
  const isModuleCompleted = (module: Module) => {
    return module.lessons.every(l => l.progress?.is_completed);
  };

  // Get next uncompleted lesson
  const getNextLesson = (module: Module) => {
    return module.lessons.find(l => !l.progress?.is_completed);
  };

  // Handle lesson click
  const handleLessonClick = (lessonId: string) => {
    if (onLessonClick) {
      onLessonClick(lessonId);
    }
  };

  // Handle filter change
  const handleFilterChange = (value: string) => {
    setFilterStatus(value as 'all' | 'completed' | 'in_progress' | 'locked');
  };

  // Count total lessons and progress
  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessons = modules.reduce(
    (acc, m) => acc + m.lessons.filter(l => l.progress?.is_completed).length,
    0
  );
  const overallProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-lg">Course Content</h3>
          {showProgress && (
            <p className="text-sm text-muted-foreground">
              {totalLessons} lessons • {completedLessons} completed
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {showProgress && totalLessons > 0 && (
            <div className="flex items-center gap-3">
              <div className="w-24 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
              <span className="text-xs font-medium">{overallProgress}%</span>
            </div>
          )}
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={expandAll}
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={collapseAll}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search lessons..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 bg-background/50 border-border/40 rounded-lg text-sm"
          />
        </div>
        <Select value={filterStatus} onValueChange={handleFilterChange}>
          <SelectTrigger className="h-9 w-35 rounded-lg border-border/60 bg-background/50 text-sm">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Lessons</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="locked">Locked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Modules */}
      {modules.length > 0 ? (
        <div className="space-y-3">
          {modules.map((module) => {
            const moduleProgress = getModuleProgress(module);
            const filteredLessons = getFilteredLessons(module.lessons);
            const isExpanded = expandedModules.has(module.id);
            const isCompleted = isModuleCompleted(module);
            const nextLesson = getNextLesson(module);

            return (
              <Card
                key={module.id}
                className={cn(
                  "overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 transition-all",
                  "hover:border-primary/20",
                  isExpanded && "border-primary/20"
                )}
              >
                {/* Module Header */}
                <button
                  onClick={() => toggleModule(module.id)}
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
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm truncate">
                          {module.order_number}. {module.title}
                        </span>
                        {isCompleted && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        )}
                      </div>
                      {module.description && (
                        <p className="text-xs text-muted-foreground truncate">
                          {module.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-4">
                    {showProgress && module.lessons.length > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${moduleProgress.percentage}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {moduleProgress.percentage}%
                        </span>
                      </div>
                    )}
                    <Badge variant="outline" className="text-[10px] border-border/50 whitespace-nowrap">
                      {filteredLessons.length} lessons
                    </Badge>
                  </div>
                </button>

                {/* Module Content */}
                {isExpanded && (
                  <div className="px-4 pb-3 space-y-1 animate-in slide-in-from-top-2 duration-200">
                    {filteredLessons.length > 0 ? (
                      filteredLessons.map((lesson) => {
                        const status = getLessonStatus(lesson);
                        const statusConfig = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.locked;

                        return (
                          <LessonItem
                            key={lesson.id}
                            lesson={lesson}
                            status={status}
                            statusConfig={statusConfig}
                            isEnrolled={isEnrolled}
                            courseSlug={courseSlug}
                            onLessonClick={handleLessonClick}
                          />
                        );
                      })
                    ) : (
                      <p className="text-sm text-muted-foreground py-3 text-center">
                        No lessons match your filters
                      </p>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No Modules Yet"
          description="This course doesn't have any modules yet."
          icon="folder"
        />
      )}
    </div>
  );
}

// =============================================
// LESSON ITEM SUB-COMPONENT
// =============================================

interface LessonItemProps {
  lesson: Lesson;
  status: string;
  statusConfig: { icon: any; className: string; label: string };
  isEnrolled: boolean;
  courseSlug: string;
  onLessonClick: (lessonId: string) => void;
}

function LessonItem({
  lesson,
  status,
  statusConfig,
  isEnrolled,
  courseSlug,
  onLessonClick,
}: LessonItemProps) {
  const isLocked = status === 'locked' && !isEnrolled && !lesson.is_free_preview;
  const isCompleted = status === 'completed';
  const isInProgress = status === 'in_progress';
  const isFreePreview = lesson.is_free_preview;
  const StatusIcon = statusConfig.icon;

  const handleClick = () => {
    if (isLocked) return;
    onLessonClick(lesson.id);
  };

  return (
    <button
      onClick={handleClick}
      disabled={isLocked}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left",
        isLocked
          ? "cursor-not-allowed opacity-60"
          : "hover:bg-muted/20 cursor-pointer",
        isCompleted && "bg-emerald-500/5"
      )}
    >
      {/* Icon */}
      <div className="shrink-0">
        {isCompleted ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        ) : isInProgress ? (
          <Play className="h-4 w-4 text-blue-500" />
        ) : isFreePreview ? (
          <Eye className="h-4 w-4 text-primary" />
        ) : isLocked ? (
          <Lock className="h-4 w-4 text-muted-foreground" />
        ) : (
          <Play className="h-4 w-4 text-primary" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={cn(
          "text-sm truncate",
          isCompleted && "text-muted-foreground line-through"
        )}>
          {lesson.order_number}. {lesson.title}
        </p>
        {isInProgress && lesson.progress && (
          <div className="flex items-center gap-2 mt-0.5">
            <div className="w-16 h-1 bg-muted/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${lesson.progress.progress_percentage}%` }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground">
              {lesson.progress.progress_percentage}%
            </span>
          </div>
        )}
      </div>

      {/* Status Badge */}
      <div className="flex items-center gap-2 shrink-0">
        {isFreePreview && !isEnrolled && (
          <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">
            Preview
          </Badge>
        )}
        {lesson.duration > 0 && (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDuration(lesson.duration)}
          </span>
        )}
        {isCompleted && (
          <span className="text-xs text-emerald-500 whitespace-nowrap">
            Completed
          </span>
        )}
      </div>
    </button>
  );
}

// =============================================
// EXPORT
// =============================================

export default CourseModules;