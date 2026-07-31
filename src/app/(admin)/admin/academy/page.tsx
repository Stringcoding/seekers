'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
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
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  level: string;
  category: string;
  price_amount: number;
  duration: string;
  lessons_count: number;
  is_published: boolean;
  is_featured: boolean;
  enrolled_count: number;
  rating: number;
  created_at: string;
  updated_at: string;
}

interface Stats {
  total_courses: number;
  published_courses: number;
  total_enrollments: number;
  active_enrollments: number;
  completed_enrollments: number;
  expired_enrollments: number;
  total_revenue: number;
  total_certificates: number;
}

// =============================================
// CONSTANTS
// =============================================

const ITEMS_PER_PAGE = 10;

// =============================================
// COMPONENT
// =============================================

export default function AdminAcademyPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();
  const router = useRouter();

  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
          `category.ilike.%${searchQuery}%`
        );
      }

      // Status filter
      if (statusFilter === 'published') {
        query = query.eq('is_published', true);
      } else if (statusFilter === 'draft') {
        query = query.eq('is_published', false);
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to).order('created_at', { ascending: false });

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
  }, [isAdmin, supabase, addError, searchQuery, statusFilter, currentPage]);

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;

    try {
      // Get courses stats
      const { data: coursesData, error: coursesError } = await supabase
        .from('academy_courses')
        .select('is_published');

      if (coursesError) throw coursesError;

      const total_courses = coursesData.length;
      const published_courses = coursesData.filter(c => c.is_published).length;

      // Get enrollments stats
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('academy_enrollments')
        .select('status, amount_paid, payment_status');

      if (enrollmentsError) throw enrollmentsError;

      const total_enrollments = enrollmentsData.length;
      const active_enrollments = enrollmentsData.filter(e => e.status === 'active').length;
      const completed_enrollments = enrollmentsData.filter(e => e.status === 'completed').length;
      const expired_enrollments = enrollmentsData.filter(e => e.status === 'expired').length;

      // Calculate revenue
      const total_revenue = enrollmentsData
        .filter(e => e.payment_status === 'paid')
        .reduce((sum, e) => sum + (e.amount_paid || 0), 0);

      // Get certificates count
      const { count: certificatesCount } = await supabase
        .from('academy_certificates')
        .select('*', { count: 'exact', head: true });

      setStats({
        total_courses,
        published_courses,
        total_enrollments,
        active_enrollments,
        completed_enrollments,
        expired_enrollments,
        total_revenue,
        total_certificates: certificatesCount || 0,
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
  }, [searchQuery, statusFilter]);

  // ============================================
  // DELETE COURSE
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

  // ============================================
  // TOGGLE PUBLISH STATUS
  // ============================================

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

  // ============================================
  // GET STATUS BADGE
  // ============================================

  const getStatusBadge = (isPublished: boolean) => {
    return isPublished ? (
      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
        <CheckCircle2 className="h-3 w-3 mr-1" />
        Published
      </Badge>
    ) : (
      <Badge variant="secondary" className="bg-muted/10 text-muted-foreground border-border/20">
        <Clock className="h-3 w-3 mr-1" />
        Draft
      </Badge>
    );
  };

  // ============================================
  // GET TIME AGO
  // ============================================

  const getTimeAgo = (dateString: string) => {
    const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Academy Management</h1>
          <p className="text-muted-foreground text-sm">
            Manage courses, enrollments, and certificates • {totalCount} total courses
          </p>
        </div>
        <div className="flex items-center gap-2">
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
            className="gap-2"
          >
            {isRefreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </Button>
          <Link href="/admin/academy/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Course
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Courses</p>
                <p className="text-2xl font-bold">{stats.total_courses}</p>
              </div>
              <BookOpen className="h-8 w-8 text-muted-foreground/60" />
            </div>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Published</p>
                <p className="text-2xl font-bold text-emerald-500">{stats.published_courses}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-emerald-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-blue-500/5 border-blue-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Enrollments</p>
                <p className="text-2xl font-bold text-blue-500">{stats.total_enrollments}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-amber-500/5 border-amber-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active Enrollments</p>
                <p className="text-2xl font-bold text-amber-500">{stats.active_enrollments}</p>
              </div>
              <Clock className="h-8 w-8 text-amber-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-purple-500/5 border-purple-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Certificates Issued</p>
                <p className="text-2xl font-bold text-purple-500">{stats.total_certificates}</p>
              </div>
              <Award className="h-8 w-8 text-purple-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-emerald-500">${stats.total_revenue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-emerald-500/60" />
            </div>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search courses by title, description, or category..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Courses Table */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/20">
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
                    className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div>
                        <Link
                          href={`/admin/academy/${course.id}/edit`}
                          className="font-medium hover:text-primary transition-colors"
                        >
                          {course.title}
                        </Link>
                        <div className="text-xs text-muted-foreground line-clamp-1">
                          {course.category} • {course.duration}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="text-xs">
                        {course.level}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        ${course.price_amount}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm">{course.enrolled_count || 0}</span>
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(course.is_published)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">
                        {getTimeAgo(course.created_at)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/academy/${course.slug}`} target="_blank">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            title="View on site"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href={`/admin/academy/${course.id}/lessons`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            title="Manage lessons"
                          >
                            <BookOpen className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href={`/admin/academy/${course.id}/edit`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            title="Edit course"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => togglePublish(course)}
                          title={course.is_published ? 'Unpublish' : 'Publish'}
                        >
                          {course.is_published ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => {
                            setCourseToDelete(course);
                            setDeleteDialogOpen(true);
                          }}
                          title="Delete"
                          disabled={course.enrolled_count > 0}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <BookOpen className="h-8 w-8 text-muted-foreground/60" />
                      <p className="text-sm font-medium">No courses found</p>
                      <p className="text-xs text-muted-foreground">
                        {searchQuery ? 'Try adjusting your search' : 'Create your first course'}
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
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Showing <span className="font-semibold text-foreground">{courses.length}</span> of{' '}
              <span className="font-semibold text-foreground">{totalCount}</span> courses
            </span>
            <span>
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </Card>

      {/* Pagination */}
      {totalCount > ITEMS_PER_PAGE && (
        <div className="flex items-center justify-between">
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
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Course</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{courseToDelete?.title}"?
              {courseToDelete?.enrolled_count && courseToDelete.enrolled_count > 0 ? (
                <span className="text-destructive block mt-2">
                  ⚠️ This course has {courseToDelete.enrolled_count} enrollment(s). You must delete all enrollments first.
                </span>
              ) : (
                ' This action cannot be undone.'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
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