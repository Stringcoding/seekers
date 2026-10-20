'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Search,
  Filter,
  X,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Check,
  Clock,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  User,
  Tag,
  BookOpen,
  Star,
  StarOff,
  AlertCircle,
  Download,
  Grid3x3,
  List,
  Copy,
  ExternalLink,
  MessageSquare,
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
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT (Stable - outside component)
// =============================================

const supabase = createClient();

// =============================================
// TYPES
// =============================================

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  author_id: string | null;
  read_time: number | null;
  views: number;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  tags: string[];
  category: string;
  meta_description: string | null;
  author_name?: string;
  author_email?: string;
  comment_count?: number;
  like_count?: number;
}

interface Stats {
  total: number;
  published: number;
  draft: number;
  total_views: number;
  total_comments: number;
  total_likes: number;
  categories: number;
}

interface FilterState {
  status: string;
  category: string;
  dateRange: string;
  sort: string;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
];

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Categories' },
  { value: 'AI Training', label: 'AI Training' },
  { value: 'Career Guide', label: 'Career Guide' },
  { value: 'Industry News', label: 'Industry News' },
  { value: 'Tips & Tricks', label: 'Tips & Tricks' },
  { value: 'Company Spotlight', label: 'Company Spotlight' },
  { value: 'Remote Work', label: 'Remote Work' },
  { value: 'Interviews', label: 'Interviews' },
  { value: 'AI Safety', label: 'AI Safety' },
  { value: 'Productivity', label: 'Productivity' },
  { value: 'Community', label: 'Community' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'views', label: 'Most Views' },
  { value: 'title', label: 'Title A-Z' },
];

const ITEMS_PER_PAGE = 10;

// =============================================
// ADMIN BLOG CONTENT COMPONENT
// =============================================

