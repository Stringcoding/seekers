'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Folder,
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
  Play,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Copy,
  Check,
  AlertCircle,
  AlertTriangle,
  Info,
  Save,
  List,
  LayoutGrid,
  FileText,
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
  Video,
  Music,
  File,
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
  Redo2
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

interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order_number: number;
  created_at: string;
  updated_at: string;
  lessons_count: number;
  course_title?: string;
  course_slug?: string;
}

interface Stats {
  total: number;
  total_lessons: number;
  avg_lessons_per_module: number;
  recently_created: number;
}

// =============================================
// CONSTANTS
// =============================================

const SORT_OPTIONS = [
  { value: 'order', label: 'Order' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'title', label: 'Title A-Z' },
  { value: 'lessons', label: 'Most Lessons' },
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

function AdminModulesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();

  // State
  const [modules, setModules] = useState<Module[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');
  const [courseFilter, setCourseFilter] = useState(searchParams?.get('course') || 'all');
  const [sortBy, setSortBy] = useState(searchParams?.get('sort') || 'order');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [moduleToDelete, setModuleToDelete] = useState<Module | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Ref to track filter changes
  const prevFilters = useRef({
    searchQuery: '',
    courseFilter: 'all',
    sortBy: 'order',
  });

  // ============================================
  // FETCH DATA - Single effect with Promise.all
  // ============================================
  //
  // IMPORTANT:
  // The component already starts with isLoading = true
  // so we don't need to set it again in the effect.

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        // 1. Fetch modules
        let query = supabase
          .from('academy_modules')
          .select(`
            *,
            academy_lessons(count)
          `, { count: 'exact' });

        // Search
        if (searchQuery) {
          const queryText = searchQuery.toLowerCase();
          query = query.or(
            `title.ilike.%${queryText}%,` +
            `description.ilike.%${queryText}%`
          );
        }

        // Course filter
        if (courseFilter !== 'all') {
          query = query.eq('course_id', courseFilter);
        }

        // Sorting
        switch (sortBy) {
          case 'order':
            query = query.order('order_number', { ascending: true });
            break;
          case 'newest':
            query = query.order('created_at', { ascending: false });
            break;
          case 'oldest':
            query = query.order('created_at', { ascending: true });
            break;
          case 'title':
            query = query.order('title', { ascending: true });
            break;
          case 'lessons':
            query = query.order('lessons_count', { ascending: false });
            break;
          default:
            query = query.order('order_number', { ascending: true });
        }

        // Pagination
        const from = (currentPage - 1) * ITEMS_PER_PAGE;
        const to = from + ITEMS_PER_PAGE - 1;
        query = query.range(from, to);

        // 2. Fetch stats
        const statsQuery = supabase
          .from('academy_modules')
          .select(`
            *,
            academy_lessons(count)
          `);

        // 3. Fetch courses
        const coursesQuery = supabase
          .from('academy_courses')
          .select('id, title')
          .order('title', { ascending: true });

        // Fetch all in parallel
        const [
          modulesResult,
          statsResult,
          coursesResult
        ] = await Promise.all([
          query,
          statsQuery,
          coursesQuery
        ]);

        if (cancelled) return;

        // ========================================
        // PROCESS MODULES
        // ========================================

        if (modulesResult.error) {
          console.error('Error fetching modules:', modulesResult.error);
          addError('Failed to load modules');
        } else {
          const transformedModules = modulesResult.data?.map((module: any) => ({
            ...module,
            lessons_count: module.academy_lessons?.[0]?.count || 0,
          })) || [];

          setModules(transformedModules);
          setTotalCount(modulesResult.count || 0);
        }

        // ========================================
        // PROCESS STATS
        // ========================================

        if (statsResult.error) {
          console.error('Error fetching stats:', statsResult.error);
        } else {
          const data = statsResult.data || [];
          const total = data.length;
          const totalLessons = data.reduce((sum, m) => sum + (m.academy_lessons?.[0]?.count || 0), 0);
          const avgLessons = total > 0 ? Math.round(totalLessons / total) : 0;
          const recentCount = data.filter(m => 
            new Date(m.created_at).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000
          ).length;

          setStats({
            total,
            total_lessons: totalLessons,
            avg_lessons_per_module: avgLessons,
            recently_created: recentCount,
          });
        }

        // ========================================
        // PROCESS COURSES
        // ========================================

        if (coursesResult.error) {
          console.error('Error fetching courses:', coursesResult.error);
        } else {
          setCourses(coursesResult.data || []);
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
  }, [isAdmin, addError, searchQuery, courseFilter, sortBy, currentPage]);

  // ============================================
  // RESET PAGE WHEN FILTERS CHANGE
  // ============================================

  useEffect(() => {
    if (!isAdmin) return;

    const currentFilters = {
      searchQuery,
      courseFilter,
      sortBy,
    };

    const prev = prevFilters.current;

    const filtersChanged =
      prev.searchQuery !== currentFilters.searchQuery ||
      prev.courseFilter !== currentFilters.courseFilter ||
      prev.sortBy !== currentFilters.sortBy;

    if (filtersChanged) {
      prevFilters.current = currentFilters;
      setCurrentPage(1);
    }
  }, [isAdmin, searchQuery, courseFilter, sortBy]);

  // ============================================
  // UPDATE URL
  // ============================================

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (courseFilter !== 'all') params.set('course', courseFilter);
    if (sortBy !== 'order') params.set('sort', sortBy);
    if (currentPage > 1) params.set('page', String(currentPage));
    
    const newUrl = `/admin/academy/modules${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [searchQuery, courseFilter, sortBy, currentPage]);

  // ============================================
  // MODULE OPERATIONS
  // ============================================

  const handleRefresh = () => {
    setIsLoading(true);
  };

  const handleDeleteModule = async () => {
    if (!moduleToDelete) return;
    setIsDeleting(true);

    try {
      // Check if module has lessons
      if (moduleToDelete.lessons_count > 0) {
        addError(`Cannot delete module with ${moduleToDelete.lessons_count} lesson(s). Delete or reassign lessons first.`);
        setDeleteDialogOpen(false);
        setModuleToDelete(null);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_modules')
        .delete()
        .eq('id', moduleToDelete.id);

      if (error) throw error;

      addSuccess(`Module "${moduleToDelete.title}" deleted successfully`);
      setDeleteDialogOpen(false);
      setModuleToDelete(null);
      setIsLoading(true);

    } catch (error: any) {
      console.error('Error deleting module:', error);
      addError('Failed to delete module');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleReorder = async (moduleId: string, direction: 'up' | 'down') => {
    try {
      const currentModule = modules.find(m => m.id === moduleId);
      if (!currentModule) return;

      const targetOrder = direction === 'up' 
        ? currentModule.order_number - 1 
        : currentModule.order_number + 1;

      const targetModule = modules.find(m => m.order_number === targetOrder);
      if (!targetModule) return;

      // Swap order numbers
      await supabase
        .from('academy_modules')
        .update({ order_number: targetOrder })
        .eq('id', currentModule.id);

      await supabase
        .from('academy_modules')
        .update({ order_number: currentModule.order_number })
        .eq('id', targetModule.id);

      setIsLoading(true);
      addSuccess('Module reordered successfully');

    } catch (error: any) {
      console.error('Error reordering module:', error);
      addError('Failed to reorder module');
    }
  };

  const copyModuleLink = async (moduleId: string) => {
    const url = `${window.location.origin}/admin/academy/modules/${moduleId}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(moduleId);
    addSuccess('Module link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const getCourseTitle = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    return course?.title || 'Unknown Course';
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AdminModulesSkeleton />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">You don&apos;t have permission to manage modules.</p>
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
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Manage Modules</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Organize course content into modules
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
              <Link href="/admin/academy/modules/new">
                <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                  <Plus className="h-4 w-4" />
                  New Module
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              label="Total Modules"
              value={stats.total}
              icon={Folder}
              color="primary"
            />
            <StatCard
              label="Total Lessons"
              value={stats.total_lessons}
              icon={Play}
              color="blue"
            />
            <StatCard
              label="Avg Lessons/Module"
              value={stats.avg_lessons_per_module}
              icon={BarChart3}
              color="amber"
            />
            <StatCard
              label="Created This Week"
              value={stats.recently_created}
              icon={Calendar}
              color="emerald"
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
              placeholder="Search modules by title or description..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
              className="pl-9 h-10 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2 flex-wrap">
            <Select
              value={courseFilter}
              onValueChange={(value) => {
                setCourseFilter(value);
              }}
            >
              <SelectTrigger className="h-10 w-45 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="All Courses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={sortBy}
              onValueChange={(value) => {
                setSortBy(value);
              }}
            >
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
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{modules.length}</span> of{' '}
            <span className="font-medium">{totalCount}</span> modules
          </p>
          {modules.length !== totalCount && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setCourseFilter('all');
                setSortBy('order');
              }}
              className="text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Modules Grid */}
        {modules.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {modules.map((module) => (
              <ModuleCard
                key={module.id}
                module={module}
                courseTitle={getCourseTitle(module.course_id)}
                onDelete={() => {
                  setModuleToDelete(module);
                  setDeleteDialogOpen(true);
                }}
                onReorder={handleReorder}
                onCopyLink={copyModuleLink}
                copiedId={copiedId}
                isFirst={module.order_number === 1}
                isLast={module.order_number === modules.length}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            courseFilter={courseFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setCourseFilter('all');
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              Delete Module
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{moduleToDelete?.title}&quot;?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {moduleToDelete?.lessons_count && moduleToDelete.lessons_count > 0 ? (
              <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-sm text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This module has <strong>{moduleToDelete.lessons_count}</strong> lesson(s).
                  You must delete or reassign all lessons before deleting this module.
                </span>
              </div>
            ) : (
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
                <p>This action will:</p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                  <li>Permanently delete the module</li>
                  <li>All lessons in this module will be orphaned</li>
                  <li>This action <strong className="text-rose-500">cannot be undone</strong></li>
                </ul>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteModule}
              disabled={isDeleting || (moduleToDelete?.lessons_count || 0) > 0}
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
// SUB-COMPONENTS
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple';
}

function StatCard({ label, value, icon: Icon, color = 'primary' }: StatCardProps) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  };

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClasses[color])}>
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        </div>
      </div>
    </Card>
  );
}

interface ModuleCardProps {
  module: Module;
  courseTitle: string;
  onDelete: () => void;
  onReorder: (id: string, direction: 'up' | 'down') => void;
  onCopyLink: (id: string) => void;
  copiedId: string | null;
  isFirst: boolean;
  isLast: boolean;
}

function ModuleCard({
  module,
  courseTitle,
  onDelete,
  onReorder,
  onCopyLink,
  copiedId,
  isFirst,
  isLast,
}: ModuleCardProps) {
  const router = useRouter();

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary shrink-0">
              {module.order_number}
            </div>
            <div className="min-w-0">
              <Link href={`/admin/academy/modules/${module.id}`}>
                <h3 className="font-medium hover:text-primary transition-colors truncate">
                  {module.title}
                </h3>
              </Link>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <BookOpen className="h-3 w-3" />
                  {module.lessons_count || 0} lessons
                </span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1">
                  <Folder className="h-3 w-3" />
                  {courseTitle}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-0.5">
          {/* Reorder buttons */}
          <div className="flex flex-col">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:text-primary"
              onClick={() => onReorder(module.id, 'up')}
              disabled={isFirst}
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:text-primary"
              onClick={() => onReorder(module.id, 'down')}
              disabled={isLast}
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </div>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                  onClick={() => onCopyLink(module.id)}
                >
                  {copiedId === module.id ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Copy link</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Link href={`/admin/academy/modules/${module.id}/edit`}>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit module</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </Link>

          <Link href={`/admin/academy/modules/${module.id}/lessons`}>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Manage lessons</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </Link>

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

      {module.description && (
        <p className="text-sm text-muted-foreground mt-2 line-clamp-2 ml-10">
          {module.description}
        </p>
      )}

      <div className="flex items-center gap-2 mt-2 ml-10 text-xs text-muted-foreground">
        <span>Created {formatDate(module.created_at)}</span>
        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
        <span>Updated {formatDate(module.updated_at)}</span>
      </div>
    </Card>
  );
}

interface EmptyStateProps {
  searchQuery: string;
  courseFilter: string;
  onClearFilters: () => void;
}

function EmptyState({ searchQuery, courseFilter, onClearFilters }: EmptyStateProps) {
  const hasFilters = searchQuery || courseFilter !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <Folder className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching modules' : 'No modules yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Create your first module to organize course content'}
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
          <Link href="/admin/academy/modules/new">
            <Button className="rounded-xl gap-2">
              <Plus className="h-4 w-4" />
              Create Module
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

function AdminModulesSkeleton() {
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-45 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-2xl" />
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

export default function AdminModulesPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin modules page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminModulesContent />
    </ErrorBoundary>
  );
}