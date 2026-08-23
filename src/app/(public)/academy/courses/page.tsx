'use client';

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';

import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Eye,
  Filter,
  Flame,
  GraduationCap,
  Grid3X3,
  Info,
  List,
  Lock,
  Play,
  Search,
  Share2,
  Sparkles,
  Star,
  Target,
  Users,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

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

import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ✅ Import the reusable CourseCard component AND its Course type
import { CourseCard, type Course } from '@/components/academy/course-card';

const ChoicesSelect = dynamic(
  () =>
    import('@/components/ui/choices-select').then(
      (mod) => mod.ChoicesSelect,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-11 w-full rounded-xl bg-muted/30 animate-pulse border border-border/40" />
    ),
  },
);

/* =========================================================
   TYPES
========================================================= */

// ✅ REMOVED local Course interface - using imported type from CourseCard
// The Course type is now imported from '@/components/academy/course-card'

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'paused' | 'dropped' | 'expired';
  progress: number;
  current_lesson_id: string | null;
  enrolled_at: string;
  completed_at: string | null;
  expires_at: string | null;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid: number;
}

interface Category {
  name: string;
  count: number;
}

interface Stats {
  total: number;
  free: number;
  paid: number;
  featured: number;
  beginner: number;
  intermediate: number;
  advanced: number;
  expert: number;
}

/* =========================================================
   CONSTANTS
========================================================= */

const ITEMS_PER_PAGE = 12;

const CATEGORIES = [
  { value: 'all', label: 'All Courses', icon: '📚' },
  { value: 'AI Training', label: 'AI Training', icon: '🤖' },
  { value: 'Prompt Engineering', label: 'Prompt Engineering', icon: '💬' },
  { value: 'Data Annotation', label: 'Data Annotation', icon: '📊' },
  { value: 'Machine Learning', label: 'Machine Learning', icon: '🧠' },
  { value: 'Languages', label: 'Languages', icon: '🌍' },
  { value: 'AI Safety', label: 'AI Safety', icon: '🛡️' },
  { value: 'Career', label: 'Career', icon: '💼' },
  {
    value: 'Software Engineering',
    label: 'Software Engineering',
    icon: '💻',
  },
  { value: 'Mathematics', label: 'Mathematics', icon: '📐' },
];

const DIFFICULTY_LEVELS = [
  { value: 'all', label: 'All Levels', icon: '📚' },
  { value: 'beginner', label: 'Beginner', icon: '🌱' },
  { value: 'intermediate', label: 'Intermediate', icon: '🌿' },
  { value: 'advanced', label: 'Advanced', icon: '🚀' },
  { value: 'expert', label: 'Expert', icon: '🏆' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'highest_rated', label: 'Highest Rated' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'featured', label: 'Featured First' },
];

/* =========================================================
   HELPERS
========================================================= */

function formatCurrency(
  amount: number,
  currency = 'USD',
): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getInitials(name: string | null): string {
  if (!name) return '?';

  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getDifficultyLabel(level: string): string {
  const labels: Record<string, string> = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    expert: 'Expert',
  };

  return labels[level] || level;
}

function getDifficultyEmoji(level: string): string {
  const emojis: Record<string, string> = {
    beginner: '🌱',
    intermediate: '🌿',
    advanced: '🚀',
    expert: '🏆',
  };

  return emojis[level] || '📚';
}

function getCategoryIcon(category: string | null): string {
  const icons: Record<string, string> = {
    'AI Training': '🤖',
    'Prompt Engineering': '💬',
    'Data Annotation': '📊',
    'Machine Learning': '🧠',
    Languages: '🌍',
    'AI Safety': '🛡️',
    Career: '💼',
    'Software Engineering': '💻',
    Mathematics: '📐',
  };

  return icons[category || ''] || '📚';
}

function getDifficultyColor(level: string): string {
  const colors: Record<string, string> = {
    beginner:
      'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    intermediate:
      'bg-amber-500/10 text-amber-600 border-amber-500/20',
    advanced:
      'bg-rose-500/10 text-rose-600 border-rose-500/20',
    expert:
      'bg-purple-500/10 text-purple-600 border-purple-500/20',
  };

  return (
    colors[level] ||
    'bg-muted/10 text-muted-foreground border-border/20'
  );
}

function getTimeAgo(dateString: string): string {
  const diff =
    Date.now() - new Date(dateString).getTime();

  const days = Math.floor(
    diff / (1000 * 60 * 60 * 24),
  );

  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30)
    return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365)
    return `${Math.floor(days / 30)} months ago`;

  return `${Math.floor(days / 365)} years ago`;
}

