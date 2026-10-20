'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  BookOpen,
  ChevronLeft,
  Plus,
  Trash2,
  Edit,
  Eye,
  Loader2,
  RefreshCw,
  Clock,
  Calendar,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  GripVertical,
  MoreVertical,
  Copy,
  Check,
  Search,
  Filter,
  X,
  Play,
  Video,
  FileText,
  Archive,
  Settings,
  Tag,
  Info,
  Shield,
  Lock,
  Unlock,
  Crown,
  Award,
  Star,
  TrendingUp,
  BarChart3,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Plus as PlusIcon,
  Minus,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  FileSpreadsheet,
  Printer,
  Download,
  Send,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  GripVertical as GripVerticalIcon,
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
  Video as VideoIcon2,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Undo2 as Undo2Icon,
  Redo2 as Redo2Icon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Maximize2 as Maximize2Icon,
  Minimize2 as Minimize2Icon,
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
  Video as VideoIcon4,
  Music as MusicIcon3,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  DollarSign,
  ShoppingBag,
  Wallet,
  CreditCard,
  Users as UsersIcon,
  Award as AwardIcon,
  Target,
  GraduationCap,
  Brain,
  Sparkles,
  Wand2,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Globe,
  MapPin,
  Phone,
  Mail,

  MessageSquare,
  ExternalLink,
  HelpCircle,
  FilterX,
  Sliders,
  Menu,
  Home,
  LayoutDashboard,
  FolderTree,
  FileCode,
  FileJson,
  FileSpreadsheet as FileSpreadsheetIcon3,
  FileText as FileTextIcon3,
  FileVideo,
  FileAudio,
  FileImage,
  FileArchive as FileArchiveIcon2,
  FileKey as FileKeyIcon2,
  FileLock as FileLockIcon2,
  DollarSign as DollarSignIcon,
  Shield as ShieldIcon,
  CreditCard as CreditCardIcon,
  ShoppingBag as ShoppingBagIcon,
  Loader2 as Loader2Icon,
  RefreshCw as RefreshCwIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight,
  ExternalLink as ExternalLinkIcon,
  Mail as MailIcon,
  MessageSquare as MessageSquareIcon,
  Globe as GlobeIcon,
  MapPin as MapPinIcon,
  Phone as PhoneIcon,
  User,
  Settings as SettingsIcon,
  Bookmark,
  Tag as TagIcon,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet as FileSpreadsheetIcon4,
  Printer as PrinterIcon,
  Send as SendIcon,
  Archive as ArchiveIcon,
  Undo2 as Undo2Icon2,
  Redo2 as Redo2Icon2,
  ZoomIn as ZoomInIcon2,
  ZoomOut as ZoomOutIcon2,
  Maximize2 as Maximize2Icon2,
  Minimize2 as Minimize2Icon2,
  GripVertical as GripVerticalIcon2,
  GripHorizontal as GripHorizontalIcon2,
  Save
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
// SUPABASE CLIENT - Stable reference outside component
// =============================================

const supabase = createClient();

// =============================================
// TYPES
// =============================================

interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order_number: number;
  created_at: string;
  updated_at: string;
  course?: {
    id: string;
    title: string;
    slug: string;
    is_free: boolean;
    price: number;
    currency: string;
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
  // Aggregated
  progress_count?: number;
  completion_count?: number;
  view_count?: number;
}

interface ModuleStats {
  total_lessons: number;
  published_lessons: number;
  draft_lessons: number;
  archived_lessons: number;
  total_duration: number;
  free_preview_lessons: number;
  total_views: number;
  total_completions: number;
  avg_completion_rate: number;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_CONFIG = {
  published: {
    label: 'Published',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  draft: {
    label: 'Draft',
    icon: FileText,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  archived: {
    label: 'Archived',
    icon: Archive,
    className: 'bg-muted/10 text-muted-foreground border-border/20',
  },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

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
// MAIN COMPONENT
// =============================================

function AdminModuleDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const moduleId = params?.moduleId as string;

  // State
  const [module, setModule] = useState<Module | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [stats, setStats] = useState<ModuleStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedLessons, setSelectedLessons] = useState<Set<string>>(new Set());

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    order_number: 0,
  });

