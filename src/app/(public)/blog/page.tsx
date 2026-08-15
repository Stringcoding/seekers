'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  Calendar,
  Clock,
  Eye,
  Mail,
  User,
  Tag,
  ChevronRight,
  ChevronDown,
  X,
  Loader2,
  Sparkles,
  TrendingUp,
  ArrowLeft,
  Grid3x3,
  List,
  RefreshCw,
  Filter,
  SlidersHorizontal,
  BookOpen,
  MessageSquare,
  Heart,
  Share2,
  Copy,
  Check,
  AlertCircle,
  Zap,
  Flame,
  Star,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { FaTwitter, FaLinkedin, FaFacebook } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ErrorBoundary } from '@/components/shared/error-boundary';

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
  tags: string[];
  category: string;
  post_type: 'blog' | 'guide' | 'case_study' | 'news';
  meta_description: string | null;
  featured_image_alt: string | null;
  // Joined fields
  author_name?: string;
  author_avatar?: string;
  author_role?: string;
  comment_count?: number;
  like_count?: number;
  is_saved?: boolean;
  is_admin_author?: boolean;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  count: number;
}

interface Stats {
  total: number;
  published: number;
  draft: number;
  total_views: number;
  categories: number;
}

// =============================================
// CONSTANTS
// =============================================

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'trending', label: 'Trending' },
];

const ITEMS_PER_PAGE = 9;

// =============================================
// BLOG CONTENT COMPONENT
// =============================================

