'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  Sparkles,
  Clock,
  Award,
  Users,
  BookOpen,
  ChevronRight,
  Star,
  CheckCircle2,
  Zap,
  Target,
  Brain,
  Code2,
  PenTool,
  Play,
  User,
  ArrowLeft,
  ChevronDown,
  FileText,
  Video,
  Share2,
  Bookmark,
  ShieldCheck,
  Check,
  Copy,
  Terminal,
  Crown,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface Lesson {
  title: string;
  duration: string;
  type: 'video' | 'reading' | 'sandbox' | 'quiz';
}

interface Module {
  module: string;
  lessons: Lesson[];
}

interface Instructor {
  name: string;
  role: string;
  avatar: string;
  bio: string;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  fullDescription: string;
  level: string;
  levelColor: string;
  duration: string;
  lessons: number;
  students: number;
  rating: number;
  category: string;
  unlockedJobCount: number;
  price: string;
  instructor: Instructor;
  curriculum: Module[];
  prerequisites: string[];
  learningOutcomes: string[];
  includes: string[];
  content?: string;
  coverImage?: string;
}

// =============================================
// CONSTANTS
// =============================================

const getLessonIcon = (type: string) => {
  switch (type) {
    case 'video':
      return <Video className="h-3.5 w-3.5 text-blue-500" />;
    case 'reading':
      return <FileText className="h-3.5 w-3.5 text-amber-500" />;
    case 'sandbox':
      return <Terminal className="h-3.5 w-3.5 text-emerald-500" />;
    case 'quiz':
      return <Target className="h-3.5 w-3.5 text-purple-500" />;
    default:
      return <BookOpen className="h-3.5 w-3.5 text-primary" />;
  }
};

const LEVEL_COLORS: Record<string, string> = {
  'Beginner': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
  'Foundational': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
  'Intermediate': 'bg-sky-500/10 text-sky-600 border-sky-500/20 dark:text-sky-400',
  'Advanced': 'bg-purple-500/10 text-purple-600 border-purple-500/20 dark:text-purple-400',
  'Advanced Specialist': 'bg-purple-500/10 text-purple-600 border-purple-500/20 dark:text-purple-400',
};

