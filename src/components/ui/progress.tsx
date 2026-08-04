// src/app/(dashboard)/dashboard/academy/page.tsx
// ✅ FIXED - Using your Progress component correctly

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Eye,
  BookOpen,
  GraduationCap,
  Clock,
  CheckCircle2,
  Loader2,
  Play,
  ArrowRight,
  Users,
  Star,
  Award,
  Calendar,
  TrendingUp,
  Sparkles,
  ChevronRight,
  Rocket,
  User,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  Home,
  Search,
  Filter,
  Plus,
  Trash2,
  Edit,
  Copy,
  Share2,
  ExternalLink,
  Download,
  Upload,
  Printer,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Sliders,
  PieChart,
  LineChart,
  Activity,
  Info,
  MapPin,
  DollarSign,
  Globe,
  Building2,
  Shield,
  Zap,
  Crown,
  Medal,
  Trophy,
  Diamond,
  Gem,
  HelpCircle,
  LifeBuoy,
  Gift,
  MessageCircle,
  Brain,
  Code,
  PenTool,
  Languages,
  Bot,
  Cpu,
  Network,
  Database,
  Cloud,
  Lock,
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Sun,
  Moon,
  Palette,
  AtSign,
  Hash,
  Link2,
  Globe2,
  MapPin as MapPinIcon,
  Phone,
  Mail,
  Sparkle,
  Stars,
  Target,
  Flame,
  Timer,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  enrolled_at: string;
  expires_at: string | null;
  completed_at: string | null;
  course: {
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
    instructor_avatar: string | null;
  } | null;
}

interface AcademyStats {
  total: number;
  active: number;
  completed: number;
  inProgress: number;
  totalProgress: number;
}

// =============================================
// COMPONENT
// =============================================

