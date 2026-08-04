// src/app/(dashboard)/dashboard/academy/page.tsx
// This is the USER "My Learning" page

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
// ✅ FIXED: Add AlertCircle to imports
  // ... other imports
  AlertCircle, // ✅ Added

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
  AlertCircle, // ✅ Added missing AlertCircle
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

// ============================================
// COMPONENT
// ============================================

export default function MyLearningPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    completed: 0,
    inProgress: 0,
    totalProgress: 0,
  });

  // ============================================
  // FETCH ENROLLMENTS
  // ============================================

  const fetchEnrollments = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      // Get enrollments with course data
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

      // Calculate stats
      const total = transformedData.length;
      const active = transformedData.filter(e => e.status === 'active').length;
      const completed = transformedData.filter(e => e.status === 'completed').length;
      const inProgress = transformedData.filter(e => e.status === 'active' && e.progress > 0 && e.progress < 100).length;
      const totalProgress = transformedData.reduce((sum, e) => sum + (e.progress || 0), 0);

      setStats({
        total,
        active,
        completed,
        inProgress,
        totalProgress: total > 0 ? Math.round(totalProgress / total) : 0,
      });

    } catch (error: any) {
      console.error('Error fetching enrollments:', error);
      addError('Failed to load your courses');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    if (user) {
      fetchEnrollments();
    }
  }, [user, fetchEnrollments]);

  // ============================================
  // GET LEVEL COLOR
  // ============================================

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      'Beginner': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      'Intermediate': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
      'Advanced': 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    };
    return colors[level] || 'bg-muted/10 text-muted-foreground border-border/20';
  };

  // ============================================
  // GET STATUS BADGE
  // ============================================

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

  // ============================================
  // GET TIME AGO
  // ============================================

  const getTimeAgo = (dateString: string) => {
    const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString();
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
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
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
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
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            My Learning
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track your progress and continue learning
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Total Enrolled</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <BookOpen className="h-8 w-8 text-primary/60" />
          </div>
        </Card>
        <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold text-emerald-500">{stats.active}</p>
            </div>
            <Clock className="h-8 w-8 text-emerald-500/60" />
          </div>
        </Card>
        <Card className="p-4 bg-blue-500/5 border-blue-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold text-blue-500">{stats.completed}</p>
            </div>
            <CheckCircle2 className="h-8 w-8 text-blue-500/60" />
          </div>
        </Card>
        <Card className="p-4 bg-purple-500/5 border-purple-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Avg Progress</p>
              <p className="text-2xl font-bold text-purple-500">{stats.totalProgress}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-500/60" />
          </div>
        </Card>
      </div>

      {/* Enrollments List */}
      {enrollments.length > 0 ? (
        <div className="space-y-4">
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            if (!course) return null;

            return (
              <Card
                key={enrollment.id}
                className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all"
              >
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    {/* Course Image */}
                    <div className="w-24 h-24 rounded-lg bg-muted/20 flex items-center justify-center overflow-hidden flex-shrink-0">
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
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/academy/${course.slug}`}
                            className="hover:text-primary transition-colors"
                          >
                            <h3 className="font-bold text-lg line-clamp-1">
                              {course.title}
                            </h3>
                          </Link>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {course.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <Badge className={getLevelColor(course.level)}>
                              {course.level}
                            </Badge>
                            <Badge variant="outline" className="text-[10px]">
                              {course.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              <Clock className="h-3 w-3 inline mr-0.5" />
                              {course.duration}
                            </span>
                            {course.instructor && (
                              <span className="text-xs text-muted-foreground">
                                • <User className="h-3 w-3 inline mr-0.5" />
                                {course.instructor}
                              </span>
                            )}
                          </div>
                        </div>
                        {getStatusBadge(enrollment)}
                      </div>

                      {/* Progress */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Progress</span>
                          <span>{enrollment.progress}%</span>
                        </div>
                        <Progress value={enrollment.progress} className="h-2 mt-1" />
                      </div>

                      {/* Meta & Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t border-border/30">
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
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
                            {course.lessons_count} lessons
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {enrollment.status === 'active' && (
                            <Link href={`/academy/${course.slug}/learn`}>
                              <Button size="sm" className="gap-2 shadow-lg shadow-primary/20">
                                <Play className="h-3.5 w-3.5" />
                                Continue
                              </Button>
                            </Link>
                          )}
                          {enrollment.status === 'completed' && (
                            <Link href={`/academy/${course.slug}`}>
                              <Button size="sm" variant="outline" className="gap-2">
                                <Eye className="h-3.5 w-3.5" />
                                Review
                              </Button>
                            </Link>
                          )}
                          <Link href={`/academy/${course.slug}`}>
                            <Button size="sm" variant="ghost" className="gap-1">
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
        <Card className="p-12 text-center bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex flex-col items-center gap-3">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <GraduationCap className="h-8 w-8 text-primary/60" />
            </div>
            <h3 className="text-xl font-semibold">No courses yet</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              You haven't enrolled in any courses yet. Start learning today!
            </p>
            <Link href="/academy">
              <Button className="mt-2 gap-2 shadow-lg shadow-primary/20">
                <Sparkles className="h-4 w-4" />
                Browse Courses
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Quick Actions */}
      <Card className="p-4 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Rocket className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">Ready to learn more?</h4>
              <p className="text-sm text-muted-foreground">
                Explore new courses and expand your skills
              </p>
            </div>
          </div>
          <Link href="/academy">
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <BookOpen className="h-4 w-4" />
              Browse All Courses
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