function calculateDaysRemaining(
  expiresAt: string | null,
): number | null {
  if (!expiresAt) return null;

  return Math.ceil(
    (new Date(expiresAt).getTime() - Date.now()) /
      (1000 * 60 * 60 * 24),
  );
}

/* =========================================================
   MAIN CONTENT
========================================================= */

function CoursesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = useMemo(() => createClient(), []);

  /* -------------------------------------------------------
     URL INITIAL STATE
  ------------------------------------------------------- */

  const [searchQuery, setSearchQuery] = useState(
    searchParams.get('q') || '',
  );

  const [selectedCategory, setSelectedCategory] =
    useState(
      searchParams.get('category') || 'all',
    );

  const [selectedDifficulty, setSelectedDifficulty] =
    useState(
      searchParams.get('level') || 'all',
    );

  const [sortBy, setSortBy] = useState(
    searchParams.get('sort') || 'newest',
  );

  const [currentPage, setCurrentPage] = useState(
    Number(searchParams.get('page') || 1),
  );

  /* -------------------------------------------------------
     DATA STATE
  ------------------------------------------------------- */

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] =
    useState<Enrollment[]>([]);

  const [categories, setCategories] =
    useState<Category[]>([]);

  const [stats, setStats] =
    useState<Stats | null>(null);

  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [studentCount, setStudentCount] =
    useState(0);

  /* -------------------------------------------------------
     UI STATE
  ------------------------------------------------------- */

  const [isLoading, setIsLoading] =
    useState(true);

  const [showFilters, setShowFilters] =
    useState(false);

  const [viewMode, setViewMode] =
    useState<'grid' | 'list'>('grid');

  const [showEnrollDialog, setShowEnrollDialog] =
    useState(false);

  const [selectedCourseId, setSelectedCourseId] =
    useState<string | null>(null);

  const [isEnrolling, setIsEnrolling] =
    useState(false);

  const [copiedId, setCopiedId] =
    useState<string | null>(null);

  /* =======================================================
     FETCH DATA
  ======================================================= */