  // ============================================
  // FETCH DATA - Single effect with Promise.all
  // ============================================
  //
  // IMPORTANT:
  // The component already starts with isLoading = true
  // so we don't need to set it again in the effect.

  useEffect(() => {
    if (!moduleId || !isAdmin) return;

    let cancelled = false;

    const fetchModuleDetail = async () => {
      try {
        // 1. Fetch module with course
        const { data: moduleData, error: moduleError } = await supabase
          .from('academy_modules')
          .select(`
            *,
            academy_courses!course_id (
              id,
              title,
              slug,
              is_free,
              price,
              currency
            )
          `)
          .eq('id', moduleId)
          .single();

        if (cancelled) return;

        if (moduleError || !moduleData) {
          addError('Module not found');
          router.push('/admin/academy/modules');
          return;
        }

        setModule({
          ...moduleData,
          course: moduleData.academy_courses,
        });

        // 2. Fetch lessons
        const { data: lessonsData, error: lessonsError } = await supabase
          .from('academy_lessons')
          .select('*')
          .eq('module_id', moduleId)
          .order('order_number', { ascending: true });

        if (cancelled) return;

        if (lessonsError) throw lessonsError;

        // Get lesson stats (views, completions)
        const lessonsWithStats = await Promise.all(
          (lessonsData || []).map(async (lesson: any) => {
            const { count: viewCount } = await supabase
              .from('academy_lesson_progress')
              .select('*', { count: 'exact', head: true })
              .eq('lesson_id', lesson.id);

            const { count: completionCount } = await supabase
              .from('academy_lesson_progress')
              .select('*', { count: 'exact', head: true })
              .eq('lesson_id', lesson.id)
              .eq('is_completed', true);

            return {
              ...lesson,
              view_count: viewCount || 0,
              completion_count: completionCount || 0,
            };
          })
        );

        setLessons(lessonsWithStats);

        // 3. Calculate stats
        const totalLessons = lessonsWithStats.length;
        const publishedLessons = lessonsWithStats.filter(l => l.status === 'published').length;
        const draftLessons = lessonsWithStats.filter(l => l.status === 'draft').length;
        const archivedLessons = lessonsWithStats.filter(l => l.status === 'archived').length;
        const totalDuration = lessonsWithStats.reduce((sum, l) => sum + (l.duration || 0), 0);
        const freePreviewLessons = lessonsWithStats.filter(l => l.is_free_preview).length;
        const totalViews = lessonsWithStats.reduce((sum, l) => sum + (l.view_count || 0), 0);
        const totalCompletions = lessonsWithStats.reduce((sum, l) => sum + (l.completion_count || 0), 0);
        const avgCompletionRate = totalViews > 0 ? Math.round((totalCompletions / totalViews) * 100) : 0;

        setStats({
          total_lessons: totalLessons,
          published_lessons: publishedLessons,
          draft_lessons: draftLessons,
          archived_lessons: archivedLessons,
          total_duration: totalDuration,
          free_preview_lessons: freePreviewLessons,
          total_views: totalViews,
          total_completions: totalCompletions,
          avg_completion_rate: avgCompletionRate,
        });

      } catch (error: any) {
        if (!cancelled) {
          console.error('Error fetching module detail:', error);
          addError('Failed to load module details');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchModuleDetail();

    return () => {
      cancelled = true;
    };
  }, [moduleId, isAdmin, addError, router]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleRefresh = () => {
    setIsLoading(true);
  };

  const handleUpdateModule = async () => {
    if (!module) return;
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from('academy_modules')
        .update({
          title: formData.title,
          description: formData.description || null,
          order_number: formData.order_number,
          updated_at: new Date().toISOString(),
        })
        .eq('id', moduleId);

      if (error) throw error;

      addSuccess('Module updated successfully');
      setShowEditDialog(false);
      setIsLoading(true);

    } catch (error: any) {
      console.error('Error updating module:', error);
      addError('Failed to update module');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteModule = async () => {
    if (!module) return;
    setIsDeleting(true);

    try {
      // Check if module has lessons
      if (lessons.length > 0) {
        addError(`Cannot delete module with ${lessons.length} lesson(s). Remove all lessons first.`);
        setShowDeleteDialog(false);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_modules')
        .delete()
        .eq('id', moduleId);

      if (error) throw error;

      addSuccess('Module deleted successfully');
      router.push('/admin/academy/modules');

    } catch (error: any) {
      console.error('Error deleting module:', error);
      addError('Failed to delete module');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleReorderLesson = async (lessonId: string, direction: 'up' | 'down') => {
    const currentIndex = lessons.findIndex(l => l.id === lessonId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= lessons.length) return;

    const currentLesson = lessons[currentIndex];
    const otherLesson = lessons[newIndex];

    try {
      const tempOrder = currentLesson.order_number;

      await supabase
        .from('academy_lessons')
        .update({ order_number: otherLesson.order_number })
        .eq('id', currentLesson.id);

      await supabase
        .from('academy_lessons')
        .update({ order_number: tempOrder })
        .eq('id', otherLesson.id);

      const updatedLessons = [...lessons];
      [updatedLessons[currentIndex], updatedLessons[newIndex]] = [updatedLessons[newIndex], updatedLessons[currentIndex]];
      setLessons(updatedLessons);

      addSuccess('Lesson order updated');

    } catch (error: any) {
      console.error('Error reordering lessons:', error);
      addError('Failed to reorder lessons');
    }
  };

  const toggleSelectLesson = (id: string) => {
    const newSet = new Set(selectedLessons);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedLessons(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedLessons.size === lessons.length) {
      setSelectedLessons(new Set());
    } else {
      setSelectedLessons(new Set(lessons.map(l => l.id)));
    }
  };

  const copyLessonLink = async (lessonSlug: string) => {
    const url = `${window.location.origin}/academy/lessons/${lessonSlug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(lessonSlug);
    addSuccess('Lesson link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  // ============================================
  // CHECK ADMIN ACCESS
  // ============================================

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">You don&apos;t have permission to view this module.</p>
          <Button onClick={() => router.push('/admin/academy')} className="rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <ModuleDetailSkeleton />;
  }

  if (!module) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <BookOpen className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Module Not Found</h2>
          <p className="text-muted-foreground">The module you&apos;re looking for doesn&apos;t exist.</p>
          <Button onClick={() => router.push('/admin/academy/modules')} className="rounded-xl">
            Back to Modules
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // FILTER LESSONS
  // ============================================

  const filteredLessons = lessons.filter(lesson => {
    const matchesSearch = lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          lesson.content?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || lesson.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin/academy/modules">
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold truncate max-w-50 md:max-w-xs">
                  {module.title}
                </h1>
                <p className="text-xs text-muted-foreground">
                  {module.course?.title || 'No Course'} • {lessons.length} lessons
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                className="gap-2 rounded-xl"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
              <Link href={`/admin/academy/lessons/new?module=${moduleId}`}>
                <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                  <Plus className="h-4 w-4" />
                  New Lesson
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="rounded-xl">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Module Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => {
                    setFormData({
                      title: module.title,
                      description: module.description || '',
                      order_number: module.order_number,
                    });
                    setShowEditDialog(true);
                  }}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Module
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowDeleteDialog(true)} className="text-rose-500">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Module
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <StatCard
              label="Total Lessons"
              value={stats.total_lessons}
              icon={BookOpen}
              color="primary"
            />
            <StatCard
              label="Published"
              value={stats.published_lessons}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Draft"
              value={stats.draft_lessons}
              icon={FileText}
              color="amber"
            />
            <StatCard
              label="Archived"
              value={stats.archived_lessons}
              icon={Archive}
              color="muted"
            />
            <StatCard
              label="Free Preview"
              value={stats.free_preview_lessons}
              icon={Unlock}
              color="blue"
            />
            <StatCard
              label="Total Views"
              value={stats.total_views}
              icon={Eye}
              color="purple"
            />
            <StatCard
              label="Completion Rate"
              value={`${stats.avg_completion_rate}%`}
              icon={TrendingUp}
              color="emerald"
            />
          </div>
        </div>
      )}

      {/* Lessons Section */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search lessons..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-0.5 border border-border/40 rounded-xl p-0.5 bg-background/50">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  viewMode === 'grid'
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  viewMode === 'list'
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                )}
              >
                <ListIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Results Count & Bulk Actions */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{filteredLessons.length}</span> of{' '}
            <span className="font-medium">{lessons.length}</span> lessons
          </p>
          <div className="flex items-center gap-2">
            {filteredLessons.length !== lessons.length && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="text-xs"
              >
                Clear filters
              </Button>
            )}
            {lessons.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleSelectAll}
                className="text-xs"
              >
                {selectedLessons.size === lessons.length ? 'Deselect All' : 'Select All'}
              </Button>
            )}
          </div>
        </div>

        {/* Lessons Grid/List */}
        {filteredLessons.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredLessons.map((lesson, index) => (
                <LessonGridCard
                  key={lesson.id}
                  lesson={lesson}
                  isFirst={index === 0}
                  isLast={index === filteredLessons.length - 1}
                  isSelected={selectedLessons.has(lesson.id)}
                  onToggleSelect={() => toggleSelectLesson(lesson.id)}
                  onReorder={(direction: 'up' | 'down') => handleReorderLesson(lesson.id, direction)}
                  onCopyLink={() => copyLessonLink(lesson.slug)}
                  copiedId={copiedId}
                  formatDuration={formatDuration}
                  formatDate={formatDate}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLessons.map((lesson, index) => (
                <LessonListItem
                  key={lesson.id}
                  lesson={lesson}
                  isFirst={index === 0}
                  isLast={index === filteredLessons.length - 1}
                  isSelected={selectedLessons.has(lesson.id)}
                  onToggleSelect={() => toggleSelectLesson(lesson.id)}
                  onReorder={(direction: 'up' | 'down') => handleReorderLesson(lesson.id, direction)}
                  onCopyLink={() => copyLessonLink(lesson.slug)}
                  copiedId={copiedId}
                  formatDuration={formatDuration}
                  formatDate={formatDate}
                />
              ))}
            </div>
          )
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            moduleId={moduleId}
          />
        )}
      </div>

      {/* Edit Module Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Edit className="h-5 w-5 text-primary" />
              Edit Module
            </DialogTitle>
            <DialogDescription>
              Update module information
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium">
                Module Title <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="title"
                placeholder="e.g., Module 1: Introduction"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="bg-background/50 border-border/40 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Description
              </Label>
              <Textarea
                id="description"
                placeholder="Module description..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="bg-background/50 border-border/40 rounded-xl min-h-25"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="order_number" className="text-sm font-medium">
                Order Number
              </Label>
              <Input
                id="order_number"
                type="number"
                min="0"
                value={formData.order_number}
                onChange={(e) => setFormData(prev => ({ ...prev, order_number: parseInt(e.target.value) || 0 }))}
                className="bg-background/50 border-border/40 rounded-xl"
              />
              <p className="text-xs text-muted-foreground">Lower numbers appear first</p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEditDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={handleUpdateModule}
              disabled={isSaving || !formData.title.trim()}
              className="rounded-xl gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Module Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              Delete Module
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this module?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <p className="font-medium text-sm">{module.title}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {lessons.length} lessons • {module.course?.title || 'No Course'}
              </p>
            </div>

            {lessons.length > 0 ? (
              <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-sm text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This module has <strong>{lessons.length}</strong> lesson(s).
                  Delete all lessons first before deleting this module.
                </span>
              </div>
            ) : (
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
                <p>This action will:</p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                  <li>Permanently delete the module</li>
                  <li>This action <strong className="text-rose-500">cannot be undone</strong></li>
                </ul>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteModule}
              disabled={isDeleting || lessons.length > 0}
              className="rounded-xl gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete Module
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
// STAT CARD
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple' | 'muted';
  subtext?: string;
}

function StatCard({ label, value, icon: Icon, color = 'primary', subtext }: StatCardProps) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
    muted: 'bg-muted/10 text-muted-foreground border-border/20',
  };

  return (
    <Card className="p-3 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-2">
        <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", colorClasses[color])}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0">
          <p className="text-lg font-bold truncate">{value}</p>
          <p className="text-[8px] text-muted-foreground uppercase tracking-wider truncate">{label}</p>
          {subtext && (
            <p className="text-[10px] text-muted-foreground truncate">{subtext}</p>
          )}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// LESSON GRID CARD
// =============================================

interface LessonGridCardProps {
  lesson: Lesson;
  isFirst: boolean;
  isLast: boolean;
  isSelected: boolean;
  onToggleSelect: () => void;
  onReorder: (direction: 'up' | 'down') => void;
  onCopyLink: () => void;
  copiedId: string | null;
  formatDuration: (seconds: number) => string;
  formatDate: (dateString: string) => string;
}

function LessonGridCard({
  lesson,
  isFirst,
  isLast,
  isSelected,
  onToggleSelect,
  onReorder,
  onCopyLink,
  copiedId,
  formatDuration,
  formatDate,
}: LessonGridCardProps) {
  const statusConfig = STATUS_CONFIG[lesson.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft;

  return (
    <Card className={cn(
      "overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group",
      isSelected && "border-primary ring-2 ring-primary/20"
    )}>
      <div className="relative h-32 bg-linear-to-br from-primary/10 to-primary/5">
        <div className="w-full h-full flex items-center justify-center text-4xl">
          {lesson.video_url ? '🎬' : '📄'}
        </div>
        <Badge className={cn("absolute top-2 right-2 text-[10px] border-0", statusConfig.className)}>
          {(() => {
            const StatusIcon = statusConfig.icon;
            return <StatusIcon className="h-3 w-3 mr-1" />;
          })()}
          {statusConfig.label}
        </Badge>
        {lesson.is_free_preview && (
          <Badge className="absolute top-2 left-2 bg-blue-500/90 text-white border-0 text-[10px]">
            <Unlock className="h-3 w-3 mr-1" />
            Preview
          </Badge>
        )}
        <div className="absolute bottom-2 right-2 flex items-center gap-2 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-lg">
          <Eye className="h-3 w-3 text-white/70" />
          <span className="text-xs text-white/90">{lesson.view_count || 0}</span>
          {lesson.completion_count && lesson.completion_count > 0 && (
            <>
              <span className="text-white/30">|</span>
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              <span className="text-xs text-white/90">{lesson.completion_count}</span>
            </>
          )}
        </div>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="absolute top-2 left-24 rounded border-2 border-white/60 bg-white/20 backdrop-blur-sm"
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <Link href={`/admin/academy/lessons/${lesson.id}`}>
              <h3 className="font-medium hover:text-primary transition-colors line-clamp-1">
                {lesson.order_number}. {lesson.title}
              </h3>
            </Link>
          </div>
          <div className="flex items-center gap-0.5">
            {!isFirst && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder('up');
                }}
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </Button>
            )}
            {!isLast && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder('down');
                }}
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(lesson.duration || 0)}
          </span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(lesson.created_at)}
          </span>
        </div>

        <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border/30">
          <Link href={`/admin/academy/lessons/${lesson.id}/edit`} className="flex-1">
            <Button variant="ghost" size="sm" className="w-full gap-1 rounded-lg text-xs">
              <Edit className="h-3.5 w-3.5" />
              Edit
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={onCopyLink}
          >
            {copiedId === lesson.slug ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// LESSON LIST ITEM
// =============================================

interface LessonListItemProps {
  lesson: Lesson;
  isFirst: boolean;
  isLast: boolean;
  isSelected: boolean;
  onToggleSelect: () => void;
  onReorder: (direction: 'up' | 'down') => void;
  onCopyLink: () => void;
  copiedId: string | null;
  formatDuration: (seconds: number) => string;
  formatDate: (dateString: string) => string;
}

function LessonListItem({
  lesson,
  isFirst,
  isLast,
  isSelected,
  onToggleSelect,
  onReorder,
  onCopyLink,
  copiedId,
  formatDuration,
  formatDate,
}: LessonListItemProps) {
  const statusConfig = STATUS_CONFIG[lesson.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft;

  return (
    <Card className={cn(
      "p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all",
      isSelected && "border-primary ring-2 ring-primary/20"
    )}>
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="rounded border-border/60 mt-1"
          onClick={(e) => e.stopPropagation()}
        />

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
            {lesson.order_number}
          </div>
          {lesson.video_url && (
            <Badge variant="outline" className="text-[10px] border-border/50">
              <Video className="h-3 w-3 mr-1" />
              Video
            </Badge>
          )}
          {lesson.is_free_preview && (
            <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[10px]">
              <Unlock className="h-3 w-3 mr-1" />
              Preview
            </Badge>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link href={`/admin/academy/lessons/${lesson.id}`}>
              <h3 className="font-medium hover:text-primary transition-colors">
                {lesson.title}
              </h3>
            </Link>
            <Badge className={cn('text-[10px] border-0', statusConfig.className)}>
              {(() => {
                const StatusIcon = statusConfig.icon;
                return <StatusIcon className="h-3 w-3 mr-1" />;
              })()}
              {statusConfig.label}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(lesson.duration || 0)}
            </span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(lesson.created_at)}
            </span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {lesson.view_count || 0} views
            </span>
            {lesson.completion_count && lesson.completion_count > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1 text-emerald-500">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {lesson.completion_count} completions
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <div className="flex items-center gap-0.5 mr-1">
            {!isFirst && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder('up');
                }}
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </Button>
            )}
            {!isLast && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder('down');
                }}
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
          <Link href={`/admin/academy/lessons/${lesson.id}/edit`}>
            <Button variant="ghost" size="sm" className="gap-1 rounded-lg text-xs h-8">
              <Edit className="h-3.5 w-3.5" />
              Edit
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={onCopyLink}
          >
            {copiedId === lesson.slug ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// EMPTY STATE
// =============================================

interface EmptyStateProps {
  searchQuery: string;
  statusFilter: string;
  onClearFilters: () => void;
  moduleId: string;
}

function EmptyState({ searchQuery, statusFilter, onClearFilters, moduleId }: EmptyStateProps) {
  const hasFilters = searchQuery || statusFilter !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <BookOpen className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching lessons' : 'No lessons yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Create your first lesson for this module'}
          </p>
        </div>
        {hasFilters ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="rounded-xl mt-2"
          >
            Clear filters
          </Button>
        ) : (
          <Link href={`/admin/academy/lessons/new?module=${moduleId}`}>
            <Button className="rounded-xl gap-2">
              <Plus className="h-4 w-4" />
              Create Lesson
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

// =============================================
// SKELETON
// =============================================

function ModuleDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Separator orientation="vertical" className="h-6" />
            <div>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32 mt-1" />
            </div>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-10 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mt-6">
          {[...Array(7)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
            <Skeleton className="h-10 w-24 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminModuleDetailPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin module detail page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminModuleDetailContent />
    </ErrorBoundary>
  );
}