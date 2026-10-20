'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Play,
  Plus,
  Search,
  Filter,
  X,
  Edit,
  Trash2,
  Eye,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Clock,
  Users,
  BookOpen,
  FileText,
  Video,
  Copy,
  Check,
  AlertCircle,
  AlertTriangle,
  Info,
  Save,
  List,
  LayoutGrid,
  ExternalLink,
  Lock,
  Globe,
  Tag,
  Star,
  Crown,
  Award,
  GraduationCap,
  BarChart3,
  TrendingUp,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Plus as PlusIcon,
  Minus,
  ArrowUpRight,
  ArrowDownRight,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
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
  Undo2,
  Redo2,
  GripVertical,
  GripHorizontal,
  DollarSign as DollarSignIcon,
  Unlock,
  ArrowUpDown,
  Grip,
  Move,
  BarChart3 as BarChart3Icon,
  Activity as ActivityIcon,
  TrendingUp as TrendingUpIcon,
  Users as UsersIcon,
  Eye as EyeIcon,
  CheckCircle2,
  Lock as LockIcon,
  Shield,
  Zap,
  Flame,
  Rocket,
  Sparkles,
  Wand2,
  Settings,
  Bookmark,
  Tag as TagIcon,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet as FileSpreadsheetIcon,
  Printer,
  Send,
  Archive,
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
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
  module_title?: string;
  course_title?: string;
  course_slug?: string;
  course_is_free?: boolean;
  course_price?: number;
  course_currency?: string;
  payment_status?: 'free' | 'paid' | 'premium' | 'preview';
}

interface LessonStats {
  views: number;
  completions: number;
  avg_watch_time: number;
  completion_rate: number;
  student_count: number;
  total_watch_time: number;
}

