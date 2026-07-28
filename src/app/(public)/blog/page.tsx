'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Newspaper,
  Search,
  ChevronDown,
  Sparkles,
  Clock,
  Zap,
  X,
  Eye,
  Bookmark,
  ArrowRight,
  TrendingUp,
  Calendar,
  User,
  LayoutGrid,
  List,
  SlidersHorizontal,
  GraduationCap,
  Code,
  Shield,
  Users,
  Brain,
  Star,
  CheckCircle2,
  Share2,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  author: string;
  authorAvatar: string;
  authorRole: string;
  category: string;
  tags: string[];
  readTime: number;
  views: number;
  likes: number;
  date: string;
  published_at: string;
  isFeatured: boolean;
  isPopular: boolean;
  isNew: boolean;
  content?: string;
  coverImage?: string;
}

// =============================================
// CONSTANTS
// =============================================

const CATEGORIES = [
  { name: 'All', icon: <Newspaper className="h-3.5 w-3.5" /> },
  { name: 'Career Guide', icon: <GraduationCap className="h-3.5 w-3.5" /> },
  { name: 'Technical', icon: <Code className="h-3.5 w-3.5" /> },
  { name: 'Platform Reviews', icon: <Brain className="h-3.5 w-3.5" /> },
  { name: 'Ethics & Safety', icon: <Shield className="h-3.5 w-3.5" /> },
];

const POPULAR_TAGS = [
  'RLHF', 'Prompt Engineering', 'Python', 'Outlier', 'Scale AI',
  'STEM PhD', 'Red Teaming', 'DataAnnotation', 'Remote Work'
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Most Read' },
  { value: 'oldest', label: 'Oldest First' },
];

// =============================================
// COMPONENT
// =============================================

