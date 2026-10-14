'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  Star,
  Users,
  Crown,
  Archive,
  FileText,
  Plus,
  ChevronDown,
  Search,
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
  Lock,
  Check,
  AlertTriangle,
  AlertCircle,
  DollarSign,
  List as ListIcon,
  Target,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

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

// ============================================================
// SUPABASE
// ============================================================

const supabase = createClient();

// ============================================================
// TYPES
// ============================================================

type CourseDeletionMode =
  | 'content_only'
  | 'content_and_activity'
  | 'everything';

interface Course {
  id: string;
  title: string;
  slug: string;

  short_description: string | null;
  description: string | null;

  thumbnail_url: string | null;
  cover_image_url: string | null;

  category: string | null;

  difficulty:
    | 'beginner'
    | 'intermediate'
    | 'advanced'
    | 'expert';

  estimated_duration: number;

  is_free: boolean;
  price: number;
  currency: string;

  is_featured: boolean;

  status:
    | 'draft'
    | 'published'
    | 'archived';

  created_by: string | null;

  created_at: string;
  updated_at: string;

  instructor: string | null;
  instructor_avatar: string | null;
  instructor_bio: string | null;

  lemon_squeezy_variant_id: string | null;
  lemon_squeezy_product_id: string | null;

  lessons_count: number;
  modules_count: number;
  enrolled_count: number;

  rating: number;
}

interface Stats {
  total: number;
  published: number;
  draft: number;
  archived: number;
  featured: number;
  total_enrollments: number;
  total_lessons: number;
  total_modules: number;
  avg_rating: number;
  total_revenue: number;
}

// ============================================================
// CONSTANTS
// ============================================================

const ITEMS_PER_PAGE = 10;

const DIFFICULTY_CONFIG = {
  beginner: {
    label: 'Beginner',
    emoji: '🌱',
    color:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },

  intermediate: {
    label: 'Intermediate',
    emoji: '🌿',
    color:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },

  advanced: {
    label: 'Advanced',
    emoji: '🚀',
    color:
      'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },

  expert: {
    label: 'Expert',
    emoji: '🏆',
    color:
      'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
};

const STATUS_CONFIG = {
  published: {
    label: 'Published',
    icon: CheckCircle2,
    className:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },

  draft: {
    label: 'Draft',
    icon: FileText,
    className:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },

  archived: {
    label: 'Archived',
    icon: Archive,
    className:
      'bg-muted/10 text-muted-foreground border-border/20',
  },
};

const SORT_OPTIONS = [
  {
    value: 'newest',
    label: 'Newest',
  },
  {
    value: 'oldest',
    label: 'Oldest',
  },
  {
    value: 'popular',
    label: 'Most Popular',
  },
  {
    value: 'rating',
    label: 'Highest Rated',
  },
  {
    value: 'title',
    label: 'Title A-Z',
  },
];

// ============================================================
// NATIVE SELECT STYLES (shared)
// ============================================================

const nativeSelectClassName = cn(
  'h-10 rounded-xl border border-border/60 bg-background/50',
  'px-3 pr-9 text-sm font-medium text-foreground',
  'appearance-none cursor-pointer',
  'bg-[length:16px] bg-[right_0.65rem_center] bg-no-repeat',
  'focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50',
  'disabled:opacity-50 disabled:cursor-not-allowed',
  'transition-colors'
);

// chevron background for native selects
const nativeSelectStyle: React.CSSProperties = {
  backgroundImage:
    "url(\"data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'/%3e%3c/svg%3e\")",
};

// ============================================================
// UTILITIES
// ============================================================

const formatDate = (dateString: string) => {
  if (!dateString) return '—';

  return new Date(dateString).toLocaleDateString(
    'en-US',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }
  );
};

const formatCurrency = (
  amount: number,
  currency: string = 'USD'
) => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  } catch {
    return `${currency} ${amount || 0}`;
  }
};

// ============================================================
// MAIN CONTENT
// ============================================================

