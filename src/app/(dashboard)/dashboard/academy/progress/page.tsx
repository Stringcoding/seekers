// app/(dashboard)/dashboard/academy/progress/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  TrendingDown,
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
  ArrowRight,
  GraduationCap,
  Medal,
  Star,
  Trophy,
  Crown,
  Shield,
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
  Globe,
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  X,
  BarChart4,
  PieChart,
  LineChart,
  Activity,
  Flame,
  AwardIcon,
  Timer,
  Users,
  MessageCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
// ✅ FIX 1: Added Error Boundary import
import { ErrorBoundary } from '@/components/shared/error-boundary';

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
  expires_at: string;
  completed_at: string | null;
  amount_paid: number | null;
  payment_status: string | null;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  level: string;
  category: string;
  duration: string;
  lessons_count: number;
  cover_image: string | null;
  instructor: string | null;
  enrolled_count: number;
  rating: number;
}

interface ProgressStats {
  total_courses: number;
  completed_courses: number;
  in_progress_courses: number;
  expired_courses: number;
  average_progress: number;
  total_lessons_completed: number;
  total_lessons: number;
  total_hours_spent: number;
  courses_by_level: {
    beginner: number;
    intermediate: number;
    advanced: number;
  };
  courses_by_category: Record<string, number>;
  weekly_progress: {
    week: string;
    progress: number;
    enrollments: number;
  }[];
  monthly_completions: number;
  streak_days: number;
}

// =============================================
// CONSTANTS
// =============================================

const LEVEL_COLORS: Record<string, string> = {
  beginner: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  intermediate: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  advanced: 'bg-red-500/10 text-red-500 border-red-500/20',
};

const LEVEL_ICONS: Record<string, React.ReactNode> = {
  beginner: <GraduationCap className="h-4 w-4" />,
  intermediate: <Target className="h-4 w-4" />,
  advanced: <Crown className="h-4 w-4" />,
};

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'AI Training': <Bot className="h-4 w-4" />,
  'Prompt Engineering': <PenTool className="h-4 w-4" />,
  'Data Annotation': <Database className="h-4 w-4" />,
  'Machine Learning': <Cpu className="h-4 w-4" />,
  'Languages': <Languages className="h-4 w-4" />,
  'AI Safety': <Shield className="h-4 w-4" />,
  'Career': <TrendingUp className="h-4 w-4" />,
  'Software Engineering': <Code className="h-4 w-4" />,
  'Mathematics': <Brain className="h-4 w-4" />,
  'Physics': <Brain className="h-4 w-4" />,
  'Chemistry': <Brain className="h-4 w-4" />,
  'Biology': <Brain className="h-4 w-4" />,
  'Healthcare': <Shield className="h-4 w-4" />,
  'Finance': <TrendingUp className="h-4 w-4" />,
  'Legal': <Shield className="h-4 w-4" />,
  'Education': <BookOpen className="h-4 w-4" />,
};

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
  trend?: number;
}

