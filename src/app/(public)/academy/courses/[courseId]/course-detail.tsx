// src/app/(public)/academy/courses/[courseId]/course-detail.tsx
//
// CLIENT COMPONENT.
//
// Receives course, modules, initialEnrollment as props.
// Only fetches user-specific data: reviews (public but nice to lazy-load),
// and re-verifies enrollment on user change.

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaTwitter, FaLinkedin } from 'react-icons/fa';
import {
  GraduationCap,
  Clock,
  Award,
  Users,
  BookOpen,
  Star,
  CheckCircle2,
  Play,
  Lock,
  Share2,
  ChevronLeft,
  ChevronRight,
  Target,
  Zap,
  ArrowRight,
  FileCheck,
  Mail,
  Copy,
  Check,
  Info,
  Sparkles,
  Crown,
  BarChart3,
  Briefcase,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// 🟢 GA4 IMPORT
import { trackEvent } from '@/lib/analytics/track';

import type { Course, Module, Enrollment, Review, Lesson } from './types';

// ============================================================
// CONSTANTS
// ============================================================

const DIFFICULTY_CONFIG = {
  beginner: {
    label: 'Beginner',
    emoji: '🌱',
    color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  },
  intermediate: {
    label: 'Intermediate',
    emoji: '🌿',
    color: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  },
  advanced: {
    label: 'Advanced',
    emoji: '🚀',
    color: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
  },
  expert: {
    label: 'Expert',
    emoji: '🏆',
    color: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  },
};

// ============================================================
// HELPERS
// ============================================================

const formatCurrency = (amount: number, currency = 'USD'): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
};

const formatDuration = (minutes: number) => {
  if (!minutes) return '0 min';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
};

const getInitials = (name: string) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const getTimeAgo = (dateString: string) => {
  const diff = Date.now() - new Date(dateString).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
};

// ============================================================
// PROPS
// ============================================================

interface CourseDetailProps {
  course: Course;
  modules: Module[];
  initialEnrollment: Enrollment | null;
  isAuthenticated: boolean;
}

// ============================================================
// COMPONENT
// ============================================================