function AdminCoursesContent() {
  const router = useRouter();

  const {
    addError,
    addSuccess,
  } = useToast();

  const {
    isAdmin,
  } = useAuth();

  // ==========================================================
  // STATE
  // ==========================================================

  const [courses, setCourses] = useState<Course[]>([]);

  const [stats, setStats] =
    useState<Stats | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [searchQuery, setSearchQuery] =
    useState('');

  const [statusFilter, setStatusFilter] =
    useState('all');

  const [difficultyFilter, setDifficultyFilter] =
    useState('all');

  const [sortBy, setSortBy] =
    useState('newest');

  const [currentPage, setCurrentPage] =
    useState(1);

  const [totalCount, setTotalCount] =
    useState(0);

  const [selectedCourses, setSelectedCourses] =
    useState<Set<string>>(new Set());

  // ─── Archive dialog state ──────────────────────────────────
  const [archiveDialogOpen, setArchiveDialogOpen] =
    useState(false);

  const [courseToArchive, setCourseToArchive] =
    useState<Course | null>(null);

  const [isArchiving, setIsArchiving] =
    useState(false);

  // ─── Permanent delete dialog state ─────────────────────────
  const [deleteDialogOpen, setDeleteDialogOpen] =
    useState(false);

  const [courseToDelete, setCourseToDelete] =
    useState<Course | null>(null);

  const [isDeleting, setIsDeleting] =
    useState(false);

  /*
   * The least destructive mode is selected by default.
   */
  const [deleteMode, setDeleteMode] =
    useState<CourseDeletionMode>('content_only');

  // ─── Bulk state ────────────────────────────────────────────
  const [isBulkActionOpen, setIsBulkActionOpen] =
    useState(false);

  const [copiedId, setCopiedId] =
    useState<string | null>(null);

  // ─── Refresh trigger ───────────────────────────────────────
  const [refreshKey, setRefreshKey] =
    useState(0);

  const prevFilters = useRef({
    searchQuery: '',
    statusFilter: 'all',
    difficultyFilter: 'all',
    sortBy: 'newest',
  });

  // ==========================================================
  // FETCH COURSES
  // ==========================================================

  useEffect(() => {
    if (!isAdmin) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const fetchData = async () => {
      setIsLoading(true);

      try {
        let query = supabase
          .from('academy_courses')
          .select(
            `
              *,
              academy_modules(
                id,
                course_id,
                academy_lessons(
                  id
                )
              ),
              academy_course_enrollments(
                id
              )
            `,
            {
              count: 'exact',
            }
          );

        if (searchQuery.trim()) {
          const queryText =
            searchQuery.trim();

          query = query.or(
            `title.ilike.%${queryText}%,short_description.ilike.%${queryText}%,description.ilike.%${queryText}%,category.ilike.%${queryText}%`
          );
        }

        if (statusFilter !== 'all') {
          query = query.eq(
            'status',
            statusFilter
          );
        }

        if (difficultyFilter !== 'all') {
          query = query.eq(
            'difficulty',
            difficultyFilter
          );
        }

        switch (sortBy) {
          case 'oldest':
            query = query.order(
              'created_at',
              {
                ascending: true,
              }
            );
            break;

          case 'popular':
            query = query.order(
              'created_at',
              {
                ascending: false,
              }
            );
            break;

          case 'rating':
            query = query.order(
              'created_at',
              {
                ascending: false,
              }
            );
            break;

          case 'title':
            query = query.order(
              'title',
              {
                ascending: true,
              }
            );
            break;

          case 'newest':
          default:
            query = query.order(
              'created_at',
              {
                ascending: false,
              }
            );
            break;
        }

        const from =
          (currentPage - 1) *
          ITEMS_PER_PAGE;

        const to =
          from +
          ITEMS_PER_PAGE -
          1;

        query = query.range(
          from,
          to
        );

        const statsQuery =
          supabase
            .from('academy_courses')
            .select(
              `
                id,
                status,
                is_featured,
                price,
                is_free,
                rating
              `
            );

        const modulesQuery =
          supabase
            .from('academy_modules')
            .select(
              'id',
              {
                count: 'exact',
                head: true,
              }
            );

        const lessonsQuery =
          supabase
            .from('academy_lessons')
            .select(
              'id',
              {
                count: 'exact',
                head: true,
              }
            );

        const enrollmentsQuery =
          supabase
            .from(
              'academy_course_enrollments'
            )
            .select(
              `
                id,
                course_id,
                amount_paid,
                payment_status,
                status
              `
            );

        const [
          coursesResult,
          statsResult,
          modulesResult,
          lessonsResult,
          enrollmentsResult,
        ] = await Promise.all([
          query,
          statsQuery,
          modulesQuery,
          lessonsQuery,
          enrollmentsQuery,
        ]);

        if (cancelled) {
          return;
        }

        if (coursesResult.error) {
          console.error(
            'Error fetching courses:',
            coursesResult.error
          );

          addError(
            'Failed to load courses'
          );

          setCourses([]);
          setTotalCount(0);
        } else {
          const rawCourses =
            coursesResult.data || [];

          const enrollments =
            enrollmentsResult.error
              ? []
              : enrollmentsResult.data || [];

          const transformedCourses =
            rawCourses.map(
              (course: any) => {
                const modules =
                  course.academy_modules ||
                  [];

                const lessonsCount =
                  modules.reduce(
                    (
                      total: number,
                      module: any
                    ) => {
                      return (
                        total +
                        (
                          module.academy_lessons
                            ?.length || 0
                        )
                      );
                    },
                    0
                  );

                const enrolledCount =
                  course
                    .academy_course_enrollments
                    ?.length || 0;

                const rating =
                  Number(
                    course.rating || 0
                  );

                return {
                  ...course,

                  modules_count:
                    modules.length,

                  lessons_count:
                    lessonsCount,

                  enrolled_count:
                    enrolledCount,

                  rating,
                };
              }
            );

          if (
            sortBy === 'popular'
          ) {
            transformedCourses.sort(
              (
                a: Course,
                b: Course
              ) =>
                b.enrolled_count -
                a.enrolled_count
            );
          }

          if (
            sortBy === 'rating'
          ) {
            transformedCourses.sort(
              (
                a: Course,
                b: Course
              ) =>
                b.rating -
                a.rating
            );
          }

          setCourses(
            transformedCourses
          );

          setTotalCount(
            coursesResult.count || 0
          );
        }

        if (statsResult.error) {
          console.error(
            'Error fetching course stats:',
            statsResult.error
          );
        } else {
          const data =
            statsResult.data || [];

          const total =
            data.length;

          const published =
            data.filter(
              (course) =>
                course.status ===
                'published'
            ).length;

          const draft =
            data.filter(
              (course) =>
                course.status ===
                'draft'
            ).length;

          const archived =
            data.filter(
              (course) =>
                course.status ===
                'archived'
            ).length;

          const featured =
            data.filter(
              (course) =>
                course.is_featured
            ).length;

          const ratings =
            data
              .map((course) =>
                Number(
                  course.rating || 0
                )
              )
              .filter(
                (rating) =>
                  rating > 0
              );

          const avgRating =
            ratings.length > 0
              ? ratings.reduce(
                  (
                    sum,
                    rating
                  ) =>
                    sum + rating,
                  0
                ) /
                ratings.length
              : 0;

          const enrollments =
            enrollmentsResult.error
              ? []
              : enrollmentsResult.data ||
                [];

          const totalEnrollments =
            enrollments.length;

          const totalRevenue =
            enrollments.reduce(
              (
                sum: number,
                enrollment: any
              ) => {
                const paymentStatus =
                  enrollment.payment_status;

                const amount =
                  Number(
                    enrollment.amount_paid ||
                      0
                  );

                if (
                  paymentStatus ===
                    'paid' ||
                  paymentStatus ===
                    'completed' ||
                  paymentStatus ===
                    'success'
                ) {
                  return sum + amount;
                }

                return sum;
              },
              0
            );

          setStats({
            total,

            published,

            draft,

            archived,

            featured,

            total_enrollments:
              totalEnrollments,

            total_lessons:
              lessonsResult.count ||
              0,

            total_modules:
              modulesResult.count ||
              0,

            avg_rating:
              Math.round(
                avgRating * 10
              ) / 10,

            total_revenue:
              totalRevenue,
          });
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            'Error fetching academy courses:',
            error
          );

          addError(
            'Failed to load academy data'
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
    refreshKey,
  ]);

  // ==========================================================
  // RESET PAGINATION WHEN FILTERS CHANGE
  // ==========================================================

  useEffect(() => {
    if (!isAdmin) {
      return;
    }

    const currentFilters = {
      searchQuery,
      statusFilter,
      difficultyFilter,
      sortBy,
    };

    const previous =
      prevFilters.current;

    const changed =
      previous.searchQuery !==
        currentFilters.searchQuery ||
      previous.statusFilter !==
        currentFilters.statusFilter ||
      previous.difficultyFilter !==
        currentFilters.difficultyFilter ||
      previous.sortBy !==
        currentFilters.sortBy;

    if (changed) {
      prevFilters.current =
        currentFilters;

      if (currentPage !== 1) {
        setCurrentPage(1);
      }
    }
  }, [
    isAdmin,
    searchQuery,
    statusFilter,
    difficultyFilter,
    sortBy,
    currentPage,
  ]);

  // ==========================================================
  // REFRESH
  // ==========================================================

  const handleRefresh = () => {
    setRefreshKey(
      (previous) =>
        previous + 1
    );
  };

  // ==========================================================
  // OPEN ARCHIVE DIALOG
  // ==========================================================

  const openArchiveDialog = (course: Course) => {
    setCourseToArchive(course);
    setArchiveDialogOpen(true);
  };

  // ==========================================================
  // OPEN DELETE DIALOG
  // ==========================================================

  const openDeleteDialog = (course: Course) => {
    if (isDeleting) {
      return;
    }

    setCourseToDelete(course);
    // Reset to the least destructive option for each new deletion.
    setDeleteMode('content_only');
    setDeleteDialogOpen(true);
  };

  // ==========================================================
  // ARCHIVE COURSE
  // ==========================================================

  const handleArchiveCourse =
    async () => {
      if (!courseToArchive) {
        return;
      }

      setIsArchiving(true);

      try {
        const {
          error,
        } = await supabase
          .from('academy_courses')
          .update({
            status: 'archived',
            updated_at:
              new Date().toISOString(),
          })
          .eq(
            'id',
            courseToArchive.id
          );

        if (error) {
          throw error;
        }

        addSuccess(
          `Course "${courseToArchive.title}" archived successfully`
        );

        setArchiveDialogOpen(false);

        setCourseToArchive(null);

        setSelectedCourses(
          (previous) => {
            const next =
              new Set(previous);

            next.delete(
              courseToArchive.id
            );

            return next;
          }
        );

        handleRefresh();
      } catch (error) {
        console.error(
          'Error archiving course:',
          error
        );

        addError(
          'Failed to archive course'
        );
      } finally {
        setIsArchiving(false);
      }
    };

  // ============================================================
  // PERMANENT / CONTENT DELETION
  // Database transaction handles all dependent records.
  // ============================================================

  // ============================================================
// PERMANENT / CONTENT DELETION
// ============================================================

const handleDeleteCoursePermanently = async () => {
  // Prevent duplicate requests.
  if (isDeleting) {
    return;
  }

  // Validate the selected course explicitly.
  if (!courseToDelete?.id) {
    console.error(
      'Course deletion aborted: no course is selected.',
      {
        courseToDelete,
        deleteDialogOpen,
        deleteMode,
        isDeleting,
      }
    );

    addError(
      'No course is selected. Close this dialog and select a course again.'
    );

    return;
  }

  const course = courseToDelete;
  const selectedMode = deleteMode;

  console.info('Starting academy course deletion:', {
    courseId: course.id,
    courseTitle: course.title,
    mode: selectedMode,
  });

  setIsDeleting(true);

  try {
    const { data, error } = await supabase.rpc(
      'admin_delete_academy_course',
      {
        p_course_id: course.id,
        p_mode: selectedMode,
      }
    );

    if (error) {
      console.error('Academy deletion RPC error:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });

      throw new Error(
        error.message ||
          'The database rejected the deletion request.'
      );
    }

    if (!data || data.success !== true) {
      console.error(
        'Unexpected academy deletion response:',
        data
      );

      throw new Error(
        data?.error ||
          data?.message ||
          'The database did not confirm the deletion.'
      );
    }

    const successMessages: Record<
      CourseDeletionMode,
      string
    > = {
      content_only:
        `"${course.title}" content was removed and the course was archived.`,

      content_and_activity:
        `"${course.title}" content and practice activity were removed, and the course was archived.`,

      everything:
        `"${course.title}" and its associated records were permanently deleted.`,
    };

    addSuccess(successMessages[selectedMode]);

    setDeleteDialogOpen(false);
    setCourseToDelete(null);
    setDeleteMode('content_only');

    setSelectedCourses((previous) => {
      const next = new Set(previous);
      next.delete(course.id);
      return next;
    });

    handleRefresh();
  } catch (error: unknown) {
    console.error(
      'Failed to delete academy course:',
      error
    );

    addError(
      error instanceof Error
        ? error.message
        : 'An unexpected error occurred while deleting the course.'
    );
  } finally {
    setIsDeleting(false);
  }
};
  // ==========================================================
  // BULK ACTION
  // ==========================================================

  const handleBulkAction =
    async (
      action:
        | 'publish'
        | 'unpublish'
        | 'archive'
        | 'feature'
        | 'unfeature'
    ) => {
      if (
        selectedCourses.size ===
        0
      ) {
        addError(
          'No courses selected'
        );

        return;
      }

      setIsBulkActionOpen(false);

      try {
        const updates: Record<
          string,
          any
        > = {
          updated_at:
            new Date().toISOString(),
        };

        switch (action) {
          case 'publish':
            updates.status =
              'published';
            break;

          case 'unpublish':
            updates.status =
              'draft';
            break;

          case 'archive':
            updates.status =
              'archived';
            break;

          case 'feature':
            updates.is_featured =
              true;
            break;

          case 'unfeature':
            updates.is_featured =
              false;
            break;
        }

        const {
          error,
        } = await supabase
          .from('academy_courses')
          .update(updates)
          .in(
            'id',
            Array.from(
              selectedCourses
            )
          );

        if (error) {
          throw error;
        }

        const actionLabel =
          {
            publish:
              'published',

            unpublish:
              'unpublished',

            archive:
              'archived',

            feature:
              'featured',

            unfeature:
              'unfeatured',
          }[action];

        addSuccess(
          `Successfully ${actionLabel} ${selectedCourses.size} course(s)`
        );

        setSelectedCourses(
          new Set()
        );

        handleRefresh();
      } catch (error) {
        console.error(
          'Error performing bulk action:',
          error
        );

        addError(
          'Failed to perform bulk action'
        );
      }
    };

  // ==========================================================
  // SELECT ALL
  // ==========================================================

  const toggleSelectAll =
    () => {
      if (
        courses.length > 0 &&
        selectedCourses.size ===
          courses.length
      ) {
        setSelectedCourses(
          new Set()
        );
      } else {
        setSelectedCourses(
          new Set(
            courses.map(
              (course) =>
                course.id
            )
          )
        );
      }
    };

  // ==========================================================
  // SELECT COURSE
  // ==========================================================

  const toggleSelectCourse =
    (id: string) => {
      setSelectedCourses(
        (previous) => {
          const next =
            new Set(previous);

          if (
            next.has(id)
          ) {
            next.delete(id);
          } else {
            next.add(id);
          }

          return next;
        }
      );
    };

  // ==========================================================
  // COPY COURSE LINK
  // ==========================================================

  const copyCourseLink =
    async (
      slug: string
    ) => {
      try {
        const url =
          `${window.location.origin}/academy/courses/${slug}`;

        await navigator.clipboard.writeText(
          url
        );

        setCopiedId(slug);

        addSuccess(
          'Course link copied to clipboard'
        );

        window.setTimeout(
          () => {
            setCopiedId(null);
          },
          3000
        );
      } catch (error) {
        console.error(
          'Copy error:',
          error
        );

        addError(
          'Failed to copy course link'
        );
      }
    };

  // ==========================================================
  // FEATURE COURSE
  // ==========================================================

  const toggleFeatureCourse =
    async (
      courseId: string,
      currentStatus: boolean
    ) => {
      try {
        const {
          error,
        } = await supabase
          .from('academy_courses')
          .update({
            is_featured:
              !currentStatus,

            updated_at:
              new Date().toISOString(),
          })
          .eq(
            'id',
            courseId
          );

        if (error) {
          throw error;
        }

        addSuccess(
          currentStatus
            ? 'Course unfeatured'
            : 'Course featured'
        );

        handleRefresh();
      } catch (error) {
        console.error(
          'Error toggling feature:',
          error
        );

        addError(
          'Failed to update course'
        );
      }
    };

  // ==========================================================
  // CONFIG HELPERS
  // ==========================================================

  const getStatusConfig =
    (status: string) => {
      return (
        STATUS_CONFIG[
          status as keyof typeof STATUS_CONFIG
        ] ||
        STATUS_CONFIG.draft
      );
    };

  const getDifficultyConfig =
    (
      difficulty: string
    ) => {
      return (
        DIFFICULTY_CONFIG[
          difficulty as keyof typeof DIFFICULTY_CONFIG
        ] ||
        DIFFICULTY_CONFIG.beginner
      );
    };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (isLoading) {
    return (
      <AdminCoursesSkeleton />
    );
  }

  // ==========================================================
  // ACCESS DENIED
  // ==========================================================

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>

          <h2 className="text-2xl font-bold">
            Access Denied
          </h2>

          <p className="text-muted-foreground">
            You don&apos;t have permission
            to access this page.
          </p>

          <Button
            onClick={() =>
              router.push('/')
            }
            className="rounded-xl"
          >
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  // ==========================================================
  // MAIN UI
  // ==========================================================

  return (
    <div className="min-h-screen bg-background">

      {/* AMBIENT BACKGROUND */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />

        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />

        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* HEADER */}

      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6 max-w-7xl">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Manage Courses
              </h1>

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

      {/* STATS */}

      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">

            <StatCard
              label="Courses"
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
              label="Modules"
              value={stats.total_modules}
              icon={ListIcon}
              color="blue"
            />

            <StatCard
              label="Lessons"
              value={stats.total_lessons}
              icon={BookOpen}
              color="purple"
            />

            <StatCard
              label="Enrollments"
              value={stats.total_enrollments}
              icon={Users}
              color="emerald"
            />

          </div>

        </div>
      )}

      {/* FILTERS */}

      <div className="container mx-auto px-4 pb-8 max-w-7xl">

        <div className="flex flex-col md:flex-row gap-4 mb-6">

          <div className="relative flex-1">

            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

            <Input
              placeholder="Search courses by title, description, category..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(
                  event.target.value
                )
              }
              className="pl-9 h-10 bg-background/50 border-border/40 rounded-xl"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() =>
                  setSearchQuery('')
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}

          </div>

          <div className="flex gap-2 flex-wrap">

            {/* STATUS — Native select */}
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className={cn(nativeSelectClassName, 'w-[130px]')}
              style={nativeSelectStyle}
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>

            {/* DIFFICULTY — Native select */}
            <select
              value={difficultyFilter}
              onChange={(event) =>
                setDifficultyFilter(event.target.value)
              }
              className={cn(nativeSelectClassName, 'w-[130px]')}
              style={nativeSelectStyle}
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>

            {/* SORT — Native select */}
            <select
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value)
              }
              className={cn(nativeSelectClassName, 'w-[130px]')}
              style={nativeSelectStyle}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

          </div>

        </div>

        {/* BULK ACTIONS */}

        {selectedCourses.size > 0 && (
          <div className="flex items-center gap-3 p-2 bg-primary/5 rounded-xl border border-primary/20 mb-4">

            <span className="text-sm font-medium">
              {selectedCourses.size}{' '}
              course
              {selectedCourses.size >
              1
                ? 's'
                : ''}{' '}
              selected
            </span>

            <div className="h-4 w-px bg-border" />

            <DropdownMenu
              open={
                isBulkActionOpen
              }
              onOpenChange={
                setIsBulkActionOpen
              }
            >
              <DropdownMenuTrigger
                asChild
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  Bulk Actions
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">

                <DropdownMenuLabel>
                  Bulk Actions
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'publish'
                    )
                  }
                >
                  <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                  Publish
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'unpublish'
                    )
                  }
                >
                  <FileText className="h-4 w-4 mr-2 text-amber-500" />
                  Unpublish
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'archive'
                    )
                  }
                >
                  <Archive className="h-4 w-4 mr-2" />
                  Archive
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'feature'
                    )
                  }
                >
                  <Crown className="h-4 w-4 mr-2 text-amber-500" />
                  Feature
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleBulkAction(
                      'unfeature'
                    )
                  }
                >
                  <X className="h-4 w-4 mr-2" />
                  Unfeature
                </DropdownMenuItem>

              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setSelectedCourses(
                  new Set()
                )
              }
              className="text-muted-foreground"
            >
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>

          </div>
        )}

        {/* RESULTS */}

        <div className="flex items-center justify-between mb-4">

          <p className="text-sm text-muted-foreground">
            Showing{' '}
            <span className="font-medium text-foreground">
              {courses.length}
            </span>{' '}
            of{' '}
            <span className="font-medium text-foreground">
              {totalCount}
            </span>{' '}
            courses
          </p>

          {courses.length !==
            totalCount && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter(
                  'all'
                );
                setDifficultyFilter(
                  'all'
                );
                setSortBy(
                  'newest'
                );
              }}
              className="text-xs"
            >
              Clear filters
            </Button>
          )}

        </div>

        {/* TABLE */}

        <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">

          <div className="overflow-x-auto">

            <table className="w-full text-sm">

              <thead>

                <tr className="border-b border-border/50 bg-muted/20">

                  <th className="text-left px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={
                        courses.length >
                          0 &&
                        selectedCourses.size ===
                          courses.length
                      }
                      onChange={
                        toggleSelectAll
                      }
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
                    Content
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
                  courses.map(
                    (course) => {
                      const statusConfig =
                        getStatusConfig(
                          course.status
                        );

                      const difficultyConfig =
                        getDifficultyConfig(
                          course.difficulty
                        );

                      const StatusIcon =
                        statusConfig.icon;

                      return (
                        <tr
                          key={
                            course.id
                          }
                          className={cn(
                            'border-b border-border/30 hover:bg-muted/10 transition-colors',
                            selectedCourses.has(
                              course.id
                            ) &&
                              'bg-primary/5'
                          )}
                        >

                          <td className="px-4 py-3">

                            <input
                              type="checkbox"
                              checked={selectedCourses.has(
                                course.id
                              )}
                              onChange={() =>
                                toggleSelectCourse(
                                  course.id
                                )
                              }
                              className="rounded border-border/60"
                            />

                          </td>

                          <td className="px-4 py-3 min-w-[280px]">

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

                              <div className="text-xs text-muted-foreground line-clamp-1 mt-1">
                                {course.category ||
                                  'Uncategorized'}
                                {' • '}
                                {course.estimated_duration ||
                                  0}{' '}
                                min
                              </div>

                              {course.instructor && (
                                <div className="text-xs text-muted-foreground/60 mt-0.5">
                                  By{' '}
                                  {
                                    course.instructor
                                  }
                                </div>
                              )}

                            </div>

                          </td>

                          <td className="px-4 py-3">

                            <Badge
                              className={cn(
                                'text-[10px] font-medium border',
                                difficultyConfig.color
                              )}
                            >
                              {
                                difficultyConfig.emoji
                              }{' '}
                              {
                                difficultyConfig.label
                              }
                            </Badge>

                          </td>

                          <td className="px-4 py-3">

                            {course.is_free ? (
                              <span className="font-medium text-emerald-500">
                                Free
                              </span>
                            ) : (
                              <span className="font-medium">
                                {formatCurrency(
                                  Number(
                                    course.price ||
                                      0
                                  ),
                                  course.currency ||
                                    'USD'
                                )}
                              </span>
                            )}

                          </td>

                          <td className="px-4 py-3">

                            <div className="space-y-1">

                              <div className="flex items-center gap-1 text-xs">
                                <ListIcon className="h-3.5 w-3.5 text-muted-foreground" />

                                <span className="font-medium">
                                  {
                                    course.modules_count
                                  }
                                </span>

                                <span className="text-muted-foreground">
                                  modules
                                </span>
                              </div>

                              <div className="flex items-center gap-1 text-xs">
                                <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />

                                <span className="font-medium">
                                  {
                                    course.lessons_count
                                  }
                                </span>

                                <span className="text-muted-foreground">
                                  lessons
                                </span>
                              </div>

                            </div>

                          </td>

                          <td className="px-4 py-3">

                            <div className="flex items-center gap-1">

                              <Users className="h-3.5 w-3.5 text-muted-foreground" />

                              <span className="font-medium">
                                {
                                  course.enrolled_count
                                }
                              </span>

                            </div>

                          </td>

                          <td className="px-4 py-3">

                            <div className="flex items-center gap-1">

                              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />

                              <span>
                                {course.rating
                                  ? course.rating.toFixed(
                                      1
                                    )
                                  : '0.0'}
                              </span>

                            </div>

                          </td>

                          <td className="px-4 py-3">

                            <Badge
                              className={
                                statusConfig.className
                              }
                            >
                              <StatusIcon className="h-3 w-3 mr-1" />

                              {
                                statusConfig.label
                              }
                            </Badge>

                          </td>

                          <td className="px-4 py-3">

                            <span className="text-xs text-muted-foreground">
                              {formatDate(
                                course.created_at
                              )}
                            </span>

                          </td>

                          <td className="px-4 py-3 text-right">

                            <div className="flex items-center justify-end gap-0.5">

                              <TooltipProvider>
                                <Tooltip>

                                  <TooltipTrigger
                                    asChild
                                  >
                                    <Link
                                      href={`/academy/courses/${course.slug}`}
                                      target="_blank"
                                    >
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                                      >
                                        <ExternalLink className="h-4 w-4" />
                                      </Button>
                                    </Link>
                                  </TooltipTrigger>

                                  <TooltipContent>
                                    View on site
                                  </TooltipContent>

                                </Tooltip>
                              </TooltipProvider>

                              <TooltipProvider>
                                <Tooltip>

                                  <TooltipTrigger
                                    asChild
                                  >
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                                      onClick={() =>
                                        copyCourseLink(
                                          course.slug
                                        )
                                      }
                                    >
                                      {copiedId ===
                                      course.slug ? (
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

                              <TooltipProvider>
                                <Tooltip>

                                  <TooltipTrigger
                                    asChild
                                  >
                                    <Link
                                      href={`/admin/academy/courses/${course.id}/edit`}
                                    >
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                    </Link>
                                  </TooltipTrigger>

                                  <TooltipContent>
                                    Edit course
                                  </TooltipContent>

                                </Tooltip>
                              </TooltipProvider>

                              <DropdownMenu>

                                <DropdownMenuTrigger
                                  asChild
                                >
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
                                    <Link
                                      href={`/admin/academy/courses/${course.id}/lessons`}
                                      className="flex items-center w-full"
                                    >
                                      <ListIcon className="h-4 w-4 mr-2" />
                                      Manage Lessons
                                    </Link>
                                  </DropdownMenuItem>

                                  <DropdownMenuItem>
                                    <Link
                                      href={`/admin/academy/courses/${course.id}/exam`}
                                      className="flex items-center w-full"
                                    >
                                      <Target className="h-4 w-4 mr-2" />
                                      Manage Exams
                                    </Link>
                                  </DropdownMenuItem>

                                  <DropdownMenuSeparator />

                                  <DropdownMenuItem
                                    onClick={() =>
                                      toggleFeatureCourse(
                                        course.id,
                                        course.is_featured
                                      )
                                    }
                                  >
                                    {course.is_featured ? (
                                      <>
                                        <X className="h-4 w-4 mr-2" />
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
                                    <Link
                                      href={`/admin/academy/courses/${course.id}/duplicate`}
                                      className="flex items-center w-full"
                                    >
                                      <Copy className="h-4 w-4 mr-2" />
                                      Duplicate
                                    </Link>
                                  </DropdownMenuItem>

                                  <DropdownMenuSeparator />

                                  <DropdownMenuItem
                                    onClick={() =>
                                      openArchiveDialog(course)
                                    }
                                  >
                                    <Archive className="h-4 w-4 mr-2" />
                                    Archive
                                  </DropdownMenuItem>

                                  <DropdownMenuItem
                                    onClick={() =>
                                      openDeleteDialog(course)
                                    }
                                    className="text-rose-500 focus:text-rose-500"
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete Permanently
                                  </DropdownMenuItem>

                                </DropdownMenuContent>

                              </DropdownMenu>

                            </div>

                          </td>

                        </tr>
                      );
                    }
                  )
                ) : (
                  <tr>

                    <td
                      colSpan={10}
                      className="px-4 py-16 text-center"
                    >

                      <div className="flex flex-col items-center gap-3">

                        <div className="h-14 w-14 rounded-full bg-muted/20 flex items-center justify-center">
                          <BookOpen className="h-7 w-7 text-muted-foreground/40" />
                        </div>

                        <p className="text-sm font-medium">
                          No courses found
                        </p>

                        <p className="text-xs text-muted-foreground max-w-sm">
                          {searchQuery ||
                          statusFilter !==
                            'all' ||
                          difficultyFilter !==
                            'all'
                            ? 'Try adjusting your search or filters.'
                            : 'Create your first academy course to get started.'}
                        </p>

                        {!searchQuery &&
                          statusFilter ===
                            'all' &&
                          difficultyFilter ===
                            'all' && (
                            <Link href="/admin/academy/courses/new">
                              <Button
                                size="sm"
                                className="mt-2 gap-2"
                              >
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

          {/* PAGINATION */}

          {totalCount >
            ITEMS_PER_PAGE && (
            <div className="px-4 py-3 border-t border-border/50 bg-muted/10">

              <div className="flex flex-col sm:flex-row items-center justify-between gap-2">

                <p className="text-sm text-muted-foreground">
                  Showing{' '}
                  <span className="font-medium">
                    {(currentPage -
                      1) *
                      ITEMS_PER_PAGE +
                      1}
                  </span>{' '}
                  to{' '}
                  <span className="font-medium">
                    {Math.min(
                      currentPage *
                        ITEMS_PER_PAGE,
                      totalCount
                    )}
                  </span>{' '}
                  of{' '}
                  <span className="font-medium">
                    {totalCount}
                  </span>{' '}
                  courses
                </p>

                <div className="flex gap-2">

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage(
                        (page) =>
                          Math.max(
                            1,
                            page - 1
                          )
                      )
                    }
                    disabled={
                      currentPage ===
                      1
                    }
                    className="gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage(
                        (page) =>
                          page + 1
                      )
                    }
                    disabled={
                      currentPage *
                        ITEMS_PER_PAGE >=
                      totalCount
                    }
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

      {/* =====================================================
          ARCHIVE DIALOG
      ===================================================== */}

      <Dialog
        open={
          archiveDialogOpen
        }
        onOpenChange={
          setArchiveDialogOpen
        }
      >

        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">

          <DialogHeader>

            <DialogTitle className="flex items-center gap-3 text-xl font-bold">

              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Archive className="h-5 w-5 text-amber-500" />
              </div>

              Archive Course

            </DialogTitle>

            <DialogDescription>
              Are you sure you want to archive{' '}
              <strong>
                &quot;
                {
                  courseToArchive?.title
                }
                &quot;
              </strong>
              ?
            </DialogDescription>

          </DialogHeader>

          <div className="space-y-4 py-4">

            <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">

              <p>
                This action will:
              </p>

              <ul className="list-disc list-inside mt-2 space-y-1 text-xs">

                <li>
                  Hide the course
                  from public view
                </li>

                <li>
                  Preserve all
                  course data
                </li>

                <li>
                  Preserve existing
                  enrollments
                </li>

                <li>
                  Allow the course
                  to be restored later
                </li>

              </ul>

            </div>

            {courseToArchive &&
              courseToArchive.enrolled_count >
                0 && (
                <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20 text-sm text-amber-500 flex items-start gap-2.5">

                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />

                  <span>
                    This course has{' '}
                    <strong>
                      {
                        courseToArchive.enrolled_count
                      }
                    </strong>{' '}
                    enrollment(s).
                    They will remain
                    associated with
                    the course.
                  </span>

                </div>
              )}

          </div>

          <DialogFooter className="gap-2">

            <Button
              variant="outline"
              onClick={() =>
                setArchiveDialogOpen(
                  false
                )
              }
              className="rounded-xl"
              disabled={isArchiving}
            >
              Cancel
            </Button>

            <Button
              onClick={
                handleArchiveCourse
              }
              disabled={
                isArchiving
              }
              className="rounded-xl gap-2 bg-amber-500 hover:bg-amber-600 text-white"
            >

              {isArchiving ? (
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

      {/* =====================================================
          COURSE DELETION DIALOG
      ===================================================== */}

      <Dialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (isDeleting) {
            return;
          }

          setDeleteDialogOpen(open);

          if (!open) {
            setCourseToDelete(null);
            setDeleteMode('content_only');
          }
        }}
      >
        <DialogContent className="sm:max-w-lg rounded-3xl bg-card/95 backdrop-blur-2xl border-rose-500/30 shadow-2xl shadow-rose-500/10">

          <DialogHeader>

            <DialogTitle className="flex items-center gap-3 text-xl font-bold">

              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30">
                <Trash2 className="h-5 w-5 text-rose-500" />
              </div>

              Manage Course Deletion

            </DialogTitle>

            <DialogDescription>
              Choose what should happen to this course and its
              associated student records.
            </DialogDescription>

          </DialogHeader>

          <div className="space-y-5 py-3">

            {courseToDelete && (
              <div className="p-3 bg-muted/20 rounded-xl border border-border/40">

                <p className="text-[11px] text-muted-foreground mb-1">
                  Selected course
                </p>

                <p className="text-sm font-semibold text-foreground break-words">
                  {courseToDelete.title}
                </p>

                <div className="grid grid-cols-3 gap-2 mt-3">

                  <div className="rounded-lg bg-background/70 p-2">
                    <p className="text-lg font-bold">
                      {courseToDelete.modules_count}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Modules
                    </p>
                  </div>

                  <div className="rounded-lg bg-background/70 p-2">
                    <p className="text-lg font-bold">
                      {courseToDelete.lessons_count}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Lessons
                    </p>
                  </div>

                  <div className="rounded-lg bg-background/70 p-2">
                    <p className="text-lg font-bold">
                      {courseToDelete.enrolled_count}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Enrollments
                    </p>
                  </div>

                </div>

              </div>
            )}

            <div className="space-y-2">

              <label
                htmlFor="course-deletion-mode"
                className="text-sm font-semibold"
              >
                Deletion type
              </label>

              {/* DELETION MODE — Native select */}
              <select
                id="course-deletion-mode"
                value={deleteMode}
                onChange={(event) =>
                  setDeleteMode(event.target.value as CourseDeletionMode)
                }
                disabled={isDeleting}
                className={cn(
                  nativeSelectClassName,
                  'h-11 w-full'
                )}
                style={nativeSelectStyle}
              >
                <option value="content_only">
                  Remove Content &amp; Preserve Records
                </option>

                <option value="content_and_activity">
                  Remove Content &amp; Practice Activity
                </option>

                <option value="everything">
                  Permanently Delete Everything
                </option>
              </select>

            </div>

            {deleteMode === 'content_only' && (
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-2">

                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />

                  <div>
                    <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                      Recommended — Preserve student history
                    </p>

                    <p className="text-xs text-muted-foreground mt-1">
                      Removes modules, lessons, and their associated
                      progress records. The course record is retained
                      and archived so enrollment and payment history
                      can remain associated with it.
                    </p>
                  </div>
                </div>

                <ul className="list-disc list-inside pl-6 text-xs text-muted-foreground space-y-1">
                  <li>Preserves enrollment/payment records.</li>
                  <li>Preserves exams and historical exam results.</li>
                  <li>Preserves certificates and credentials.</li>
                  <li>Retains existing practice activity but detaches it from the course.</li>
                </ul>

              </div>
            )}

            {deleteMode === 'content_and_activity' && (
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 space-y-2">

                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />

                  <div>
                    <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                      Remove learning and practice activity
                    </p>

                    <p className="text-xs text-muted-foreground mt-1">
                      Removes modules, lessons, and practice sessions.
                      The course remains archived so enrollment/payment
                      records and historical exam results can be retained.
                    </p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  Practice answers and questions associated with deleted
                  practice sessions may also be removed by their
                  configured foreign keys.
                </p>

              </div>
            )}

            {deleteMode === 'everything' && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 space-y-3">

                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />

                  <div>
                    <p className="text-sm font-bold text-rose-500">
                      Irreversible deletion
                    </p>

                    <p className="text-xs text-rose-500/90 mt-1">
                      This option attempts to permanently remove the
                      course and associated records, including historical
                      exam attempts, results, credentials, certificates,
                      and enrollment/payment history.
                    </p>
                  </div>
                </div>

                {courseToDelete &&
                  courseToDelete.enrolled_count > 0 && (
                    <p className="text-xs font-medium text-rose-500">
                      Warning: this course has{' '}
                      {courseToDelete.enrolled_count}{' '}
                      enrollment record(s). Their payment history may
                      be deleted by this operation.
                    </p>
                  )}

                <p className="text-xs text-muted-foreground">
                  Use this only when you have confirmed that the
                  historical records are no longer required. Retention
                  obligations and external payment-provider records
                  must be considered separately.
                </p>

              </div>
            )}

          </div>

          <DialogFooter className="gap-2 sm:gap-2">

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setCourseToDelete(null);
                setDeleteMode('content_only');
              }}
              disabled={isDeleting}
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteCoursePermanently}
              disabled={isDeleting || !courseToDelete}
              className="rounded-xl gap-2"
            >

              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : deleteMode === 'everything' ? (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete Everything
                </>
              ) : (
                <>
                  <Archive className="h-4 w-4" />
                  Remove Selected Content
                </>
              )}

            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>

    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================

