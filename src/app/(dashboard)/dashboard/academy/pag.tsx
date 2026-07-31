'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Play,
  Loader2,
  AlertCircle,
  Calendar,
  ChevronRight,
  TrendingUp,
  Award,
  Sparkles,
  X,
  Search,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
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
  payment_status: string;
  amount_paid: number;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_image: string | null;
  level: string;
  category: string;
  duration: string;
  lessons_count: number;
  instructor: string;
  price_amount: number;
}

interface Lesson {
  id: string;
  title: string;
  order_number: number;
}

// =============================================
// COMPONENT
// =============================================

export default function MyLearningPage() {
  const router = useRouter();
  const { addError } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'expired'>('all');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    completed: 0,
    expired: 0,
    total_progress: 0,
  });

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
        .eq('user_id', user.id)
        .order('enrolled_at', { ascending: false });

      if (enrollmentsError) throw enrollmentsError;

      setEnrollments(enrollmentsData || []);

      // Calculate stats
      const total = enrollmentsData?.length || 0;
      const active = enrollmentsData?.filter(e => e.status === 'active').length || 0;
      const completed = enrollmentsData?.filter(e => e.status === 'completed').length || 0;
      const expired = enrollmentsData?.filter(e => e.status === 'expired').length || 0;
      const totalProgress = enrollmentsData?.reduce((sum, e) => sum + (e.progress || 0), 0) || 0;

      setStats({
        total,
        active,
        completed,
        expired,
        total_progress: total > 0 ? Math.round(totalProgress / total) : 0,
      });

      // Fetch course details for each enrollment
      if (enrollmentsData && enrollmentsData.length > 0) {
        const courseIds = enrollmentsData.map(e => e.course_id);
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('id, title, slug, description, cover_image, level, category, duration, lessons_count, instructor, price_amount')
          .in('id', courseIds);

        if (coursesError) throw coursesError;

        setCourses(coursesData || []);
      }

    } catch (error: any) {
      console.error('Error fetching learning data:', error);
      addError('Failed to load your learning data');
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
  // FILTER ENROLLMENTS
  // ============================================

  const filteredEnrollments = enrollments.filter(enrollment => {
    const course = courses.find(c => c.id === enrollment.course_id);
    const matchesSearch = course?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course?.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || enrollment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // ============================================
  // GET COURSE DETAILS
  // ============================================

  const getCourseForEnrollment = (enrollment: Enrollment) => {
    return courses.find(c => c.id === enrollment.course_id);
  };

  // ============================================
  // GET STATUS BADGE
  // ============================================

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      active: { className: 'bg-blue-500/10 text-blue-500 border-blue-500/20', label: 'In Progress' },
      completed: { className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', label: 'Completed' },
      expired: { className: 'bg-rose-500/10 text-rose-500 border-rose-500/20', label: 'Expired' },
      dropped: { className: 'bg-muted/10 text-muted-foreground border-border/20', label: 'Dropped' },
    };
    return variants[status] || variants.dropped;
  };

  // ============================================
  // GET DAYS REMAINING
  // ============================================

  const getDaysRemaining = (expiresAt: string) => {
    const diff = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Learning</h1>
        <p className="text-muted-foreground text-sm">
          Track your progress and continue learning
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Total Enrolled</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <BookOpen className="h-8 w-8 text-muted-foreground/60" />
          </div>
        </Card>
        <Card className="p-4 bg-blue-500/5 border-blue-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold text-blue-500">{stats.active}</p>
            </div>
            <Clock className="h-8 w-8 text-blue-500/60" />
          </div>
        </Card>
        <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold text-emerald-500">{stats.completed}</p>
            </div>
            <CheckCircle2 className="h-8 w-8 text-emerald-500/60" />
          </div>
        </Card>
        <Card className="p-4 bg-amber-500/5 border-amber-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Avg Progress</p>
              <p className="text-2xl font-bold text-amber-500">{stats.total_progress}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-amber-500/60" />
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search your courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
          />
        </div>
        <div className="flex items-center gap-2">
          {(['all', 'active', 'completed', 'expired'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                statusFilter === status
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
              )}
            >
              {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Enrollment List */}
      {filteredEnrollments.length > 0 ? (
        <div className="space-y-4">
          {filteredEnrollments.map((enrollment) => {
            const course = getCourseForEnrollment(enrollment);
            if (!course) return null;

            const statusBadge = getStatusBadge(enrollment.status);
            const daysRemaining = getDaysRemaining(enrollment.expires_at);
            const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 7;

            return (
              <Card
                key={enrollment.id}
                className="p-4 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all"
              >
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Course Image */}
                  <div className="md:w-48 h-32 md:h-auto rounded-lg overflow-hidden bg-muted/20 flex-shrink-0">
                    {course.cover_image ? (
                      <img
                        src={course.cover_image}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">
                        <BookOpen className="h-12 w-12 text-muted-foreground/30" />
                      </div>
                    )}
                  </div>

                  {/* Course Info */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-start gap-2">
                      <Badge className={cn('text-xs font-medium', statusBadge.className)}>
                        {statusBadge.label}
                      </Badge>
                      {enrollment.status === 'active' && isExpiringSoon && (
                        <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {daysRemaining} days left
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs">
                        {course.level}
                      </Badge>
                    </div>

                    <Link href={`/academy/${course.slug}`}>
                      <h3 className="font-bold text-base hover:text-primary transition-colors">
                        {course.title}
                      </h3>
                    </Link>

                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {course.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {course.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" />
                        {course.lessons_count} lessons
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Enrolled: {new Date(enrollment.enrolled_at).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Progress */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-semibold">{enrollment.progress}%</span>
                      </div>
                      <Progress value={enrollment.progress} className="h-1.5" />
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="flex flex-col justify-center gap-2 min-w-[120px]">
                    {enrollment.status === 'completed' ? (
                      <>
                        <Link href={`/academy/${course.slug}`}>
                          <Button variant="outline" size="sm" className="w-full gap-1">
                            <Eye className="h-4 w-4" />
                            Review
                          </Button>
                        </Link>
                        <Link href={`/dashboard/academy/certificates`}>
                          <Button variant="outline" size="sm" className="w-full gap-1 text-emerald-500">
                            <Award className="h-4 w-4" />
                            Certificate
                          </Button>
                        </Link>
                      </>
                    ) : enrollment.status === 'expired' ? (
                      <Link href={`/academy/${course.slug}`}>
                        <Button variant="outline" size="sm" className="w-full gap-1">
                          <Clock className="h-4 w-4" />
                          Re-enroll
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/academy/${course.slug}/learn`}>
                        <Button size="sm" className="w-full gap-1">
                          <Play className="h-4 w-4" />
                          Continue
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 border rounded-xl bg-muted/10">
          <BookOpen className="h-12 w-12 text-muted-foreground/60 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No courses yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            {searchQuery || statusFilter !== 'all'
              ? 'No courses match your filters.'
              : 'Start your learning journey by enrolling in a course.'}
          </p>
          {searchQuery || statusFilter !== 'all' ? (
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
            >
              Clear Filters
            </Button>
          ) : (
            <Link href="/academy">
              <Button className="gap-2">
                <Sparkles className="h-4 w-4" />
                Browse Courses
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}