const fetchData = useCallback(async () => {
  setIsLoading(true);

  try {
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
      )
      .eq('status', 'published');

    /* Search */

    if (searchQuery.trim()) {
      const search = searchQuery.trim();

      query = query.or(
        `title.ilike.%${search}%,` +
          `short_description.ilike.%${search}%,` +
          `description.ilike.%${search}%,` +
          `category.ilike.%${search}%`,
      );
    }

    /* Category */

    if (selectedCategory !== 'all') {
      query = query.eq(
        'category',
        selectedCategory,
      );
    }

    /* Difficulty */

    if (selectedDifficulty !== 'all') {
      query = query.eq(
        'difficulty',
        selectedDifficulty,
      );
    }

    /* Sorting */

    switch (sortBy) {
      case 'popular':
        query = query.order(
          'enrolled_count',
          { ascending: false },
        );
        break;

      case 'highest_rated':
        query = query.order(
          'rating',
          { ascending: false },
        );
        break;

      case 'price_low':
        query = query.order(
          'price',
          { ascending: true },
        );
        break;

      case 'price_high':
        query = query.order(
          'price',
          { ascending: false },
        );
        break;

      case 'featured':
        query = query
          .order('is_featured', {
            ascending: false,
          })
          .order('created_at', {
            ascending: false,
          });
        break;

      default:
        query = query.order(
          'created_at',
          { ascending: false },
        );
    }

    /* Pagination */

    const from =
      (currentPage - 1) *
      ITEMS_PER_PAGE;

    const to =
      from + ITEMS_PER_PAGE - 1;

    query = query.range(from, to);

    const {
      data,
      error,
      count,
    } = await query;

    if (error) throw error;

    // ✅ FIXED: Transform data to match the imported Course type
    const transformedCourses: Course[] =
      (data || []).map((course: any) => {
        const modules = course.academy_modules || [];
        const lessonsCount = modules.reduce(
          (total: number, module: any) => {
            return total + (module.academy_lessons?.length || 0);
          },
          0
        );

        // ✅ Convert difficulty to level format
        const levelMap: Record<string, string> = {
          beginner: 'Beginner',
          intermediate: 'Intermediate',
          advanced: 'Advanced',
          expert: 'Expert',
        };

        return {
          id: course.id,
          slug: course.slug,
          title: course.title,
          // ✅ Ensure description is ALWAYS a string
          description: course.description || course.short_description || 'Explore this course and build practical AI skills.',
          short_description: course.short_description,
          // ✅ Required fields for CourseCard
          level: levelMap[course.difficulty] || 'Beginner',
          duration: `${course.estimated_duration || 0} min`,
          lessons: lessonsCount,
          students: course.enrolled_count || 0,
          rating: course.rating || 0,
          category: course.category || 'General',
          // ✅ icon field - use emoji
          icon: getCategoryIcon(course.category) || '📚',
          image: course.cover_image_url || course.thumbnail_url || undefined,
          isPopular: false,
          isNew: false,
          isFeatured: course.is_featured || false,
          price: course.is_free ? 'Free' : (course.price || 0),
          progress: 0,
          instructor: {
            name: course.instructor || 'AI Seeker Academy',
            role: 'Course Instructor',
            avatar: course.instructor_avatar || '',
            bio: course.instructor_bio || '',
          },
          // Keep original fields for reference
          thumbnail_url: course.thumbnail_url,
          cover_image_url: course.cover_image_url,
          difficulty: course.difficulty,
          estimated_duration: course.estimated_duration,
          is_free: course.is_free,
          currency: course.currency,
          is_featured: course.is_featured,
          status: course.status,
          created_at: course.created_at,
          updated_at: course.updated_at,
          lessons_count: lessonsCount,
          enrolled_count: course.academy_course_enrollments?.length || 0,
          reviews_count: Number(course.reviews_count || 0),
          views: Number(course.views || 0),
          instructor_name: course.instructor,
          instructor_avatar: course.instructor_avatar,
          instructor_bio: course.instructor_bio || null,
        };
      });

    setCourses(transformedCourses);

    const total = count || 0;

    setTotalCount(total);
    setTotalPages(
      Math.ceil(
        total / ITEMS_PER_PAGE,
      ),
    );

    /* ---------------------------------------------------
       Current page stats
    --------------------------------------------------- */

    const statsSource =
      transformedCourses;

    setStats({
      total,
      free: statsSource.filter(
        (course) => course.is_free,
      ).length,
      paid: statsSource.filter(
        (course) => !course.is_free,
      ).length,
      featured: statsSource.filter(
        (course) => course.is_featured,
      ).length,
      beginner: statsSource.filter(
        (course) =>
          course.difficulty === 'beginner',
      ).length,
      intermediate: statsSource.filter(
        (course) =>
          course.difficulty ===
          'intermediate',
      ).length,
      advanced: statsSource.filter(
        (course) =>
          course.difficulty === 'advanced',
      ).length,
      expert: statsSource.filter(
        (course) =>
          course.difficulty === 'expert',
      ).length,
    });

    /* ---------------------------------------------------
       Category counts
    --------------------------------------------------- */

    const categoryMap =
      new Map<string, number>();

    transformedCourses.forEach(
      (course) => {
        if (!course.category) return;

        categoryMap.set(
          course.category,
          (categoryMap.get(
            course.category,
          ) || 0) + 1,
        );
      },
    );

    setCategories(
      Array.from(
        categoryMap.entries(),
      ).map(([name, categoryCount]) => ({
        name,
        count: categoryCount,
      })),
    );

    /* ---------------------------------------------------
       Total students
    --------------------------------------------------- */

    const {
      count: totalStudents,
    } = await supabase
      .from(
        'academy_course_enrollments',
      )
      .select('user_id', {
        count: 'exact',
        head: true,
      });

    setStudentCount(
      totalStudents || 0,
    );

    /* ---------------------------------------------------
       User enrollments
    --------------------------------------------------- */

    if (user) {
      const {
        data: enrollmentData,
        error: enrollmentError,
      } = await supabase
        .from(
          'academy_course_enrollments',
        )
        .select('*')
        .eq(
          'user_id',
          user.id,
        );

      if (enrollmentError) {
        throw enrollmentError;
      }

      setEnrollments(
        enrollmentData || [],
      );
    } else {
      setEnrollments([]);
    }
  } catch (error) {
    console.error(
      'Error fetching academy courses:',
      error,
    );

    addError(
      'Failed to load academy courses.',
    );
  } finally {
    setIsLoading(false);
  }
}, [
  supabase,
  user,
  searchQuery,
  selectedCategory,
  selectedDifficulty,
  sortBy,
  currentPage,
  addError,
]);

  /* =======================================================
     FETCH WHEN FILTERS / PAGE CHANGE
  ======================================================= */

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* =======================================================
     RESET PAGE WHEN FILTER CHANGES
  ======================================================= */

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    sortBy,
  ]);

  /* =======================================================
     URL SYNC
  ======================================================= */

  useEffect(() => {
    const params =
      new URLSearchParams();

    if (searchQuery) {
      params.set(
        'q',
        searchQuery,
      );
    }

    if (
      selectedCategory !==
      'all'
    ) {
      params.set(
        'category',
        selectedCategory,
      );
    }

    if (
      selectedDifficulty !==
      'all'
    ) {
      params.set(
        'level',
        selectedDifficulty,
      );
    }

    if (sortBy !== 'newest') {
      params.set(
        'sort',
        sortBy,
      );
    }

    if (currentPage > 1) {
      params.set(
        'page',
        String(currentPage),
      );
    }

    const queryString =
      params.toString();

    const url = queryString
      ? `/academy/courses?${queryString}`
      : '/academy/courses';

    window.history.replaceState(
      {},
      '',
      url,
    );
  }, [
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    sortBy,
    currentPage,
  ]);

  /* =======================================================
     ENROLLMENT
  ======================================================= */

  const handleEnroll = async (
    courseId: string,
  ) => {
    if (!user) {
      addError(
        'Please sign in to enroll in courses.',
      );

      router.push(
        '/sign-in?redirect=/academy/courses',
      );

      return;
    }

    const course =
      courses.find(
        (item) =>
          item.id === courseId,
      );

    if (!course) return;

    const existingEnrollment =
      enrollments.find(
        (item) =>
          item.course_id ===
          courseId,
      );

    if (existingEnrollment) {
      router.push(
        `/academy/courses/${course.slug}/learn`,
      );

      return;
    }

    if (
      !course.is_free &&
      course.price > 0
    ) {
      setSelectedCourseId(
        courseId,
      );

      setShowEnrollDialog(
        true,
      );

      return;
    }

    setIsEnrolling(true);

    try {
      const expiresAt =
        new Date();

      expiresAt.setDate(
        expiresAt.getDate() +
          90,
      );

      const {
        error,
      } = await supabase
        .from(
          'academy_course_enrollments',
        )
        .insert({
          user_id: user.id,
          course_id: courseId,
          status: 'active',
          progress: 0,
          enrolled_at:
            new Date().toISOString(),
          expires_at:
            expiresAt.toISOString(),
          payment_status: 'paid',
          amount_paid: 0,
        });

      if (error) {
        throw error;
      }

      addSuccess(
        `Successfully enrolled in "${course.title}".`,
      );

      await fetchData();

      router.push(
        `/academy/courses/${course.slug}/learn`,
      );
    } catch (error) {
      console.error(
        'Enrollment error:',
        error,
      );

      addError(
        'Failed to enroll in this course.',
      );
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleContinue = (
    slug: string,
  ) => {
    router.push(
      `/academy/courses/${slug}/learn`,
    );
  };

  /* =======================================================
     HELPERS
  ======================================================= */

  const enrolledCourseIds =
    useMemo(
      () =>
        new Set(
          enrollments
            .filter(
              (enrollment) =>
                enrollment.status ===
                  'active' ||
                enrollment.status ===
                  'completed',
            )
            .map(
              (enrollment) =>
                enrollment.course_id,
            ),
        ),
      [enrollments],
    );

  const getEnrollment =
    useCallback(
      (courseId: string) =>
        enrollments.find(
          (enrollment) =>
            enrollment.course_id ===
            courseId,
        ),
      [enrollments],
    );

  const copyCourseLink =
    async (
      slug: string,
    ) => {
      try {
        const url = `${window.location.origin}/academy/courses/${slug}`;

        await navigator.clipboard.writeText(
          url,
        );

        setCopiedId(slug);

        addSuccess(
          'Course link copied.',
        );

        setTimeout(
          () =>
            setCopiedId(null),
          2500,
        );
      } catch {
        addError(
          'Unable to copy course link.',
        );
      }
    };

  const selectedCourse =
    courses.find(
      (course) =>
        course.id ===
        selectedCourseId,
    ) || null;

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <CoursesSkeleton />;
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="min-h-screen bg-background">
      {/* =================================================
          HERO
      ================================================= */}

      <section className="relative overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/[0.08] via-background to-background" />

        <div className="absolute -top-32 left-1/2 -z-10 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[120px]" />

        <div className="container mx-auto max-w-7xl px-4 pb-10 pt-8 md:pb-14 md:pt-12">
          {/* Academy identity */}

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="max-w-3xl">
                <Badge
                  variant="outline"
                  className="mb-4 gap-2 rounded-full border-primary/20 bg-primary/5 px-3 py-1.5 text-primary"
                >
                  <GraduationCap className="h-4 w-4" />
                  AI Seeker Academy
                </Badge>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  Learn AI skills.
                  <span className="block text-primary">
                    Get job-ready.
                  </span>
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                  Build practical AI skills through
                  structured courses, practice,
                  assessments, and certification —
                  then use those skills to discover
                  relevant AI opportunities.
                </p>
              </div>

              {/* Academy actions */}

              <div className="flex flex-wrap gap-2">
                <Link href="/academy">
                  <Button
                    variant="outline"
                    className="rounded-xl"
                  >
                    Academy Home
                  </Button>
                </Link>

                <Link href={`/academy/practice/${courses[0]?.slug || ''}`}>
                  <Button
                    variant="outline"
                    className="gap-2 rounded-xl"
                    disabled={courses.length === 0}
                  >
                    <Brain className="h-4 w-4" />
                    Practice
                  </Button>
                </Link>

                <Link href="/academy/assessments">
                  <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                    <Target className="h-4 w-4" />
                    Assessments
                  </Button>
                </Link>
              </div>
            </div>

            {/* Learning journey */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <AcademyStep
                icon={BookOpen}
                number="01"
                title="Learn"
                description="Structured courses"
                active
              />

              <AcademyStep
                icon={Brain}
                number="02"
                title="Practice"
                description="Build real skills"
              />

              <AcademyStep
                icon={Target}
                number="03"
                title="Assess"
                description="Prove your knowledge"
              />

              <AcademyStep
                icon={Award}
                number="04"
                title="Certify"
                description="Unlock opportunities"
              />
            </div>

            {/* Stats */}

            {stats && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <AcademyStat
                  icon={BookOpen}
                  value={totalCount}
                  label="Courses"
                />

                <AcademyStat
                  icon={CheckCircle2}
                  value={stats.free}
                  label="Free courses"
                />

                <AcademyStat
                  icon={Crown}
                  value={stats.featured}
                  label="Featured"
                />

                <AcademyStat
                  icon={Users}
                  value={studentCount}
                  label="Learners"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =================================================
          SEARCH / FILTER BAR
      ================================================= */}

      <section className="sticky top-16 z-30 border-b border-border/40 bg-background/90 backdrop-blur-xl">
        <div className="container mx-auto max-w-7xl px-4 py-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search */}

            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(
                    event.target.value,
                  )
                }
                placeholder="Search courses, AI skills, topics..."
                className="h-11 rounded-xl border-border/40 bg-background pl-11 pr-10"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() =>
                    setSearchQuery('')
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Controls */}

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() =>
                  setShowFilters(
                    (value) => !value,
                  )
                }
                className={cn(
                  'h-11 gap-2 rounded-xl',
                  showFilters &&
                    'border-primary/40 bg-primary/5 text-primary',
                )}
              >
                <Filter className="h-4 w-4" />
                Filters
              </Button>

              <div className="w-[165px]">
                <ChoicesSelect
                  value={sortBy}
                  onChange={setSortBy}
                  options={SORT_OPTIONS}
                  placeholder="Sort"
                  className="h-11"
                />
              </div>

              <div className="hidden items-center gap-1 rounded-xl border border-border/40 p-1 sm:flex">
                <button
                  type="button"
                  onClick={() =>
                    setViewMode('grid')
                  }
                  className={cn(
                    'rounded-lg p-2 transition',
                    viewMode === 'grid'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                  aria-label="Grid view"
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setViewMode('list')
                  }
                  className={cn(
                    'rounded-lg p-2 transition',
                    viewMode === 'list'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Expanded filters */}

          {showFilters && (
            <div className="mt-3 border-t border-border/30 pt-4">
              <div className="space-y-5">
                {/* Categories */}

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Explore by category
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(
                      (category) => {
                        const count =
                          categories.find(
                            (item) =>
                              item.name ===
                              category.value,
                          )?.count;

                        return (
                          <button
                            key={
                              category.value
                            }
                            type="button"
                            onClick={() =>
                              setSelectedCategory(
                                category.value,
                              )
                            }
                            className={cn(
                              'rounded-full border px-3 py-1.5 text-xs font-medium transition',
                              selectedCategory ===
                                category.value
                                ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20'
                                : 'border-border/50 bg-background hover:border-primary/30 hover:bg-primary/5',
                            )}
                          >
                            {category.icon}{' '}
                            {category.label}

                            {count ? (
                              <span
                                className={cn(
                                  'ml-1',
                                  selectedCategory ===
                                    category.value
                                    ? 'text-primary-foreground/70'
                                    : 'text-muted-foreground/60',
                                )}
                              >
                                {count}
                              </span>
                            ) : null}
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                {/* Difficulty */}

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Skill level
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {DIFFICULTY_LEVELS.map(
                      (level) => (
                        <button
                          key={
                            level.value
                          }
                          type="button"
                          onClick={() =>
                            setSelectedDifficulty(
                              level.value,
                            )
                          }
                          className={cn(
                            'rounded-full border px-3 py-1.5 text-xs font-medium transition',
                            selectedDifficulty ===
                              level.value
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border/50 bg-background hover:border-primary/30 hover:bg-primary/5',
                          )}
                        >
                          {level.icon}{' '}
                          {level.label}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                {/* Active filters */}

                {(searchQuery ||
                  selectedCategory !==
                    'all' ||
                  selectedDifficulty !==
                    'all') && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-border/20 pt-3">
                    <span className="text-xs text-muted-foreground">
                      Active:
                    </span>

                    {searchQuery && (
                      <FilterBadge
                        label={`"${searchQuery}"`}
                        onRemove={() =>
                          setSearchQuery('')
                        }
                      />
                    )}

                    {selectedCategory !==
                      'all' && (
                      <FilterBadge
                        label={
                          selectedCategory
                        }
                        onRemove={() =>
                          setSelectedCategory(
                            'all',
                          )
                        }
                      />
                    )}

                    {selectedDifficulty !==
                      'all' && (
                      <FilterBadge
                        label={getDifficultyLabel(
                          selectedDifficulty,
                        )}
                        onRemove={() =>
                          setSelectedDifficulty(
                            'all',
                          )
                        }
                      />
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory(
                          'all',
                        );
                        setSelectedDifficulty(
                          'all',
                        );
                        setSortBy(
                          'newest',
                        );
                      }}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =================================================
          COURSE CONTENT
      ================================================= */}

      <main className="container mx-auto max-w-7xl px-4 py-8">
        {courses.length > 0 ? (
          <>
            {/* Result header */}

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold">
                  Explore courses
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Showing{' '}
                  <span className="font-semibold text-foreground">
                    {courses.length}
                  </span>{' '}
                  of{' '}
                  <span className="font-semibold text-foreground">
                    {totalCount}
                  </span>{' '}
                  courses
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedCategory !==
                  'all' && (
                  <Badge
                    variant="outline"
                    className="rounded-full border-primary/20 bg-primary/5 text-primary"
                  >
                    {getCategoryIcon(
                      selectedCategory,
                    )}{' '}
                    {selectedCategory}
                  </Badge>
                )}

                {selectedDifficulty !==
                  'all' && (
                  <Badge
                    variant="outline"
                    className="rounded-full border-primary/20 bg-primary/5 text-primary"
                  >
                    {getDifficultyEmoji(
                      selectedDifficulty,
                    )}{' '}
                    {getDifficultyLabel(
                      selectedDifficulty,
                    )}
                  </Badge>
                )}
              </div>
            </div>

            {/* ✅ Using reusable CourseCard component */}
            <div
              className={cn(
                viewMode === 'grid'
                  ? 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3'
                  : 'space-y-4',
              )}
            >
              {courses.map((course) => {
                const enrollment = getEnrollment(course.id);

                return (
                  <CourseCard
                    key={course.id}
                    course={course}
                    userProgress={{
                      status: enrollment?.status || 'not_enrolled',
                      progress: enrollment?.progress || 0,
                      current_lesson_id: enrollment?.current_lesson_id,
                      days_remaining: calculateDaysRemaining(enrollment?.expires_at || null),
                      payment_status: enrollment?.payment_status,
                      amount_paid: enrollment?.amount_paid,
                    }}
                    onEnroll={handleEnroll}
                    onContinue={handleContinue}
                    onCopyLink={copyCourseLink}
                    onPractice={(slug) => router.push(`/academy/practice/${slug}`)}
                    viewMode={viewMode}
                    copiedId={copiedId}
                    isProcessing={isEnrolling}
                  />
                );
              })}
            </div>

            {/* Pagination */}

            {totalPages > 1 && (
              <Pagination
                currentPage={
                  currentPage
                }
                totalPages={
                  totalPages
                }
                onPageChange={
                  setCurrentPage
                }
              />
            )}
          </>
        ) : (
          <EmptyState
            hasFilters={
              Boolean(
                searchQuery ||
                  selectedCategory !==
                    'all' ||
                  selectedDifficulty !==
                    'all',
              )
            }
            onClear={() => {
              setSearchQuery('');
              setSelectedCategory(
                'all',
              );
              setSelectedDifficulty(
                'all',
              );
            }}
          />
        )}
      </main>

      {/* =================================================
          PREMIUM DIALOG
      ================================================= */}

      <EnrollDialog
        open={
          showEnrollDialog
        }
        onOpenChange={
          setShowEnrollDialog
        }
        course={
          selectedCourse
        }
      />
    </div>
  );
}

/* =========================================================
   ACADEMY STEP
========================================================= */

function AcademyStep({
  icon: Icon,
  number,
  title,
  description,
  active = false,
}: {
  icon: typeof BookOpen;
  number: string;
  title: string;
  description: string;
  active?: boolean;
}) {
  return (
    <div
      className={cn(
        'relative rounded-2xl border p-4 transition',
        active
          ? 'border-primary/30 bg-primary/5'
          : 'border-border/40 bg-card/40',
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl',
            active
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground',
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-muted-foreground">
              {number}
            </span>

            <span className="text-sm font-semibold">
              {title}
            </span>
          </div>

          <p className="truncate text-xs text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   ACADEMY STAT
========================================================= */

function AcademyStat({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof BookOpen;
  value: number;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-border/40 bg-card/40 p-4 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>

        <div>
          <p className="text-lg font-bold">
            {value.toLocaleString()}
          </p>

          <p className="text-xs text-muted-foreground">
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   FILTER BADGE
========================================================= */

function FilterBadge({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <Badge
      variant="secondary"
      className="gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-primary"
    >
      {label}

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
      >
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}

/* =========================================================
   PAGINATION
========================================================= */

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (
    page: number,
  ) => void;
}) {
  const pages = Array.from(
    {
      length: Math.min(
        5,
        totalPages,
      ),
    },
    (_, index) => {
      if (totalPages <= 5) {
        return index + 1;
      }

      if (currentPage <= 3) {
        return index + 1;
      }

      if (
        currentPage >=
        totalPages - 2
      ) {
        return (
          totalPages -
          4 +
          index
        );
      }

      return (
        currentPage -
        2 +
        index
      );
    },
  );

  return (
    <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/30 pt-6 sm:flex-row">
      <p className="text-sm text-muted-foreground">
        Page{' '}
        <span className="font-semibold text-foreground">
          {currentPage}
        </span>{' '}
        of{' '}
        <span className="font-semibold text-foreground">
          {totalPages}
        </span>
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          disabled={
            currentPage === 1
          }
          onClick={() =>
            onPageChange(
              Math.max(
                1,
                currentPage - 1,
              ),
            )
          }
          className="gap-1 rounded-xl"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">
            Previous
          </span>
        </Button>

        {pages.map(
          (page) => (
            <Button
              key={page}
              variant={
                page ===
                currentPage
                  ? 'default'
                  : 'outline'
              }
              size="sm"
              onClick={() =>
                onPageChange(
                  page,
                )
              }
              className="h-9 w-9 rounded-xl p-0"
            >
              {page}
            </Button>
          ),
        )}

        <Button
          variant="outline"
          size="sm"
          disabled={
            currentPage ===
            totalPages
          }
          onClick={() =>
            onPageChange(
              Math.min(
                totalPages,
                currentPage + 1,
              ),
            )
          }
          className="gap-1 rounded-xl"
        >
          <span className="hidden sm:inline">
            Next
          </span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div className="rounded-3xl border border-border/40 bg-card/40 px-6 py-20 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
        <BookOpen className="h-9 w-9" />
      </div>

      <h2 className="mt-6 text-xl font-bold">
        No courses found
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {hasFilters
          ? 'Try changing your search or filters to find more Academy courses.'
          : 'New Academy courses will appear here as they are published.'}
      </p>

      {hasFilters && (
        <Button
          variant="outline"
          onClick={onClear}
          className="mt-6 rounded-xl"
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}

/* =========================================================
   ENROLL DIALOG
========================================================= */

function EnrollDialog({
  open,
  onOpenChange,
  course,
}: {
  open: boolean;
  onOpenChange: (
    open: boolean,
  ) => void;
  course: Course | null;
}) {
  if (!course) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onOpenChange={
        onOpenChange
      }
    >
      <DialogContent className="rounded-3xl border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
              <Crown className="h-5 w-5" />
            </span>

            Premium Course
          </DialogTitle>

          <DialogDescription>
            Complete your enrollment to
            unlock the full course.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-2xl border border-border/40 bg-muted/20 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold">
                  {course.title}
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  {course.short_description ||
                    course.description}
                </p>
              </div>

              <PriceBadge
                course={course}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Badge
                variant="outline"
                className="rounded-full"
              >
                {getDifficultyEmoji(
                  course.difficulty,
                )}{' '}
                {getDifficultyLabel(
                  course.difficulty,
                )}
              </Badge>

              <Badge
                variant="outline"
                className="rounded-full"
              >
                <Clock className="mr-1 h-3 w-3" />
                {
                  course.estimated_duration
                }{' '}
                min
              </Badge>

              <Badge
                variant="outline"
                className="rounded-full"
              >
                <BookOpen className="mr-1 h-3 w-3" />
                {
                  course.lessons_count
                }{' '}
                lessons
              </Badge>
            </div>
          </div>

          <div className="flex gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />

            <p className="text-xs leading-5 text-muted-foreground">
              You&apos;ll be redirected to
              checkout to complete payment.
              Once payment is confirmed, the
              course will become available in
              your Academy learning area.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() =>
              onOpenChange(false)
            }
            className="rounded-xl"
          >
            Cancel
          </Button>

          <Button
            onClick={() => {
              onOpenChange(
                false,
              );

              // Connect your existing
              // payment/checkout flow here.
            }}
            className="gap-2 rounded-xl bg-amber-500 text-white hover:bg-amber-600"
          >
            <Lock className="h-4 w-4" />
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* =========================================================
   PRICE BADGE (for EnrollDialog)
========================================================= */

function PriceBadge({
  course,
}: {
  course: Course;
}) {
  return (
    <Badge
      className={cn(
        'border-0 px-3 py-1.5 font-bold shadow-lg',
        course.is_free
          ? 'bg-emerald-500 text-white shadow-emerald-500/20'
          : 'bg-amber-500 text-white shadow-amber-500/20',
      )}
    >
      {course.is_free
        ? 'Free'
        : formatCurrency(
            course.price,
            course.currency,
          )}
    </Badge>
  );
}

/* =========================================================
   SKELETON
========================================================= */

function CoursesSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <section className="border-b border-border/40">
        <div className="container mx-auto max-w-7xl px-4 py-12">
          <div className="space-y-4">
            <Skeleton className="h-8 w-44 rounded-xl" />
            <Skeleton className="h-12 w-full max-w-2xl rounded-xl" />
            <Skeleton className="h-5 w-full max-w-2xl rounded-lg" />
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map(
              (item) => (
                <Skeleton
                  key={item}
                  className="h-20 rounded-2xl"
                />
              ),
            )}
          </div>
        </div>
      </section>

      <div className="container mx-auto max-w-7xl px-4 py-5">
        <div className="flex gap-3">
          <Skeleton className="h-11 flex-1 rounded-xl" />
          <Skeleton className="h-11 w-28 rounded-xl" />
          <Skeleton className="h-11 w-36 rounded-xl" />
        </div>
      </div>

      <main className="container mx-auto max-w-7xl px-4 py-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(
            (item) => (
              <Card
                key={item}
                className="overflow-hidden rounded-2xl"
              >
                <Skeleton className="h-52 w-full rounded-none" />

                <div className="space-y-4 p-5">
                  <Skeleton className="h-4 w-32 rounded" />
                  <Skeleton className="h-6 w-4/5 rounded" />
                  <Skeleton className="h-10 w-full rounded" />
                  <Skeleton className="h-4 w-full rounded" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              </Card>
            ),
          )}
        </div>
      </main>
    </div>
  );
}

/* =========================================================
   PAGE EXPORT
========================================================= */

export default function CoursesPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'Courses page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <Suspense
        fallback={
          <CoursesSkeleton />
        }
      >
        <CoursesContent />
      </Suspense>
    </ErrorBoundary>
  );
}