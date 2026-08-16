'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  BookOpen,
  GraduationCap,
  Clock,
  CheckCircle2,
  Award,
  Users,
  Star,
  Brain,
  Target,
  Calendar,
  TrendingUp,
  BarChart3,
  Trophy,
  Medal,
  Gem,
  Diamond,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Sparkle,
  Wand2,
  Settings,
  Bookmark,
  Tag,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet,
  Printer,
  Send,
  Archive,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  GripVertical,
  GripHorizontal,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List as ListIcon,
  ListOrdered,
  Quote,
  Code as CodeIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Video,
  Music,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck as FileCheckIcon,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Play,
  Eye,
  Info,
  AlertCircle,
  Sparkles,
  Crown,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Target as TargetIcon,
  Users as UsersIcon,
  Award as AwardIcon,
  Search,
  Filter,
  X,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Pause,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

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
  instructor: string | null;
  instructor_avatar: string | null;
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

interface CourseProgress {
  course_id: string;
  total_lessons: number;
  completed_lessons: number;
  progress: number;
  status: string;
}

interface Stats {
  total: number;
  active: number;
  completed: number;
  paused: number;
  expired: number;
  avg_progress: number;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: { label: 'Beginner', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  intermediate: { label: 'Intermediate', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  advanced: { label: 'Advanced', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

const STATUS_CONFIG = {
  active: { label: 'In Progress', icon: Play, className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  completed: { label: 'Completed', icon: CheckCircle2, className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  paused: { label: 'Paused', icon: Pause, className: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  dropped: { label: 'Dropped', icon: X, className: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expired: { label: 'Expired', icon: Clock, className: 'bg-muted/10 text-muted-foreground border-border/20' },
};

const SORT_OPTIONS = [
  { value: 'recent', label: 'Recently Enrolled' },
  { value: 'progress', label: 'Progress' },
  { value: 'title', label: 'Title' },
  { value: 'deadline', label: 'Deadline' },
];

const COLOR_CLASSES: Record<string, string> = {
  primary: 'bg-primary/5 text-primary border-primary/20',
  emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
  amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
  blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
  purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  muted: 'bg-muted/10 text-muted-foreground border-border/20',
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getDaysRemaining = (dateString: string | null) => {
  if (!dateString) return null;
  const diff = Math.ceil((new Date(dateString).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
};

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// =============================================
// MAIN COMPONENT
// =============================================

function MyCoursesContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  // State
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Record<string, Course>>({});
  const [progress, setProgress] = useState<Record<string, CourseProgress>>({});
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchMyCourses = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      // 1. Fetch enrollments
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('academy_course_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .order('enrolled_at', { ascending: false });

      if (enrollmentsError) throw enrollmentsError;
      if (!isMounted.current) return;
      setEnrollments(enrollmentsData || []);

      // 2. Fetch course details
      const courseIds = (enrollmentsData || []).map(e => e.course_id);
      if (courseIds.length > 0) {
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('*')
          .in('id', courseIds);

        if (!coursesError && coursesData && isMounted.current) {
          const courseMap: Record<string, Course> = {};
          coursesData.forEach((c: any) => {
            courseMap[c.id] = c;
          });
          setCourses(courseMap);
        }

        // 3. Fetch lesson progress
        const { data: progressData, error: progressError } = await supabase
          .from('academy_lesson_progress')
          .select('lesson_id, is_completed')
          .eq('user_id', user.id);

        if (!progressError && progressData && isMounted.current) {
          // Get total lessons per course
          const { data: moduleData } = await supabase
            .from('academy_modules')
            .select('id, course_id')
            .in('course_id', courseIds);

          const moduleToCourse: Record<string, string> = {};
          if (moduleData) {
            moduleData.forEach((m: any) => {
              moduleToCourse[m.id] = m.course_id;
            });
          }

          const { data: lessonsData } = await supabase
            .from('academy_lessons')
            .select('id, module_id')
            .in('module_id', Object.keys(moduleToCourse));

          const progressMap: Record<string, CourseProgress> = {};
          
          // Initialize with courses
          courseIds.forEach(cid => {
            progressMap[cid] = {
              course_id: cid,
              total_lessons: 0,
              completed_lessons: 0,
              progress: 0,
              status: 'active',
            };
          });

          // Count total lessons per course
          if (lessonsData) {
            lessonsData.forEach((lesson: any) => {
              const courseId = moduleToCourse[lesson.module_id];
              if (courseId && progressMap[courseId]) {
                progressMap[courseId].total_lessons++;
              }
            });
          }

          // Count completed lessons
          const completedLessonIds = progressData?.filter(p => p.is_completed).map(p => p.lesson_id) || [];
          
          // For each course, count completed lessons
          if (lessonsData) {
            lessonsData.forEach((lesson: any) => {
              const courseId = moduleToCourse[lesson.module_id];
              if (courseId && progressMap[courseId] && completedLessonIds.includes(lesson.id)) {
                progressMap[courseId].completed_lessons++;
              }
            });
          }

          // Calculate progress percentage
          Object.keys(progressMap).forEach(cid => {
            const p = progressMap[cid];
            if (p.total_lessons > 0) {
              p.progress = Math.round((p.completed_lessons / p.total_lessons) * 100);
            }
            // Use enrollment progress as fallback
            const enrollment = enrollmentsData?.find(e => e.course_id === cid);
            if (enrollment && p.progress === 0) {
              p.progress = enrollment.progress || 0;
            }
          });

          setProgress(progressMap);
        }
      }

      // 4. Calculate stats
      const total = enrollmentsData?.length || 0;
      const active = enrollmentsData?.filter(e => e.status === 'active').length || 0;
      const completed = enrollmentsData?.filter(e => e.status === 'completed').length || 0;
      const paused = enrollmentsData?.filter(e => e.status === 'paused').length || 0;
      const expired = enrollmentsData?.filter(e => e.status === 'expired').length || 0;
      const totalProgress = enrollmentsData?.reduce((sum, e) => sum + (e.progress || 0), 0) || 0;
      const avgProgress = total > 0 ? Math.round(totalProgress / total) : 0;

      if (isMounted.current) {
        setStats({
          total,
          active,
          completed,
          paused,
          expired,
          avg_progress: avgProgress,
        });
      }

    } catch (error: any) {
      console.error('Error fetching my courses:', error);
      addError('Failed to load your courses');
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [user, supabase, addError]);

  // ============================================
  // EFFECT - Proper React 19 pattern with mounted flag
  // ============================================

  useEffect(() => {
    let isEffectMounted = true;

    const loadData = async () => {
      if (!isEffectMounted) return;
      await fetchMyCourses();
    };

    void loadData();

    return () => {
      isEffectMounted = false;
    };
  }, [user, fetchMyCourses]);

  // ============================================
  // HELPERS
  // ============================================

  const getCourse = useCallback((courseId: string) => {
    return courses[courseId];
  }, [courses]);

  const getCourseProgress = (courseId: string) => {
    return progress[courseId] || { progress: 0, total_lessons: 0, completed_lessons: 0 };
  };

  const getDaysRemainingForEnrollment = (enrollment: Enrollment) => {
    return getDaysRemaining(enrollment.expires_at);
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.active;
  };

  const getDifficultyConfig = (difficulty: string) => {
    return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
  };

  // ============================================
  // FILTER & SORT
  // ============================================

  const filteredEnrollments = useMemo(() => {
    let filtered = [...enrollments];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(e => {
        const course = getCourse(e.course_id);
        return course?.title.toLowerCase().includes(query) ||
               course?.short_description?.toLowerCase().includes(query) ||
               course?.category?.toLowerCase().includes(query);
      });
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(e => e.status === statusFilter);
    }

    // Difficulty filter
    if (difficultyFilter !== 'all') {
      filtered = filtered.filter(e => {
        const course = getCourse(e.course_id);
        return course?.difficulty === difficultyFilter;
      });
    }

    // Sort
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => new Date(b.enrolled_at).getTime() - new Date(a.enrolled_at).getTime());
        break;
      case 'progress':
        filtered.sort((a, b) => (b.progress || 0) - (a.progress || 0));
        break;
      case 'title':
        filtered.sort((a, b) => {
          const courseA = getCourse(a.course_id);
          const courseB = getCourse(b.course_id);
          return (courseA?.title || '').localeCompare(courseB?.title || '');
        });
        break;
      case 'deadline':
        filtered.sort((a, b) => {
          if (!a.expires_at) return 1;
          if (!b.expires_at) return -1;
          return new Date(a.expires_at).getTime() - new Date(b.expires_at).getTime();
        });
        break;
      default:
        break;
    }

    return filtered;
  }, [enrollments, searchQuery, statusFilter, difficultyFilter, sortBy, getCourse]);

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderStatusBadge = (enrollment: Enrollment) => {
    const config = getStatusConfig(enrollment.status);
    const StatusIcon = config.icon;
    return (
      <Badge className={config.className}>
        <StatusIcon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <MyCoursesSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-150 h-75 bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-100 h-100 bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-75 h-75 bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">My Courses</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Track your enrolled courses and learning progress
              </p>
            </div>
            <Link href="/academy/courses">
              <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" />
                Browse Courses
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <StatCard
              label="Total"
              value={stats.total}
              icon={BookOpen}
              color="primary"
            />
            <StatCard
              label="In Progress"
              value={stats.active}
              icon={Play}
              color="blue"
            />
            <StatCard
              label="Completed"
              value={stats.completed}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Paused"
              value={stats.paused}
              icon={Pause}
              color="amber"
            />
            <StatCard
              label="Expired"
              value={stats.expired}
              icon={Clock}
              color="muted"
            />
            <StatCard
              label="Avg Progress"
              value={`${stats.avg_progress}%`}
              icon={TrendingUp}
              color="purple"
            />
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search your courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2 flex-wrap">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>

            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
                <SelectItem value="expert">Expert</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex gap-0.5 border border-border/40 rounded-xl p-0.5 bg-background/50">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  viewMode === 'grid'
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  viewMode === 'list'
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                )}
              >
                <ListIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{filteredEnrollments.length}</span> of{' '}
            <span className="font-medium">{enrollments.length}</span> courses
          </p>
          {filteredEnrollments.length !== enrollments.length && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setDifficultyFilter('all');
                setSortBy('recent');
              }}
              className="text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Courses Grid/List */}
        {filteredEnrollments.length > 0 ? (
          <div className={cn(
            "gap-4",
            viewMode === 'grid'
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              : "space-y-4"
          )}>
            {filteredEnrollments.map((enrollment) => {
              const course = getCourse(enrollment.course_id);
              if (!course) return null;
              const courseProgress = getCourseProgress(enrollment.course_id);
              const daysLeft = getDaysRemainingForEnrollment(enrollment);
              const difficulty = getDifficultyConfig(course.difficulty);

              if (viewMode === 'list') {
                return (
                  <CourseListItem
                    key={enrollment.id}
                    course={course}
                    enrollment={enrollment}
                    progress={courseProgress}
                    daysLeft={daysLeft}
                    difficulty={difficulty}
                    renderStatusBadge={renderStatusBadge}
                  />
                );
              }

              return (
                <CourseGridItem
                  key={enrollment.id}
                  course={course}
                  enrollment={enrollment}
                  progress={courseProgress}
                  daysLeft={daysLeft}
                  difficulty={difficulty}
                  renderStatusBadge={renderStatusBadge}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            difficultyFilter={difficultyFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setDifficultyFilter('all');
            }}
          />
        )}
      </div>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}

function StatCard({ label, value, icon: Icon, color }: StatCardProps) {
  const colorClass = COLOR_CLASSES[color] || COLOR_CLASSES.primary;

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClass)}>
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        </div>
      </div>
    </Card>
  );
}

interface CourseGridItemProps {
  course: Course;
  enrollment: Enrollment;
  progress: CourseProgress;
  daysLeft: number | null;
  difficulty: { label: string; emoji: string; color: string };
  renderStatusBadge: (enrollment: Enrollment) => React.ReactNode;
}

function CourseGridItem({ course, enrollment, progress, daysLeft, difficulty, renderStatusBadge }: CourseGridItemProps) {
  // Handle null/undefined image URLs
  const imageUrl = course.cover_image_url || course.thumbnail_url || '/placeholder-course.jpg';
  const hasImage = !!(course.cover_image_url || course.thumbnail_url);

  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group">
      <div className="relative h-40 bg-linear-to-br from-primary/10 to-primary/5">
        {hasImage ? (
          <Image
            src={imageUrl}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            width={400}
            height={160}
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">📚</div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />
        <div className="absolute top-3 right-3">
          {renderStatusBadge(enrollment)}
        </div>
        <div className="absolute bottom-3 left-3">
          <Badge className={cn('text-[10px] font-medium border-0', difficulty.color)}>
            {difficulty.emoji} {difficulty.label}
          </Badge>
        </div>
        {daysLeft !== null && daysLeft <= 7 && daysLeft > 0 && enrollment.status !== 'completed' && (
          <div className="absolute bottom-3 right-3">
            <Badge className="bg-linear-to-r from-amber-500 to-red-500 text-white border-0 text-[10px] animate-pulse">
              <Clock className="h-3 w-3 mr-1" />
              {daysLeft} days left
            </Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <Link href={`/academy/courses/${course.slug}`}>
          <h3 className="font-semibold hover:text-primary transition-colors line-clamp-1">
            {course.title}
          </h3>
        </Link>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
          {course.short_description || 'No description'}
        </p>
        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <BookOpen className="h-3 w-3" />
            {progress.total_lessons || 0} lessons
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {course.estimated_duration || 0} min
          </span>
          {course.rating > 0 && (
            <span className="flex items-center gap-1 text-amber-500">
              <Star className="h-3 w-3 fill-amber-500" />
              {course.rating.toFixed(1)}
            </span>
          )}
        </div>
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress.progress || 0}%</span>
          </div>
          <Progress value={progress.progress || 0} className="h-1.5 bg-muted/30" />
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="text-xs text-muted-foreground">
            {enrollment.status === 'completed' ? (
              <span className="text-emerald-500">✅ Completed</span>
            ) : (
              <span>{progress.completed_lessons || 0}/{progress.total_lessons || 0} completed</span>
            )}
          </div>
          <Link href={`/academy/courses/${course.slug}/learn`}>
            <Button variant="ghost" size="sm" className="h-8 rounded-xl text-xs gap-1">
              {enrollment.status === 'completed' ? 'Review' : 'Continue'}
              <ArrowUpRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

interface CourseListItemProps {
  course: Course;
  enrollment: Enrollment;
  progress: CourseProgress;
  daysLeft: number | null;
  difficulty: { label: string; emoji: string; color: string };
  renderStatusBadge: (enrollment: Enrollment) => React.ReactNode;
}

function CourseListItem({ course, enrollment, progress, daysLeft, difficulty, renderStatusBadge }: CourseListItemProps) {
  // Handle null/undefined image URLs
  const imageUrl = course.cover_image_url || course.thumbnail_url || '/placeholder-course.jpg';
  const hasImage = !!(course.cover_image_url || course.thumbnail_url);

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative h-32 sm:h-auto sm:w-48 shrink-0 rounded-xl overflow-hidden bg-linear-to-br from-primary/10 to-primary/5">
          {hasImage ? (
            <Image
              src={imageUrl}
              alt={course.title}
              className="w-full h-full object-cover"
              width={192}
              height={128}
              unoptimized
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl">📚</div>
          )}
          <div className="absolute top-2 right-2">
            {renderStatusBadge(enrollment)}
          </div>
          <div className="absolute bottom-2 left-2">
            <Badge className={cn('text-[10px] font-medium border-0', difficulty.color)}>
              {difficulty.emoji} {difficulty.label}
            </Badge>
          </div>
          {daysLeft !== null && daysLeft <= 7 && daysLeft > 0 && enrollment.status !== 'completed' && (
            <div className="absolute bottom-2 right-2">
              <Badge className="bg-linear-to-r from-amber-500 to-red-500 text-white border-0 text-[10px] animate-pulse">
                <Clock className="h-3 w-3 mr-1" />
                {daysLeft} days left
              </Badge>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <Link href={`/academy/courses/${course.slug}`}>
            <h3 className="font-semibold hover:text-primary transition-colors">
              {course.title}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
            {course.short_description || course.description || 'No description'}
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <BookOpen className="h-3 w-3" />
              {progress.total_lessons || 0} lessons
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {course.estimated_duration || 0} min
            </span>
            {course.rating > 0 && (
              <span className="flex items-center gap-1 text-amber-500">
                <Star className="h-3 w-3 fill-amber-500" />
                {course.rating.toFixed(1)}
              </span>
            )}
            {course.instructor && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1">
                  {course.instructor_avatar ? (
                    <Image
                      src={course.instructor_avatar}
                      alt={course.instructor}
                      className="h-4 w-4 rounded-full object-cover"
                      width={16}
                      height={16}
                      unoptimized
                    />
                  ) : (
                    <div className="h-4 w-4 rounded-full bg-primary/10 flex items-center justify-center text-[8px] font-bold text-primary">
                      {getInitials(course.instructor)}
                    </div>
                  )}
                  {course.instructor}
                </span>
              </>
            )}
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{progress.progress || 0}%</span>
            </div>
            <Progress value={progress.progress || 0} className="h-1.5 bg-muted/30" />
          </div>
          <div className="flex items-center justify-between mt-3">
            <div className="text-xs text-muted-foreground">
              {enrollment.status === 'completed' ? (
                <span className="text-emerald-500">✅ Completed</span>
              ) : (
                <span>{progress.completed_lessons || 0}/{progress.total_lessons || 0} completed</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {enrollment.status !== 'completed' && enrollment.status !== 'expired' && (
                <Link href={`/academy/courses/${course.slug}/learn`}>
                  <Button size="sm" className="rounded-xl gap-1 h-8">
                    Continue
                    <Play className="h-3 w-3" />
                  </Button>
                </Link>
              )}
              {enrollment.status === 'completed' && (
                <Link href={`/academy/courses/${course.slug}`}>
                  <Button variant="outline" size="sm" className="rounded-xl h-8 gap-1">
                    <Eye className="h-3 w-3" />
                    View
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

interface EmptyStateProps {
  searchQuery: string;
  statusFilter: string;
  difficultyFilter: string;
  onClearFilters: () => void;
}

function EmptyState({ searchQuery, statusFilter, difficultyFilter, onClearFilters }: EmptyStateProps) {
  const hasFilters = searchQuery || statusFilter !== 'all' || difficultyFilter !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <BookOpen className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching courses' : 'No courses yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Start your learning journey by enrolling in a course'}
          </p>
        </div>
        {hasFilters ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="rounded-xl mt-2"
          >
            Clear filters
          </Button>
        ) : (
          <Link href="/academy/courses">
            <Button className="rounded-xl gap-2">
              <Plus className="h-4 w-4" />
              Browse Courses
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

function MyCoursesSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mt-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function MyCoursesPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('My courses page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <MyCoursesContent />
    </ErrorBoundary>
  );
}