interface StatCardProps {
  label: string;
  value: string | number;

  icon: React.ComponentType<{
    className?: string;
  }>;

  color?:
    | 'primary'
    | 'emerald'
    | 'amber'
    | 'blue'
    | 'purple'
    | 'muted';
}

function StatCard({
  label,
  value,
  icon: Icon,
  color = 'primary',
}: StatCardProps) {
  const colorClasses: Record<
    string,
    string
  > = {
    primary:
      'bg-primary/5 text-primary border-primary/20',

    emerald:
      'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',

    amber:
      'bg-amber-500/5 text-amber-500 border-amber-500/20',

    blue:
      'bg-blue-500/5 text-blue-500 border-blue-500/20',

    purple:
      'bg-purple-500/5 text-purple-500 border-purple-500/20',

    muted:
      'bg-muted/10 text-muted-foreground border-border/20',
  };

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">

      <div className="flex items-center gap-3">

        <div
          className={cn(
            'h-9 w-9 rounded-lg flex items-center justify-center border',
            colorClasses[color]
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">

          <p className="text-2xl font-bold truncate">
            {value}
          </p>

          <p className="text-[10px] text-muted-foreground uppercase tracking-wider truncate">
            {label}
          </p>

        </div>

      </div>

    </Card>
  );
}

// ============================================================
// SKELETON
// ============================================================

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

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mt-6">

          {Array.from({
            length: 8,
          }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-20 rounded-2xl"
            />
          ))}

        </div>

        <div className="mt-6">

          <div className="flex flex-col md:flex-row gap-4">

            <Skeleton className="h-10 flex-1 rounded-xl" />

            <Skeleton className="h-10 w-[130px] rounded-xl" />

            <Skeleton className="h-10 w-[130px] rounded-xl" />

            <Skeleton className="h-10 w-[130px] rounded-xl" />

          </div>

          <Skeleton className="h-[500px] rounded-2xl mt-4" />

        </div>

      </div>

    </div>
  );
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

export default function AdminCoursesPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Admin courses page error:',
          error
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminCoursesContent />
    </ErrorBoundary>
  );
}