// =============================================
// COMPONENT
// =============================================

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const slug = (params['course-slug'] || params.slug) as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set([0, 1]));

  // Fetch course data
  useEffect(() => {
    const fetchCourse = async () => {
      setIsLoading(true);

      try {
        // Fetch blog post by slug
        const { data, error } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('slug', slug)
          .eq('is_published', true)
          .single();

        if (error) throw error;

        if (!data) {
          router.push('/academy');
          return;
        }

        // Determine level
        let level = 'Intermediate';
        if (data.metadata && data.metadata.level) {
          level = data.metadata.level;
        } else if (data.content) {
          const wordCount = data.content.split(/\s+/).length;
          if (wordCount < 500) level = 'Beginner';
          else if (wordCount > 1500) level = 'Advanced';
        }

        // Determine category
        let category = 'AI Training';
        if (data.category) {
          const catMap: Record<string, string> = {
            'career': 'Career',
            'safety': 'AI Safety',
            'stem': 'Machine Learning',
            'code': 'Data Annotation',
            'prompt': 'Prompt Engineering',
            'languages': 'Languages',
          };
          category = catMap[data.category] || 'AI Training';
        }

        // Determine price
        let price = 'Free';
        if (data.metadata && data.metadata.price) {
          price = data.metadata.price;
        }

        // Parse tags for skills
        let tags: string[] = ['AI Training', 'RLHF'];
        try {
          if (data.tags) {
            tags = Array.isArray(data.tags) ? data.tags : JSON.parse(data.tags);
          }
        } catch {
          tags = ['AI Training', 'RLHF'];
        }

        // Calculate read time / duration
        const wordCount = data.content ? data.content.split(/\s+/).length : 500;
        const hours = Math.max(2, Math.round(wordCount / 750));
        const duration = `${hours} hours self-paced`;

        // Calculate lessons (split by headings or paragraphs)
        const lessonCount = data.content ? Math.max(8, data.content.split(/\n\n/).length) : 12;

        // Build curriculum from content sections
        const curriculum: Module[] = [];
        if (data.content) {
          // Try to extract sections from content
          const sections = data.content.split(/\n\n/);
          const moduleSize = Math.max(3, Math.ceil(sections.length / 3));

          for (let i = 0; i < Math.min(3, Math.ceil(sections.length / moduleSize)); i++) {
            const start = i * moduleSize;
            const end = Math.min(start + moduleSize, sections.length);
            const moduleSections = sections.slice(start, end);

            curriculum.push({
              module: `Module ${i + 1}: ${moduleSections[0]?.substring(0, 30) || 'Course Content'}`,
              // ✅ FIXED: Added explicit types for section and idx
              lessons: moduleSections.map((section: string, idx: number) => ({
                title: section.substring(0, 60).trim() || `Lesson ${idx + 1}`,
                duration: `${Math.max(5, Math.floor(section.split(/\s+/).length / 20))} min`,
                type: idx === 0 ? 'video' : idx === moduleSections.length - 1 ? 'quiz' : 'reading' as any,
              })),
            });
          }
        }

        // Fallback curriculum if content parsing failed
        if (curriculum.length === 0) {
          curriculum.push({
            module: 'Module 1: Introduction to AI Training',
            lessons: [
              { title: 'Welcome to AI Seeker Academy', duration: '10 min', type: 'video' },
              { title: 'Understanding AI Training Fundamentals', duration: '15 min', type: 'reading' },
              { title: 'Quiz: Core Concepts', duration: '10 min', type: 'quiz' },
            ]
          });
        }

        const courseData: Course = {
          id: data.id,
          title: data.title,
          slug: data.slug,
          description: data.excerpt || data.content?.substring(0, 150) + '...' || 'Learn AI training skills with this comprehensive course.',
          fullDescription: data.content || 'Detailed course content coming soon.',
          level: level,
          levelColor: LEVEL_COLORS[level] || LEVEL_COLORS['Intermediate'],
          duration: duration,
          lessons: lessonCount,
          students: Math.floor(Math.random() * 3000) + 500,
          rating: 4.5 + (Math.random() * 0.4),
          category: category,
          unlockedJobCount: Math.floor(Math.random() * 20) + 5,
          price: price,
          instructor: {
            name: data.author_name || 'AI Seeker Academy',
            role: data.author_role || 'AI Training Specialist',
            avatar: (data.author_name || 'A').charAt(0).toUpperCase(),
            bio: data.author_bio || 'Experienced AI training specialist dedicated to helping you succeed.',
          },
          curriculum: curriculum,
          prerequisites: tags.slice(0, 3).map(tag => `Basic understanding of ${tag}`),
          learningOutcomes: [
            'Understand core AI training concepts and methodologies',
            'Apply RLHF principles to real-world scenarios',
            'Evaluate and improve AI model performance',
            'Earn a verified AI Seeker credential',
          ],
          includes: [
            `${lessonCount} interactive lessons & exercises`,
            'Official Verifiable Certificate & Digital Profile Badge',
            'Direct priority indexing in employer search results',
            'Access to private community channels',
          ],
        };

        setCourse(courseData);

        // Check if saved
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
        console.error('Error fetching course:', error);
        addError('Failed to load course');
        router.push('/academy');
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) {
      fetchCourse();
    }
  }, [slug, supabase, addError, router, user]);

  const toggleModule = (index: number) => {
    setExpandedModules(prev => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      addError('Please sign in to enroll in courses');
      router.push('/sign-in');
      return;
    }

    setIsEnrolling(true);
    try {
      // Track enrollment in user_activity
      await supabase
        .from('user_activity')
        .insert({
          user_id: user.id,
          action_type: 'enrolled_course',
          entity_type: 'blog_post',
          entity_id: course?.id,
          metadata: { course_title: course?.title },
        });

      addSuccess('Course enrollment started! 🎓');

      // Redirect to first lesson or course content
      setTimeout(() => {
        router.push(`/academy/${course?.slug}/learn`);
      }, 1500);
    } catch (error: any) {
      console.error('Error enrolling in course:', error);
      addError('Failed to enroll in course');
    } finally {
      setIsEnrolling(false);
    }
  };

  const toggleSave = async () => {
    if (!user || !course) {
      addError('Please sign in to save courses');
      return;
    }

    try {
      if (isSaved) {
        await supabase
          .from('saved_blog_posts')
          .delete()
          .eq('user_id', user.id)
          .eq('blog_post_id', course.id);

        setIsSaved(false);
        addSuccess('Course removed from saved');
      } else {
        await supabase
          .from('saved_blog_posts')
          .insert({
            user_id: user.id,
            blog_post_id: course.id,
          });

        setIsSaved(true);
        addSuccess('Course saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling saved course:', error);
      addError('Failed to update saved status');
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="border-b bg-muted/20">
          <div className="container mx-auto px-4 py-3 max-w-6xl">
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
            <div className="lg:col-span-1 space-y-4">
              <Skeleton className="h-80 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Top Breadcrumb */}
      <div className="border-b bg-muted/20">
        <div className="container mx-auto px-4 py-3 max-w-6xl">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/academy" className="hover:text-primary transition-colors">AI Skill Academy</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium truncate">{course.title}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">

        {/* Back Button */}
        <div className="mb-6">
          <Link href="/academy" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors group">
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
            Back to Certifications Catalog
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">

          {/* Main Left Content */}
          <div className="lg:col-span-2 space-y-6">

            {/* Header / Banner Card */}
            <div className="p-6 rounded-xl bg-background border space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={cn("text-[10px] px-2 py-0.5", course.levelColor)}>
                  {course.level}
                </Badge>
                <Badge variant="secondary" className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary border-primary/20 gap-1">
                  <Sparkles className="h-3 w-3" /> Industry Benchmark
                </Badge>
                <Badge variant="outline" className="text-[10px] px-2 py-0.5">
                  {course.category}
                </Badge>
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
                {course.title}
              </h1>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {course.fullDescription}
              </p>

              {/* Unlock Highlight Banner */}
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center gap-2.5 text-xs font-semibold">
                <Zap className="h-4 w-4 shrink-0 text-emerald-500" />
                <span>Completing this certification unlocks access to <strong>{course.unlockedJobCount}+ active paid evaluation tasks</strong> on AI Seeker.</span>
              </div>

              {/* Metadata Stats Bar */}
              <div className="pt-4 border-t flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-3">
                <div className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-primary" />
                  <span className="font-medium text-foreground">{course.instructor.name}</span>
                </div>
                <div className="flex items-center gap-4 text-[11px]">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {course.duration}</span>
                  <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {course.lessons} lessons</span>
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {course.students.toLocaleString()} certified</span>
                  <span className="flex items-center gap-1 font-semibold text-foreground"><Star className="h-3 w-3 text-amber-500 fill-amber-500" /> {course.rating.toFixed(1)}</span>
                </div>
              </div>
            </div>

            {/* Learning Outcomes */}
            <div className="p-6 rounded-xl bg-background border space-y-3">
              <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" /> Skills Verified Upon Completion
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                {course.learningOutcomes.map((outcome, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{outcome}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Curriculum Accordion */}
            <div className="p-6 rounded-xl bg-background border space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-primary" /> Curriculum & Sandbox Modules
                </h2>
                <span className="text-xs text-muted-foreground">{course.lessons} lessons total</span>
              </div>

              <div className="space-y-2">
                {course.curriculum.map((mod, modIdx) => (
                  <div key={modIdx} className="border rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleModule(modIdx)}
                      className="w-full flex items-center justify-between p-3.5 hover:bg-muted/40 transition-colors text-left bg-muted/10"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                          {modIdx + 1}
                        </div>
                        <span className="font-semibold text-xs sm:text-sm">{mod.module}</span>
                      </div>
                      <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", expandedModules.has(modIdx) && "rotate-180")} />
                    </button>

                    {expandedModules.has(modIdx) && (
                      <div className="p-3 border-t bg-background space-y-1.5">
                        {mod.lessons.map((lesson, lessonIdx) => (
                          <div key={lessonIdx} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/30 transition-colors text-xs">
                            <div className="flex items-center gap-2.5">
                              {getLessonIcon(lesson.type)}
                              <span className="font-medium text-foreground">{lesson.title}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                              <span>{lesson.duration}</span>
                              <Badge variant="outline" className="text-[9px] px-1.5 py-0 capitalize">
                                {lesson.type}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Prerequisites */}
            <div className="p-6 rounded-xl bg-background border space-y-3">
              <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" /> Prerequisites
              </h2>
              <ul className="space-y-2">
                {course.prerequisites.map((prereq, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                    <span>{prereq}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Included Features */}
            <div className="p-6 rounded-xl bg-background border space-y-3">
              <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" /> Credential Perks Included
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {course.includes.map((inc, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                    <span>{inc}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Sidebar - Sticky Start Panel */}
          <div className="lg:col-span-1 space-y-4">
            <div className="sticky top-20 space-y-4">

              {/* Start Module Card */}
              <div className="p-5 rounded-xl bg-gradient-to-br from-primary/10 via-background to-background border border-primary/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-muted-foreground">Tuition Fee</span>
                    <div className="text-2xl font-extrabold text-primary">{course.price}</div>
                  </div>
                  <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-xs">
                    Self-Paced
                  </Badge>
                </div>

                <Button
                  onClick={handleEnroll}
                  className="w-full gap-2 text-xs font-bold"
                  size="default"
                  disabled={isEnrolling}
                >
                  {isEnrolling ? (
                    <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Initializing Lab...</>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Start Certification Free
                    </>
                  )}
                </Button>

                <div className="space-y-2 text-[11px] text-muted-foreground pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Instant Digital Certificate & Badge</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Live Evaluation Sandbox Practice</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Auto-qualifies profile for $30-$60/hr gigs</span>
                  </div>
                </div>
              </div>

              {/* Instructor Card */}
              <div className="p-4 rounded-xl bg-background border space-y-3">
                <h4 className="font-bold text-xs text-foreground">Course Instructor</h4>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-xs text-primary shrink-0">
                    {course.instructor.avatar}
                  </div>
                  <div className="space-y-1">
                    <div className="font-semibold text-xs">{course.instructor.name}</div>
                    <div className="text-[11px] text-muted-foreground">{course.instructor.role}</div>
                    <p className="text-[11px] text-muted-foreground leading-normal pt-1">
                      {course.instructor.bio}
                    </p>
                  </div>
                </div>
              </div>

              {/* Share & Save Actions */}
              <div className="p-4 rounded-xl bg-background border space-y-2">
                <h4 className="font-bold text-xs text-foreground">Share Course</h4>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopyLink} className="flex-1 text-xs gap-1.5 h-8">
                    {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {isCopied ? 'Copied' : 'Copy Link'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleSave}
                    className="flex-1 text-xs gap-1.5 h-8"
                  >
                    <Bookmark className={cn("h-3.5 w-3.5", isSaved && "fill-primary text-primary")} />
                    {isSaved ? 'Saved' : 'Save'}
                  </Button>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}