export default function MyLearningPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stats, setStats] = useState<AcademyStats>({
    total: 0,
    active: 0,
    completed: 0,
    inProgress: 0,
    totalProgress: 0,
  });

  // ============================================
  // 🚀 FETCH ENROLLMENTS - OPTIMIZED WITH RPC
  // ============================================

  const fetchEnrollments = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      // 🚀 OPTIMIZED: Fetch enrollments using RPC
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .rpc('get_user_recent_enrollments', {
          p_user_id: user.id,
          p_limit: 20
        });

      if (enrollmentsError) {
        // Fallback to direct query if RPC fails
        console.warn('RPC failed, using direct query:', enrollmentsError);
        const { data, error } = await supabase
          .from('academy_enrollments')
          .select(`
            id,
            user_id,
            course_id,
            status,
            progress,
            enrolled_at,
            expires_at,
            completed_at,
            courses:course_id (
              id,
              title,
              slug,
              description,
              cover_image,
              level,
              category,
              duration,
              lessons_count,
              instructor,
              instructor_avatar
            )
          `)
          .eq('user_id', user.id)
          .order('enrolled_at', { ascending: false });

        if (error) throw error;

        const transformedData: Enrollment[] = (data || []).map((item: any) => ({
          ...item,
          course: item.courses,
        }));

        setEnrollments(transformedData);
      } else {
        // Transform RPC data
        const transformedData: Enrollment[] = (enrollmentsData || []).map((item: any) => ({
          id: item.enrollment_id,
          user_id: user.id,
          course_id: item.course_id,
          status: item.status,
          progress: item.progress,
          enrolled_at: item.enrolled_at,
          expires_at: item.expires_at,
          completed_at: item.completed_at,
          course: {
            id: item.course_id,
            title: item.title,
            slug: item.slug,
            description: item.description,
            cover_image: item.cover_image,
            level: item.level,
            category: item.category,
            duration: item.duration,
            lessons_count: item.lessons_count,
            instructor: item.instructor,
            instructor_avatar: item.instructor_avatar,
          }
        }));

        setEnrollments(transformedData);
      }

      // 🚀 OPTIMIZED: Fetch stats using RPC
      const { data: statsData, error: statsError } = await supabase
        .rpc('get_user_academy_stats', { p_user_id: user.id });

      if (statsError) {
        console.warn('Stats RPC failed, using fallback:', statsError);
        // Fallback: calculate from enrollments
        const total = enrollmentsData?.length || 0;
        const active = enrollmentsData?.filter((e: any) => e.status === 'active').length || 0;
        const completed = enrollmentsData?.filter((e: any) => e.status === 'completed').length || 0;
        const inProgress = enrollmentsData?.filter((e: any) => e.status === 'active' && e.progress > 0 && e.progress < 100).length || 0;
        const totalProgress = enrollmentsData?.reduce((sum: number, e: any) => sum + (e.progress || 0), 0) || 0;

        setStats({
          total,
          active,
          completed,
          inProgress,
          totalProgress: total > 0 ? Math.round(totalProgress / total) : 0,
        });
      } else if (statsData && statsData.length > 0) {
        setStats({
          total: statsData[0].total_enrollments || 0,
          active: statsData[0].active_enrollments || 0,
          completed: statsData[0].completed_enrollments || 0,
          inProgress: statsData[0].in_progress || 0,
          totalProgress: Math.round(statsData[0].avg_progress || 0),
        });
      }

    } catch (error: any) {
      console.error('Error fetching enrollments:', error);
      addError('Failed to load your courses');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    if (user) {
      fetchEnrollments();
    }
  }, [user, fetchEnrollments]);

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      'Beginner': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      'Intermediate': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
      'Advanced': 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    };
    return colors[level] || 'bg-muted/10 text-muted-foreground border-border/20';
  };

  const getStatusBadge = (enrollment: Enrollment) => {
    if (enrollment.status === 'completed') {
      return (
        <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Completed
        </Badge>
      );
    }
    if (enrollment.status === 'active') {
      if (enrollment.progress === 0) {
        return (
          <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">
            <Clock className="h-3 w-3 mr-1" />
            Not Started
          </Badge>
        );
      }
      return (
        <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
          <TrendingUp className="h-3 w-3 mr-1" />
          In Progress
        </Badge>
      );
    }
    if (enrollment.status === 'expired') {
      return (
        <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">
          <AlertCircle className="h-3 w-3 mr-1" />
          Expired
        </Badge>
      );
    }
    return <Badge variant="outline">Dropped</Badge>;
  };

  const getTimeAgo = (dateString: string) => {
    const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString();
  };

  // ============================================
  // HANDLE REFRESH
  // ============================================

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchEnrollments();
    addSuccess('Courses refreshed');
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 bg-muted/40" />
            <Skeleton className="h-4 w-64 bg-muted/30" />
          </div>
          <Skeleton className="h-10 w-32 bg-muted/40 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl bg-muted/40" />
          ))}
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl bg-muted/40" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6 md:space-y-8 max-w-6xl mx-auto p-4 md:p-6">
      {/* Ambient Background Effects */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/40">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 backdrop-blur-md mb-2">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Learning Dashboard</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
            My Learning
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Track your progress and continue learning
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="gap-2 rounded-xl h-10 px-4 bg-card/50 border-border/40 hover:bg-card hover:border-primary/30 transition-all"
          >
            {isRefreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </Button>
          <Link href="/academy">
            <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
              <BookOpen className="h-4 w-4" />
              Browse Courses
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card className="p-4 bg-card/60 backdrop-blur-xl border border-border/40 shadow-lg hover:shadow-xl transition-all group relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] md:text-xs text-muted-foreground font-medium">Total Enrolled</p>
                <p className="text-2xl md:text-3xl font-extrabold mt-1">{stats.total}</p>
              </div>
              <BookOpen className="h-8 w-8 text-primary/60 group-hover:scale-110 transition-transform" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-card/60 backdrop-blur-xl border border-emerald-500/20 shadow-lg hover:shadow-xl transition-all group relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] md:text-xs text-muted-foreground font-medium">In Progress</p>
                <p className="text-2xl md:text-3xl font-extrabold text-emerald-500 mt-1">{stats.active}</p>
              </div>
              <Clock className="h-8 w-8 text-emerald-500/60 group-hover:scale-110 transition-transform" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-card/60 backdrop-blur-xl border border-blue-500/20 shadow-lg hover:shadow-xl transition-all group relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br from-blue-500/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] md:text-xs text-muted-foreground font-medium">Completed</p>
                <p className="text-2xl md:text-3xl font-extrabold text-blue-500 mt-1">{stats.completed}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-blue-500/60 group-hover:scale-110 transition-transform" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-card/60 backdrop-blur-xl border border-purple-500/20 shadow-lg hover:shadow-xl transition-all group relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br from-purple-500/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] md:text-xs text-muted-foreground font-medium">Avg Progress</p>
                <p className="text-2xl md:text-3xl font-extrabold text-purple-500 mt-1">{stats.totalProgress}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500/60 group-hover:scale-110 transition-transform" />
            </div>
          </div>
        </Card>
      </div>

      {/* Enrollments List */}
      {enrollments.length > 0 ? (
        <div className="space-y-4">
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            if (!course) return null;

            // ✅ Determine progress variant based on value
            const progressVariant = enrollment.progress >= 70 
              ? 'success' 
              : enrollment.progress >= 40 
                ? 'warning' 
                : 'default';

            return (
              <Card
                key={enrollment.id}
                className="overflow-hidden bg-card/60 backdrop-blur-xl border border-border/40 hover:border-primary/30 transition-all duration-300 hover:shadow-xl group"
              >
                <div className="absolute -right-20 -top-20 w-48 h-48 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none" />
                
                <div className="p-5 md:p-6 relative z-10">
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    {/* Course Image */}
                    <div className="w-full md:w-28 h-24 md:h-28 rounded-xl bg-muted/20 flex items-center justify-center overflow-hidden flex-shrink-0 border border-border/30">
                      {course.cover_image ? (
                        <img
                          src={course.cover_image}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <BookOpen className="h-8 w-8 text-muted-foreground/30" />
                      )}
                    </div>

                    {/* Course Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/academy/${course.slug}`}
                            className="hover:text-primary transition-colors"
                          >
                            <h3 className="font-bold text-lg line-clamp-1 group-hover:text-primary transition-colors">
                              {course.title}
                            </h3>
                          </Link>
                          <p className="text-sm text-muted-foreground line-clamp-2 md:line-clamp-1">
                            {course.description || 'No description available'}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            <Badge className={cn('rounded-full', getLevelColor(course.level))}>
                              {course.level}
                            </Badge>
                            <Badge variant="outline" className="text-[10px] rounded-full">
                              {course.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                              <Clock className="h-3 w-3" />
                              {course.duration || 'Self-paced'}
                            </span>
                            {course.instructor && (
                              <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                                <User className="h-3 w-3" />
                                {course.instructor}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          {getStatusBadge(enrollment)}
                        </div>
                      </div>

                      {/* ✅ FIXED: Using your Progress component correctly */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Progress</span>
                          <span className="font-semibold">{enrollment.progress}%</span>
                        </div>
                        <Progress 
                          value={enrollment.progress} 
                          variant={progressVariant}
                          size="sm"
                          showLabel={false}
                          className="mt-1"
                          glow={true}
                          animated={true}
                        />
                      </div>

                      {/* Meta & Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 pt-3 border-t border-border/30">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Enrolled {getTimeAgo(enrollment.enrolled_at)}
                          </span>
                          {enrollment.expires_at && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Access until{' '}
                              {new Date(enrollment.expires_at).toLocaleDateString()}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <BookOpen className="h-3 w-3" />
                            {course.lessons_count || 0} lessons
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {enrollment.status === 'active' && (
                            <Link href={`/academy/${course.slug}/learn`}>
                              <Button size="sm" className="gap-2 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                                <Play className="h-3.5 w-3.5" />
                                Continue
                              </Button>
                            </Link>
                          )}
                          {enrollment.status === 'completed' && (
                            <Link href={`/academy/${course.slug}`}>
                              <Button size="sm" variant="outline" className="gap-2 rounded-xl border-border/40">
                                <Eye className="h-3.5 w-3.5" />
                                Review
                              </Button>
                            </Link>
                          )}
                          <Link href={`/academy/${course.slug}`}>
                            <Button size="sm" variant="ghost" className="gap-1 rounded-xl">
                              View Course
                              <ArrowRight className="h-3 w-3" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <Card className="p-12 md:p-16 text-center bg-card/60 backdrop-blur-xl border border-border/40 shadow-xl rounded-3xl">
          <div className="flex flex-col items-center gap-4">
            <div className="h-20 w-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shadow-inner">
              <GraduationCap className="h-10 w-10 text-primary/60" />
            </div>
            <div>
              <h3 className="text-2xl font-bold">No courses yet</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1">
                You haven't enrolled in any courses yet. Start learning today!
              </p>
            </div>
            <Link href="/academy">
              <Button className="mt-2 gap-2 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                <Sparkles className="h-4 w-4" />
                Browse Courses
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Quick Actions */}
      {enrollments.length > 0 && (
        <Card className="p-4 md:p-6 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/20 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shadow-inner">
                <Rocket className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold">Ready to learn more?</h4>
                <p className="text-sm text-muted-foreground">
                  Explore new courses and expand your skills
                </p>
              </div>
            </div>
            <Link href="/academy">
              <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                <BookOpen className="h-4 w-4" />
                Browse All Courses
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}