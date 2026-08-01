// app/(admin)/admin/academy/course/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  GraduationCap,
  BookOpen,
  Users,
  Award,
  Plus,
  Search,
  Filter,
  X,
  Edit,
  Trash2,
  Eye,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Clock,
  DollarSign,
  TrendingUp,
  User,
  CheckCircle2,
  AlertCircle,
  Crown,
  ExternalLink,
  Copy,
  Check,
  BarChart3,
  FileText,
  Settings,
  Share2,
  Star,
  StarHalf,
  PlayCircle,
  FileCheck,
  AlertTriangle,
  TrendingDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { format, formatDistanceToNow, formatCurrency } from '@/lib/utils';

// =============================================
// TYPES - Full Supabase Schema Alignment
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  cover_image: string | null;
  level: string;
  category: string;
  price_type: string; // 'free' | 'paid'
  price_amount: number;
  currency: string;
  lemon_squeezy_variant_id: string | null;
  lemon_squeezy_product_id: string | null;
  duration: string;
  lessons_count: number;
  skills: string[];
  instructor: string | null;
  instructor_avatar: string | null;
  instructor_bio: string | null;
  is_published: boolean;
  is_featured: boolean;
  views: number;
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  created_at: string;
  updated_at: string;
}

interface Stats {
  total_courses: number;
  published_courses: number;
  draft_courses: number;
  featured_courses: number;
  total_enrollments: number;
  active_enrollments: number;
  completed_enrollments: number;
  expired_enrollments: number;
  dropped_enrollments: number;
  total_revenue: number;
  total_certificates: number;
  total_lessons: number;
  total_exams: number;
  avg_rating: number;
  total_views: number;
}

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  enrolled_at: string;
  completed_at: string | null;
  expires_at: string;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid: number;
}

// =============================================
// CONSTANTS
// =============================================

const ITEMS_PER_PAGE = 10;
const LEVEL_COLORS: Record<string, string> = {
  beginner: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  intermediate: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  advanced: 'bg-red-500/10 text-red-500 border-red-500/20',
};

