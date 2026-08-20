'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Crown,
  CreditCard,
  DollarSign,
  Filter,
  Flame,
  GraduationCap,
  Grid3X3,
  Heart,
  Info,
  Layers3,
  List,
  Lock,
  Play,
  Rocket,
  Search,
  Share2,
  Shield,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

import { ErrorBoundary } from '@/components/shared/error-boundary';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

const ChoicesSelect = dynamic(
  () =>
    import('@/components/ui/choices-select').then(
      (mod) => mod.ChoicesSelect,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-11 w-full animate-pulse rounded-xl border border-border/40 bg-muted/20" />
    ),
  },
);

// ============================================================
// TYPES
// ============================================================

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

  lessons_count: number;
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  views: number;

  lemon_squeezy_variant_id: string | null;
  lemon_squeezy_product_id: string | null;
}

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

interface UserProgress {
  course_id: string;
  progress: number;
  status: string;
  completed_lessons: number;
  total_lessons: number;
}

// ============================================================
// CONSTANTS
// ============================================================

const CATEGORIES = [
  { value: 'all', label: 'All Categories', icon: Layers3 },
  { value: 'AI Training', label: 'AI Training', icon: Brain },
  {
    value: 'Prompt Engineering',
    label: 'Prompt Engineering',
    icon: Sparkles,
  },
  {
    value: 'Data Annotation',
    label: 'Data Annotation',
    icon: Activity,
  },
  {
    value: 'Machine Learning',
    label: 'Machine Learning',
    icon: Brain,
  },
  {
    value: 'Languages',
    label: 'Languages',
    icon: Users,
  },
  {
    value: 'AI Safety',
    label: 'AI Safety',
    icon: Shield,
  },
  {
    value: 'Career',
    label: 'Career Development',
    icon: TrendingUp,
  },
  {
    value: 'Software Engineering',
    label: 'Software Engineering',
    icon: Zap,
  },
  {
    value: 'Mathematics',
    label: 'Mathematics',
    icon: Target,
  },
];

const DIFFICULTY_LEVELS = [
  { value: 'all', label: 'All Levels' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'expert', label: 'Expert' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'highest_rated', label: 'Highest Rated' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
];

// ============================================================
// UTILITIES
// ============================================================

const formatCurrency = (
  amount: number,
  currency: string = 'USD',
): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

const calculateDaysRemaining = (
  expiresAt: string | null,
): number | null => {
  if (!expiresAt) return null;

  return Math.ceil(
    (new Date(expiresAt).getTime() - Date.now()) /
      (1000 * 60 * 60 * 24),
  );
};

const getDifficultyLabel = (level: string) => {
  const labels: Record<string, string> = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    expert: 'Expert',
  };

  return labels[level] || level;
};

const getDifficultyClass = (level: string) => {
  const styles: Record<string, string> = {
    beginner:
      'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    intermediate:
      'bg-blue-500/10 text-blue-600 border-blue-500/20',
    advanced:
      'bg-orange-500/10 text-orange-600 border-orange-500/20',
    expert:
      'bg-purple-500/10 text-purple-600 border-purple-500/20',
  };

  return (
    styles[level] ||
    'bg-muted text-muted-foreground border-border/40'
  );
};

// ============================================================
// MAIN
// ============================================================

function AcademyContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = useMemo(() => createClient(), []);

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] =
    useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] =
    useState<'grid' | 'list'>('grid');

  const [stats, setStats] = useState<{
    total: number;
    free: number;
    paid: number;
    featured: number;
  } | null>(null);

  const [categories, setCategories] = useState<
    { name: string; count: number }[]
  >([]);

  const [showEnrollDialog, setShowEnrollDialog] =
    useState(false);

  const [selectedCourseId, setSelectedCourseId] =
    useState<string | null>(null);

  const [studentCount, setStudentCount] = useState(0);

  const fetchedRef = useRef(false);

  // ============================================================
  // FETCH DATA
  // ============================================================

  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      const { data: coursesData, error: coursesError } =
        await supabase
          .from('academy_courses')
          .select(`
            *,
            academy_lessons(count),
            academy_course_enrollments(count)
          `)
          .eq('status', 'published')
          .order('is_featured', { ascending: false })
          .order('created_at', { ascending: false });

      if (coursesError) throw coursesError;

      const transformedCourses: Course[] =
        (coursesData || []).map((course: any) => ({
          ...course,
          lessons_count:
            course.academy_lessons?.[0]?.count || 0,
          enrolled_count:
            course.academy_course_enrollments?.[0]?.count || 0,
          rating: Number(course.rating || 0),
          reviews_count: Number(course.reviews_count || 0),
          views: Number(course.views || 0),
          price: Number(course.price || 0),
          estimated_duration: Number(
            course.estimated_duration || 0,
          ),
          lemon_squeezy_variant_id:
            course.lemon_squeezy_variant_id || null,
          lemon_squeezy_product_id:
            course.lemon_squeezy_product_id || null,
        }));

      setCourses(transformedCourses);

      const total = transformedCourses.length;
      const paid = transformedCourses.filter(
        (course) => !course.is_free && course.price > 0,
      ).length;

      const free = total - paid;

      const featured = transformedCourses.filter(
        (course) => course.is_featured,
      ).length;

      setStats({
        total,
        free,
        paid,
        featured,
      });

      const categoryMap = new Map<string, number>();

      transformedCourses.forEach((course) => {
        if (!course.category) return;

        categoryMap.set(
          course.category,
          (categoryMap.get(course.category) || 0) + 1,
        );
      });

      setCategories(
        Array.from(categoryMap.entries()).map(
          ([name, count]) => ({
            name,
            count,
          }),
        ),
      );

      const { count: totalStudents } = await supabase
        .from('academy_course_enrollments')
        .select('user_id', {
          count: 'exact',
          head: true,
        });

      setStudentCount(totalStudents || 0);

      if (!user) {
        setEnrollments([]);
        setUserProgress([]);
        return;
      }

      const {
        data: enrollmentsData,
        error: enrollmentsError,
      } = await supabase
        .from('academy_course_enrollments')
        .select('*')
        .eq('user_id', user.id);

      if (enrollmentsError) throw enrollmentsError;

      setEnrollments(enrollmentsData || []);

      const progressData: UserProgress[] = [];

      for (const enrollment of enrollmentsData || []) {
        /*
         * Keep the existing progress structure.
         * The actual course/module relationship can be expanded
         * here if your schema exposes course_id through modules.
         */
        progressData.push({
          course_id: enrollment.course_id,
          progress: enrollment.progress || 0,
          status: enrollment.status,
          completed_lessons: 0,
          total_lessons: 0,
        });
      }

      setUserProgress(progressData);
    } catch (error) {
      console.error('Academy fetch error:', error);
      addError('Failed to load Academy courses.');
    } finally {
      setIsLoading(false);
    }
  }, [supabase, user, addError]);

  useEffect(() => {
    if (fetchedRef.current) return;

    fetchedRef.current = true;

    const timer = window.setTimeout(() => {
      fetchData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchData]);

  // ============================================================
  // ENROLLMENT
  // ============================================================

  const handleEnroll = async (courseId: string) => {
    if (!user) {
      addError('Please sign in to enroll in courses.');

      router.push('/sign-in?redirect=/academy');

      return;
    }

    const course = courses.find(
      (item) => item.id === courseId,
    );

    if (!course) return;

    const existingEnrollment = enrollments.find(
      (item) => item.course_id === courseId,
    );

    if (existingEnrollment) {
      router.push(
        `/academy/courses/${course.slug}/learn`,
      );

      return;
    }

    if (!course.is_free && course.price > 0) {
      setSelectedCourseId(courseId);
      setShowEnrollDialog(true);

      return;
    }

    await handleFreeEnroll(course);
  };

  const handleFreeEnroll = async (course: Course) => {
    if (!user) return;

    setIsEnrolling(true);

    try {
      const expiresAt = new Date();

      expiresAt.setDate(expiresAt.getDate() + 90);

      const { error } = await supabase
        .from('academy_course_enrollments')
        .insert({
          user_id: user.id,
          course_id: course.id,
          status: 'active',
          progress: 0,
          enrolled_at: new Date().toISOString(),
          expires_at: expiresAt.toISOString(),
          payment_status: 'paid',
          amount_paid: 0,
        });

      if (error) throw error;

      addSuccess(
        `You're enrolled in "${course.title}"!`,
      );

      await fetchData();

      router.push(
        `/academy/courses/${course.slug}/learn`,
      );
    } catch (error) {
      console.error('Enrollment error:', error);
      addError('Failed to enroll in this course.');
    } finally {
      setIsEnrolling(false);
    }
  };

  // ============================================================
  // CHECKOUT
  // ============================================================

  const handleCheckout = async () => {
    if (!user || !selectedCourseId) return;

    const course = courses.find(
      (item) => item.id === selectedCourseId,
    );

    if (!course) return;

    setIsProcessingPayment(true);
    setShowEnrollDialog(false);

    try {
      if (!course.lemon_squeezy_variant_id) {
        throw new Error(
          'Payment configuration is missing for this course.',
        );
      }

      const response = await fetch(
        '/api/academy/checkout',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            resourceType: 'course',
            resourceId: course.id,
            variantId:
              course.lemon_squeezy_variant_id,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Failed to create checkout.',
        );
      }

      if (!data.checkoutUrl) {
        throw new Error(
          'No checkout URL was returned.',
        );
      }

      window.location.href = data.checkoutUrl;
    } catch (error: any) {
      console.error('Checkout error:', error);

      addError(
        error?.message ||
          'Failed to start secure checkout.',
      );

      setIsProcessingPayment(false);
      setShowEnrollDialog(true);
    }
  };

  // ============================================================
  // FILTERING
  // ============================================================

  const filteredCourses = useMemo(() => {
    let result = [...courses];

    const query = searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter((course) => {
        return (
          course.title
            .toLowerCase()
            .includes(query) ||
          course.short_description
            ?.toLowerCase()
            .includes(query) ||
          course.description
            ?.toLowerCase()
            .includes(query) ||
          course.category
            ?.toLowerCase()
            .includes(query)
        );
      });
    }

    if (selectedCategory !== 'all') {
      result = result.filter(
        (course) =>
          course.category === selectedCategory,
      );
    }

    if (selectedDifficulty !== 'all') {
      result = result.filter(
        (course) =>
          course.difficulty === selectedDifficulty,
      );
    }

    switch (sortBy) {
      case 'popular':
        result.sort(
          (a, b) =>
            (b.enrolled_count || 0) -
            (a.enrolled_count || 0),
        );
        break;

      case 'highest_rated':
        result.sort(
          (a, b) =>
            (b.rating || 0) -
            (a.rating || 0),
        );
        break;

      case 'price_low':
        result.sort(
          (a, b) =>
            (a.price || 0) -
            (b.price || 0),
        );
        break;

      case 'price_high':
        result.sort(
          (a, b) =>
            (b.price || 0) -
            (a.price || 0),
        );
        break;

      case 'newest':
      default:
        result.sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime(),
        );
        break;
    }

    return result;
  }, [
    courses,
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    sortBy,
  ]);

  // ============================================================
  // HELPERS
  // ============================================================

  const isEnrolled = (courseId: string) =>
    enrollments.some(
      (enrollment) =>
        enrollment.course_id === courseId &&
        ['active', 'completed'].includes(
          enrollment.status,
        ),
    );

  const getEnrollmentStatus = (courseId: string) =>
    enrollments.find(
      (enrollment) =>
        enrollment.course_id === courseId,
    )?.status || null;

  const getCourseProgress = (courseId: string) =>
    userProgress.find(
      (progress) =>
        progress.course_id === courseId,
    )?.progress || 0;

  const getDaysRemaining = (courseId: string) => {
    const enrollment = enrollments.find(
      (item) => item.course_id === courseId,
    );

    return calculateDaysRemaining(
      enrollment?.expires_at || null,
    );
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (isLoading) {
    return <AcademySkeleton />;
  }

  const featuredCourses = courses
    .filter((course) => course.is_featured)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-120px] h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[130px]" />

        <div className="absolute right-[-160px] top-[30%] h-[420px] w-[420px] rounded-full bg-purple-500/[0.05] blur-[120px]" />

        <div className="absolute bottom-[10%] left-[-160px] h-[420px] w-[420px] rounded-full bg-sky-500/[0.05] blur-[120px]" />
      </div>

      <AcademyHero
        stats={stats}
        studentCount={studentCount}
        onExplore={() =>
          document
            .getElementById('academy-courses')
            ?.scrollIntoView({
              behavior: 'smooth',
            })
        }
      />

      {featuredCourses.length > 0 && (
        <FeaturedSection
          courses={featuredCourses}
          isEnrolled={isEnrolled}
          getEnrollmentStatus={
            getEnrollmentStatus
          }
          getProgress={getCourseProgress}
          getDaysRemaining={getDaysRemaining}
          onEnroll={handleEnroll}
          onContinue={(slug) =>
            router.push(
              `/academy/courses/${slug}/learn`,
            )
          }
        />
      )}

      <div id="academy-courses">
        <AcademyFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedDifficulty={selectedDifficulty}
          onDifficultyChange={
            setSelectedDifficulty
          }
          sortBy={sortBy}
          onSortChange={setSortBy}
          showFilters={showFilters}
          onToggleFilters={setShowFilters}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          categories={categories}
          totalCourses={courses.length}
          filteredCount={filteredCourses.length}
        />

        <section className="container mx-auto max-w-7xl px-4 py-10 md:px-6 lg:py-14">
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                <Rocket className="h-3.5 w-3.5" />
                Academy Library
              </div>

              <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                Explore your next skill
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Learn practical AI skills built for
                real-world opportunities.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {filteredCourses.length}
              </span>
              courses available
            </div>
          </div>

          {filteredCourses.length > 0 ? (
            <div
              className={cn(
                viewMode === 'grid'
                  ? 'grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3'
                  : 'space-y-4',
              )}
            >
              {filteredCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  isEnrolled={isEnrolled(
                    course.id,
                  )}
                  enrollmentStatus={getEnrollmentStatus(
                    course.id,
                  )}
                  progress={getCourseProgress(
                    course.id,
                  )}
                  daysRemaining={getDaysRemaining(
                    course.id,
                  )}
                  onEnroll={handleEnroll}
                  onContinue={(slug) =>
                    router.push(
                      `/academy/courses/${slug}/learn`,
                    )
                  }
                  viewMode={viewMode}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              selectedDifficulty={
                selectedDifficulty
              }
              onClearFilters={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedDifficulty('all');
              }}
            />
          )}
        </section>
      </div>

      <EnrollDialog
        open={showEnrollDialog}
        onOpenChange={setShowEnrollDialog}
        courseId={selectedCourseId}
        courses={courses}
        onConfirm={handleCheckout}
        isProcessing={isProcessingPayment}
      />

      {isEnrolling && (
        <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-border/50 bg-card/95 px-5 py-3 text-sm font-medium shadow-2xl backdrop-blur-xl">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          Enrolling you...
        </div>
      )}
    </div>
  );
}

