'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Archive,
  ArrowDownUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crown,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  GraduationCap,
  Layers3,
  Loader2,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldAlert,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorBoundary } from '@/components/shared/error-boundary';

type CourseStatus = 'draft' | 'published' | 'archived';

type CourseDeletionMode =
  | 'content_only'
  | 'content_and_activity'
  | 'everything';

interface Course {
  id: string;
  title: string;
  slug: string;
  short_description?: string | null;
  description?: string | null;
  thumbnail_url?: string | null;
  image_url?: string | null;
  category?: string | null;
  difficulty?: string | null;
  duration?: string | number | null;
  is_free?: boolean;
  price?: number | null;
  currency?: string | null;
  is_featured?: boolean;
  status: CourseStatus | string;
  created_by?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  instructor_name?: string | null;
  lemon_squeezy_product_id?: string | null;
  lemon_squeezy_variant_id?: string | null;
  lessons_count: number;
  modules_count: number;
  enrolled_count: number;
  rating: number;
  [key: string]: unknown;
}

interface CourseStats {
  total: number;
  published: number;
  draft: number;
  archived: number;
  enrollments: number;
  lessons: number;
  modules: number;
  averageRating: number;
  revenue: number;
}

const ITEMS_PER_PAGE = 12;

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'archived', label: 'Archived' },
];

const DIFFICULTY_OPTIONS = [
  { value: 'all', label: 'All levels' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'expert', label: 'Expert' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Highest rated' },
];

const DELETION_MODES: {
  value: CourseDeletionMode;
  label: string;
  description: string;
  warning: string;
}[] = [
  {
    value: 'content_only',
    label: 'Course content only',
    description:
      'Remove the course content while preserving learner activity where supported by your database.',
    warning:
      'Review the RPC implementation to confirm exactly which records are retained.',
  },
  {
    value: 'content_and_activity',
    label: 'Content and learning activity',
    description:
      'Remove the course and its associated learning activity.',
    warning:
      'Learner progress, lesson activity, and related records may be permanently deleted.',
  },
  {
    value: 'everything',
    label: 'Everything associated with the course',
    description:
      'Request the most comprehensive deletion mode supported by the database function.',
    warning:
      'This is the most destructive option. Verify payment and financial-record retention requirements before proceeding.',
  },
];

function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(
    Number.isFinite(value) ? value : 0,
  );
}

function formatCurrency(
  amount: number,
  currency = 'USD',
): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0);
  } catch {
    return `${currency} ${formatNumber(amount)}`;
  }
}

