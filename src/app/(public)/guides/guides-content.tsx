// src/app/(public)/guides/guides-content.tsx

'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Search,
  ChevronDown,
  Sparkles,
  Clock,
  X,
  Bookmark,
  ArrowRight,
  User,
  GraduationCap,
  Rocket,
  Target,
  Briefcase,
  LayoutGrid,
  List,
  Star,
  Brain,
  CheckCircle2,
  Code2,
  ShieldAlert,
  SlidersHorizontal,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

export interface Guide {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  author: string;
  authorRole: string;
  category: string;
  tags: string[];
  readTime: number;
  views: number;
  likes: number;
  date: string;
  isFeatured: boolean;
  isPopular: boolean;
  isNew: boolean;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  steps: number;
  content?: string;
  coverImage?: string;
}

// =============================================
// CONSTANTS
// =============================================

const LEVEL_STYLES: Record<string, string> = {
  Beginner: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  Intermediate: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  Advanced: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
};

const CATEGORIES = [
  { name: 'All', icon: <BookOpen className="h-3.5 w-3.5" /> },
  { name: 'Career & Hiring', icon: <Briefcase className="h-3.5 w-3.5" /> },
  { name: 'AI Safety', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
  { name: 'STEM & Math', icon: <Brain className="h-3.5 w-3.5" /> },
  { name: 'Code Evaluation', icon: <Code2 className="h-3.5 w-3.5" /> },
  { name: 'Prompt Engineering', icon: <Rocket className="h-3.5 w-3.5" /> },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'longest', label: 'Longest Read' },
  { value: 'shortest', label: 'Shortest Read' },
];

// =============================================
// CONTENT COMPONENT
// =============================================

