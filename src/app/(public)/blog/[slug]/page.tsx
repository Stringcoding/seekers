'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  User,
  Tag,
  Share2,
  Bookmark,
  BookmarkCheck,
  Heart,
  MessageSquare,
  Copy,
  Check,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Loader2,
  AlertCircle,
  Star,
  Flame,
  Zap,
  Mail,
  ExternalLink,
  Grid3x3,
  List,
  CheckCircle2,
} from 'lucide-react';

// ✅ REACT ICONS FOR SOCIAL MEDIA
import { FaTwitter, FaLinkedin, FaFacebook } from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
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
  author_bio?: string;
  comment_count?: number;
  like_count?: number;
  is_saved?: boolean;
  is_liked?: boolean;
  is_admin_author?: boolean;
}

interface RelatedPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover_image: string | null;
  published_at: string;
  views: number;
  read_time: number | null;
  tags: string[];
}

interface Comment {
  id: string;
  content: string;
  user_id: string;
  user_name: string;
  user_avatar: string | null;
  created_at: string;
  is_approved: boolean;
}

// =============================================
// BLOG DETAIL CONTENT COMPONENT
// =============================================

function BlogDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const slug = params.slug as string;

  const [post, setPost] = useState<BlogPost | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<RelatedPost[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [viewTracked, setViewTracked] = useState(false);

  // Refs
  const fetchedRef = useRef(false);

  // ============================================
  // FETCH BLOG POST
  // ============================================

  const fetchBlogPost = useCallback(async () => {
    setIsLoading(true);

    try {
      // 1. Fetch post with author
      const { data: postData, error: postError } = await supabase
        .from('blog_posts')
        .select(`
          *,
          profiles!blog_posts_author_id_fkey (
            full_name,
            avatar_url,
            role,
            bio,
            is_admin
          )
        `)
        .eq('slug', slug)
        .eq('is_published', true)
        .eq('post_type', 'blog')
        .single();

      if (postError) throw postError;

      if (!postData) {
        router.push('/blog');
        return;
      }

      // Transform post data
      const profile = postData.profiles || {};
      
      const isAdminAuthor = profile.role === 'admin' || 
                            profile.role === 'Admin' || 
                            profile.is_admin === true;

      const transformedPost: BlogPost = {
        ...postData,
        author_name: profile.full_name || 'Anonymous',
        author_avatar: profile.avatar_url || undefined,
        author_role: profile.role || 'Contributor',
        author_bio: profile.bio || undefined,
        is_admin_author: isAdminAuthor,
        comment_count: postData.comment_count || 0,
        like_count: postData.like_count || 0,
      };

      setPost(transformedPost);

      // 2. Increment views (only once per session)
      if (!viewTracked) {
        await supabase
          .from('blog_posts')
          .update({ views: (postData.views || 0) + 1 })
          .eq('id', postData.id);
        setViewTracked(true);
      }

      // 3. Fetch comments
      const { data: commentsData, error: commentsError } = await supabase
        .from('blog_comments')
        .select(`
          *,
          profiles!blog_comments_user_id_fkey (
            full_name,
            avatar_url
          )
        `)
        .eq('post_id', postData.id)
        .eq('is_approved', true)
        .order('created_at', { ascending: true });

      if (!commentsError && commentsData) {
        const transformedComments: Comment[] = commentsData.map((comment: any) => {
          const profile = comment.profiles || {};
          return {
            ...comment,
            user_name: profile.full_name || 'Anonymous',
            user_avatar: profile.avatar_url || null,
          };
        });
        setComments(transformedComments);
      }

      // 4. Fetch related posts (same tags)
      if (postData.tags && postData.tags.length > 0) {
        const { data: relatedData, error: relatedError } = await supabase
          .from('blog_posts')
          .select('id, slug, title, excerpt, cover_image, published_at, views, read_time, tags')
          .eq('is_published', true)
          .eq('post_type', 'blog')
          .neq('id', postData.id)
          .contains('tags', postData.tags.slice(0, 2))
          .limit(3)
          .order('published_at', { ascending: false });

        if (!relatedError && relatedData) {
          setRelatedPosts(relatedData);
        }
      }

      // 5. Check if saved
      if (user) {
        const { data: savedData } = await supabase
          .from('saved_blog_posts')
          .select('id')
          .eq('user_id', user.id)
          .eq('post_id', postData.id)
          .maybeSingle();

        setIsSaved(!!savedData);
      }

      // 6. Check if liked
      if (user) {
        const { data: likedData } = await supabase
          .from('blog_likes')
          .select('id')
          .eq('user_id', user.id)
          .eq('post_id', postData.id)
          .maybeSingle();

        setIsLiked(!!likedData);
      }

      // 7. Get like count
      const { count: likesCount } = await supabase
        .from('blog_likes')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postData.id);

      setLikeCount(likesCount || 0);

    } catch (error: any) {
      console.error('Error fetching blog post:', error);
      addError('Failed to load article');
      router.push('/blog');
    } finally {
      setIsLoading(false);
    }
  }, [slug, supabase, addError, router, user, viewTracked]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current && slug) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchBlogPost();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [slug, fetchBlogPost]);

  // ============================================
  // HANDLE SAVE POST
  // ============================================

  const toggleSavePost = async () => {
    if (!user) {
      addError('Please sign in to save articles');
      router.push('/sign-in');
      return;
    }

    if (!post) return;

    setIsSaving(true);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_blog_posts')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', post.id);

        if (error) throw error;
        setIsSaved(false);
        addSuccess('Article removed from saved list');
      } else {
        const { error } = await supabase
          .from('saved_blog_posts')
          .insert({
            user_id: user.id,
            post_id: post.id,
          });

        if (error) throw error;
        setIsSaved(true);
        addSuccess('Article saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved post:', error);
      addError('Failed to update saved status');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // HANDLE LIKE POST
  // ============================================

  const toggleLikePost = async () => {
    if (!user) {
      addError('Please sign in to like articles');
      router.push('/sign-in');
      return;
    }

    if (!post) return;

    setIsLiking(true);

    try {
      if (isLiked) {
        const { error } = await supabase
          .from('blog_likes')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', post.id);

        if (error) throw error;
        setIsLiked(false);
        setLikeCount(prev => prev - 1);
        addSuccess('Like removed');
      } else {
        const { error } = await supabase
          .from('blog_likes')
          .insert({
            user_id: user.id,
            post_id: post.id,
          });

        if (error) throw error;
        setIsLiked(true);
        setLikeCount(prev => prev + 1);
        addSuccess('Liked!');
      }
    } catch (error: any) {
      console.error('Error toggling like:', error);
      addError('Failed to update like status');
    } finally {
      setIsLiking(false);
    }
  };

  // ============================================
  // HANDLE COMMENT
  // ============================================

  const handleCommentSubmit = async () => {
    if (!user) {
      addError('Please sign in to comment');
      router.push('/sign-in');
      return;
    }

    if (!commentText.trim()) {
      addError('Please enter a comment');
      return;
    }

    if (!post) return;

    setIsSubmittingComment(true);

    try {
      const { data, error } = await supabase
        .from('blog_comments')
        .insert({
          post_id: post.id,
          user_id: user.id,
          content: commentText.trim(),
          is_approved: true,
          status: 'approved',
        })
        .select(`
          *,
          profiles!blog_comments_user_id_fkey (
            full_name,
            avatar_url
          )
        `)
        .single();

      if (error) throw error;

      const profile = data.profiles || {};
      const newComment: Comment = {
        ...data,
        user_name: profile.full_name || 'Anonymous',
        user_avatar: profile.avatar_url || null,
      };

      setComments(prev => [...prev, newComment]);
      setCommentText('');
      addSuccess('Comment posted successfully');
    } catch (error: any) {
      console.error('Error posting comment:', error);
      addError('Failed to post comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // ============================================
  // HANDLE SHARE
  // ============================================

  const handleShare = () => {
    setIsShareDialogOpen(true);
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/blog/${post?.slug}`;
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // ============================================
  // GET TIME AGO - ✅ FIXED with useCallback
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
  // FORMAT CONTENT (Simple markdown to HTML)
  // ============================================

  const formatContent = (content: string) => {
    if (!content) return '';
    // Simple formatting - replace newlines with <br> tags
    return content.split('\n').map((line, i) => {
      // Check if line is a heading (starts with #)
      if (line.startsWith('# ')) {
        return <h2 key={i} className="text-2xl font-bold mt-6 mb-3">{line.slice(2)}</h2>;
      }
      if (line.startsWith('## ')) {
        return <h3 key={i} className="text-xl font-bold mt-5 mb-2">{line.slice(3)}</h3>;
      }
      if (line.startsWith('### ')) {
        return <h4 key={i} className="text-lg font-bold mt-4 mb-2">{line.slice(4)}</h4>;
      }
      // Check if line is a list item
      if (line.startsWith('- ')) {
        return <li key={i} className="ml-4 text-muted-foreground">{line.slice(2)}</li>;
      }
      if (line.startsWith('* ')) {
        return <li key={i} className="ml-4 text-muted-foreground">{line.slice(2)}</li>;
      }
      // Empty line
      if (!line.trim()) {
        return <br key={i} />;
      }
      // Regular paragraph
      return <p key={i} className="text-muted-foreground leading-relaxed mb-3">{line}</p>;
    });
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-12 w-full mb-4" />
          <div className="flex gap-4 mb-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-64 w-full rounded-xl mb-6" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">
        {/* Top Bar */}
        <div className="border-b bg-muted/20">
          <div className="container mx-auto px-4 py-3 max-w-4xl">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              Back to Blog
            </Link>
          </div>
        </div>

        {/* Article Header */}
        <article className="container mx-auto px-4 py-8 max-w-4xl">
          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
            {post.title}
          </h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
            <span className="flex items-center gap-1.5">
              <User className="h-4 w-4" />
              {post.author_name}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {post.published_at && getTimeAgo(post.published_at)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {post.read_time || 5} min read
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              {post.views} views
            </span>
          </div>

          {/* Cover Image - ✅ FIXED with Image component */}
          {post.cover_image && (
            <div className="relative aspect-video rounded-xl overflow-hidden mb-8 bg-muted/20">
              <Image
                src={post.cover_image}
                alt={post.featured_image_alt || post.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 768px"
              />
            </div>
          )}

          {/* Author Card with Admin Verified Badge */}
          <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/20 border mb-8">
            <div className="relative w-12 h-12 rounded-full overflow-hidden bg-primary/10 border border-primary/20 flex items-center justify-center text-lg font-bold text-primary">
              {post.author_avatar ? (
                <Image 
                  src={post.author_avatar} 
                  alt={post.author_name || 'Author'} 
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              ) : (
                post.author_name?.charAt(0) || 'A'
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm">{post.author_name}</span>
                {post.is_admin_author && (
                  <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20 gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified Admin
                  </Badge>
                )}
              </div>
              <div className="text-xs text-muted-foreground">{post.author_role || 'Contributor'}</div>
              {post.author_bio && (
                <p className="text-xs text-muted-foreground mt-1">{post.author_bio}</p>
              )}
            </div>
          </div>

          {/* Article Content */}
          <div className="prose prose-sm sm:prose-base prose-headings:font-bold prose-a:text-primary prose-img:rounded-xl max-w-none mb-8">
            {formatContent(post.content)}
          </div>

          {/* Engagement Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-6 border-t">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleLikePost}
                disabled={isLiking}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl border transition-all',
                  isLiked
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                    : 'hover:bg-muted border-border/60 text-muted-foreground hover:text-foreground'
                )}
              >
                <Heart className={cn('h-4 w-4', isLiked && 'fill-rose-500')} />
                <span className="text-sm font-medium">{likeCount}</span>
              </button>
            </div>

            <button
              onClick={toggleSavePost}
              disabled={isSaving}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-xl border transition-all',
                isSaved
                  ? 'bg-primary/10 border-primary/30 text-primary'
                  : 'hover:bg-muted border-border/60 text-muted-foreground hover:text-foreground'
              )}
            >
              {isSaved ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
              <span className="text-sm font-medium">{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
            >
              <Share2 className="h-4 w-4" />
              <span className="text-sm font-medium">Share</span>
            </button>

            {post.tags && post.tags.length > 0 && (
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-xs text-muted-foreground">Tags:</span>
                {post.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="outline" className="text-[10px]">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Comments Section */}
          <section className="mt-12 pt-8 border-t">
            <div className="flex items-center gap-3 mb-6">
              <MessageSquare className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">
                Comments ({comments.length})
              </h2>
            </div>

            {/* Comment Form */}
            {user ? (
              <div className="mb-6 space-y-3">
                <Textarea
                  placeholder="Share your thoughts on this article..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
                <div className="flex justify-end">
                  <Button
                    onClick={handleCommentSubmit}
                    disabled={isSubmittingComment || !commentText.trim()}
                    size="sm"
                    className="gap-2"
                  >
                    {isSubmittingComment ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      <>
                        <MessageSquare className="h-4 w-4" />
                        Post Comment
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-muted/20 border text-center mb-6">
                <p className="text-sm text-muted-foreground">
                  <Link href="/sign-in" className="text-primary hover:underline">
                    Sign in
                  </Link>
                  {' '}to join the conversation
                </p>
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-4">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id} className="p-4 rounded-xl bg-muted/10 border">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="relative w-8 h-8 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {comment.user_avatar ? (
                          <Image 
                            src={comment.user_avatar} 
                            alt={comment.user_name} 
                            fill
                            className="object-cover"
                            sizes="32px"
                          />
                        ) : (
                          comment.user_name?.charAt(0) || 'U'
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-sm">{comment.user_name}</div>
                        <div className="text-xs text-muted-foreground">
                          {getTimeAgo(comment.created_at)}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{comment.content}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  No comments yet. Be the first to share your thoughts!
                </div>
              )}
            </div>
          </section>

          {/* Related Posts */}
          {relatedPosts.length > 0 && (
            <section className="mt-12 pt-8 border-t">
              <div className="flex items-center gap-3 mb-6">
                <TrendingUp className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-bold">Related Articles</h2>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                {relatedPosts.map((related) => (
                  <Link
                    key={related.id}
                    href={`/blog/${related.slug}`}
                    className="group p-4 rounded-xl border hover:border-primary/40 transition-all hover:shadow-md"
                  >
                    {related.cover_image && (
                      <div className="relative aspect-video rounded-lg overflow-hidden mb-3 bg-muted/20">
                        <Image
                          src={related.cover_image}
                          alt={related.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      </div>
                    )}
                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors line-clamp-2">
                      {related.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                      {related.excerpt}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {related.read_time || 5} min
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {related.views}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Share Dialog */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share this article</DialogTitle>
              <DialogDescription>
                Share &quot;{post?.title}&quot; with your network
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={`${window.location.origin}/blog/${post?.slug}`}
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
                      `https://twitter.com/intent/tweet?text=${post?.title}&url=${window.location.origin}/blog/${post?.slug}`,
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
                      `https://www.linkedin.com/sharing/share-offsite/?url=${window.location.origin}/blog/${post?.slug}`,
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
                      `mailto:?subject=${post?.title}&body=Check out this article: ${window.location.origin}/blog/${post?.slug}`,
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
    </TooltipProvider>
  );
}

// =============================================
// ✅ EXPORT WITH ERROR BOUNDARY
// =============================================

export default function BlogDetailPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Blog detail page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <BlogDetailContent />
    </ErrorBoundary>
  );
}