// ============================================================
// HERO
// ============================================================

function AcademyHero({
  stats,
  studentCount,
  onExplore,
}: {
  stats: {
    total: number;
    free: number;
    paid: number;
    featured: number;
  } | null;
  studentCount: number;
  onExplore: () => void;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border/40">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,hsl(var(--primary)/0.12),transparent_55%)]" />

      <div className="relative container mx-auto max-w-7xl px-4 pb-14 pt-12 md:px-6 md:pb-20 md:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/[0.07] px-4 py-2 text-xs font-semibold text-primary shadow-sm backdrop-blur-xl">
            <Sparkles className="h-3.5 w-3.5" />
            AI SEEKER ACADEMY
            <span className="h-1 w-1 rounded-full bg-primary/50" />
            Learn. Practice. Get Certified.
          </div>

          <h1 className="text-4xl font-black tracking-[-0.04em] md:text-6xl lg:text-7xl">
            Build skills that
            <span className="block bg-gradient-to-r from-primary via-primary/80 to-purple-500 bg-clip-text text-transparent">
              move your career forward.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
            Master AI training, prompt engineering,
            data annotation, AI safety and more through
            practical courses designed for the future of
            work.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              onClick={onExplore}
              size="lg"
              className="h-12 rounded-xl px-7 font-semibold shadow-xl shadow-primary/20"
            >
              <Rocket className="mr-2 h-4 w-4" />
              Explore Courses
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 rounded-xl border-border/60 bg-background/50 px-7 backdrop-blur-xl"
            >
              <Link href="/academy/courses">
                <BookOpen className="mr-2 h-4 w-4" />
                Browse Academy
              </Link>
            </Button>
          </div>

          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 overflow-hidden rounded-2xl border border-border/50 bg-card/50 shadow-xl backdrop-blur-xl md:grid-cols-4">
            <HeroMetric
              icon={BookOpen}
              value={stats?.total || 0}
              label="Courses"
            />

            <HeroMetric
              icon={Users}
              value={
                studentCount > 0
                  ? `${studentCount}+`
                  : '15K+'
              }
              label="Learners"
            />

            <HeroMetric
              icon={Award}
              value="8+"
              label="Certifications"
            />

            <HeroMetric
              icon={Star}
              value="4.8"
              label="Average rating"
            />
          </div>
        </div>

        <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-3 md:grid-cols-3">
          <HeroFeature
            icon={Target}
            title="Career-focused"
            description="Skills aligned with real AI work."
          />

          <HeroFeature
            icon={Zap}
            title="Learn by doing"
            description="Practical lessons and assessments."
          />

          <HeroFeature
            icon={Award}
            title="Get certified"
            description="Show employers what you can do."
          />
        </div>
      </div>
    </section>
  );
}