function BlogContent() {
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSort, setSelectedSort] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set());
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [featuredPost, setFeaturedPost] = useState<BlogPost | null>(null);

  // Refs
  const fetchedRef = useRef(false);
  const savedFetchedRef = useRef(false);

  // ============================================
  // KEYBOARD SHORTCUTS
  // ============================================

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape' && searchQuery) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery]);

  // ============================================
  // FETCH SAVED POSTS
  // ============================================

  const fetchSavedPosts = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('saved_blog_posts')
        .select('post_id')
        .eq('user_id', user.id);

      if (error) throw error;

      const savedSet = new Set(data?.map(item => item.post_id) || []);
      setSavedPosts(savedSet);
    } catch (error) {
      console.error('Error fetching saved posts:', error);
    }
  }, [user, supabase]);

  // ============================================
  // GET TIME AGO - ✅ FIXED with useMemo
  // ============================================

  const getTimeAgo = useCallback((dateString: string) => {
    const now = Date.now();
    const diff = Math.floor((now - new Date(dateString).getTime()) / (1000 * 60));
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  // ============================================
  // FETCH BLOG POSTS - ✅ FIXED with ref
  // ============================================

  const fetchBlogPosts = useCallback(async () => {
    setIsLoading(true);

    try {
      let query = supabase
        .from('blog_posts')
        .select(`
          *,
          profiles!blog_posts_author_id_fkey (
            full_name,
            avatar_url,
            role,
            is_admin
          )
        `)
        .eq('is_published', true)
        .eq('post_type', 'blog')
        .order('published_at', { ascending: false });

      // Apply search
      if (searchQuery) {
        const searchTerm = searchQuery.trim();
        query = query.or(
          `title.ilike.%${searchTerm}%,` +
          `excerpt.ilike.%${searchTerm}%,` +
          `content.ilike.%${searchTerm}%,` +
          `tags.cs.{${searchTerm}}`
        );
      }

      // Apply category filter
      if (selectedCategory !== 'All') {
        query = query.eq('category', selectedCategory);
      }

      // Apply sorting
      switch (selectedSort) {
        case 'newest':
          query = query.order('published_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('published_at', { ascending: true });
          break;
        case 'popular':
          query = query.order('views', { ascending: false });
          break;
        case 'trending':
          query = query.order('views', { ascending: false }).order('published_at', { ascending: false });
          break;
        default:
          query = query.order('published_at', { ascending: false });
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data: postsData, error: postsError } = await query;

      if (postsError) throw postsError;

      const transformedPosts: BlogPost[] = (postsData || []).map((post: any) => {
        const profile = post.profiles || {};
        const isAdminAuthor = profile.role === 'admin' || 
                              profile.role === 'Admin' || 
                              profile.is_admin === true;
        return {
          ...post,
          author_name: profile.full_name || 'Anonymous',
          author_avatar: profile.avatar_url || undefined,
          author_role: profile.role || 'Contributor',
          comment_count: post.comment_count || 0,
          like_count: post.like_count || 0,
          is_admin_author: isAdminAuthor,
        };
      });

      setPosts(transformedPosts);

      // Get featured post (most viewed)
      const { data: featuredData, error: featuredError } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .eq('post_type', 'blog')
        .order('views', { ascending: false })
        .limit(1);

      if (!featuredError && featuredData && featuredData.length > 0) {
        const featured = featuredData[0];
        const { data: authorData } = await supabase
          .from('profiles')
          .select('full_name, avatar_url, role, is_admin')
          .eq('id', featured.author_id)
          .single();

        const isAdminAuthor = authorData?.role === 'admin' || 
                              authorData?.role === 'Admin' || 
                              authorData?.is_admin === true;

        setFeaturedPost({
          ...featured,
          author_name: authorData?.full_name || 'Anonymous',
          author_avatar: authorData?.avatar_url || undefined,
          author_role: authorData?.role || 'Contributor',
          comment_count: featured.comment_count || 0,
          like_count: featured.like_count || 0,
          is_admin_author: isAdminAuthor,
        });
      } else {
        setFeaturedPost(null);
      }

      // Fetch categories with counts
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('blog_posts')
        .select('category')
        .eq('is_published', true)
        .eq('post_type', 'blog');

      if (!categoriesError && categoriesData) {
        const categoryCounts: Record<string, number> = {};
        categoriesData.forEach((post: any) => {
          if (post.category) {
            categoryCounts[post.category] = (categoryCounts[post.category] || 0) + 1;
          }
        });

        const categoryList: Category[] = [
          { id: 'all', name: 'All', slug: 'all', count: categoriesData.length },
          ...Object.entries(categoryCounts)
            .map(([name, count]) => ({
              id: name.toLowerCase().replace(/\s+/g, '-'),
              name,
              slug: name.toLowerCase().replace(/\s+/g, '-'),
              count,
            }))
            .sort((a, b) => b.count - a.count)
        ];

        setCategories(categoryList);
      }

      // Calculate stats
      const { count: totalCount, error: countError } = await supabase
        .from('blog_posts')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true)
        .eq('post_type', 'blog');

      const { data: viewData } = await supabase
        .from('blog_posts')
        .select('views')
        .eq('is_published', true)
        .eq('post_type', 'blog');

      const totalViews = viewData?.reduce((sum: number, p: any) => sum + (p.views || 0), 0) || 0;

      setStats({
        total: totalCount || 0,
        published: totalCount || 0,
        draft: 0,
        total_views: totalViews,
        categories: categories.length,
      });

    } catch (error: any) {
      console.error('Error fetching blog posts:', error);
      addError('Failed to load blog posts');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [supabase, addError, searchQuery, selectedCategory, selectedSort, currentPage, categories.length]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchBlogPosts();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchBlogPosts]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!savedFetchedRef.current) {
      savedFetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchSavedPosts();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchSavedPosts]);

  // ============================================
  // HANDLE SHARE
  // ============================================

  const handleShare = (post: BlogPost) => {
    setSelectedPost(post);
    setIsShareDialogOpen(true);
  };

  const handleCopyLink = async () => {
    if (!selectedPost) return;
    const url = `${window.location.origin}/blog/${selectedPost.slug}`;
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // ============================================
  // HANDLE SAVE POST
  // ============================================

  const toggleSavePost = async (postId: string) => {
    if (!user) {
      addError('Please sign in to save posts');
      return;
    }

    const isSaved = savedPosts.has(postId);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_blog_posts')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', postId);

        if (error) throw error;

        setSavedPosts(prev => {
          const next = new Set(prev);
          next.delete(postId);
          return next;
        });
        addSuccess('Post removed from saved list');
      } else {
        const { error } = await supabase
          .from('saved_blog_posts')
          .insert({
            user_id: user.id,
            post_id: postId,
          });

        if (error) throw error;

        setSavedPosts(prev => {
          const next = new Set(prev);
          next.add(postId);
          return next;
        });
        addSuccess('Post saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved post:', error);
      addError('Failed to update saved status');
    }
  };

  // ============================================
  // CLEAR FILTERS
  // ============================================

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedSort('newest');
    setCurrentPage(1);
  };

  const totalFilters = (selectedCategory !== 'All' ? 1 : 0) + (searchQuery ? 1 : 0);

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background pt-8 pb-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="max-w-3xl space-y-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-4 w-96" />
            </div>
          </div>
        </section>
        <section className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="flex gap-4 mb-6">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-xl" />
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Header */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background pt-8 pb-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="max-w-3xl space-y-4">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              AI Seeker Blog
            </Badge>

            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Insights & Guides for <br />
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                AI Training Careers
              </span>
            </h1>

            <p className="text-muted-foreground text-sm md:text-base max-w-2xl">
              Expert advice, industry trends, and practical tips to help you succeed in the world of AI training and evaluation.
            </p>

            {/* Stats */}
            {stats && (
              <div className="flex flex-wrap gap-6 pt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-primary" />
                  {stats.published} articles
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4 text-primary" />
                  {stats.total_views.toLocaleString()} total views
                </span>
                <span className="flex items-center gap-1.5">
                  <Tag className="h-4 w-4 text-primary" />
                  {stats.categories} categories
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Post */}
      {featuredPost && (
        <section className="container mx-auto px-4 py-8 max-w-6xl">
          <Link href={`/blog/${featuredPost.slug}`}>
            <div className="relative rounded-2xl overflow-hidden border bg-gradient-to-br from-primary/5 via-background to-background hover:border-primary/40 transition-all group">
              <div className="grid md:grid-cols-2 gap-6 p-6 md:p-8">
                <div className="space-y-4">
                  <Badge variant="secondary" className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/20">
                    <Star className="h-3 w-3 mr-1 fill-amber-500" />
                    Featured Article
                  </Badge>
                  <h2 className="text-xl md:text-2xl font-bold group-hover:text-primary transition-colors line-clamp-2">
                    {featuredPost.title}
                  </h2>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {featuredPost.excerpt?.replace(/<img[^>]*>/g, '') || 'No excerpt available'}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      {featuredPost.author_name}
                      {featuredPost.is_admin_author && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 fill-emerald-500/20" />
                      )}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {featuredPost.published_at && getTimeAgo(featuredPost.published_at)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {featuredPost.read_time || 5} min read
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      {featuredPost.views} views
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {featuredPost.comment_count || 0} comments
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {featuredPost.tags?.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px]">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <span className="text-xs font-medium text-primary flex items-center gap-1">
                      Read Full Article
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
                <div className="relative aspect-video md:aspect-auto rounded-xl overflow-hidden bg-muted/20">
                  {featuredPost.cover_image ? (
                    <Image
                      src={featuredPost.cover_image}
                      alt={featuredPost.featured_image_alt || featuredPost.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
                      <BookOpen className="h-16 w-16 text-primary/30" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Search & Filters */}
      <section className="sticky top-16 z-30 bg-background/80 backdrop-blur-xl border-b">
        <div className="container mx-auto px-4 py-3 max-w-6xl">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                placeholder="Search articles... (Ctrl+K)"
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              {/* Native HTML Select: Category */}
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-10 px-3 rounded-xl bg-background/50 border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer min-w-[140px]"
              >
                {categories.slice(0, 10).map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name} ({category.count})
                  </option>
                ))}
              </select>

              {/* Native HTML Select: Sort */}
              <select
                value={selectedSort}
                onChange={(e) => {
                  setSelectedSort(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-10 px-3 rounded-xl bg-background/50 border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer min-w-[130px]"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              {/* Refresh */}
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  setIsRefreshing(true);
                  await fetchBlogPosts();
                  addSuccess('Posts refreshed');
                }}
                disabled={isRefreshing}
                className="h-10 rounded-xl border-border/60 gap-1"
              >
                {isRefreshing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>

              {/* View Toggle */}
              <div className="flex border border-border/60 rounded-xl overflow-hidden">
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
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-2 transition-all',
                    viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
                  )}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filters */}
          {totalFilters > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t">
              <span className="text-xs text-muted-foreground">Active filters:</span>
              {selectedCategory !== 'All' && (
                <Badge variant="secondary" className="gap-1 text-xs">
                  {selectedCategory}
                  <button onClick={() => { setSelectedCategory('All'); setCurrentPage(1); }}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="gap-1 text-xs">
                  &quot;{searchQuery}&quot;
                  <button onClick={() => setSearchQuery('')}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              <button onClick={clearFilters} className="text-xs text-primary hover:underline ml-2">
                Clear all
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="container mx-auto px-4 py-8 max-w-6xl">
        {posts.length > 0 ? (
          <div className={cn(
            'grid gap-6',
            viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
          )}>
            {posts.map((post) => (
              <div
                key={post.id}
                className={cn(
                  'group bg-background rounded-xl border hover:border-primary/40 hover:shadow-lg transition-all duration-300 overflow-hidden',
                  viewMode === 'list' && 'flex flex-col md:flex-row'
                )}
              >
                {/* Cover Image */}
                <Link href={`/blog/${post.slug}`} className={cn(
                  'relative overflow-hidden',
                  viewMode === 'list' ? 'md:w-48 md:h-auto h-48 flex-shrink-0' : 'h-48'
                )}>
                  {post.cover_image ? (
                    <Image
                      src={post.cover_image}
                      alt={post.featured_image_alt || post.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes={viewMode === 'list' ? '192px' : '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                      <BookOpen className="h-12 w-12 text-primary/30" />
                    </div>
                  )}
                  {/* Click indicator overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <div className="bg-white/90 dark:bg-black/80 rounded-full p-2.5 shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
                      <ExternalLink className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                  {/* Read more indicator */}
                  <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white text-[10px] font-medium px-2.5 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-1">
                    Read More
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </Link>

                {/* Content */}
                <div className="p-5 flex flex-col flex-1">
                  {/* Category Badge */}
                  {post.category && (
                    <Badge variant="outline" className="text-[10px] mb-2 self-start border-primary/30 text-primary">
                      {post.category}
                    </Badge>
                  )}

                  {/* Tags */}
                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {post.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-[9px]">
                          {tag}
                        </Badge>
                      ))}
                      {post.tags.length > 2 && (
                        <Badge variant="secondary" className="text-[9px]">
                          +{post.tags.length - 2}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Title */}
                  <Link href={`/blog/${post.slug}`}>
                    <h3 className="text-lg font-bold group-hover:text-primary transition-colors line-clamp-2 mb-2">
                      {post.title}
                    </h3>
                  </Link>

                  {/* Excerpt */}
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3 flex-1">
                    {post.excerpt?.replace(/<img[^>]*>/g, '') || 'No excerpt available'}
                  </p>

                  {/* Meta with Admin Verified Badge */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-3 border-t">
                    <span className="flex items-center gap-1.5">
                      <User className="h-3 w-3" />
                      {post.author_name}
                      {post.is_admin_author && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 fill-emerald-500/20" />
                      )}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" />
                      {post.published_at && getTimeAgo(post.published_at)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3" />
                      {post.read_time || 5}m
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="h-3 w-3" />
                      {post.comment_count || 0}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t">
                    <Link href={`/blog/${post.slug}`}>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-xs gap-1 h-8 hover:text-primary group-hover:gap-2 transition-all"
                      >
                        Read More
                        <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleShare(post)}
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        aria-label="Share"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => toggleSavePost(post.id)}
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={savedPosts.has(post.id) ? 'Unsave' : 'Save'}
                      >
                        {savedPosts.has(post.id) ? (
                          <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                        ) : (
                          <Star className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border rounded-xl bg-muted/10">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/60 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No articles found</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              {searchQuery || selectedCategory !== 'All'
                ? "We couldn't find any articles matching your criteria. Try adjusting your filters."
                : "Check back soon for new articles and insights."}
            </p>
            {(searchQuery || selectedCategory !== 'All') && (
              <Button variant="outline" onClick={clearFilters} className="gap-2">
                <X className="h-4 w-4" />
                Clear Filters
              </Button>
            )}
          </div>
        )}
      </section>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share this article</DialogTitle>
            <DialogDescription>
              Share &quot;{selectedPost?.title}&quot; with your network
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={`${window.location.origin}/blog/${selectedPost?.slug}`}
                readOnly
                className="flex-1"
              />
              <Button variant="outline" onClick={handleCopyLink}>
                {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => {
                  window.open(
                    `https://twitter.com/intent/tweet?text=${selectedPost?.title}&url=${window.location.origin}/blog/${selectedPost?.slug}`,
                    '_blank'
                  );
                }}
              >
                <FaTwitter className="h-4 w-4" />
                Twitter
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => {
                  window.open(
                    `https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/blog/${selectedPost?.slug}`,
                    '_blank'
                  );
                }}
              >
                <FaLinkedin className="h-4 w-4" />
                LinkedIn
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => {
                  window.open(
                    `mailto:?subject=${selectedPost?.title}&body=Check out this article: ${window.location.origin}/blog/${selectedPost?.slug}`,
                    '_blank'
                  );
                }}
              >
                <Mail className="h-4 w-4" />
                Email
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// ✅ EXPORT WITH ERROR BOUNDARY
// =============================================

export default function BlogPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Blog page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to Sentry or other error tracking in production
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <BlogContent />
    </ErrorBoundary>
  );
}