function StatsCard({ label, value, icon, color, subValue, trend }: StatsCardProps) {
  return (
    <Card className={cn(
      "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
      "hover:border-primary/20 hover:shadow-lg"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-0.5 text-xs mt-1",
              trend > 0 ? "text-emerald-500" : "text-rose-500"
            )}>
              {trend > 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
          color
        )}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

interface CourseProgressCardProps {
  enrollment: Enrollment;
  course: Course;
  onContinue: (slug: string) => void;
}

function CourseProgressCard({ enrollment, course, onContinue }: CourseProgressCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getStatusBadge = () => {
    switch (enrollment.status) {
      case 'active':
        return <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">In Progress</Badge>;
      case 'completed':
        return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Completed</Badge>;
      case 'expired':
        return <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">Expired</Badge>;
      case 'dropped':
        return <Badge className="bg-muted/10 text-muted-foreground border-border/20">Dropped</Badge>;
      default:
        return null;
    }
  };

  const getLevelColor = (level: string) => {
    return LEVEL_COLORS[level.toLowerCase()] || 'bg-muted/10 text-muted-foreground border-border/20';
  };

  return (
    <Card
      className={cn(
        "overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
        "hover:border-primary/30 hover:shadow-lg"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <Link href={`/academy/${course.slug}`} className="hover:text-primary transition-colors">
              <h3 className="font-semibold text-sm line-clamp-1">{course.title}</h3>
            </Link>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge className={getLevelColor(course.level)}>
                {LEVEL_ICONS[course.level.toLowerCase()]}
                <span className="ml-1">{course.level}</span>
              </Badge>
              {getStatusBadge()}
            </div>
            {course.instructor && (
              <p className="text-xs text-muted-foreground mt-1">
                Instructor: {course.instructor}
              </p>
            )}
          </div>
          <div className="text-right ml-4">
            <p className="text-sm font-semibold">{enrollment.progress}%</p>
            <p className="text-xs text-muted-foreground">
              {enrollment.status === 'active' ? 'Active' : 'Complete'}
            </p>
          </div>
        </div>

        <Progress value={enrollment.progress} className="h-2 mt-3" />

        <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <BookOpen className="h-3 w-3" />
              {course.lessons_count} lessons
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {course.duration}
            </span>
            {enrollment.enrolled_at && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDistanceToNow(new Date(enrollment.enrolled_at), { addSuffix: true })}
              </span>
            )}
          </div>
          {enrollment.status === 'active' && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs gap-1 hover:text-primary"
              onClick={() => onContinue(course.slug)}
            >
              Continue
              <ChevronRight className="h-3 w-3" />
            </Button>
          )}
          {enrollment.status === 'completed' && (
            <Badge variant="outline" className="text-[10px]">
              <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-500" />
              Completed
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// ✅ FIX 2: Fixed formatDistanceToNow with addSuffix support
// =============================================

function formatDistanceToNow(date: Date, options?: { addSuffix: boolean }): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  const suffix = options?.addSuffix ? ' ago' : '';
  
  if (diff < 60) return options?.addSuffix ? 'just now' : 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m${suffix}`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h${suffix}`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d${suffix}`;
  if (diff < 2592000) return `${Math.floor(diff / 604800)}w${suffix}`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// =============================================
// CONTENT COMPONENT
// =============================================

function ProgressContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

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

      const enrollList = enrollmentsData || [];
      setEnrollments(enrollList);

      // Fetch courses
      if (enrollList.length > 0) {
        const courseIds = enrollList.map(e => e.course_id);
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('id, title, slug, level, category, duration, lessons_count, cover_image, instructor, enrolled_count, rating')
          .in('id', courseIds);

        if (coursesError) throw coursesError;

        setCourses(coursesData || []);

        // Calculate stats
        const total_courses = enrollList.length;
        const completed_courses = enrollList.filter(e => e.status === 'completed').length;
        const in_progress_courses = enrollList.filter(e => e.status === 'active').length;
        const expired_courses = enrollList.filter(e => e.status === 'expired').length;
        
        const totalProgress = enrollList.reduce((sum, e) => sum + (e.progress || 0), 0);
        const average_progress = total_courses > 0 ? Math.round(totalProgress / total_courses) : 0;

        const total_lessons = coursesData.reduce((sum, c) => sum + (c.lessons_count || 0), 0);
        const total_lessons_completed = Math.round(total_lessons * (average_progress / 100));

        // Estimate hours spent (1 lesson = ~30 min)
        const total_hours_spent = Math.round(total_lessons_completed * 0.5);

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
        const weeklyProgress = generateWeeklyProgress(enrollList);

        // Monthly completions
        const monthStart = new Date();
        monthStart.setMonth(monthStart.getMonth() - 1);
        const monthly_completions = enrollList.filter(e => 
          e.status === 'completed' && 
          e.completed_at && 
          new Date(e.completed_at) >= monthStart
        ).length;

        // Streak days (simplified - using enrollment dates)
        const streak_days = calculateStreak(enrollList);

        setStats({
          total_courses,
          completed_courses,
          in_progress_courses,
          expired_courses,
          average_progress,
          total_lessons_completed,
          total_lessons,
          total_hours_spent,
          courses_by_level: levelCounts,
          courses_by_category: categoryCounts,
          weekly_progress: weeklyProgress,
          monthly_completions,
          streak_days,
        });
      } else {
        setStats({
          total_courses: 0,
          completed_courses: 0,
          in_progress_courses: 0,
          expired_courses: 0,
          average_progress: 0,
          total_lessons_completed: 0,
          total_lessons: 0,
          total_hours_spent: 0,
          courses_by_level: { beginner: 0, intermediate: 0, advanced: 0 },
          courses_by_category: {},
          weekly_progress: [],
          monthly_completions: 0,
          streak_days: 0,
        });
      }

    } catch (error: any) {
      console.error('Error fetching progress data:', error);
      addError('Failed to load progress data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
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

      const weekEnrollments = enrollments.filter(e => {
        const enrolled = new Date(e.enrolled_at);
        return enrolled >= weekStart && enrolled <= weekEnd;
      });

      const avgProgress = weekEnrollments.length > 0 
        ? Math.round(weekEnrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / weekEnrollments.length)
        : 0;

      weeks.push({
        week: `Week ${4 - i}`,
        progress: avgProgress,
        enrollments: weekEnrollments.length,
      });
    }

    return weeks;
  };

  // ============================================
  // CALCULATE STREAK
  // ============================================

  const calculateStreak = (enrollments: Enrollment[]): number => {
    if (enrollments.length === 0) return 0;
    
    // Sort by enrollment date
    const sorted = [...enrollments].sort((a, b) => 
      new Date(a.enrolled_at).getTime() - new Date(b.enrolled_at).getTime()
    );

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (let i = sorted.length - 1; i >= 0; i--) {
      const enrolled = new Date(sorted[i].enrolled_at);
      enrolled.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((currentDate.getTime() - enrolled.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays <= 1) {
        streak++;
        currentDate = new Date(enrolled);
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (diffDays <= 7) {
        break;
      }
    }

    return streak;
  };

  // ============================================
  // GET COURSE FOR ENROLLMENT
  // ============================================

  const getCourseForEnrollment = (enrollment: Enrollment) => {
    return courses.find(c => c.id === enrollment.course_id);
  };

  // ============================================
  // FILTER ENROLLMENTS
  // ============================================

  const filteredEnrollments = useMemo(() => {
    let filtered = [...enrollments];

    // Search
    if (searchQuery) {
      filtered = filtered.filter(e => {
        const course = getCourseForEnrollment(e);
        return course?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
               course?.category?.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(e => e.status === filterStatus);
    }

    return filtered;
  }, [enrollments, searchQuery, filterStatus]);

  // ============================================
  // CONTINUE LEARNING
  // ============================================

  const handleContinue = (slug: string) => {
    router.push(`/academy/${slug}/learn`);
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  if (!stats || stats.total_courses === 0) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Learning Progress
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track your learning journey and achievements
            </p>
          </div>
        </div>
        <div className="text-center py-16 border rounded-xl bg-muted/10">
          <div className="flex flex-col items-center gap-3">
            <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center">
              <Target className="h-8 w-8 text-muted-foreground/60" />
            </div>
            <h3 className="text-xl font-semibold">No learning data yet</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Enroll in a course and start learning to see your progress here.
            </p>
            <Link href="/academy">
              <Button className="mt-2 gap-2 shadow-lg shadow-primary/20">
                <Sparkles className="h-4 w-4" />
                Browse Courses
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER WITH DATA
  // ============================================

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Learning Progress
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track your learning journey and achievements
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchData();
                addSuccess('Progress data refreshed');
              }}
              disabled={isRefreshing}
              className="gap-2"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <StatsCard
          label="Enrolled"
          value={stats.total_courses}
          icon={<BookOpen className="h-5 w-5 text-blue-500" />}
          color="bg-blue-500/10"
        />
        <StatsCard
          label="Completed"
          value={stats.completed_courses}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
          color="bg-emerald-500/10"
          subValue={`${stats.total_courses > 0 ? Math.round((stats.completed_courses / stats.total_courses) * 100) : 0}% rate`}
        />
        <StatsCard
          label="In Progress"
          value={stats.in_progress_courses}
          icon={<Clock className="h-5 w-5 text-amber-500" />}
          color="bg-amber-500/10"
        />
        <StatsCard
          label="Avg Progress"
          value={`${stats.average_progress}%`}
          icon={<TrendingUp className="h-5 w-5 text-purple-500" />}
          color="bg-purple-500/10"
        />
        <StatsCard
          label="Hours Spent"
          value={stats.total_hours_spent}
          icon={<Timer className="h-5 w-5 text-cyan-500" />}
          color="bg-cyan-500/10"
          subValue={`${stats.total_lessons_completed} lessons completed`}
        />
        <StatsCard
          label="Day Streak"
          value={stats.streak_days}
          icon={<Flame className="h-5 w-5 text-orange-500" />}
          color="bg-orange-500/10"
          subValue={`${stats.monthly_completions} completed this month`}
        />
      </div>

      {/* Progress Overview */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Overall Progress */}
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            Overall Progress
          </h3>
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
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Average Completion</span>
                <span className="font-semibold">{stats.average_progress}%</span>
              </div>
              <Progress value={stats.average_progress} className="h-2 mt-1" />
            </div>
          </div>
        </Card>

        {/* Weekly Progress */}
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            Weekly Progress
          </h3>
          {stats.weekly_progress.length > 0 ? (
            <div className="space-y-3">
              {stats.weekly_progress.map((week, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{week.week}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {week.enrollments} enrollments
                      </span>
                      <span className="font-semibold">{week.progress}%</span>
                    </div>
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
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-primary" />
            Courses by Level
          </h3>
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
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <PieChart className="h-4 w-4 text-primary" />
            Courses by Category
          </h3>
          {Object.keys(stats.courses_by_category).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(stats.courses_by_category)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([category, count]) => (
                  <div key={category}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        {CATEGORY_ICONS[category] || <BookOpen className="h-3 w-3" />}
                        {category}
                      </span>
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
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">Your Courses</h3>
            <Badge variant="secondary" className="text-xs">
              {filteredEnrollments.length} active
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-8 w-48 text-sm bg-background/50 border-border/60 rounded-lg"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="h-8 w-32 text-sm rounded-lg">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredEnrollments.length > 0 ? (
          <div className="space-y-3">
            {filteredEnrollments.map((enrollment) => {
              const course = getCourseForEnrollment(enrollment);
              if (!course) return null;
              return (
                <CourseProgressCard
                  key={enrollment.id}
                  enrollment={enrollment}
                  course={course}
                  onContinue={handleContinue}
                />
              );
            })}
          </div>
        ) : (
          <Card className="p-8 text-center bg-background/60 backdrop-blur-xl border border-border/50">
            <p className="text-sm text-muted-foreground">
              {searchQuery || filterStatus !== 'all'
                ? 'No courses match your search filters'
                : 'You haven\'t enrolled in any courses yet'}
            </p>
            {(searchQuery || filterStatus !== 'all') && (
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setSearchQuery('');
                  setFilterStatus('all');
                }}
              >
                Clear filters
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}

// =============================================
// ✅ FIX 1: MAIN EXPORT WITH ERROR BOUNDARY
// =============================================

export default function LearningProgressPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Learning Progress page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <ProgressContent />
    </ErrorBoundary>
  );
}