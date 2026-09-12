'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';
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
  ArrowLeft,
  Grid3x3,
  List,
  RefreshCw,
  BookOpen,
  MessageSquare,
  Share2,
  Copy,
  Check,
  Star,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { FaTwitter, FaLinkedin } from 'react-icons/fa';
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

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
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

      const savedSet = new Set(data?.map((item) => item.post_id) || []);
      setSavedPosts(savedSet);
    } catch (error) {
      console.error('Error fetching saved posts:', error);
    }
  }, [user, supabase]);

  // ============================================
  // GET TIME AGO
  // ============================================

  const getTimeAgo = useCallback((dateString: string) => {
    const now = Date.now();
    const diff = Math.floor(
      (now - new Date(dateString).getTime()) / (1000 * 60),
    );

    if (diff < 60) return `${diff}m ago`;

    if (diff < 1440) {
      return `${Math.floor(diff / 60)}h ago`;
    }

    if (diff < 10080) {
      return `${Math.floor(diff / 1440)}d ago`;
    }

    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  // ============================================
  // FETCH BLOG POSTS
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

      if (searchQuery) {
        const searchTerm = searchQuery.trim();

        query = query.or(
          `title.ilike.%${searchTerm}%,` +
            `excerpt.ilike.%${searchTerm}%,` +
            `content.ilike.%${searchTerm}%,` +
            `tags.cs.{${searchTerm}}`,
        );
      }

      if (selectedCategory !== 'All') {
        query = query.eq('category', selectedCategory);
      }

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
          query = query
            .order('views', { ascending: false })
            .order('published_at', { ascending: false });
          break;

        default:
          query = query.order('published_at', { ascending: false });
      }

      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;

      query = query.range(from, to);

      const { data: postsData, error: postsError } = await query;

      if (postsError) throw postsError;

      const transformedPosts: BlogPost[] = (postsData || []).map(
        (post: any) => {
          const profile = post.profiles || {};

          const isAdminAuthor =
            profile.role === 'admin' ||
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
        },
      );

      setPosts(transformedPosts);

      // Get featured post
      const { data: featuredData, error: featuredError } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .eq('post_type', 'blog')
        .order('views', { ascending: false })
        .limit(1);

      if (
        !featuredError &&
        featuredData &&
        featuredData.length > 0
      ) {
        const featured = featuredData[0];

        const { data: authorData } = await supabase
          .from('profiles')
          .select('full_name, avatar_url, role, is_admin')
          .eq('id', featured.author_id)
          .single();

        const isAdminAuthor =
          authorData?.role === 'admin' ||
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

      // Fetch categories
      const { data: categoriesData, error: categoriesError } =
        await supabase
          .from('blog_posts')
          .select('category')
          .eq('is_published', true)
          .eq('post_type', 'blog');

      if (!categoriesError && categoriesData) {
        const categoryCounts: Record<string, number> = {};

        categoriesData.forEach((post: any) => {
          if (post.category) {
            categoryCounts[post.category] =
              (categoryCounts[post.category] || 0) + 1;
          }
        });

        const categoryList: Category[] = [
          {
            id: 'all',
            name: 'All',
            slug: 'all',
            count: categoriesData.length,
          },
          ...Object.entries(categoryCounts)
            .map(([name, count]) => ({
              id: name.toLowerCase().replace(/\s+/g, '-'),
              name,
              slug: name.toLowerCase().replace(/\s+/g, '-'),
              count,
            }))
            .sort((a, b) => b.count - a.count),
        ];

        setCategories(categoryList);
      }

      // Calculate stats
      const { count: totalCount } = await supabase
        .from('blog_posts')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true)
        .eq('post_type', 'blog');

      const { data: viewData } = await supabase
        .from('blog_posts')
        .select('views')
        .eq('is_published', true)
        .eq('post_type', 'blog');

      const totalViews =
        viewData?.reduce(
          (sum: number, p: any) => sum + (p.views || 0),
          0,
        ) || 0;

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
  }, [
    supabase,
    addError,
    searchQuery,
    selectedCategory,
    selectedSort,
    currentPage,
    categories.length,
  ]);

  // ============================================
  // INITIAL FETCH
  // ============================================

  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;

      const timer = setTimeout(() => {
        fetchBlogPosts();
      }, 0);

      return () => clearTimeout(timer);
    }
  }, [fetchBlogPosts]);

  // ============================================
  // INITIAL SAVED POSTS FETCH
  // ============================================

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
  // HANDLE SAVE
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

        setSavedPosts((prev) => {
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

        setSavedPosts((prev) => {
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

  const totalFilters =
    (selectedCategory !== 'All' ? 1 : 0) +
    (searchQuery ? 1 : 0);

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <section className="border-b bg-gradient-to-b from-primary/[0.06] via-background to-background">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-4">
              <Skeleton className="h-7 w-32 rounded-full" />
              <Skeleton className="h-10 w-72 max-w-full" />
              <Skeleton className="h-5 w-full max-w-xl" />
              <Skeleton className="h-5 w-4/5 max-w-lg" />

              <div className="flex flex-wrap gap-5 pt-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex gap-3">
            <Skeleton className="h-11 flex-1 rounded-xl" />
            <Skeleton className="h-11 w-24 rounded-xl" />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border bg-background"
              >
                <Skeleton className="h-48 w-full rounded-none" />
                <div className="space-y-3 p-5">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </div>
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
      {/* =====================================================
          HERO
      ====================================================== */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/[0.07] via-background to-background">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/[0.06] blur-3xl" />
        <div className="absolute -left-24 bottom-0 h-56 w-56 rounded-full bg-primary/[0.04] blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
          <div className="max-w-3xl">
            <Badge
              variant="outline"
              className="mb-4 gap-1.5 rounded-full border-primary/20 bg-primary/[0.07] px-3 py-1 text-primary"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Seeker Blog
            </Badge>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Insights & Guides for{' '}
              <span className="block bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                AI Training Careers
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Expert advice, industry trends, and practical tips to help
              you succeed in the world of AI training and evaluation.
            </p>

            {stats && (
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted-foreground sm:text-sm">
                <span className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                    <BookOpen className="h-3.5 w-3.5 text-primary" />
                  </span>
                  <strong className="text-foreground">
                    {stats.published}
                  </strong>
                  articles
                </span>

                <span className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                    <Eye className="h-3.5 w-3.5 text-primary" />
                  </span>
                  <strong className="text-foreground">
                    {stats.total_views.toLocaleString()}
                  </strong>
                  views
                </span>

                <span className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                    <Tag className="h-3.5 w-3.5 text-primary" />
                  </span>
                  <strong className="text-foreground">
                    {stats.categories}
                  </strong>
                  categories
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          FEATURED ARTICLE - ✅ FIXED IMAGE
      ====================================================== */}
      {featuredPost && (
        <section className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Editor's pick
              </p>
              <h2 className="mt-1 text-lg font-bold sm:text-xl">
                Featured article
              </h2>
            </div>
          </div>

          <Link
            href={`/blog/${featuredPost.slug}`}
            className="group block"
          >
            <article className="overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-xl">
              <div className="grid md:grid-cols-2">
                {/* ✅ FIXED: Featured Image - Using img tag */}
                <div className="relative order-first aspect-[16/10] min-h-[220px] overflow-hidden bg-muted md:order-last md:aspect-auto md:min-h-[360px]">
                  {featuredPost.cover_image ? (
                    <>
                      <img
                        src={featuredPost.cover_image}
                        alt={featuredPost.featured_image_alt || featuredPost.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                      <Badge className="absolute left-4 top-4 gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[10px] text-white backdrop-blur-md">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        Featured
                      </Badge>
                    </>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 via-primary/5 to-background">
                      <BookOpen className="h-16 w-16 text-primary/25" />
                    </div>
                  )}
                </div>

                {/* Featured Content */}
                <div className="flex flex-col justify-center p-5 sm:p-7 lg:p-9">
                  <Badge
                    variant="outline"
                    className="mb-4 w-fit rounded-full border-primary/20 bg-primary/[0.05] text-[10px] text-primary"
                  >
                    {featuredPost.category || 'AI Careers'}
                  </Badge>

                  <h2 className="line-clamp-3 text-xl font-bold leading-tight transition-colors group-hover:text-primary sm:text-2xl lg:text-3xl">
                    {featuredPost.title}
                  </h2>

                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">
                    {featuredPost.excerpt?.replace(
                      /<img[^>]*>/g,
                      '',
                    ) || 'No excerpt available'}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      {featuredPost.author_name}
                      {featuredPost.is_admin_author && (
                        <CheckCircle2 className="h-3.5 w-3.5 fill-emerald-500/20 text-emerald-500" />
                      )}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {featuredPost.published_at &&
                        getTimeAgo(featuredPost.published_at)}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {featuredPost.read_time || 5} min
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      {featuredPost.views}
                    </span>
                  </div>

                  <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-primary">
                    Read full article
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            </article>
          </Link>
        </section>
      )}

      {/* =====================================================
          SEARCH / FILTER BAR
      ====================================================== */}
      <section className="sticky top-0 z-30 border-y bg-background/90 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                ref={searchInputRef}
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-11 rounded-xl border-border/60 bg-background pl-10 pr-16 text-sm shadow-sm focus-visible:ring-primary/30"
              />

              {!searchQuery && (
                <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border bg-muted/50 px-1.5 py-0.5 text-[10px] text-muted-foreground sm:block">
                  ⌘ K
                </span>
              )}

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Desktop Filters */}
            <div className="hidden items-center gap-2 lg:flex">
              {/* Category */}
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-11 min-w-[155px] appearance-none rounded-xl border border-border/60 bg-background px-3 pr-9 text-sm outline-none transition-all hover:border-primary/30 focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
                  aria-label="Filter by category"
                >
                  {categories.slice(0, 10).map((category) => (
                    <option
                      key={category.id}
                      value={category.name}
                    >
                      {category.name} ({category.count})
                    </option>
                  ))}
                </select>

                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>

              {/* Sort */}
              <div className="relative">
                <select
                  value={selectedSort}
                  onChange={(e) => {
                    setSelectedSort(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-11 min-w-[145px] appearance-none rounded-xl border border-border/60 bg-background px-3 pr-9 text-sm outline-none transition-all hover:border-primary/30 focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
                  aria-label="Sort articles"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>

                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>

              {/* Refresh */}
              <Button
                variant="outline"
                size="icon"
                onClick={async () => {
                  setIsRefreshing(true);
                  await fetchBlogPosts();
                  addSuccess('Posts refreshed');
                }}
                disabled={isRefreshing}
                className="h-11 w-11 rounded-xl border-border/60"
                aria-label="Refresh posts"
              >
                {isRefreshing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>

              {/* View Toggle */}
              <div className="flex h-11 overflow-hidden rounded-xl border border-border/60">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'flex w-11 items-center justify-center transition-colors',
                    viewMode === 'grid'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'flex w-11 items-center justify-center transition-colors',
                    viewMode === 'list'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center gap-2 lg:hidden">
              <Button
                variant="outline"
                onClick={() =>
                  setIsMobileFilterOpen(!isMobileFilterOpen)
                }
                className="h-10 flex-1 rounded-xl border-border/60 gap-2"
              >
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform',
                    isMobileFilterOpen && 'rotate-180',
                  )}
                />
                Filters
                {totalFilters > 0 && (
                  <Badge className="h-5 min-w-5 rounded-full px-1.5 text-[10px]">
                    {totalFilters}
                  </Badge>
                )}
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={async () => {
                  setIsRefreshing(true);
                  await fetchBlogPosts();
                  addSuccess('Posts refreshed');
                }}
                disabled={isRefreshing}
                className="h-10 w-10 rounded-xl border-border/60"
                aria-label="Refresh posts"
              >
                {isRefreshing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>

              <div className="flex h-10 overflow-hidden rounded-xl border border-border/60">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'flex w-10 items-center justify-center',
                    viewMode === 'grid'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                  aria-label="Grid view"
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'flex w-10 items-center justify-center',
                    viewMode === 'list'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted',
                  )}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mobile Filters */}
            {isMobileFilterOpen && (
              <div className="grid grid-cols-1 gap-2 border-t pt-3 sm:grid-cols-2 lg:hidden">
                <div className="relative">
                  <select
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-11 w-full appearance-none rounded-xl border border-border/60 bg-background px-3 pr-9 text-sm outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
                    aria-label="Filter by category"
                  >
                    {categories.slice(0, 10).map((category) => (
                      <option
                        key={category.id}
                        value={category.name}
                      >
                        {category.name} ({category.count})
                      </option>
                    ))}
                  </select>

                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>

                <div className="relative">
                  <select
                    value={selectedSort}
                    onChange={(e) => {
                      setSelectedSort(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-11 w-full appearance-none rounded-xl border border-border/60 bg-background px-3 pr-9 text-sm outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
                    aria-label="Sort articles"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>
            )}
          </div>

          {/* Active Filters */}
          {totalFilters > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
              <span className="text-xs font-medium text-muted-foreground">
                Filters:
              </span>

              {selectedCategory !== 'All' && (
                <Badge
                  variant="secondary"
                  className="gap-1 rounded-full px-2.5 py-1 text-xs"
                >
                  {selectedCategory}

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setCurrentPage(1);
                    }}
                    className="ml-0.5 rounded-full hover:text-destructive"
                    aria-label="Remove category filter"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              {searchQuery && (
                <Badge
                  variant="secondary"
                  className="max-w-full gap-1 rounded-full px-2.5 py-1 text-xs"
                >
                  <span className="max-w-[180px] truncate">
                    "{searchQuery}"
                  </span>

                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="rounded-full hover:text-destructive"
                    aria-label="Remove search filter"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              <button
                type="button"
                onClick={clearFilters}
                className="ml-1 text-xs font-medium text-primary hover:underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          POSTS - ✅ FIXED IMAGES
      ====================================================== */}
      <section className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {posts.length > 0 ? (
          <div
            className={cn(
              'grid gap-5',
              viewMode === 'grid'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-1',
            )}
          >
            {posts.map((post) => (
              <article
                key={post.id}
                className={cn(
                  'group overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg',
                  viewMode === 'list' &&
                    'flex flex-col md:flex-row md:items-stretch',
                )}
              >
                {/* =================================================
                    POST IMAGE - ✅ FIXED: Using img tag
                ================================================== */}
                <Link
                  href={`/blog/${post.slug}`}
                  className={cn(
                    'relative block overflow-hidden bg-muted',
                    viewMode === 'list'
                      ? 'h-52 w-full shrink-0 md:h-auto md:min-h-[230px] md:w-64'
                      : 'aspect-[16/10] w-full',
                  )}
                >
                  {post.cover_image ? (
                    <>
                      <img
                        src={post.cover_image}
                        alt={post.featured_image_alt || post.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-70" />
                    </>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 via-primary/5 to-background">
                      <BookOpen className="h-12 w-12 text-primary/25" />
                    </div>
                  )}

                  {/* Category */}
                  {post.category && (
                    <Badge className="absolute left-3 top-3 rounded-full border-white/20 bg-black/55 px-2.5 py-1 text-[10px] text-white backdrop-blur-md">
                      {post.category}
                    </Badge>
                  )}

                  {/* Hover indicator */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-primary shadow-xl dark:bg-black/90">
                      <ExternalLink className="h-4 w-4" />
                    </div>
                  </div>
                </Link>

                {/* =================================================
                    CONTENT
                ================================================== */}
                <div className="flex min-w-0 flex-1 flex-col p-4.5 sm:p-5">
                  {/* Tags */}
                  {post.tags && post.tags.length > 0 && (
                    <div className="mb-2.5 flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 2).map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="rounded-md px-2 py-0.5 text-[9px] font-medium"
                        >
                          {tag}
                        </Badge>
                      ))}

                      {post.tags.length > 2 && (
                        <Badge
                          variant="secondary"
                          className="rounded-md px-2 py-0.5 text-[9px]"
                        >
                          +{post.tags.length - 2}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Title */}
                  <Link href={`/blog/${post.slug}`}>
                    <h3 className="line-clamp-2 text-lg font-bold leading-snug transition-colors group-hover:text-primary">
                      {post.title}
                    </h3>
                  </Link>

                  {/* Excerpt */}
                  <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-5.5 text-muted-foreground">
                    {post.excerpt?.replace(
                      /<img[^>]*>/g,
                      '',
                    ) || 'No excerpt available'}
                  </p>

                  {/* Author / Meta */}
                  <div className="mt-4 border-t pt-3.5">
                    <div className="flex items-center gap-2.5">
                      {/* ✅ FIXED: Author Avatar - Using img tag */}
                      {post.author_avatar ? (
                        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-muted ring-1 ring-border">
                          <img
                            src={post.author_avatar}
                            alt={post.author_name || 'Author'}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <User className="h-3.5 w-3.5" />
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="max-w-[150px] truncate text-xs font-semibold text-foreground">
                            {post.author_name}
                          </span>

                          {post.is_admin_author && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 fill-emerald-500/20 text-emerald-500" />
                          )}
                        </div>

                        <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {post.published_at &&
                              getTimeAgo(post.published_at)}
                          </span>

                          <span>•</span>

                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {post.read_time || 5} min
                          </span>

                          <span>•</span>

                          <span className="flex items-center gap-1">
                            <MessageSquare className="h-3 w-3" />
                            {post.comment_count || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-3.5 flex items-center justify-between border-t pt-3">
                    <Link href={`/blog/${post.slug}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1 px-2 text-xs font-semibold text-primary hover:bg-primary/5 hover:text-primary"
                      >
                        Read article
                        <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Button>
                    </Link>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleShare(post)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        aria-label={`Share ${post.title}`}
                      >
                        <Share2 className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSavePost(post.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        aria-label={
                          savedPosts.has(post.id)
                            ? 'Unsave article'
                            : 'Save article'
                        }
                      >
                        <Star
                          className={cn(
                            'h-4 w-4',
                            savedPosts.has(post.id) &&
                              'fill-amber-500 text-amber-500',
                          )}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* =================================================
             EMPTY STATE
          ================================================== */
          <div className="mx-auto max-w-xl rounded-2xl border bg-card px-5 py-14 text-center shadow-sm sm:px-8">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <BookOpen className="h-7 w-7 text-primary" />
            </div>

            <h3 className="text-lg font-bold">
              No articles found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {searchQuery || selectedCategory !== 'All'
                ? "We couldn't find any articles matching your criteria. Try adjusting your search or filters."
                : 'Check back soon for new articles and insights.'}
            </p>

            {(searchQuery || selectedCategory !== 'All') && (
              <Button
                variant="outline"
                onClick={clearFilters}
                className="mt-6 gap-2 rounded-xl"
              >
                <X className="h-4 w-4" />
                Clear filters
              </Button>
            )}
          </div>
        )}
      </section>

      {/* =====================================================
          SHARE DIALOG
      ====================================================== */}
      <Dialog
        open={isShareDialogOpen}
        onOpenChange={setIsShareDialogOpen}
      >
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl p-5 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg">
              Share article
            </DialogTitle>

            <DialogDescription className="line-clamp-2 text-sm">
              Share "{selectedPost?.title}" with your network.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-4">
            {/* URL */}
            <div className="flex gap-2">
              <Input
                value={
                  selectedPost
                    ? `${window.location.origin}/blog/${selectedPost.slug}`
                    : ''
                }
                readOnly
                className="h-10 min-w-0 rounded-xl bg-muted/30 text-xs"
              />

              <Button
                variant="outline"
                size="icon"
                onClick={handleCopyLink}
                className="h-10 w-10 shrink-0 rounded-xl"
                aria-label="Copy article link"
              >
                {isCopied ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* Social Actions */}
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                className="h-10 gap-1.5 rounded-xl text-xs"
                onClick={() => {
                  window.open(
                    `https://twitter.com/intent/tweet?text=${selectedPost?.title}&url=${window.location.origin}/blog/${selectedPost?.slug}`,
                    '_blank',
                  );
                }}
              >
                <FaTwitter className="h-3.5 w-3.5" />
                Twitter
              </Button>

              <Button
                variant="outline"
                className="h-10 gap-1.5 rounded-xl text-xs"
                onClick={() => {
                  window.open(
                    `https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/blog/${selectedPost?.slug}`,
                    '_blank',
                  );
                }}
              >
                <FaLinkedin className="h-3.5 w-3.5" />
                LinkedIn
              </Button>

              <Button
                variant="outline"
                className="h-10 gap-1.5 rounded-xl text-xs"
                onClick={() => {
                  window.open(
                    `mailto:?subject=${selectedPost?.title}&body=Check out this article: ${window.location.origin}/blog/${selectedPost?.slug}`,
                    '_blank',
                  );
                }}
              >
                <Mail className="h-3.5 w-3.5" />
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
// ERROR BOUNDARY
// =============================================

// =============================================
// PUBLIC BLOG PAGE (with ComingSoon wrapper)
// =============================================

export default function BlogPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Blog page error:', error);

        if (
          typeof window !== 'undefined' &&
          process.env.NODE_ENV === 'production'
        ) {
          // Send to Sentry or other error tracking in production
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <ComingSoonWrapper pageKey="blog">
        <BlogContent />
      </ComingSoonWrapper>
    </ErrorBoundary>
  );
}