// src/app/(public)/blog/[slug]/blog-detail.tsx
//
// CLIENT COMPONENT.
//
// Keeps all interactivity: save, like, comment, share.
// Receives post, comments, relatedPosts, and initial user state as props.

'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  Mail,
  CheckCircle2,
} from 'lucide-react';

import { FaTwitter, FaLinkedin } from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TooltipProvider } from '@/components/ui/tooltip';

import type { BlogPost, RelatedPost, Comment } from './types';

// ============================================================
// PROPS
// ============================================================

interface BlogDetailProps {
  post: BlogPost;
  comments: Comment[];
  relatedPosts: RelatedPost[];
  isAuthenticated: boolean;
  initialIsSaved: boolean;
  initialIsLiked: boolean;
}

// ============================================================
// COMPONENT
// ============================================================

export default function BlogDetail({
  post,
  comments: initialComments,
  relatedPosts,
  isAuthenticated,
  initialIsSaved,
  initialIsLiked,
}: BlogDetailProps) {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [isSaving, setIsSaving] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likeCount, setLikeCount] = useState(post.like_count ?? 0);
  const [viewCount, setViewCount] = useState(post.views ?? 0);

  // ----------------------------------------------------------
  // TRACK VIEW (once per session)
  // ----------------------------------------------------------

  useEffect(() => {
    const key = `viewed-blog-${post.id}`;

    if (typeof window === 'undefined') return;

    try {
      if (window.sessionStorage.getItem(key)) return;

      window.sessionStorage.setItem(key, '1');
    } catch (err) {
      console.error('[blog-detail] session storage failed', err);
      return;
    }

    let cancelled = false;

    const trackView = async () => {
      try {
        const { error } = await supabase
          .from('blog_posts')
          .update({ views: (post.views ?? 0) + 1 })
          .eq('id', post.id);

        if (error) throw error;

        if (!cancelled) {
          setViewCount((prev) => prev + 1);
        }
      } catch (err) {
        console.error('[blog-detail] view tracking failed', err);
      }
    };

    void trackView();

    return () => {
      cancelled = true;
    };
  }, [post.id, post.views, supabase]);

  // ----------------------------------------------------------
  // SAVE
  // ----------------------------------------------------------

  const toggleSavePost = async () => {
    if (!user) {
      addError('Please sign in to save articles');
      router.push('/sign-in');
      return;
    }

    if (isSaving) return;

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
    } catch (err) {
      console.error('[blog-detail] save failed', err);
      addError('Failed to update saved status');
    } finally {
      setIsSaving(false);
    }
  };

  // ----------------------------------------------------------
  // LIKE
  // ----------------------------------------------------------

  const toggleLikePost = async () => {
    if (!user) {
      addError('Please sign in to like articles');
      router.push('/sign-in');
      return;
    }

    if (isLiking) return;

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
        setLikeCount((prev) => Math.max(0, prev - 1));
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
        setLikeCount((prev) => prev + 1);
        addSuccess('Liked!');
      }
    } catch (err) {
      console.error('[blog-detail] like failed', err);
      addError('Failed to update like status');
    } finally {
      setIsLiking(false);
    }
  };

  // ----------------------------------------------------------
  // COMMENT
  // ----------------------------------------------------------

  const handleCommentSubmit = async () => {
    if (!user) {
      addError('Please sign in to comment');
      router.push('/sign-in');
      return;
    }

    const content = commentText.trim();

    if (!content) {
      addError('Please enter a comment');
      return;
    }

    if (isSubmittingComment) return;

    setIsSubmittingComment(true);

    try {
      const { data, error } = await supabase
        .from('blog_comments')
        .insert({
          post_id: post.id,
          user_id: user.id,
          content,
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

      const profile = (data as any).profiles ?? {};

      const newComment: Comment = {
        ...data,
        user_name: profile.full_name || 'Anonymous',
        user_avatar: profile.avatar_url || null,
      };

      setComments((prev) => [...prev, newComment]);
      setCommentText('');

      addSuccess('Comment posted successfully');
    } catch (err) {
      console.error('[blog-detail] comment failed', err);
      addError('Failed to post comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // ----------------------------------------------------------
  // SHARE
  // ----------------------------------------------------------

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);

      setIsCopied(true);

      window.setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (err) {
      console.error('[blog-detail] copy link failed', err);
      addError('Unable to copy link. Please copy the URL manually.');
    }
  };

  // ----------------------------------------------------------
  // TIME AGO
  // ----------------------------------------------------------

  const getTimeAgo = (dateString: string) => {
    const timestamp = new Date(dateString).getTime();

    if (!Number.isFinite(timestamp)) return '';

    const diff = Math.max(
      0,
      Math.floor((Date.now() - timestamp) / (1000 * 60)),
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
  };

  // ----------------------------------------------------------
  // CONTENT FORMATTER
  // ----------------------------------------------------------

  const formatContent = (content: string) => {
    if (!content) return null;

    return content.split('\n').map((line, i) => {
      if (line.startsWith('# ')) {
        return (
          <h2
            key={i}
            className="mt-8 mb-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            {line.slice(2)}
          </h2>
        );
      }

      if (line.startsWith('## ')) {
        return (
          <h3
            key={i}
            className="mt-7 mb-3 text-xl font-bold tracking-tight text-foreground sm:text-2xl"
          >
            {line.slice(3)}
          </h3>
        );
      }

      if (line.startsWith('### ')) {
        return (
          <h4
            key={i}
            className="mt-6 mb-3 text-lg font-bold text-foreground sm:text-xl"
          >
            {line.slice(4)}
          </h4>
        );
      }

      if (line.startsWith('- ') || line.startsWith('* ')) {
        return (
          <li
            key={i}
            className="ml-5 mb-2 pl-1 text-[15px] leading-7 text-muted-foreground sm:text-base"
          >
            {line.slice(2)}
          </li>
        );
      }

      if (!line.trim()) {
        return <div key={i} className="h-3" />;
      }

      return (
        <p
          key={i}
          className="mb-5 text-[15px] leading-7 text-muted-foreground sm:text-base sm:leading-8"
        >
          {line}
        </p>
      );
    });
  };

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">
        {/* TOP NAV */}

        <div className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
            <Link
              href="/blog"
              className="group inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to Blog</span>
            </Link>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleSavePost}
                disabled={isSaving}
                aria-label={isSaved ? 'Remove bookmark' : 'Save article'}
                className={cn(
                  'rounded-lg p-2 transition-colors',
                  isSaved
                    ? 'text-primary hover:bg-primary/10'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {isSaved ? (
                  <BookmarkCheck className="h-5 w-5" />
                ) : (
                  <Bookmark className="h-5 w-5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsShareDialogOpen(true)}
                aria-label="Share article"
                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* ARTICLE */}

        <main className="mx-auto max-w-5xl px-4 sm:px-6">
          <header className="mx-auto max-w-4xl pt-8 sm:pt-12 lg:pt-16">
            {post.category && (
              <div className="mb-5">
                <Badge
                  variant="outline"
                  className="border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary"
                >
                  <Sparkles className="mr-1.5 h-3 w-3" />
                  {post.category}
                </Badge>
              </div>
            )}

            {post.tags && post.tags.length > 0 && (
              <div className="mb-5 flex flex-wrap gap-1.5">
                {post.tags.slice(0, 5).map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="rounded-full px-2.5 py-1 text-[10px] font-medium"
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}

            <h1 className="max-w-4xl text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl md:text-5xl lg:text-[3.4rem]">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-5 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {post.excerpt.replace(/<img[^>]*>/g, '')}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-muted-foreground sm:text-sm">
              <span className="flex items-center gap-1.5">
                <User className="h-4 w-4" />
                {post.author_name}

                {post.is_admin_author && (
                  <CheckCircle2 className="h-4 w-4 fill-emerald-500/10 text-emerald-500" />
                )}
              </span>

              {post.published_at && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {getTimeAgo(post.published_at)}
                </span>
              )}

              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {post.read_time || 5} min read
              </span>

              <span className="flex items-center gap-1.5">
                <Eye className="h-4 w-4" />
                {viewCount.toLocaleString()} views
              </span>
            </div>
          </header>

          {post.cover_image && (
            <div className="relative mx-auto mt-8 aspect-[16/9] w-full max-w-5xl overflow-hidden rounded-2xl border bg-muted shadow-sm sm:mt-10 sm:rounded-3xl">
              <img
                src={post.cover_image}
                alt={post.featured_image_alt || post.title}
                className="h-full w-full object-cover object-center"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
            </div>
          )}

          <div className="mx-auto max-w-4xl">
            {/* AUTHOR CARD */}

            <div className="mt-8 flex items-start gap-3 rounded-2xl border bg-muted/20 p-4 sm:items-center sm:p-5">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border bg-primary/10 sm:h-12 sm:w-12">
                {post.author_avatar ? (
                  <img
                    src={post.author_avatar}
                    alt={post.author_name || 'Author'}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-bold text-primary">
                    {post.author_name?.charAt(0).toUpperCase() || 'A'}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">
                    {post.author_name}
                  </span>

                  {post.is_admin_author && (
                    <Badge
                      variant="outline"
                      className="gap-1 border-emerald-500/20 bg-emerald-500/5 px-2 py-0.5 text-[9px] text-emerald-500"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Verified Admin
                    </Badge>
                  )}
                </div>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  {post.author_role || 'Contributor'}
                </p>

                {post.author_bio && (
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                    {post.author_bio}
                  </p>
                )}
              </div>
            </div>

            {/* CONTENT */}

            <article className="mt-8 sm:mt-10">
              <div className="max-w-none">
                {formatContent(post.content)}
              </div>
            </article>

            {/* ENGAGEMENT BAR */}

            <div className="mt-10 border-y py-5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleLikePost}
                  disabled={isLiking}
                  aria-label={isLiked ? 'Unlike article' : 'Like article'}
                  className={cn(
                    'inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-all',
                    isLiked
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-500'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {isLiking ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Heart
                      className={cn('h-4 w-4', isLiked && 'fill-current')}
                    />
                  )}

                  <span>{likeCount}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleSavePost}
                  disabled={isSaving}
                  className={cn(
                    'inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-all',
                    isSaved
                      ? 'border-primary/30 bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}

                  <span className="hidden sm:inline">
                    {isSaved ? 'Saved' : 'Save'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsShareDialogOpen(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share</span>
                </button>

                <div className="ml-auto hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
                  <MessageSquare className="h-3.5 w-3.5" />
                  {comments.length} comments
                </div>
              </div>

              {post.tags && post.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  <Tag className="mr-1 h-3.5 w-3.5 text-muted-foreground" />

                  {post.tags.slice(0, 6).map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="rounded-full text-[10px]"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* COMMENTS */}

            <section className="mt-12 sm:mt-16">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    Discussion
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                    {comments.length === 0
                      ? 'Be the first to share your thoughts.'
                      : `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`}
                  </p>
                </div>
              </div>

              {user ? (
                <div className="rounded-2xl border bg-muted/10 p-4 sm:p-5">
                  <Textarea
                    placeholder="Share your thoughts on this article..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    rows={4}
                    className="min-h-[110px] resize-none rounded-xl border-border/70 bg-background text-sm"
                  />

                  <div className="mt-3 flex justify-end">
                    <Button
                      onClick={handleCommentSubmit}
                      disabled={
                        isSubmittingComment || !commentText.trim()
                      }
                      className="h-10 gap-2 rounded-xl px-4"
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
                <div className="rounded-2xl border bg-muted/10 p-6 text-center">
                  <MessageSquare className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />

                  <p className="text-sm text-muted-foreground">
                    <Link
                      href="/sign-in"
                      className="font-medium text-primary hover:underline"
                    >
                      Sign in
                    </Link>{' '}
                    to join the conversation.
                  </p>
                </div>
              )}

              <div className="mt-6 space-y-3">
                {comments.length > 0 ? (
                  comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="rounded-2xl border bg-background p-4 transition-colors hover:bg-muted/10 sm:p-5"
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-primary/10 sm:h-10 sm:w-10">
                          {comment.user_avatar ? (
                            <img
                              src={comment.user_avatar}
                              alt={comment.user_name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs font-bold text-primary">
                              {comment.user_name?.charAt(0).toUpperCase() ||
                                'U'}
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="text-sm font-semibold">
                              {comment.user_name}
                            </span>

                            <span className="text-[11px] text-muted-foreground">
                              {getTimeAgo(comment.created_at)}
                            </span>
                          </div>

                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                            {comment.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed p-8 text-center">
                    <MessageSquare className="mx-auto mb-3 h-8 w-8 text-muted-foreground/40" />

                    <p className="text-sm font-medium">No comments yet</p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Start the conversation and share your thoughts.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* RELATED ARTICLES */}

            {relatedPosts.length > 0 && (
              <section className="mt-14 border-t pt-10 sm:mt-16 sm:pt-12">
                <div className="mb-6">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />

                    <h2 className="text-xl font-bold sm:text-2xl">
                      You May Also Like
                    </h2>
                  </div>

                  <p className="mt-1 text-sm text-muted-foreground">
                    More articles related to this topic.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedPosts.map((related) => (
                    <Link
                      key={related.id}
                      href={`/blog/${related.slug}`}
                      className="group overflow-hidden rounded-2xl border bg-background transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                    >
                      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                        {related.cover_image ? (
                          <img
                            src={related.cover_image}
                            alt={related.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
                            <TrendingUp className="h-10 w-10 text-primary/25" />
                          </div>
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>

                      <div className="p-4">
                        <h3 className="line-clamp-2 text-sm font-bold leading-5 transition-colors group-hover:text-primary">
                          {related.title}
                        </h3>

                        {related.excerpt && (
                          <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">
                            {related.excerpt.replace(/<img[^>]*>/g, '')}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {related.read_time || 5} min
                            </span>

                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {(related.views ?? 0).toLocaleString()}
                            </span>
                          </div>

                          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <div className="h-16 sm:h-20" />
          </div>
        </main>

        {/* SHARE DIALOG */}

        <Dialog
          open={isShareDialogOpen}
          onOpenChange={setIsShareDialogOpen}
        >
          <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle>Share article</DialogTitle>

              <DialogDescription className="line-clamp-2">
                Share this article with your network.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={
                    typeof window !== 'undefined'
                      ? window.location.href
                      : ''
                  }
                  readOnly
                  aria-label="Article URL"
                  className="h-10 min-w-0 rounded-xl bg-muted/30 text-xs"
                />

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyLink}
                  aria-label="Copy article link"
                  className="h-10 w-10 shrink-0 rounded-xl p-0"
                >
                  {isCopied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 gap-2 rounded-xl text-xs"
                  onClick={() => {
                    const url = window.location.href;

                    window.open(
                      `https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`,
                      '_blank',
                      'noopener,noreferrer',
                    );
                  }}
                >
                  <FaTwitter className="h-4 w-4" />

                  <span className="hidden sm:inline">Twitter</span>
                  <span className="sm:hidden">X</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="h-11 gap-2 rounded-xl text-xs"
                  onClick={() => {
                    const url = window.location.href;

                    window.open(
                      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
                      '_blank',
                      'noopener,noreferrer',
                    );
                  }}
                >
                  <FaLinkedin className="h-4 w-4" />
                  <span>LinkedIn</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="h-11 gap-2 rounded-xl text-xs"
                  onClick={() => {
                    const url = window.location.href;

                    window.location.href =
                      `mailto:?subject=${encodeURIComponent(post.title)}` +
                      `&body=${encodeURIComponent(`Check out this article: ${url}`)}`;
                  }}
                >
                  <Mail className="h-4 w-4" />
                  <span>Email</span>
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