const STATUS_CONFIG = {
  published: {
    label: 'Published',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  draft: {
    label: 'Draft',
    icon: Clock,
    className: 'bg-muted/10 text-muted-foreground border-border/20'
  },
  featured: {
    label: 'Featured',
    icon: Crown,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  },
};

// =============================================
// MAIN COMPONENT
// =============================================

export default function AdminAcademyPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();
  const router = useRouter();

  // State
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(new Set());
  const [isBulkActionOpen, setIsBulkActionOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'popular' | 'rating'>('newest');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchCourses = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('academy_courses')
        .select('*', { count: 'exact' });

      // Search
      if (searchQuery) {
        query = query.or(
          `title.ilike.%${searchQuery}%,` +
          `description.ilike.%${searchQuery}%,` +
          `category.ilike.%${searchQuery}%,` +
          `instructor.ilike.%${searchQuery}%`
        );
      }

      // Status filter
      if (statusFilter === 'published') {
        query = query.eq('is_published', true);
      } else if (statusFilter === 'draft') {
        query = query.eq('is_published', false);
      } else if (statusFilter === 'featured') {
        query = query.eq('is_featured', true);
      }

      // Level filter
      if (levelFilter !== 'all') {
        query = query.eq('level', levelFilter);
      }

      // Category filter
      if (categoryFilter !== 'all') {
        query = query.eq('category', categoryFilter);
      }

      // Sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        case 'popular':
          query = query.order('enrolled_count', { ascending: false });
          break;
        case 'rating':
          query = query.order('rating', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      setCourses(data || []);
      setTotalCount(count || 0);

    } catch (error: any) {
      console.error('Error fetching courses:', error);
      addError('Failed to load courses');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, searchQuery, statusFilter, levelFilter, categoryFilter, currentPage, sortBy]);

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;

    try {
      // Get courses stats
      const { data: coursesData, error: coursesError } = await supabase
        .from('academy_courses')
        .select('is_published, is_featured, enrolled_count, rating, views');

      if (coursesError) throw coursesError;

      const total_courses = coursesData.length;
      const published_courses = coursesData.filter(c => c.is_published).length;
      const draft_courses = coursesData.filter(c => !c.is_published).length;
      const featured_courses = coursesData.filter(c => c.is_featured).length;
      const total_views = coursesData.reduce((sum, c) => sum + (c.views || 0), 0);
      const avg_rating = coursesData
        .filter(c => c.rating > 0)
        .reduce((sum, c) => sum + c.rating, 0) / (coursesData.filter(c => c.rating > 0).length || 1);

      // Get enrollments stats
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('academy_enrollments')
        .select('status, payment_status, amount_paid, progress');

      if (enrollmentsError) throw enrollmentsError;

      const total_enrollments = enrollmentsData.length;
      const active_enrollments = enrollmentsData.filter(e => e.status === 'active').length;
      const completed_enrollments = enrollmentsData.filter(e => e.status === 'completed').length;
      const expired_enrollments = enrollmentsData.filter(e => e.status === 'expired').length;
      const dropped_enrollments = enrollmentsData.filter(e => e.status === 'dropped').length;

      // Calculate revenue
      const total_revenue = enrollmentsData
        .filter(e => e.payment_status === 'paid')
        .reduce((sum, e) => sum + (e.amount_paid || 0), 0);

      // Get certificates count
      const { count: certificatesCount } = await supabase
        .from('academy_certificates')
        .select('*', { count: 'exact', head: true });

      // Get lessons count
      const { count: lessonsCount } = await supabase
        .from('academy_lessons')
        .select('*', { count: 'exact', head: true });

      // Get exams count
      const { count: examsCount } = await supabase
        .from('academy_exams')
        .select('*', { count: 'exact', head: true });

      setStats({
        total_courses,
        published_courses,
        draft_courses,
        featured_courses,
        total_enrollments,
        active_enrollments,
        completed_enrollments,
        expired_enrollments,
        dropped_enrollments,
        total_revenue,
        total_certificates: certificatesCount || 0,
        total_lessons: lessonsCount || 0,
        total_exams: examsCount || 0,
        avg_rating: avg_rating || 0,
        total_views,
      });

    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [isAdmin, supabase]);

  useEffect(() => {
    if (isAdmin) {
      fetchCourses();
      fetchStats();
    }
  }, [isAdmin, fetchCourses, fetchStats]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, levelFilter, categoryFilter, sortBy]);

  // ============================================
  // COURSE OPERATIONS
  // ============================================

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;

    setIsDeleting(true);

    try {
      // Check if there are enrollments
      const { count } = await supabase
        .from('academy_enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', courseToDelete.id);

      if (count && count > 0) {
        addError(`Cannot delete "${courseToDelete.title}" because it has ${count} enrollment(s)`);
        setDeleteDialogOpen(false);
        setCourseToDelete(null);
        setIsDeleting(false);
        return;
      }

      // Delete course
      const { error } = await supabase
        .from('academy_courses')
        .delete()
        .eq('id', courseToDelete.id);

      if (error) throw error;

      addSuccess(`Course "${courseToDelete.title}" deleted successfully`);
      setDeleteDialogOpen(false);
      setCourseToDelete(null);
      fetchCourses();
      fetchStats();

    } catch (error: any) {
      console.error('Error deleting course:', error);
      addError('Failed to delete course');
    } finally {
      setIsDeleting(false);
    }
  };

  const togglePublish = async (course: Course) => {
    try {
      const newStatus = !course.is_published;
      const { error } = await supabase
        .from('academy_courses')
        .update({
          is_published: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', course.id);

      if (error) throw error;

      fetchCourses();
      fetchStats();
      addSuccess(`Course ${newStatus ? 'published' : 'unpublished'} successfully`);
    } catch (error: any) {
      console.error('Error toggling publish status:', error);
      addError('Failed to update course status');
    }
  };

  const toggleFeatured = async (course: Course) => {
    try {
      const newStatus = !course.is_featured;
      const { error } = await supabase
        .from('academy_courses')
        .update({
          is_featured: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', course.id);

      if (error) throw error;

      fetchCourses();
      fetchStats();
      addSuccess(`Course ${newStatus ? 'featured' : 'unfeatured'} successfully`);
    } catch (error: any) {
      console.error('Error toggling featured status:', error);
      addError('Failed to update course status');
    }
  };

  const duplicateCourse = async (course: Course) => {
    try {
      const { data, error } = await supabase
        .from('academy_courses')
        .insert({
          title: `${course.title} (Copy)`,
          slug: `${course.slug}-copy-${Date.now()}`,
          description: course.description,
          content: course.content,
          cover_image: course.cover_image,
          level: course.level,
          category: course.category,
          price_type: course.price_type,
          price_amount: course.price_amount,
          currency: course.currency,
          duration: course.duration,
          lessons_count: course.lessons_count,
          skills: course.skills,
          instructor: course.instructor,
          instructor_avatar: course.instructor_avatar,
          instructor_bio: course.instructor_bio,
          is_published: false,
          is_featured: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      addSuccess(`Course duplicated successfully`);
      fetchCourses();
      fetchStats();

      // Navigate to edit the new course
      router.push(`/admin/academy/${data.id}/edit`);

    } catch (error: any) {
      console.error('Error duplicating course:', error);
      addError('Failed to duplicate course');
    }
  };

  const copyCourseLink = async (slug: string) => {
    const url = `${window.location.origin}/academy/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(slug);
    addSuccess('Course link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  // ============================================
  // BULK ACTIONS - PRODUCTION READY ✅
  // ============================================

  const handleBulkAction = async (action: 'publish' | 'unpublish' | 'feature' | 'unfeature' | 'delete') => {
    if (selectedCourses.size === 0) {
      addError('No courses selected');
      return;
    }

    setIsBulkActionOpen(false);

    try {
      // ✅ Handle delete action separately (clean separation)
      if (action === 'delete') {
        // Check if any courses have enrollments
        const { count } = await supabase
          .from('academy_enrollments')
          .select('*', { count: 'exact', head: true })
          .in('course_id', Array.from(selectedCourses));

        if (count && count > 0) {
          addError(`Cannot delete selected courses because they have ${count} enrollment(s)`);
          setSelectedCourses(new Set());
          return;
        }

        const { error: deleteError } = await supabase
          .from('academy_courses')
          .delete()
          .in('id', Array.from(selectedCourses));

        if (deleteError) throw deleteError;

        addSuccess(`Successfully deleted ${selectedCourses.size} course(s)`);
        setSelectedCourses(new Set());
        fetchCourses();
        fetchStats();
        return;
      }

      // ✅ Handle update actions (publish, unpublish, feature, unfeature)
      const updates: any = { updated_at: new Date().toISOString() };

      switch (action) {
        case 'publish':
          updates.is_published = true;
          break;
        case 'unpublish':
          updates.is_published = false;
          break;
        case 'feature':
          updates.is_featured = true;
          break;
        case 'unfeature':
          updates.is_featured = false;
          break;
        default:
          // This should never happen due to the type guard
          return;
      }

      const { error } = await supabase
        .from('academy_courses')
        .update(updates)
        .in('id', Array.from(selectedCourses));

      if (error) throw error;
      addSuccess(`Successfully updated ${selectedCourses.size} course(s)`);
      setSelectedCourses(new Set());
      fetchCourses();
      fetchStats();

    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError('Failed to perform bulk action');
    }
  };

  const toggleSelectAll = () => {
    if (selectedCourses.size === courses.length) {
      setSelectedCourses(new Set());
    } else {
      setSelectedCourses(new Set(courses.map(c => c.id)));
    }
  };

  const toggleSelectCourse = (id: string) => {
    const newSet = new Set(selectedCourses);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedCourses(newSet);
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const getStatusBadge = (course: Course) => {
    if (course.is_featured && course.is_published) {
      const config = STATUS_CONFIG.featured;
      return (
        <Badge className={config.className}>
          <config.icon className="h-3 w-3 mr-1" />
          {config.label}
        </Badge>
      );
    }
    const config = course.is_published ? STATUS_CONFIG.published : STATUS_CONFIG.draft;
    return (
      <Badge className={config.className}>
        <config.icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getLevelBadge = (level: string) => {
    const className = LEVEL_COLORS[level.toLowerCase()] || 'bg-muted/10 text-muted-foreground border-border/20';
    return (
      <Badge className={className}>
        {level.charAt(0).toUpperCase() + level.slice(1)}
      </Badge>
    );
  };

  const getTimeAgo = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  const getPriceDisplay = (course: Course) => {
    if (course.price_type === 'free' || course.price_amount === 0) {
      return <span className="font-semibold text-emerald-600 dark:text-emerald-400">Free</span>;
    }
    return (
      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
        {formatCurrency(course.price_amount, course.currency || 'USD')}
      </span>
    );
  };

  const renderRating = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center gap-0.5">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
        ))}
        {hasHalfStar && <StarHalf className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={`empty-${i}`} className="h-3.5 w-3.5 text-muted-foreground/30" />
        ))}
        <span className="ml-1 text-xs text-muted-foreground">({rating.toFixed(1)})</span>
      </div>
    );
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
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="flex flex-col md:flex-row gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 backdrop-blur-md mb-2">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Academy Management</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
            Courses
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage all academy courses • {totalCount} total courses
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsRefreshing(true);
                    fetchCourses();
                    fetchStats();
                    addSuccess('Academy data refreshed');
                  }}
                  disabled={isRefreshing}
                  className="gap-2 backdrop-blur-md bg-card/40 border-border/50"
                >
                  {isRefreshing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  Refresh
                </Button>
              </TooltipTrigger>
              <TooltipContent>Refresh course data</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Link href="/admin/academy/new">
            <Button className="gap-2 shadow-lg shadow-primary/20 backdrop-blur-md transition-all duration-300 hover:shadow-primary/30">
              <Plus className="h-4 w-4" />
              New Course
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/20 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Total Courses</p>
                <p className="text-2xl font-bold">{stats.total_courses}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Published</p>
                <p className="text-2xl font-bold text-emerald-500">{stats.published_courses}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
            </div>
            <div className="mt-2">
              <Progress value={(stats.published_courses / stats.total_courses) * 100} className="h-1" />
            </div>
          </Card>
          <Card className="p-4 bg-blue-500/5 border-blue-500/20 hover:border-blue-500/40 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Enrollments</p>
                <p className="text-2xl font-bold text-blue-500">{stats.total_enrollments}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-500" />
              </div>
            </div>
            <div className="mt-1 flex gap-2 text-xs text-muted-foreground">
              <span className="text-emerald-500">{stats.active_enrollments} active</span>
              <span>•</span>
              <span className="text-amber-500">{stats.completed_enrollments} completed</span>
            </div>
          </Card>
          <Card className="p-4 bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Certificates</p>
                <p className="text-2xl font-bold text-amber-500">{stats.total_certificates}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                <Award className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-purple-500/5 border-purple-500/20 hover:border-purple-500/40 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Lessons</p>
                <p className="text-2xl font-bold text-purple-500">{stats.total_lessons}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-purple-500" />
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Revenue</p>
                <p className="text-2xl font-bold text-emerald-500">
                  {formatCurrency(stats.total_revenue, 'USD')}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-emerald-500" />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses by title, description, category, or instructor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl focus:ring-2 focus:ring-primary/20"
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
                <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="featured">Featured</SelectItem>
                </SelectContent>
              </Select>

              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="oldest">Oldest</SelectItem>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex gap-1 p-1 bg-background/50 border border-border/40 rounded-xl backdrop-blur-md">
                <Button
                  variant={viewMode === 'table' ? 'default' : 'ghost'}
                  size="icon"
                  className="h-9 w-9 rounded-lg"
                  onClick={() => setViewMode('table')}
                >
                  <FileText className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="icon"
                  className="h-9 w-9 rounded-lg"
                  onClick={() => setViewMode('grid')}
                >
                  <BarChart3 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Bulk Actions Bar */}
          {selectedCourses.size > 0 && (
            <div className="flex items-center gap-3 p-2 bg-primary/5 rounded-xl border border-primary/20">
              <span className="text-sm font-medium">
                {selectedCourses.size} course{selectedCourses.size > 1 ? 's' : ''} selected
              </span>
              <div className="h-4 w-px bg-border" />
              <DropdownMenu open={isBulkActionOpen} onOpenChange={setIsBulkActionOpen}>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    Bulk Actions
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Bulk Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleBulkAction('publish')}>
                    <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                    Publish
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('unpublish')}>
                    <Clock className="h-4 w-4 mr-2 text-amber-500" />
                    Unpublish
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('feature')}>
                    <Crown className="h-4 w-4 mr-2 text-amber-500" />
                    Feature
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('unfeature')}>
                    <X className="h-4 w-4 mr-2 text-muted-foreground" />
                    Unfeature
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleBulkAction('delete')}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedCourses(new Set())}
                className="text-muted-foreground"
              >
                <X className="h-3 w-3 mr-1" />
                Clear
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Courses View */}
      {viewMode === 'table' ? (
        <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/20">
                  <th className="text-left px-4 py-3">
                    <input
                      type="checkbox"
                      checked={courses.length > 0 && selectedCourses.size === courses.length}
                      onChange={toggleSelectAll}
                      className="rounded border-border/60"
                    />
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Course
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Level
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Price
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Enrollments
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Created
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {courses.length > 0 ? (
                  courses.map((course) => (
                    <tr
                      key={course.id}
                      className={cn(
                        "border-b border-border/30 hover:bg-muted/20 transition-colors",
                        selectedCourses.has(course.id) && "bg-primary/5"
                      )}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedCourses.has(course.id)}
                          onChange={() => toggleSelectCourse(course.id)}
                          className="rounded border-border/60"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/admin/academy/${course.id}/edit`}
                              className="font-medium hover:text-primary transition-colors"
                            >
                              {course.title}
                            </Link>
                            {course.is_featured && (
                              <Crown className="h-3.5 w-3.5 text-amber-500" />
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {course.category} • {course.duration} • {course.lessons_count} lessons
                          </div>
                          {course.instructor && (
                            <div className="text-xs text-muted-foreground/60 mt-0.5">
                              By {course.instructor}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {getLevelBadge(course.level)}
                      </td>
                      <td className="px-4 py-3">
                        {getPriceDisplay(course)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-sm font-medium">{course.enrolled_count || 0}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {renderRating(course.rating || 0)}
                      </td>
                      <td className="px-4 py-3">
                        {getStatusBadge(course)}
                      </td>
                      <td className="px-4 py-3">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="text-xs text-muted-foreground cursor-help">
                                {getTimeAgo(course.created_at)}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              {new Date(course.created_at).toLocaleString()}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-0.5">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Link href={`/academy/${course.slug}`} target="_blank">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                  >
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
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                                  onClick={() => copyCourseLink(course.slug)}
                                >
                                  {copiedId === course.slug ? (
                                    <Check className="h-4 w-4 text-emerald-500" />
                                  ) : (
                                    <Copy className="h-4 w-4" />
                                  )}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Copy link</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <Link href={`/admin/academy/${course.id}/lessons`}>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                  >
                                    <PlayCircle className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Manage lessons</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </Link>

                          <Link href={`/admin/academy/${course.id}/edit`}>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Edit course</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </Link>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-primary"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => togglePublish(course)}>
                                {course.is_published ? (
                                  <>
                                    <Clock className="h-4 w-4 mr-2 text-amber-500" />
                                    Unpublish
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                                    Publish
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toggleFeatured(course)}>
                                {course.is_featured ? (
                                  <>
                                    <X className="h-4 w-4 mr-2 text-muted-foreground" />
                                    Remove Featured
                                  </>
                                ) : (
                                  <>
                                    <Crown className="h-4 w-4 mr-2 text-amber-500" />
                                    Feature
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => duplicateCourse(course)}>
                                <Copy className="h-4 w-4 mr-2" />
                                Duplicate
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setCourseToDelete(course);
                                  setDeleteDialogOpen(true);
                                }}
                                className="text-destructive focus:text-destructive"
                                disabled={course.enrolled_count > 0}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center">
                          <BookOpen className="h-6 w-6 text-muted-foreground/60" />
                        </div>
                        <p className="text-sm font-medium">No courses found</p>
                        <p className="text-xs text-muted-foreground max-w-sm">
                          {searchQuery ? 'Try adjusting your search or filters' : 'Create your first course to get started'}
                        </p>
                        {!searchQuery && (
                          <Link href="/admin/academy/new">
                            <Button size="sm" className="mt-2 gap-2">
                              <Plus className="h-4 w-4" />
                              Create Course
                            </Button>
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Showing <span className="font-semibold text-foreground">{courses.length}</span> of{' '}
                <span className="font-semibold text-foreground">{totalCount}</span> courses
                {selectedCourses.size > 0 && (
                  <> • <span className="text-primary">{selectedCourses.size} selected</span></>
                )}
              </span>
              <span>
                Last updated: {new Date().toLocaleTimeString()}
              </span>
            </div>
          </div>
        </Card>
      ) : (
        // Grid View
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => (
            <Card
              key={course.id}
              className={cn(
                "overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/20 transition-all hover:shadow-lg",
                selectedCourses.has(course.id) && "border-primary ring-2 ring-primary/20"
              )}
            >
              <div className="relative">
                {course.cover_image ? (
                  <div className="aspect-video relative bg-muted/20">
                    <img
                      src={course.cover_image}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                    <BookOpen className="h-12 w-12 text-muted-foreground/30" />
                  </div>
                )}
                <div className="absolute top-2 left-2 flex gap-1">
                  {course.is_featured && (
                    <Badge className="bg-amber-500/90 text-white border-0">
                      <Crown className="h-3 w-3 mr-1" />
                      Featured
                    </Badge>
                  )}
                  {!course.is_published && (
                    <Badge variant="secondary" className="bg-black/50 text-white border-0">
                      <Clock className="h-3 w-3 mr-1" />
                      Draft
                    </Badge>
                  )}
                </div>
                <div className="absolute top-2 right-2">
                  <input
                    type="checkbox"
                    checked={selectedCourses.has(course.id)}
                    onChange={() => toggleSelectCourse(course.id)}
                    className="rounded border-2 border-white/60 bg-white/20 backdrop-blur-sm"
                  />
                </div>
              </div>
              <div className="p-4">
                <Link href={`/admin/academy/${course.id}/edit`}>
                  <h3 className="font-semibold hover:text-primary transition-colors line-clamp-1">
                    {course.title}
                  </h3>
                </Link>
                <div className="flex items-center gap-2 mt-1">
                  {getLevelBadge(course.level)}
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-xs text-muted-foreground">{course.category}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                  {course.description || 'No description available'}
                </p>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-xs font-medium">{course.enrolled_count || 0}</span>
                    </div>
                    <div className="w-px h-4 bg-border" />
                    <div className="flex items-center gap-0.5">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      <span className="text-xs font-medium">{course.rating?.toFixed(1) || '0'}</span>
                    </div>
                  </div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {getPriceDisplay(course)}
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {course.duration || 'N/A'}
                    <span className="mx-1">•</span>
                    {course.lessons_count || 0} lessons
                  </div>
                  <Link href={`/admin/academy/${course.id}/edit`}>
                    <Button variant="ghost" size="sm" className="h-8">
                      <Edit className="h-3.5 w-3.5 mr-1" />
                      Edit
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
          {courses.length === 0 && (
            <div className="col-span-full py-12 text-center">
              <div className="flex flex-col items-center gap-3">
                <BookOpen className="h-12 w-12 text-muted-foreground/30" />
                <p className="text-sm font-medium">No courses found</p>
                <p className="text-xs text-muted-foreground">
                  {searchQuery ? 'Try adjusting your search' : 'Create your first course'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalCount > ITEMS_PER_PAGE && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} courses
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="gap-1"
            >
              <ChevronUp className="h-3 w-3" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
              className="gap-1"
            >
              Next
              <ChevronDown className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Course
            </DialogTitle>
            <DialogDescription>
              <p>
                Are you sure you want to delete "{courseToDelete?.title}"?
              </p>
              {courseToDelete?.enrolled_count && courseToDelete.enrolled_count > 0 ? (
                <div className="mt-3 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                  <p className="text-sm text-destructive flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>
                      This course has <strong>{courseToDelete.enrolled_count}</strong> enrollment(s).
                      You must delete all enrollments before deleting this course.
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-muted-foreground mt-2">
                  This action cannot be undone. All course data will be permanently removed.
                </p>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteCourse}
              disabled={isDeleting || (courseToDelete?.enrolled_count || 0) > 0}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Course
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}