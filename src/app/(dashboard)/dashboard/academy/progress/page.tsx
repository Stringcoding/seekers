'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3,
  TrendingUp,
  Clock,
  Award,
  BookOpen,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Calendar,
  ChevronRight,
  Target,
  Zap,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface Enrollment {
  id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  enrolled_at: string;
  expires_at: string;
  completed_at: string | null;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  level: string;
  category: string;
  duration: string;
  lessons_count: number;
}

interface ProgressStats {
  total_courses: number;
  completed_courses: number;
  in_progress_courses: number;
  average_progress: number;
  total_lessons_completed: number;
  total_lessons: number;
  courses_by_level: {
    beginner: number;
    intermediate: number;
    advanced: number;
  };
  courses_by_category: Record<string, number>;
  weekly_progress: {
    week: string;
    progress: number;
  }[];
}

// =============================================
// COMPONENT
// =============================================

export default function LearningProgressPage() {
  const router = useRouter();
  const { addError } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      // Fetch enrollments
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('academy_enrollments')
        .select('*')
        .eq('user_id', user.id);

      if (enrollmentsError) throw enrollmentsError;

      setEnrollments(enrollmentsData || []);

      // Fetch courses
      if (enrollmentsData && enrollmentsData.length > 0) {
        const courseIds = enrollmentsData.map(e => e.course_id);
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('id, title, slug, level, category, duration, lessons_count')
          .in('id', courseIds);

        if (coursesError) throw coursesError;

        setCourses(coursesData || []);

        // Calculate stats
        const total_courses = enrollmentsData.length;
        const completed_courses = enrollmentsData.filter(e => e.status === 'completed').length;
        const in_progress_courses = enrollmentsData.filter(e => e.status === 'active').length;
        const totalProgress = enrollmentsData.reduce((sum, e) => sum + (e.progress || 0), 0);
        const average_progress = total_courses > 0 ? Math.round(totalProgress / total_courses) : 0;

        // Calculate total lessons
        const total_lessons = coursesData.reduce((sum, c) => sum + (c.lessons_count || 0), 0);
        // Estimate lessons completed based on progress
        const total_lessons_completed = Math.round(total_lessons * (average_progress / 100));

        // Courses by level
        const levelCounts = { beginner: 0, intermediate: 0, advanced: 0 };
        coursesData.forEach(c => {
          const level = c.level?.toLowerCase() || 'beginner';
          if (level === 'beginner') levelCounts.beginner++;
          else if (level === 'intermediate') levelCounts.intermediate++;
          else if (level === 'advanced') levelCounts.advanced++;
        });

        // Courses by category
        const categoryCounts: Record<string, number> = {};
        coursesData.forEach(c => {
          const cat = c.category || 'Other';
          categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        });

        // Weekly progress (last 4 weeks)
        const weeklyProgress = generateWeeklyProgress(enrollmentsData);

        setStats({
          total_courses,
          completed_courses,
          in_progress_courses,
          average_progress,
          total_lessons_completed,
          total_lessons,
          courses_by_level: levelCounts,
          courses_by_category: categoryCounts,
          weekly_progress: weeklyProgress,
        });
      } else {
        setStats({
          total_courses: 0,
          completed_courses: 0,
          in_progress_courses: 0,
          average_progress: 0,
          total_lessons_completed: 0,
          total_lessons: 0,
          courses_by_level: { beginner: 0, intermediate: 0, advanced: 0 },
          courses_by_category: {},
          weekly_progress: [],
        });
      }

    } catch (error: any) {
      console.error('Error fetching progress data:', error);
      addError('Failed to load progress data');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, fetchData]);

  // ============================================
  // GENERATE WEEKLY PROGRESS
  // ============================================

  const generateWeeklyProgress = (enrollments: Enrollment[]) => {
    const weeks = [];
    const now = new Date();

    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - (i * 7 + 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);

      // Calculate progress for this week (simplified)
      const weekProgress = enrollments.reduce((sum, e) => {
        // Use enrollment date as proxy for progress timing
        const enrolled = new Date(e.enrolled_at);
        if (enrolled >= weekStart && enrolled <= weekEnd) {
          return sum + (e.progress || 0);
        }
        return sum;
      }, 0);

      weeks.push({
        week: `Week ${4 - i}`,
        progress: Math.min(100, Math.round(weekProgress / (enrollments.length || 1))),
      });
    }

    return weeks;
  };

  // ============================================
  // GET COURSE FOR ENROLLMENT
  // ============================================

  const getCourseForEnrollment = (enrollment: Enrollment) => {
    return courses.find(c => c.id === enrollment.course_id);
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  if (!stats || stats.total_courses === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Learning Progress</h1>
          <p className="text-muted-foreground text-sm">
            Track your learning journey
          </p>
        </div>
        <div className="text-center py-16 border rounded-xl bg-muted/10">
          <Target className="h-12 w-12 text-muted-foreground/60 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No learning data yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            Enroll in a course and start learning to see your progress here.
          </p>
          <Link href="/academy">
            <Button className="gap-2">
              <Sparkles className="h-4 w-4" />
              Browse Courses
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Learning Progress</h1>
        <p className="text-muted-foreground text-sm">
          Track your learning journey and achievements
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Enrolled</p>
              <p className="text-2xl font-bold">{stats.total_courses}</p>
            </div>
            <BookOpen className="h-8 w-8 text-muted-foreground/60" />
          </div>
        </Card>
        <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold text-emerald-500">{stats.completed_courses}</p>
            </div>
            <CheckCircle2 className="h-8 w-8 text-emerald-500/60" />
          </div>
        </Card>
        <Card className="p-4 bg-blue-500/5 border-blue-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold text-blue-500">{stats.in_progress_courses}</p>
            </div>
            <Clock className="h-8 w-8 text-blue-500/60" />
          </div>
        </Card>
        <Card className="p-4 bg-amber-500/5 border-amber-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Avg Progress</p>
              <p className="text-2xl font-bold text-amber-500">{stats.average_progress}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-amber-500/60" />
          </div>
        </Card>
      </div>

      {/* Progress Overview */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Overall Progress */}
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <h3 className="font-semibold text-sm mb-4">Overall Progress</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Lessons Completed</span>
                <span className="font-semibold">
                  {stats.total_lessons_completed} / {stats.total_lessons}
                </span>
              </div>
              <Progress
                value={stats.total_lessons > 0 ? (stats.total_lessons_completed / stats.total_lessons) * 100 : 0}
                className="h-2 mt-1"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Courses Completed</span>
                <span className="font-semibold">
                  {stats.completed_courses} / {stats.total_courses}
                </span>
              </div>
              <Progress
                value={stats.total_courses > 0 ? (stats.completed_courses / stats.total_courses) * 100 : 0}
                className="h-2 mt-1"
              />
            </div>
          </div>
        </Card>

        {/* Weekly Progress */}
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <h3 className="font-semibold text-sm mb-4">Weekly Progress</h3>
          {stats.weekly_progress.length > 0 ? (
            <div className="space-y-3">
              {stats.weekly_progress.map((week, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{week.week}</span>
                    <span className="font-semibold">{week.progress}%</span>
                  </div>
                  <Progress value={week.progress} className="h-1.5 mt-1" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No weekly data available</p>
          )}
        </Card>
      </div>

      {/* Course Breakdown */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* By Level */}
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <h3 className="font-semibold text-sm mb-4">Courses by Level</h3>
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Beginner</span>
                <span className="font-semibold">{stats.courses_by_level.beginner}</span>
              </div>
              <Progress
                value={stats.total_courses > 0 ? (stats.courses_by_level.beginner / stats.total_courses) * 100 : 0}
                className="h-1.5 mt-1"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Intermediate</span>
                <span className="font-semibold">{stats.courses_by_level.intermediate}</span>
              </div>
              <Progress
                value={stats.total_courses > 0 ? (stats.courses_by_level.intermediate / stats.total_courses) * 100 : 0}
                className="h-1.5 mt-1"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Advanced</span>
                <span className="font-semibold">{stats.courses_by_level.advanced}</span>
              </div>
              <Progress
                value={stats.total_courses > 0 ? (stats.courses_by_level.advanced / stats.total_courses) * 100 : 0}
                className="h-1.5 mt-1"
              />
            </div>
          </div>
        </Card>

        {/* By Category */}
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <h3 className="font-semibold text-sm mb-4">Courses by Category</h3>
          {Object.keys(stats.courses_by_category).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(stats.courses_by_category)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([category, count]) => (
                  <div key={category}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{category}</span>
                      <span className="font-semibold">{count}</span>
                    </div>
                    <Progress
                      value={stats.total_courses > 0 ? (count / stats.total_courses) * 100 : 0}
                      className="h-1.5 mt-1"
                    />
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No category data available</p>
          )}
        </Card>
      </div>

      {/* Active Courses */}
      {stats.in_progress_courses > 0 && (
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Continue Learning
          </h3>
          <div className="space-y-4">
            {enrollments
              .filter(e => e.status === 'active')
              .slice(0, 3)
              .map((enrollment) => {
                const course = getCourseForEnrollment(enrollment);
                if (!course) return null;

                return (
                  <Link
                    key={enrollment.id}
                    href={`/academy/${course.slug}/learn`}
                    className="block p-4 rounded-lg border hover:border-primary/40 transition-all hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{course.title}</p>
                        <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                          <span>{course.level}</span>
                          <span>•</span>
                          <span>{enrollment.progress}% complete</span>
                        </div>
                      </div>
                      <Button size="sm" className="gap-1">
                        <ChevronRight className="h-4 w-4" />
                        Continue
                      </Button>
                    </div>
                    <Progress value={enrollment.progress} className="h-1.5 mt-2" />
                  </Link>
                );
              })}
          </div>
        </Card>
      )}
    </div>
  );
}