'use client';

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';


import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Filter,
  FileText,
  GraduationCap,
  Grid3X3,
  Lock,
  Search,
  Share2,
  Sparkles,
  Target,
  Trophy,
  Users,
  X,
  List,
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

import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

const ChoicesSelect = dynamic(
  () =>
    import('@/components/ui/choices-select').then(
      (mod) => mod.ChoicesSelect
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-11 w-full rounded-xl bg-muted/20 animate-pulse border border-border/40" />
    ),
  }
);

/* =========================================================
   TYPES
========================================================= */

interface Assessment {
  id: string;
  title: string;
  slug: string;
  description: string | null;

  assessment_type:
    | 'practice'
    | 'course'
    | 'professional'
    | 'certification';

  question_count: number;
  duration_minutes: number;
  passing_percentage: number;
  max_attempts: number;

  is_paid: boolean;
  price: number;
  currency: string;

  status: 'draft' | 'published' | 'archived';

  created_at: string;
  updated_at: string;

  attempt_count: number;
  completed_count: number;
  pass_count: number;
  avg_score: number;

  course_id: string | null;
  course_title: string | null;
  course_slug: string | null;
}

interface UserAttempt {
  id: string;
  exam_id: string;
  attempt_number: number;

  status:
    | 'in_progress'
    | 'submitted'
    | 'expired'
    | 'graded';

  started_at: string;
  submitted_at: string | null;

  result?: {
    percentage: number;
    passed: boolean;
  };
}

interface Stats {
  total: number;
  free: number;
  paid: number;
  practice: number;
  course: number;
  professional: number;
  certification: number;
}

/* =========================================================
   CONSTANTS
========================================================= */

const ITEMS_PER_PAGE = 12;

const ASSESSMENT_TYPES = [
  {
    value: 'all',
    label: 'All Assessments',
  },
  {
    value: 'practice',
    label: 'Practice',
  },
  {
    value: 'course',
    label: 'Course',
  },
  {
    value: 'professional',
    label: 'Professional',
  },
  {
    value: 'certification',
    label: 'Certification',
  },
];

const SORT_OPTIONS = [
  {
    value: 'newest',
    label: 'Newest',
  },
  {
    value: 'popular',
    label: 'Most Popular',
  },
  {
    value: 'highest_rated',
    label: 'Highest Score',
  },
  {
    value: 'easiest',
    label: 'Easiest',
  },
  {
    value: 'hardest',
    label: 'Hardest',
  },
];

const TYPE_CONFIG = {
  practice: {
    label: 'Practice',
    icon: Brain,
    color:
      'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    accent: 'from-blue-500/15 via-blue-500/5 to-transparent',
    description:
      'Build confidence and test your knowledge before the real assessment.',
  },

  course: {
    label: 'Course Assessment',
    icon: BookOpen,
    color:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    accent:
      'from-emerald-500/15 via-emerald-500/5 to-transparent',
    description:
      'Complete your learning journey and demonstrate what you have learned.',
  },

  professional: {
    label: 'Professional',
    icon: Trophy,
    color:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    accent:
      'from-amber-500/15 via-amber-500/5 to-transparent',
    description:
      'Validate practical AI skills and become opportunity-ready.',
  },

  certification: {
    label: 'Certification',
    icon: GraduationCap,
    color:
      'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    accent:
      'from-purple-500/15 via-purple-500/5 to-transparent',
    description:
      'Earn an official AI Seeker credential that demonstrates your skills.',
  },
};

/* =========================================================
   HELPERS
========================================================= */

function formatCurrency(
  amount: number,
  currency = 'USD'
): string {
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
}

/* =========================================================
   MAIN CONTENT
========================================================= */

function AssessmentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = useMemo(() => createClient(), []);

  const [assessments, setAssessments] = useState<Assessment[]>(
    []
  );

  const [userAttempts, setUserAttempts] = useState<UserAttempt[]>(
    []
  );

  const [stats, setStats] = useState<Stats | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState(
    searchParams?.get('q') || ''
  );

  const [selectedType, setSelectedType] = useState(
    searchParams?.get('type') || 'all'
  );

  const [sortBy, setSortBy] = useState(
    searchParams?.get('sort') || 'newest'
  );

  const initialPage = Number(
    searchParams?.get('page') || '1'
  );

  const [currentPage, setCurrentPage] = useState(
    Number.isFinite(initialPage) && initialPage > 0
      ? initialPage
      : 1
  );

  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const [showFilters, setShowFilters] = useState(false);

  const [viewMode, setViewMode] = useState<
    'grid' | 'list'
  >('grid');

  const [copiedId, setCopiedId] = useState<string | null>(
    null
  );

  const initialFetchRef = useRef(false);

  /* =========================================================
     FETCH ASSESSMENTS
  ========================================================= */

  const fetchAssessments = useCallback(async () => {
    setIsLoading(true);

    try {
      let query = supabase
        .from('academy_exams')
        .select(
          `
            *,
            academy_courses!left (
              id,
              title,
              slug
            ),
            academy_exam_attempts (
              id
            ),
            academy_assessment_results (
              percentage,
              passed
            )
          `,
          {
            count: 'exact',
          }
        )
        .eq('status', 'published');

      /* Search */

      if (searchQuery.trim()) {
        const escapedSearch = searchQuery
          .trim()
          .replace(/[%_]/g, '');

        query = query.or(
          `title.ilike.%${escapedSearch}%,description.ilike.%${escapedSearch}%`
        );
      }

      /* Type */

      if (selectedType !== 'all') {
        query = query.eq(
          'assessment_type',
          selectedType
        );
      }

      /* Sorting */

      switch (sortBy) {
        case 'popular':
          query = query.order('created_at', {
            ascending: false,
          });
          break;

        case 'highest_rated':
          query = query.order('passing_percentage', {
            ascending: false,
          });
          break;

        case 'easiest':
          query = query.order('passing_percentage', {
            ascending: true,
          });
          break;

        case 'hardest':
          query = query.order('passing_percentage', {
            ascending: false,
          });
          break;

        case 'newest':
        default:
          query = query.order('created_at', {
            ascending: false,
          });
          break;
      }

      /* Pagination */

      const from =
        (currentPage - 1) * ITEMS_PER_PAGE;

      const to =
        from + ITEMS_PER_PAGE - 1;

      query = query.range(from, to);

      const {
        data,
        error,
        count,
      } = await query;

      if (error) {
        throw error;
      }

      const transformed: Assessment[] =
        (data || []).map((item: any) => {
          const attempts =
            item.academy_exam_attempts || [];

          const results =
            item.academy_assessment_results || [];

          const passedResults = results.filter(
            (result: any) => result.passed === true
          );

          const avgScore =
            results.length > 0
              ? results.reduce(
                  (
                    total: number,
                    result: any
                  ) =>
                    total +
                    Number(
                      result.percentage || 0
                    ),
                  0
                ) / results.length
              : 0;

          const course =
            Array.isArray(item.academy_courses)
              ? item.academy_courses[0]
              : item.academy_courses;

          return {
            ...item,

            attempt_count: attempts.length,

            completed_count:
              results.length,

            pass_count:
              passedResults.length,

            avg_score:
              Math.round(avgScore),

            course_id:
              course?.id || null,

            course_title:
              course?.title || null,

            course_slug:
              course?.slug || null,
          };
        });

      setAssessments(transformed);

      // ✅ DEBUG: Log database results
      console.group('📚 [ASSESSMENTS LIST] DATABASE RESULTS');
      console.log('Total assessments:', transformed.length);
      transformed.forEach((assessment, index) => {
        console.log(`Assessment #${index + 1}`, {
          id: assessment.id,
          title: assessment.title,
          slug: assessment.slug,
        });
      });
      console.groupEnd();

      setTotalCount(count || 0);

      setTotalPages(
        Math.ceil(
          (count || 0) / ITEMS_PER_PAGE
        )
      );

      /* Stats for current result set */

      const total = transformed.length;

      const free = transformed.filter(
        (assessment) =>
          !assessment.is_paid ||
          Number(assessment.price) === 0
      ).length;

      const paid = total - free;

      setStats({
        total,
        free,
        paid,
        practice: transformed.filter(
          (a) =>
            a.assessment_type === 'practice'
        ).length,
        course: transformed.filter(
          (a) =>
            a.assessment_type === 'course'
        ).length,
        professional: transformed.filter(
          (a) =>
            a.assessment_type ===
            'professional'
        ).length,
        certification: transformed.filter(
          (a) =>
            a.assessment_type ===
            'certification'
        ).length,
      });

      /* User attempts */

      if (user && transformed.length > 0) {
        const assessmentIds =
          transformed.map(
            (assessment) => assessment.id
          );

        const {
          data: attemptsData,
          error: attemptsError,
        } = await supabase
          .from('academy_exam_attempts')
          .select(
            `
              *,
              academy_assessment_results!left (
                percentage,
                passed
              )
            `
          )
          .eq('user_id', user.id)
          .in('exam_id', assessmentIds);

        if (
          !attemptsError &&
          attemptsData
        ) {
          const normalizedAttempts =
            attemptsData.map(
              (attempt: any) => {
                const result =
                  Array.isArray(
                    attempt.academy_assessment_results
                  )
                    ? attempt
                        .academy_assessment_results[0]
                    : attempt.academy_assessment_results;

                return {
                  ...attempt,
                  result: result
                    ? {
                        percentage:
                          Number(
                            result.percentage || 0
                          ),
                        passed:
                          Boolean(
                            result.passed
                          ),
                      }
                    : undefined,
                };
              }
            );

          setUserAttempts(
            normalizedAttempts
          );
        }
      } else {
        setUserAttempts([]);
      }
    } catch (error) {
      console.error(
        'Error fetching assessments:',
        error
      );

      addError(
        'Failed to load assessments'
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    supabase,
    user,
    searchQuery,
    selectedType,
    sortBy,
    currentPage,
    addError,
  ]);

  /* =========================================================
     INITIAL / DATA FETCH
  ========================================================= */

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAssessments();
      initialFetchRef.current = true;
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchAssessments]);

  /* =========================================================
     URL
  ========================================================= */

  useEffect(() => {
    const params = new URLSearchParams();

    if (searchQuery) {
      params.set('q', searchQuery);
    }

    if (selectedType !== 'all') {
      params.set('type', selectedType);
    }

    if (sortBy !== 'newest') {
      params.set('sort', sortBy);
    }

    if (currentPage > 1) {
      params.set(
        'page',
        String(currentPage)
      );
    }

    const queryString =
      params.toString();

    const url =
      `/academy/assessments${
        queryString
          ? `?${queryString}`
          : ''
      }`;

    window.history.replaceState(
      {},
      '',
      url
    );
  }, [
    searchQuery,
    selectedType,
    sortBy,
    currentPage,
  ]);

  /* =========================================================
     RESET PAGE WHEN FILTER CHANGES
  ========================================================= */

  const previousFilters = useRef({
    searchQuery,
    selectedType,
    sortBy,
  });

  useEffect(() => {
    const previous =
      previousFilters.current;

    const changed =
      previous.searchQuery !== searchQuery ||
      previous.selectedType !==
        selectedType ||
      previous.sortBy !== sortBy;

    if (changed) {
      previousFilters.current = {
        searchQuery,
        selectedType,
        sortBy,
      };

      if (currentPage !== 1) {
        setCurrentPage(1);
      }
    }
  }, [
    searchQuery,
    selectedType,
    sortBy,
    currentPage,
  ]);

  /* =========================================================
     USER HELPERS
  ========================================================= */

  const getAssessmentAttempts = (
    assessmentId: string
  ) =>
    userAttempts.filter(
      (attempt) =>
        attempt.exam_id === assessmentId
    );

  const getUserBestScore = (
    assessmentId: string
  ) => {
    const attempts =
      getAssessmentAttempts(
        assessmentId
      ).filter(
        (attempt) =>
          attempt.result
      );

    if (!attempts.length) {
      return null;
    }

    return Math.max(
      ...attempts.map(
        (attempt) =>
          attempt.result?.percentage || 0
      )
    );
  };

  const getUserPassed = (
    assessmentId: string
  ) =>
    getAssessmentAttempts(
      assessmentId
    ).some(
      (attempt) =>
        attempt.result?.passed === true
    );

  const getUserAttemptsCount = (
    assessmentId: string
  ) =>
    getAssessmentAttempts(
      assessmentId
    ).length;

  /* =========================================================
     ACTIONS - ✅ FIXED: startAssessment uses slug with debug
  ========================================================= */

  const handleStartAssessment = (slug: string) => {
    console.group('🚀 [ASSESSMENT FLOW] START ASSESSMENT');
    console.log('📌 Received slug:', slug);
    console.log('📌 Slug type:', typeof slug);
    console.log('📌 Current pathname:', window.location.pathname);
    console.log('📌 Target URL:', `/academy/assessments/${slug}`);
    console.log('📌 Full target URL:', `${window.location.origin}/academy/assessments/${slug}`);
    console.trace('📍 handleStartAssessment called from');
    console.groupEnd();

    // Warning before navigation
    console.warn(
      '🚨🚨🚨 NAVIGATION ABOUT TO HAPPEN 🚨🚨🚨',
      {
        slug,
        destination: `/academy/assessments/${slug}`,
        currentUrl: window.location.href,
        timestamp: new Date().toISOString(),
      }
    );

    router.push(`/academy/assessments/${slug}`);
  };

  const copyLink = async (slug: string) => {
    try {
      const url =
        `${window.location.origin}` +
        `/academy/assessments/${slug}`;

      await navigator.clipboard.writeText(
        url
      );

      setCopiedId(slug);

      addSuccess(
        'Assessment link copied'
      );

      window.setTimeout(() => {
        setCopiedId(null);
      }, 2500);
    } catch {
      addError(
        'Unable to copy assessment link'
      );
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSortBy('newest');
    setCurrentPage(1);
  };

  /* =========================================================
     LOADING
  ========================================================= */

  if (isLoading) {
    return <AssessmentsSkeleton />;
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="min-h-screen bg-background">
      {/* =====================================================
          AMBIENT BACKGROUND
      ===================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[120px]" />

        <div className="absolute top-[35%] -left-40 h-[400px] w-[400px] rounded-full bg-blue-500/[0.05] blur-[110px]" />

        <div className="absolute bottom-[10%] -right-40 h-[450px] w-[450px] rounded-full bg-purple-500/[0.05] blur-[110px]" />
      </div>

      {/* =====================================================
          ACADEMY HERO
      ===================================================== */}

      <section className="relative overflow-hidden border-b border-border/40">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="py-10 md:py-14">
            <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:items-center">
              {/* Hero copy */}

              <div>
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="rounded-full border-primary/20 bg-primary/5 px-3 py-1.5 text-primary"
                  >
                    <Target className="mr-1.5 h-3.5 w-3.5" />
                    Academy Assessments
                  </Badge>

                  <Badge
                    variant="outline"
                    className="rounded-full border-border/40 bg-background/50 px-3 py-1.5 text-muted-foreground"
                  >
                    {totalCount} available
                  </Badge>
                </div>

                <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                  Prove what you{' '}
                  <span className="bg-gradient-to-r from-primary via-primary to-purple-500 bg-clip-text text-transparent">
                    know.
                  </span>
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                  Test your AI skills, identify your strengths,
                  improve your weaknesses, and become
                  opportunity-ready with AI Seeker Academy
                  assessments.
                </p>

                {/* Journey */}

                <div className="mt-7 flex flex-wrap items-center gap-2">
                  <JourneyStep
                    icon={BookOpen}
                    label="Learn"
                  />

                  <ArrowRight className="h-4 w-4 text-muted-foreground/40" />

                  <JourneyStep
                    icon={Brain}
                    label="Practice"
                  />

                  <ArrowRight className="h-4 w-4 text-muted-foreground/40" />

                  <JourneyStep
                    icon={Target}
                    label="Assess"
                    active
                  />

                  <ArrowRight className="h-4 w-4 text-muted-foreground/40" />

                  <JourneyStep
                    icon={Award}
                    label="Credential"
                  />
                </div>

                {/* CTA */}

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/academy/practice">
                    <Button
                      variant="outline"
                      className="h-11 rounded-xl gap-2"
                    >
                      <Brain className="h-4 w-4" />
                      Practice First
                    </Button>
                  </Link>

                  <Link href="/academy/courses">
                    <Button
                      variant="ghost"
                      className="h-11 rounded-xl gap-2"
                    >
                      Browse Courses
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Hero visual */}

              <div className="relative hidden lg:block">
                <div className="absolute inset-0 rounded-[2rem] bg-primary/10 blur-3xl" />

                <Card className="relative overflow-hidden rounded-[2rem] border-border/50 bg-card/70 p-6 shadow-2xl backdrop-blur-xl">
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-purple-500 to-blue-500" />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Your assessment journey
                      </p>

                      <h3 className="mt-1 text-xl font-bold">
                        Build proof of skill
                      </h3>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Award className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="mt-7 space-y-5">
                    <JourneyProgress
                      icon={BookOpen}
                      label="Learn the skill"
                      description="Build your foundation"
                      progress={100}
                      complete
                    />

                    <JourneyProgress
                      icon={Brain}
                      label="Practice"
                      description="Strengthen your knowledge"
                      progress={75}
                    />

                    <JourneyProgress
                      icon={Target}
                      label="Assessment"
                      description="Validate your ability"
                      progress={45}
                    />

                    <JourneyProgress
                      icon={Award}
                      label="Credential"
                      description="Show employers what you can do"
                      progress={0}
                    />
                  </div>
                </Card>
              </div>
            </div>

            {/* Stats */}

            {stats && (
              <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                <AcademyStat
                  icon={Target}
                  label="Assessments"
                  value={totalCount}
                />

                <AcademyStat
                  icon={Brain}
                  label="Practice"
                  value={stats.practice}
                />

                <AcademyStat
                  icon={BookOpen}
                  label="Course"
                  value={stats.course}
                />

                <AcademyStat
                  icon={Trophy}
                  label="Professional"
                  value={stats.professional}
                />

                <AcademyStat
                  icon={GraduationCap}
                  label="Certification"
                  value={stats.certification}
                />

                <AcademyStat
                  icon={CheckCircle2}
                  label="Free"
                  value={stats.free}
                />

                <AcademyStat
                  icon={Lock}
                  label="Premium"
                  value={stats.paid}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          SEARCH / FILTER BAR
      ===================================================== */}

      <section className="sticky top-16 z-30 border-b border-border/40 bg-background/85 backdrop-blur-xl">
        <div className="container mx-auto max-w-7xl px-4 py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search */}

            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(
                    event.target.value
                  )
                }
                placeholder="Search assessments..."
                className="h-11 rounded-xl border-border/40 bg-background/60 pl-11 pr-10"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() =>
                    setSearchQuery('')
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filters */}

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() =>
                  setShowFilters(
                    (value) => !value
                  )
                }
                className={cn(
                  'h-11 rounded-xl gap-2 border-border/40',
                  showFilters &&
                    'border-primary/30 bg-primary/5 text-primary'
                )}
              >
                <Filter className="h-4 w-4" />

                <span className="hidden sm:inline">
                  Filters
                </span>

                {selectedType !== 'all' && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 text-[10px] text-primary">
                    1
                  </span>
                )}
              </Button>

              <div className="w-[155px]">
                <ChoicesSelect
                  value={sortBy}
                  onChange={setSortBy}
                  options={SORT_OPTIONS}
                  placeholder="Sort"
                  className="h-11"
                />
              </div>

              <div className="flex rounded-xl border border-border/40 bg-background/60 p-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setViewMode('grid')
                  }
                  className={cn(
                    'rounded-lg p-2 transition-all',
                    viewMode === 'grid'
                      ? 'bg-primary text-primary-foreground shadow'
                      : 'text-muted-foreground hover:bg-muted/50'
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
                    'rounded-lg p-2 transition-all',
                    viewMode === 'list'
                      ? 'bg-primary text-primary-foreground shadow'
                      : 'text-muted-foreground hover:bg-muted/50'
                  )}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 border-t border-border/30 pt-4">
              <div className="flex flex-wrap gap-2">
                {ASSESSMENT_TYPES.map(
                  (type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() =>
                        setSelectedType(
                          type.value
                        )
                      }
                      className={cn(
                        'rounded-full border px-4 py-2 text-xs font-medium transition-all',
                        selectedType ===
                          type.value
                          ? 'border-primary bg-primary text-primary-foreground shadow-md'
                          : 'border-border/40 bg-background/50 text-muted-foreground hover:border-primary/30 hover:text-foreground'
                      )}
                    >
                      {type.label}
                    </button>
                  )
                )}

                {(selectedType !== 'all' ||
                  searchQuery) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="rounded-full text-xs text-muted-foreground"
                  >
                    Clear all
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          CONTENT
      ===================================================== */}

      <main className="container mx-auto max-w-7xl px-4 py-8 md:py-10">
        {/* Heading */}

        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />

              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Assess your skills
              </p>
            </div>

            <h2 className="mt-1 text-2xl font-bold tracking-tight">
              Find your next assessment
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {totalCount > 0
                ? `Showing ${assessments.length} of ${totalCount} assessments`
                : 'No assessments available'}
            </p>
          </div>

          {(selectedType !== 'all' ||
            searchQuery) && (
            <div className="flex flex-wrap gap-2">
              {selectedType !==
                'all' && (
                <Badge
                  variant="outline"
                  className="rounded-full border-primary/20 bg-primary/5 text-primary"
                >
                  {
                    ASSESSMENT_TYPES.find(
                      (type) =>
                        type.value ===
                        selectedType
                    )?.label
                  }
                </Badge>
              )}

              {searchQuery && (
                <Badge
                  variant="outline"
                  className="max-w-[240px] truncate rounded-full border-primary/20 bg-primary/5 text-primary"
                >
                  "{searchQuery}"
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* ===================================================
            CARDS - ✅ FIXED: onStart passes slug with debug
        =================================================== */}

        {assessments.length > 0 ? (
          <>
            <div
              className={cn(
                viewMode === 'grid'
                  ? 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3'
                  : 'space-y-4'
              )}
            >
              {assessments.map(
                (assessment) => (
                  <AssessmentCard
                    key={assessment.id}
                    assessment={assessment}
                    userScore={getUserBestScore(
                      assessment.id
                    )}
                    userPassed={getUserPassed(
                      assessment.id
                    )}
                    userAttempts={getUserAttemptsCount(
                      assessment.id
                    )}
                    onStart={
                      handleStartAssessment
                    }
                    onCopyLink={copyLink}
                    copiedId={copiedId}
                    viewMode={viewMode}
                  />
                )
              )}
            </div>

            {/* Pagination */}

            {totalPages > 1 && (
              <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/30 pt-6 sm:flex-row">
                <p className="text-sm text-muted-foreground">
                  Page{' '}
                  <span className="font-medium text-foreground">
                    {currentPage}
                  </span>{' '}
                  of {totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={
                      currentPage === 1
                    }
                    onClick={() =>
                      setCurrentPage(
                        (page) =>
                          Math.max(
                            1,
                            page - 1
                          )
                      )
                    }
                    className="rounded-xl gap-1.5"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  <div className="hidden items-center gap-1 sm:flex">
                    {Array.from(
                      {
                        length: Math.min(
                          5,
                          totalPages
                        ),
                      },
                      (_, index) => {
                        let page =
                          index + 1;

                        if (
                          totalPages > 5
                        ) {
                          if (
                            currentPage <=
                            3
                          ) {
                            page =
                              index + 1;
                          } else if (
                            currentPage >=
                            totalPages - 2
                          ) {
                            page =
                              totalPages -
                              4 +
                              index;
                          } else {
                            page =
                              currentPage -
                              2 +
                              index;
                          }
                        }

                        return (
                          <Button
                            key={page}
                            size="sm"
                            variant={
                              currentPage ===
                              page
                                ? 'default'
                                : 'outline'
                            }
                            onClick={() =>
                              setCurrentPage(
                                page
                              )
                            }
                            className="h-9 w-9 rounded-xl p-0"
                          >
                            {page}
                          </Button>
                        );
                      }
                    )}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={
                      currentPage ===
                      totalPages
                    }
                    onClick={() =>
                      setCurrentPage(
                        (page) =>
                          Math.min(
                            totalPages,
                            page + 1
                          )
                      )
                    }
                    className="rounded-xl gap-1.5"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            selectedType={selectedType}
            onClear={clearFilters}
          />
        )}
      </main>
    </div>
  );
}

/* =========================================================
   JOURNEY STEP
========================================================= */

function JourneyStep({
  icon: Icon,
  label,
  active = false,
}: {
  icon: any;
  label: string;
  active?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium',
        active
          ? 'border-primary/30 bg-primary/10 text-primary'
          : 'border-border/40 bg-background/50 text-muted-foreground'
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </div>
  );
}

/* =========================================================
   JOURNEY PROGRESS
========================================================= */

function JourneyProgress({
  icon: Icon,
  label,
  description,
  progress,
  complete = false,
}: {
  icon: any;
  label: string;
  description: string;
  progress: number;
  complete?: boolean;
}) {
  return (
    <div className="flex gap-3">
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
          complete
            ? 'bg-emerald-500/10 text-emerald-500'
            : 'bg-primary/10 text-primary'
        )}
      >
        {complete ? (
          <Check className="h-4 w-4" />
        ) : (
          <Icon className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">
              {label}
            </p>

            <p className="text-xs text-muted-foreground">
              {description}
            </p>
          </div>

          <span className="text-xs font-medium text-muted-foreground">
            {progress}%
          </span>
        </div>

        <Progress
          value={progress}
          className="mt-2 h-1.5"
        />
      </div>
    </div>
  );
}

/* =========================================================
   STAT
========================================================= */

function AcademyStat({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card/50 px-3.5 py-3 backdrop-blur-sm">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0">
        <p className="text-base font-bold leading-none">
          {value}
        </p>

        <p className="mt-1 truncate text-[10px] text-muted-foreground">
          {label}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   ASSESSMENT CARD - ✅ FIXED: onStart receives slug with debug
========================================================= */

function AssessmentCard({
  assessment,
  userScore,
  userPassed,
  userAttempts,
  onStart,
  onCopyLink,
  copiedId,
  viewMode,
}: {
  assessment: Assessment;
  userScore: number | null;
  userPassed: boolean;
  userAttempts: number;
  onStart: (slug: string) => void;
  onCopyLink: (slug: string) => void;
  copiedId: string | null;
  viewMode: 'grid' | 'list';
}) {
  const config =
    TYPE_CONFIG[
      assessment.assessment_type
    ] || TYPE_CONFIG.practice;

  const TypeIcon = config.icon;

  const isPaid =
    assessment.is_paid &&
    Number(assessment.price) > 0;

  const hasScore =
    userScore !== null;

  /* =======================================================
     LIST
  ======================================================= */

  if (viewMode === 'list') {
    return (
      <Card className="group overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl transition-all hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5">
        <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center">
          <div
            className={cn(
              'hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br md:flex',
              config.accent
            )}
          >
            <TypeIcon className="h-7 w-7 text-primary" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <TypeBadge
                assessmentType={
                  assessment.assessment_type
                }
              />

              {isPaid && (
                <Badge className="rounded-full border-0 bg-amber-500/10 text-[10px] text-amber-600 dark:text-amber-400">
                  {formatCurrency(
                    assessment.price,
                    assessment.currency
                  )}
                </Badge>
              )}

              {userPassed && (
                <Badge className="rounded-full border-0 bg-emerald-500/10 text-[10px] text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  Passed
                </Badge>
              )}
            </div>

            <Link
              href={`/academy/assessments/${assessment.slug}`}
            >
              <h3 className="mt-2 truncate text-lg font-bold transition-colors group-hover:text-primary">
                {assessment.title}
              </h3>
            </Link>

            <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
              {assessment.description ||
                config.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <MetaItem
                icon={FileText}
                text={`${assessment.question_count} questions`}
              />

              <MetaItem
                icon={Clock}
                text={`${assessment.duration_minutes} min`}
              />

              <MetaItem
                icon={Target}
                text={`${assessment.passing_percentage}% to pass`}
              />

              <MetaItem
                icon={Users}
                text={`${assessment.attempt_count} attempts`}
              />

              {hasScore && (
                <span
                  className={cn(
                    'font-medium',
                    userScore! >=
                      assessment.passing_percentage
                      ? 'text-emerald-500'
                      : 'text-amber-500'
                  )}
                >
                  Your best: {userScore}%
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* ✅ FIXED: Pass slug instead of id with debug */}
            <Button
              onClick={() => {
                console.group('🖱️ [ASSESSMENT BUTTON] CLICKED');
                console.log('📋 Assessment object:', assessment);
                console.log('🆔 Assessment ID:', assessment.id);
                console.log('📝 Assessment title:', assessment.title);
                console.log('🔗 Assessment slug:', assessment.slug);
                console.log('🌐 Expected URL:', `/academy/assessments/${assessment.slug}`);
                console.trace('📍 Button click stack');
                console.groupEnd();

                onStart(assessment.slug);
              }}
              className="h-10 rounded-xl gap-2"
            >
              {userPassed
                ? 'Review'
                : userAttempts > 0
                  ? 'Continue'
                  : 'Start'}
              <ArrowRight className="h-4 w-4" />
            </Button>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      onCopyLink(
                        assessment.slug
                      )
                    }
                    className="h-10 w-10 rounded-xl"
                  >
                    {copiedId ===
                    assessment.slug ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Share2 className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>

                <TooltipContent>
                  {copiedId ===
                  assessment.slug
                    ? 'Copied'
                    : 'Share assessment'}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </Card>
    );
  }

  /* =======================================================
     GRID
  ======================================================= */

  return (
    <Card className="group relative overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5">
      {/* Top accent */}

      <div
        className={cn(
          'absolute inset-x-0 top-0 h-28 bg-gradient-to-b opacity-70',
          config.accent
        )}
      />

      <div className="relative p-5">
        {/* Header */}

        <div className="flex items-start justify-between gap-3">
          <div
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-2xl border',
              config.color
            )}
          >
            <TypeIcon className="h-5 w-5" />
          </div>

          <div className="flex flex-wrap justify-end gap-1.5">
            {isPaid && (
              <Badge className="rounded-full border-0 bg-amber-500/10 text-[10px] text-amber-600 dark:text-amber-400">
                {formatCurrency(
                  assessment.price,
                  assessment.currency
                )}
              </Badge>
            )}

            {userPassed && (
              <Badge className="rounded-full border-0 bg-emerald-500/10 text-[10px] text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Passed
              </Badge>
            )}
          </div>
        </div>

        {/* Type */}

        <div className="mt-5">
          <TypeBadge
            assessmentType={
              assessment.assessment_type
            }
          />
        </div>

        {/* Title */}

        <Link
          href={`/academy/assessments/${assessment.slug}`}
        >
          <h3 className="mt-3 line-clamp-2 min-h-[3.5rem] text-lg font-bold leading-7 transition-colors group-hover:text-primary">
            {assessment.title}
          </h3>
        </Link>

        {/* Description */}

        <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-muted-foreground">
          {assessment.description ||
            config.description}
        </p>

        {/* Course */}

        {assessment.course_title && (
          <Link
            href={`/academy/courses/${assessment.course_slug}`}
            className="mt-4 flex items-center gap-2 rounded-xl border border-border/30 bg-background/40 px-3 py-2 text-xs transition-colors hover:border-primary/20 hover:text-primary"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0" />

            <span className="truncate">
              {assessment.course_title}
            </span>
          </Link>
        )}

        {/* Metadata */}

        <div className="mt-5 grid grid-cols-2 gap-2 border-y border-border/30 py-4">
          <MetaItem
            icon={FileText}
            text={`${assessment.question_count} questions`}
          />

          <MetaItem
            icon={Clock}
            text={`${assessment.duration_minutes} min`}
          />

          <MetaItem
            icon={Target}
            text={`${assessment.passing_percentage}% pass`}
          />

          <MetaItem
            icon={Users}
            text={`${assessment.attempt_count} attempts`}
          />
        </div>

        {/* User score */}

        {hasScore ? (
          <div className="mt-4 rounded-xl border border-border/30 bg-background/40 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Your best score
              </span>

              <span
                className={cn(
                  'text-sm font-bold',
                  userScore! >=
                    assessment.passing_percentage
                    ? 'text-emerald-500'
                    : 'text-amber-500'
                )}
              >
                {userScore}%
              </span>
            </div>

            <Progress
              value={userScore}
              className="mt-2 h-1.5"
            />

            {userPassed && (
              <div className="mt-2 flex items-center gap-1.5 text-[10px] font-medium text-emerald-500">
                <CheckCircle2 className="h-3 w-3" />
                You passed this assessment
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />

            {userAttempts > 0
              ? `${userAttempts} previous attempt${userAttempts > 1 ? 's' : ''}`
              : 'Ready when you are'}
          </div>
        )}

        {/* Actions - ✅ FIXED: Pass slug instead of id with debug */}

        <div className="mt-5 flex gap-2">
          <Button
            onClick={() => {
              console.group('🖱️ [ASSESSMENT BUTTON] CLICKED');
              console.log('📋 Assessment object:', assessment);
              console.log('🆔 Assessment ID:', assessment.id);
              console.log('📝 Assessment title:', assessment.title);
              console.log('🔗 Assessment slug:', assessment.slug);
              console.log('🌐 Expected URL:', `/academy/assessments/${assessment.slug}`);
              console.trace('📍 Button click stack');
              console.groupEnd();

              onStart(assessment.slug);
            }}
            className={cn(
              'h-10 flex-1 rounded-xl gap-2 font-semibold',
              userPassed &&
                'bg-emerald-600 hover:bg-emerald-600'
            )}
          >
            {userPassed
              ? 'Review Assessment'
              : userAttempts > 0
                ? 'Continue Assessment'
                : 'Start Assessment'}

            <ArrowRight className="h-4 w-4" />
          </Button>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    onCopyLink(
                      assessment.slug
                    )
                  }
                  className="h-10 w-10 shrink-0 rounded-xl"
                >
                  {copiedId ===
                  assessment.slug ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Share2 className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>

              <TooltipContent>
                {copiedId ===
                assessment.slug
                  ? 'Copied'
                  : 'Share'}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </Card>
  );
}

/* =========================================================
   TYPE BADGE
========================================================= */

function TypeBadge({
  assessmentType,
}: {
  assessmentType: Assessment['assessment_type'];
}) {
  const config =
    TYPE_CONFIG[assessmentType] ||
    TYPE_CONFIG.practice;

  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        'rounded-full border px-2.5 py-1 text-[10px] font-semibold',
        config.color
      )}
    >
      <Icon className="mr-1.5 h-3 w-3" />
      {config.label}
    </Badge>
  );
}

/* =========================================================
   META ITEM
========================================================= */

function MetaItem({
  icon: Icon,
  text,
}: {
  icon: any;
  text: string;
}) {
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">
        {text}
      </span>
    </span>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  searchQuery,
  selectedType,
  onClear,
}: {
  searchQuery: string;
  selectedType: string;
  onClear: () => void;
}) {
  const hasFilters =
    Boolean(searchQuery) ||
    selectedType !== 'all';

  return (
    <Card className="rounded-3xl border-border/40 bg-card/50 px-6 py-20 text-center backdrop-blur-xl">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-primary/10 bg-primary/5">
          <Target className="h-9 w-9 text-primary/40" />
        </div>

        <h3 className="mt-6 text-xl font-bold">
          No assessments found
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {hasFilters
            ? 'We could not find assessments matching your current search or filters.'
            : 'There are no published assessments available yet. Check back soon.'}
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
    </Card>
  );
}

/* =========================================================
   SKELETON
========================================================= */

function AssessmentsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <section className="border-b border-border/40">
        <div className="container mx-auto max-w-7xl px-4 py-12">
          <div className="max-w-2xl space-y-4">
            <Skeleton className="h-7 w-40 rounded-full" />
            <Skeleton className="h-12 w-[80%] rounded-xl" />
            <Skeleton className="h-5 w-full max-w-xl rounded-lg" />
            <Skeleton className="h-5 w-[70%] max-w-xl rounded-lg" />
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {Array.from({
              length: 7,
            }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-16 rounded-2xl"
              />
            ))}
          </div>
        </div>
      </section>

      <div className="border-b border-border/40">
        <div className="container mx-auto max-w-7xl px-4 py-4">
          <div className="flex gap-3">
            <Skeleton className="h-11 flex-1 rounded-xl" />
            <Skeleton className="h-11 w-28 rounded-xl" />
            <Skeleton className="h-11 w-32 rounded-xl" />
          </div>
        </div>
      </div>

      <main className="container mx-auto max-w-7xl px-4 py-10">
        <div className="mb-7 space-y-2">
          <Skeleton className="h-4 w-32 rounded" />
          <Skeleton className="h-8 w-64 rounded-lg" />
          <Skeleton className="h-4 w-80 rounded" />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({
            length: 6,
          }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-[430px] rounded-2xl"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

/* =========================================================
   EXPORT
========================================================= */

export default function AssessmentsPage() {
  return (
    <Suspense
      fallback={<AssessmentsSkeleton />}
    >
      <ErrorBoundary
        variant="hero"
        showReport
        onError={(error) => {
          console.error(
            'Assessments page error:',
            error
          );
        }}
        onReset={() => {
          window.location.reload();
        }}
      >
        
<ComingSoonWrapper pageKey="academy_assessments">
        <AssessmentsContent />
      </ComingSoonWrapper>
      </ErrorBoundary>
    </Suspense>
  );
}
