'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';

import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Crown,
  GraduationCap,
  Lock,
  Medal,
  Play,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Wallet,
  XCircle,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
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

// ============================================================
// TYPES
// ============================================================

interface Course {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  thumbnail_url: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  is_free: boolean;
  is_featured: boolean;
  estimated_duration: number;
  lessons_count: number;
  enrolled_count: number;
  rating: number;
  price: number;
  currency: string;
}

interface Enrollment {
  id: string;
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

interface CourseProgress {
  course_id: string;
  total_lessons: number;
  completed_lessons: number;
  progress: number;
  status: string;
}

interface Assessment {
  id: string;
  title: string;
  slug: string;
  assessment_type:
    | 'practice'
    | 'course'
    | 'professional'
    | 'certification';
  passing_percentage: number;
  is_paid: boolean;
  price: number;
  currency: string;
}

interface AssessmentAttempt {
  id: string;
  exam_id: string;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded';
  result?: {
    percentage: number;
    passed: boolean;
  };
  payment_status?: string;
}

interface Credential {
  id: string;
  credential_number: string;
  title: string;
  issued_at: string;
  status: 'active' | 'revoked' | 'expired';
}

interface Skill {
  id: string;
  name: string;
  score: number;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  verification_status: 'unverified' | 'verified' | 'certified';
}

interface Purchase {
  id: string;
  product_id: string;
  amount: number;
  currency: string;
  status:
    | 'pending'
    | 'completed'
    | 'failed'
    | 'refunded'
    | 'disputed';
  created_at: string;
  product_type?: 'course' | 'exam' | 'subscription_plan' | 'bundle';
}

interface Subscription {
  id: string;
  subscription_plan_id: string;
  status: 'active' | 'cancelled' | 'expired' | 'past_due' | 'paused';
  started_at: string;
  expires_at: string | null;
  assessments_used_this_month: number;
  assessments_limit: number;
  plan_name?: string;
}

interface Stats {
  total_courses: number;
  total_enrollments: number;
  active_enrollments: number;
  completed_courses: number;
  total_credentials: number;
  total_assessments: number;
  passed_assessments: number;
  avg_score: number;
  total_practice_sessions: number;
  avg_practice_score: number;
  total_spent: number;
  total_purchases: number;
  has_active_subscription: boolean;
  subscription_status: string | null;
  subscription_attempts_remaining: number;
  subscription_attempts_limit: number;
}

// ============================================================
// HELPERS
// ============================================================

const formatCurrency = (
  amount: number,
  currency = 'USD',
): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (value: string) => {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const difficultyConfig = {
  beginner: {
    label: 'Beginner',
    className:
      'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  },
  intermediate: {
    label: 'Intermediate',
    className:
      'bg-amber-500/10 text-amber-600 border-amber-500/20',
  },
  advanced: {
    label: 'Advanced',
    className:
      'bg-rose-500/10 text-rose-600 border-rose-500/20',
  },
  expert: {
    label: 'Expert',
    className:
      'bg-purple-500/10 text-purple-600 border-purple-500/20',
  },
};

// ============================================================
// MAIN
// ============================================================

function AcademyDashboardContent() {
  const { user } = useAuth();
  const { addError } = useToast();

  const supabase = useMemo(() => createClient(), []);

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courseProgress, setCourseProgress] = useState<CourseProgress[]>(
    [],
  );
  const [courseDetails, setCourseDetails] = useState<
    Record<string, Course>
  >({});
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [assessmentAttempts, setAssessmentAttempts] = useState<
    AssessmentAttempt[]
  >([]);
  const [assessments, setAssessments] = useState<
    Record<string, Assessment>
  >({});
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [subscription, setSubscription] =
    useState<Subscription | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [showPurchaseHistory, setShowPurchaseHistory] =
    useState(false);

  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  // ============================================================
  // DATA
  // ============================================================

  const fetchDashboardData = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      // --------------------------------------------------------
      // ENROLLMENTS
      // --------------------------------------------------------

      const {
        data: enrollmentData,
        error: enrollmentError,
      } = await supabase
        .from('academy_course_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .order('enrolled_at', { ascending: false });

      if (enrollmentError) throw enrollmentError;

      const loadedEnrollments =
        (enrollmentData || []) as Enrollment[];

      if (!mounted.current) return;

      setEnrollments(loadedEnrollments);

      // --------------------------------------------------------
      // COURSES
      // --------------------------------------------------------

      const courseIds = loadedEnrollments.map(
        (item) => item.course_id,
      );

      let loadedCourses: Course[] = [];

      if (courseIds.length > 0) {
        const { data } = await supabase
          .from('academy_courses')
          .select('*')
          .in('id', courseIds);

        loadedCourses = (data || []) as Course[];

        if (mounted.current) {
          const map: Record<string, Course> = {};

          loadedCourses.forEach((course) => {
            map[course.id] = course;
          });

          setCourseDetails(map);
        }
      }

      // --------------------------------------------------------
      // MODULES / LESSONS / PROGRESS
      // --------------------------------------------------------

      if (courseIds.length > 0) {
        const { data: modules } = await supabase
          .from('academy_modules')
          .select('id, course_id')
          .in('course_id', courseIds);

        const moduleIds = (modules || []).map(
          (module) => module.id,
        );

        const { data: lessons } =
          moduleIds.length > 0
            ? await supabase
                .from('academy_lessons')
                .select('id, module_id')
                .in('module_id', moduleIds)
            : { data: [] };

        const { data: progressData } = await supabase
          .from('academy_lesson_progress')
          .select('lesson_id, is_completed')
          .eq('user_id', user.id);

        const moduleCourseMap: Record<string, string> = {};

        (modules || []).forEach((module) => {
          moduleCourseMap[module.id] = module.course_id;
        });

        const lessonCourseMap: Record<string, string> = {};

        (lessons || []).forEach((lesson) => {
          const courseId = moduleCourseMap[lesson.module_id];

          if (courseId) {
            lessonCourseMap[lesson.id] = courseId;
          }
        });

        const progressMap: Record<
          string,
          { total: number; completed: number }
        > = {};

        courseIds.forEach((id) => {
          progressMap[id] = {
            total: 0,
            completed: 0,
          };
        });

        (lessons || []).forEach((lesson) => {
          const courseId =
            lessonCourseMap[lesson.id];

          if (courseId) {
            progressMap[courseId].total += 1;
          }
        });

        (progressData || []).forEach((item) => {
          if (!item.is_completed) return;

          const courseId =
            lessonCourseMap[item.lesson_id];

          if (courseId) {
            progressMap[courseId].completed += 1;
          }
        });

        const progressList: CourseProgress[] =
          courseIds.map((courseId) => {
            const current =
              progressMap[courseId] || {
                total: 0,
                completed: 0,
              };

            return {
              course_id: courseId,
              total_lessons: current.total,
              completed_lessons: current.completed,
              progress:
                current.total > 0
                  ? Math.round(
                      (current.completed /
                        current.total) *
                        100,
                    )
                  : 0,
              status:
                loadedEnrollments.find(
                  (item) =>
                    item.course_id === courseId,
                )?.status || 'active',
            };
          });

        if (mounted.current) {
          setCourseProgress(progressList);
        }
      }

      // --------------------------------------------------------
      // CREDENTIALS
      // --------------------------------------------------------

      const { data: credentialData } =
        await supabase
          .from('academy_credentials')
          .select('*')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .order('issued_at', {
            ascending: false,
          });

      if (mounted.current) {
        setCredentials(
          (credentialData || []) as Credential[],
        );
      }

      // --------------------------------------------------------
      // SKILLS
      // --------------------------------------------------------

      const { data: skillData } = await supabase
        .from('academy_user_skills')
        .select(`
          *,
          academy_skills!skill_id (
            name
          )
        `)
        .eq('user_id', user.id)
        .order('score', { ascending: false });

      if (mounted.current) {
        setSkills(
          (skillData || []).map((item: any) => ({
            id: item.id,
            name:
              item.academy_skills?.name ||
              'Unknown Skill',
            score: item.score || 0,
            level: item.level || 'beginner',
            verification_status:
              item.verification_status ||
              'unverified',
          })),
        );
      }

      // --------------------------------------------------------
      // ASSESSMENTS
      // --------------------------------------------------------

      const { data: attemptsData } =
        await supabase
          .from('academy_exam_attempts')
          .select(`
            *,
            academy_assessment_results!left (
              percentage,
              passed
            )
          `)
          .eq('user_id', user.id)
          .order('started_at', {
            ascending: false,
          });

      const loadedAttempts: AssessmentAttempt[] =
        (attemptsData || []).map((item: any) => ({
          ...item,
          result:
            item.academy_assessment_results ||
            undefined,
        }));

      if (mounted.current) {
        setAssessmentAttempts(loadedAttempts);
      }

      const examIds = [
        ...new Set(
          loadedAttempts
            .map((item) => item.exam_id)
            .filter(Boolean),
        ),
      ];

      if (examIds.length > 0) {
        const { data: examData } =
          await supabase
            .from('academy_exams')
            .select(
              'id,title,slug,assessment_type,passing_percentage,is_paid,price,currency',
            )
            .in('id', examIds);

        if (mounted.current) {
          const examMap: Record<
            string,
            Assessment
          > = {};

          (examData || []).forEach(
            (exam: Assessment) => {
              examMap[exam.id] = exam;
            },
          );

          setAssessments(examMap);
        }
      }

      // --------------------------------------------------------
      // PURCHASES
      // --------------------------------------------------------

      const { data: purchaseData } =
        await supabase
          .from('academy_purchases')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', {
            ascending: false,
          });

      const loadedPurchases =
        (purchaseData || []) as Purchase[];

      if (mounted.current) {
        setPurchases(loadedPurchases);
      }

      // --------------------------------------------------------
      // SUBSCRIPTION
      // --------------------------------------------------------

      const { data: subscriptionData } =
        await supabase
          .from('academy_subscriptions')
          .select(`
            *,
            academy_subscription_plans!subscription_plan_id (
              name
            )
          `)
          .eq('user_id', user.id)
          .eq('status', 'active')
          .maybeSingle();

      if (mounted.current) {
        setSubscription(
          subscriptionData
            ? {
                ...subscriptionData,
                plan_name:
                  subscriptionData
                    .academy_subscription_plans
                    ?.name || 'Premium',
              }
            : null,
        );
      }

      // --------------------------------------------------------
      // STATS
      // --------------------------------------------------------

      const completedCourses =
        loadedEnrollments.filter(
          (item) => item.status === 'completed',
        ).length;

      const activeCourses =
        loadedEnrollments.filter(
          (item) => item.status === 'active',
        ).length;

      const passedAssessments =
        loadedAttempts.filter(
          (item) => item.result?.passed,
        ).length;

      const scores = loadedAttempts
        .map((item) => item.result?.percentage)
        .filter(
          (score): score is number =>
            typeof score === 'number',
        );

      const averageScore =
        scores.length > 0
          ? Math.round(
              scores.reduce(
                (sum, score) => sum + score,
                0,
              ) / scores.length,
            )
          : 0;

      const totalSpent =
        loadedPurchases.reduce(
          (sum, item) =>
            sum +
            (item.status === 'completed'
              ? item.amount || 0
              : 0),
          0,
        );

      if (mounted.current) {
        setStats({
          total_courses: courseIds.length,
          total_enrollments:
            loadedEnrollments.length,
          active_enrollments: activeCourses,
          completed_courses: completedCourses,
          total_credentials:
            credentialData?.length || 0,
          total_assessments:
            loadedAttempts.length,
          passed_assessments:
            passedAssessments,
          avg_score: averageScore,
          total_practice_sessions: 0,
          avg_practice_score: 0,
          total_spent: totalSpent,
          total_purchases:
            loadedPurchases.length,
          has_active_subscription:
            !!subscriptionData,
          subscription_status:
            subscriptionData?.status || null,
          subscription_attempts_remaining:
            subscriptionData
              ? Math.max(
                  0,
                  subscriptionData.assessments_limit -
                    subscriptionData.assessments_used_this_month,
                )
              : 0,
          subscription_attempts_limit:
            subscriptionData?.assessments_limit ||
            0,
        });
      }
    } catch (error) {
      console.error(
        'Academy dashboard error:',
        error,
      );

      if (mounted.current) {
        addError(
          'Failed to load academy dashboard',
        );
      }
    } finally {
      if (mounted.current) {
        setIsLoading(false);
      }
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    if (!user) return;

    void fetchDashboardData();
  }, [user, fetchDashboardData]);

  // ============================================================
  // DERIVED DATA
  // ============================================================

  const enrolledCourses = useMemo(
    () =>
      enrollments
        .map((enrollment) => ({
          enrollment,
          course:
            courseDetails[enrollment.course_id],
          progress: courseProgress.find(
            (item) =>
              item.course_id ===
              enrollment.course_id,
          ),
        }))
        .filter(
          (
            item,
          ): item is {
            enrollment: Enrollment;
            course: Course;
            progress: CourseProgress | undefined;
          } => !!item.course,
        ),
    [enrollments, courseDetails, courseProgress],
  );

  const currentCourse = useMemo(() => {
    return (
      enrolledCourses.find(
        (item) =>
          item.enrollment.status === 'active' &&
          (item.progress?.progress || 0) < 100,
      ) ||
      enrolledCourses.find(
        (item) =>
          item.enrollment.status === 'active',
      ) ||
      enrolledCourses[0]
    );
  }, [enrolledCourses]);

  const overallProgress = useMemo(() => {
    if (!enrolledCourses.length) return 0;

    const values = enrolledCourses.map(
      (item) => item.progress?.progress || 0,
    );

    return Math.round(
      values.reduce(
        (sum, value) => sum + value,
        0,
      ) / values.length,
    );
  }, [enrolledCourses]);

  const passRate =
    stats && stats.total_assessments > 0
      ? Math.round(
          (stats.passed_assessments /
            stats.total_assessments) *
            100,
        )
      : 0;

  // ============================================================
  // LOADING
  // ============================================================

  if (isLoading) {
    return <AcademyDashboardSkeleton />;
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <main className="min-h-screen bg-background">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-1/2 -right-32 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl" />
        <div className="absolute bottom-0 -left-32 h-96 w-96 rounded-full bg-purple-500/5 blur-3xl" />
      </div>

      {/* ======================================================
          HEADER
      ====================================================== */}

      <section className="border-b border-border/40">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  <GraduationCap className="h-4 w-4 text-primary" />
                </div>

                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  AI Seeker Academy
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                My Learning Dashboard
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                Learn. Practice. Get certified. Get hired.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link href="/academy/assessments">
                <Button
                  variant="outline"
                  className="rounded-xl"
                >
                  <Target className="mr-2 h-4 w-4" />
                  Assessments
                </Button>
              </Link>

              <Link href="/academy/courses">
                <Button className="rounded-xl">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Browse Courses
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* ====================================================
            HERO LEARNING AREA
        ==================================================== */}

        <section className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
          {/* Current course */}
          <Card className="overflow-hidden rounded-3xl border-border/40 bg-card/70 shadow-sm">
            {currentCourse ? (
              <div className="grid md:grid-cols-[240px_1fr]">
                <div className="relative min-h-48 bg-muted">
                  {currentCourse.course
                    .thumbnail_url ? (
                    <Image
                      src={
                        currentCourse.course
                          .thumbnail_url
                      }
                      alt={
                        currentCourse.course.title
                      }
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-full min-h-48 items-center justify-center bg-gradient-to-br from-primary/15 via-primary/5 to-background">
                      <BookOpen className="h-16 w-16 text-primary/30" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                  <Badge className="absolute bottom-3 left-3 border-0 bg-black/60 text-white backdrop-blur-md">
                    {difficultyConfig[
                      currentCourse.course
                        .difficulty
                    ].label}
                  </Badge>
                </div>

                <div className="flex flex-col justify-center p-5 sm:p-6">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                      Continue Learning
                    </span>

                    {currentCourse.enrollment
                      .payment_status ===
                      'paid' && (
                      <Badge
                        variant="outline"
                        className="border-emerald-500/20 bg-emerald-500/10 text-[10px] text-emerald-600"
                      >
                        Paid
                      </Badge>
                    )}
                  </div>

                  <h2 className="line-clamp-2 text-xl font-bold">
                    {currentCourse.course.title}
                  </h2>

                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {currentCourse.course
                      .short_description ||
                      'Continue building your skills and advance your AI career.'}
                  </p>

                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        Course progress
                      </span>

                      <span className="font-semibold">
                        {currentCourse.progress
                          ?.progress || 0}
                        %
                      </span>
                    </div>

                    <Progress
                      value={
                        currentCourse.progress
                          ?.progress || 0
                      }
                      className="h-2"
                    />
                  </div>

                  <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" />
                      {currentCourse.progress
                        ?.completed_lessons ||
                        0}{' '}
                      /{' '}
                      {currentCourse.progress
                        ?.total_lessons || 0}{' '}
                      lessons
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {currentCourse.course
                        .estimated_duration || 0}{' '}
                      min
                    </span>
                  </div>

                  <div className="mt-5">
                    <Link
                      href={`/academy/courses/${currentCourse.course.slug}/learn`}
                    >
                      <Button className="rounded-xl">
                        <Play className="mr-2 h-4 w-4" />
                        {currentCourse.enrollment
                          .status === 'completed'
                          ? 'Review Course'
                          : 'Continue Learning'}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyLearningState />
            )}
          </Card>

          {/* Academy level */}
          <Card className="rounded-3xl border-border/40 bg-card/70 p-5 sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Your Academy Progress
                </p>

                <h3 className="mt-1 text-lg font-bold">
                  Learning Overview
                </h3>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-5">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-8 border-muted">
                <div
                  className="absolute inset-[-8px] rounded-full border-8 border-primary border-r-transparent border-b-transparent"
                  style={{
                    transform: `rotate(${overallProgress * 1.8 - 45}deg)`,
                  }}
                />

                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {overallProgress}%
                  </div>

                  <div className="text-[10px] text-muted-foreground">
                    Overall
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-3">
                <MiniMetric
                  label="Courses"
                  value={stats?.total_courses || 0}
                  icon={BookOpen}
                />

                <MiniMetric
                  label="Certificates"
                  value={
                    stats?.total_credentials || 0
                  }
                  icon={Award}
                />

                <MiniMetric
                  label="Assessments"
                  value={
                    stats?.total_assessments || 0
                  }
                  icon={Target}
                />
              </div>
            </div>

            <Link
              href="/academy/courses"
              className="mt-6 flex items-center justify-between rounded-xl border border-border/40 bg-muted/20 p-3 text-sm transition-colors hover:bg-muted/40"
            >
              <span className="font-medium">
                Explore more learning
              </span>

              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          </Card>
        </section>

        {/* ====================================================
            KEY METRICS
        ==================================================== */}

        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <MetricCard
            label="Active Courses"
            value={stats?.active_enrollments || 0}
            icon={BookOpen}
          />

          <MetricCard
            label="Completed"
            value={stats?.completed_courses || 0}
            icon={CheckCircle2}
            accent="emerald"
          />

          <MetricCard
            label="Pass Rate"
            value={
              stats?.total_assessments
                ? `${passRate}%`
                : '—'
            }
            icon={Target}
            accent="blue"
          />

          <MetricCard
            label="Average Score"
            value={
              stats?.avg_score
                ? `${stats.avg_score}%`
                : '—'
            }
            icon={Star}
            accent="amber"
          />
        </section>

        {/* ====================================================
            CONTENT GRID
        ==================================================== */}

        <section className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          {/* COURSES */}
          <Card className="rounded-3xl border-border/40 bg-card/70">
            <SectionHeader
              icon={BookOpen}
              title="My Courses"
              description="Your current learning journey"
              href="/dashboard/academy/courses"
            />

            <div className="divide-y divide-border/40">
              {enrolledCourses.length > 0 ? (
                enrolledCourses
                  .slice(0, 4)
                  .map(
                    ({
                      enrollment,
                      course,
                      progress,
                    }) => (
                      <CourseRow
                        key={enrollment.id}
                        course={course}
                        enrollment={enrollment}
                        progress={progress}
                      />
                    ),
                  )
              ) : (
                <div className="p-8">
                  <EmptyLearningState />
                </div>
              )}
            </div>
          </Card>

          {/* ACHIEVEMENTS */}
          <Card className="rounded-3xl border-border/40 bg-card/70">
            <SectionHeader
              icon={Trophy}
              title="Achievements"
              description="Your latest credentials"
              href="/dashboard/academy/credentials"
            />

            <div className="p-4">
              {credentials.length > 0 ? (
                <div className="space-y-3">
                  {credentials
                    .slice(0, 4)
                    .map((credential) => (
                      <Link
                        key={credential.id}
                        href={`/academy/certificates/${credential.id}`}
                        className="group flex items-center gap-3 rounded-2xl border border-border/30 bg-muted/10 p-3 transition-all hover:border-primary/20 hover:bg-muted/20"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10">
                          <Medal className="h-5 w-5 text-amber-500" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">
                            {credential.title}
                          </p>

                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            Issued{' '}
                            {formatDate(
                              credential.issued_at,
                            )}
                          </p>
                        </div>

                        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </Link>
                    ))}
                </div>
              ) : (
                <EmptyMiniState
                  icon={Award}
                  title="No certificates yet"
                  description="Complete assessments to earn credentials."
                  href="/academy/assessments"
                />
              )}
            </div>
          </Card>
        </section>

        {/* ====================================================
            SKILLS
        ==================================================== */}

        <Card className="rounded-3xl border-border/40 bg-card/70">
          <SectionHeader
            icon={Brain}
            title="Skill Profile"
            description="Your verified Academy skills"
            href="/dashboard/academy/skills"
          />

          <div className="grid gap-3 p-4 md:grid-cols-2 lg:grid-cols-3">
            {skills.length > 0 ? (
              skills.slice(0, 6).map((skill) => (
                <SkillRow
                  key={skill.id}
                  skill={skill}
                />
              ))
            ) : (
              <div className="md:col-span-2 lg:col-span-3">
                <EmptyMiniState
                  icon={Brain}
                  title="Build your skill profile"
                  description="Complete courses and assessments to start building verified skills."
                  href="/academy/assessments"
                />
              </div>
            )}
          </div>
        </Card>

        {/* ====================================================
            PERFORMANCE
        ==================================================== */}

        <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Card className="rounded-3xl border-border/40 bg-card/70">
            <SectionHeader
              icon={BarChart3}
              title="Assessment Performance"
              description="Your latest assessment activity"
              href="/academy/assessments"
            />

            <div className="p-5">
              <div className="grid grid-cols-3 gap-3">
                <PerformanceMetric
                  label="Assessments"
                  value={
                    stats?.total_assessments || 0
                  }
                />

                <PerformanceMetric
                  label="Passed"
                  value={
                    stats?.passed_assessments || 0
                  }
                />

                <PerformanceMetric
                  label="Average"
                  value={
                    stats?.avg_score
                      ? `${stats.avg_score}%`
                      : '—'
                  }
                />
              </div>

              <Separator className="my-5" />

              {assessmentAttempts.length > 0 ? (
                <div className="space-y-2">
                  {assessmentAttempts
                    .slice(0, 4)
                    .map((attempt) => {
                      const exam =
                        assessments[
                          attempt.exam_id
                        ];

                      const passed =
                        attempt.result?.passed;

                      return (
                        <div
                          key={attempt.id}
                          className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/20"
                        >
                          <div
                            className={cn(
                              'flex h-9 w-9 items-center justify-center rounded-lg',
                              passed
                                ? 'bg-emerald-500/10'
                                : 'bg-muted',
                            )}
                          >
                            {passed ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            ) : (
                              <Target className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                              {exam?.title ||
                                'Assessment'}
                            </p>

                            <p className="text-[11px] text-muted-foreground">
                              {attempt.result
                                ?.percentage !=
                              null
                                ? `${attempt.result.percentage}%`
                                : 'Not graded'}
                            </p>
                          </div>

                          {passed && (
                            <Badge className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600">
                              Passed
                            </Badge>
                          )}
                        </div>
                      );
                    })}
                </div>
              ) : (
                <EmptyMiniState
                  icon={Target}
                  title="No assessments yet"
                  description="Test your knowledge and build verified skills."
                  href="/academy/assessments"
                />
              )}
            </div>
          </Card>

          {/* SUBSCRIPTION */}
          <Card className="overflow-hidden rounded-3xl border-border/40 bg-card/70">
            {subscription ? (
              <>
                <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge className="border-primary/20 bg-primary/10 text-primary">
                        <Crown className="mr-1 h-3 w-3" />
                        Premium
                      </Badge>

                      <h3 className="mt-3 text-xl font-bold">
                        {subscription.plan_name ||
                          'Premium Plan'}
                      </h3>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Your Academy subscription is
                        active.
                      </p>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                      <Zap className="h-5 w-5 text-primary" />
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        Monthly assessments
                      </span>

                      <span className="font-semibold">
                        {subscription.assessments_used_this_month}{' '}
                        /{' '}
                        {subscription.assessments_limit}
                      </span>
                    </div>

                    <Progress
                      value={
                        subscription.assessments_limit >
                        0
                          ? (subscription.assessments_used_this_month /
                              subscription.assessments_limit) *
                            100
                          : 0
                      }
                      className="h-2"
                    />
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Remaining
                    </span>

                    <span className="font-bold">
                      {Math.max(
                        0,
                        subscription.assessments_limit -
                          subscription.assessments_used_this_month,
                      )}
                    </span>
                  </div>

                  {subscription.expires_at && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Renews{' '}
                      {formatDate(
                        subscription.expires_at,
                      )}
                    </p>
                  )}

                  <Link
                    href="/academy/subscriptions"
                    className="mt-4 block"
                  >
                    <Button
                      variant="outline"
                      className="w-full rounded-xl"
                    >
                      Manage Subscription
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <div className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10">
                  <Crown className="h-6 w-6 text-amber-500" />
                </div>

                <h3 className="mt-4 text-xl font-bold">
                  Unlock Premium Academy
                </h3>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Get access to premium assessments,
                  advanced learning resources and
                  professional certification.
                </p>

                <Link
                  href="/academy/subscriptions"
                  className="mt-5 block"
                >
                  <Button className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500">
                    Explore Premium
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </Card>
        </section>

        {/* ====================================================
            FINANCE
        ==================================================== */}

        <section className="grid gap-4 md:grid-cols-2">
          <Card className="rounded-3xl border-border/40 bg-card/70 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10">
                <Wallet className="h-5 w-5 text-emerald-500" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Academy spending
                </p>

                <p className="text-xl font-bold">
                  {formatCurrency(
                    stats?.total_spent || 0,
                    purchases[0]?.currency ||
                      'USD',
                  )}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {stats?.total_purchases || 0}{' '}
                purchases
              </span>

              <Button
                variant="ghost"
                size="sm"
                className="rounded-lg"
                onClick={() =>
                  setShowPurchaseHistory(true)
                }
              >
                View transactions
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </Card>

          <Card className="rounded-3xl border-border/40 bg-card/70 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10">
                <GraduationCap className="h-5 w-5 text-blue-500" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Career readiness
                </p>

                <p className="text-xl font-bold">
                  {overallProgress >= 80
                    ? 'Ready to advance'
                    : overallProgress >= 50
                      ? 'Making progress'
                      : 'Getting started'}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <Link href="/jobs">
                <Button
                  variant="outline"
                  className="w-full rounded-xl"
                >
                  <Users className="mr-2 h-4 w-4" />
                  Explore AI Jobs
                  <ArrowUpRight className="ml-auto h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
        </section>
      </div>

      {/* ======================================================
          PURCHASE HISTORY
      ====================================================== */}

      <Dialog
        open={showPurchaseHistory}
        onOpenChange={setShowPurchaseHistory}
      >
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Purchase History
            </DialogTitle>

            <DialogDescription>
              Your AI Seeker Academy transactions.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-4">
            {purchases.length > 0 ? (
              purchases.map((purchase) => (
                <div
                  key={purchase.id}
                  className="flex items-center justify-between rounded-2xl border border-border/40 bg-muted/20 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                      <ShoppingBag className="h-4 w-4 text-primary" />
                    </div>

                    <div>
                      <p className="text-sm font-medium capitalize">
                        {purchase.product_type ||
                          'Academy purchase'}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {formatDate(
                          purchase.created_at,
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-bold">
                      {formatCurrency(
                        purchase.amount,
                        purchase.currency,
                      )}
                    </p>

                    <Badge
                      className={cn(
                        'mt-1',
                        purchase.status ===
                          'completed'
                          ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600'
                          : purchase.status ===
                              'failed'
                            ? 'border-rose-500/20 bg-rose-500/10 text-rose-600'
                            : 'border-amber-500/20 bg-amber-500/10 text-amber-600',
                      )}
                    >
                      {purchase.status}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-10 text-center">
                <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground/30" />
                <p className="mt-3 text-sm text-muted-foreground">
                  No purchases yet.
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() =>
                setShowPurchaseHistory(false)
              }
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

// ============================================================
// COMPONENTS
// ============================================================

function MetricCard({
  label,
  value,
  icon: Icon,
  accent = 'primary',
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  accent?: string;
}) {
  const accents: Record<string, string> = {
    primary: 'bg-primary/10 text-primary',
    emerald:
      'bg-emerald-500/10 text-emerald-600',
    blue: 'bg-blue-500/10 text-blue-600',
    amber:
      'bg-amber-500/10 text-amber-600',
  };

  return (
    <Card className="rounded-2xl border-border/40 bg-card/70 p-4">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
            accents[accent] ||
              accents.primary,
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="truncate text-lg font-bold">
            {value}
          </p>

          <p className="truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
        </div>
      </div>
    </Card>
  );
}

function MiniMetric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">
          {label}
        </span>
      </div>

      <span className="text-sm font-bold">
        {value}
      </span>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  description,
  href,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border/40 p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
          <Icon className="h-4 w-4 text-primary" />
        </div>

        <div>
          <h3 className="text-sm font-bold">
            {title}
          </h3>

          <p className="text-[11px] text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      <Link
        href={href}
        className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
      >
        View all
        <ChevronRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

function CourseRow({
  course,
  enrollment,
  progress,
}: {
  course: Course;
  enrollment: Enrollment;
  progress?: CourseProgress;
}) {
  const percent = progress?.progress || 0;

  return (
    <div className="flex gap-4 p-4 transition-colors hover:bg-muted/10">
      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
        {course.thumbnail_url ? (
          <Image
            src={course.thumbnail_url}
            alt={course.title}
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <BookOpen className="h-6 w-6 text-muted-foreground/40" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/academy/courses/${course.slug}`}
            className="truncate text-sm font-semibold hover:text-primary"
          >
            {course.title}
          </Link>

          {enrollment.status ===
            'completed' && (
            <Badge className="border-emerald-500/20 bg-emerald-500/10 text-[9px] text-emerald-600">
              Completed
            </Badge>
          )}
        </div>

        <div className="mt-2 flex items-center gap-3">
          <Progress
            value={percent}
            className="h-1.5 flex-1"
          />

          <span className="w-8 text-right text-[10px] font-semibold">
            {percent}%
          </span>
        </div>

        <p className="mt-1 text-[10px] text-muted-foreground">
          {progress?.completed_lessons || 0}/
          {progress?.total_lessons || 0}{' '}
          lessons
        </p>
      </div>

      <Link
        href={`/academy/courses/${course.slug}/learn`}
        className="hidden sm:block"
      >
        <Button
          variant="ghost"
          size="sm"
          className="rounded-xl"
        >
          {enrollment.status ===
          'completed'
            ? 'Review'
            : 'Continue'}
          <ArrowRight className="ml-1 h-3.5 w-3.5" />
        </Button>
      </Link>
    </div>
  );
}

function SkillRow({
  skill,
}: {
  skill: Skill;
}) {
  return (
    <div className="rounded-2xl border border-border/40 bg-muted/10 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {skill.name}
          </p>

          <div className="mt-1 flex items-center gap-2">
            <span className="text-[10px] capitalize text-muted-foreground">
              {skill.level}
            </span>

            {skill.verification_status ===
              'certified' && (
              <Badge className="border-purple-500/20 bg-purple-500/10 text-[9px] text-purple-600">
                Certified
              </Badge>
            )}

            {skill.verification_status ===
              'verified' && (
              <Badge className="border-emerald-500/20 bg-emerald-500/10 text-[9px] text-emerald-600">
                Verified
              </Badge>
            )}
          </div>
        </div>

        <span className="text-sm font-bold">
          {skill.score}%
        </span>
      </div>

      <Progress
        value={skill.score}
        className="mt-3 h-1.5"
      />
    </div>
  );
}

function PerformanceMetric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-border/40 bg-muted/10 p-4 text-center">
      <p className="text-xl font-bold">
        {value}
      </p>

      <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

function EmptyLearningState() {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center p-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
        <BookOpen className="h-6 w-6 text-primary/50" />
      </div>

      <h3 className="mt-4 text-sm font-bold">
        Start your learning journey
      </h3>

      <p className="mt-1 max-w-xs text-xs text-muted-foreground">
        Explore AI courses and start building
        skills that can lead to real opportunities.
      </p>

      <Link
        href="/academy/courses"
        className="mt-4"
      >
        <Button
          size="sm"
          className="rounded-xl"
        >
          Browse Courses
          <ArrowRight className="ml-2 h-3.5 w-3.5" />
        </Button>
      </Link>
    </div>
  );
}

function EmptyMiniState({
  icon: Icon,
  title,
  description,
  href,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border/50 bg-muted/10 p-6 text-center">
      <Icon className="mx-auto h-7 w-7 text-muted-foreground/30" />

      <p className="mt-3 text-sm font-semibold">
        {title}
      </p>

      <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
        {description}
      </p>

      <Link href={href}>
        <Button
          variant="outline"
          size="sm"
          className="mt-4 rounded-xl"
        >
          Get Started
        </Button>
      </Link>
    </div>
  );
}

// ============================================================
// SKELETON
// ============================================================

function AcademyDashboardSkeleton() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-2">
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          <div className="h-8 w-72 animate-pulse rounded bg-muted" />
          <div className="h-4 w-80 animate-pulse rounded bg-muted" />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
          <div className="h-64 animate-pulse rounded-3xl bg-muted" />
          <div className="h-64 animate-pulse rounded-3xl bg-muted" />
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map(
            (_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse rounded-2xl bg-muted"
              />
            ),
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <div className="h-80 animate-pulse rounded-3xl bg-muted" />
          <div className="h-80 animate-pulse rounded-3xl bg-muted" />
        </div>

        <div className="h-64 animate-pulse rounded-3xl bg-muted" />
      </div>
    </main>
  );
}

// ============================================================
// EXPORT
// ============================================================

export default function AcademyDashboardPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'Academy dashboard error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AcademyDashboardContent />
<ComingSoonWrapper pageKey="academy_dashboard">
        <AcademyDashboardContent />
      </ComingSoonWrapper>
    </ErrorBoundary>
  );
}