function HeroMetric({
  icon: Icon,
  value,
  label,
}: {
  icon: any;
  value: string | number;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center border-b border-border/30 px-4 py-5 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0">
      <Icon className="mb-2 h-4 w-4 text-primary" />

      <span className="text-xl font-black tracking-tight">
        {value}
      </span>

      <span className="mt-0.5 text-xs text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

function HeroFeature({
  icon: Icon,
  title,
  description,
}: {
  icon: any;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card/40 p-4 backdrop-blur-xl">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>

      <div>
        <p className="text-sm font-semibold">
          {title}
        </p>

        <p className="text-xs text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

// ============================================================
// FEATURED
// ============================================================

function FeaturedSection({
  courses,
  isEnrolled,
  getEnrollmentStatus,
  getProgress,
  getDaysRemaining,
  onEnroll,
  onContinue,
}: {
  courses: Course[];
  isEnrolled: (id: string) => boolean;
  getEnrollmentStatus: (id: string) => string | null;
  getProgress: (id: string) => number;
  getDaysRemaining: (id: string) => number | null;
  onEnroll: (id: string) => void;
  onContinue: (slug: string) => void;
}) {
  return (
    <section className="container mx-auto max-w-7xl px-4 pt-10 md:px-6 md:pt-14">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-500">
            <Flame className="h-3.5 w-3.5" />
            Curated for you
          </div>

          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Featured learning
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Start with courses our Academy team recommends.
          </p>
        </div>

        <Button
          asChild
          variant="ghost"
          className="hidden gap-1 sm:flex"
        >
          <Link href="/academy/courses">
            View all
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {courses.map((course, index) => (
          <FeaturedCourseCard
            key={course.id}
            course={course}
            rank={index + 1}
            enrolled={isEnrolled(course.id)}
            enrollmentStatus={getEnrollmentStatus(
              course.id,
            )}
            progress={getProgress(course.id)}
            daysRemaining={getDaysRemaining(
              course.id,
            )}
            onEnroll={onEnroll}
            onContinue={onContinue}
          />
        ))}
      </div>
    </section>
  );
}

function FeaturedCourseCard({
  course,
  rank,
  enrolled,
  enrollmentStatus,
  progress,
  daysRemaining,
  onEnroll,
  onContinue,
}: {
  course: Course;
  rank: number;
  enrolled: boolean;
  enrollmentStatus: string | null;
  progress: number;
  daysRemaining: number | null;
  onEnroll: (id: string) => void;
  onContinue: (slug: string) => void;
}) {
  return (
    <Card className="group relative overflow-hidden border-border/40 bg-card/60 shadow-xl backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-2xl">
      <div className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-xs font-bold text-white backdrop-blur-md">
        #{rank}
      </div>

      <div className="relative h-52 overflow-hidden">
        {course.cover_image_url ? (
          <Image
            src={course.cover_image_url}
            alt={course.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 1024px) 100vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/20 via-background to-purple-500/10">
            <GraduationCap className="h-16 w-16 text-primary/30" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
          <div>
            <Badge className="mb-2 border-0 bg-amber-500 text-white">
              <Crown className="mr-1 h-3 w-3" />
              Featured
            </Badge>

            <p className="text-xs font-medium text-white/70">
              {course.category || 'AI Academy'}
            </p>
          </div>

          <PriceBadge course={course} />
        </div>
      </div>

      <div className="p-5">
        <Link
          href={`/academy/courses/${course.slug}`}
        >
          <h3 className="line-clamp-2 text-lg font-bold transition-colors group-hover:text-primary">
            {course.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
          {course.short_description ||
            course.description ||
            'Master practical skills through structured learning.'}
        </p>

        <CourseMeta course={course} />

        {enrolled && (
          <EnrollmentProgress
            progress={progress}
            daysRemaining={daysRemaining}
          />
        )}

        <CourseAction
          course={course}
          enrolled={enrolled}
          enrollmentStatus={enrollmentStatus}
          onEnroll={onEnroll}
          onContinue={onContinue}
        />
      </div>
    </Card>
  );
}

// ============================================================
// FILTERS
// ============================================================

function AcademyFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedDifficulty,
  onDifficultyChange,
  sortBy,
  onSortChange,
  showFilters,
  onToggleFilters,
  viewMode,
  onViewModeChange,
  categories,
  totalCourses,
  filteredCount,
}: any) {
  const activeFilters =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedDifficulty !== 'all' ? 1 : 0) +
    (searchQuery ? 1 : 0);

  return (
    <section className="sticky top-0 z-30 mt-10 border-y border-border/40 bg-background/85 backdrop-blur-2xl">
      <div className="container mx-auto max-w-7xl px-4 py-4 md:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={searchQuery}
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              placeholder="Search courses, skills and topics..."
              className="h-11 rounded-xl border-border/50 bg-card/50 pl-11 pr-10 backdrop-blur-xl"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() =>
                onToggleFilters(!showFilters)
              }
              className={cn(
                'h-11 rounded-xl border-border/50 bg-card/50 gap-2',
                showFilters &&
                  'border-primary/30 bg-primary/5 text-primary',
              )}
            >
              <Filter className="h-4 w-4" />
              Filters

              {activeFilters > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {activeFilters}
                </span>
              )}
            </Button>

            <div className="w-[160px]">
              <ChoicesSelect
                value={sortBy}
                onChange={onSortChange}
                options={SORT_OPTIONS}
                placeholder="Sort"
                className="h-11"
              />
            </div>

            <div className="hidden items-center gap-1 rounded-xl border border-border/50 bg-card/50 p-1 sm:flex">
              <button
                type="button"
                onClick={() =>
                  onViewModeChange('grid')
                }
                className={cn(
                  'rounded-lg p-2 transition-all',
                  viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground shadow'
                    : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground',
                )}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onViewModeChange('list')
                }
                className={cn(
                  'rounded-lg p-2 transition-all',
                  viewMode === 'list'
                    ? 'bg-primary text-primary-foreground shadow'
                    : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground',
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 space-y-5 border-t border-border/30 pt-5">
            <FilterGroup
              title="Categories"
              items={CATEGORIES}
              value={selectedCategory}
              onChange={onCategoryChange}
              counts={categories}
            />

            <div>
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Difficulty
              </p>

              <div className="flex flex-wrap gap-2">
                {DIFFICULTY_LEVELS.map(
                  (difficulty) => (
                    <button
                      key={difficulty.value}
                      type="button"
                      onClick={() =>
                        onDifficultyChange(
                          difficulty.value,
                        )
                      }
                      className={cn(
                        'rounded-full border px-3.5 py-2 text-xs font-medium transition-all',
                        selectedDifficulty ===
                          difficulty.value
                          ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/15'
                          : 'border-border/50 bg-background/40 text-muted-foreground hover:border-primary/30 hover:text-foreground',
                      )}
                    >
                      {difficulty.label}
                    </button>
                  ),
                )}
              </div>
            </div>

            {activeFilters > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border/30 pt-4">
                <span className="text-xs text-muted-foreground">
                  {filteredCount} of {totalCourses}{' '}
                  courses
                </span>

                <span className="hidden h-4 w-px bg-border sm:block" />

                {selectedCategory !== 'all' && (
                  <FilterChip
                    label={selectedCategory}
                    onRemove={() =>
                      onCategoryChange('all')
                    }
                  />
                )}

                {selectedDifficulty !==
                  'all' && (
                  <FilterChip
                    label={getDifficultyLabel(
                      selectedDifficulty,
                    )}
                    onRemove={() =>
                      onDifficultyChange('all')
                    }
                  />
                )}

                {searchQuery && (
                  <FilterChip
                    label={`"${searchQuery}"`}
                    onRemove={() =>
                      onSearchChange('')
                    }
                  />
                )}

                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    onCategoryChange('all');
                    onDifficultyChange('all');
                    onSortChange('newest');
                  }}
                  className="ml-auto text-xs font-semibold text-primary hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function FilterGroup({
  title,
  items,
  value,
  onChange,
  counts,
}: any) {
  return (
    <div>
      <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
        {title}
      </p>

      <div className="flex flex-wrap gap-2">
        {items.map((item: any) => {
          const Icon = item.icon;

          const count =
            counts?.find(
              (entry: any) =>
                entry.name === item.value,
            )?.count || 0;

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange(item.value)}
              className={cn(
                'flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-all',
                value === item.value
                  ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/15'
                  : 'border-border/50 bg-background/40 text-muted-foreground hover:border-primary/30 hover:text-foreground',
              )}
            >
              {Icon && (
                <Icon className="h-3.5 w-3.5" />
              )}

              {item.label}

              {item.value !== 'all' &&
                count > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-[9px]',
                      value === item.value
                        ? 'bg-primary-foreground/20'
                        : 'bg-muted',
                    )}
                  >
                    {count}
                  </span>
                )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary">
      {label}

      <button
        type="button"
        onClick={onRemove}
        className="transition-colors hover:text-destructive"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

// ============================================================
// COURSE CARD
// ============================================================

function CourseCard({
  course,
  isEnrolled,
  enrollmentStatus,
  progress,
  daysRemaining,
  onEnroll,
  onContinue,
  viewMode,
}: {
  course: Course;
  isEnrolled: boolean;
  enrollmentStatus: string | null;
  progress: number;
  daysRemaining: number | null;
  onEnroll: (id: string) => void;
  onContinue: (slug: string) => void;
  viewMode: 'grid' | 'list';
}) {
  if (viewMode === 'list') {
    return (
      <ListCourseCard
        course={course}
        isEnrolled={isEnrolled}
        enrollmentStatus={enrollmentStatus}
        progress={progress}
        daysRemaining={daysRemaining}
        onEnroll={onEnroll}
        onContinue={onContinue}
      />
    );
  }

  return (
    <GridCourseCard
      course={course}
      isEnrolled={isEnrolled}
      enrollmentStatus={enrollmentStatus}
      progress={progress}
      daysRemaining={daysRemaining}
      onEnroll={onEnroll}
      onContinue={onContinue}
    />
  );
}

// ============================================================
// GRID COURSE
// ============================================================

function GridCourseCard({
  course,
  isEnrolled,
  enrollmentStatus,
  progress,
  daysRemaining,
  onEnroll,
  onContinue,
}: any) {
  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    try {
      const url = `${window.location.origin}/academy/courses/${course.slug}`;

      if (navigator.share) {
        await navigator.share({
          title: course.title,
          text:
            course.short_description ||
            course.description ||
            '',
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setShared(true);

        window.setTimeout(
          () => setShared(false),
          1800,
        );
      }
    } catch {
      // User cancelled native share.
    }
  };

  return (
    <Card className="group overflow-hidden border-border/40 bg-card/60 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-2xl">
      <div className="relative h-52 overflow-hidden bg-gradient-to-br from-primary/10 via-background to-purple-500/10">
        {course.cover_image_url ? (
          <Image
            src={course.cover_image_url}
            alt={course.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <GraduationCap className="h-16 w-16 text-primary/20" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/5" />

        <div className="absolute left-3 top-3 flex gap-2">
          {course.is_featured && (
            <Badge className="border-0 bg-amber-500 text-white shadow-lg">
              <Star className="mr-1 h-3 w-3 fill-current" />
              Featured
            </Badge>
          )}

          {!course.is_free && !isEnrolled && (
            <Badge className="border border-white/20 bg-black/45 text-white backdrop-blur-md">
              <Lock className="mr-1 h-3 w-3" />
              Premium
            </Badge>
          )}

          {isEnrolled && (
            <Badge className="border-0 bg-emerald-500 text-white shadow-lg">
              <CheckCircle2 className="mr-1 h-3 w-3" />
              {enrollmentStatus ===
              'completed'
                ? 'Completed'
                : 'Enrolled'}
            </Badge>
          )}
        </div>

        <div className="absolute bottom-3 left-3">
          <PriceBadge course={course} />
        </div>

        <Badge
          className={cn(
            'absolute bottom-3 right-3 border text-[10px] shadow-lg backdrop-blur-md',
            getDifficultyClass(
              course.difficulty,
            ),
          )}
        >
          {getDifficultyLabel(
            course.difficulty,
          )}
        </Badge>
      </div>

      <div className="p-5">
        <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/70">
            {course.category ||
              'AI Academy'}
          </span>

          <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />

          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {course.enrolled_count || 0}
          </span>

          {course.rating > 0 && (
            <>
              <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />

              <span className="flex items-center gap-1 text-amber-500">
                <Star className="h-3 w-3 fill-current" />
                {course.rating.toFixed(1)}
              </span>
            </>
          )}
        </div>

        <Link
          href={`/academy/courses/${course.slug}`}
        >
          <h3 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold tracking-tight transition-colors group-hover:text-primary">
            {course.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 min-h-[3rem] text-sm leading-6 text-muted-foreground">
          {course.short_description ||
            course.description ||
            'Build practical skills through structured learning.'}
        </p>

        <CourseMeta course={course} />

        {isEnrolled && (
          <EnrollmentProgress
            progress={progress}
            daysRemaining={daysRemaining}
          />
        )}

        <CourseAction
          course={course}
          enrolled={isEnrolled}
          enrollmentStatus={enrollmentStatus}
          onEnroll={onEnroll}
          onContinue={onContinue}
          onShare={handleShare}
          shared={shared}
        />
      </div>
    </Card>
  );
}

// ============================================================
// LIST COURSE
// ============================================================

function ListCourseCard({
  course,
  isEnrolled,
  enrollmentStatus,
  progress,
  daysRemaining,
  onEnroll,
  onContinue,
}: any) {
  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    const url = `${window.location.origin}/academy/courses/${course.slug}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: course.title,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setShared(true);

        window.setTimeout(
          () => setShared(false),
          1800,
        );
      }
    } catch {
      // Cancelled.
    }
  };

  return (
    <Card className="group overflow-hidden border-border/40 bg-card/60 shadow-sm backdrop-blur-xl transition-all hover:border-primary/25 hover:shadow-xl">
      <div className="flex flex-col md:flex-row">
        <div className="relative h-48 w-full shrink-0 overflow-hidden bg-muted md:h-auto md:w-72">
          {course.cover_image_url ? (
            <Image
              src={course.cover_image_url}
              alt={course.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="288px"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <GraduationCap className="h-14 w-14 text-primary/20" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

          <div className="absolute bottom-3 left-3">
            <PriceBadge course={course} />
          </div>

          {course.is_featured && (
            <Badge className="absolute left-3 top-3 border-0 bg-amber-500 text-white">
              <Star className="mr-1 h-3 w-3 fill-current" />
              Featured
            </Badge>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between p-5 md:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="font-semibold text-primary">
                {course.category ||
                  'AI Academy'}
              </span>

              <span className="h-1 w-1 rounded-full bg-border" />

              <span
                className={cn(
                  'rounded-full border px-2 py-0.5',
                  getDifficultyClass(
                    course.difficulty,
                  ),
                )}
              >
                {getDifficultyLabel(
                  course.difficulty,
                )}
              </span>
            </div>

            <Link
              href={`/academy/courses/${course.slug}`}
            >
              <h3 className="mt-2 text-xl font-bold tracking-tight transition-colors group-hover:text-primary">
                {course.title}
              </h3>
            </Link>

            <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-6 text-muted-foreground">
              {course.short_description ||
                course.description}
            </p>

            <CourseMeta course={course} />
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {isEnrolled && (
              <div className="max-w-sm flex-1">
                <EnrollmentProgress
                  progress={progress}
                  daysRemaining={daysRemaining}
                  compact
                />
              </div>
            )}

            <CourseAction
              course={course}
              enrolled={isEnrolled}
              enrollmentStatus={
                enrollmentStatus
              }
              onEnroll={onEnroll}
              onContinue={onContinue}
              onShare={handleShare}
              shared={shared}
              compact
            />
          </div>
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// COURSE META
// ============================================================

function CourseMeta({
  course,
}: {
  course: Course;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/30 pt-4 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5" />
        {course.estimated_duration || 0} min
      </span>

      <span className="flex items-center gap-1.5">
        <BookOpen className="h-3.5 w-3.5" />
        {course.lessons_count || 0} lessons
      </span>

      <span className="flex items-center gap-1.5">
        <Users className="h-3.5 w-3.5" />
        {course.enrolled_count || 0} learners
      </span>

      {course.views > 0 && (
        <span className="flex items-center gap-1.5">
          <TrendingUp className="h-3.5 w-3.5" />
          {course.views} views
        </span>
      )}
    </div>
  );
}

// ============================================================
// PRICE
// ============================================================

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
          ? 'bg-emerald-500 text-white'
          : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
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

// ============================================================
// PROGRESS
// ============================================================

function EnrollmentProgress({
  progress,
  daysRemaining,
  compact = false,
}: {
  progress: number;
  daysRemaining: number | null;
  compact?: boolean;
}) {
  return (
    <div className="mt-4">
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium text-muted-foreground">
          Your progress
        </span>

        <span className="font-bold">
          {Math.round(progress || 0)}%
        </span>
      </div>

      <Progress
        value={progress || 0}
        className="h-1.5"
      />

      {!compact &&
        daysRemaining !== null &&
        daysRemaining <= 7 &&
        daysRemaining > 0 && (
          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-amber-500">
            <Clock className="h-3 w-3" />
            {daysRemaining} days remaining
          </p>
        )}
    </div>
  );
}

// ============================================================
// ACTION
// ============================================================

function CourseAction({
  course,
  enrolled,
  enrollmentStatus,
  onEnroll,
  onContinue,
  onShare,
  shared,
  compact = false,
}: any) {
  return (
    <div className="mt-4 flex items-center gap-2">
      {enrolled ? (
        <Button
          onClick={() =>
            onContinue(course.slug)
          }
          className={cn(
            'flex-1 rounded-xl font-semibold shadow-lg shadow-primary/15',
            compact ? 'h-9' : 'h-10',
          )}
          size="sm"
        >
          <Play className="mr-2 h-3.5 w-3.5" />

          {enrollmentStatus === 'completed'
            ? 'Review Course'
            : 'Continue Learning'}
        </Button>
      ) : (
        <Button
          onClick={() => onEnroll(course.id)}
          className={cn(
            'flex-1 rounded-xl font-semibold shadow-lg',
            compact ? 'h-9' : 'h-10',
            course.is_free
              ? 'bg-emerald-600 shadow-emerald-500/20 hover:bg-emerald-700'
              : 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/20 hover:from-amber-600 hover:to-orange-600',
          )}
          size="sm"
        >
          {course.is_free ? (
            <>
              <Play className="mr-2 h-3.5 w-3.5" />
              Start Free
            </>
          ) : (
            <>
              <Lock className="mr-2 h-3.5 w-3.5" />
              Enroll Now
            </>
          )}
        </Button>
      )}

      {onShare && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onShare}
          className={cn(
            'shrink-0 rounded-xl border-border/50',
            compact
              ? 'h-9 w-9'
              : 'h-10 w-10',
          )}
        >
          {shared ? (
            <Check className="h-4 w-4 text-emerald-500" />
          ) : (
            <Share2 className="h-4 w-4" />
          )}
        </Button>
      )}
    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

function EmptyState({
  searchQuery,
  selectedCategory,
  selectedDifficulty,
  onClearFilters,
}: any) {
  const hasFilters =
    searchQuery ||
    selectedCategory !== 'all' ||
    selectedDifficulty !== 'all';

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/40 bg-card/50 px-6 py-20 text-center shadow-xl backdrop-blur-xl">
      <div className="absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-primary/10 blur-[80px]" />

      <div className="relative">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-primary/20 bg-primary/5">
          <Search className="h-9 w-9 text-primary/60" />
        </div>

        <h3 className="mt-5 text-xl font-bold">
          No courses found
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {hasFilters
            ? 'We could not find a course matching your current search and filters.'
            : 'New Academy courses are coming soon.'}
        </p>

        {hasFilters && (
          <Button
            variant="outline"
            onClick={onClearFilters}
            className="mt-6 rounded-xl"
          >
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}

// ============================================================
// ENROLL DIALOG
// ============================================================

function EnrollDialog({
  open,
  onOpenChange,
  courseId,
  courses,
  onConfirm,
  isProcessing,
}: any) {
  const course = courses.find(
    (item: Course) => item.id === courseId,
  );

  if (!course) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="overflow-hidden rounded-3xl border-border/50 bg-card/95 p-0 shadow-2xl backdrop-blur-2xl sm:max-w-lg">
        <div className="relative overflow-hidden border-b border-border/40 px-6 pb-6 pt-7">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-amber-500/10 blur-[70px]" />

          <DialogHeader className="relative">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10">
              <Crown className="h-5 w-5 text-amber-500" />
            </div>

            <DialogTitle className="text-2xl font-bold tracking-tight">
              Unlock this course
            </DialogTitle>

            <DialogDescription>
              Get full access and start building
              practical AI skills.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-5 px-6 py-6">
          <div className="rounded-2xl border border-border/40 bg-muted/20 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-bold">
                  {course.title}
                </p>

                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {course.short_description ||
                    course.description}
                </p>
              </div>

              <PriceBadge course={course} />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Badge
                variant="outline"
                className="rounded-full"
              >
                {getDifficultyLabel(
                  course.difficulty,
                )}
              </Badge>

              <Badge
                variant="outline"
                className="rounded-full"
              >
                <Clock className="mr-1 h-3 w-3" />
                {course.estimated_duration ||
                  0}{' '}
                min
              </Badge>

              <Badge
                variant="outline"
                className="rounded-full"
              >
                <BookOpen className="mr-1 h-3 w-3" />
                {course.lessons_count || 0}{' '}
                lessons
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Benefit
              icon={CheckCircle2}
              text="Full course access"
            />

            <Benefit
              icon={Award}
              text="Certificate of completion"
            />

            <Benefit
              icon={Brain}
              text="Practical AI training"
            />

            <Benefit
              icon={Target}
              text="Career-focused learning"
            />
          </div>

          <div className="flex gap-3 rounded-2xl border border-primary/20 bg-primary/[0.05] p-4">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

            <p className="text-xs leading-5 text-muted-foreground">
              You will be redirected to{' '}
              <strong className="text-foreground">
                Lemon Squeezy
              </strong>{' '}
              for secure payment. Once payment is
              confirmed, your Academy enrollment will
              be activated.
            </p>
          </div>
        </div>

        <DialogFooter className="border-t border-border/40 bg-muted/[0.12] px-6 py-5">
          <Button
            variant="outline"
            onClick={() =>
              onOpenChange(false)
            }
            disabled={isProcessing}
            className="rounded-xl"
          >
            Cancel
          </Button>

          <Button
            onClick={onConfirm}
            disabled={isProcessing}
            className="min-w-[170px] rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 font-semibold shadow-lg shadow-amber-500/20 hover:from-amber-600 hover:to-orange-600"
          >
            {isProcessing ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-4 w-4" />
                Proceed to Checkout
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Benefit({
  icon: Icon,
  text,
}: {
  icon: any;
  text: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border/30 bg-background/30 p-3">
      <Icon className="h-4 w-4 shrink-0 text-emerald-500" />
      <span className="text-xs font-medium">
        {text}
      </span>
    </div>
  );
}

// ============================================================
// SKELETON
// ============================================================

function AcademySkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <section className="border-b border-border/40">
        <div className="container mx-auto max-w-7xl px-4 py-16 md:px-6">
          <div className="mx-auto max-w-3xl space-y-5 text-center">
            <Skeleton className="mx-auto h-8 w-52 rounded-full" />

            <Skeleton className="mx-auto h-16 w-full max-w-2xl rounded-2xl" />

            <Skeleton className="mx-auto h-5 w-full max-w-xl rounded-lg" />

            <div className="flex justify-center gap-3">
              <Skeleton className="h-12 w-40 rounded-xl" />
              <Skeleton className="h-12 w-40 rounded-xl" />
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="mb-6 space-y-2">
          <Skeleton className="h-4 w-32 rounded" />
          <Skeleton className="h-8 w-72 rounded" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map(
            (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-border/30"
              >
                <Skeleton className="h-52 w-full rounded-none" />

                <div className="space-y-4 p-5">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-6 w-4/5" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// EXPORT
// ============================================================

export default function AcademyPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'Academy page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AcademyContent />
    </ErrorBoundary>
  );
}