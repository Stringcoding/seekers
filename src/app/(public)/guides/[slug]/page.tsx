'use client';

import { useState } from 'react';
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
  FileCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils/cn';

// Mock Guides & Playbooks Database
const ALL_GUIDES = [
  {
    id: '1',
    title: 'Chain-of-Thought Logic Auditing: Step-by-Step Mathematical & Code Verification',
    slug: 'getting-started-ai-training-beginners-guide',
    excerpt: 'Master step-level error taxonomies, logical fallacy detection, and justification frameworks required to pass AI Seeker CoT evaluation sandboxes.',
    content: `
      <p>Frontier language models regularly produce correct final answers despite incorrect intermediate reasoning—a phenomenon known as <em>spurious alignment</em>. As an AI Seeker evaluator, your job is to audit every single link in the reasoning chain.</p>

      <div class="my-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-foreground font-medium text-xs sm:text-sm flex items-start gap-3">
        <span class="text-amber-500 mt-0.5"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></span>
        <div>
          <strong class="text-foreground block font-bold mb-0.5">Critical Evaluation Rule:</strong>
          Never grade an output based solely on the final line or answer block. A single step containing false premises or flawed algebra invalidates the entire chain-of-thought completion.
        </div>
      </div>

      <h2 class="text-lg sm:text-xl font-bold tracking-tight text-foreground mt-8 mb-3">Step 1: Categorize the Error Taxonomy</h2>
      <p>Before writing your evaluation feedback, identify which error class applies to the model's intermediate output:</p>
      
      <ul class="list-disc pl-5 space-y-2 text-muted-foreground my-4 text-xs sm:text-sm">
        <li><strong>Premise Error:</strong> The model assumes a false fact or unstated variable condition at Step 1.</li>
        <li><strong>Arithmetic Drift:</strong> Correct logic structure, but basic computation fails midway through derivation.</li>
        <li><strong>Hallucinated API / Method:</strong> In coding tasks, invoking non-existent methods or deprecated parameters.</li>
        <li><strong>Negative Constraint Violation:</strong> Failure to respect negative system prompt constraints (e.g., "do not import external libraries").</li>
      </ul>

      <h2 class="text-lg sm:text-xl font-bold tracking-tight text-foreground mt-8 mb-3">Step 2: Apply the Justification Standard</h2>
      <p>When recording a model bug on AI Seeker, format your written feedback using the standard 3-part justification template:</p>

      <div class="my-4 p-4 rounded-xl bg-muted/50 border font-mono text-xs space-y-2">
        <div class="text-primary font-bold">[OBSERVATION] Step 3 states: "3x + 12 = 27, therefore 3x = 12"</div>
        <div class="text-muted-foreground">[EVIDENCE] Subtracting 12 from 27 yields 15, not 12.</div>
        <div class="text-emerald-500 font-bold">[CORRECTION] Step 3 should read: "3x = 15, therefore x = 5"</div>
      </div>

      <h2 class="text-lg sm:text-xl font-bold tracking-tight text-foreground mt-8 mb-3">Step 3: Submit to Sandbox & Benchmark</h2>
      <p>Once you complete this playbook, head over to the AI Seeker Academy to attempt the live CoT Logic Evaluation Assessment and earn your verified credential.</p>
    `,
    author: 'Dr. Sarah Chen',
    authorAvatar: 'SC',
    authorRole: 'Principal RLHF Researcher',
    authorBio: 'Specializes in CoT logical correctness, math reasoning benchmarks, and prompt evaluation frameworks.',
    category: 'Model Evaluation',
    level: 'Intermediate',
    levelBadgeColor: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    tags: ['Chain of Thought', 'Logic Auditing', 'Math AI', 'RLHF', 'Code Alignment'],
    readTime: 10,
    views: 4820,
    likes: 512,
    commentsCount: 2,
    date: 'Feb 18, 2026',
    isFeatured: true,
    isPopular: true,
    isNew: false,
    stepsCount: 3,
    prerequisite: 'Foundational RLHF Guidelines',
    targetBadge: 'CoT Math & Logic Auditor',
  },
  {
    id: '2',
    title: 'Adversarial Red-Teaming: Multi-Turn Jailbreak Taxonomy & Defense',
    slug: 'mastering-prompt-engineering-advanced-techniques',
    excerpt: 'Learn ethical prompt injection, multi-turn roleplay escalation, and multimodal guardrail stress testing.',
    content: `<p>Detailed guide on stress testing model safety guardrails...</p>`,
    author: 'Alex Johnson',
    authorAvatar: 'AJ',
    authorRole: 'Head of Safety Testing',
    authorBio: 'Expert in adversarial testing and LLM safety red-teaming.',
    category: 'Safety & Red Teaming',
    level: 'Advanced',
    levelBadgeColor: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    tags: ['Red Teaming', 'Jailbreaks', 'Prompt Security'],
    readTime: 14,
    views: 3120,
    likes: 389,
    commentsCount: 1,
    date: 'Feb 05, 2026',
    isFeatured: false,
    isPopular: true,
    isNew: true,
    stepsCount: 4,
    prerequisite: 'Basic Prompt Safety',
    targetBadge: 'Adversarial Red Teamer',
  },
];

// Mock Comments Data
const INITIAL_COMMENTS = [
  {
    id: '1',
    author: 'Marcus Vance',
    authorAvatar: 'MV',
    date: '1 day ago',
    content: 'The Observation → Evidence → Correction template made my evaluation submission score jump from 78% to 96% in the qualification test. Extremely high-signal guide!',
    likes: 18,
  },
  {
    id: '2',
    author: 'Elena Rostova',
    authorAvatar: 'ER',
    date: '3 days ago',
    content: 'Does this error taxonomy apply to multi-modal visual reasoning tasks as well?',
    likes: 5,
  },
];

export default function GuideDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params.slug || params['guide-slug']) as string;

  // Find Guide
  const guide = ALL_GUIDES.find(g => g.slug === slug) || ALL_GUIDES[0];
  const relatedGuides = ALL_GUIDES.filter(g => g.id !== guide.id);

  // States
  const [likesCount, setLikesCount] = useState(guide.likes);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Interactive Step Checklist State
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  // Comment Form States
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [commentText, setCommentText] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const toggleStep = (stepNumber: number) => {
    if (completedSteps.includes(stepNumber)) {
      setCompletedSteps(completedSteps.filter(s => s !== stepNumber));
    } else {
      setCompletedSteps([...completedSteps, stepNumber]);
    }
  };

  const progressPercentage = Math.round((completedSteps.length / guide.stepsCount) * 100);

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
      const newComment = {
        id: Date.now().toString(),
        author: authorName,
        authorAvatar: authorName.slice(0, 2).toUpperCase(),
        date: 'Just now',
        content: commentText,
        likes: 0,
      };
      setComments([newComment, ...comments]);
      setCommentText('');
      setIsSubmittingComment(false);
    }, 800);
  };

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
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="text-xs h-8"
                    required
                  />
                </div>
                <Textarea
                  placeholder="Share how you applied these rules or ask for clarification..."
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
                    onClick={() => setIsSaved(!isSaved)}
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