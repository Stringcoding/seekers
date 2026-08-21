'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BookOpen,
  GraduationCap,
  Clock,
  CheckCircle2,
  Award,
  Users,
  Star,
  Brain,
  Calendar,
  TrendingUp,
  BarChart3,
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
  FileText,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Play,
  Eye,
  Info,
  AlertCircle,
  Sparkles,
  Crown,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Target as TargetIcon,
  Users as UsersIcon,
  Award as AwardIcon,
  Search,
  Filter,
  X,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Edit,
  Trash2,
  MoreVertical,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  EyeOff,
  Check,
  AlertTriangle,
  DollarSign,
  Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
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
  instructor: string | null;
  instructor_avatar: string | null;
}

interface Stats {
  total: number;
  published: number;
  draft: number;
  archived: number;
  featured: number;
  total_enrollments: number;
  total_lessons: number;
  avg_rating: number;
  total_revenue: number;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: { label: 'Beginner', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  intermediate: { label: 'Intermediate', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  advanced: { label: 'Advanced', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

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

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'title', label: 'Title A-Z' },
];

const ITEMS_PER_PAGE = 10;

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

function AdminCoursesContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();

  // State
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(new Set());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isBulkActionOpen, setIsBulkActionOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Ref to track filter changes
  const prevFilters = useRef({
    searchQuery: '',
    statusFilter: 'all',
    difficultyFilter: 'all',
    sortBy: 'newest',
  });

    // ============================================
  // FETCH DATA
  // ============================================

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    const fetchData = async () => {
      setIsLoading(true);

      try {
        // ========================================
        // 1. FETCH COURSES
        // ========================================

        let coursesQuery = supabase
          .from('academy_courses')
          .select('*', { count: 'exact' });

        // Search
        if (searchQuery.trim()) {
          const queryText = searchQuery.trim();

          coursesQuery = coursesQuery.or(
            `title.ilike.%${queryText}%,` +
            `short_description.ilike.%${queryText}%,` +
            `description.ilike.%${queryText}%,` +
            `category.ilike.%${queryText}%`
          );
        }

        // Status
        if (statusFilter !== 'all') {
          coursesQuery = coursesQuery.eq('status', statusFilter);
        }

        // Difficulty
        if (difficultyFilter !== 'all') {
          coursesQuery = coursesQuery.eq('difficulty', difficultyFilter);
        }

        // Sorting
        switch (sortBy) {
          case 'oldest':
            coursesQuery = coursesQuery.order('created_at', {
              ascending: true,
            });
            break;

          case 'popular':
            coursesQuery = coursesQuery.order('enrolled_count', {
              ascending: false,
            });
            break;

          case 'rating':
            coursesQuery = coursesQuery.order('rating', {
              ascending: false,
            });
            break;

          case 'title':
            coursesQuery = coursesQuery.order('title', {
              ascending: true,
            });
            break;

          case 'newest':
          default:
            coursesQuery = coursesQuery.order('created_at', {
              ascending: false,
            });
            break;
        }

        // Pagination
        const from = (currentPage - 1) * ITEMS_PER_PAGE;
        const to = from + ITEMS_PER_PAGE - 1;

        coursesQuery = coursesQuery.range(from, to);

        // ========================================
        // 2. FETCH STATS
        // ========================================

        const statsQuery = supabase
          .from('academy_courses')
          .select(
            'status, is_featured, enrolled_count, rating, price, is_free'
          );

        // ========================================
        // 3. FETCH LESSONS
        // ========================================

        const lessonsQuery = supabase
          .from('academy_lessons')
          .select('id, course_id');

        // ========================================
        // 4. FETCH ENROLLMENTS
        // ========================================

        const enrollmentsQuery = supabase
          .from('academy_course_enrollments')
          .select('id, course_id');

        // ========================================
        // RUN EVERYTHING IN PARALLEL
        // ========================================

        const [
          coursesResult,
          statsResult,
          lessonsResult,
          enrollmentsResult,
        ] = await Promise.all([
          coursesQuery,
          statsQuery,
          lessonsQuery,
          enrollmentsQuery,
        ]);

        if (cancelled) return;

        // ========================================
        // COURSES ERROR
        // ========================================

        if (coursesResult.error) {
          console.error(
            'Error fetching courses:',
            coursesResult.error
          );

          addError(
            `Failed to load courses: ${coursesResult.error.message}`
          );

          return;
        }

        // ========================================
        // LESSONS ERROR
        // ========================================

        if (lessonsResult.error) {
          console.error(
            'Error fetching lessons:',
            lessonsResult.error
          );

          addError(
            `Failed to load lesson data: ${lessonsResult.error.message}`
          );

          return;
        }

        // ========================================
        // ENROLLMENTS ERROR
        // ========================================

        if (enrollmentsResult.error) {
          console.error(
            'Error fetching enrollments:',
            enrollmentsResult.error
          );

          addError(
            `Failed to load enrollment data: ${enrollmentsResult.error.message}`
          );

          return;
        }

        // ========================================
        // BUILD LESSON COUNTS
        // ========================================

        const lessonCounts = new Map<string, number>();

        for (const lesson of lessonsResult.data ?? []) {
          if (!lesson.course_id) continue;

          lessonCounts.set(
            lesson.course_id,
            (lessonCounts.get(lesson.course_id) ?? 0) + 1
          );
        }

        // ========================================
        // BUILD ENROLLMENT COUNTS
        // ========================================

        const enrollmentCounts = new Map<string, number>();

        for (const enrollment of enrollmentsResult.data ?? []) {
          if (!enrollment.course_id) continue;

          enrollmentCounts.set(
            enrollment.course_id,
            (enrollmentCounts.get(enrollment.course_id) ?? 0) + 1
          );
        }

        // ========================================
        // TRANSFORM COURSES
        // ========================================

        const transformedCourses: Course[] = (
          coursesResult.data ?? []
        ).map((course: any) => ({
          ...course,

          lessons_count:
            lessonCounts.get(course.id) ?? 0,

          enrolled_count:
            enrollmentCounts.get(course.id) ?? 0,

          rating:
            Number(course.rating ?? 0),

          reviews_count:
            Number(course.reviews_count ?? 0),

          instructor:
            course.instructor ?? null,

          instructor_avatar:
            course.instructor_avatar ?? null,
        }));

        setCourses(transformedCourses);
        setTotalCount(coursesResult.count ?? 0);

        // ========================================
        // PROCESS STATS
        // ========================================

        if (statsResult.error) {
          console.error(
            'Error fetching course stats:',
            statsResult.error
          );
        } else {
          const data = statsResult.data ?? [];

          const total = data.length;

          const published = data.filter(
            (course) => course.status === 'published'
          ).length;

          const draft = data.filter(
            (course) => course.status === 'draft'
          ).length;

          const archived = data.filter(
            (course) => course.status === 'archived'
          ).length;

          const featured = data.filter(
            (course) => course.is_featured
          ).length;

          const totalEnrollments = Array.from(
            enrollmentCounts.values()
          ).reduce(
            (sum, count) => sum + count,
            0
          );

          const avgRatingValues = data
            .map((course) => Number(course.rating ?? 0))
            .filter((rating) => rating > 0);

          const avgRating =
            avgRatingValues.length > 0
              ? avgRatingValues.reduce(
                  (sum, rating) => sum + rating,
                  0
                ) / avgRatingValues.length
              : 0;

          const totalRevenue = data
            .filter(
              (course) =>
                !course.is_free &&
                Number(course.price ?? 0) > 0
            )
            .reduce((sum, course) => {
              return (
                sum +
                Number(course.price ?? 0) *
                  Number(course.enrolled_count ?? 0)
              );
            }, 0);

          setStats({
            total,
            published,
            draft,
            archived,
            featured,
            total_enrollments: totalEnrollments,
            total_lessons: lessonsResult.data?.length ?? 0,
            avg_rating:
              Math.round(avgRating * 10) / 10,
            total_revenue: totalRevenue,
          });
        }
      } catch (error: any) {
        if (!cancelled) {
          console.error(
            'Error fetching academy courses:',
            error
          );

          addError(
            error?.message ||
              'Failed to load academy courses'
          );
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
  }, [
    isAdmin,
    addError,
    searchQuery,
    statusFilter,
    difficultyFilter,
    sortBy,
    currentPage,
  ]);

  // ============================================
  // RESET PAGE WHEN FILTERS CHANGE
  // ============================================

  useEffect(() => {
    if (!isAdmin) return;

    const currentFilters = {
      searchQuery,
      statusFilter,
      difficultyFilter,
      sortBy,
    };

    const prev = prevFilters.current;

    const filtersChanged =
      prev.searchQuery !== currentFilters.searchQuery ||
      prev.statusFilter !== currentFilters.statusFilter ||
      prev.difficultyFilter !== currentFilters.difficultyFilter ||
      prev.sortBy !== currentFilters.sortBy;

    if (filtersChanged) {
      prevFilters.current = currentFilters;
      setCurrentPage(1);
    }
  }, [isAdmin, searchQuery, statusFilter, difficultyFilter, sortBy]);

  // ============================================
  // COURSE OPERATIONS
  // ============================================

  const handleRefresh = () => {
    setIsLoading(true);
  };

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;
    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_courses')
        .update({ status: 'archived' })
        .eq('id', courseToDelete.id);

      if (error) throw error;

      addSuccess(`Course "${courseToDelete.title}" archived successfully`);
      setDeleteDialogOpen(false);
      setCourseToDelete(null);
      setIsLoading(true);

    } catch (error: any) {
      console.error('Error archiving course:', error);
      addError('Failed to archive course');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkAction = async (action: 'publish' | 'unpublish' | 'archive' | 'feature' | 'unfeature') => {
    if (selectedCourses.size === 0) {
      addError('No courses selected');
      return;
    }

    setIsBulkActionOpen(false);

    try {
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
        case 'feature':
          updates.is_featured = true;
          break;
        case 'unfeature':
          updates.is_featured = false;
          break;
        default:
          return;
      }

      const { error } = await supabase
        .from('academy_courses')
        .update(updates)
        .in('id', Array.from(selectedCourses));

      if (error) throw error;

      const actionLabel = {
        publish: 'published',
        unpublish: 'unpublished',
        archive: 'archived',
        feature: 'featured',
        unfeature: 'unfeatured'
      }[action];

      addSuccess(`Successfully ${actionLabel} ${selectedCourses.size} course(s)`);
      setSelectedCourses(new Set());
      setIsLoading(true);

    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError('Failed to perform bulk action');
    }
  };

  const toggleSelectAll = () => {
    if (selectedCourses.size === courses.length) {
      setSelectedCourses(new Set());
    } else {
      setSelectedCourses(new Set(courses.map(c => c.id)));
    }
  };

  const toggleSelectCourse = (id: string) => {
    const newSet = new Set(selectedCourses);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedCourses(newSet);
  };

  const copyCourseLink = async (slug: string) => {
    const url = `${window.location.origin}/academy/courses/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(slug);
    addSuccess('Course link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const toggleFeatureCourse = async (courseId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('academy_courses')
        .update({ is_featured: !currentStatus })
        .eq('id', courseId);

      if (error) throw error;
      addSuccess(`Course ${currentStatus ? 'unfeatured' : 'featured'}`);
      setIsLoading(true);
    } catch (error: any) {
      console.error('Error toggling feature:', error);
      addError('Failed to update course');
    }
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft;
  };

  const getDifficultyConfig = (difficulty: string) => {
    return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AdminCoursesSkeleton />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">You don&apos;t have permission to access this page.</p>
          <Button onClick={() => router.push('/')} className="rounded-xl">
            Go Home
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
              <h1 className="text-3xl font-bold tracking-tight">Manage Courses</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Create, edit, and manage all academy courses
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
              <Link href="/admin/academy/courses/new">
                <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                  <Plus className="h-4 w-4" />
                  New Course
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <StatCard
              label="Total"
              value={stats.total}
              icon={BookOpen}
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
              label="Featured"
              value={stats.featured}
              icon={Crown}
              color="amber"
            />
            <StatCard
              label="Lessons"
              value={stats.total_lessons}
              icon={ListIcon}
              color="blue"
            />
            <StatCard
              label="Revenue"
              value={formatCurrency(stats.total_revenue)}
              icon={DollarSign}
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
              placeholder="Search courses by title, description, category..."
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
              <SelectTrigger className="h-10 w-32.5 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>

            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger className="h-10 w-32.5 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
                <SelectItem value="expert">Expert</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 w-32.5 rounded-xl border-border/60 bg-background/50">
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

        {/* Bulk Actions Bar */}
        {selectedCourses.size > 0 && (
          <div className="flex items-center gap-3 p-2 bg-primary/5 rounded-xl border border-primary/20 mb-4">
            <span className="text-sm font-medium">
              {selectedCourses.size} course{selectedCourses.size > 1 ? 's' : ''} selected
            </span>
            <div className="h-4 w-px bg-border" />
            <DropdownMenu open={isBulkActionOpen} onOpenChange={setIsBulkActionOpen}>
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
                <DropdownMenuItem onClick={() => handleBulkAction('feature')}>
                  <Crown className="h-4 w-4 mr-2 text-amber-500" />
                  Feature
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('unfeature')}>
                  <X className="h-4 w-4 mr-2 text-muted-foreground" />
                  Unfeature
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedCourses(new Set())}
              className="text-muted-foreground"
            >
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>
          </div>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{courses.length}</span> of{' '}
            <span className="font-medium">{totalCount}</span> courses
          </p>
          {courses.length !== totalCount && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setDifficultyFilter('all');
                setSortBy('newest');
              }}
              className="text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Courses Table */}
        <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/20">
                  <th className="text-left px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={courses.length > 0 && selectedCourses.size === courses.length}
                      onChange={toggleSelectAll}
                      className="rounded border-border/60"
                    />
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Course
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Level
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Price
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Enrollments
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Created
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {courses.length > 0 ? (
                  courses.map((course) => {
                    const statusConfig = getStatusConfig(course.status);
                    const difficultyConfig = getDifficultyConfig(course.difficulty);

                    return (
                      <tr
                        key={course.id}
                        className={cn(
                          "border-b border-border/30 hover:bg-muted/10 transition-colors",
                          selectedCourses.has(course.id) && "bg-primary/5"
                        )}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedCourses.has(course.id)}
                            onChange={() => toggleSelectCourse(course.id)}
                            className="rounded border-border/60"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/admin/academy/courses/${course.id}/edit`}
                                className="font-medium hover:text-primary transition-colors"
                              >
                                {course.title}
                              </Link>
                              {course.is_featured && (
                                <Crown className="h-3.5 w-3.5 text-amber-500" />
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground line-clamp-1">
                              {course.category || 'Uncategorized'} • {course.estimated_duration || 0} min • {course.lessons_count || 0} lessons
                            </div>
                            {course.instructor && (
                              <div className="text-xs text-muted-foreground/60 mt-0.5">
                                By {course.instructor}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={cn('text-[10px] font-medium border-0', difficultyConfig.color)}>
                            {difficultyConfig.emoji} {difficultyConfig.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {course.is_free ? (
                            <span className="font-medium text-emerald-500">Free</span>
                          ) : (
                            <span className="font-medium">
                              {formatCurrency(course.price, course.currency)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="font-medium">{course.enrolled_count || 0}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            <span>{course.rating?.toFixed(1) || '0'}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={statusConfig.className}>
                            <statusConfig.icon className="h-3 w-3 mr-1" />
                            {statusConfig.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-muted-foreground">
                            {formatDate(course.created_at)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-0.5">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Link href={`/academy/courses/${course.slug}`} target="_blank">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                                    >
                                      <ExternalLink className="h-4 w-4" />
                                    </Button>
                                  </Link>
                                </TooltipTrigger>
                                <TooltipContent>View on site</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                    onClick={() => copyCourseLink(course.slug)}
                                  >
                                    {copiedId === course.slug ? (
                                      <Check className="h-4 w-4 text-emerald-500" />
                                    ) : (
                                      <Copy className="h-4 w-4" />
                                    )}
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Copy link</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

                            <Link href={`/admin/academy/courses/${course.id}/edit`}>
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
                                  <TooltipContent>Edit course</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </Link>

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                  <Link href={`/admin/academy/courses/${course.id}/lessons`} className="flex items-center w-full">
                                    <ListIcon className="h-4 w-4 mr-2" />
                                    Manage Lessons
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Link href={`/admin/academy/courses/${course.id}/exam`} className="flex items-center w-full">
                                    <Target className="h-4 w-4 mr-2" />
                                    Manage Exams
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => toggleFeatureCourse(course.id, course.is_featured)}>
                                  {course.is_featured ? (
                                    <>
                                      <X className="h-4 w-4 mr-2 text-muted-foreground" />
                                      Unfeature
                                    </>
                                  ) : (
                                    <>
                                      <Crown className="h-4 w-4 mr-2 text-amber-500" />
                                      Feature
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Link href={`/admin/academy/courses/${course.id}/duplicate`} className="flex items-center w-full">
                                    <Copy className="h-4 w-4 mr-2" />
                                    Duplicate
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => {
                                    setCourseToDelete(course);
                                    setDeleteDialogOpen(true);
                                  }}
                                  className="text-rose-500 focus:text-rose-500"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Archive
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center">
                          <BookOpen className="h-6 w-6 text-muted-foreground/40" />
                        </div>
                        <p className="text-sm font-medium">No courses found</p>
                        <p className="text-xs text-muted-foreground max-w-sm">
                          {searchQuery || statusFilter !== 'all' || difficultyFilter !== 'all'
                            ? 'Try adjusting your search or filters'
                            : 'Create your first course to get started'}
                        </p>
                        {!searchQuery && statusFilter === 'all' && difficultyFilter === 'all' && (
                          <Link href="/admin/academy/courses/new">
                            <Button size="sm" className="mt-2 gap-2">
                              <Plus className="h-4 w-4" />
                              Create Course
                            </Button>
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalCount > ITEMS_PER_PAGE && (
            <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
                  {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} courses
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => p + 1)}
                    disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
                    className="gap-1"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              Archive Course
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to archive &quot;{courseToDelete?.title}&quot;?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
              <p>This action will:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                <li>Hide the course from public view</li>
                <li>Preserve all course data and enrollments</li>
                <li>You can restore the course at any time</li>
              </ul>
            </div>
            {courseToDelete?.enrolled_count && courseToDelete.enrolled_count > 0 && (
              <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20 text-sm text-amber-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This course has <strong>{courseToDelete.enrolled_count}</strong> enrollment(s).
                  They will remain accessible to enrolled students.
                </span>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteCourse}
              disabled={isDeleting}
              className="rounded-xl gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Archiving...
                </>
              ) : (
                <>
                  <Archive className="h-4 w-4" />
                  Archive Course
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

function AdminCoursesSkeleton() {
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
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mt-6">
          {[...Array(7)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-32.5 rounded-xl" />
            <Skeleton className="h-10 w-32.5 rounded-xl" />
            <Skeleton className="h-10 w-32.5 rounded-xl" />
          </div>
          <Skeleton className="h-100 rounded-2xl mt-4" />
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminCoursesPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin courses page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminCoursesContent />
    </ErrorBoundary>
  );
}