function GuidesContent() {
  const { user } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [guides, setGuides] = useState<Guide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedGuides, setSavedGuides] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchGuides = async () => {
      setIsLoading(true);

      try {
        const { data, error } = await supabase
          .from('blog_posts')
          .select(`
            *,
            profiles!blog_posts_author_id_fkey (
              full_name,
              role
            )
          `)
          .eq('is_published', true)
          .eq('post_type', 'guide')
          .is('deleted_at', null)
          .order('published_at', { ascending: false });

        if (error) throw error;

        const transformedGuides: Guide[] = (data || []).map((post: any) => {
          const profile = post.profiles || {};

          let tags: string[] = ['AI Training', 'RLHF'];
          try {
            if (post.tags) {
              tags = Array.isArray(post.tags) ? post.tags : JSON.parse(post.tags);
            }
          } catch {
            tags = ['AI Training', 'RLHF'];
          }

          let level: 'Beginner' | 'Intermediate' | 'Advanced' = 'Intermediate';
          if (post.level) {
            level = post.level;
          } else if (post.metadata && post.metadata.level) {
            level = post.metadata.level;
          } else if (post.content) {
            const wordCount = post.content.split(/\s+/).length;
            if (wordCount < 500) level = 'Beginner';
            else if (wordCount > 1500) level = 'Advanced';
          }

          let category = 'Career & Hiring';
          if (post.category) {
            const catMap: Record<string, string> = {
              career: 'Career & Hiring',
              safety: 'AI Safety',
              stem: 'STEM & Math',
              code: 'Code Evaluation',
              prompt: 'Prompt Engineering',
            };
            category = catMap[post.category] || 'Career & Hiring';
          }

          const wordCount = post.content ? post.content.split(/\s+/).length : 500;
          const readTime = Math.max(3, Math.round(wordCount / 200));
          const isFeatured = post.is_featured || false;

          return {
            id: post.id,
            title: post.title,
            slug: post.slug,
            excerpt:
              post.excerpt ||
              post.content?.substring(0, 150) + '...' ||
              'Read this guide to level up your AI training skills.',
            author: profile.full_name || 'AI Seeker Team',
            authorRole: profile.role || 'AI Training Specialist',
            category,
            tags,
            readTime: post.read_time || readTime,
            views: post.views || 0,
            likes: 0,
            date: post.published_at || post.created_at,
            isFeatured,
            isPopular: (post.views || 0) > 1000,
            isNew:
              new Date(post.published_at || post.created_at) >
              new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            level,
            steps: Math.min(10, Math.max(3, Math.floor(Math.random() * 8) + 3)),
            content: post.content,
            coverImage: post.cover_image,
          };
        });

        setGuides(transformedGuides);
      } catch (error: any) {
        console.error('Error fetching guides:', error);
        addError('Failed to load guides');
      } finally {
        setIsLoading(false);
      }
    };

    fetchGuides();
  }, [supabase, addError]);

  useEffect(() => {
    if (!user || guides.length === 0) return;

    const checkSaved = async () => {
      const guideIds = guides.map((g) => g.id);
      const { data } = await supabase
        .from('saved_blog_posts')
        .select('post_id')
        .eq('user_id', user.id)
        .in('post_id', guideIds);

      const savedSet = new Set(data?.map((item) => item.post_id) || []);
      setSavedGuides(savedSet);
    };

    checkSaved();
  }, [user, guides, supabase]);

  const filteredGuides = useMemo(() => {
    return guides.filter((guide) => {
      const matchesCategory =
        selectedCategory === 'All' || guide.category === selectedCategory;
      const matchesSearch =
        guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        guide.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        guide.tags.some((tag) =>
          tag.toLowerCase().includes(searchQuery.toLowerCase()),
        );
      return matchesCategory && matchesSearch;
    });
  }, [guides, selectedCategory, searchQuery]);

  const sortedGuides = useMemo(() => {
    return [...filteredGuides].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'popular':
          return b.views - a.views;
        case 'longest':
          return b.readTime - a.readTime;
        case 'shortest':
          return a.readTime - b.readTime;
        default:
          return 0;
      }
    });
  }, [filteredGuides, sortBy]);

  const featuredGuides = guides.filter((g) => g.isFeatured);

  const toggleSaveGuide = async (guideId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      addError('Please sign in to save guides');
      return;
    }

    const isSaved = savedGuides.has(guideId);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_blog_posts')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', guideId);

        if (error) throw error;

        setSavedGuides((prev) => {
          const newSet = new Set(prev);
          newSet.delete(guideId);
          return newSet;
        });
        addSuccess('Guide removed from saved');
      } else {
        const { error } = await supabase
          .from('saved_blog_posts')
          .insert({ user_id: user.id, post_id: guideId });

        if (error) throw error;

        setSavedGuides((prev) => {
          const newSet = new Set(prev);
          newSet.add(guideId);
          return newSet;
        });
        addSuccess('Guide saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved guide:', error);
      addError('Failed to update saved status');
    }
  };

  const clearFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-background border-b pt-12 pb-12 md:pt-16 md:pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center space-y-3">
              <Skeleton className="h-6 w-48 mx-auto" />
              <Skeleton className="h-12 w-96 mx-auto" />
              <Skeleton className="h-4 w-72 mx-auto" />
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
      {/* Hero Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-background border-b pt-12 pb-12 md:pt-16 md:pb-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center space-y-3">
            <Badge
              variant="outline"
              className="px-3 py-1 bg-background/80 backdrop-blur-xs border-primary/20 text-primary rounded-full text-xs font-semibold"
            >
              <BookOpen className="h-3.5 w-3.5 mr-1.5" />
              AI Trainer Knowledge Base
            </Badge>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
              Master the Art of <br />
              <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-600 bg-clip-text text-transparent">
                RLHF &amp; Model Alignment
              </span>
            </h1>

            <p className="text-muted-foreground text-xs sm:text-sm md:text-base leading-relaxed max-w-xl mx-auto">
              Field-tested tutorials, qualification exam tips, and technical
              frameworks written by experienced AI specialists.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Playbooks */}
      {featuredGuides.length > 0 && (
        <section className="border-b py-8 bg-muted/20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-base font-bold tracking-tight">
                Featured Playbooks
              </h2>
              <Badge
                variant="secondary"
                className="text-[10px] bg-primary/10 text-primary"
              >
                Must Read
              </Badge>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {featuredGuides.slice(0, 2).map((guide) => (
                <Link
                  key={guide.id}
                  href={`/guides/${guide.slug}`}
                  className="group block"
                >
                  <div className="p-5 rounded-xl bg-background border hover:border-primary/40 hover:shadow-md transition-all duration-200 h-full flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-[10px] px-2 py-0.5 border font-semibold',
                            LEVEL_STYLES[guide.level],
                          )}
                        >
                          {guide.level}
                        </Badge>
                        <button
                          onClick={(e) => toggleSaveGuide(guide.id, e)}
                          className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                          title="Bookmark guide"
                        >
                          <Bookmark
                            className={cn(
                              'h-4 w-4',
                              savedGuides.has(guide.id) &&
                                'fill-primary text-primary',
                            )}
                          />
                        </button>
                      </div>

                      <h3 className="font-bold text-base md:text-lg group-hover:text-primary transition-colors leading-snug">
                        {guide.title}
                      </h3>

                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {guide.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 border flex items-center justify-center font-bold text-[10px] text-primary">
                          {guide.author.charAt(0)}
                        </div>
                        <span className="font-medium text-foreground text-[11px]">
                          {guide.author}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px]">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {guide.readTime} min
                        </span>
                        <span>•</span>
                        <span>{guide.steps} Steps</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Toolbar */}
      <section className="sticky top-16 z-30 bg-background/95 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-3 max-w-6xl">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search tutorials, skills, or tags..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchQuery(e.target.value)
                }
                className="pl-9 pr-3 py-1.5 h-9 text-xs bg-muted/40 border-muted rounded-lg focus-visible:ring-1 focus-visible:ring-primary"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto no-scrollbar py-0.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all border flex items-center gap-1.5',
                    selectedCategory === cat.name
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background hover:bg-muted border-border text-muted-foreground hover:text-foreground',
                  )}
                >
                  {cat.icon}
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
              <div className="flex items-center border rounded-lg p-0.5 bg-muted/20">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-1.5 rounded-md text-xs transition-colors',
                    viewMode === 'grid'
                      ? 'bg-background shadow-xs text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                  aria-label="Grid View"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-1.5 rounded-md text-xs transition-colors',
                    viewMode === 'list'
                      ? 'bg-background shadow-xs text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                  aria-label="List View"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>

              <select
                value={sortBy}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  setSortBy(e.target.value)
                }
                className="h-9 bg-background border border-muted rounded-lg px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Guides Grid / List */}
      <section className="py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex items-center justify-between mb-5">
            <p className="text-xs text-muted-foreground">
              Showing{' '}
              <span className="font-semibold text-foreground">
                {sortedGuides.length}
              </span>{' '}
              playbooks
            </p>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-primary" /> Curated weekly
              by domain leads
            </span>
          </div>

          {sortedGuides.length > 0 ? (
            <div
              className={cn(
                'gap-4',
                viewMode === 'grid'
                  ? 'grid md:grid-cols-2 lg:grid-cols-3'
                  : 'space-y-3',
              )}
            >
              {sortedGuides.map((guide) => (
                <Link
                  key={guide.id}
                  href={`/guides/${guide.slug}`}
                  className="group block"
                >
                  <div
                    className={cn(
                      'p-5 rounded-xl bg-background border hover:border-primary/30 hover:shadow-xs transition-all duration-200 flex flex-col justify-between h-full relative',
                      viewMode === 'list' &&
                        'sm:flex-row sm:items-center sm:gap-6',
                    )}
                  >
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center justify-between">
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-[10px] px-2 py-0.5 border font-semibold',
                            LEVEL_STYLES[guide.level],
                          )}
                        >
                          {guide.level}
                        </Badge>
                        <button
                          onClick={(e) => toggleSaveGuide(guide.id, e)}
                          className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                        >
                          <Bookmark
                            className={cn(
                              'h-3.5 w-3.5',
                              savedGuides.has(guide.id) &&
                                'fill-primary text-primary',
                            )}
                          />
                        </button>
                      </div>

                      <h3 className="font-bold text-sm group-hover:text-primary transition-colors leading-snug">
                        {guide.title}
                      </h3>

                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {guide.excerpt}
                      </p>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {guide.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] bg-muted/60 text-muted-foreground px-2 py-0.5 rounded-md font-medium"
                          >
                            #{tag}
                          </span>
                        ))}
                        {guide.tags.length > 3 && (
                          <span className="text-[10px] text-muted-foreground px-1">
                            +{guide.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </div>

                    <div
                      className={cn(
                        'flex items-center justify-between pt-4 mt-4 border-t text-[11px] text-muted-foreground',
                        viewMode === 'list' &&
                          'sm:border-t-0 sm:pt-0 sm:mt-0 sm:w-52 sm:flex-col sm:items-end sm:justify-center sm:gap-1',
                      )}
                    >
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <User className="h-3 w-3 text-muted-foreground" />{' '}
                        {guide.author}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {guide.readTime} min
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-primary opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 border rounded-xl bg-muted/10 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold">No guides found</h3>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                Try adjusting your search terms or selecting a different
                category.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="text-xs gap-1.5"
              >
                <X className="h-3.5 w-3.5" /> Reset Filters
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function GuidesContentWrapper() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Guides page error:', error);
        if (
          typeof window !== 'undefined' &&
          process.env.NODE_ENV === 'production'
        ) {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <GuidesContent />
    </ErrorBoundary>
  );
}
