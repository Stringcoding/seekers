'use client';

import { useState } from 'react';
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
  Briefcase
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils/cn';

// Mock Blog Database
const ALL_BLOG_POSTS = [
  {
    id: '1',
    title: 'How to Land Your First AI Training & Model Evaluation Role in 2026',
    slug: 'how-to-land-your-first-ai-training-job',
    excerpt: 'Discover the essential skills, rubric methodologies, and benchmark standards required to pass AI evaluation assessments and land high-paying AI annotation contracts.',
    content: `
      <p>Breaking into frontier model training and RLHF alignment doesn't require a CS PhD, but it does require extreme precision, critical reasoning, and a deep understanding of model error taxonomies.</p>

      <div class="my-6 p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary-foreground font-medium text-sm flex items-start gap-3">
        <span class="text-primary mt-0.5"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></span>
        <div>
          <strong class="text-foreground block font-bold mb-0.5">Key Industry Shift (2026):</strong>
          AI labs have shifted from generic text labeling to multi-turn logic auditing, code completion evaluation, and adversarial stress testing.
        </div>
      </div>

      <h2 class="text-xl font-bold tracking-tight text-foreground mt-8 mb-3">1. Master the Core Evaluation Rubrics</h2>
      <p>Before applying to AI evaluation contracts on platforms like AI Seeker, familiarize yourself with standard RLHF metrics:</p>
      <ul class="list-disc pl-5 space-y-2 text-muted-foreground my-4">
        <li><strong>Truthfulness & Factuality:</strong> Verifying inline citations and cross-checking hallucinated statistics.</li>
        <li><strong>Chain-of-Thought (CoT) Logic:</strong> Auditing step-by-step reasoning errors in mathematical or multi-step logic prompts.</li>
        <li><strong>Constraint Adherence:</strong> Checking whether the model honored strict negative constraints (e.g., "do not use letter e").</li>
      </ul>

      <h2 class="text-xl font-bold tracking-tight text-foreground mt-8 mb-3">2. Complete Verified Skill Sandboxes</h2>
      <p>Employers on AI Seeker prioritize candidates with verified assessment badges. Spend time completing foundational labs in the AI Academy to demonstrate proof of skill upfront.</p>

      <h2 class="text-xl font-bold tracking-tight text-foreground mt-8 mb-3">3. Craft High-Signal Feedback Rubrics</h2>
      <p>When grading model completions, your written justification is as important as your rating score. Always format justifications using the <code>Observation -> Evidence -> Correction</code> framework.</p>
    `,
    author: 'Dr. Sarah Chen',
    authorAvatar: 'SC',
    authorRole: 'Head of AI Alignment Studies',
    authorBio: 'Former DeepMind researcher specializing in RLHF evaluation, prompt safety, and model alignment strategies.',
    category: 'Career Guide',
    tags: ['Career', 'AI Training', 'RLHF', 'Job Search'],
    readTime: 6,
    views: 3420,
    likes: 412,
    commentsCount: 3,
    date: 'Feb 12, 2026',
    isPopular: true,
    isNew: false,
  },
  {
    id: '2',
    title: 'The Ultimate Guide to Adversarial Prompt Engineering & Red Teaming',
    slug: 'ultimate-guide-prompt-engineering-2025',
    excerpt: 'Master prompt injection mechanics, jailbreak taxonomy, and multi-turn adversarial stress testing for multimodal AI models.',
    content: `
      <p>Adversarial red teaming is one of the fastest-growing specializations in AI evaluation. Learn how to stress-test model guardrails ethically and document safety vulnerabilities.</p>
    `,
    author: 'Alex Johnson',
    authorAvatar: 'AJ',
    authorRole: 'Principal Red Teaming Specialist',
    authorBio: 'Ex-OpenAI safety researcher with expertise in prompt security and model guardrail testing.',
    category: 'Technical',
    tags: ['Prompt Engineering', 'Red Teaming', 'Safety'],
    readTime: 10,
    views: 6180,
    likes: 689,
    commentsCount: 5,
    date: 'Jan 28, 2026',
    isPopular: true,
    isNew: false,
  }
];

// Mock Comments Data
const INITIAL_COMMENTS = [
  {
    id: '1',
    author: 'Marcus Vance',
    authorAvatar: 'MV',
    date: '2 hours ago',
    content: 'The Observation -> Evidence -> Correction framework mentioned in section 3 instantly improved my evaluation score on my last qualification test. Excellent advice!',
    likes: 14,
  },
  {
    id: '2',
    author: 'Elena Rostova',
    authorAvatar: 'ER',
    date: '1 day ago',
    content: 'Are there specific sandbox courses on AI Seeker you recommend starting with for someone focused on logical reasoning evaluation?',
    likes: 6,
  },
];

export default function BlogPostPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params.slug || params['post-slug']) as string;

  // Find Post
  const post = ALL_BLOG_POSTS.find(p => p.slug === slug) || ALL_BLOG_POSTS[0];
  const relatedPosts = ALL_BLOG_POSTS.filter(p => p.id !== post.id);

  // States
  const [likesCount, setLikesCount] = useState(post.likes);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Comment Form States
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [commentText, setCommentText] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const handleLike = () => {
    if (isLiked) {
      setLikesCount(prev => prev - 1);
      setIsLiked(false);
    } else {
      setLikesCount(prev => prev + 1);
      setIsLiked(true);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !authorName.trim()) return;

    setIsSubmittingComment(true);
    setTimeout(() => {
      const newCommentObj = {
        id: Date.now().toString(),
        author: authorName,
        authorAvatar: authorName.slice(0, 2).toUpperCase(),
        date: 'Just now',
        content: commentText,
        likes: 0,
      };
      setComments([newCommentObj, ...comments]);
      setCommentText('');
      setIsSubmittingComment(false);
    }, 1000);
  };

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
                  <MessageSquare className="h-4 w-4 text-primary" /> Community Discussion ({comments.length})
                </h3>
              </div>

              {/* Add Comment Form */}
              <form onSubmit={handleCommentSubmit} className="p-4 rounded-xl bg-background border space-y-3">
                <h4 className="text-xs font-bold text-foreground">Leave a response</h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Input
                    placeholder="Your name"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="text-xs h-8"
                    required
                  />
                </div>
                <Textarea
                  placeholder="Share your perspective or ask a question about this article..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={3}
                  className="text-xs min-h-[70px]"
                  required
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" className="text-xs gap-1.5 h-8" disabled={isSubmittingComment}>
                    {isSubmittingComment ? 'Posting...' : <><Send className="h-3 w-3" /> Post Comment</>}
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
                    onClick={() => setIsSaved(!isSaved)}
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