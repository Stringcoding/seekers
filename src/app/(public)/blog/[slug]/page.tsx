'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Clock,
  Calendar,
  User,
  Eye,
  MessageSquare,
  Share2,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Tag,
  Copy,
  Check,
  ThumbsUp,
  Send,
  Sparkles,
  Star,
  ArrowLeft,
  Lightbulb,
  Zap,
  GraduationCap,
  Briefcase,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  authorAvatar: string;
  authorRole: string;
  authorBio: string;
  category: string;
  tags: string[];
  readTime: number;
  views: number;
  likes: number;
  commentsCount: number;
  date: string;
  published_at: string;
  isPopular: boolean;
  isNew: boolean;
  coverImage?: string;
}

interface Comment {
  id: string;
  author: string;
  authorAvatar: string;
  date: string;
  content: string;
  likes: number;
}

// =============================================
// COMPONENT
// =============================================

export default function BlogPostPage() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const slug = (params.slug || params['post-slug']) as string;

  const [post, setPost] = useState<BlogPost | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Fetch blog post data
  useEffect(() => {
    const fetchPost = async () => {
      setIsLoading(true);

      try {
        // 1. Fetch the blog post
        const { data, error } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('slug', slug)
          .eq('is_published', true)
          .single();

        if (error) throw error;

        if (!data) {
          router.push('/blog');
          return;
        }

        // 2. Parse tags
        let tags: string[] = ['AI Training', 'RLHF'];
        try {
          if (data.tags) {
            tags = Array.isArray(data.tags) ? data.tags : JSON.parse(data.tags);
          }
        } catch {
          tags = ['AI Training', 'RLHF'];
        }

        // 3. Determine category
        let category = 'Technical';
        if (data.category) {
          const catMap: Record<string, string> = {
            'career': 'Career Guide',
            'safety': 'Ethics & Safety',
            'stem': 'Technical',
            'code': 'Technical',
            'prompt': 'Technical',
            'languages': 'Technical',
            'review': 'Platform Reviews',
          };
          category = catMap[data.category] || 'Technical';
        }

        // 4. Calculate read time
        const wordCount = data.content ? data.content.split(/\s+/).length : 500;
        const readTime = Math.max(3, Math.round(wordCount / 200));

        // 5. Format date
        const date = new Date(data.published_at || data.created_at);
        const formattedDate = date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        // 6. Build post object
        const postData: BlogPost = {
          id: data.id,
          title: data.title,
          slug: data.slug,
          excerpt: data.excerpt || data.content?.substring(0, 150) + '...' || 'Read this article to learn more.',
          content: data.content || '<p>Content coming soon.</p>',
          author: data.author_name || 'AI Seeker Team',
          authorAvatar: (data.author_name || 'A').charAt(0).toUpperCase(),
          authorRole: data.author_role || 'Contributor',
          authorBio: data.author_bio || 'Sharing insights about AI training and evaluation.',
          category: category,
          tags: tags,
          readTime: data.read_time || readTime,
          views: data.views || 0,
          likes: 0,
          commentsCount: 0,
          date: formattedDate,
          published_at: data.published_at || data.created_at,
          isPopular: (data.views || 0) > 1000,
          isNew: new Date(data.published_at || data.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          coverImage: data.cover_image,
        };

        setPost(postData);
        setLikesCount(0);

        // 7. Fetch comments
        const { data: commentsData } = await supabase
          .from('blog_comments')
          .select('*')
          .eq('blog_post_id', data.id)
          .order('created_at', { ascending: false })
          .limit(10);

        if (commentsData) {
          const formattedComments: Comment[] = commentsData.map((c: any) => ({
            id: c.id,
            author: c.author_name || 'Anonymous',
            authorAvatar: (c.author_name || 'A').slice(0, 2).toUpperCase(),
            date: new Date(c.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            }),
            content: c.content,
            likes: 0,
          }));
          setComments(formattedComments);
          // ✅ FIX: Use setPost instead of setPostData
          setPost(prev => prev ? { ...prev, commentsCount: formattedComments.length } : null);
        }

        // 8. Fetch related posts
        const { data: relatedData } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('is_published', true)
          .neq('id', data.id)
          .limit(3)
          .order('published_at', { ascending: false });

        if (relatedData) {
          const related = relatedData.map((p: any) => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            excerpt: p.excerpt || p.content?.substring(0, 100) + '...' || '',
            content: p.content || '',
            author: p.author_name || 'AI Seeker Team',
            authorAvatar: (p.author_name || 'A').charAt(0).toUpperCase(),
            authorRole: p.author_role || 'Contributor',
            authorBio: '',
            category: 'Technical',
            tags: ['AI Training'],
            readTime: Math.max(3, Math.round((p.content?.split(/\s+/).length || 500) / 200)),
            views: p.views || 0,
            likes: 0,
            commentsCount: 0,
            date: new Date(p.published_at || p.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            }),
            published_at: p.published_at || p.created_at,
            isPopular: (p.views || 0) > 1000,
            isNew: false,
          }));
          setRelatedPosts(related);
        }

        // 9. Increment view count
        await supabase
          .from('blog_posts')
          .update({ views: (data.views || 0) + 1 })
          .eq('id', data.id);

        // 10. Check if saved
        if (user) {
          const { data: savedData } = await supabase
            .from('saved_blog_posts')
            .select('id')
            .eq('user_id', user.id)
            .eq('blog_post_id', data.id)
            .maybeSingle();

          setIsSaved(!!savedData);
        }

      } catch (error: any) {
        console.error('Error fetching blog post:', error);
        addError('Failed to load article');
        router.push('/blog');
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) {
      fetchPost();
    }
  }, [slug, supabase, addError, router, user]);

  const handleLike = async () => {
    if (!post || !user) {
      addError('Please sign in to like posts');
      return;
    }

    try {
      if (isLiked) {
        setLikesCount(prev => prev - 1);
        setIsLiked(false);
        await supabase
          .from('blog_post_likes')
          .delete()
          .eq('user_id', user.id)
          .eq('blog_post_id', post.id);
      } else {
        setLikesCount(prev => prev + 1);
        setIsLiked(true);
        await supabase
          .from('blog_post_likes')
          .insert({
            user_id: user.id,
            blog_post_id: post.id,
          });
      }
    } catch (error: any) {
      console.error('Error toggling like:', error);
      addError('Failed to update like status');
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const toggleSave = async () => {
    if (!post || !user) {
      addError('Please sign in to save posts');
      return;
    }

    try {
      if (isSaved) {
        await supabase
          .from('saved_blog_posts')
          .delete()
          .eq('user_id', user.id)
          .eq('blog_post_id', post.id);

        setIsSaved(false);
        addSuccess('Post removed from saved');
      } else {
        await supabase
          .from('saved_blog_posts')
          .insert({
            user_id: user.id,
            blog_post_id: post.id,
          });

        setIsSaved(true);
        addSuccess('Post saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved post:', error);
      addError('Failed to update saved status');
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !commentText.trim() || !authorName.trim()) return;

    if (!user) {
      addError('Please sign in to comment');
      return;
    }

    setIsSubmittingComment(true);

    try {
      const { data, error } = await supabase
        .from('blog_comments')
        .insert({
          blog_post_id: post.id,
          user_id: user.id,
          author_name: authorName,
          content: commentText,
        })
        .select()
        .single();

      if (error) throw error;

      const newComment: Comment = {
        id: data.id,
        author: data.author_name,
        authorAvatar: data.author_name.slice(0, 2).toUpperCase(),
        date: 'Just now',
        content: data.content,
        likes: 0,
      };

      setComments([newComment, ...comments]);
      // Update comments count when a new comment is added
      setPost(prev => prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : null);
      setCommentText('');
      addSuccess('Comment posted successfully');
    } catch (error: any) {
      console.error('Error posting comment:', error);
      addError('Failed to post comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="border-b bg-muted/20">
          <div className="container mx-auto px-4 py-3 max-w-5xl">
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <div className="grid lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3 space-y-6">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </div>
            <div className="lg:col-span-1 space-y-4">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Top Breadcrumb */}
      <div className="border-b bg-muted/20">
        <div className="container mx-auto px-4 py-3 max-w-5xl">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/blog" className="hover:text-primary transition-colors">AI Insights & Blog</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium truncate">{post.title}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl">

        {/* Navigation Back */}
        <div className="mb-6">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors group">
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
            Back to Articles
          </Link>
        </div>

        {/* Article Header */}
        <header className="space-y-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="text-[10px] px-2.5 py-0.5 bg-primary/10 text-primary border-primary/20">
              {post.category}
            </Badge>
            {post.isPopular && (
              <Badge variant="outline" className="text-[10px] px-2 py-0.5 text-amber-500 border-amber-500/30 gap-1">
                <Star className="h-2.5 w-2.5 fill-current" /> Popular Insight
              </Badge>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
            {post.title}
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {post.excerpt}
          </p>

          {/* Author & Meta Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t text-xs text-muted-foreground">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-xs text-primary shrink-0">
                {post.authorAvatar}
              </div>
              <div>
                <div className="font-semibold text-foreground">{post.author}</div>
                <div className="text-[11px] text-muted-foreground">{post.authorRole}</div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {post.date}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {post.readTime} min read</span>
              <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {post.views.toLocaleString()} reads</span>
            </div>
          </div>
        </header>

        <div className="grid lg:grid-cols-4 gap-8">

          {/* Article Main Body */}
          <main className="lg:col-span-3 space-y-8">

            {/* HTML Article Content */}
            <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none leading-relaxed text-foreground space-y-4">
              <div dangerouslySetInnerHTML={{ __html: post.content }} />
            </article>

            {/* Article Tags */}
            <div className="flex flex-wrap items-center gap-2 pt-6 border-t">
              <span className="text-xs text-muted-foreground flex items-center gap-1 mr-1">
                <Tag className="h-3.5 w-3.5" /> Topics:
              </span>
              {post.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-[11px] px-2 py-0.5 hover:border-primary cursor-pointer transition-colors">
                  #{tag}
                </Badge>
              ))}
            </div>

            {/* Author Bio Card */}
            <div className="p-5 rounded-xl bg-muted/30 border space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-xs text-primary shrink-0">
                  {post.authorAvatar}
                </div>
                <div>
                  <div className="font-bold text-xs sm:text-sm">{post.author}</div>
                  <div className="text-[11px] text-muted-foreground">{post.authorRole}</div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-normal pl-13">
                {post.authorBio}
              </p>
            </div>

            {/* AI Seeker Marketplace Action CTA */}
            <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 via-background to-background border border-primary/30 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-primary">
                <Sparkles className="h-4 w-4" /> Ready to apply these techniques?
              </div>
              <h3 className="text-base font-bold tracking-tight">
                Put your evaluation skills to work on paid AI Seeker tasks
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Complete verified skill assessments in our Academy sandbox to unlock live AI evaluation gigs paying $30 - $60/hr.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button size="sm" asChild className="text-xs font-bold gap-1.5 h-8">
                  <Link href="/academy">
                    <GraduationCap className="h-3.5 w-3.5" /> Take Skill Assessment
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="text-xs gap-1.5 h-8">
                  <Link href="/jobs">
                    <Briefcase className="h-3.5 w-3.5" /> Explore AI Tasks
                  </Link>
                </Button>
              </div>
            </div>

            {/* Comments Section */}
            <section className="space-y-6 pt-4">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" /> Community Discussion ({post.commentsCount || comments.length})
                </h3>
              </div>

              {/* Add Comment Form */}
              <form onSubmit={handleCommentSubmit} className="p-4 rounded-xl bg-background border space-y-3">
                <h4 className="text-xs font-bold text-foreground">Leave a response</h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Input
                    placeholder="Your name"
                    value={authorName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAuthorName(e.target.value)}
                    className="text-xs h-8"
                    required
                  />
                </div>
                <Textarea
                  placeholder="Share your perspective or ask a question about this article..."
                  value={commentText}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setCommentText(e.target.value)}
                  rows={3}
                  className="text-xs min-h-[70px]"
                  required
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" className="text-xs gap-1.5 h-8" disabled={isSubmittingComment}>
                    {isSubmittingComment ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                    {isSubmittingComment ? 'Posting...' : 'Post Comment'}
                  </Button>
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-3">
                {comments.map((c) => (
                  <div key={c.id} className="p-4 rounded-xl bg-background border text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-[10px]">
                          {c.authorAvatar}
                        </div>
                        <span className="font-semibold text-foreground">{c.author}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{c.date}</span>
                    </div>
                    <p className="text-muted-foreground leading-normal pl-8">{c.content}</p>
                  </div>
                ))}
              </div>
            </section>

          </main>

          {/* Right Sidebar */}
          <aside className="lg:col-span-1 space-y-4">
            <div className="sticky top-20 space-y-4">

              {/* Engagement Actions */}
              <div className="p-4 rounded-xl bg-background border space-y-3">
                <h4 className="font-bold text-xs text-foreground">Article Actions</h4>

                <Button
                  onClick={handleLike}
                  variant={isLiked ? "default" : "outline"}
                  className="w-full text-xs gap-2 h-9"
                >
                  <ThumbsUp className={cn("h-3.5 w-3.5", isLiked && "fill-current")} />
                  {isLiked ? 'Helpful' : 'Mark as Helpful'} ({likesCount})
                </Button>

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopyLink} className="text-xs gap-1.5 h-8">
                    {isCopied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                    {isCopied ? 'Copied' : 'Share'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleSave}
                    className="text-xs gap-1.5 h-8"
                  >
                    <Bookmark className={cn("h-3 w-3", isSaved && "fill-primary text-primary")} />
                    {isSaved ? 'Saved' : 'Bookmark'}
                  </Button>
                </div>
              </div>

              {/* Related Insights */}
              {relatedPosts.length > 0 && (
                <div className="p-4 rounded-xl bg-background border space-y-3">
                  <h4 className="font-bold text-xs text-foreground flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-500" /> Related Insights
                  </h4>
                  <div className="space-y-2">
                    {relatedPosts.map((rp) => (
                      <Link
                        key={rp.id}
                        href={`/blog/${rp.slug}`}
                        className="block p-2.5 rounded-lg hover:bg-muted/40 transition-colors group space-y-1 border border-transparent hover:border-border"
                      >
                        <div className="font-semibold text-xs group-hover:text-primary transition-colors line-clamp-2">
                          {rp.title}
                        </div>
                        <div className="text-[10px] text-muted-foreground flex items-center gap-2">
                          <span>{rp.date}</span>
                          <span>•</span>
                          <span>{rp.readTime} min read</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}