interface Stats {
  total: number;
  published: number;
  draft: number;
  archived: number;
  free_preview: number;
  with_video: number;
  avg_duration: number;
  total_views: number;
  total_completions: number;
  premium_lessons: number;
  avg_completion_rate: number;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_CONFIG = {
  published: {
    label: 'Published',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  draft: {
    label: 'Draft',
    icon: FileText,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  },
  archived: {
    label: 'Archived',
    icon: Archive,
    className: 'bg-muted/10 text-muted-foreground border-border/20'
  },
};

const PAYMENT_STATUS_CONFIG = {
  free: {
    label: 'Free',
    icon: Unlock,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  paid: {
    label: 'Premium',
    icon: LockIcon,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  },
  preview: {
    label: 'Preview',
    icon: EyeIcon,
    className: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
  },
  premium: {
    label: 'Premium',
    icon: Crown,
    className: 'bg-purple-500/10 text-purple-500 border-purple-500/20'
  },
};

const SORT_OPTIONS = [
  { value: 'order', label: 'Order' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'title', label: 'Title A-Z' },
  { value: 'duration', label: 'Duration' },
  { value: 'views', label: 'Most Viewed' },
  { value: 'completion', label: 'Highest Completion' },
];

const ITEMS_PER_PAGE = 12;

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
};

const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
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

function AdminLessonsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();

  // State
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [lessonStats, setLessonStats] = useState<Record<string, LessonStats>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams?.get('status') || 'all');
  const [moduleFilter, setModuleFilter] = useState(searchParams?.get('module') || 'all');
  const [paymentFilter, setPaymentFilter] = useState(searchParams?.get('payment') || 'all');
  const [sortBy, setSortBy] = useState(searchParams?.get('sort') || 'order');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [modules, setModules] = useState<{ id: string; title: string }[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [lessonToDelete, setLessonToDelete] = useState<Lesson | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Enhanced state
  const [selectedLessons, setSelectedLessons] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [previewLesson, setPreviewLesson] = useState<Lesson | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [isProcessingBulk, setIsProcessingBulk] = useState(false);

  // Ref for filter tracking
  const prevFilters = useRef({
    searchQuery: '',
    statusFilter: 'all',
    moduleFilter: 'all',
    paymentFilter: 'all',
    sortBy: 'order',
  });

  // ============================================
  // FETCH DATA - 🔧 FIXED: Removed nested course join
  // ============================================

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        // 🔧 FIXED: Simplified query - only get module info, not nested course
        let lessonsQuery = supabase
          .from('academy_lessons')
          .select(`
            *,
            academy_modules!module_id (
              id,
              title,
              course_id
            )
          `, { count: 'exact' });

        // Search
        if (searchQuery) {
          const queryText = searchQuery.toLowerCase();
          lessonsQuery = lessonsQuery.or(
            `title.ilike.%${queryText}%,` +
            `content.ilike.%${queryText}%`
          );
        }

        // Status filter
        if (statusFilter !== 'all') {
          lessonsQuery = lessonsQuery.eq('status', statusFilter);
        }

        // Module filter
        if (moduleFilter !== 'all') {
          lessonsQuery = lessonsQuery.eq('module_id', moduleFilter);
        }

        // Payment filter
        if (paymentFilter !== 'all') {
          if (paymentFilter === 'free') {
            lessonsQuery = lessonsQuery.eq('is_free_preview', true);
          } else if (paymentFilter === 'premium') {
            lessonsQuery = lessonsQuery.eq('is_free_preview', false);
          }
        }

        // Sorting
        switch (sortBy) {
          case 'order':
            lessonsQuery = lessonsQuery.order('order_number', { ascending: true });
            break;
          case 'newest':
            lessonsQuery = lessonsQuery.order('created_at', { ascending: false });
            break;
          case 'oldest':
            lessonsQuery = lessonsQuery.order('created_at', { ascending: true });
            break;
          case 'title':
            lessonsQuery = lessonsQuery.order('title', { ascending: true });
            break;
          case 'duration':
            lessonsQuery = lessonsQuery.order('duration', { ascending: false });
            break;
          case 'views':
            lessonsQuery = lessonsQuery.order('views', { ascending: false });
            break;
          case 'completion':
            lessonsQuery = lessonsQuery.order('completion_rate', { ascending: false });
            break;
          default:
            lessonsQuery = lessonsQuery.order('order_number', { ascending: true });
        }

        // Pagination
        const from = (currentPage - 1) * ITEMS_PER_PAGE;
        const to = from + ITEMS_PER_PAGE - 1;
        lessonsQuery = lessonsQuery.range(from, to);

        // Fetch all data in parallel
        const [
          lessonsResult,
          statsResult,
          modulesResult
        ] = await Promise.all([
          lessonsQuery,
          supabase
            .from('academy_lessons')
            .select('status, is_free_preview, video_url, duration'),
          supabase
            .from('academy_modules')
            .select('id, title')
            .order('title', { ascending: true })
        ]);

        if (cancelled) return;

        // ========================================
        // 🔧 FIXED: Process lessons with separate course fetch
        // ========================================

        if (lessonsResult.error) {
          console.error('Error fetching lessons:', lessonsResult.error);
          addError('Failed to load lessons');
        } else {
          const data = lessonsResult.data || [];
          
          // 🔧 FIXED: Extract course IDs from the data
          const courseIds = data
            .map((lesson: any) => lesson.academy_modules?.course_id)
            .filter(Boolean);

          // 🔧 FIXED: Fetch course data separately
          let courseMap: Record<string, any> = {};
          if (courseIds.length > 0) {
            const { data: coursesData, error: coursesError } = await supabase
              .from('academy_courses')
              .select('id, title, slug, is_free, price, currency')
              .in('id', courseIds);

            if (!coursesError && coursesData) {
              courseMap = Object.fromEntries(
                coursesData.map((course: any) => [course.id, course])
              );
            }
          }

          // 🔧 FIXED: Transform lessons with course data
          const transformedLessons = data.map((lesson: any) => {
            const moduleData = lesson.academy_modules;
            const course = moduleData ? courseMap[moduleData.course_id] : null;
            
            return {
              ...lesson,
              module_title: moduleData?.title || 'Unknown Module',
              course_title: course?.title || 'Unknown Course',
              course_slug: course?.slug || '',
              course_is_free: course?.is_free ?? true,
              course_price: course?.price ?? 0,
              course_currency: course?.currency ?? 'USD',
              payment_status: lesson.is_free_preview ? 'preview' : 
                             (course?.is_free ? 'free' : 'paid'),
            };
          });

          setLessons(transformedLessons);
          setTotalCount(lessonsResult.count || 0);

          // Fetch lesson stats if we have lessons
          if (transformedLessons.length > 0) {
            const lessonIds = transformedLessons.map((l: any) => l.id);
            const statsMap: Record<string, LessonStats> = {};
            
            for (const lessonId of lessonIds) {
              const { data: progressData } = await supabase
                .from('academy_lesson_progress')
                .select('user_id, is_completed, watch_time_seconds')
                .eq('lesson_id', lessonId);

              const totalViews = progressData?.length || 0;
              const completions = progressData?.filter(p => p.is_completed).length || 0;
              const totalWatchTime = progressData?.reduce((sum, p) => sum + (p.watch_time_seconds || 0), 0) || 0;
              const uniqueStudents = new Set(progressData?.map(p => p.user_id) || []).size;
              
              statsMap[lessonId] = {
                views: totalViews,
                completions: completions,
                avg_watch_time: totalViews > 0 ? Math.round(totalWatchTime / totalViews) : 0,
                completion_rate: totalViews > 0 ? Math.round((completions / totalViews) * 100) : 0,
                student_count: uniqueStudents,
                total_watch_time: totalWatchTime,
              };
            }
            
            setLessonStats(statsMap);
          }
        }

        // ========================================
        // PROCESS STATS
        // ========================================

        if (statsResult.error) {
          console.error('Error fetching stats:', statsResult.error);
        } else {
          const data = statsResult.data || [];
          const total = data.length;
          const published = data.filter(l => l.status === 'published').length;
          const draft = data.filter(l => l.status === 'draft').length;
          const archived = data.filter(l => l.status === 'archived').length;
          const freePreview = data.filter(l => l.is_free_preview).length;
          const withVideo = data.filter(l => l.video_url).length;
          const avgDuration = data.length > 0 
            ? Math.round(data.reduce((sum, l) => sum + (l.duration || 0), 0) / data.length)
            : 0;

          const statsValues = Object.values(lessonStats);
          const totalViews = statsValues.reduce((sum, s) => sum + s.views, 0);
          const totalCompletions = statsValues.reduce((sum, s) => sum + s.completions, 0);
          const premiumLessons = data.filter(l => !l.is_free_preview).length;
          const avgCompletionRate = statsValues.length > 0 
            ? Math.round(statsValues.reduce((sum, s) => sum + s.completion_rate, 0) / statsValues.length)
            : 0;

          setStats({
            total,
            published,
            draft,
            archived,
            free_preview: freePreview,
            with_video: withVideo,
            avg_duration: avgDuration,
            total_views: totalViews,
            total_completions: totalCompletions,
            premium_lessons: premiumLessons,
            avg_completion_rate: avgCompletionRate,
          });
        }

        // ========================================
        // PROCESS MODULES
        // ========================================

        if (modulesResult.error) {
          console.error('Error fetching modules:', modulesResult.error);
        } else {
          setModules(modulesResult.data || []);
        }

      } catch (error: any) {
        if (!cancelled) {
          console.error('Error fetching data:', error);
          addError('Failed to load data');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchData();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, addError, searchQuery, statusFilter, moduleFilter, paymentFilter, sortBy, currentPage]);

