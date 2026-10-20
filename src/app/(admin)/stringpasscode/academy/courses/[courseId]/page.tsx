'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  BookOpen,
  ChevronLeft,
  Edit,
  Trash2,
  Plus,
  Users,
  Star,
  Clock,
  Award,
  Crown,
  Globe,
  Lock,
  Eye,
  ExternalLink,
  Copy,
  Check,
  MoreVertical,
  ArrowRight,
  BarChart3,
  TrendingUp,
  Calendar,
  FileText,
  List,
  Play,
  Target,
  Settings,
  Save,
  X,
  Loader2,
  AlertCircle,
  RefreshCw,
  Archive,
  Mail,
  Share2,
  Download,
  Printer,
  MessageCircle,
  Heart,
  Activity,
  Timer,
  Zap,
  Flame,
  Rocket,
  Sparkles,
  Wand2,
  Tag,
  Info,
  AlertTriangle,
  CheckCircle2,
  Users as UsersIcon,
  Award as AwardIcon,
  GraduationCap,
  LayoutGrid,
  List as ListIcon,
  ChevronDown,
  ChevronUp,
  GripVertical,
  GripHorizontal,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List as ListIcon2,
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
  FileCheck,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Undo2,
  Redo2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  created_by: string | null;
  // Aggregated
  lessons_count: number;
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  instructor: string | null;
  instructor_avatar: string | null;
  instructor_bio: string | null;
}

interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order_number: number;
  created_at: string;
  updated_at: string;
  lessons_count: number;
}