function formatDate(value?: string | null): string {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function getStatusClasses(status: string): string {
  switch (status.toLowerCase()) {
    case 'published':
      return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';

    case 'draft':
      return 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400';

    case 'archived':
      return 'border-slate-500/20 bg-slate-500/10 text-slate-600 dark:text-slate-400';

    default:
      return 'border-border bg-muted text-muted-foreground';
  }
}

function getDifficultyClasses(
  difficulty?: string | null,
): string {
  switch (difficulty?.toLowerCase()) {
    case 'beginner':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';

    case 'intermediate':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';

    case 'advanced':
      return 'bg-orange-500/10 text-orange-600 dark:text-orange-400';

    case 'expert':
      return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';

    default:
      return 'bg-muted text-muted-foreground';
  }
}

const selectClasses =
  'h-10 w-full min-w-0 rounded-xl border border-border/70 bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10';

const iconButtonClasses =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-background transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50';

function NativeDialog({
  dialogRef,
  title,
  description,
  children,
  onClose,
  destructive = false,
}: {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  title: string;
  description: string;
  children: React.ReactNode;
  onClose: () => void;
  destructive?: boolean;
}) {
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${title.replace(/\s+/g, '-').toLowerCase()}-title`}
      className="m-auto max-h-[min(90dvh,800px)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-border/70 bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              destructive
                ? 'bg-destructive/10 text-destructive'
                : 'bg-primary/10 text-primary'
            }`}
          >
            {destructive ? (
              <ShieldAlert className="h-5 w-5" />
            ) : (
              <Archive className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2
              id={`${title.replace(/\s+/g, '-').toLowerCase()}-title`}
              className="text-lg font-semibold tracking-tight"
            >
              {title}
            </h2>

            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className={iconButtonClasses}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </dialog>
  );
}

function EmptyState({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border/80 bg-card/40 px-5 py-14 text-center sm:px-8">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border/60 bg-muted/50">
        <BookOpen className="h-6 w-6 text-muted-foreground" />
      </div>

      <h3 className="mt-4 text-base font-semibold">
        {hasFilters ? 'No matching courses' : 'No courses yet'}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        {hasFilters
          ? 'Try another search or remove some filters.'
          : 'Create your first course to start building your academy.'}
      </p>

      {hasFilters ? (
        <Button
          type="button"
          variant="outline"
          onClick={onClear}
          className="mt-5 rounded-xl"
        >
          Clear filters
        </Button>
      ) : (
        <Button asChild className="mt-5 rounded-xl">
          <Link href="/stringpasscode/academy/courses/new">
            <Plus className="mr-2 h-4 w-4" />
            Create course
          </Link>
        </Button>
      )}
    </div>
  );
}

function CourseCard({
  course,
  selected,
  busy,
  onSelect,
  onArchive,
  onDelete,
  onToggleFeature,
  onCopy,
  copied,
}: {
  course: Course;
  selected: boolean;
  busy: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onArchive: (course: Course) => void;
  onDelete: (course: Course) => void;
  onToggleFeature: (course: Course) => void;
  onCopy: (course: Course) => void;
  copied: boolean;
}) {
  const thumbnail =
    course.thumbnail_url || course.image_url || null;

  return (
    <Card className="overflow-hidden rounded-2xl border-border/60 bg-card/80 shadow-sm transition-colors hover:border-primary/30">
      <div className="flex items-start gap-3 p-4">
        <input
          type="checkbox"
          aria-label={`Select ${course.title}`}
          checked={selected}
          onChange={(event) =>
            onSelect(course.id, event.target.checked)
          }
          className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-primary"
        />

        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-muted">
          {thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnail}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <BookOpen className="h-6 w-6 text-muted-foreground" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={`rounded-lg text-[10px] capitalize ${getStatusClasses(course.status)}`}
            >
              {course.status}
            </Badge>

            {course.is_featured && (
              <Badge className="rounded-lg border-0 bg-amber-500/10 text-[10px] text-amber-600 dark:text-amber-400">
                <Star className="mr-1 h-3 w-3 fill-current" />
                Featured
              </Badge>
            )}
          </div>

          <h3 className="mt-2 line-clamp-2 break-words text-sm font-semibold leading-5">
            {course.title || 'Untitled course'}
          </h3>

          <p className="mt-1 truncate text-xs text-muted-foreground">
            /{course.slug}
          </p>
        </div>
      </div>

      {course.short_description && (
        <p className="px-4 pb-3 text-sm leading-5 text-muted-foreground">
          {course.short_description}
        </p>
      )}

      <div className="grid grid-cols-2 gap-px border-y border-border/50 bg-border/50">
        <div className="bg-card px-4 py-3">
          <p className="text-[11px] text-muted-foreground">
            Enrollments
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
            {formatNumber(course.enrolled_count)}
          </p>
        </div>

        <div className="bg-card px-4 py-3">
          <p className="text-[11px] text-muted-foreground">
            Lessons / Modules
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
            <Layers3 className="h-3.5 w-3.5 text-muted-foreground" />
            {course.lessons_count} / {course.modules_count}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-4 py-3">
        <Badge
          variant="secondary"
          className={`rounded-lg capitalize ${getDifficultyClasses(course.difficulty)}`}
        >
          {course.difficulty || 'Unspecified'}
        </Badge>

        <Badge variant="outline" className="rounded-lg">
          {course.is_free
            ? 'Free'
            : formatCurrency(
                Number(course.price || 0),
                String(course.currency || 'USD'),
              )}
        </Badge>

        {course.rating > 0 && (
          <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {course.rating.toFixed(1)}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border/50 p-3">
        <Button
          asChild
          size="sm"
          variant="outline"
          className="h-9 flex-1 rounded-xl"
        >
          <Link
            href={`/stringpasscode/academy/courses/${course.id}/edit`}
          >
            <Settings2 className="mr-1.5 h-3.5 w-3.5" />
            Edit
          </Link>
        </Button>

        <Button
          asChild
          size="sm"
          variant="outline"
          className="h-9 rounded-xl"
        >
          <Link
            href={`/stringpasscode/academy/courses/${course.id}/lessons`}
            aria-label={`Manage lessons for ${course.title}`}
          >
            <BookOpen className="h-3.5 w-3.5" />
          </Link>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-9 rounded-xl"
          onClick={() => onCopy(course)}
          aria-label={`Copy public link for ${course.title}`}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-9 rounded-xl"
          disabled={busy}
          onClick={() => onToggleFeature(course)}
          aria-label={
            course.is_featured
              ? `Remove ${course.title} from featured`
              : `Feature ${course.title}`
          }
        >
          <Star
            className={`h-3.5 w-3.5 ${
              course.is_featured
                ? 'fill-amber-400 text-amber-400'
                : ''
            }`}
          />
        </Button>

        {course.status !== 'archived' && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-9 rounded-xl"
            onClick={() => onArchive(course)}
            aria-label={`Archive ${course.title}`}
          >
            <Archive className="h-3.5 w-3.5" />
          </Button>
        )}

        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-9 rounded-xl border-destructive/20 text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(course)}
          aria-label={`Delete ${course.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </Card>
  );
}

function CoursesContent() {
  const router = useRouter();
  const { user, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();

  const supabase = useMemo(() => createClient(), []);

  const archiveDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<CourseStats>({
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
    enrollments: 0,
    lessons: 0,
    modules: 0,
    averageRating: 0,
    revenue: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [busyCourseIds, setBusyCourseIds] = useState<Set<string>>(
    new Set(),
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(
    new Set(),
  );

  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [courseToArchive, setCourseToArchive] =
    useState<Course | null>(null);
  const [courseToDelete, setCourseToDelete] =
    useState<Course | null>(null);

  const [deleteMode, setDeleteMode] =
    useState<CourseDeletionMode>('content_only');

  const [bulkAction, setBulkAction] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const totalPages = Math.max(
    1,
    Math.ceil(totalCount / ITEMS_PER_PAGE),
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    difficultyFilter !== 'all';

  /*
   * Native dialog lifecycle.
   *
   * showModal() supplies native focus handling and Escape support.
   * We synchronize native close events with React state.
   */

  useEffect(() => {
    const dialog = archiveDialogRef.current;

    if (!dialog) return;

    if (archiveDialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!archiveDialogOpen && dialog.open) {
      dialog.close();
    }
  }, [archiveDialogOpen]);

  useEffect(() => {
    const dialog = deleteDialogRef.current;

    if (!dialog) return;

    if (deleteDialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!deleteDialogOpen && dialog.open) {
      dialog.close();
    }
  }, [deleteDialogOpen]);

  const fetchCourses = useCallback(
    async (showRefreshIndicator = false) => {
      if (showRefreshIndicator) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        /*
         * Fetch the current page of courses.
         *
         * The related tables below match the academy schema:
         * academy_modules -> academy_lessons
         * academy_course_enrollments
         */

        let query = supabase
          .from('academy_courses')
          .select(
            `
              *,
              academy_modules (
                id,
                course_id,
                academy_lessons (id)
              ),
              academy_course_enrollments (id)
            `,
            { count: 'exact' },
          );

        if (searchQuery.trim()) {
          const search = searchQuery.trim().replace(/[,%()]/g, ' ');

          query = query.or(
            `title.ilike.%${search}%,short_description.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`,
          );
        }

        if (statusFilter !== 'all') {
          query = query.eq('status', statusFilter);
        }

        if (difficultyFilter !== 'all') {
          query = query.eq('difficulty', difficultyFilter);
        }

        switch (sortBy) {
          case 'oldest':
            query = query.order('created_at', {
              ascending: true,
            });
            break;

          case 'title':
            query = query.order('title', {
              ascending: true,
            });
            break;

          case 'popular':
            query = query.order('enrolled_count', {
              ascending: false,
              nullsFirst: false,
            });
            break;

          case 'rating':
            query = query.order('rating', {
              ascending: false,
              nullsFirst: false,
            });
            break;

          default:
            query = query.order('created_at', {
              ascending: false,
              nullsFirst: false,
            });
        }

        const from = (currentPage - 1) * ITEMS_PER_PAGE;
        const to = from + ITEMS_PER_PAGE - 1;

        const {
          data: courseData,
          error: courseError,
          count,
        } = await query.range(from, to);

        if (courseError) throw courseError;

        const transformed: Course[] = (courseData || []).map(
          (raw: Record<string, unknown>) => {
            const modules = Array.isArray(raw.academy_modules)
              ? (raw.academy_modules as {
                  id: string;
                  academy_lessons?: { id: string }[] | null;
                }[])
              : [];

            const enrollments = Array.isArray(
              raw.academy_course_enrollments,
            )
              ? raw.academy_course_enrollments
              : [];

            const lessonsCount = modules.reduce(
              (total, module) =>
                total + (module.academy_lessons?.length || 0),
              0,
            );

            return {
              ...raw,
              id: String(raw.id),
              title: String(raw.title || 'Untitled course'),
              slug: String(raw.slug || ''),
              status: String(raw.status || 'draft'),
              lessons_count: lessonsCount,
              modules_count: modules.length,
              enrolled_count: Number(
                raw.enrolled_count ?? enrollments.length,
              ),
              rating: Number(raw.rating || 0),
              is_featured: Boolean(raw.is_featured),
              is_free: Boolean(raw.is_free),
              price: Number(raw.price || 0),
            } as Course;
          },
        );

        setCourses(transformed);
        setTotalCount(count || 0);

        /*
         * Fetch global course statistics separately so they are not
         * limited to the current search, filters, or pagination.
         */

        const [
          { data: allCourses, error: allCoursesError },
          { count: moduleCount, error: moduleError },
          { count: lessonCount, error: lessonError },
          { data: enrollmentData, error: enrollmentError },
        ] = await Promise.all([
          supabase
            .from('academy_courses')
            .select(
              'id, status, rating, price, is_free, academy_modules(id, academy_lessons(id))',
            ),

          supabase
            .from('academy_modules')
            .select('id', { count: 'exact', head: true }),

          supabase
            .from('academy_lessons')
            .select('id', { count: 'exact', head: true }),

          supabase
            .from('academy_course_enrollments')
            .select('id, amount_paid, payment_status'),
        ]);

        if (allCoursesError) throw allCoursesError;
        if (moduleError) throw moduleError;
        if (lessonError) throw lessonError;
        if (enrollmentError) throw enrollmentError;

        const all = allCourses || [];

        const published = all.filter(
          (course) => course.status === 'published',
        ).length;

        const drafts = all.filter(
          (course) => course.status === 'draft',
        ).length;

        const archived = all.filter(
          (course) => course.status === 'archived',
        ).length;

        const rated = all
          .map((course) => Number(course.rating || 0))
          .filter((rating) => rating > 0);

        const averageRating = rated.length
          ? rated.reduce((sum, rating) => sum + rating, 0) /
            rated.length
          : 0;

        const revenue = (enrollmentData || []).reduce(
          (sum, enrollment) => {
            const paymentStatus = String(
              enrollment.payment_status || '',
            ).toLowerCase();

            if (
              !['paid', 'completed', 'success'].includes(
                paymentStatus,
              )
            ) {
              return sum;
            }

            return sum + Number(enrollment.amount_paid || 0);
          },
          0,
        );

        setStats({
          total: all.length,
          published,
          draft: drafts,
          archived,
          enrollments: (enrollmentData || []).length,
          modules: moduleCount || 0,
          lessons: lessonCount || 0,
          averageRating,
          revenue,
        });
      } catch (error) {
        console.error('[AdminCourses] Failed to fetch courses:', error);
        addError('Failed to load courses. Please try again.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [
      supabase,
      searchQuery,
      statusFilter,
      difficultyFilter,
      sortBy,
      currentPage,
      addError,
    ],
  );

  useEffect(() => {
    if (!isAdmin) return;

    void fetchCourses();
  }, [isAdmin, fetchCourses]);

  /*
   * Reset pagination and selection when the search or filters change.
   */

  useEffect(() => {
    setCurrentPage(1);
    setSelectedCourses(new Set());
  }, [searchQuery, statusFilter, difficultyFilter, sortBy]);

  useEffect(() => {
    setSelectedCourses(new Set());
  }, [currentPage]);

  const visibleCourseIds = useMemo(
    () => courses.map((course) => course.id),
    [courses],
  );

  const allVisibleSelected =
    visibleCourseIds.length > 0 &&
    visibleCourseIds.every((id) => selectedCourses.has(id));

  const toggleCourseSelection = (
    id: string,
    checked: boolean,
  ) => {
    setSelectedCourses((previous) => {
      const next = new Set(previous);

      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }

      return next;
    });
  };

  const toggleSelectAll = (checked: boolean) => {
    setSelectedCourses((previous) => {
      const next = new Set(previous);

      for (const id of visibleCourseIds) {
        if (checked) {
          next.add(id);
        } else {
          next.delete(id);
        }
      }

      return next;
    });
  };

  const closeArchiveDialog = () => {
    if (isArchiving) return;

    setArchiveDialogOpen(false);
    setCourseToArchive(null);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) return;

    setDeleteDialogOpen(false);
    setCourseToDelete(null);
    setDeleteMode('content_only');
  };

  const openArchiveDialog = (course: Course) => {
    setCourseToArchive(course);
    setArchiveDialogOpen(true);
  };

  const openDeleteDialog = (course: Course) => {
    setCourseToDelete(course);
    setDeleteMode('content_only');
    setDeleteDialogOpen(true);
  };

  const handleArchive = async () => {
    if (!courseToArchive || isArchiving) return;

    setIsArchiving(true);

    try {
      const { error } = await supabase
        .from('academy_courses')
        .update({
          status: 'archived',
          updated_at: new Date().toISOString(),
        })
        .eq('id', courseToArchive.id);

      if (error) throw error;

      addSuccess(`"${courseToArchive.title}" has been archived.`);

      setArchiveDialogOpen(false);
      setCourseToArchive(null);

      setSelectedCourses((previous) => {
        const next = new Set(previous);
        next.delete(courseToArchive.id);
        return next;
      });

      await fetchCourses(true);
    } catch (error) {
      console.error('[AdminCourses] Archive failed:', error);
      addError('Could not archive this course.');
    } finally {
      setIsArchiving(false);
    }
  };

  const handleDelete = async () => {
    if (!courseToDelete || isDeleting) return;

    setIsDeleting(true);

    try {
      /*
       * Preserve the existing RPC contract.
       * Deletion semantics are determined by the database function.
       */

      const { data, error } = await supabase.rpc(
        'admin_delete_academy_course',
        {
          p_course_id: courseToDelete.id,
          p_mode: deleteMode,
        },
      );

      if (error) throw error;

      const result = data as
        | {
            success?: boolean;
            message?: string;
          }
        | null;

      if (!result || result.success !== true) {
        throw new Error(
          result?.message || 'The database did not confirm deletion.',
        );
      }

      const successMessage: Record<CourseDeletionMode, string> = {
        content_only: 'Course content deletion completed.',
        content_and_activity:
          'Course and learning activity deletion completed.',
        everything:
          'Course deletion completed using the selected mode.',
      };

      addSuccess(
        result.message || successMessage[deleteMode],
      );

      setDeleteDialogOpen(false);
      setCourseToDelete(null);
      setDeleteMode('content_only');

      setSelectedCourses((previous) => {
        const next = new Set(previous);
        next.delete(courseToDelete.id);
        return next;
      });

      await fetchCourses(true);
    } catch (error) {
      console.error('[AdminCourses] Delete failed:', error);

      addError(
        error instanceof Error
          ? error.message
          : 'Could not delete this course.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleFeature = async (course: Course) => {
    if (busyCourseIds.has(course.id)) return;

    setBusyCourseIds((previous) => {
      const next = new Set(previous);
      next.add(course.id);
      return next;
    });

    try {
      const { error } = await supabase
        .from('academy_courses')
        .update({
          is_featured: !course.is_featured,
          updated_at: new Date().toISOString(),
        })
        .eq('id', course.id);

      if (error) throw error;

      addSuccess(
        course.is_featured
          ? 'Course removed from featured courses.'
          : 'Course marked as featured.',
      );

      await fetchCourses(true);
    } catch (error) {
      console.error('[AdminCourses] Feature update failed:', error);
      addError('Could not update the featured status.');
    } finally {
      setBusyCourseIds((previous) => {
        const next = new Set(previous);
        next.delete(course.id);
        return next;
      });
    }
  };

  const handleCopyLink = async (course: Course) => {
    if (!course.slug) {
      addError('This course does not have a public slug.');
      return;
    }

    try {
      const origin = window.location.origin;
      const url = `${origin}/academy/courses/${course.slug}`;

      await navigator.clipboard.writeText(url);

      setCopiedId(course.id);
      addSuccess('Course link copied.');

      window.setTimeout(() => {
        setCopiedId((current) =>
          current === course.id ? null : current,
        );
      }, 2000);
    } catch (error) {
      console.error('[AdminCourses] Copy failed:', error);
      addError('Could not copy the course link.');
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedCourses.size === 0) return;

    const ids = Array.from(selectedCourses);

    const updateByAction: Record<
      string,
      Record<string, unknown>
    > = {
      publish: {
        status: 'published',
      },
      unpublish: {
        status: 'draft',
      },
      archive: {
        status: 'archived',
      },
      feature: {
        is_featured: true,
      },
      unfeature: {
        is_featured: false,
      },
    };

    const updatePayload = updateByAction[bulkAction];

    if (!updatePayload) {
      addError('Select a valid bulk action.');
      return;
    }

    try {
      const { error } = await supabase
        .from('academy_courses')
        .update({
          ...updatePayload,
          updated_at: new Date().toISOString(),
        })
        .in('id', ids);

      if (error) throw error;

      const labels: Record<string, string> = {
        publish: 'published',
        unpublish: 'moved to draft',
        archive: 'archived',
        feature: 'featured',
        unfeature: 'removed from featured',
      };

      addSuccess(
        `${ids.length} course(s) ${labels[bulkAction]}.`,
      );

      setSelectedCourses(new Set());
      setBulkAction('');

      await fetchCourses(true);
    } catch (error) {
      console.error('[AdminCourses] Bulk action failed:', error);
      addError('The bulk action could not be completed.');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setDifficultyFilter('all');
    setSortBy('newest');
    setCurrentPage(1);
    setSelectedCourses(new Set());
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-5 text-center">
        <ShieldAlert className="h-10 w-10 text-destructive" />

        <h1 className="mt-4 text-xl font-semibold">
          Administrator access required
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          You do not have permission to manage Academy courses.
        </p>

        <Button
          type="button"
          variant="outline"
          className="mt-5 rounded-xl"
          onClick={() => router.push('/')}
        >
          Return home
        </Button>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total courses',
      value: stats.total,
      icon: BookOpen,
      color: 'bg-primary/10 text-primary',
    },
    {
      label: 'Published',
      value: stats.published,
      icon: CheckCircle2,
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Drafts',
      value: stats.draft,
      icon: FileText,
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Enrollments',
      value: stats.enrollments,
      icon: Users,
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    {
      label: 'Modules',
      value: stats.modules,
      icon: Layers3,
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    },
    {
      label: 'Lessons',
      value: stats.lessons,
      icon: GraduationCap,
      color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'Average rating',
      value: stats.averageRating
        ? stats.averageRating.toFixed(1)
        : '—',
      icon: Star,
      color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    },
    {
      label: 'Archived',
      value: stats.archived,
      icon: Archive,
      color: 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1800px] min-w-0 space-y-5 px-3 py-5 sm:space-y-7 sm:px-5 sm:py-7 lg:px-8">
      {/* Header */}

      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-primary">
            <GraduationCap className="h-4 w-4" />
            Academy management
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Courses
          </h1>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            Manage your learning content, course visibility, and
            student engagement from one place.
          </p>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:shrink-0">
          <Button
            type="button"
            variant="outline"
            className="h-10 flex-1 rounded-xl sm:flex-none"
            disabled={isRefreshing}
            onClick={() => void fetchCourses(true)}
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${
                isRefreshing ? 'animate-spin' : ''
              }`}
            />
            Refresh
          </Button>

          <Button
            asChild
            className="h-10 flex-1 rounded-xl sm:flex-none"
          >
            <Link href="/stringpasscode/academy/courses/new">
              <Plus className="mr-2 h-4 w-4" />
              New course
            </Link>
          </Button>
        </div>
      </header>

      {/* Statistics */}

      <section
        aria-label="Course statistics"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-8"
      >
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card
              key={stat.label}
              className="min-w-0 rounded-2xl border-border/60 bg-card/70 p-3 shadow-sm sm:p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] leading-4 text-muted-foreground sm:text-xs">
                    {stat.label}
                  </p>

                  <p className="mt-2 truncate text-xl font-bold tracking-tight sm:text-2xl">
                   {isLoading
  ? '—'
  : typeof stat.value === 'number'
    ? formatNumber(stat.value)
    : stat.value}
                  </p>
                </div>

                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </Card>
          );
        })}
      </section>

      {/* Search and filters */}

      <section className="rounded-2xl border border-border/60 bg-card/70 p-3 shadow-sm sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search courses, descriptions, categories..."
              aria-label="Search courses"
              className="h-11 rounded-xl border-border/60 pl-9 pr-9"
            />

            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:w-auto">
            <label className="min-w-0">
              <span className="sr-only">Filter by status</span>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className={selectClasses}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="min-w-0">
              <span className="sr-only">Filter by difficulty</span>

              <select
                value={difficultyFilter}
                onChange={(event) =>
                  setDifficultyFilter(event.target.value)
                }
                className={selectClasses}
              >
                {DIFFICULTY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="min-w-0">
              <span className="sr-only">Sort courses</span>

              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className={selectClasses}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Filter className="h-3.5 w-3.5" />

            <span>
              {isLoading
                ? 'Loading courses...'
                : `${formatNumber(totalCount)} course${totalCount === 1 ? '' : 's'} found`}
            </span>

            {hasActiveFilters && (
              <Badge variant="secondary" className="rounded-lg">
                Filters active
              </Badge>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-primary hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Bulk actions */}

      {selectedCourses.size > 0 && (
        <section className="sticky top-2 z-20 flex flex-col gap-3 rounded-2xl border border-primary/20 bg-background/95 p-3 shadow-lg backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="h-4 w-4 text-primary" />

            <span className="font-semibold">
              {selectedCourses.size} selected
            </span>

            <button
              type="button"
              onClick={() => setSelectedCourses(new Set())}
              className="ml-1 text-xs text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <label>
              <span className="sr-only">Choose bulk action</span>

              <select
                value={bulkAction}
                onChange={(event) => setBulkAction(event.target.value)}
                className={selectClasses}
              >
                <option value="">Choose bulk action</option>
                <option value="publish">Publish selected</option>
                <option value="unpublish">Move to drafts</option>
                <option value="archive">Archive selected</option>
                <option value="feature">Feature selected</option>
                <option value="unfeature">Unfeature selected</option>
              </select>
            </label>

            <Button
              type="button"
              onClick={() => void handleBulkAction()}
              disabled={!bulkAction || isRefreshing}
              className="h-10 rounded-xl"
            >
              Apply action
            </Button>
          </div>
        </section>
      )}

      {/* Course list */}

      <section aria-label="Courses list">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:hidden">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card
                key={index}
                className="rounded-2xl border-border/60 p-4"
              >
                <div className="flex gap-3">
                  <Skeleton className="h-14 w-14 rounded-xl" />

                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                </div>

                <Skeleton className="mt-5 h-14 w-full rounded-xl" />
                <Skeleton className="mt-3 h-9 w-full rounded-xl" />
              </Card>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <EmptyState
            hasFilters={hasActiveFilters}
            onClear={clearFilters}
          />
        ) : (
          <>
            {/* Mobile and tablet cards */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:hidden">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  selected={selectedCourses.has(course.id)}
                  busy={busyCourseIds.has(course.id)}
                  onSelect={toggleCourseSelection}
                  onArchive={openArchiveDialog}
                  onDelete={openDeleteDialog}
                  onToggleFeature={handleToggleFeature}
                  onCopy={handleCopyLink}
                  copied={copiedId === course.id}
                />
              ))}
            </div>

            {/* Desktop table */}

            <div className="hidden overflow-hidden rounded-2xl border border-border/60 bg-card/70 shadow-sm xl:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1120px] border-collapse text-left text-sm">
                  <thead className="border-b border-border/60 bg-muted/30">
                    <tr>
                      <th className="w-12 px-4 py-4">
                        <input
                          type="checkbox"
                          aria-label="Select all visible courses"
                          checked={allVisibleSelected}
                          onChange={(event) =>
                            toggleSelectAll(event.target.checked)
                          }
                          className="h-4 w-4 cursor-pointer accent-primary"
                        />
                      </th>

                      <th className="px-4 py-4 font-medium text-muted-foreground">
                        Course
                      </th>

                      <th className="px-4 py-4 font-medium text-muted-foreground">
                        Status
                      </th>

                      <th className="px-4 py-4 font-medium text-muted-foreground">
                        Level
                      </th>

                      <th className="px-4 py-4 font-medium text-muted-foreground">
                        Content
                      </th>

                      <th className="px-4 py-4 font-medium text-muted-foreground">
                        Students
                      </th>

                      <th className="px-4 py-4 font-medium text-muted-foreground">
                        Rating
                      </th>

                      <th className="px-4 py-4 font-medium text-muted-foreground">
                        Price
                      </th>

                      <th className="px-4 py-4 font-medium text-muted-foreground">
                        Created
                      </th>

                      <th className="px-4 py-4 text-right font-medium text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border/50">
                    {courses.map((course) => {
                      const thumbnail =
                        course.thumbnail_url ||
                        course.image_url ||
                        null;

                      return (
                        <tr
                          key={course.id}
                          className="transition-colors hover:bg-muted/20"
                        >
                          <td className="px-4 py-4">
                            <input
                              type="checkbox"
                              aria-label={`Select ${course.title}`}
                              checked={selectedCourses.has(course.id)}
                              onChange={(event) =>
                                toggleCourseSelection(
                                  course.id,
                                  event.target.checked,
                                )
                              }
                              className="h-4 w-4 cursor-pointer accent-primary"
                            />
                          </td>

                          <td className="max-w-[300px] px-4 py-4">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-muted">
                                {thumbnail ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={thumbnail}
                                    alt=""
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <BookOpen className="h-5 w-5 text-muted-foreground" />
                                )}
                              </div>

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="truncate font-semibold">
                                    {course.title}
                                  </span>

                                  {course.is_featured && (
                                    <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                                  )}
                                </div>

                                <p className="mt-1 truncate text-xs text-muted-foreground">
                                  {course.category || 'Uncategorized'}
                                  {' · '}
                                  /{course.slug}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <Badge
                              variant="outline"
                              className={`rounded-lg capitalize ${getStatusClasses(course.status)}`}
                            >
                              {course.status}
                            </Badge>
                          </td>

                          <td className="px-4 py-4">
                            <Badge
                              variant="secondary"
                              className={`rounded-lg capitalize ${getDifficultyClasses(course.difficulty)}`}
                            >
                              {course.difficulty || '—'}
                            </Badge>
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">
                              {course.modules_count}
                            </span>
                            {' modules · '}
                            <span className="font-medium text-foreground">
                              {course.lessons_count}
                            </span>
                            {' lessons'}
                          </td>

                          <td className="px-4 py-4">
                            {formatNumber(course.enrolled_count)}
                          </td>

                          <td className="px-4 py-4">
                            <span className="inline-flex items-center gap-1">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {course.rating > 0
                                ? course.rating.toFixed(1)
                                : '—'}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-xs">
                            {course.is_free
                              ? 'Free'
                              : formatCurrency(
                                  Number(course.price || 0),
                                  String(course.currency || 'USD'),
                                )}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">
                            {formatDate(course.created_at)}
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                asChild
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="h-9 w-9 rounded-xl"
                                title="Edit course"
                              >
                                <Link
                                  href={`/stringpasscode/academy/courses/${course.id}/edit`}
                                >
                                  <Settings2 className="h-4 w-4" />
                                </Link>
                              </Button>

                              <Button
                                asChild
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="h-9 w-9 rounded-xl"
                                title="Manage lessons"
                              >
                                <Link
                                  href={`/stringpasscode/academy/courses/${course.id}/lessons`}
                                >
                                  <BookOpen className="h-4 w-4" />
                                </Link>
                              </Button>

                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="h-9 w-9 rounded-xl"
                                title="Copy public link"
                                onClick={() =>
                                  void handleCopyLink(course)
                                }
                              >
                                {copiedId === course.id ? (
                                  <Check className="h-4 w-4 text-emerald-500" />
                                ) : (
                                  <Copy className="h-4 w-4" />
                                )}
                              </Button>

                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="h-9 w-9 rounded-xl"
                                title={
                                  course.is_featured
                                    ? 'Remove featured status'
                                    : 'Feature course'
                                }
                                disabled={busyCourseIds.has(course.id)}
                                onClick={() =>
                                  void handleToggleFeature(course)
                                }
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    course.is_featured
                                      ? 'fill-amber-400 text-amber-400'
                                      : ''
                                  }`}
                                />
                              </Button>

                              {course.status !== 'archived' && (
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  className="h-9 w-9 rounded-xl"
                                  title="Archive course"
                                  onClick={() =>
                                    openArchiveDialog(course)
                                  }
                                >
                                  <Archive className="h-4 w-4" />
                                </Button>
                              )}

                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="h-9 w-9 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                                title="Delete course"
                                onClick={() =>
                                  openDeleteDialog(course)
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Pagination */}

      {!isLoading && totalCount > 0 && (
        <footer className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card/60 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <p className="text-xs leading-5 text-muted-foreground">
            Showing{' '}
            <span className="font-medium text-foreground">
              {(currentPage - 1) * ITEMS_PER_PAGE + 1}
            </span>
            {'–'}
            <span className="font-medium text-foreground">
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                totalCount,
              )}
            </span>
            {' of '}
            <span className="font-medium text-foreground">
              {formatNumber(totalCount)}
            </span>
            {' courses'}
          </p>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 rounded-xl"
              disabled={currentPage <= 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Previous
            </Button>

            <span className="min-w-[75px] text-center text-xs text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 rounded-xl"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1),
                )
              }
            >
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </footer>
      )}

      {/* Native archive confirmation */}

      <NativeDialog
        dialogRef={archiveDialogRef}
        title="Archive course"
        description="The course will be marked as archived. Review its status before continuing."
        onClose={closeArchiveDialog}
      >
        {courseToArchive && (
          <>
            <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
              <p className="break-words text-sm font-semibold">
                {courseToArchive.title}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                This changes the course status to archived. It does
                not, by itself, delete its database records.
              </p>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-xl"
                disabled={isArchiving}
                onClick={closeArchiveDialog}
              >
                Cancel
              </Button>

              <Button
                type="button"
                className="h-10 rounded-xl"
                disabled={isArchiving}
                onClick={() => void handleArchive()}
              >
                {isArchiving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Archive className="mr-2 h-4 w-4" />
                )}
                Archive course
              </Button>
            </div>
          </>
        )}
      </NativeDialog>

      {/* Native deletion confirmation */}

      <NativeDialog
        dialogRef={deleteDialogRef}
        title="Delete course"
        description="Choose exactly what the database deletion function should remove."
        destructive
        onClose={closeDeleteDialog}
      >
        {courseToDelete && (
          <>
            <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
              <p className="break-words text-sm font-semibold">
                {courseToDelete.title}
              </p>

              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                This action may permanently remove course content
                or learner activity, depending on the selected mode.
              </p>
            </div>

            <fieldset className="mt-5 space-y-3">
              <legend className="mb-3 text-sm font-semibold">
                Deletion mode
              </legend>

              {DELETION_MODES.map((mode) => (
                <label
                  key={mode.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                    deleteMode === mode.value
                      ? 'border-primary/50 bg-primary/5'
                      : 'border-border/60 hover:bg-muted/30'
                  }`}
                >
                  <input
                    type="radio"
                    name="course-deletion-mode"
                    value={mode.value}
                    checked={deleteMode === mode.value}
                    onChange={() => setDeleteMode(mode.value)}
                    className="mt-1 h-4 w-4 shrink-0 accent-primary"
                  />

                  <span className="min-w-0">
                    <span className="block text-sm font-medium">
                      {mode.label}
                    </span>

                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                      {mode.description}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />

              <p className="text-xs leading-5 text-muted-foreground">
                {
                  DELETION_MODES.find(
                    (mode) => mode.value === deleteMode,
                  )?.warning
                }
              </p>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-xl"
                disabled={isDeleting}
                onClick={closeDeleteDialog}
              >
                Cancel
              </Button>

              <Button
                type="button"
                variant="destructive"
                className="h-10 rounded-xl"
                disabled={isDeleting}
                onClick={() => void handleDelete()}
              >
                {isDeleting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Confirm deletion
              </Button>
            </div>
          </>
        )}
      </NativeDialog>
    </div>
  );
}

export default function AdminCoursesPage() {
  return (
    <ErrorBoundary variant="default" showReport>
      <CoursesContent />
    </ErrorBoundary>
  );
}
