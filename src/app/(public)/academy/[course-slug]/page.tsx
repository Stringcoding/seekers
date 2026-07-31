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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { createLemonSqueezyCheckout } from '@/lib/lemon-squeezy/client';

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
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  enrolled_at: string;
  expires_at: string;
  completed_at: string | null;
  payment_status: string;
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

        // Check if saved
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
  // ENROLL IN COURSE
  // ============================================

  const handleEnroll = async () => {
    if (!user) {
      addError('Please sign in to enroll');
      router.push('/sign-in');
      return;
    }

    if (!course) return;

    // Check if already enrolled
    if (enrollment) {
      router.push(`/academy/${course.slug}/learn`);
      return;
    }

    // Free course
    if (course.price_amount === 0) {
      setIsEnrolling(true);

      try {
        const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
        const { error } = await supabase
          .from('academy_enrollments')
          .insert({
            user_id: user.id,
            course_id: course.id,
            status: 'active',
            expires_at: expiresAt.toISOString(),
            payment_status: 'paid',
            amount_paid: 0,
            enrolled_at: new Date().toISOString(),
          });

        if (error) throw error;

        addSuccess(`Successfully enrolled in "${course.title}"!`);
        router.push(`/academy/${course.slug}/learn`);

      } catch (error: any) {
        console.error('Error enrolling:', error);
        addError('Failed to enroll. Please try again.');
      } finally {
        setIsEnrolling(false);
      }
      return;
    }

    // Premium course - Lemon Squeezy
    if (!course.lemon_squeezy_variant_id) {
      addError('Course enrollment is currently unavailable. Please try again later.');
      return;
    }

    setIsEnrolling(true);

    try {
      const checkoutUrl = await createLemonSqueezyCheckout({
        variantId: course.lemon_squeezy_variant_id,
        productId: course.lemon_squeezy_product_id || '',
        customerEmail: user.email || '',
        customerName: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
        returnUrl: `${window.location.origin}/academy/${course.slug}?enrolled=true`,
        cancelUrl: `${window.location.origin}/academy/${course.slug}`,
        metadata: {
          user_id: user.id,
          course_id: course.id,
          course_title: course.title,
        },
      });

      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        throw new Error('Failed to create checkout');
      }

    } catch (error: any) {
      console.error('Error creating checkout:', error);
      addError('Failed to start checkout. Please try again.');
    } finally {
      setIsEnrolling(false);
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
  // GET ICON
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
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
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
        <div className="text-center">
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

  const isEnrolled = enrollment && (enrollment.status ===