export default function CourseDetail({
  course,
  modules,
  initialEnrollment,
  isAuthenticated,
}: CourseDetailProps) {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, loading: authLoading } = useAuth();

  const supabase = useMemo(() => createClient(), []);

  const [enrollment, setEnrollment] = useState<Enrollment | null>(initialEnrollment);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    () => new Set(initialEnrollment ? modules.map((m) => m.id) : modules[0] ? [modules[0].id] : []),
  );
  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'curriculum' | 'reviews'>('overview');

  const slug = course.slug;

  // ----------------------------------------------------------
  // FETCH REVIEWS (lazy, public)
  // ----------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { data, error } = await supabase
        .from('company_reviews')
        .select(`
          *,
          profiles!inner ( full_name, avatar_url )
        `)
        .eq('course_id', course.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (!error && data && !cancelled) {
        setReviews(
          data.map((r: any) => ({
            ...r,
            user: r.profiles,
          })),
        );
      }
    })();

    return () => { cancelled = true; };
  }, [course.id, supabase]);

  // ----------------------------------------------------------
  // RE-CHECK ENROLLMENT (WAITS FOR AUTH TO LOAD)
  // ----------------------------------------------------------
  useEffect(() => {
    if (authLoading) return; // <--- CRITICAL FIX: Wait for auth to resolve
    if (!user || enrollment) return;

    let cancelled = false;

    (async () => {
      const { data } = await supabase
        .from('academy_course_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .eq('course_id', course.id)
        .maybeSingle();

      if (!cancelled && data) {
        setEnrollment(data);
        setExpandedModules(new Set(modules.map((m) => m.id)));
      }
    })();

    return () => { cancelled = true; };
  }, [user, enrollment, course.id, modules, supabase, authLoading]);

  // ----------------------------------------------------------
  // COMPUTED
  // ----------------------------------------------------------
  const totalLessons = modules.reduce((t, m) => t + m.lessons.length, 0);
  const totalDuration = modules.reduce(
    (t, m) => t + m.lessons.reduce((s, l) => s + (l.duration || 0), 0),
    0,
  );
  const completedLessons = modules.reduce(
    (t, m) => t + m.lessons.filter((l) => l.progress?.is_completed).length,
    0,
  );
  const overallProgress =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const difficulty = DIFFICULTY_CONFIG[course.difficulty] ?? DIFFICULTY_CONFIG.beginner;

  // ----------------------------------------------------------
  // ACTIONS
  // ----------------------------------------------------------
  const toggleModule = (id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setExpandedModules(new Set(modules.map((m) => m.id)));
  const collapseAll = () => setExpandedModules(new Set());

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      addSuccess('Course link copied to clipboard');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      addError('Unable to copy course link');
    }
  };

  const shareOnPlatform = (platform: string) => {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(course.title);
    const description = encodeURIComponent(course.short_description || '');

    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      email: `mailto:?subject=${title}&body=${title}%0A%0A${description}%0A%0A${url}`,
    };

    if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'width=600,height=500');
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      addError('Please sign in to enroll');
      router.push(`/sign-in?redirect=/academy/courses/${slug}`);
      return;
    }

    if (enrollment) {
      const nextLessonId =
        enrollment.current_lesson_id ||
        modules[0]?.lessons[0]?.id;

      if (nextLessonId) {
        router.push(`/academy/courses/${slug}/lesson/${nextLessonId}`);
      }
      return;
    }

    if (!course.is_free && course.price > 0) {
      setShowEnrollDialog(true);
      return;
    }

    setIsEnrolling(true);

    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 90);

      const { data, error } = await supabase
        .from('academy_course_enrollments')
        .insert({
          user_id: user.id,
          course_id: course.id,
          status: 'active',
          progress: 0,
          enrolled_at: new Date().toISOString(),
          expires_at: expiresAt.toISOString(),
          payment_status: 'paid',
          amount_paid: 0,
        })
        .select()
        .single();

      if (error) throw error;

      trackEvent('enrollment_success', {
        course_id: course.id,
        course_title: course.title,
        course_price: course.price,
        is_free: course.is_free,
      });

      setEnrollment(data);
      addSuccess(`Successfully enrolled in "${course.title}"!`);

      const firstLessonId = modules[0]?.lessons[0]?.id;
      if (firstLessonId) {
        router.push(`/academy/courses/${slug}/lesson/${firstLessonId}`);
      }
    } catch (err) {
      console.error('Enrollment error:', err);
      addError('Failed to enroll in course');
    } finally {
      setIsEnrolling(false);
    }
  };

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------
  return (
    <div className="min-h-screen bg-background">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-primary/5 blur-[130px]" />
        <div className="absolute right-0 top-1/3 h-[350px] w-[350px] rounded-full bg-blue-500/5 blur-[100px]" />
        <div className="absolute bottom-0 left-0 h-[350px] w-[350px] rounded-full bg-purple-500/5 blur-[100px]" />
      </div>

      {/* Top nav */}
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link href="/academy/courses">
            <Button variant="ghost" className="-ml-3 gap-2 rounded-xl text-muted-foreground">
              <ChevronLeft className="h-4 w-4" />
              Courses
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={copyLink} className="rounded-xl">
              {copied ? <Check className="mr-2 h-4 w-4 text-emerald-500" /> : <Copy className="mr-2 h-4 w-4" />}
              {copied ? 'Copied' : 'Share'}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="rounded-xl px-3">
                  <Share2 className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Share Course</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => shareOnPlatform('twitter')}>
                  <FaTwitter className="mr-2 h-4 w-4 text-sky-500" /> X / Twitter
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => shareOnPlatform('linkedin')}>
                  <FaLinkedin className="mr-2 h-4 w-4 text-blue-600" /> LinkedIn
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => shareOnPlatform('email')}>
                  <Mail className="mr-2 h-4 w-4" /> Email
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* HERO */}
      <section className="relative mt-3 overflow-hidden border-y border-border/40 bg-gradient-to-b from-primary/[0.06] via-background to-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_390px]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="rounded-full border-border/50 bg-background/60 px-3 py-1">
                  {course.category || 'AI Training'}
                </Badge>
                <Badge variant="outline" className={cn('rounded-full border px-3 py-1', difficulty.color)}>
                  {difficulty.emoji} {difficulty.label}
                </Badge>
                {course.is_featured && (
                  <Badge className="rounded-full border-0 bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 text-white">
                    <Star className="mr-1 h-3 w-3 fill-white" /> Featured
                  </Badge>
                )}
                {!course.is_free && course.price > 0 && (
                  <Badge variant="outline" className="rounded-full border-primary/20 bg-primary/5 text-primary">
                    Premium
                  </Badge>
                )}
              </div>

              <h1 className="mt-5 max-w-4xl text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.08]">
                {course.title}
              </h1>

              {course.short_description && (
                <p className="mt-5 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg">
                  {course.short_description}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                <CourseStat icon={Users} value={course.enrolled_count || 0} label="students" />
                <CourseStat icon={BookOpen} value={totalLessons} label="lessons" />
                <CourseStat icon={Clock} value={formatDuration(totalDuration)} label="duration" />
                {course.rating > 0 && (
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                    <span className="font-semibold">{course.rating.toFixed(1)}</span>
                    <span className="text-muted-foreground">({course.reviews_count || 0})</span>
                  </div>
                )}
              </div>

              {course.instructor && (
                <div className="mt-7 flex items-center gap-3">
                  <div className="relative h-11 w-11 overflow-hidden rounded-full border border-primary/20 bg-primary/5 flex-shrink-0">
                    {course.instructor_avatar ? (
                      <img
                        src={course.instructor_avatar}
                        alt={course.instructor}
                        className="h-full w-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm font-bold text-primary">
                        {getInitials(course.instructor)}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{course.instructor}</p>
                    <p className="text-xs text-muted-foreground">Course Instructor</p>
                  </div>
                </div>
              )}

              <div className="mt-9 max-w-3xl">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
                  Your AI Seeker learning path
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <LearningStep icon={BookOpen} label="Learn" active />
                  <LearningStep icon={Target} label="Practice" />
                  <LearningStep icon={FileCheck} label="Assessment" />
                  <LearningStep icon={Award} label="Certificate" />
                  <LearningStep icon={Briefcase} label="Jobs" />
                </div>
              </div>
            </div>

            <EnrollmentCard
              course={course}
              enrollment={enrollment}
              totalLessons={totalLessons}
              totalDuration={totalDuration}
              completedLessons={completedLessons}
              overallProgress={overallProgress}
              isEnrolling={isEnrolling}
              onEnroll={handleEnroll}
            />
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <Tabs
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as typeof activeTab)}
            >
              <TabsList className="grid h-auto w-full grid-cols-3 rounded-2xl border border-border/40 bg-muted/20 p-1">
                <TabsTrigger value="overview" className="rounded-xl py-3">Overview</TabsTrigger>
                <TabsTrigger value="curriculum" className="rounded-xl py-3">
                  Curriculum
                  <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[10px]">{totalLessons}</span>
                </TabsTrigger>
                <TabsTrigger value="reviews" className="rounded-xl py-3">
                  Reviews
                  {course.reviews_count > 0 && (
                    <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[10px]">
                      {course.reviews_count}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-7 space-y-6">
                <Card className="overflow-hidden rounded-3xl border-border/40 bg-card/60">
                  <div className="p-6 sm:p-8">
                    <SectionHeading icon={Info} title="About this course" />
                    {course.description ? (
                      <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                        {course.description}
                      </div>
                    ) : (
                      <p className="mt-5 text-sm text-muted-foreground">
                        Master the skills you need to build practical experience
                        and qualify for relevant AI opportunities.
                      </p>
                    )}
                  </div>
                </Card>

                <Card className="rounded-3xl border-border/40 bg-card/60 p-6 sm:p-8">
                  <SectionHeading icon={Sparkles} title="What you'll get" />
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <Benefit icon={BookOpen} title="Structured lessons" text="Learn through a clear, progressive curriculum." />
                    <Benefit icon={Target} title="Practical learning" text="Build skills through exercises and real-world tasks." />
                    <Benefit icon={FileCheck} title="Assessment" text="Test your knowledge and demonstrate your skills." />
                    <Benefit icon={Award} title="Certification" text="Earn a certificate when you successfully complete the requirements." />
                    <Benefit icon={Briefcase} title="Job matching" text="Use your acquired skills to discover relevant AI opportunities." />
                    <Benefit icon={BarChart3} title="Progress tracking" text="Track your learning progress from lesson to certification." />
                  </div>
                </Card>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Highlight icon={BookOpen} value={totalLessons} label="Lessons" />
                  <Highlight icon={Clock} value={formatDuration(totalDuration)} label="Duration" />
                  <Highlight icon={Users} value={course.enrolled_count || 0} label="Students" />
                  <Highlight icon={Award} value="Yes" label="Certificate" />
                </div>

                {course.instructor && (
                  <Card className="rounded-3xl border-border/40 bg-card/60 p-6 sm:p-8">
                    <SectionHeading icon={GraduationCap} title="Meet your instructor" />
                    <div className="mt-6 flex flex-col gap-4 sm:flex-row">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-primary/20 bg-primary/5">
                        {course.instructor_avatar ? (
                          <img
                            src={course.instructor_avatar}
                            alt={course.instructor}
                            className="h-full w-full object-cover"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-lg font-bold text-primary">
                            {getInitials(course.instructor)}
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold">{course.instructor}</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                          {course.instructor_bio || 'Experienced instructor at AI Seeker Academy.'}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="curriculum" className="mt-7">
                <Card className="overflow-hidden rounded-3xl border-border/40 bg-card/60">
                  <div className="border-b border-border/40 p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-xl font-bold">Course curriculum</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {modules.length} modules · {totalLessons} lessons · {formatDuration(totalDuration)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={expandAll} className="rounded-xl">Expand all</Button>
                        <Button variant="outline" size="sm" onClick={collapseAll} className="rounded-xl">Collapse</Button>
                      </div>
                    </div>

                    {enrollment && (
                      <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold">Your progress</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {completedLessons} of {totalLessons} lessons completed
                            </p>
                          </div>
                          <span className="text-sm font-bold text-emerald-500">{overallProgress}%</span>
                        </div>
                        <Progress value={overallProgress} className="mt-3 h-2" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 p-4 sm:p-6">
                    {modules.length > 0 ? (
                      modules.map((m) => (
                        <ModuleAccordion
                          key={m.id}
                          module={m}
                          isExpanded={expandedModules.has(m.id)}
                          onToggle={() => toggleModule(m.id)}
                          isEnrolled={!!enrollment}
                          courseSlug={slug}
                        />
                      ))
                    ) : (
                      <EmptyCurriculum />
                    )}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-7 space-y-5">
                {reviews.length > 0 ? (
                  <>
                    <RatingSummary rating={course.rating} reviewsCount={course.reviews_count} reviews={reviews} />
                    {reviews.map((r) => (
                      <ReviewCard key={r.id} review={r} />
                    ))}
                  </>
                ) : (
                  <EmptyReviews />
                )}
              </TabsContent>
            </Tabs>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <Card className="rounded-3xl border-border/40 bg-card/60 p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Course at a glance
                </p>
                <div className="mt-5 space-y-4">
                  <SidebarStat icon={BookOpen} label="Lessons" value={String(totalLessons)} />
                  <SidebarStat icon={Clock} label="Duration" value={formatDuration(totalDuration)} />
                  <SidebarStat icon={GraduationCap} label="Level" value={difficulty.label} />
                  <SidebarStat icon={Award} label="Certificate" value="Included" />
                  <SidebarStat icon={Briefcase} label="Career path" value="AI Jobs" />
                </div>
              </Card>

              <Card className="rounded-3xl border-primary/20 bg-primary/[0.04] p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <Zap className="h-5 w-5 text-primary" />
                </div>
                <h3 className="mt-4 font-bold">Learn. Prove. Get matched.</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Complete the learning path, earn your certification and unlock
                  relevant AI job opportunities.
                </p>
              </Card>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile sticky CTA */}
      <div className="sticky bottom-0 z-40 border-t border-border/40 bg-background/95 p-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            {enrollment ? (
              <>
                <p className="truncate text-sm font-semibold">{overallProgress}% complete</p>
                <Progress value={overallProgress} className="mt-1.5 h-1.5" />
              </>
            ) : (
              <>
                <p className="text-xs text-muted-foreground">Course price</p>
                <p className="font-bold">
                  {course.is_free || course.price === 0
                    ? 'Free'
                    : formatCurrency(course.price, course.currency)}
                </p>
              </>
            )}
          </div>
          <Button onClick={handleEnroll} disabled={isEnrolling} className="rounded-xl px-5">
            {enrollment
              ? 'Continue'
              : course.is_free
                ? 'Start Course'
                : 'Enroll Now'}
          </Button>
        </div>
      </div>

      <EnrollDialog
        open={showEnrollDialog}
        onOpenChange={setShowEnrollDialog}
        course={course}
        onConfirm={() => {
          setShowEnrollDialog(false);
          addSuccess('Redirecting to checkout...');
        }}
      />
    </div>
  );
}

// ============================================================
// SMALL UI COMPONENTS (unchanged)
// ============================================================

function CourseStat({ icon: Icon, value, label }: { icon: any; value: string | number; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <span className="font-semibold">{value}</span>
      <span className="text-muted-foreground">{label}</span>
    </div>
  );
}

function LearningStep({ icon: Icon, label, active = false }: { icon: any; label: string; active?: boolean }) {
  return (
    <div className={cn(
      'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium',
      active
        ? 'border-primary/30 bg-primary/10 text-primary'
        : 'border-border/40 bg-background/40 text-muted-foreground',
    )}>
      <Icon className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </div>
  );
}

function EnrollmentCard({
  course, enrollment, totalLessons, totalDuration, completedLessons,
  overallProgress, isEnrolling, onEnroll,
}: {
  course: Course;
  enrollment: Enrollment | null;
  totalLessons: number;
  totalDuration: number;
  completedLessons: number;
  overallProgress: number;
  isEnrolling: boolean;
  onEnroll: () => void;
}) {
  return (
    <Card className="overflow-hidden rounded-3xl border-border/50 bg-card/90 shadow-2xl shadow-black/10 backdrop-blur-xl">
      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-primary/10 via-background to-primary/5">
        {course.cover_image_url || course.thumbnail_url ? (
          <img
            src={course.cover_image_url || course.thumbnail_url || ''}
            alt={course.title}
            className="h-full w-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10">
              <GraduationCap className="h-10 w-10 text-primary" />
            </div>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />
        {course.is_featured && (
          <Badge className="absolute right-4 top-4 rounded-full border-0 bg-amber-500 text-white shadow-lg">
            <Star className="mr-1 h-3 w-3 fill-white" /> Featured
          </Badge>
        )}
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Course access
            </p>
            <div className="mt-1">
              {course.is_free || course.price === 0 ? (
                <span className="text-3xl font-black text-emerald-500">Free</span>
              ) : (
                <span className="text-3xl font-black">
                  {formatCurrency(course.price, course.currency)}
                </span>
              )}
            </div>
          </div>
          {!course.is_free && course.price > 0 && (
            <Badge variant="outline" className="rounded-full">One-time</Badge>
          )}
        </div>

        {enrollment && (
          <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Your progress</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {completedLessons} of {totalLessons} lessons
                </p>
              </div>
              <span className="font-bold text-emerald-500">{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} className="mt-3 h-2" />
            {enrollment.expires_at && (
              <p className="mt-2 text-[11px] text-amber-600">
                Access until {new Date(enrollment.expires_at).toLocaleDateString()}
              </p>
            )}
          </div>
        )}

        <Button
          onClick={onEnroll}
          disabled={isEnrolling}
          className={cn(
            'mt-5 h-12 w-full rounded-xl text-sm font-bold shadow-lg',
            enrollment
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : course.is_free
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : '',
          )}
        >
          {isEnrolling ? (
            <><span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> Enrolling...</>
          ) : enrollment ? (
            <><Play className="mr-2 h-4 w-4 fill-current" /> Continue Learning <ArrowRight className="ml-auto h-4 w-4" /></>
          ) : course.is_free ? (
            <><Play className="mr-2 h-4 w-4 fill-current" /> Start Free Course <ArrowRight className="ml-auto h-4 w-4" /></>
          ) : (
            <><Crown className="mr-2 h-4 w-4" /> Enroll Now <ArrowRight className="ml-auto h-4 w-4" /></>
          )}
        </Button>

        <div className="mt-5 grid grid-cols-3 divide-x divide-border/40 border-t border-border/40 pt-5">
          <MiniStat value={String(totalLessons)} label="Lessons" />
          <MiniStat value={formatDuration(totalDuration)} label="Duration" />
          <MiniStat value={DIFFICULTY_CONFIG[course.difficulty]?.label || 'Beginner'} label="Level" />
        </div>

        <div className="mt-5 flex items-start gap-2.5 text-xs leading-5 text-muted-foreground">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          <span>Full course access, progress tracking and certification path.</span>
        </div>
      </div>
    </Card>
  );
}

function MiniStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="px-2 text-center">
      <p className="text-sm font-bold">{value}</p>
      <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}

function SectionHeading({ icon: Icon, title }: { icon: any; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <h2 className="text-lg font-bold">{title}</h2>
    </div>
  );
}

function Benefit({ icon: Icon, title, text }: { icon: any; title: string; text: string }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-border/30 bg-muted/[0.12] p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}

function Highlight({ icon: Icon, value, label }: { icon: any; value: string | number; label: string }) {
  return (
    <Card className="rounded-2xl border-border/40 bg-card/60 p-4 text-center">
      <Icon className="mx-auto h-5 w-5 text-primary" />
      <p className="mt-2 text-lg font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </Card>
  );
}

function SidebarStat({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted/40">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

function ModuleAccordion({
  module, isExpanded, onToggle, isEnrolled, courseSlug,
}: {
  module: Module; isExpanded: boolean; onToggle: () => void;
  isEnrolled: boolean; courseSlug: string;
}) {
  const completedCount = module.lessons.filter((l) => l.progress?.is_completed).length;
  const totalCount = module.lessons.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-border/40 bg-background/50">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-muted/20 sm:px-5"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted/50">
          {isExpanded ? <ChevronLeft className="h-4 w-4 -rotate-90" /> : <ChevronRight className="h-4 w-4" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">Module {module.order_number}</span>
            {progress === 100 && totalCount > 0 && (
              <Badge className="border-0 bg-emerald-500/10 text-[10px] text-emerald-600">Complete</Badge>
            )}
          </div>
          <p className="mt-0.5 truncate text-sm font-medium">{module.title}</p>
          {module.description && (
            <p className="mt-1 truncate text-xs text-muted-foreground">{module.description}</p>
          )}
        </div>
        <div className="hidden shrink-0 items-center gap-3 sm:flex">
          {isEnrolled && totalCount > 0 && (
            <>
              <div className="w-20"><Progress value={progress} className="h-1.5" /></div>
              <span className="text-xs text-muted-foreground">{progress}%</span>
            </>
          )}
          <Badge variant="outline" className="rounded-full text-[10px]">
            {totalCount} {totalCount === 1 ? 'lesson' : 'lessons'}
          </Badge>
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-border/30 bg-muted/[0.08] p-2">
          {module.lessons.length > 0 ? (
            module.lessons.map((lesson) => (
              <LessonItem key={lesson.id} lesson={lesson} isEnrolled={isEnrolled} courseSlug={courseSlug} />
            ))
          ) : (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No lessons have been added to this module yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function LessonItem({ lesson, isEnrolled, courseSlug }: { lesson: Lesson; isEnrolled: boolean; courseSlug: string }) {
  const completed = !!lesson.progress?.is_completed;
  const canAccess = isEnrolled || lesson.is_free_preview;
  const lessonHref = canAccess ? `/academy/courses/${courseSlug}/lesson/${lesson.id}` : '#';

  return (
    <Link
      href={lessonHref}
      onClick={(e) => { if (!canAccess) e.preventDefault(); }}
      className={cn(
        'group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors sm:px-4',
        canAccess ? 'hover:bg-background' : 'cursor-not-allowed opacity-60',
      )}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted/50">
        {completed ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        ) : lesson.is_free_preview ? (
          <Play className="h-3.5 w-3.5 text-primary" />
        ) : (
          <Lock className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium group-hover:text-primary">
          {lesson.order_number}. {lesson.title}
        </p>
        <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
          {isEnrolled && lesson.progress && <span>{lesson.progress.progress_percentage}% complete</span>}
          {lesson.duration > 0 && (
            <>
              <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
              <span>{lesson.duration} min</span>
            </>
          )}
        </div>
      </div>
      {lesson.is_free_preview && !isEnrolled && (
        <Badge variant="outline" className="shrink-0 rounded-full border-primary/20 bg-primary/5 text-[10px] text-primary">
          Preview
        </Badge>
      )}
      {isEnrolled && (
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      )}
    </Link>
  );
}

function RatingSummary({
  rating, reviewsCount, reviews,
}: { rating: number; reviewsCount: number; reviews: Review[] }) {
  return (
    <Card className="rounded-3xl border-border/40 bg-card/60 p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="text-center sm:w-32">
          <p className="text-5xl font-black">{rating?.toFixed(1) || '0.0'}</p>
          <div className="mt-2 flex justify-center">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={cn(
                  'h-4 w-4',
                  star <= Math.round(rating || 0)
                    ? 'fill-amber-500 text-amber-500'
                    : 'text-muted-foreground/20',
                )}
              />
            ))}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{reviewsCount || 0} reviews</p>
        </div>
        <Separator orientation="vertical" className="hidden h-20 sm:block" />
        <div className="flex-1 space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter((r) => Math.floor(r.rating) === star).length;
            const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-2 text-xs">
                <span className="w-3">{star}</span>
                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted/40">
                  <div className="h-full rounded-full bg-amber-500" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-8 text-right text-muted-foreground">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <Card className="rounded-3xl border-border/40 bg-card/60 p-5 sm:p-6">
      <div className="flex gap-4">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-primary/20 bg-primary/5">
          {review.user?.avatar_url ? (
            <img
              src={review.user.avatar_url}
              alt={review.user.full_name || 'User'}
              className="h-full w-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-bold text-primary">
              {getInitials(review.user?.full_name || 'User')}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold">{review.user?.full_name || 'Anonymous'}</p>
              <p className="text-xs text-muted-foreground">{getTimeAgo(review.created_at)}</p>
            </div>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    'h-3.5 w-3.5',
                    star <= review.rating ? 'fill-amber-500 text-amber-500' : 'text-muted-foreground/20',
                  )}
                />
              ))}
            </div>
          </div>
          {review.title && <p className="mt-3 text-sm font-semibold">{review.title}</p>}
          {review.content && (
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{review.content}</p>
          )}
          {review.would_recommend !== null && (
            <Badge
              variant="outline"
              className={cn(
                'mt-3 rounded-full text-[10px]',
                review.would_recommend
                  ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-600'
                  : 'border-rose-500/20 bg-rose-500/5 text-rose-600',
              )}
            >
              {review.would_recommend ? '👍 Would recommend' : '👎 Would not recommend'}
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );
}

function EmptyCurriculum() {
  return (
    <div className="rounded-2xl border border-dashed border-border/50 p-10 text-center">
      <BookOpen className="mx-auto h-8 w-8 text-muted-foreground/40" />
      <h3 className="mt-3 font-semibold">Curriculum coming soon</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Lessons for this course haven&apos;t been published yet.
      </p>
    </div>
  );
}

function EmptyReviews() {
  return (
    <Card className="rounded-3xl border-border/40 bg-card/60 p-12 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/30">
        <Star className="h-7 w-7 text-muted-foreground/30" />
      </div>
      <h3 className="mt-4 font-semibold">No reviews yet</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
        Be one of the first students to share your experience with this course.
      </p>
    </Card>
  );
}

function EnrollDialog({
  open, onOpenChange, course, onConfirm,
}: {
  open: boolean; onOpenChange: (open: boolean) => void;
  course: Course | null; onConfirm: () => void;
}) {
  if (!course) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl border-border/40 bg-card/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
              <Crown className="h-5 w-5 text-amber-500" />
            </span>
            Premium Course
          </DialogTitle>
          <DialogDescription>
            You&apos;re about to enroll in a premium AI Seeker Academy course.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="rounded-2xl border border-border/40 bg-muted/20 p-5">
            <p className="font-bold">{course.title}</p>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
              {course.short_description || course.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge className="rounded-full border-0 bg-primary text-primary-foreground">
                {formatCurrency(course.price, course.currency)}
              </Badge>
              <Badge variant="outline" className="rounded-full">{course.difficulty}</Badge>
            </div>
          </div>
          <div className="flex gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p className="text-xs leading-5 text-muted-foreground">
              You&apos;ll be redirected to complete payment. After successful
              payment, the course will become available in your Academy learning area.
            </p>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">Cancel</Button>
          <Button
            onClick={onConfirm}
            className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/20"
          >
            <Lock className="mr-2 h-4 w-4" /> Proceed to Checkout
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
