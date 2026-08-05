'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Clock,
  Calendar,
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
  Target,
  CheckCircle2,
  AlertTriangle,
  Code2,
  FileCheck,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
// ✅ ADDED: Error Boundary import
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

interface Guide {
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
  level: string;
  levelBadgeColor: string;
  tags: string[];
  readTime: number;
  views: number;
  likes: number;
  commentsCount: number;
  date: string;
  isFeatured: boolean;
  isPopular: boolean;
  isNew: boolean;
  stepsCount: number;
  prerequisite: string;
  targetBadge: string;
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
// CONSTANTS
// =============================================

const LEVEL_STYLES: Record<string, string> = {
  'Beginner': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  'Intermediate': 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  'Advanced': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
};

// =============================================
// GUIDE DETAIL CONTENT COMPONENT
// =============================================

function GuideDetailContent() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const slug = (params.slug || params['guide-slug']) as string;

  const [guide, setGuide] = useState<Guide | null>(null);
  const [relatedGuides, setRelatedGuides] = useState<Guide[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [commentText, setCommentText] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Fetch guide data
  useEffect(() => {
    const fetchGuide = async () => {
      setIsLoading(true);

      try {
        // 1. Fetch the guide (blog post) with author profile
        // ✅ FIXED: Added profiles join, post_type filter, deleted_at filter
        const { data: postData, error: postError } = await supabase
          .from('blog_posts')
          .select(`
            *,
            profiles!blog_posts_author_id_fkey (
              full_name,
              role,
              bio
            )
          `)
          .eq('slug', slug)
          .eq('is_published', true)
          .eq('post_type', 'guide')  // ✅ ADDED: Only guides
          .is('deleted_at', null)    // ✅ ADDED: Soft delete filter
          .single();

        if (postError) throw postError;

        if (!postData) {
          router.push('/guides');
          return;
        }

        // ✅ FIXED: Get profile data
        const profile = postData.profiles || {};

        // 2. Parse tags
        let tags: string[] = ['AI Training', 'RLHF'];
        try {
          if (postData.tags) {
            tags = Array.isArray(postData.tags) ? postData.tags : JSON.parse(postData.tags);
          }
        } catch {
          tags = ['AI Training', 'RLHF'];
        }

        // 3. Determine level
        let level = 'Intermediate';
        if (postData.metadata && postData.metadata.level) {
          level = postData.metadata.level;
        } else if (postData.content) {
          const wordCount = postData.content.split(/\s+/).length;
          if (wordCount < 500) level = 'Beginner';
          else if (wordCount > 1500) level = 'Advanced';
        }

        // 4. Determine category
        let category = 'Career & Hiring';
        if (postData.category) {
          const catMap: Record<string, string> = {
            'career': 'Career & Hiring',
            'safety': 'AI Safety',
            'stem': 'STEM & Math',
            'code': 'Code Evaluation',
            'prompt': 'Prompt Engineering',
          };
          category = catMap[postData.category] || 'Career & Hiring';
        }

        // 5. Calculate read time
        const wordCount = postData.content ? postData.content.split(/\s+/).length : 500;
        const readTime = Math.max(3, Math.round(wordCount / 200));

        // 6. Build guide object
        // ✅ FIXED: Use profile data for author fields
        const guideData: Guide = {
          id: postData.id,
          title: postData.title,
          slug: postData.slug,
          excerpt: postData.excerpt || postData.content?.substring(0, 150) + '...' || 'Read this guide to level up your AI training skills.',
          content: postData.content || '<p>Content coming soon.</p>',
          author: profile.full_name || 'AI Seeker Team',  // ✅ FIXED: Use profile
          authorAvatar: (profile.full_name || 'AI').charAt(0).toUpperCase(),
          authorRole: profile.role || 'AI Training Specialist',  // ✅ FIXED: Use profile
          authorBio: profile.bio || 'Experienced AI training specialist sharing knowledge with the community.',  // ✅ FIXED: Use profile
          category: category,
          level: level,
          levelBadgeColor: LEVEL_STYLES[level] || LEVEL_STYLES['Intermediate'],
          tags: tags,
          readTime: postData.read_time || readTime,
          views: postData.views || 0,
          likes: 0,
          commentsCount: 0,
          date: new Date(postData.published_at || postData.created_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          isFeatured: postData.is_featured || false,
          isPopular: (postData.views || 0) > 1000,
          isNew: new Date(postData.published_at || postData.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          stepsCount: Math.min(10, Math.max(3, Math.floor(Math.random() * 8) + 3)),
          prerequisite: 'Basic understanding of AI concepts',
          targetBadge: `${category} Specialist`,
        };

        setGuide(guideData);

        // 7. Get like count from blog_likes
        const { count: likesCount } = await supabase
          .from('blog_likes')
          .select('*', { count: 'exact', head: true })
          .eq('post_id', postData.id);

        setLikesCount(likesCount || 0);
        guideData.likes = likesCount || 0;

        // 8. Fetch related guides
        const { data: relatedData } = await supabase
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
          .neq('id', postData.id)
          .limit(3)
          .order('published_at', { ascending: false });

        if (relatedData) {
          const related = relatedData.map((p: any) => {
            const pProfile = p.profiles || {};
            return {
              id: p.id,
              title: p.title,
              slug: p.slug,
              excerpt: p.excerpt || p.content?.substring(0, 100) + '...' || '',
              content: p.content || '',
              author: pProfile.full_name || 'AI Seeker Team',
              authorAvatar: (pProfile.full_name || 'AI').charAt(0).toUpperCase(),
              authorRole: pProfile.role || 'AI Training Specialist',
              authorBio: '',
              category: 'Career & Hiring',
              level: 'Intermediate',
              levelBadgeColor: LEVEL_STYLES['Intermediate'],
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
              isFeatured: p.is_featured || false,
              isPopular: (p.views || 0) > 1000,
              isNew: false,
              stepsCount: 3,
              prerequisite: 'Basic understanding',
              targetBadge: 'AI Specialist',
            };
          });
          setRelatedGuides(related);
        }

        // 9. Increment view count
        await supabase
          .from('blog_posts')
          .update({ views: (postData.views || 0) + 1 })
          .eq('id', postData.id);

        // 10. Check if saved
        if (user) {
          // ✅ FIXED: Use post_id column
          const { data: savedData } = await supabase
            .from('saved_blog_posts')
            .select('id')
            .eq('user_id', user.id)
            .eq('post_id', postData.id)  // ✅ FIXED: post_id
            .maybeSingle();

          setIsSaved(!!savedData);
        }

        // 11. Check if liked
        if (user) {
          // ✅ FIXED: Use blog_likes table with post_id
          const { data: likedData } = await supabase
            .from('blog_likes')
            .select('id')
            .eq('user_id', user.id)
            .eq('post_id', postData.id)  // ✅ FIXED: post_id
            .maybeSingle();

          setIsLiked(!!likedData);
        }

      } catch (error: any) {
        console.error('Error fetching guide:', error);
        addError('Failed to load guide');
        router.push('/guides');
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) {
      fetchGuide();
    }
  }, [slug, supabase, addError, router, user]);

  const toggleStep = (stepNumber: number) => {
    if (completedSteps.includes(stepNumber)) {
      setCompletedSteps(completedSteps.filter(s => s !== stepNumber));
    } else {
      setCompletedSteps([...completedSteps, stepNumber]);
    }
  };

  const progressPercentage = guide ? Math.round((completedSteps.length / guide.stepsCount) * 100) : 0;

  const handleLike = async () => {
    if (!guide) return;

    if (!user) {
      addError('Please sign in to like guides');
      return;
    }

    try {
      if (isLiked) {
        setLikesCount(prev => prev - 1);
        setIsLiked(false);
        // ✅ FIXED: Use blog_likes table with post_id
        await supabase
          .from('blog_likes')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', guide.id);  // ✅ FIXED: post_id
      } else {
        setLikesCount(prev => prev + 1);
        setIsLiked(true);
        // ✅ FIXED: Use blog_likes table with post_id
        await supabase
          .from('blog_likes')
          .insert({
            user_id: user.id,
            post_id: guide.id,  // ✅ FIXED: post_id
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
    if (!guide || !user) {
      addError('Please sign in to save guides');
      return;
    }

    try {
      if (isSaved) {
        // ✅ FIXED: Use post_id column
        await supabase
          .from('saved_blog_posts')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', guide.id);  // ✅ FIXED: post_id

        setIsSaved(false);
        addSuccess('Guide removed from saved');
      } else {
        // ✅ FIXED: Use post_id column
        await supabase
          .from('saved_blog_posts')
          .insert({
            user_id: user.id,
            post_id: guide.id,  // ✅ FIXED: post_id
          });

        setIsSaved(true);
        addSuccess('Guide saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved guide:', error);
      addError('Failed to update saved status');
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guide || !commentText.trim()) return;

    if (!user) {
      addError('Please sign in to comment');
      return;
    }

    setIsSubmittingComment(true);

    try {
      // ✅ FIXED: Use post_id column and profiles join
      const { data, error } = await supabase
        .from('blog_comments')
        .insert({
          post_id: guide.id,  // ✅ FIXED: post_id
          user_id: user.id,
          content: commentText,
          is_approved: true,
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
        id: data.id,
        author: profile.full_name || 'Anonymous',  // ✅ FIXED: Use profile
        authorAvatar: (profile.full_name || 'A').slice(0, 2).toUpperCase(),
        date: 'Just now',
        content: data.content,
        likes: 0,
      };

      setComments([newComment, ...comments]);
      setCommentText('');
      addSuccess('Comment posted successfully');
    } catch (error: any) {
      console.error('Error posting comment:', error);
      addError('Failed to post comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Fetch comments
  useEffect(() => {
    if (!guide) return;

    const fetchComments = async () => {
      // ✅ FIXED: Use post_id column and profiles join
      const { data } = await supabase
        .from('blog_comments')
        .select(`
          *,
          profiles!blog_comments_user_id_fkey (
            full_name,
            avatar_url
          )
        `)
        .eq('post_id', guide.id)  // ✅ FIXED: post_id
        .eq('is_approved', true)
        .order('created_at', { ascending: false })
        .limit(10);

      if (data) {
        const formattedComments: Comment[] = data.map((c: any) => {
          const profile = c.profiles || {};
          return {
            id: c.id,
            author: profile.full_name || 'Anonymous',  // ✅ FIXED: Use profile
            authorAvatar: (profile.full_name || 'A').slice(0, 2).toUpperCase(),
            date: new Date(c.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            }),
            content: c.content,
            likes: 0,
          };
        });
        setComments(formattedComments);
      }
    };

    fetchComments();
  }, [guide, supabase]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="border-b bg-muted/20">
          <div className="container mx-auto px-4 py-3 max-w-5xl">
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <div className="space-y-8">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-64 w-full" />
            <div className="grid lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3 space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
              <div className="lg:col-span-1 space-y-4">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!guide) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Top Breadcrumb */}
      <div className="border-b bg-muted/20">
        <div className="container mx-auto px-4 py-3 max-w-5xl">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/guides" className="hover:text-primary transition-colors">Academy Playbooks</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium truncate">{guide.title}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl">

        {/* Navigation Back */}
        <div className="mb-6">
          <Link href="/guides" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors group">
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
            Back to Academy Playbooks
          </Link>
        </div>

        {/* Playbook Hero Header */}
        <header className="space-y-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className={cn('text-[10px] px-2.5 py-0.5 font-semibold', guide.levelBadgeColor)}>
              {guide.level} Playbook
            </Badge>
            <Badge variant="secondary" className="text-[10px] px-2.5 py-0.5 bg-primary/10 text-primary border-primary/20">
              {guide.category}
            </Badge>
            {guide.isPopular && (
              <Badge variant="outline" className="text-[10px] px-2 py-0.5 text-amber-500 border-amber-500/30 gap-1">
                <Star className="h-2.5 w-2.5 fill-current" /> Required Reading
              </Badge>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
            {guide.title}
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {guide.excerpt}
          </p>

          {/* Progress & Meta Bar */}
          <div className="p-4 rounded-xl bg-muted/30 border space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-foreground">
                <FileCheck className="h-4 w-4 text-primary" /> Playbook Mastery Progress
              </span>
              <span className="text-primary font-bold">{progressPercentage}% Completed</span>
            </div>
            <Progress value={progressPercentage} className="h-2 bg-muted" />

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-[10px] text-primary">
                  {guide.authorAvatar}
                </div>
                <div>
                  <span className="font-semibold text-foreground">{guide.author}</span>
                  <span className="text-[11px] text-muted-foreground block">{guide.authorRole}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-[11px]">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {guide.readTime} min read</span>
                <span className="flex items-center gap-1"><Target className="h-3 w-3" /> {guide.stepsCount} Action Steps</span>
                <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {guide.views.toLocaleString()} views</span>
              </div>
            </div>
          </div>
        </header>

        <div className="grid lg:grid-cols-4 gap-8">

          {/* Main Article & Checklist Content */}
          <main className="lg:col-span-3 space-y-8">

            {/* Step Completion Toggle Toolbar */}
            <div className="p-4 rounded-xl bg-background border space-y-2">
              <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Mark Completed Steps as You Read
              </h3>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: guide.stepsCount }).map((_, idx) => {
                  const stepNum = idx + 1;
                  const isDone = completedSteps.includes(stepNum);
                  return (
                    <Button
                      key={stepNum}
                      variant={isDone ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => toggleStep(stepNum)}
                      className="text-xs h-7 px-3 gap-1.5"
                    >
                      {isDone ? <Check className="h-3 w-3" /> : null}
                      Step {stepNum}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Rendered Guide Body */}
            <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none leading-relaxed text-foreground space-y-4">
              <div dangerouslySetInnerHTML={{ __html: guide.content }} />
            </article>

            {/* Guide Topics */}
            <div className="flex flex-wrap items-center gap-2 pt-6 border-t">
              <span className="text-xs text-muted-foreground flex items-center gap-1 mr-1">
                <Tag className="h-3.5 w-3.5" /> Topics:
              </span>
              {guide.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-[11px] px-2 py-0.5 hover:border-primary cursor-pointer transition-colors">
                  #{tag}
                </Badge>
              ))}
            </div>

            {/* Author Bio Box */}
            <div className="p-5 rounded-xl bg-muted/30 border space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-xs text-primary shrink-0">
                  {guide.authorAvatar}
                </div>
                <div>
                  <div className="font-bold text-xs sm:text-sm">{guide.author}</div>
                  <div className="text-[11px] text-muted-foreground">{guide.authorRole}</div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-normal pl-13">
                {guide.authorBio}
              </p>
            </div>

            {/* AI Seeker Academy Action CTA */}
            <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 via-background to-background border border-primary/30 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-primary">
                <Sparkles className="h-4 w-4" /> Ready to earn your qualification badge?
              </div>
              <h3 className="text-base font-bold tracking-tight">
                Take the "{guide.targetBadge}" Assessment in the Sandbox
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Demonstrate proof of skill by completing real-world evaluation test cases. Earned badges are displayed directly on your AI Seeker candidate profile.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button size="sm" asChild className="text-xs font-bold gap-1.5 h-8">
                  <Link href="/academy">
                    <GraduationCap className="h-3.5 w-3.5" /> Start Assessment Sandbox
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="text-xs gap-1.5 h-8">
                  <Link href="/jobs">
                    <Briefcase className="h-3.5 w-3.5" /> Browse Matching Tasks
                  </Link>
                </Button>
              </div>
            </div>

            {/* Discussion Section */}
            <section className="space-y-6 pt-4">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" /> Trainer Discussion & Feedback ({comments.length})
                </h3>
              </div>

              {/* Comment Form */}
              <form onSubmit={handleCommentSubmit} className="p-4 rounded-xl bg-background border space-y-3">
                <h4 className="text-xs font-bold text-foreground">Ask a question or share a evaluation tip</h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Input
                    placeholder="Your name or AI handle"
                    value={authorName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAuthorName(e.target.value)}
                    className="text-xs h-8"
                    required
                  />
                </div>
                <Textarea
                  placeholder="Share how you applied these rules or ask for clarification..."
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

              {/* Comments Stream */}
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

          {/* Right Sidebar Specs */}
          <aside className="lg:col-span-1 space-y-4">
            <div className="sticky top-20 space-y-4">

              {/* Specification Card */}
              <div className="p-4 rounded-xl bg-background border space-y-3">
                <h4 className="font-bold text-xs text-foreground">Playbook Overview</h4>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between py-1 border-b">
                    <span className="text-muted-foreground">Difficulty Level</span>
                    <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0', guide.levelBadgeColor)}>
                      {guide.level}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between py-1 border-b">
                    <span className="text-muted-foreground">Prerequisite</span>
                    <span className="font-medium text-foreground text-right">{guide.prerequisite}</span>
                  </div>

                  <div className="flex items-center justify-between py-1 border-b">
                    <span className="text-muted-foreground">Target Badge</span>
                    <span className="font-bold text-primary text-right">{guide.targetBadge}</span>
                  </div>

                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Est. Completion</span>
                    <span className="font-medium text-foreground">{guide.readTime} mins</span>
                  </div>
                </div>
              </div>

              {/* Interaction Actions */}
              <div className="p-4 rounded-xl bg-background border space-y-3">
                <h4 className="font-bold text-xs text-foreground">Actions</h4>

                <Button
                  onClick={handleLike}
                  variant={isLiked ? "default" : "outline"}
                  className="w-full text-xs gap-2 h-9"
                >
                  <ThumbsUp className={cn("h-3.5 w-3.5", isLiked && "fill-current")} />
                  {isLiked ? 'Marked Helpful' : 'Helpful Playbook'} ({likesCount})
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

              {/* Related Playbooks */}
              {relatedGuides.length > 0 && (
                <div className="p-4 rounded-xl bg-background border space-y-3">
                  <h4 className="font-bold text-xs text-foreground flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-500" /> Related Playbooks
                  </h4>
                  <div className="space-y-2">
                    {relatedGuides.map((rg) => (
                      <Link
                        key={rg.id}
                        href={`/guides/${rg.slug}`}
                        className="block p-2.5 rounded-lg hover:bg-muted/40 transition-colors group space-y-1 border border-transparent hover:border-border"
                      >
                        <div className="font-semibold text-xs group-hover:text-primary transition-colors line-clamp-2">
                          {rg.title}
                        </div>
                        <div className="text-[10px] text-muted-foreground flex items-center gap-2">
                          <span>{rg.level}</span>
                          <span>•</span>
                          <span>{rg.readTime} min</span>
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

// =============================================
// ✅ EXPORT WITH ERROR BOUNDARY
// =============================================

export default function GuideDetailPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Guide detail page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <GuideDetailContent />
    </ErrorBoundary>
  );
}