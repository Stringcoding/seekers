'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  MessageSquare,
  Search,
  Check,
  X,
  Trash2,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  MoreVertical,
  ChevronDown,
  ChevronUp,
  User,
  Calendar,
  AlertCircle,
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  Reply,
  Mail,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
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
import ErrorBoundary from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT (Stable - outside component)
// =============================================

const supabase = createClient();

// =============================================
// TYPES
// =============================================

interface Comment {
  id: string;
  post_id: string;
  user_id: string | null;
  content: string;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
  post_title?: string;
  post_slug?: string;
  user_name?: string;
  user_email?: string;
  user_avatar?: string;
}

interface Stats {
  total: number;
  pending: number;
  approved: number;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Comments' },
  { value: 'pending', label: 'Pending Approval' },
  { value: 'approved', label: 'Approved' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'post', label: 'By Post' },
];

const ITEMS_PER_PAGE = 15;

// =============================================
// COMPONENT
// =============================================

function AdminBlogCommentsContent() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();

  const [comments, setComments] = useState<Comment[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedComments, setSelectedComments] = useState<string[]>([]);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<Comment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  // ============================================
  // DERIVED VALUES
  // ============================================

  const filterKey = useMemo(() => {
    return JSON.stringify({
      searchQuery,
      statusFilter,
      sortBy,
    });
  }, [searchQuery, statusFilter, sortBy]);

  // ============================================
  // FETCH COMMENTS (Defined BEFORE useEffect)
  // ============================================

  const fetchComments = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('blog_comments')
        .select(`
          *,
          profiles!blog_comments_user_id_fkey (
            full_name,
            email,
            avatar_url
          ),
          blog_posts!blog_comments_post_id_fkey (
            title,
            slug
          )
        `, { count: 'exact' });

      if (searchQuery) {
        query = query.or(
          `content.ilike.%${searchQuery}%,` +
          `profiles.full_name.ilike.%${searchQuery}%,` +
          `profiles.email.ilike.%${searchQuery}%,` +
          `blog_posts.title.ilike.%${searchQuery}%`
        );
      }

      if (statusFilter !== 'all') {
        query = query.eq('is_approved', statusFilter === 'approved');
      }

      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        case 'post':
          query = query.order('blog_posts.title', { ascending: true });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      const transformedComments: Comment[] = (data || []).map((item: any) => {
        const profile = item.profiles || {};
        const post = item.blog_posts || {};
        return {
          ...item,
          post_title: post.title || 'Unknown Post',
          post_slug: post.slug || '',
          user_name: profile.full_name || 'Anonymous',
          user_email: profile.email || '',
          user_avatar: profile.avatar_url || null,
        };
      });

      setComments(transformedComments);
      setTotalCount(count || 0);

    } catch (error: any) {
      console.error('Error fetching comments:', error);
      addError('Failed to load comments');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, addError, searchQuery, statusFilter, sortBy, currentPage]);

  // ============================================
  // FETCH STATS
  // ============================================

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoadingStats(true);

    try {
      const { data, error } = await supabase
        .from('blog_comments')
        .select('is_approved');

      if (error) throw error;

      const total = data.length;
      const pending = data.filter(c => !c.is_approved).length;
      const approved = data.filter(c => c.is_approved).length;

      setStats({
        total,
        pending,
        approved,
      });

    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setIsLoadingStats(false);
    }
  }, [isAdmin]);

  // ============================================
  // EFFECTS
  // ============================================

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ✅ FIXED: Use refs to track initial load and filter changes
  const hasLoadedRef = useRef(false);
  const prevFilterKeyRef = useRef('');

  useEffect(() => {
    if (!isAdmin) return;

    // Reset page if filters changed (and not first run)
    if (prevFilterKeyRef.current !== filterKey && prevFilterKeyRef.current !== '') {
      setCurrentPage(1);
    }
    prevFilterKeyRef.current = filterKey;

    // Fetch data only on initial load or after refresh
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      fetchComments();
      fetchStats();
    }
  }, [isAdmin, filterKey, fetchComments, fetchStats]);

  // ============================================
  // BULK ACTIONS
  // ============================================

  const toggleSelectAll = () => {
    if (selectedComments.length === comments.length) {
      setSelectedComments([]);
    } else {
      setSelectedComments(comments.map(c => c.id));
    }
  };

  const toggleSelectComment = (commentId: string) => {
    setSelectedComments(prev =>
      prev.includes(commentId)
        ? prev.filter(id => id !== commentId)
        : [...prev, commentId]
    );
  };

  const handleBulkAction = async (action: 'approve' | 'reject' | 'delete') => {
    if (selectedComments.length === 0) return;

    const actionLabels = {
      approve: 'approve',
      reject: 'reject',
      delete: 'delete',
    };

    if (action === 'delete') {
      if (!confirm(`Are you sure you want to delete ${selectedComments.length} comments?`)) return;
    }

    setIsBulkAction(true);

    try {
      if (action === 'delete') {
        const { error } = await supabase
          .from('blog_comments')
          .delete()
          .in('id', selectedComments);

        if (error) {
          console.error('Error deleting comments:', error);
          if (error.code === '23503') {
            addError('Some comments could not be deleted due to related data. Please try again.');
          } else {
            addError('Failed to delete comments. Please try again.');
          }
          setIsBulkAction(false);
          return;
        }
      } else {
        const isApproved = action === 'approve';
        const { error } = await supabase
          .from('blog_comments')
          .update({
            is_approved: isApproved,
            updated_at: new Date().toISOString(),
          })
          .in('id', selectedComments);

        if (error) {
          console.error('Error updating comments:', error);
          addError(`Failed to ${actionLabels[action]} comments. Please try again.`);
          setIsBulkAction(false);
          return;
        }
      }

      setSelectedComments([]);
      fetchComments();
      fetchStats();
      addSuccess(`${selectedComments.length} comments ${actionLabels[action]}ed successfully`);
    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError(`Failed to ${actionLabels[action]} comments`);
    } finally {
      setIsBulkAction(false);
    }
  };

  // ============================================
  // APPROVE/REJECT COMMENT
  // ============================================

  const toggleApprove = async (comment: Comment) => {
    try {
      const newStatus = !comment.is_approved;
      const { error } = await supabase
        .from('blog_comments')
        .update({
          is_approved: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', comment.id);

      if (error) throw error;

      fetchComments();
      fetchStats();
      addSuccess(`Comment ${newStatus ? 'approved' : 'rejected'} successfully`);
    } catch (error: any) {
      console.error('Error toggling comment status:', error);
      addError('Failed to update comment status');
    }
  };

  // ============================================
  // DELETE COMMENT
  // ============================================

  const handleDeleteComment = async () => {
    if (!commentToDelete) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('blog_comments')
        .delete()
        .eq('id', commentToDelete.id);

      if (error) {
        console.error('Error deleting comment:', error);
        addError('Failed to delete comment. Please try again.');
        setIsDeleting(false);
        return;
      }

      setComments(prev => prev.filter(c => c.id !== commentToDelete.id));
      fetchStats();
      addSuccess('Comment deleted successfully');
      setDeleteDialogOpen(false);
      setCommentToDelete(null);
    } catch (error: any) {
      console.error('Error deleting comment:', error);
      addError('Failed to delete comment');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // SEND REPLY
  // ============================================

  const sendReply = async () => {
    if (!replyingTo || !replyContent.trim()) return;

    setIsSendingReply(true);

    try {
      if (user?.id) {
        const { error: activityError } = await supabase.from('user_activity').insert({
          user_id: user.id,
          action_type: 'comment_reply',
          entity_type: 'comment',
          entity_id: replyingTo.id,
          metadata: {
            reply_content: replyContent,
            timestamp: new Date().toISOString(),
          },
        });

        if (activityError) {
          console.error('Error logging reply activity:', activityError);
        }
      }

      addSuccess(`Reply sent to ${replyingTo.user_name || 'user'}`);
      setReplyDialogOpen(false);
      setReplyingTo(null);
      setReplyContent('');

    } catch (error: any) {
      console.error('Error sending reply:', error);
      addError('Failed to send reply');
    } finally {
      setIsSendingReply(false);
    }
  };

  // ============================================
  // UI HELPERS (useCallback for purity)
  // ============================================

  const getStatusBadge = useCallback((isApproved: boolean) => {
    return isApproved ? (
      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
        <Check className="h-3 w-3 mr-1" />
        Approved
      </Badge>
    ) : (
      <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
        <Clock className="h-3 w-3 mr-1" />
        Pending
      </Badge>
    );
  }, []);

  const getTimeAgo = useCallback((dateString: string) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const totalFilters = (statusFilter !== 'all' ? 1 : 0) + (searchQuery ? 1 : 0);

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
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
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
          <Link
            href="/admin/blog"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2 group"
          >
            <ChevronUp className="h-4 w-4 group-hover:-translate-x-1 transition-transform rotate-270" />
            Back to Blog Management
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Blog Comments</h1>
          <p className="text-muted-foreground text-sm">
            Manage and moderate comments on blog posts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsRefreshing(true);
              hasLoadedRef.current = true;
              fetchComments();
              fetchStats();
              addSuccess('Comments refreshed');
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

      {/* Stats Cards */}
      {isLoadingStats ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Comments</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-muted-foreground/60" />
            </div>
          </Card>
          <Card className="p-4 bg-amber-500/5 border-amber-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-amber-500">{stats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-amber-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-emerald-500">{stats.approved}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-500/60" />
            </div>
          </Card>
        </div>
      )}

      {/* Filters & Search */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search comments, users, or posts..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
              />
            </div>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-37.5 rounded-xl border-border/60 bg-background/50">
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

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 w-37.5 rounded-xl border-border/60 bg-background/50">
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

            {/* Clear Filters */}
            {totalFilters > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setSortBy('newest');
                  setCurrentPage(1);
                }}
                className="h-10 text-xs gap-1"
              >
                <X className="h-4 w-4" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedComments.length > 0 && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20">
          <span className="text-sm font-medium">
            {selectedComments.length} comment{selectedComments.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedComments([])}
              className="h-8 text-xs"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Deselect All
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 text-xs gap-1">
                  <MoreVertical className="h-3.5 w-3.5" />
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleBulkAction('approve')}>
                  <Check className="h-3.5 w-3.5 mr-2" />
                  Approve
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('reject')}>
                  <X className="h-3.5 w-3.5 mr-2" />
                  Reject
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleBulkAction('delete')}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}

      {/* Comments List */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/20">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedComments.length === comments.length && comments.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-border text-primary focus:ring-primary/40"
                  />
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Comment
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  User
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Post
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Date
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <tr
                    key={comment.id}
                    className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedComments.includes(comment.id)}
                        onChange={() => toggleSelectComment(comment.id)}
                        className="rounded border-border text-primary focus:ring-primary/40"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="max-w-xs">
                        <p className="text-sm line-clamp-2">{comment.content}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary overflow-hidden">
                          {comment.user_avatar ? (
                            <Image
                              src={comment.user_avatar}
                              alt={comment.user_name || 'User avatar'}
                              width={24}
                              height={24}
                              className="object-cover"
                            />
                          ) : (
                            comment.user_name?.charAt(0) || 'A'
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-medium">{comment.user_name}</div>
                          {comment.user_email && (
                            <div className="text-xs text-muted-foreground">{comment.user_email}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/blog/${comment.post_slug}`}
                        target="_blank"
                        className="text-sm text-primary hover:underline line-clamp-1"
                      >
                        {comment.post_title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(comment.is_approved)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">
                        {getTimeAgo(comment.created_at)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => {
                            setReplyingTo(comment);
                            setReplyContent('');
                            setReplyDialogOpen(true);
                          }}
                          title="Reply"
                        >
                          <Reply className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => toggleApprove(comment)}
                          title={comment.is_approved ? 'Reject' : 'Approve'}
                        >
                          {comment.is_approved ? (
                            <XCircle className="h-4 w-4" />
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => {
                            setCommentToDelete(comment);
                            setDeleteDialogOpen(true);
                          }}
                          title="Delete"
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
                      <MessageSquare className="h-8 w-8 text-muted-foreground/60" />
                      <p className="text-sm font-medium">No comments found</p>
                      <p className="text-xs text-muted-foreground">
                        {searchQuery || statusFilter !== 'all'
                          ? 'Try adjusting your filters'
                          : 'Comments will appear here once users start engaging with your blog posts'}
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
              Showing <span className="font-semibold text-foreground">{comments.length}</span> of{' '}
              <span className="font-semibold text-foreground">{totalCount}</span> comments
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
            {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} comments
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

      {/* Reply Dialog */}
      <Dialog open={replyDialogOpen} onOpenChange={setReplyDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reply to Comment</DialogTitle>
            <DialogDescription>
              Send a reply to {replyingTo?.user_name || 'user'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-3 rounded-lg bg-muted/20 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">Original comment:</p>
              <p className="mt-1">{replyingTo?.content}</p>
            </div>
            <Textarea
              placeholder="Write your reply..."
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setReplyDialogOpen(false);
              setReplyingTo(null);
              setReplyContent('');
            }}>
              Cancel
            </Button>
            <Button
              onClick={sendReply}
              disabled={isSendingReply || !replyContent.trim()}
            >
              {isSendingReply ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Reply className="h-4 w-4 mr-2" />
                  Send Reply
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Comment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this comment? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="p-3 rounded-lg bg-muted/20 text-sm">
              <p className="text-muted-foreground">{commentToDelete?.content}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteComment}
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
                  Delete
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
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminBlogComments() {
  return (
    <ErrorBoundary variant="default" showReport>
      <AdminBlogCommentsContent />
    </ErrorBoundary>
  );
}