  // Reset page on filter change
  useEffect(() => {
    if (!isAdmin) return;

    const currentFilters = {
      searchQuery,
      statusFilter,
      moduleFilter,
      paymentFilter,
      sortBy,
    };

    const prev = prevFilters.current;

    const filtersChanged =
      prev.searchQuery !== currentFilters.searchQuery ||
      prev.statusFilter !== currentFilters.statusFilter ||
      prev.moduleFilter !== currentFilters.moduleFilter ||
      prev.paymentFilter !== currentFilters.paymentFilter ||
      prev.sortBy !== currentFilters.sortBy;

    if (filtersChanged) {
      prevFilters.current = currentFilters;
      setCurrentPage(1);
    }
  }, [isAdmin, searchQuery, statusFilter, moduleFilter, paymentFilter, sortBy]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (moduleFilter !== 'all') params.set('module', moduleFilter);
    if (paymentFilter !== 'all') params.set('payment', paymentFilter);
    if (sortBy !== 'order') params.set('sort', sortBy);
    if (currentPage > 1) params.set('page', String(currentPage));
    
    const newUrl = `/admin/academy/lessons${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [searchQuery, statusFilter, moduleFilter, paymentFilter, sortBy, currentPage]);

  // ============================================
  // LESSON OPERATIONS
  // ============================================

  const handleRefresh = () => {
    setIsLoading(true);
  };

  const handleDeleteLesson = async () => {
    if (!lessonToDelete) return;
    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_lessons')
        .delete()
        .eq('id', lessonToDelete.id);

      if (error) throw error;

      addSuccess(`Lesson "${lessonToDelete.title}" deleted successfully`);
      setDeleteDialogOpen(false);
      setLessonToDelete(null);
      setIsLoading(true);

    } catch (error: any) {
      console.error('Error deleting lesson:', error);
      addError('Failed to delete lesson');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkAction = async (action: 'publish' | 'unpublish' | 'archive' | 'delete') => {
    if (selectedLessons.size === 0) {
      addError('No lessons selected');
      return;
    }

    setIsProcessingBulk(true);

    try {
      if (action === 'delete') {
        const { error } = await supabase
          .from('academy_lessons')
          .delete()
          .in('id', Array.from(selectedLessons));

        if (error) throw error;
        addSuccess(`Successfully deleted ${selectedLessons.size} lesson(s)`);
      } else {
        const updates: any = { updated_at: new Date().toISOString() };
        
        switch (action) {
          case 'publish':
            updates.status = 'published';
            break;
          case 'unpublish':
            updates.status = 'draft';
            break;
          case 'archive':
            updates.status = 'archived';
            break;
        }

        const { error } = await supabase
          .from('academy_lessons')
          .update(updates)
          .in('id', Array.from(selectedLessons));

        if (error) throw error;
        addSuccess(`Successfully ${action}ed ${selectedLessons.size} lesson(s)`);
      }

      setSelectedLessons(new Set());
      setIsLoading(true);

    } catch (error: any) {
      console.error('Error in bulk action:', error);
      addError('Failed to perform bulk action');
    } finally {
      setIsProcessingBulk(false);
      setShowBulkActions(false);
    }
  };

  const handleReorder = async (lessonId: string, direction: 'up' | 'down') => {
    const currentIndex = lessons.findIndex(l => l.id === lessonId);
    if (currentIndex === -1) return;
    
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= lessons.length) return;

    const currentLesson = lessons[currentIndex];
    const otherLesson = lessons[newIndex];

    try {
      const tempOrder = currentLesson.order_number;
      
      const { error: error1 } = await supabase
        .from('academy_lessons')
        .update({ order_number: otherLesson.order_number })
        .eq('id', currentLesson.id);

      if (error1) throw error1;

      const { error: error2 } = await supabase
        .from('academy_lessons')
        .update({ order_number: tempOrder })
        .eq('id', otherLesson.id);

      if (error2) throw error2;

      const updatedLessons = [...lessons];
      [updatedLessons[currentIndex], updatedLessons[newIndex]] = [updatedLessons[newIndex], updatedLessons[currentIndex]];
      setLessons(updatedLessons);

      addSuccess('Lesson order updated');

    } catch (error: any) {
      console.error('Error reordering lessons:', error);
      addError('Failed to reorder lessons');
    }
  };

  const toggleSelectAll = () => {
    if (selectedLessons.size === lessons.length) {
      setSelectedLessons(new Set());
    } else {
      setSelectedLessons(new Set(lessons.map(l => l.id)));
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

  const copyLessonLink = async (lessonId: string) => {
    const url = `${window.location.origin}/admin/academy/lessons/${lessonId}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(lessonId);
    addSuccess('Lesson link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft;
  };

  const getPaymentStatusConfig = (status: string) => {
    return PAYMENT_STATUS_CONFIG[status as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG.free;
  };

  const getLessonStats = (lessonId: string) => {
    return lessonStats[lessonId] || { views: 0, completions: 0, avg_watch_time: 0, completion_rate: 0, student_count: 0, total_watch_time: 0 };
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AdminLessonsSkeleton />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">You don&apos;t have permission to manage lessons.</p>
          <Button onClick={() => router.push('/admin/academy')} className="rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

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
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Manage Lessons</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Create and manage course lessons with analytics
              </p>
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
              <Link href="/admin/academy/lessons/new">
                <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                  <Plus className="h-4 w-4" />
                  New Lesson
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-3">
            <StatCard
              label="Total"
              value={stats.total}
              icon={Play}
              color="primary"
            />
            <StatCard
              label="Published"
              value={stats.published}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Draft"
              value={stats.draft}
              icon={FileText}
              color="amber"
            />
            <StatCard
              label="Archived"
              value={stats.archived}
              icon={Archive}
              color="muted"
            />
            <StatCard
              label="Total Views"
              value={stats.total_views}
              icon={EyeIcon}
              color="blue"
            />
            <StatCard
              label="Completions"
              value={stats.total_completions}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Premium"
              value={stats.premium_lessons}
              icon={LockIcon}
              color="amber"
            />
            <StatCard
              label="Free Preview"
              value={stats.free_preview}
              icon={Unlock}
              color="blue"
            />
            <StatCard
              label="Completion Rate"
              value={`${stats.avg_completion_rate}%`}
              icon={TrendingUpIcon}
              color="purple"
            />
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search lessons by title or content..."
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

          <div className="flex gap-2 flex-wrap">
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

            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
              </SelectContent>
            </Select>

            <Select value={moduleFilter} onValueChange={setModuleFilter}>
              <SelectTrigger className="h-10 w-45 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="All Modules" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Modules</SelectItem>
                {modules.map((module) => (
                  <SelectItem key={module.id} value={module.id}>
                    {module.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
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

        {/* Bulk Actions Bar */}
        {selectedLessons.size > 0 && (
          <div className="flex items-center gap-3 p-2 bg-primary/5 rounded-xl border border-primary/20 mb-4 animate-in slide-in-from-top-2 duration-200">
            <span className="text-sm font-medium">
              {selectedLessons.size} lesson{selectedLessons.size > 1 ? 's' : ''} selected
            </span>
            <div className="h-4 w-px bg-border" />
            <DropdownMenu open={showBulkActions} onOpenChange={setShowBulkActions}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  Bulk Actions
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Bulk Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleBulkAction('publish')}>
                  <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                  Publish
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('unpublish')}>
                  <FileText className="h-4 w-4 mr-2 text-amber-500" />
                  Unpublish
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('archive')}>
                  <Archive className="h-4 w-4 mr-2 text-muted-foreground" />
                  Archive
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleBulkAction('delete')} className="text-rose-500">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedLessons(new Set())}
              className="text-muted-foreground"
            >
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>
            {isProcessingBulk && (
              <Loader2 className="h-4 w-4 animate-spin ml-auto" />
            )}
          </div>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{lessons.length}</span> of{' '}
            <span className="font-medium">{totalCount}</span> lessons
          </p>
          <div className="flex items-center gap-2">
            {lessons.length !== totalCount && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setModuleFilter('all');
                  setPaymentFilter('all');
                  setSortBy('order');
                }}
                className="text-xs"
              >
                Clear filters
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedLessons(new Set(lessons.map(l => l.id)))}
              className="text-xs"
              disabled={lessons.length === 0}
            >
              Select All
            </Button>
          </div>
        </div>

        {/* Lessons View */}
        {lessons.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {lessons.map((lesson) => (
                <LessonGridCard
                  key={lesson.id}
                  lesson={lesson}
                  stats={getLessonStats(lesson.id)}
                  isSelected={selectedLessons.has(lesson.id)}
                  onToggleSelect={() => toggleSelectLesson(lesson.id)}
                  onDelete={() => {
                    setLessonToDelete(lesson);
                    setDeleteDialogOpen(true);
                  }}
                  onCopyLink={copyLessonLink}
                  onReorder={handleReorder}
                  onPreview={() => {
                    setPreviewLesson(lesson);
                    setShowPreviewDialog(true);
                  }}
                  copiedId={copiedId}
                  getStatusConfig={getStatusConfig}
                  getPaymentStatusConfig={getPaymentStatusConfig}
                  isFirst={lesson.order_number === 1}
                  isLast={lesson.order_number === lessons.length}
                  canReorder={true}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {lessons.map((lesson) => (
                <LessonListItem
                  key={lesson.id}
                  lesson={lesson}
                  stats={getLessonStats(lesson.id)}
                  isSelected={selectedLessons.has(lesson.id)}
                  onToggleSelect={() => toggleSelectLesson(lesson.id)}
                  onDelete={() => {
                    setLessonToDelete(lesson);
                    setDeleteDialogOpen(true);
                  }}
                  onCopyLink={copyLessonLink}
                  onReorder={handleReorder}
                  onPreview={() => {
                    setPreviewLesson(lesson);
                    setShowPreviewDialog(true);
                  }}
                  copiedId={copiedId}
                  getStatusConfig={getStatusConfig}
                  getPaymentStatusConfig={getPaymentStatusConfig}
                  isFirst={lesson.order_number === 1}
                  isLast={lesson.order_number === lessons.length}
                  canReorder={true}
                />
              ))}
            </div>
          )
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            moduleFilter={moduleFilter}
            paymentFilter={paymentFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setModuleFilter('all');
              setPaymentFilter('all');
            }}
          />
        )}

        {/* Pagination */}
        {totalCount > ITEMS_PER_PAGE && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-border/30">
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {Math.ceil(totalCount / ITEMS_PER_PAGE)}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="gap-1 rounded-xl"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => p + 1)}
                disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
                className="gap-1 rounded-xl"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Eye className="h-5 w-5 text-primary" />
              Lesson Preview
            </DialogTitle>
            <DialogDescription>
              Preview of &quot;{previewLesson?.title}&quot; as students would see it
            </DialogDescription>
          </DialogHeader>

          {previewLesson && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3 flex-wrap">
                <Badge className={cn('text-[10px] font-medium border-0', getStatusConfig(previewLesson.status).className)}>
                  {(() => {
                    const StatusIcon = getStatusConfig(previewLesson.status).icon;
                    return <StatusIcon className="h-3 w-3 mr-1" />;
                  })()}
                  {getStatusConfig(previewLesson.status).label}
                </Badge>
                <Badge className={cn('text-[10px] font-medium border-0', getPaymentStatusConfig(previewLesson.payment_status || 'free').className)}>
                  {(() => {
                    const PaymentIcon = getPaymentStatusConfig(previewLesson.payment_status || 'free').icon;
                    return <PaymentIcon className="h-3 w-3 mr-1" />;
                  })()}
                  {getPaymentStatusConfig(previewLesson.payment_status || 'free').label}
                </Badge>
                {previewLesson.duration > 0 && (
                  <Badge variant="outline" className="text-[10px]">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatDuration(previewLesson.duration)}
                  </Badge>
                )}
                {previewLesson.course_title && (
                  <Badge variant="outline" className="text-[10px]">
                    <BookOpen className="h-3 w-3 mr-1" />
                    {previewLesson.course_title}
                  </Badge>
                )}
              </div>

              <h3 className="text-2xl font-bold">{previewLesson.title}</h3>

              {previewLesson.video_url && (
                <div className="aspect-video bg-black/5 rounded-xl flex items-center justify-center border border-border/30">
                  <div className="text-center">
                    <Video className="h-16 w-16 text-muted-foreground/30 mx-auto" />
                    <p className="text-sm text-muted-foreground mt-2">Video: {previewLesson.video_url}</p>
                  </div>
                </div>
              )}

              {previewLesson.content && (
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <div dangerouslySetInnerHTML={{ __html: previewLesson.content }} />
                </div>
              )}

              <div className="flex items-center gap-6 text-sm text-muted-foreground pt-4 border-t border-border/30">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>0 students</span>
                </div>
                <div className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  <span>0 views</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{formatDuration(previewLesson.duration || 0)}</span>
                </div>
                {previewLesson.is_free_preview && (
                  <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                    🔓 Free Preview
                  </Badge>
                )}
                {!previewLesson.is_free_preview && !previewLesson.course_is_free && (
                  <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                    🔒 Premium Content
                  </Badge>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreviewDialog(false)} className="rounded-xl">
              Close
            </Button>
            {previewLesson && (
              <Link href={`/admin/academy/lessons/${previewLesson.id}/edit`}>
                <Button className="gap-2 rounded-xl">
                  <Edit className="h-4 w-4" />
                  Edit Lesson
                </Button>
              </Link>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              Delete Lesson
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{lessonToDelete?.title}&quot;?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
              <p>This action will:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                <li>Permanently delete the lesson</li>
                <li>Remove it from all course progress tracking</li>
                <li>This action <strong className="text-rose-500">cannot be undone</strong></li>
              </ul>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteLesson}
              disabled={isDeleting}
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
                  Delete Lesson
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
// SUB-COMPONENTS
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple' | 'muted';
}

function StatCard({ label, value, icon: Icon, color = 'primary' }: StatCardProps) {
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
        </div>
      </div>
    </Card>
  );
}

interface LessonGridCardProps {
  lesson: Lesson;
  stats: LessonStats;
  isSelected: boolean;
  onToggleSelect: () => void;
  onDelete: () => void;
  onCopyLink: (id: string) => void;
  onReorder: (id: string, direction: 'up' | 'down') => void;
  onPreview: () => void;
  copiedId: string | null;
  getStatusConfig: (status: string) => { label: string; icon: React.ComponentType<{ className?: string }>; className: string };
  getPaymentStatusConfig: (status: string) => { label: string; icon: React.ComponentType<{ className?: string }>; className: string };
  isFirst: boolean;
  isLast: boolean;
  canReorder: boolean;
}

function LessonGridCard({ 
  lesson, 
  stats, 
  isSelected, 
  onToggleSelect, 
  onDelete, 
  onCopyLink, 
  onReorder,
  onPreview,
  copiedId, 
  getStatusConfig,
  getPaymentStatusConfig,
  isFirst,
  isLast,
  canReorder
}: LessonGridCardProps) {
  const router = useRouter();
  const statusConfig = getStatusConfig(lesson.status);
  const paymentConfig = getPaymentStatusConfig(lesson.payment_status || 'free');

  return (
    <Card className={cn(
      "overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group",
      isSelected && "border-primary ring-2 ring-primary/20"
    )}>
      <div className="relative h-32 bg-linear-to-br from-primary/10 to-primary/5">
        {lesson.video_url ? (
          <div className="w-full h-full flex items-center justify-center bg-black/5">
            <Video className="h-12 w-12 text-muted-foreground/30" />
            <Badge className="absolute bottom-2 right-2 bg-black/50 text-white border-0 text-[10px]">
              <Video className="h-3 w-3 mr-1" />
              Video
            </Badge>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">📄</div>
        )}
        
        {/* Payment Badge */}
        <Badge className={cn("absolute top-2 left-2 text-[10px] border-0", paymentConfig.className)}>
          {(() => {
            const PaymentIcon = paymentConfig.icon;
            return <PaymentIcon className="h-3 w-3 mr-1" />;
          })()}
          {paymentConfig.label}
        </Badge>
        
        {/* Status Badge */}
        <Badge className={cn("absolute top-2 right-2 text-[10px] border-0", statusConfig.className)}>
          {(() => {
            const StatusIcon = statusConfig.icon;
            return <StatusIcon className="h-3 w-3 mr-1" />;
          })()}
          {statusConfig.label}
        </Badge>

        {/* Select Checkbox */}
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="absolute top-2 left-20 rounded border-2 border-white/60 bg-white/20 backdrop-blur-sm"
          onClick={(e) => e.stopPropagation()}
        />

        {/* Stats Overlay */}
        {stats && stats.views > 0 && (
          <div className="absolute bottom-2 right-2 flex items-center gap-2 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-lg">
            <Eye className="h-3 w-3 text-white/70" />
            <span className="text-xs text-white/90">{stats.views}</span>
            {stats.completion_rate > 0 && (
              <>
                <span className="text-white/30">|</span>
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                <span className="text-xs text-white/90">{stats.completion_rate}%</span>
              </>
            )}
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <Link href={`/admin/academy/lessons/${lesson.id}`}>
              <h3 className="font-medium hover:text-primary transition-colors line-clamp-1">
                {lesson.order_number}. {lesson.title}
              </h3>
            </Link>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {lesson.module_title} • {lesson.course_title}
            </p>
          </div>
          <div className="flex items-center gap-0.5">
            {!isFirst && canReorder && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder(lesson.id, 'up');
                }}
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </Button>
            )}
            {!isLast && canReorder && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder(lesson.id, 'down');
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
          {stats && stats.student_count > 0 && (
            <>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {stats.student_count}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border/30">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 rounded-lg text-xs"
            onClick={() => onPreview()}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>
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
            onClick={() => onCopyLink(lesson.id)}
          >
            {copiedId === lesson.id ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-rose-500"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

interface LessonListItemProps {
  lesson: Lesson;
  stats: LessonStats;
  isSelected: boolean;
  onToggleSelect: () => void;
  onDelete: () => void;
  onCopyLink: (id: string) => void;
  onReorder: (id: string, direction: 'up' | 'down') => void;
  onPreview: () => void;
  copiedId: string | null;
  getStatusConfig: (status: string) => { label: string; icon: React.ComponentType<{ className?: string }>; className: string };
  getPaymentStatusConfig: (status: string) => { label: string; icon: React.ComponentType<{ className?: string }>; className: string };
  isFirst: boolean;
  isLast: boolean;
  canReorder: boolean;
}

function LessonListItem({ 
  lesson, 
  stats, 
  isSelected, 
  onToggleSelect, 
  onDelete, 
  onCopyLink, 
  onReorder,
  onPreview,
  copiedId, 
  getStatusConfig,
  getPaymentStatusConfig,
  isFirst,
  isLast,
  canReorder
}: LessonListItemProps) {
  const router = useRouter();
  const statusConfig = getStatusConfig(lesson.status);
  const paymentConfig = getPaymentStatusConfig(lesson.payment_status || 'free');

  return (
    <Card className={cn(
      "p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all",
      isSelected && "border-primary ring-2 ring-primary/20"
    )}>
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <div className="flex items-center gap-3 flex-shrink-0">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
            className="rounded border-border/60"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
            {lesson.order_number}
          </div>
          {lesson.video_url && (
            <Badge variant="outline" className="text-[10px] border-border/50">
              <Video className="h-3 w-3 mr-1" />
              Video
            </Badge>
          )}
          <Badge className={cn('text-[10px] border-0', paymentConfig.className)}>
            {(() => {
              const PaymentIcon = paymentConfig.icon;
              return <PaymentIcon className="h-3 w-3 mr-1" />;
            })()}
            {paymentConfig.label}
          </Badge>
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
            <span>{lesson.module_title}</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span>{lesson.course_title}</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(lesson.duration || 0)}
            </span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(lesson.created_at)}
            </span>
            {stats && stats.views > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" />
                  {stats.views} views
                </span>
                <span className="flex items-center gap-1 text-emerald-500">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {stats.completion_rate}% complete
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <div className="flex items-center gap-0.5 mr-1">
            {!isFirst && canReorder && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder(lesson.id, 'up');
                }}
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </Button>
            )}
            {!isLast && canReorder && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onReorder(lesson.id, 'down');
                }}
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 rounded-lg text-xs h-8"
            onClick={() => onPreview()}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>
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
            onClick={() => onCopyLink(lesson.id)}
          >
            {copiedId === lesson.id ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-rose-500"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

interface EmptyStateProps {
  searchQuery: string;
  statusFilter: string;
  moduleFilter: string;
  paymentFilter: string;
  onClearFilters: () => void;
}

function EmptyState({ searchQuery, statusFilter, moduleFilter, paymentFilter, onClearFilters }: EmptyStateProps) {
  const hasFilters = searchQuery || statusFilter !== 'all' || moduleFilter !== 'all' || paymentFilter !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <Play className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching lessons' : 'No lessons yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Create your first lesson to start building course content'}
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
          <Link href="/admin/academy/lessons/new">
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

function AdminLessonsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-3 mt-6">
          {[...Array(9)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
            <Skeleton className="h-10 w-45 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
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

export default function AdminLessonsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin lessons page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminLessonsContent />
    </ErrorBoundary>
  );
}