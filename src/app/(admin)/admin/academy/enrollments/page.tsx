'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  Mail,
  DollarSign,
  Filter,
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

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  enrolled_at: string;
  expires_at: string;
  completed_at: string | null;
  payment_id: string | null;
  amount_paid: number | null;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  user_name?: string;
  user_email?: string;
  course_title?: string;
  course_slug?: string;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'expired', label: 'Expired' },
  { value: 'dropped', label: 'Dropped' },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'all', label: 'All Payments' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
];

const ITEMS_PER_PAGE = 10;

// =============================================
// COMPONENT
// =============================================

export default function AdminAcademyEnrollments() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [enrollmentToDelete, setEnrollmentToDelete] = useState<Enrollment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH ENROLLMENTS
  // ============================================

  const fetchEnrollments = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('academy_enrollments')
        .select(`
          *,
          profiles:user_id (full_name, email),
          courses:course_id (title, slug)
        `, { count: 'exact' });

      // Search
      if (searchQuery) {
        query = query.or(
          `profiles.full_name.ilike.%${searchQuery}%,` +
          `profiles.email.ilike.%${searchQuery}%,` +
          `courses.title.ilike.%${searchQuery}%`
        );
      }

      // Status filter
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      // Payment filter
      if (paymentFilter !== 'all') {
        query = query.eq('payment_status', paymentFilter);
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to).order('enrolled_at', { ascending: false });

      const { data, error, count } = await query;

      if (error) throw error;

      // Transform data
      const transformedEnrollments: Enrollment[] = (data || []).map((item: any) => ({
        ...item,
        user_name: item.profiles?.full_name || 'Unknown User',
        user_email: item.profiles?.email || '',
        course_title: item.courses?.title || 'Unknown Course',
        course_slug: item.courses?.slug || '',
      }));

      setEnrollments(transformedEnrollments);
      setTotalCount(count || 0);

    } catch (error: any) {
      console.error('Error fetching enrollments:', error);
      addError('Failed to load enrollments');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, searchQuery, statusFilter, paymentFilter, currentPage]);

  useEffect(() => {
    if (isAdmin) {
      fetchEnrollments();
    }
  }, [isAdmin, fetchEnrollments]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, paymentFilter]);

  // ============================================
  // DELETE ENROLLMENT
  // ============================================

  const handleDeleteEnrollment = async () => {
    if (!enrollmentToDelete) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_enrollments')
        .delete()
        .eq('id', enrollmentToDelete.id);

      if (error) throw error;

      addSuccess('Enrollment deleted successfully');
      setDeleteDialogOpen(false);
      setEnrollmentToDelete(null);
      fetchEnrollments();

    } catch (error: any) {
      console.error('Error deleting enrollment:', error);
      addError('Failed to delete enrollment');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // GET STATUS BADGE
  // ============================================

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      active: { className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', label: 'Active' },
      completed: { className: 'bg-blue-500/10 text-blue-500 border-blue-500/20', label: 'Completed' },
      expired: { className: 'bg-rose-500/10 text-rose-500 border-rose-500/20', label: 'Expired' },
      dropped: { className: 'bg-muted/10 text-muted-foreground border-border/20', label: 'Dropped' },
    };
    const variant = variants[status] || variants.dropped;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  const getPaymentBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      paid: { className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', label: 'Paid' },
      pending: { className: 'bg-amber-500/10 text-amber-500 border-amber-500/20', label: 'Pending' },
      failed: { className: 'bg-rose-500/10 text-rose-500 border-rose-500/20', label: 'Failed' },
      refunded: { className: 'bg-muted/10 text-muted-foreground border-border/20', label: 'Refunded' },
    };
    const variant = variants[status] || variants.pending;
    return <Badge className={variant.className}>{variant.label}</Badge>;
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

  // Get days remaining until expiry
  const getDaysRemaining = (expiresAt: string) => {
    const expiry = new Date(expiresAt);
    const now = new Date();
    const diff = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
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
          <h1 className="text-2xl font-bold tracking-tight">Enrollments</h1>
          <p className="text-muted-foreground text-sm">
            Manage all course enrollments • {totalCount} total enrollments
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsRefreshing(true);
              fetchEnrollments();
              addSuccess('Enrollments refreshed');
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
          <Link href="/admin/academy/enrollments/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Enrollment
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by user, email, or course..."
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
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={paymentFilter} onValueChange={setPaymentFilter}>
            <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
              <SelectValue placeholder="Payment" />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Enrollments Table */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/20">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  User / Course
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Progress
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Payment
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Expires
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Enrolled
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {enrollments.length > 0 ? (
                enrollments.map((enrollment) => {
                  const daysRemaining = getDaysRemaining(enrollment.expires_at);
                  const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 7;

                  return (
                    <tr
                      key={enrollment.id}
                      className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div>
                          <div className="font-medium">{enrollment.user_name}</div>
                          <div className="text-xs text-muted-foreground">{enrollment.user_email}</div>
                          <div className="text-xs text-primary mt-0.5">
                            {enrollment.course_title}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {getStatusBadge(enrollment.status)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className={cn(
                                'h-full rounded-full transition-all',
                                enrollment.progress >= 70 ? 'bg-emerald-500' :
                                enrollment.progress >= 40 ? 'bg-amber-500' :
                                'bg-rose-500'
                              )}
                              style={{ width: `${enrollment.progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium">{enrollment.progress}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          {getPaymentBadge(enrollment.payment_status)}
                          {enrollment.amount_paid && (
                            <div className="text-xs text-muted-foreground mt-0.5">
                              ${enrollment.amount_paid.toFixed(2)}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <span className="text-xs">
                            {new Date(enrollment.expires_at).toLocaleDateString()}
                          </span>
                          {enrollment.status === 'active' && (
                            <div className="flex items-center gap-1 mt-0.5">
                              {isExpiringSoon ? (
                                <Badge variant="destructive" className="text-[9px] py-0 px-1.5">
                                  {daysRemaining} days left
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-[9px] py-0 px-1.5">
                                  {daysRemaining} days left
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-muted-foreground">
                          {getTimeAgo(enrollment.enrolled_at)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/admin/academy/enrollments/${enrollment.id}/edit`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              title="Edit enrollment"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              setEnrollmentToDelete(enrollment);
                              setDeleteDialogOpen(true);
                            }}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-8 w-8 text-muted-foreground/60" />
                      <p className="text-sm font-medium">No enrollments found</p>
                      <p className="text-xs text-muted-foreground">
                        {searchQuery ? 'Try adjusting your search' : 'Enrollments will appear here'}
                      </p>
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
              Showing <span className="font-semibold text-foreground">{enrollments.length}</span> of{' '}
              <span className="font-semibold text-foreground">{totalCount}</span> enrollments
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
            {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} enrollments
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
            <DialogTitle>Delete Enrollment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this enrollment for "{enrollmentToDelete?.user_name}" in "{enrollmentToDelete?.course_title}"?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteEnrollment}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Enrollment
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}