export default function BlogPage() {

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set());

  // Fetch blog posts from Supabase
  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);

      try {
        const { data, error } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('is_published', true)
          .order('published_at', { ascending: false });

        if (error) throw error;

        // Transform blog posts
        const transformedPosts: BlogPost[] = (data || []).map((post: any) => {
          // Parse tags
          let tags: string[] = ['AI Training', 'RLHF'];
          try {
            if (post.tags) {
              tags = Array.isArray(post.tags) ? post.tags : JSON.parse(post.tags);
            }
          } catch {
            tags = ['AI Training', 'RLHF'];
          }

          // Determine category
          let category = 'Technical';
          if (post.category) {
            const catMap: Record<string, string> = {
              'career': 'Career Guide',
              'safety': 'Ethics & Safety',
              'stem': 'Technical',
              'code': 'Technical',
              'prompt': 'Technical',
              'languages': 'Technical',
              'review': 'Platform Reviews',
            };
            category = catMap[post.category] || 'Technical';
          }

          // Calculate read time
          const wordCount = post.content ? post.content.split(/\s+/).length : 500;
          const readTime = Math.max(3, Math.round(wordCount / 200));

          // Format date
          const date = new Date(post.published_at || post.created_at);
          const formattedDate = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          });

          return {
            id: post.id,
            title: post.title,
            slug: post.slug,
            excerpt: post.excerpt || post.content?.substring(0, 150) + '...' || 'Read this article to learn more.',
            author: post.author_name || 'AI Seeker Team',
            authorAvatar: (post.author_name || 'A').charAt(0).toUpperCase(),
            authorRole: post.author_role || 'Contributor',
            category: category,
            tags: tags,
            readTime: post.read_time || readTime,
            views: post.views || 0,
            likes: 0,
            date: formattedDate,
            published_at: post.published_at || post.created_at,
            isFeatured: post.is_featured || false,
            isPopular: (post.views || 0) > 1000,
            isNew: new Date(post.published_at || post.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            content: post.content,
            coverImage: post.cover_image,
          };
        });

        setPosts(transformedPosts);

      } catch (error: any) {
        console.error('Error fetching blog posts:', error);
        addError('Failed to load blog posts');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, [supabase, addError]);

  // Check saved posts
  useEffect(() => {
    if (!user || posts.length === 0) return;

    const checkSaved = async () => {
      const postIds = posts.map(p => p.id);
      const { data } = await supabase
        .from('saved_blog_posts')
        .select('blog_post_id')
        .eq('user_id', user.id)
        .in('blog_post_id', postIds);

      const savedSet = new Set(data?.map(item => item.blog_post_id) || []);
      setSavedPosts(savedSet);
    };

    checkSaved();
  }, [user, posts, supabase]);

  // Filter posts
  const filteredPosts = useMemo(() => {
    return posts.filter(post => {
      const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
      const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesTags = selectedTags.length === 0 || selectedTags.some(tag => post.tags.includes(tag));
      return matchesCategory && matchesSearch && matchesTags;
    });
  }, [posts, selectedCategory, searchQuery, selectedTags]);

  // Sort posts
  const sortedPosts = useMemo(() => {
    return [...filteredPosts].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
        case 'oldest':
          return new Date(a.published_at).getTime() - new Date(b.published_at).getTime();
        case 'popular':
          return (b.views || 0) - (a.views || 0);
        default:
          return 0;
      }
    });
  }, [filteredPosts, sortBy]);

  const featuredPosts = posts.filter(p => p.isFeatured);

  const toggleSavePost = async (postId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      addError('Please sign in to save posts');
      return;
    }

    const isSaved = savedPosts.has(postId);

    try {
      if (isSaved) {
        await supabase
          .from('saved_blog_posts')
          .delete()
          .eq('user_id', user.id)
          .eq('blog_post_id', postId);

        setSavedPosts(prev => {
          const newSet = new Set(prev);
          newSet.delete(postId);
          return newSet;
        });
        addSuccess('Post removed from saved');
      } else {
        await supabase
          .from('saved_blog_posts')
          .insert({
            user_id: user.id,
            blog_post_id: postId,
          });

        setSavedPosts(prev => {
          const newSet = new Set(prev);
          newSet.add(postId);
          return newSet;
        });
        addSuccess('Post saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved post:', error);
      addError('Failed to update saved status');
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const clearFilters = () => {
    setSelectedCategory('All');
    setSelectedTags([]);
    setSearchQuery('');
  };

  const totalFilters = (selectedCategory !== 'All' ? 1 : 0) + selectedTags.length;

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-background border-b pt-12 pb-12 md:pt-16 md:pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center space-y-3">
              <Skeleton className="h-6 w-48 mx-auto" />
              <Skeleton className="h-12 w-96 mx-auto" />
              <Skeleton className="h-6 w-72 mx-auto" />
            </div>
          </div>
        </section>
        <section className="py-8">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid md:grid-cols-2 gap-4">
              {[...Array(2)].map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-xl" />
              ))}
            </div>
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-xl" />
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-background border-b pt-12 pb-12 md:pt-16 md:pb-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center space-y-3">
            <Badge variant="outline" className="px-3 py-1 bg-background/80 backdrop-blur-xs border-primary/20 text-primary rounded-full text-xs font-semibold">
              <Newspaper className="h-3.5 w-3.5 mr-1.5" />
              AI Seeker Articles & Knowledge Base
            </Badge>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
              Insights for <br />
              <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-600 bg-clip-text text-transparent">
                AI Trainers & Domain Experts
              </span>
            </h1>
            <p className="text-muted-foreground text-xs sm:text-sm md:text-base leading-relaxed max-w-xl mx-auto">
              In-depth guides, RLHF frameworks, code evaluation benchmarks, and platform pay breakdowns.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Articles */}
      {featuredPosts.length > 0 && (
        <section className="border-b py-8 bg-muted/20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-base font-bold tracking-tight">Featured Articles</h2>
              <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary">Editor's Choice</Badge>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {featuredPosts.slice(0, 2).map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="group block">
                  <div className="p-5 rounded-xl bg-background border hover:border-primary/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full relative">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px] font-semibold border-primary/20 text-primary">
                            {post.category}
                          </Badge>
                          {post.isPopular && (
                            <Badge variant="secondary" className="text-[10px] gap-1 bg-amber-500/10 text-amber-600 border-amber-500/20">
                              <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" /> Popular
                            </Badge>
                          )}
                        </div>
                        <button
                          onClick={(e) => toggleSavePost(post.id, e)}
                          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          title="Bookmark article"
                        >
                          <Bookmark className={cn("h-4 w-4", savedPosts.has(post.id) && "fill-primary text-primary")} />
                        </button>
                      </div>

                      <h3 className="text-lg font-bold group-hover:text-primary transition-colors leading-snug">
                        {post.title}
                      </h3>

                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 mt-4 border-t text-[11px] text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-[10px] text-primary">
                          {post.authorAvatar}
                        </div>
                        <span className="font-medium text-foreground">{post.author}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{post.date}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{post.readTime} min</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sticky Search & Filter Toolbar */}
      <section className="sticky top-16 z-30 bg-background/95 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-3 max-w-6xl">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search topics, skills, or tools..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 h-9 text-xs bg-muted/40 border-muted rounded-lg focus-visible:ring-1 focus-visible:ring-primary"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Category Pills Scrolling Row */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto no-scrollbar py-0.5">
              {CATEGORIES.map((category) => (
                <button
                  key={category.name}
                  onClick={() => setSelectedCategory(category.name)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 border',
                    selectedCategory === category.name
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background hover:bg-muted border-border text-muted-foreground hover:text-foreground'
                  )}
                >
                  {category.icon}
                  {category.name}
                </button>
              ))}
            </div>

            {/* Actions & View Switcher */}
            <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="h-9 text-xs gap-1.5 border-muted"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filter
                {totalFilters > 0 && (
                  <Badge variant="default" className="ml-1 h-4 px-1.5 text-[10px] rounded-full">
                    {totalFilters}
                  </Badge>
                )}
              </Button>

              <div className="flex items-center border rounded-lg p-0.5 bg-muted/20">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn('p-1.5 rounded-md text-xs transition-colors', viewMode === 'grid' ? 'bg-background shadow-xs text-foreground' : 'text-muted-foreground hover:text-foreground')}
                  aria-label="Grid Mode"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn('p-1.5 rounded-md text-xs transition-colors', viewMode === 'list' ? 'bg-background shadow-xs text-foreground' : 'text-muted-foreground hover:text-foreground')}
                  aria-label="List Mode"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>

              <select
                value={sortBy}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
                className="h-9 bg-background border border-muted rounded-lg px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Drawer Filter Panel */}
          {showFilters && (
            <div className="mt-3 p-4 bg-muted/30 border rounded-xl space-y-3 animate-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-xs font-semibold text-foreground">Filter Articles by Tag</span>
                {totalFilters > 0 && (
                  <button onClick={clearFilters} className="text-xs text-primary hover:underline flex items-center gap-1">
                    <X className="h-3 w-3" /> Clear filters
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-[11px] transition-colors border',
                      selectedTags.includes(tag)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-muted border-muted text-muted-foreground'
                    )}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Blog Post Listing */}
      <section className="py-10">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Active Count Bar */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-xs text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{sortedPosts.length}</span> articles
            </p>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-primary" /> Regularly updated with frontier model news
            </span>
          </div>

          {sortedPosts.length > 0 ? (
            <div className={cn(
              'gap-4',
              viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3' : 'space-y-3'
            )}>
              {sortedPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="group block">
                  <div className={cn(
                    'p-5 rounded-xl bg-background border hover:border-primary/30 hover:shadow-xs transition-all duration-200 flex flex-col justify-between h-full relative',
                    viewMode === 'list' && 'sm:flex-row sm:items-center sm:gap-6'
                  )}>
                    <div className="space-y-2.5 flex-1">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-[10px] font-medium bg-muted text-muted-foreground">
                          {post.category}
                        </Badge>
                        <button
                          onClick={(e) => toggleSavePost(post.id, e)}
                          className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Bookmark className={cn("h-3.5 w-3.5", savedPosts.has(post.id) && "fill-primary text-primary")} />
                        </button>
                      </div>

                      <h3 className="font-bold text-sm sm:text-base group-hover:text-primary transition-colors leading-snug">
                        {post.title}
                      </h3>

                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {post.excerpt}
                      </p>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {post.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-[10px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-md">
                            #{tag}
                          </span>
                        ))}
                        {post.tags.length > 3 && (
                          <span className="text-[10px] text-muted-foreground px-1">+{post.tags.length - 3}</span>
                        )}
                      </div>
                    </div>

                    <div className={cn(
                      'flex items-center justify-between pt-3 mt-3 border-t text-[11px] text-muted-foreground',
                      viewMode === 'list' && 'sm:border-t-0 sm:pt-0 sm:mt-0 sm:w-48 sm:flex-col sm:items-end sm:justify-center sm:gap-1'
                    )}>
                      <span className="font-medium text-foreground">{post.author}</span>
                      <div className="flex items-center gap-2">
                        <span>{post.date}</span>
                        <span>•</span>
                        <span>{post.readTime} min</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-16 border rounded-xl bg-muted/10 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <Newspaper className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold">No articles match your criteria</h3>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                Try searching for broader keywords or clearing your selected filters.
              </p>
              <Button variant="outline" size="sm" onClick={clearFilters} className="text-xs gap-1.5">
                <X className="h-3.5 w-3.5" /> Reset All Filters
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter / Stay Updated */}
      <section className="py-12 bg-muted/20 border-t">
        <div className="container mx-auto px-4 max-w-2xl text-center space-y-4">
          <Badge variant="outline" className="text-xs border-primary/20 text-primary">
            Weekly Digest
          </Badge>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Stay Ahead in AI Training</h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Get curated platform updates, new contract alerts, and RLHF evaluation guides sent straight to your inbox.
          </p>

          <form onSubmit={(e) => e.preventDefault()} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2">
            <Input
              type="email"
              placeholder="Enter your email address"
              className="text-xs bg-background h-9 border-muted"
              required
            />
            <Button size="sm" type="submit" className="text-xs font-semibold gap-1.5 h-9 shrink-0">
              Subscribe Free
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </form>
          <p className="text-[10px] text-muted-foreground">No spam. Unsubscribe anytime.</p>
        </div>
      </section>
    </div>
  );
}