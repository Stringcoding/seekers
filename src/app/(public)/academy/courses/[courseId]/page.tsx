'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { FaTwitter, FaLinkedin } from "react-icons/fa";
import {
  GraduationCap,
  Clock,
  Award,
  Users,
  BookOpen,
  Star,
  CheckCircle2,
  Brain,
  Play,
  Lock,
  Share2,
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
  Target,
  Zap,
  Flame,
  ArrowRight,
  FileText,
  Video,
  FileCheck,
  FileX,
  Download,
  Mail,
  Copy,
  Check,
  Eye,
  Info,
  AlertCircle,
  TrendingUp,
  BarChart3,
  Trophy,
  Medal,
  Gem,
  Diamond,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Sparkle,
  Wand2,
  Settings,
  Bookmark,
  Tag,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet,
  Send,
  Archive,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  GripVertical,
  GripHorizontal,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List as ListIcon,
  ListOrdered,
  Quote,
  Code as CodeIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Video as VideoIcon,
  Music as MusicIcon,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck as FileCheckIcon,
  FileX as FileXIcon,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon2,
  Music as MusicIcon2,
  FileArchive,
  FileKey,
  FileLock,
  Crown,
  Printer as PrinterIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  content: string | null;
  thumbnail_url: string | null;
  cover_image_url: string | null;
  category: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimated_duration: number;
  is_free: boolean;
  price: number;
  currency: string;
  is_featured: boolean;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  // Aggregated
  lessons_count: number;
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  views: number;
  // Instructor
  instructor: string | null;
  instructor_avatar: string | null;
  instructor_bio: string | null;
}

interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order_number: number;
  created_at: string;
  updated_at: string;
  lessons: Lesson[];
  progress?: {
    total: number;
    completed: number;
    percentage: number;
  };
}

interface Lesson {
  id: string;
  module_id: string;
  title: string;
  slug: string;
  content: string | null;
  video_url: string | null;
  duration: number;
  order_number: number;
  is_free_preview: boolean;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  progress?: {
    is_completed: boolean;
    progress_percentage: number;
    watch_time_seconds: number;
    last_position: number;
  };
}

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'paused' | 'dropped' | 'expired';
  progress: number;
  current_lesson_id: string | null;
  enrolled_at: string;
  completed_at: string | null;
  expires_at: string | null;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid: number;
}

interface Review {
  id: string;
  user_id: string;
  course_id: string;
  rating: number;
  title: string | null;
  content: string | null;
  pros: string | null;
  cons: string | null;
  would_recommend: boolean | null;
  created_at: string;
  user?: {
    full_name: string;
    avatar_url: string | null;
  };
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: {
    label: 'Beginner',
    emoji: '🌱',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    description: 'No prior experience needed'
  },
  intermediate: {
    label: 'Intermediate',
    emoji: '🌿',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    description: 'Some experience recommended'
  },
  advanced: {
    label: 'Advanced',
    emoji: '🚀',
    color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    description: 'Strong experience required'
  },
  expert: {
    label: 'Expert',
    emoji: '🏆',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    description: 'Mastery level'
  },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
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

const formatDuration = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
};

// =============================================
// MAIN COMPONENT
// =============================================

function CourseDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  // ✅ FIXED: Use selectedCountry instead of country
  const { selectedCountry } = useCountry();
  const supabase = createClient();
  const slug = params?.slug as string;

  // State
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'curriculum' | 'reviews'>('overview');

  // Refs
  const fetchedRef = useRef(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchCourse = useCallback(async () => {
    if (!slug) return;
    setIsLoading(true);

    try {
      // 1. Fetch course with V2 schema
      const { data: courseData, error: courseError } = await supabase
        .from('academy_courses')
        .select(`
          *,
          academy_lessons(count),
          academy_course_enrollments(count)
        `)
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (courseError || !courseData) {
        addError('Course not found');
        router.push('/academy/courses');
        return;
      }

      const transformedCourse = {
        ...courseData,
        lessons_count: courseData.academy_lessons?.[0]?.count || 0,
        enrolled_count: courseData.academy_course_enrollments?.[0]?.count || 0,
      };
      setCourse(transformedCourse);

      // 2. Fetch modules with lessons
      const { data: modulesData, error: modulesError } = await supabase
        .from('academy_modules')
        .select(`
          *,
          academy_lessons (
            *,
            academy_lesson_progress (
              is_completed,
              progress_percentage,
              watch_time_seconds,
              last_position
            )
          )
        `)
        .eq('course_id', courseData.id)
        .order('order_number', { ascending: true });

      if (modulesError) throw modulesError;

      // Process modules with lesson progress
      const processedModules = modulesData?.map((module: any) => {
        const lessons = module.academy_lessons || [];
        const totalLessons = lessons.length;
        const completedLessons = lessons.filter(
          (lesson: any) => lesson.academy_lesson_progress?.[0]?.is_completed
        ).length;

        return {
          ...module,
          lessons: lessons.map((lesson: any) => ({
            ...lesson,
            progress: lesson.academy_lesson_progress?.[0] || null,
          })),
          progress: {
            total: totalLessons,
            completed: completedLessons,
            percentage: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
          },
        };
      }) || [];

      setModules(processedModules);

      // Auto-expand first module if not enrolled
      if (processedModules.length > 0) {
        setExpandedModules(new Set([processedModules[0].id]));
      }

      // 3. Fetch enrollment if logged in
      if (user) {
        const { data: enrollmentData, error: enrollmentError } = await supabase
          .from('academy_course_enrollments')
          .select('*')
          .eq('user_id', user.id)
          .eq('course_id', courseData.id)
          .maybeSingle();

        if (!enrollmentError && enrollmentData) {
          setEnrollment(enrollmentData);
          
          // Expand all modules if enrolled
          if (processedModules.length > 0) {
            const allModuleIds = new Set(processedModules.map(m => m.id));
            setExpandedModules(allModuleIds);
          }
        }
      }

      // 4. Fetch reviews (limit to 5)
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('company_reviews')
        .select(`
          *,
          profiles!inner (
            full_name,
            avatar_url
          )
        `)
        .eq('course_id', courseData.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (!reviewsError && reviewsData) {
        setReviews(reviewsData);
      }

    } catch (error: any) {
      console.error('Error fetching course:', error);
      addError('Failed to load course');
    } finally {
      setIsLoading(false);
    }
  }, [slug, supabase, addError, router, user, enrollment]); // ✅ Added enrollment dependency

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchCourse();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchCourse]);

  // ============================================
  // ENROLLMENT LOGIC
  // ============================================

  const handleEnroll = async () => {
    if (!user) {
      addError('Please sign in to enroll');
      router.push(`/sign-in?redirect=/academy/courses/${slug}`);
      return;
    }

    if (!course) return;

    if (enrollment) {
      // Already enrolled - navigate to learn
      router.push(`/academy/courses/${slug}/learn`);
      return;
    }

    // Check if paid course
    if (!course.is_free && course.price > 0) {
      setShowEnrollDialog(true);
      return;
    }

    // Free course - enroll directly
    setIsEnrolling(true);
    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 90); // 90 days access

      const { error } = await supabase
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
        });

      if (error) throw error;

      addSuccess(`Successfully enrolled in "${course.title}"!`);
      await fetchCourse();
      router.push(`/academy/courses/${slug}/learn`);

    } catch (error: any) {
      console.error('Error enrolling:', error);
      addError('Failed to enroll in course');
    } finally {
      setIsEnrolling(false);
    }
  };

  // ============================================
  // HELPERS
  // ============================================

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId);
      } else {
        newSet.add(moduleId);
      }
      return newSet;
    });
  };

  const expandAllModules = () => {
    const allIds = new Set(modules.map(m => m.id));
    setExpandedModules(allIds);
  };

  const collapseAllModules = () => {
    setExpandedModules(new Set());
  };

  const getTotalDuration = () => {
    let total = 0;
    modules.forEach(module => {
      module.lessons.forEach(lesson => {
        total += lesson.duration || 0;
      });
    });
    return total;
  };

  const getTotalLessons = () => {
    let count = 0;
    modules.forEach(module => {
      count += module.lessons.length;
    });
    return count;
  };

  const getCompletedLessons = () => {
    let count = 0;
    modules.forEach(module => {
      module.lessons.forEach(lesson => {
        if (lesson.progress?.is_completed) count++;
      });
    });
    return count;
  };

  const getOverallProgress = () => {
    const total = getTotalLessons();
    if (total === 0) return 0;
    const completed = getCompletedLessons();
    return Math.round((completed / total) * 100);
  };

  const copyLink = async () => {
    const url = `${window.location.origin}/academy/courses/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId('link');
    addSuccess('Course link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const shareOnPlatform = (platform: string) => {
    const url = encodeURIComponent(`${window.location.origin}/academy/courses/${slug}`);
    const title = encodeURIComponent(course?.title || 'AI Course');
    const description = encodeURIComponent(course?.short_description || '');
    
    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      email: `mailto:?subject=${title}&body=${title}%0A%0A${description}%0A%0A${url}`,
    };

    const shareUrl = shareUrls[platform];
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=500');
    }
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderDifficultyBadge = (difficulty: string) => {
    const config = DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
    return (
      <Badge className={cn('text-xs font-semibold border-0 px-3 py-1.5', config.color)}>
        <span className="mr-1.5">{config.emoji}</span>
        {config.label}
      </Badge>
    );
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center gap-0.5">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} className="h-4 w-4 fill-amber-500 text-amber-500" />
        ))}
        {hasHalfStar && <Star className="h-4 w-4 fill-amber-500 text-amber-500" />}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={`empty-${i}`} className="h-4 w-4 text-muted-foreground/30" />
        ))}
        <span className="ml-2 text-sm font-medium">{rating.toFixed(1)}</span>
        <span className="ml-1 text-sm text-muted-foreground">({course?.reviews_count || 0} reviews)</span>
      </div>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <CourseDetailSkeleton />;
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <BookOpen className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Course Not Found</h2>
          <p className="text-muted-foreground">The course you&apos;re looking for doesn&apos;t exist.</p>
          <Button onClick={() => router.push('/academy/courses')} className="rounded-xl">
            Browse Courses
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  const totalDuration = getTotalDuration();
  const totalLessons = getTotalLessons();
  const completedLessons = getCompletedLessons();
  const overallProgress = getOverallProgress();

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Back Button */}
      <div className="container mx-auto px-4 pt-6 max-w-7xl">
        <Link href="/academy/courses">
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
            <ChevronLeft className="h-4 w-4" />
            Back to Courses
          </Button>
        </Link>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column - Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <Badge variant="outline" className="bg-background/60 text-muted-foreground border-border/40 px-3 py-1 rounded-full text-xs">
                  {course.category || 'Uncategorized'}
                </Badge>
                {renderDifficultyBadge(course.difficulty)}
                {course.is_featured && (
                  <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                    <Star className="h-3 w-3 mr-1 fill-white" />
                    Featured
                  </Badge>
                )}
                {!course.is_free && course.price > 0 && (
                  <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
                    Premium
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                {course.title}
              </h1>

              {course.short_description && (
                <p className="text-lg text-muted-foreground mt-4 max-w-2xl leading-relaxed">
                  {course.short_description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{course.enrolled_count || 0}</span>
                  <span className="text-muted-foreground">students</span>
                </div>
                {course.rating > 0 && (
                  <div className="flex items-center gap-2">
                    {renderStars(course.rating)}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{formatDuration(totalDuration)}</span>
                  <span className="text-muted-foreground">total</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{totalLessons}</span>
                  <span className="text-muted-foreground">lessons</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Updated {getTimeAgo(course.updated_at)}</span>
                </div>
              </div>

              {course.instructor && (
                <div className="flex items-center gap-3 mt-4 p-3 bg-muted/20 rounded-xl border border-border/30 max-w-sm">
                  <div className="relative h-10 w-10 rounded-full overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex-shrink-0">
                    {course.instructor_avatar ? (
                      <Image src={course.instructor_avatar} alt={course.instructor} fill className="object-cover" sizes="40px" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-sm font-bold text-primary">
                        {getInitials(course.instructor)}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{course.instructor}</p>
                    <p className="text-xs text-muted-foreground">Course Instructor</p>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Enrollment Card */}
            <div className="lg:w-[360px] flex-shrink-0">
              <Card className="sticky top-24 bg-card/80 backdrop-blur-xl border-border/40 shadow-2xl rounded-2xl overflow-hidden">
                {/* Preview Image */}
                <div className="relative aspect-video bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
                  {course.cover_image_url ? (
                    <Image
                      src={course.cover_image_url}
                      alt={course.title}
                      fill
                      className="object-cover"
                      sizes="360px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">
                      {course.category ? (
                        <span role="img" aria-label={course.category}>
                          {(() => {
                            const emojis: Record<string, string> = {
                              'AI Training': '🤖',
                              'Prompt Engineering': '💬',
                              'Data Annotation': '📊',
                              'Machine Learning': '🧠',
                              'Languages': '🌍',
                              'AI Safety': '🛡️',
                              'Career': '💼',
                              'Software Engineering': '💻',
                              'Mathematics': '📐',
                            };
                            return emojis[course.category] || '📚';
                          })()}
                        </span>
                      ) : '📚'}
                    </div>
                  )}
                  {course.is_featured && (
                    <Badge className="absolute top-3 right-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg">
                      <Star className="h-3 w-3 mr-1 fill-white" />
                      Featured
                    </Badge>
                  )}
                </div>

                <div className="p-6 space-y-4">
                  {/* Price */}
                  <div className="flex items-baseline gap-2">
                    {course.is_free || course.price === 0 ? (
                      <span className="text-3xl font-bold text-emerald-500">Free</span>
                    ) : (
                      <>
                        <span className="text-3xl font-bold">
                          {formatCurrency(course.price, course.currency)}
                        </span>
                        <span className="text-sm text-muted-foreground">one-time</span>
                      </>
                    )}
                  </div>

                  {/* Progress */}
                  {enrollment && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{overallProgress}%</span>
                      </div>
                      <Progress value={overallProgress} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        {completedLessons} of {totalLessons} lessons completed
                      </p>
                      {enrollment.expires_at && (
                        <p className="text-xs text-amber-500 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Access until {new Date(enrollment.expires_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Enroll Button */}
                  <Button
                    onClick={handleEnroll}
                    disabled={isEnrolling}
                    className={cn(
                      "w-full h-12 text-base font-semibold rounded-xl shadow-lg transition-all",
                      enrollment
                        ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30"
                        : course.is_free
                          ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30"
                          : "bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50"
                    )}
                  >
                    {isEnrolling ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent mr-2" />
                        Enrolling...
                      </>
                    ) : enrollment ? (
                      <>
                        <Play className="h-5 w-5 mr-2" />
                        Continue Learning
                      </>
                    ) : course.is_free ? (
                      <>
                        <Play className="h-5 w-5 mr-2" />
                        Start Free Course
                      </>
                    ) : (
                      <>
                        <Lock className="h-5 w-5 mr-2" />
                        Enroll Now
                      </>
                    )}
                  </Button>

                  {/* Course Stats */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/30">
                    <div className="text-center">
                      <p className="text-lg font-bold">{course.lessons_count}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Lessons</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold">{formatDuration(totalDuration)}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Duration</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold">{course.difficulty}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Level</p>
                    </div>
                  </div>

                  {/* Share */}
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2 rounded-xl border-border/40"
                      onClick={copyLink}
                    >
                      {copiedId === 'link' ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      Copy Link
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="rounded-xl border-border/40">
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Share</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => shareOnPlatform('twitter')}>
                          <FaTwitter className="h-4 w-4 mr-2 text-sky-500" />
                          Twitter
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => shareOnPlatform('linkedin')}>
                          <FaLinkedin className="h-4 w-4 mr-2 text-blue-600" />
                          LinkedIn
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => shareOnPlatform('email')}>
                          <Mail className="h-4 w-4 mr-2" />
                          Email
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Content Tabs */}
      <section className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <Tabs
              value={activeTab}
              onValueChange={(v: string) => setActiveTab(v as 'overview' | 'curriculum' | 'reviews')}
              className="w-full"
            >
              <TabsList className="w-full justify-start bg-muted/20 p-1 rounded-xl border border-border/30">
                <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-background">
                  <Info className="h-4 w-4 mr-2" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="curriculum" className="rounded-lg data-[state=active]:bg-background">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Curriculum
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] bg-muted/50">
                    {totalLessons}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="reviews" className="rounded-lg data-[state=active]:bg-background">
                  <Star className="h-4 w-4 mr-2" />
                  Reviews
                  {course.reviews_count > 0 && (
                    <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] bg-muted/50">
                      {course.reviews_count}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview" className="mt-6 space-y-6">
                {course.description && (
                  <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                    <h3 className="font-semibold text-lg mb-3">About This Course</h3>
                    <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {course.description}
                    </div>
                  </Card>
                )}

                {course.instructor_bio && (
                  <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                    <h3 className="font-semibold text-lg mb-3">About the Instructor</h3>
                    <div className="flex items-start gap-4">
                      <div className="relative h-14 w-14 rounded-full overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex-shrink-0">
                        {course.instructor_avatar ? (
                          <Image src={course.instructor_avatar} alt={course.instructor || ''} fill className="object-cover" sizes="56px" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-lg font-bold text-primary">
                            {getInitials(course.instructor || 'Instructor')}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold">{course.instructor || 'Instructor'}</p>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {course.instructor_bio}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Course Highlights */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <HighlightCard icon={Clock} label="Duration" value={formatDuration(totalDuration)} />
                  <HighlightCard icon={BookOpen} label="Lessons" value={totalLessons.toString()} />
                  <HighlightCard icon={Users} label="Students" value={(course.enrolled_count || 0).toString()} />
                  <HighlightCard icon={Award} label="Certificate" value="Yes" emoji="🎓" />
                </div>
              </TabsContent>

              {/* Curriculum Tab */}
              <TabsContent value="curriculum" className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{modules.length} modules</span>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                    <span>{totalLessons} lessons</span>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                    <span>{formatDuration(totalDuration)} total</span>
                    {enrollment && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                        <span className="text-emerald-500">{overallProgress}% complete</span>
                      </>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={expandAllModules}
                      className="rounded-xl text-xs"
                    >
                      Expand All
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={collapseAllModules}
                      className="rounded-xl text-xs"
                    >
                      Collapse All
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  {modules.map((module) => (
                    <ModuleAccordion
                      key={module.id}
                      module={module}
                      isExpanded={expandedModules.has(module.id)}
                      onToggle={() => toggleModule(module.id)}
                      isEnrolled={!!enrollment}
                    />
                  ))}
                </div>
              </TabsContent>

              {/* Reviews Tab */}
              <TabsContent value="reviews" className="mt-6">
                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {/* Rating Summary */}
                    <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-4xl font-bold">{course.rating?.toFixed(1) || 0}</p>
                          <div className="flex justify-center mt-1">
                            {renderStars(course.rating || 0)}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            Based on {course.reviews_count || 0} reviews
                          </p>
                        </div>
                        <Separator orientation="vertical" className="h-16" />
                        <div className="flex-1">
                          <div className="space-y-1">
                            {[5, 4, 3, 2, 1].map((star) => {
                              const count = reviews.filter(r => Math.floor(r.rating) === star).length;
                              const percentage = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                              return (
                                <div key={star} className="flex items-center gap-2 text-sm">
                                  <span className="w-4 font-medium">{star}</span>
                                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                  <div className="flex-1 h-2 bg-muted/30 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-amber-500 rounded-full transition-all"
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                  <span className="w-8 text-xs text-muted-foreground">{percentage}%</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </Card>

                    {/* Reviews List */}
                    {reviews.map((review) => (
                      <ReviewCard key={review.id} review={review} />
                    ))}
                  </div>
                ) : (
                  <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-14 w-14 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
                        <Star className="h-7 w-7 text-muted-foreground/30" />
                      </div>
                      <h3 className="text-lg font-semibold">No Reviews Yet</h3>
                      <p className="text-sm text-muted-foreground max-w-sm">
                        Be the first to leave a review for this course.
                      </p>
                    </div>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* Enroll Dialog */}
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

// =============================================
// SUB-COMPONENTS
// =============================================

function HighlightCard({ icon: Icon, label, value, emoji }: any) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl text-center">
      <div className="flex items-center justify-center gap-2">
        {emoji ? (
          <span className="text-xl">{emoji}</span>
        ) : (
          <Icon className="h-5 w-5 text-primary" />
        )}
        <p className="font-bold text-lg">{value}</p>
      </div>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </Card>
  );
}

function ModuleAccordion({
  module,
  isExpanded,
  onToggle,
  isEnrolled,
}: {
  module: Module;
  isExpanded: boolean;
  onToggle: () => void;
  isEnrolled: boolean;
}) {
  const completedCount = module.lessons.filter(l => l.progress?.is_completed).length;
  const totalCount = module.lessons.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl transition-all hover:border-primary/20">
      <button
        onClick={onToggle}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-muted/10 transition-colors"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex-shrink-0 text-muted-foreground">
            {isExpanded ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <span className="font-medium text-sm truncate">
                {module.order_number}. {module.title}
              </span>
              {module.lessons.length === 0 && (
                <Badge variant="outline" className="text-[10px] border-destructive/50 text-destructive">
                  No lessons
                </Badge>
              )}
            </div>
            {module.description && (
              <p className="text-xs text-muted-foreground truncate">{module.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0 ml-4">
          {isEnrolled && totalCount > 0 && (
            <div className="flex items-center gap-2">
              <div className="w-16 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {progress}%
              </span>
            </div>
          )}
          <Badge variant="outline" className="text-[10px] border-border/50 whitespace-nowrap">
            {module.lessons.length} lessons
          </Badge>
          {isEnrolled && completedCount === totalCount && totalCount > 0 && (
            <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="px-5 pb-4 space-y-1.5 animate-in slide-in-from-top-2 duration-200">
          {module.lessons.length > 0 ? (
            module.lessons.map((lesson) => (
              <LessonItem
                key={lesson.id}
                lesson={lesson}
                isEnrolled={isEnrolled}
                courseSlug={module.course_id}
              />
            ))
          ) : (
            <p className="text-sm text-muted-foreground py-3 text-center">No lessons in this module</p>
          )}
        </div>
      )}
    </Card>
  );
}

function LessonItem({
  lesson,
  isEnrolled,
  courseSlug,
}: {
  lesson: Lesson;
  isEnrolled: boolean;
  courseSlug: string;
}) {
  const isCompleted = lesson.progress?.is_completed || false;

  return (
    <Link
      href={isEnrolled ? `/academy/courses/${courseSlug}/learn/${lesson.id}` : '#'}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
        isEnrolled
          ? "hover:bg-muted/20 cursor-pointer"
          : "cursor-not-allowed opacity-60"
      )}
    >
      <div className="flex-shrink-0">
        {isCompleted ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        ) : lesson.is_free_preview ? (
          <Play className="h-4 w-4 text-primary" />
        ) : (
          <Lock className="h-4 w-4 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm truncate">
          {lesson.order_number}. {lesson.title}
        </p>
        {isEnrolled && lesson.progress && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{lesson.progress.progress_percentage}% complete</span>
            {lesson.duration > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{lesson.duration} min</span>
              </>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {lesson.is_free_preview && !isEnrolled && (
          <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">
            Preview
          </Badge>
        )}
        {isEnrolled && lesson.duration > 0 && (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {lesson.duration} min
          </span>
        )}
      </div>
    </Link>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <Card className="p-5 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-start gap-4">
        <div className="relative h-10 w-10 rounded-full overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex-shrink-0">
          {review.user?.avatar_url ? (
            <Image src={review.user.avatar_url} alt={review.user.full_name} fill className="object-cover" sizes="40px" />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-sm font-bold text-primary">
              {getInitials(review.user?.full_name || 'User')}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-medium text-sm">{review.user?.full_name || 'Anonymous'}</p>
              <p className="text-xs text-muted-foreground">{getTimeAgo(review.created_at)}</p>
            </div>
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-3.5 w-3.5",
                    i < review.rating
                      ? "fill-amber-500 text-amber-500"
                      : "text-muted-foreground/30"
                  )}
                />
              ))}
            </div>
          </div>
          {review.title && (
            <p className="font-medium text-sm mt-1.5">{review.title}</p>
          )}
          {review.content && (
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              {review.content}
            </p>
          )}
          {(review.pros || review.cons) && (
            <div className="grid grid-cols-2 gap-3 mt-3">
              {review.pros && (
                <div className="p-2.5 bg-emerald-500/5 rounded-xl border border-emerald-500/20">
                  <p className="text-[10px] font-semibold text-emerald-500 uppercase tracking-wider">Pros</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{review.pros}</p>
                </div>
              )}
              {review.cons && (
                <div className="p-2.5 bg-rose-500/5 rounded-xl border border-rose-500/20">
                  <p className="text-[10px] font-semibold text-rose-500 uppercase tracking-wider">Cons</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{review.cons}</p>
                </div>
              )}
            </div>
          )}
          {review.would_recommend !== null && (
            <div className="mt-2">
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px]",
                  review.would_recommend
                    ? "border-emerald-500/30 text-emerald-500 bg-emerald-500/5"
                    : "border-rose-500/30 text-rose-500 bg-rose-500/5"
                )}
              >
                {review.would_recommend ? '👍 Would recommend' : '👎 Would not recommend'}
              </Badge>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function EnrollDialog({ open, onOpenChange, course, onConfirm }: any) {
  if (!course) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl font-bold">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <Crown className="h-5 w-5 text-amber-500" />
            </div>
            Premium Course
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            You&apos;re about to enroll in a premium course.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="p-5 bg-muted/20 rounded-2xl border border-border/40 space-y-2">
            <p className="font-bold text-base">{course.title}</p>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {course.short_description || course.description}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 px-3 py-1">
                {formatCurrency(course.price, course.currency)}
              </Badge>
              <Badge variant="outline" className="rounded-full text-xs">
                {course.difficulty}
              </Badge>
              <Badge variant="outline" className="rounded-full text-xs">
                {course.estimated_duration || 0} min
              </Badge>
            </div>
          </div>
          <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 text-xs text-muted-foreground flex items-start gap-2.5">
            <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
            <span className="leading-relaxed">
              You&apos;ll be redirected to complete payment and gain full access to this course.
            </span>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            className="rounded-xl gap-2 bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all"
          >
            <Lock className="h-4 w-4" />
            Proceed to Checkout
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CourseDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 pt-6 max-w-7xl">
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <div className="flex gap-4">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-6 w-24" />
            </div>
            <Skeleton className="h-20 w-full" />
          </div>
          <div className="lg:w-[360px]">
            <Skeleton className="h-[480px] rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function CourseDetailPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Course detail page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <CourseDetailContent />
    </ErrorBoundary>
  );
}