interface Enrollment {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  status: 'active' | 'completed' | 'paused' | 'dropped' | 'expired';
  progress: number;
  enrolled_at: string;
  completed_at: string | null;
  expires_at: string | null;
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
  published: {
    label: 'Published',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  draft: {
    label: 'Draft',
    icon: FileText,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  },
  archived: {
    label: 'Archived',
    icon: Archive,
    className: 'bg-muted/10 text-muted-foreground border-border/20'
  },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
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

function AdminCourseDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const supabase = createClient();
  const courseId = params?.courseId as string;

  // State
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [stats, setStats] = useState<{
    total_students: number;
    active_students: number;
    completed_students: number;
    avg_progress: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'modules' | 'students'>('overview');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchCourseDetail = useCallback(async () => {
    if (!courseId || !isAdmin) return;
    setIsLoading(true);

    try {
      // 1. Fetch course
      const { data: courseData, error: courseError } = await supabase
        .from('academy_courses')
        .select(`
          *,
          academy_lessons(count),
          academy_course_enrollments(count)
        `)
        .eq('id', courseId)
        .single();

      if (courseError || !courseData) {
        addError('Course not found');
        router.push('/stringpasscode/academy/courses');
        return;
      }

      const transformedCourse = {
        ...courseData,
        lessons_count: courseData.academy_lessons?.[0]?.count || 0,
        enrolled_count: courseData.academy_course_enrollments?.[0]?.count || 0,
      };
      setCourse(transformedCourse);

      // 2. Fetch modules
      const { data: modulesData, error: modulesError } = await supabase
        .from('academy_modules')
        .select(`
          *,
          academy_lessons(count)
        `)
        .eq('course_id', courseId)
        .order('order_number', { ascending: true });

      if (!modulesError && modulesData) {
        const transformedModules = modulesData.map((module: any) => ({
          ...module,
          lessons_count: module.academy_lessons?.[0]?.count || 0,
        }));
        setModules(transformedModules);
      }

      // 3. Fetch recent enrollments (last 10)
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('academy_course_enrollments')
        .select(`
          *,
          profiles!user_id (
            full_name,
            email
          )
        `)
        .eq('course_id', courseId)
        .order('enrolled_at', { ascending: false })
        .limit(10);

      if (!enrollmentsError && enrollmentsData) {
        const transformedEnrollments = enrollmentsData.map((enrollment: any) => ({
          ...enrollment,
          user_name: enrollment.profiles?.full_name || 'Unknown',
          user_email: enrollment.profiles?.email || 'No email',
        }));
        setEnrollments(transformedEnrollments);
      }

      // 4. Calculate stats
      const { data: allEnrollments, error: statsError } = await supabase
        .from('academy_course_enrollments')
        .select('status, progress')
        .eq('course_id', courseId);

      if (!statsError && allEnrollments) {
        const total = allEnrollments.length;
        const active = allEnrollments.filter(e => e.status === 'active').length;
        const completed = allEnrollments.filter(e => e.status === 'completed').length;
        const avgProgress = total > 0 
          ? Math.round(allEnrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / total)
          : 0;

        setStats({
          total_students: total,
          active_students: active,
          completed_students: completed,
          avg_progress: avgProgress,
        });
      }

    } catch (error: any) {
      console.error('Error fetching course detail:', error);
      addError('Failed to load course details');
    } finally {
      setIsLoading(false);
    }
  }, [courseId, isAdmin, supabase, addError, router]);

  useEffect(() => {
    fetchCourseDetail();
  }, [fetchCourseDetail]);

  // ============================================
  // COURSE OPERATIONS
  // ============================================

  const handleToggleStatus = async () => {
    if (!course) return;

    try {
      const newStatus = course.status === 'published' ? 'draft' : 'published';
      const { error } = await supabase
        .from('academy_courses')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', course.id);

      if (error) throw error;

      setCourse({ ...course, status: newStatus });
      addSuccess(`Course ${newStatus === 'published' ? 'published' : 'unpublished'} successfully`);
      fetchCourseDetail();

    } catch (error: any) {
      console.error('Error toggling status:', error);
      addError('Failed to update course status');
    }
  };

  const handleToggleFeatured = async () => {
    if (!course) return;

    try {
      const newStatus = !course.is_featured;
      const { error } = await supabase
        .from('academy_courses')
        .update({ 
          is_featured: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', course.id);

      if (error) throw error;

      setCourse({ ...course, is_featured: newStatus });
      addSuccess(`Course ${newStatus ? 'featured' : 'unfeatured'} successfully`);
      fetchCourseDetail();

    } catch (error: any) {
      console.error('Error toggling featured:', error);
      addError('Failed to update course status');
    }
  };

  const handleArchive = async () => {
    if (!course) return;
    setIsDeleting(true);

    try {
      const newStatus = course.status === 'archived' ? 'draft' : 'archived';
      const { error } = await supabase
        .from('academy_courses')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', course.id);

      if (error) throw error;

      setCourse({ ...course, status: newStatus });
      setDeleteDialogOpen(false);
      addSuccess(`Course ${newStatus === 'archived' ? 'archived' : 'restored'} successfully`);
      fetchCourseDetail();

    } catch (error: any) {
      console.error('Error archiving course:', error);
      addError('Failed to archive course');
    } finally {
      setIsDeleting(false);
    }
  };

  const copyCourseLink = async () => {
    if (!course) return;
    const url = `${window.location.origin}/academy/courses/${course.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId('link');
    addSuccess('Course link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const getDifficultyConfig = (difficulty: string) => {
    return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft;
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AdminCourseDetailSkeleton />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to view this page.</p>
          <Button onClick={() => router.push('/stringpasscode/academy')} className="rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <BookOpen className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Course Not Found</h2>
          <p className="text-muted-foreground">The course you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/stringpasscode/academy/courses')} className="rounded-xl">
            Back to Courses
          </Button>
        </div>
      </div>
    );
  }

  const difficultyConfig = getDifficultyConfig(course.difficulty);
  const statusConfig = getStatusConfig(course.status);

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/stringpasscode/academy/courses">
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold truncate max-w-[200px] md:max-w-md">
                  {course.title}
                </h1>
                <p className="text-xs text-muted-foreground">Course ID: {course.id.slice(0, 8)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href={`/academy/courses/${course.slug}`} target="_blank">
                      <Button variant="outline" size="icon" className="h-9 w-9 rounded-xl border-border/40">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>View on site</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 rounded-xl border-border/40"
                      onClick={copyCourseLink}
                    >
                      {copiedId === 'link' ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Copy link</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Link href={`/stringpasscode/academy/courses/${course.id}/edit`}>
                <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                  <Edit className="h-4 w-4" />
                  Edit
                </Button>
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="h-9 w-9 rounded-xl border-border/40">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleToggleStatus}>
                    {course.status === 'published' ? (
                      <>
                        <FileText className="h-4 w-4 mr-2 text-amber-500" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                        Publish
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleToggleFeatured}>
                    {course.is_featured ? (
                      <>
                        <X className="h-4 w-4 mr-2 text-muted-foreground" />
                        Unfeature
                      </>
                    ) : (
                      <>
                        <Crown className="h-4 w-4 mr-2 text-amber-500" />
                        Feature
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem
  onClick={() => {
    router.push(`/stringpasscode/academy/courses/${course.id}/duplicate`);
  }}
>
  <Copy className="h-4 w-4 mr-2" />
  Duplicate
</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setDeleteDialogOpen(true)}
                    className="text-rose-500 focus:text-rose-500"
                  >
                    {course.status === 'archived' ? (
                      <>
                        <Archive className="h-4 w-4 mr-2" />
                        Restore
                      </>
                    ) : (
                      <>
                        <Archive className="h-4 w-4 mr-2" />
                        Archive
                      </>
                    )}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      {/* Course Overview */}
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Course Info Card */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="relative h-40 md:h-auto md:w-48 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5">
                  {course.cover_image_url || course.thumbnail_url ? (
  <img
    src={course.cover_image_url ?? course.thumbnail_url ?? ''}
    alt={course.title}
    className="w-full h-full object-cover"
  />
) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">📚</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={cn('text-xs font-medium border-0', difficultyConfig.color)}>
                      {difficultyConfig.emoji} {difficultyConfig.label}
                    </Badge>
                    <Badge className={statusConfig.className}>
                      <statusConfig.icon className="h-3 w-3 mr-1" />
                      {statusConfig.label}
                    </Badge>
                    {course.is_featured && (
                      <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                        <Crown className="h-3 w-3 mr-1" />
                        Featured
                      </Badge>
                    )}
                    {course.is_free ? (
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Free</Badge>
                    ) : (
                      <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                        {formatCurrency(course.price, course.currency)}
                      </Badge>
                    )}
                  </div>

                  <h2 className="text-2xl font-bold mt-2">{course.title}</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {course.short_description || course.description || 'No description available'}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      {course.lessons_count || 0} lessons
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {course.estimated_duration || 0} min
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {course.enrolled_count || 0} students
                    </span>
                    {course.rating > 0 && (
                      <span className="flex items-center gap-1 text-amber-500">
                        <Star className="h-4 w-4 fill-amber-500" />
                        {course.rating.toFixed(1)}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Updated {formatDate(course.updated_at)}
                    </span>
                  </div>

                  {course.category && (
                    <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                      <Tag className="h-3.5 w-3.5" />
                      <span>{course.category}</span>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Stats Overview */}
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                  label="Total Students"
                  value={stats.total_students}
                  icon={Users}
                  color="primary"
                />
                <StatCard
                  label="Active"
                  value={stats.active_students}
                  icon={Play}
                  color="blue"
                />
                <StatCard
                  label="Completed"
                  value={stats.completed_students}
                  icon={CheckCircle2}
                  color="emerald"
                />
                <StatCard
                  label="Avg Progress"
                  value={`${stats.avg_progress}%`}
                  icon={TrendingUp}
                  color="amber"
                />
              </div>
            )}

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
              <TabsList className="w-full justify-start bg-muted/20 p-1 rounded-xl border border-border/30">
                <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-background">
                  <Info className="h-4 w-4 mr-2" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="modules" className="rounded-lg data-[state=active]:bg-background">
                  <List className="h-4 w-4 mr-2" />
                  Modules
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] bg-muted/50">
                    {modules.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="students" className="rounded-lg data-[state=active]:bg-background">
                  <Users className="h-4 w-4 mr-2" />
                  Students
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] bg-muted/50">
                    {stats?.total_students || 0}
                  </Badge>
                </TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview" className="mt-6">
                <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                  <h3 className="font-semibold text-sm mb-3">Course Description</h3>
                  <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                    {course.description || 'No description provided.'}
                  </div>

                  {course.instructor && (
                    <>
                      <Separator className="my-4" />
                      <h3 className="font-semibold text-sm mb-3">Instructor</h3>
                      <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-lg font-bold text-primary border border-primary/20 overflow-hidden flex-shrink-0">
                          {course.instructor_avatar ? (
                            <img src={course.instructor_avatar} alt={course.instructor} className="h-full w-full object-cover" />
                          ) : (
                            getInitials(course.instructor)
                          )}
                        </div>
                        <div>
                          <p className="font-semibold">{course.instructor}</p>
                          {course.instructor_bio && (
                            <p className="text-sm text-muted-foreground">{course.instructor_bio}</p>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </Card>
              </TabsContent>

              {/* Modules Tab */}
              <TabsContent value="modules" className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-muted-foreground">
                    {modules.length} modules • {course.lessons_count || 0} lessons total
                  </p>
                  <Link href={`/stringpasscode/academy/courses/${course.id}/modules/new`}>
                    <Button size="sm" className="gap-2 rounded-xl">
                      <Plus className="h-4 w-4" />
                      Add Module
                    </Button>
                  </Link>
                </div>

                {modules.length > 0 ? (
                  <div className="space-y-3">
                    {modules.map((module) => (
                      <ModuleCard
                        key={module.id}
                        module={module}
                        courseId={course.id}
                        onRefresh={fetchCourseDetail}
                      />
                    ))}
                  </div>
                ) : (
                  <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center">
                        <Folder className="h-6 w-6 text-muted-foreground/40" />
                      </div>
                      <p className="text-sm font-medium">No modules yet</p>
                      <p className="text-xs text-muted-foreground">Add your first module to organize course content</p>
                      <Link href={`/stringpasscode/academy/courses/${course.id}/modules/new`}>
                        <Button size="sm" className="mt-2 gap-2 rounded-xl">
                          <Plus className="h-4 w-4" />
                          Add Module
                        </Button>
                      </Link>
                    </div>
                  </Card>
                )}
              </TabsContent>

              {/* Students Tab */}
              <TabsContent value="students" className="mt-6">
                {enrollments.length > 0 ? (
                  <div className="space-y-3">
                    {enrollments.map((enrollment) => (
                      <StudentCard key={enrollment.id} enrollment={enrollment} />
                    ))}
                    {stats && stats.total_students > 10 && (
                      <div className="text-center pt-2">
                        <Button variant="outline" size="sm" className="rounded-xl">
                          View all {stats.total_students} students
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center">
                        <Users className="h-6 w-6 text-muted-foreground/40" />
                      </div>
                      <p className="text-sm font-medium">No students yet</p>
                      <p className="text-xs text-muted-foreground">Students will appear here once they enroll</p>
                    </div>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h4 className="font-medium text-sm mb-4">Quick Actions</h4>
              <div className="space-y-2">
                <Link href={`/stringpasscode/academy/courses/${course.id}/edit`}>
                  <Button className="w-full gap-2 rounded-xl">
                    <Edit className="h-4 w-4" />
                    Edit Course
                  </Button>
                </Link>
                <Link href={`/stringpasscode/academy/courses/${course.id}/lessons`}>
                  <Button variant="outline" className="w-full gap-2 rounded-xl">
                    <Play className="h-4 w-4" />
                    Manage Lessons
                  </Button>
                </Link>
                <Link href={`/stringpasscode/academy/courses/${course.id}/exam`}>
                  <Button variant="outline" className="w-full gap-2 rounded-xl">
                    <Target className="h-4 w-4" />
                    Manage Exams
                  </Button>
                </Link>
                <Link href={`/stringpasscode/academy/courses/${course.id}/modules`}>
                  <Button variant="outline" className="w-full gap-2 rounded-xl">
                    <Folder className="h-4 w-4" />
                    Manage Modules
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Course Info */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h4 className="font-medium text-sm mb-3">Course Information</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span className="font-medium">{formatDate(course.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated</span>
                  <span className="font-medium">{formatDate(course.updated_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Course ID</span>
                  <span className="font-mono text-xs">{course.id.slice(0, 8)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Slug</span>
                  <span className="font-medium text-xs">{course.slug}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-medium">{course.category || 'Uncategorized'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Difficulty</span>
                  <span className="font-medium">{difficultyConfig.label}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Archive Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              {course.status === 'archived' ? 'Restore Course' : 'Archive Course'}
            </DialogTitle>
            <DialogDescription>
              {course.status === 'archived' 
                ? `Are you sure you want to restore "${course.title}"?`
                : `Are you sure you want to archive "${course.title}"?`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
              {course.status === 'archived' ? (
                <p>Restoring this course will make it visible in the course list again.</p>
              ) : (
                <>
                  <p>This action will:</p>
                  <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                    <li>Hide the course from public view</li>
                    <li>Preserve all course data and enrollments</li>
                    <li>You can restore the course at any time</li>
                  </ul>
                </>
              )}
            </div>
            {course.enrolled_count && course.enrolled_count > 0 && course.status !== 'archived' && (
              <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20 text-sm text-amber-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>
                  This course has <strong>{course.enrolled_count}</strong> enrollment(s).
                  They will remain accessible to enrolled students.
                </span>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant={course.status === 'archived' ? 'default' : 'destructive'}
              onClick={handleArchive}
              disabled={isDeleting}
              className="rounded-xl gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {course.status === 'archived' ? 'Restoring...' : 'Archiving...'}
                </>
              ) : (
                <>
                  {course.status === 'archived' ? (
                    <>
                      <Archive className="h-4 w-4" />
                      Restore Course
                    </>
                  ) : (
                    <>
                      <Archive className="h-4 w-4" />
                      Archive Course
                    </>
                  )}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
// =============================================
// SUB-COMPONENTS
// =============================================

const COLOR_CLASSES: Record<string, string> = {
  primary: 'bg-primary/5 text-primary border-primary/20',
  emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
  amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
  blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
  purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  rose: 'bg-rose-500/5 text-rose-500 border-rose-500/20',
  muted: 'bg-muted/5 text-muted-foreground border-border/20',
};

function StatCard({ label, value, icon: Icon, color = 'primary' }: any) {
  const colorClass = COLOR_CLASSES[color] || COLOR_CLASSES.primary;

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClass)}>
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-xl font-bold">{value}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        </div>
      </div>
    </Card>
  );
}
function ModuleCard({ module, courseId, onRefresh }: any) {
  const router = useRouter();
  const supabase = createClient();
  const { addError, addSuccess } = useToast();

  const handleDelete = async () => {
    if (!confirm(`Delete module "${module.title}"? This will also delete all lessons.`)) return;

    try {
      const { error } = await supabase
        .from('academy_modules')
        .delete()
        .eq('id', module.id);

      if (error) throw error;

      addSuccess(`Module "${module.title}" deleted successfully`);
      onRefresh();

    } catch (error: any) {
      console.error('Error deleting module:', error);
      addError('Failed to delete module');
    }
  };

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-xl hover:border-primary/20 transition-all">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
            {module.order_number}
          </div>
          <div>
            <h4 className="font-medium">{module.title}</h4>
            {module.description && (
              <p className="text-xs text-muted-foreground line-clamp-1">{module.description}</p>
            )}
            <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
              <span>{module.lessons_count || 0} lessons</span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <span>Created {formatDate(module.created_at)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Link href={`/stringpasscode/academy/courses/${courseId}/modules/${module.id}/edit`}>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
              <Edit className="h-4 w-4" />
            </Button>
          </Link>
          <Link href={`/stringpasscode/academy/courses/${courseId}/modules/${module.id}/lessons`}>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
              <List className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-rose-500"
            onClick={handleDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function StudentCard({ enrollment }: any) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-blue-500 bg-blue-500/10';
      case 'completed': return 'text-emerald-500 bg-emerald-500/10';
      case 'paused': return 'text-amber-500 bg-amber-500/10';
      case 'dropped': return 'text-rose-500 bg-rose-500/10';
      case 'expired': return 'text-muted-foreground bg-muted/10';
      default: return 'text-muted-foreground bg-muted/10';
    }
  };

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-sm font-bold text-primary border border-primary/20">
            {getInitials(enrollment.user_name)}
          </div>
          <div>
            <p className="font-medium text-sm">{enrollment.user_name}</p>
            <p className="text-xs text-muted-foreground">{enrollment.user_email}</p>
            <div className="flex items-center gap-2 mt-0.5 text-xs">
              <Badge className={cn('text-[10px] border-0', getStatusColor(enrollment.status))}>
                {enrollment.status.charAt(0).toUpperCase() + enrollment.status.slice(1)}
              </Badge>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">Progress: {enrollment.progress}%</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">Enrolled {formatDate(enrollment.enrolled_at)}</span>
            </div>
          </div>
        </div>
        <div className="w-24">
          <Progress value={enrollment.progress} className="h-1.5 bg-muted/30" />
        </div>
      </div>
    </Card>
  );
}

function AdminCourseDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-24 rounded-xl" />
          <Separator orientation="vertical" className="h-6" />
          <div>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32 mt-1" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48 rounded-2xl" />
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-2xl" />
              ))}
            </div>
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminCourseDetailPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin course detail page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminCourseDetailContent />
    </ErrorBoundary>
  );
}