function AdminBlogContent() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    status: 'all',
    category: 'all',
    dateRange: 'all',
    sort: 'newest',
  });
  const [selectedPosts, setSelectedPosts] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<BlogPost | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  // ============================================
  // DERIVED VALUES
  // ============================================

  const filterKey = useMemo(() => {
    return JSON.stringify({
      searchQuery,
      filters,
    });
  }, [searchQuery, filters]);

  // ============================================
  // FETCH BLOG POSTS (Defined BEFORE useEffect)
  // ============================================

  const fetchPosts = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('blog_posts')
        .select(`
          *,
          profiles!blog_posts_author_id_fkey (
            full_name,
            email
          )
        `, { count: 'exact' })
        .eq('post_type', 'blog')
        .is('deleted_at', null);

      if (searchQuery) {
        query = query.or(
          `title.ilike.%${searchQuery}%,` +
          `excerpt.ilike.%${searchQuery}%,` +
          `content.ilike.%${searchQuery}%,` +
          `tags.cs.{${searchQuery}}`
        );
      }

      if (filters.status !== 'all') {
        query = query.eq('is_published', filters.status === 'published');
      }

      if (filters.category !== 'all') {
        query = query.contains('tags', [filters.category]);
      }

      if (filters.dateRange !== 'all') {
        const now = new Date();
        let date = new Date();
        switch (filters.dateRange) {
          case 'today':
            date.setHours(0, 0, 0, 0);
            query = query.gte('created_at', date.toISOString());
            break;
          case 'week':
            date.setDate(date.getDate() - 7);
            query = query.gte('created_at', date.toISOString());
            break;
          case 'month':
            date.setMonth(date.getMonth() - 1);
            query = query.gte('created_at', date.toISOString());
            break;
        }
      }

      switch (filters.sort) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        case 'views':
          query = query.order('views', { ascending: false });
          break;
        case 'title':
          query = query.order('title', { ascending: true });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      const transformedPosts: BlogPost[] = (data || []).map((post: any) => {
        const profile = post.profiles || {};
        return {
          ...post,
          author_name: profile.full_name || 'Anonymous',
          author_email: profile.email || undefined,
          comment_count: 0,
          like_count: 0,
        };
      });

      setPosts(transformedPosts);
      setTotalCount(count || 0);

    } catch (error: any) {
      console.error('Error fetching blog posts:', error);
      addError('Failed to load blog posts');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, addError, searchQuery, filters, currentPage]);

  // ============================================
  // FETCH STATS
  // ============================================

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('is_published, views, tags')
        .eq('post_type', 'blog')
        .is('deleted_at', null);

      if (error) throw error;

      const total = data.length;
      const published = data.filter(p => p.is_published).length;
      const draft = data.filter(p => !p.is_published).length;
      const total_views = data.reduce((sum, p) => sum + (p.views || 0), 0);

      const { count: total_comments } = await supabase
        .from('blog_comments')
        .select('*', { count: 'exact', head: true });

      const { count: total_likes } = await supabase
        .from('blog_likes')
        .select('*', { count: 'exact', head: true });

      const categories = new Set<string>();
      data.forEach(post => {
        if (post.tags && Array.isArray(post.tags)) {
          post.tags.forEach((tag: string) => categories.add(tag));
        }
      });

      setStats({
        total,
        published,
        draft,
        total_views,
        total_comments: total_comments || 0,
        total_likes: total_likes || 0,
        categories: categories.size,
      });

    } catch (error) {
      console.error('Error fetching stats:', error);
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
      fetchPosts();
      fetchStats();
    }
  }, [isAdmin, filterKey, fetchPosts, fetchStats]);

  // ============================================
  // BULK ACTIONS
  // ============================================

  const toggleSelectAll = () => {
    if (selectedPosts.length === posts.length) {
      setSelectedPosts([]);
    } else {
      setSelectedPosts(posts.map(p => p.id));
    }
  };

  const toggleSelectPost = (postId: string) => {
    setSelectedPosts(prev =>
      prev.includes(postId)
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
    );
  };

  const handleBulkAction = async (action: 'publish' | 'unpublish' | 'delete') => {
    if (selectedPosts.length === 0) return;

    const actionLabels = {
      publish: 'publish',
      unpublish: 'unpublish',
      delete: 'move to trash',
    };

    if (action === 'delete') {
      if (!confirm(`Are you sure you want to move ${selectedPosts.length} posts to trash?`)) return;
    }

    setIsBulkAction(true);

    try {
      if (action === 'delete') {
        const { error } = await supabase
          .from('blog_posts')
          .update({
            deleted_at: new Date().toISOString(),
          })
          .in('id', selectedPosts);

        if (error) throw error;
      } else {
        const isPublished = action === 'publish';
        const { error } = await supabase
          .from('blog_posts')
          .update({
            is_published: isPublished,
            published_at: isPublished ? new Date().toISOString() : null,
          })
          .in('id', selectedPosts);

        if (error) throw error;
      }

      await fetchPosts();
      await fetchStats();
      setSelectedPosts([]);
      addSuccess(`${selectedPosts.length} posts ${actionLabels[action]}ed successfully`);
    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError(`Failed to ${actionLabels[action]} posts`);
    } finally {
      setIsBulkAction(false);
    }
  };

  // ============================================
  // DELETE POST - Soft delete
  // ============================================

  const handleDeletePost = async () => {
    if (!postToDelete) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('blog_posts')
        .update({
          deleted_at: new Date().toISOString(),
        })
        .eq('id', postToDelete.id);

      if (error) throw error;

      setPosts(prev => prev.filter(p => p.id !== postToDelete.id));
      await fetchStats();
      addSuccess('Post moved to trash successfully');
      setDeleteDialogOpen(false);
      setPostToDelete(null);
    } catch (error: any) {
      console.error('Error deleting post:', error);
      addError('Failed to delete post');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // TOGGLE PUBLISH STATUS
  // ============================================

  const togglePublish = async (post: BlogPost) => {
    try {
      const newStatus = !post.is_published;
      const { error } = await supabase
        .from('blog_posts')
        .update({
          is_published: newStatus,
          published_at: newStatus ? new Date().toISOString() : null,
        })
        .eq('id', post.id);

      if (error) throw error;

      await fetchPosts();
      await fetchStats();
      addSuccess(`Post ${newStatus ? 'published' : 'unpublished'} successfully`);
    } catch (error: any) {
      console.error('Error toggling publish status:', error);
      addError('Failed to update post status');
    }
  };

  // ============================================
  // DUPLICATE POST
  // ============================================

  const duplicatePost = async (post: BlogPost) => {
    try {
      const newSlug = `${post.slug}-copy-${Date.now()}`;
      const { error } = await supabase
        .from('blog_posts')
        .insert({
          title: `${post.title} (Copy)`,
          slug: newSlug,
          excerpt: post.excerpt,
          content: post.content,
          tags: post.tags,
          category: post.category,
          cover_image: post.cover_image,
          is_published: false,
          post_type: 'blog',
        });

      if (error) throw error;

      await fetchPosts();
      addSuccess('Post duplicated successfully');
    } catch (error: any) {
      console.error('Error duplicating post:', error);
      addError('Failed to duplicate post');
    }
  };

  // ============================================
  // CLEAR FILTERS
  // ============================================

  const clearFilters = () => {
    setFilters({
      status: 'all',
      category: 'all',
      dateRange: 'all',
      sort: 'newest',
    });
    setSearchQuery('');
    setCurrentPage(1);
  };

  // ============================================
  // UI HELPERS (useCallback for purity)
  // ============================================

  const getStatusBadge = useCallback((isPublished: boolean) => {
    return isPublished ? (
      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
        <Check className="h-3 w-3 mr-1" />
        Published
      </Badge>
    ) : (
      <Badge variant="secondary" className="bg-muted/10 text-muted-foreground border-border/20">
        <Clock className="h-3 w-3 mr-1" />
        Draft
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

  const totalFilters = (filters.status !== 'all' ? 1 : 0) +
    (filters.category !== 'all' ? 1 : 0) +
    (filters.dateRange !== 'all' ? 1 : 0) +
    (searchQuery ? 1 : 0);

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
          <h1 className="text-2xl font-bold tracking-tight">Blog Management</h1>
          <p className="text-muted-foreground text-sm">
            Manage all blog posts on the platform • {totalCount} total posts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsRefreshing(true);
              hasLoadedRef.current = true;
              fetchPosts();
              fetchStats();
              addSuccess('Blog posts refreshed');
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
          <Link href="/admin/blog/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Post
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
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <BookOpen className="h-8 w-8 text-muted-foreground/60" />
            </div>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Published</p>
                <p className="text-2xl font-bold text-emerald-500">{stats.published}</p>
              </div>
              <Check className="h-8 w-8 text-emerald-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-amber-500/5 border-amber-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Draft</p>
                <p className="text-2xl font-bold text-amber-500">{stats.draft}</p>
              </div>
              <Clock className="h-8 w-8 text-amber-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-blue-500/5 border-blue-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Views</p>
                <p className="text-2xl font-bold text-blue-500">{stats.total_views.toLocaleString()}</p>
              </div>
              <Eye className="h-8 w-8 text-blue-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-purple-500/5 border-purple-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Comments</p>
                <p className="text-2xl font-bold text-purple-500">{stats.total_comments}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-purple-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-rose-500/5 border-rose-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Categories</p>
                <p className="text-2xl font-bold text-rose-500">{stats.categories}</p>
              </div>
              <Tag className="h-8 w-8 text-rose-500/60" />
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
                placeholder="Search by title, content, or tags..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
              />
            </div>

            {/* Filter Button */}
            <Button
              variant="outline"
              className="h-10 px-4 rounded-xl border-border/60 gap-2"
              onClick={() => setFilterOpen(!filterOpen)}
            >
              <Filter className="h-4 w-4" />
              Filters
              {totalFilters > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center rounded-full">
                  {totalFilters}
                </Badge>
              )}
              <ChevronDown className={cn('h-4 w-4 transition-transform', filterOpen && 'rotate-180')} />
            </Button>

            {/* Sort */}
            <Select
              value={filters.sort}
              onValueChange={(value) => setFilters(prev => ({ ...prev, sort: value }))}
            >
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

            {/* View Toggle */}
            <div className="flex border border-border/60 rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode('table')}
                className={cn(
                  'p-2 transition-all',
                  viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
                )}
                aria-label="Table view"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 transition-all',
                  viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
                )}
                aria-label="Grid view"
              >
                <Grid3x3 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Expanded Filters */}
          {filterOpen && (
            <div className="flex flex-wrap gap-3 pt-2 border-t border-border/30">
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <select
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <select
                value={filters.dateRange}
                onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
                className="h-9 px-3 rounded-lg border border-border/60 bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>

              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-9 px-3 text-xs"
              >
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedPosts.length > 0 && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20">
          <span className="text-sm font-medium">
            {selectedPosts.length} post{selectedPosts.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedPosts([])}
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
                <DropdownMenuItem onClick={() => handleBulkAction('publish')}>
                  <Check className="h-3.5 w-3.5 mr-2" />
                  Publish
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('unpublish')}>
                  <EyeOff className="h-3.5 w-3.5 mr-2" />
                  Unpublish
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

      {/* Posts Display */}
      {viewMode === 'table' ? (
        <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/20">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedPosts.length === posts.length && posts.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-border text-primary focus:ring-primary/40"
                    />
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Title
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Author
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Views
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
                {posts.length > 0 ? (
                  posts.map((post) => (
                    <tr
                      key={post.id}
                      className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedPosts.includes(post.id)}
                          onChange={() => toggleSelectPost(post.id)}
                          className="rounded border-border text-primary focus:ring-primary/40"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <Link
                            href={`/admin/blog/${post.id}/edit`}
                            className="font-medium hover:text-primary transition-colors"
                          >
                            {post.title}
                          </Link>
                          {post.tags && post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {post.tags.slice(0, 2).map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-[10px]">
                                  {tag}
                                </Badge>
                              ))}
                              {post.tags.length > 2 && (
                                <Badge variant="secondary" className="text-[10px]">
                                  +{post.tags.length - 2}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                            {post.author_name?.charAt(0) || 'A'}
                          </div>
                          <span className="text-sm">{post.author_name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {getStatusBadge(post.is_published)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm">{post.views}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-muted-foreground">
                          {getTimeAgo(post.created_at)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/blog/${post.slug}`} target="_blank">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              title="View on site"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            onClick={() => togglePublish(post)}
                            title={post.is_published ? 'Unpublish' : 'Publish'}
                          >
                            {post.is_published ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            onClick={() => duplicatePost(post)}
                            title="Duplicate"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Link href={`/admin/blog/${post.id}/edit`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              setPostToDelete(post);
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
                        <BookOpen className="h-8 w-8 text-muted-foreground/60" />
                        <p className="text-sm font-medium">No posts found</p>
                        <p className="text-xs text-muted-foreground">
                          Try adjusting your filters or create a new post
                        </p>
                        <Link href="/admin/blog/new">
                          <Button size="sm" className="mt-2 gap-2">
                            <Plus className="h-4 w-4" />
                            Create Post
                          </Button>
                        </Link>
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
                Showing <span className="font-semibold text-foreground">{posts.length}</span> of{' '}
                <span className="font-semibold text-foreground">{totalCount}</span> posts
              </span>
              <span>
                Last updated: {new Date().toLocaleTimeString()}
              </span>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {posts.length > 0 ? (
            posts.map((post) => (
              <Card
                key={post.id}
                className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all"
              >
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm line-clamp-1">
                        {post.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusBadge(post.is_published)}
                        <span className="text-xs text-muted-foreground">
                          {post.views} views
                        </span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedPosts.includes(post.id)}
                      onChange={() => toggleSelectPost(post.id)}
                      className="rounded border-border text-primary focus:ring-primary/40 mt-1"
                    />
                  </div>

                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {post.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-[10px]">
                          {tag}
                        </Badge>
                      ))}
                      {post.tags.length > 3 && (
                        <Badge variant="secondary" className="text-[10px]">
                          +{post.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {post.author_name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {getTimeAgo(post.created_at)}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-1 pt-2 border-t border-border/30">
                    <Link href={`/blog/${post.slug}`} target="_blank">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => togglePublish(post)}
                    >
                      {post.is_published ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Link href={`/admin/blog/${post.id}/edit`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => {
                        setPostToDelete(post);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <div className="col-span-full py-12 text-center">
              <BookOpen className="h-8 w-8 text-muted-foreground/60 mx-auto" />
              <p className="text-sm font-medium mt-2">No posts found</p>
              <p className="text-xs text-muted-foreground">Try adjusting your filters</p>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalCount > ITEMS_PER_PAGE && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} posts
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
            <DialogTitle>Move to Trash</DialogTitle>
            <DialogDescription>
              Are you sure you want to move &quot;{postToDelete?.title}&quot; to trash?
              You can restore it later from the trash section.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeletePost}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Moving to Trash...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Move to Trash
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
// ✅ EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminBlogPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Admin blog page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminBlogContent />
    </ErrorBoundary>
  );
}