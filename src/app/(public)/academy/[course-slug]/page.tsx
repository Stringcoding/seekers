// app/(public)/academy/[course-slug]/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  BookOpen,
  Users,
  Star,
  CheckCircle2,
  Play,
  Lock,
  Crown,
  GraduationCap,
  Calendar,
  Share2,
  Bookmark,
  BookmarkCheck,
  Loader2,
  AlertCircle,
  ChevronRight,
  Brain,
  Code,
  Languages,
  PenTool,
  Target,
  Shield,
  Rocket,
  Download,
  ExternalLink,
  Award,
  Medal,
  Trophy,
  Sparkles,
  Zap,
  Info,
  HelpCircle,
  CreditCard,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FaCopy, FaLinkedin, FaTwitter, FaFacebook } from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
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
import { createLemonSqueezyCheckout } from '@/lib/lemon-squeezy/client';
import { formatCurrency, getInitials } from '@/lib/utils';

// =============================================
// TYPES
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  cover_image: string | null;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  price_type: 'free' | 'paid';
  price_amount: number;
  currency: string;
  lemon_squeezy_variant_id: string | null;
  lemon_squeezy_product_id: string | null;
  duration: string;
  lessons_count: number;
  skills: string[];
  instructor: string;
  instructor_avatar: string | null;
  instructor_bio: string | null;
  is_published: boolean;
  is_featured: boolean;
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  views: number;
  created_at: string;
  updated_at: string;
}

interface Lesson {
  id: string;
  title: string;
  content: string | null;
  video_url: string | null;
  duration: number | null;
  order_number: number;
  is_free_preview: boolean;
}

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  enrolled_at: string;
  expires_at: string | null;
  completed_at: string | null;
  payment_status: string;
  amount_paid: number;
}

// =============================================
// COMPONENT
// =============================================

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const slug = params['course-slug'] as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);

  // ============================================
  // FETCH COURSE DATA
  // ============================================

  const fetchCourse = useCallback(async () => {
    setIsLoading(true);

    try {
      // Fetch course
      const { data: courseData, error: courseError } = await supabase
        .from('academy_courses')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .single();

      if (courseError) throw courseError;

      if (!courseData) {
        router.push('/academy');
        return;
      }

      setCourse(courseData);

      // Fetch lessons
      const { data: lessonsData, error: lessonsError } = await supabase
        .from('academy_lessons')
        .select('*')
        .eq('course_id', courseData.id)
        .order('order_number', { ascending: true });

      if (lessonsError) throw lessonsError;

      setLessons(lessonsData || []);

      // Fetch enrollment if user is logged in
      if (user) {
        const { data: enrollmentData, error: enrollmentError } = await supabase
          .from('academy_enrollments')
          .select('*')
          .eq('user_id', user.id)
          .eq('course_id', courseData.id)
          .maybeSingle();

        if (enrollmentError) throw enrollmentError;

        if (enrollmentData) {
          setEnrollment(enrollmentData);
        }

        // Check if course is saved
        const { data: savedData } = await supabase
          .from('saved_blog_posts')
          .select('id')
          .eq('user_id', user.id)
          .eq('post_id', courseData.id)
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
  }, [slug, supabase, addError, router, user]);

  useEffect(() => {
    if (slug) {
      fetchCourse();
    }
  }, [slug, fetchCourse]);

  // ============================================
  // CHECK IF ENROLLMENT IS EXPIRED
  // ============================================

  const isEnrollmentExpired = (enrollment: Enrollment | null): boolean => {
    if (!enrollment) return false;
    if (!enrollment.expires_at) return false;
    return new Date(enrollment.expires_at) < new Date();
  };

  const isEnrollmentActive = (enrollment: Enrollment | null): boolean => {
    if (!enrollment) return false;
    if (enrollment.status === 'completed') return true;
    if (enrollment.status === 'expired') return false;
    if (enrollment.status === 'dropped') return false;
    
    if (isEnrollmentExpired(enrollment)) return false;
    
    return enrollment.status === 'active';
  };

  // ============================================
  // ENROLL IN COURSE - WITH PAID OPTION
  // ============================================

  const handleEnroll = async () => {
    if (!user) {
      addError('Please sign in to enroll');
      router.push('/sign-in');
      return;
    }

    if (!course) return;

    // Check if already enrolled and active
    if (enrollment && isEnrollmentActive(enrollment)) {
      router.push(`/academy/${course.slug}/learn`);
      return;
    }

    // Check if enrollment is expired
    if (enrollment && isEnrollmentExpired(enrollment)) {
      addInfo('Your previous enrollment has expired. Please re-enroll to continue.');
    }

    // ✅ FOR FREE COURSES
    if (course.price_type === 'free' || course.price_amount === 0) {
      await handleFreeEnrollment();
      return;
    }

    // ✅ FOR PAID COURSES - Show payment dialog
    setShowPaymentDialog(true);
  };

  // ============================================
  // HANDLE FREE ENROLLMENT
  // ============================================

  const handleFreeEnrollment = async () => {
    if (!user || !course) return;

    setIsEnrolling(true);

    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 90);

      const { error } = await supabase
        .from('academy_enrollments')
        .insert({
          user_id: user.id,
          course_id: course.id,
          status: 'active',
          expires_at: expiresAt.toISOString(),
          payment_status: 'free',
          amount_paid: 0,
          enrolled_at: new Date().toISOString(),
          progress: 0,
          completed_lessons: [],
        });

      if (error) throw error;

      addSuccess(`Successfully enrolled in "${course.title}"! 🎉`);
      router.push(`/academy/${course.slug}/learn`);

    } catch (error: any) {
      console.error('Error enrolling:', error);
      addError('Failed to enroll. Please try again.');
    } finally {
      setIsEnrolling(false);
    }
  };

  // ============================================
  // HANDLE PAID ENROLLMENT - LEMON SQUEEZY
  // ============================================

  const handlePaidEnrollment = async () => {
    if (!user || !course) return;

    if (!course.lemon_squeezy_variant_id) {
      addError('Course enrollment is currently unavailable. Please try again later.');
      setShowPaymentDialog(false);
      return;
    }

    setIsEnrolling(true);
    setShowPaymentDialog(false);

    try {
      const result = await createLemonSqueezyCheckout({
        variantId: course.lemon_squeezy_variant_id,
        productId: course.lemon_squeezy_product_id || '',
        customerEmail: user.email || '',
        customerName: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
        returnUrl: `${window.location.origin}/academy/${course.slug}?enrolled=true&payment=success`,
        cancelUrl: `${window.location.origin}/academy/${course.slug}?payment=cancelled`,
        metadata: {
          user_id: user.id,
          course_id: course.id,
          course_title: course.title,
        },
      });

      if (result.success && result.url) {
        // Redirect to Lemon Squeezy checkout
        window.location.href = result.url;
      } else {
        throw new Error(result.error || 'Failed to create checkout');
      }

    } catch (error: any) {
      console.error('Error creating checkout:', error);
      addError('Failed to start checkout. Please try again.');
      setIsEnrolling(false);
    }
  };

  // ============================================
  // CONTINUE LEARNING
  // ============================================

  const handleContinue = () => {
    if (course) {
      router.push(`/academy/${course.slug}/learn`);
    }
  };

  // ============================================
  // TOGGLE SAVE
  // ============================================

  const toggleSave = async () => {
    if (!user) {
      addError('Please sign in to save');
      router.push('/sign-in');
      return;
    }

    if (!course) return;

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_blog_posts')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', course.id);

        if (error) throw error;
        setIsSaved(false);
        addSuccess('Course removed from saved list');
      } else {
        const { error } = await supabase
          .from('saved_blog_posts')
          .insert({
            user_id: user.id,
            post_id: course.id,
          });

        if (error) throw error;
        setIsSaved(true);
        addSuccess('Course saved successfully');
      }
    } catch (error: any) {
      console.error('Error toggling save:', error);
      addError('Failed to update save status');
    }
  };

  // ============================================
  // SHARE
  // ============================================

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${course?.title} - AI Seeker Academy`,
          text: `Check out this course: ${course?.title}`,
          url,
        });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(url);
      addSuccess('Link copied to clipboard');
    }
  };

  // ============================================
  // GET LEVEL COLOR
  // ============================================

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      'Beginner': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      'Intermediate': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
      'Advanced': 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    };
    return colors[level] || 'bg-muted/10 text-muted-foreground border-border/20';
  };

  // ============================================
  // GET CATEGORY ICON
  // ============================================

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, React.ReactNode> = {
      'AI Training': <Brain className="h-5 w-5" />,
      'Prompt Engineering': <PenTool className="h-5 w-5" />,
      'Data Annotation': <Target className="h-5 w-5" />,
      'Machine Learning': <Code className="h-5 w-5" />,
      'Languages': <Languages className="h-5 w-5" />,
      'AI Safety': <Shield className="h-5 w-5" />,
      'Career': <Rocket className="h-5 w-5" />,
    };
    return icons[category] || <BookOpen className="h-5 w-5" />;
  };

  // ============================================
  // CHECK IF USER CAN ACCESS LESSON
  // ============================================

  const canAccessLesson = (lesson: Lesson) => {
    if (!user) return lesson.is_free_preview;
    if (enrollment && isEnrollmentActive(enrollment)) return true;
    return lesson.is_free_preview;
  };

  // ============================================
  // GET DAYS REMAINING
  // ============================================

  const getDaysRemaining = (expiresAt: string | null): number | null => {
    if (!expiresAt) return null;
    const diff = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-20" />
              </div>
            </div>
            <div>
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
          </div>
          <Skeleton className="h-64 w-full mt-8 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold">Course not found</h2>
          <p className="text-muted-foreground mt-2">The course you're looking for doesn't exist.</p>
          <Link href="/academy">
            <Button className="mt-4">Browse Courses</Button>
          </Link>
        </div>
      </div>
    );
  }

  // ✅ Check enrollment status
  const isEnrolled = enrollment && isEnrollmentActive(enrollment);
  const isExpired = enrollment && isEnrollmentExpired(enrollment);
  const isCompleted = enrollment?.status === 'completed';
  const isActive = enrollment?.status === 'active' && !isExpired;
  const progress = enrollment?.progress || 0;
  const daysRemaining = enrollment?.expires_at ? getDaysRemaining(enrollment.expires_at) : null;

  // Check if course is paid
  const isPaid = course.price_type === 'paid' && course.price_amount > 0;

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/academy" className="hover:text-primary transition-colors">
            Academy
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground">{course.title}</span>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <Badge className={cn('text-xs', getLevelColor(course.level))}>
                  {course.level}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {course.category}
                </Badge>
                {course.is_featured && (
                  <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-xs">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                )}
                {isPaid && (
                  <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">
                    <CreditCard className="h-3 w-3 mr-1" />
                    Premium
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-bold">{course.title}</h1>

              <p className="text-muted-foreground text-lg mt-2">
                {course.description}
              </p>

              {/* Instructor */}
              {course.instructor && (
                <div className="flex items-center gap-3 mt-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm">
                    {getInitials(course.instructor)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{course.instructor}</p>
                    {course.instructor_bio && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {course.instructor_bio}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {course.duration}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                {course.lessons_count} lessons
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {course.enrolled_count || 0} students
              </span>
              {course.rating > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  {course.rating.toFixed(1)} ({course.reviews_count || 0} reviews)
                </span>
              )}
            </div>

            {/* Skills */}
            {course.skills && course.skills.length > 0 && (
              <div>
                <p className="text-sm font-semibold mb-2">What you'll learn</p>
                <div className="flex flex-wrap gap-2">
                  {course.skills.map((skill) => (
                    <Badge key={skill} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Content */}
            <div>
              <h2 className="text-xl font-semibold mb-3">Course Content</h2>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="whitespace-pre-wrap">{course.content}</div>
              </div>
            </div>

            <Separator />

            {/* Lessons Preview */}
            <div>
              <h2 className="text-xl font-semibold mb-3">Lessons</h2>
              <div className="space-y-2">
                {lessons.map((lesson, index) => {
                  const accessible = canAccessLesson(lesson);
                  return (
                    <div
                      key={lesson.id}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border transition-colors',
                        accessible ? 'hover:bg-muted/30' : 'opacity-60',
                        index === 0 && 'border-primary/30 bg-primary/5'
                      )}
                    >
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-muted/30 flex items-center justify-center text-xs font-medium text-muted-foreground">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {lesson.title}
                        </p>
                        {lesson.duration && (
                          <p className="text-xs text-muted-foreground">
                            {lesson.duration} min
                          </p>
                        )}
                      </div>
                      {lesson.is_free_preview && (
                        <Badge variant="outline" className="text-[10px] text-amber-500 border-amber-500/30">
                          <Play className="h-3 w-3 mr-0.5" />
                          Preview
                        </Badge>
                      )}
                      {!accessible && (
                        <Lock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      )}
                      {accessible && (
                        <Play className="h-4 w-4 text-primary flex-shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Course Card */}
            <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 sticky top-24">
              {/* Cover Image */}
              {course.cover_image ? (
                <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-muted/20">
                  <img
                    src={course.cover_image}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-video rounded-lg mb-4 bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                  {getCategoryIcon(course.category)}
                </div>
              )}

              {/* Price */}
              <div className="text-center mb-4">
                <p className="text-3xl font-bold">
                  {isPaid ? (
                    <>
                      {formatCurrency(course.price_amount, course.currency || 'USD')}
                      <span className="text-sm font-normal text-muted-foreground block">
                        One-time payment • Lifetime access
                      </span>
                    </>
                  ) : (
                    <>
                      Free
                      <span className="text-sm font-normal text-muted-foreground block">
                        No payment required
                      </span>
                    </>
                  )}
                </p>
              </div>

              {/* Expiration Warning */}
              {isExpired && (
                <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg">
                  <p className="text-xs text-rose-500 text-center font-medium">
                    ⚠️ Your access has expired. Please re-enroll to continue.
                  </p>
                </div>
              )}

              {/* Days Remaining */}
              {isActive && daysRemaining !== null && daysRemaining <= 7 && (
                <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                  <p className="text-xs text-amber-500 text-center font-medium">
                    ⏰ {daysRemaining} days remaining in your enrollment
                  </p>
                </div>
              )}

              {/* Actions */}
              {isEnrolled && !isExpired ? (
                <>
                  <Button
                    className="w-full gap-2 shadow-lg shadow-primary/20"
                    onClick={handleContinue}
                  >
                    {isCompleted ? (
                      <>
                        <Award className="h-4 w-4" />
                        Review Course
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        Continue Learning
                      </>
                    )}
                  </Button>
                  {isActive && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>
                  )}
                  {isCompleted && (
                    <div className="mt-3 text-center">
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Completed
                      </Badge>
                    </div>
                  )}
                  {isActive && daysRemaining !== null && daysRemaining > 0 && (
                    <div className="mt-2 text-center">
                      <p className="text-xs text-muted-foreground">
                        Access until {new Date(enrollment!.expires_at!).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </>
              ) : isExpired ? (
                <Button
                  className="w-full gap-2 shadow-lg shadow-primary/20"
                  onClick={handleEnroll}
                  disabled={isEnrolling}
                >
                  {isEnrolling ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Re-enrolling...
                    </>
                  ) : (
                    <>
                      <Rocket className="h-4 w-4" />
                      {isPaid ? `Re-enroll - ${formatCurrency(course.price_amount, course.currency || 'USD')}` : 'Re-enroll Free'}
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  className="w-full gap-2 shadow-lg shadow-primary/20"
                  onClick={handleEnroll}
                  disabled={isEnrolling}
                >
                  {isEnrolling ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : isPaid ? (
                    <>
                      <Lock className="h-4 w-4" />
                      Enroll Now - {formatCurrency(course.price_amount, course.currency || 'USD')}
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      Start Free Course
                    </>
                  )}
                </Button>
              )}

              {/* Quick Actions */}
              <div className="flex items-center gap-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-1.5"
                  onClick={toggleSave}
                >
                  {isSaved ? (
                    <>
                      <BookmarkCheck className="h-4 w-4 text-primary" />
                      Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4" />
                      Save
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-1.5"
                  onClick={handleShare}
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
              </div>

              {/* Payment Info for Paid Courses */}
              {isPaid && (
                <div className="mt-4 p-3 bg-muted/20 rounded-lg border border-border/30">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Shield className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Secure payment powered by Lemon Squeezy</span>
                  </div>
                </div>
              )}
            </Card>

            {/* Enrollment Info */}
            {enrollment && (
              <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    <span className="font-medium">
                      {isExpired ? 'Expired Enrollment' : 'Enrolled'}
                    </span>
                  </div>
                  {enrollment.expires_at && !isExpired && (
                    <p className="text-xs text-muted-foreground">
                      Access until {new Date(enrollment.expires_at).toLocaleDateString()}
                      {daysRemaining !== null && daysRemaining > 0 && (
                        <span className="ml-1 text-primary">
                          ({daysRemaining} days left)
                        </span>
                      )}
                    </p>
                  )}
                  {enrollment.expires_at && isExpired && (
                    <p className="text-xs text-rose-500">
                      Expired on {new Date(enrollment.expires_at).toLocaleDateString()}
                    </p>
                  )}
                  {enrollment.payment_status && (
                    <Badge variant="outline" className="text-[10px]">
                      Payment: {enrollment.payment_status}
                    </Badge>
                  )}
                  {enrollment.amount_paid > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Paid: {formatCurrency(enrollment.amount_paid, 'USD')}
                    </p>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Payment Dialog for Paid Courses */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Complete Enrollment
            </DialogTitle>
            <DialogDescription>
              You're about to enroll in <strong>{course?.title}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-lg border border-border/50">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Course Price</span>
                <span className="text-lg font-bold">
                  {formatCurrency(course?.price_amount || 0, course?.currency || 'USD')}
                </span>
              </div>
              <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                <span>One-time payment</span>
                <span>Lifetime access</span>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-emerald-500">
                <CheckCircle2 className="h-4 w-4" />
                <span>Full course access</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-500">
                <CheckCircle2 className="h-4 w-4" />
                <span>Lifetime updates</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-500">
                <CheckCircle2 className="h-4 w-4" />
                <span>Certificate of completion</span>
              </div>
            </div>

            <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-lg">
              <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-2">
                <Info className="h-4 w-4" />
                Secure payment powered by Lemon Squeezy. Your payment information is encrypted and secure.
              </p>
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setShowPaymentDialog(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePaidEnrollment}
              disabled={isEnrolling}
              className="flex-1 gap-2"
            >
              {isEnrolling ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Pay {formatCurrency(course?.price_amount || 0, course?.currency || 'USD')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5 text-primary" />
              Share Course
            </DialogTitle>
            <DialogDescription>
              Share this course with your network.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted/20 rounded-lg border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">Course Link</p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-mono truncate flex-1">
                  {typeof window !== 'undefined' ? window.location.href : ''}
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 flex-shrink-0"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    addSuccess('Link copied to clipboard');
                    setIsShareDialogOpen(false);
                  }}
                >
                  <FaCopy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => {
                  const url = window.location.href;
                  window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
                }}
              >
                <FaLinkedin className="h-4 w-4 text-blue-600" />
                Share on LinkedIn
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => {
                  const url = window.location.href;
                  const text = `Check out this course: ${course?.title}`;
                  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
                }}
              >
                <FaTwitter className="h-4 w-4 text-sky-500" />
                Share on Twitter
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => {
                  const url = window.location.href;
                  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
                }}
              >
                <FaFacebook className="h-4 w-4 text-blue-600" />
                Share on Facebook
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsShareDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
