'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import {
  GraduationCap,
  Sparkles,
  Clock,
  Award,
  Users,
  BookOpen,
  Star,
  CheckCircle2,
  Brain,
  Search,
  Filter,
  Loader2,
  Crown,
  Play,
  Lock,
  X,
  Grid3X3,
  List,
  Info,
  Eye,
  Share2,
  DollarSign,
  Shield,
  CreditCard,
  TrendingUp,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Target,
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
  Printer,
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
  Video,
  Music,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck as FileCheckIcon,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock as FileLockIcon,
  Pause,
  XCircle,
  Circle,
  FilterX,
  HelpCircle,
  AlertTriangle,
  AlertCircle as AlertCircleIcon,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Timer,
  MessageCircle as MessageCircleIcon,
  Heart as HeartIcon,
  Plus as PlusIcon,
  Minus as MinusIcon,
  ChevronDown as ChevronDownIcon,
  ChevronUp as ChevronUpIcon,
  LayoutGrid as LayoutGridIcon,
  Sparkle as SparkleIcon,
  Wand2 as Wand2Icon,
  Settings as SettingsIcon,
  Bookmark as BookmarkIcon,
  Tag as TagIcon,
  SortAsc as SortAscIcon,
  SortDesc as SortDescIcon,
  Columns as ColumnsIcon,
  FileSpreadsheet as FileSpreadsheetIcon2,
  Printer as PrinterIcon,
  Send as SendIcon,
  Archive as ArchiveIcon,
  Undo2 as Undo2Icon,
  Redo2 as Redo2Icon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Maximize2 as Maximize2Icon,
  Minimize2 as Minimize2Icon,
  GripVertical as GripVerticalIcon,
  GripHorizontal as GripHorizontalIcon,
  AlignLeft as AlignLeftIcon,
  AlignCenter as AlignCenterIcon,
  AlignRight as AlignRightIcon,
  AlignJustify as AlignJustifyIcon,
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  Strikethrough as StrikethroughIcon,
  List as ListIcon2,
  ListOrdered as ListOrderedIcon,
  Quote as QuoteIcon,
  Code as CodeIcon2,
  Link as LinkIcon2,
  Image as ImageIcon3,
  Video as VideoIcon2,
  Music as MusicIcon2,
  File as FileIcon,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  FolderPlus as FolderPlusIcon,
  FilePlus as FilePlusIcon,
  FileMinus as FileMinusIcon,
  FileCheck as FileCheckIcon2,
  FileX as FileXIcon,
  FileSearch as FileSearchIcon,
  FileText as FileTextIcon2,
  FileSpreadsheet as FileSpreadsheetIcon3,
  Image as ImageIcon4,
  Video as VideoIcon3,
  Music as MusicIcon3,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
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
import { useCountry } from '@/providers/country-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// Dynamic imports for performance
const ChoicesSelect = dynamic(
  () => import('@/components/ui/choices-select').then((mod) => mod.ChoicesSelect),
  { ssr: false, loading: () => <div className="h-11 w-full rounded-xl bg-muted/20 animate-pulse border border-border/40" /> }
);

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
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
  // Payment
  lemon_squeezy_variant_id: string | null;
  lemon_squeezy_product_id: string | null;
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

interface UserProgress {
  course_id: string;
  progress: number;
  status: string;
  completed_lessons: number;
  total_lessons: number;
}

// =============================================
// CONSTANTS
// =============================================

const CATEGORIES = [
  { value: 'all', label: '📚 All Categories' },
  { value: 'AI Training', label: '🤖 AI Training' },
  { value: 'Prompt Engineering', label: '💬 Prompt Engineering' },
  { value: 'Data Annotation', label: '📊 Data Annotation' },
  { value: 'Machine Learning', label: '🧠 Machine Learning' },
  { value: 'Languages', label: '🌍 Languages' },
  { value: 'AI Safety', label: '🛡️ AI Safety' },
  { value: 'Career', label: '💼 Career Development' },
  { value: 'Software Engineering', label: '💻 Software Engineering' },
  { value: 'Mathematics', label: '📐 Mathematics' },
];

const DIFFICULTY_LEVELS = [
  { value: 'all', label: 'All Levels' },
  { value: 'beginner', label: '🌱 Beginner' },
  { value: 'intermediate', label: '🌿 Intermediate' },
  { value: 'advanced', label: '🚀 Advanced' },
  { value: 'expert', label: '🏆 Expert' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'highest_rated', label: 'Highest Rated' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
];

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

const getDifficultyColor = (level: string) => {
  const colors: Record<string, string> = {
    'beginner': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    'intermediate': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    'advanced': 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    'expert': 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  };
  return colors[level] || 'bg-muted/10 text-muted-foreground border-border/20';
};

const getDifficultyLabel = (level: string) => {
  const labels: Record<string, string> = {
    'beginner': 'Beginner',
    'intermediate': 'Intermediate',
    'advanced': 'Advanced',
    'expert': 'Expert',
  };
  return labels[level] || level;
};

// ✅ FIXED: Pure function for calculating days remaining
const calculateDaysRemaining = (expiresAt: string | null): number | null => {
  if (!expiresAt) return null;
  const diff = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
};

// =============================================
// MAIN COMPONENT
// =============================================

function AcademyContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const { selectedCountry } = useCountry();
  const supabase = createClient();

  // State
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [stats, setStats] = useState<{ total: number; free: number; paid: number; featured: number } | null>(null);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [studentCount, setStudentCount] = useState<number>(0);

  // Refs
  const fetchedRef = useRef(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      // 1. Fetch published courses with V2 schema including payment fields
      const { data: coursesData, error: coursesError } = await supabase
        .from('academy_courses')
        .select(`
          *,
          academy_lessons(count),
          academy_course_enrollments(count)
        `)
        .eq('status', 'published')
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (coursesError) throw coursesError;

      // Transform to include aggregated counts
      const transformedCourses = coursesData?.map(course => ({
        ...course,
        lessons_count: course.academy_lessons?.[0]?.count || 0,
        enrolled_count: course.academy_course_enrollments?.[0]?.count || 0,
        lemon_squeezy_variant_id: course.lemon_squeezy_variant_id || null,
        lemon_squeezy_product_id: course.lemon_squeezy_product_id || null,
      })) || [];

      setCourses(transformedCourses);

      // 2. Calculate stats
      const total = transformedCourses.length;
      const paid = transformedCourses.filter(c => !c.is_free && c.price > 0).length;
      const free = total - paid;
      const featured = transformedCourses.filter(c => c.is_featured).length;
      setStats({ total, free, paid, featured });

      // 3. Get categories with counts
      const categoryMap = new Map<string, number>();
      transformedCourses.forEach(c => {
        if (c.category) {
          categoryMap.set(c.category, (categoryMap.get(c.category) || 0) + 1);
        }
      });
      const categoryList = Array.from(categoryMap.entries()).map(([name, count]) => ({
        name,
        count,
      }));
      setCategories(categoryList);

      // 4. Get student count
      const { count: totalStudents, error: studentError } = await supabase
        .from('academy_course_enrollments')
        .select('user_id', { count: 'exact', head: true });

      if (!studentError) {
        setStudentCount(totalStudents || 0);
      }

      // 5. If logged in, fetch enrollments and progress
      if (user) {
        const { data: enrollmentsData, error: enrollmentsError } = await supabase
          .from('academy_course_enrollments')
          .select('*')
          .eq('user_id', user.id);

        if (enrollmentsError) throw enrollmentsError;
        setEnrollments(enrollmentsData || []);

        // Calculate progress for each enrolled course
        const progressData: UserProgress[] = [];
        for (const enrollment of enrollmentsData || []) {
          const { count: totalLessons } = await supabase
            .from('academy_lessons')
            .select('*', { count: 'exact', head: true })
            .eq('module_id', enrollment.course_id);

          const { count: completedLessons } = await supabase
            .from('academy_lesson_progress')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .eq('lesson_id', enrollment.course_id)
            .eq('is_completed', true);

          progressData.push({
            course_id: enrollment.course_id,
            progress: enrollment.progress || 0,
            status: enrollment.status,
            completed_lessons: completedLessons || 0,
            total_lessons: totalLessons || 0,
          });
        }
        setUserProgress(progressData);
      }

    } catch (error: any) {
      console.error('Error fetching courses:', error);
      addError('Failed to load courses');
    } finally {
      setIsLoading(false);
    }
  }, [supabase, addError, user]);

  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchData();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchData]);

  // ============================================
  // ENROLLMENT LOGIC WITH PAYMENT
  // ============================================

  const handleEnroll = async (courseId: string) => {
    if (!user) {
      addError('Please sign in to enroll in courses');
      router.push(`/sign-in?redirect=/academy`);
      return;
    }

    const course = courses.find(c => c.id === courseId);
    if (!course) return;

    // Check if already enrolled
    const existingEnrollment = enrollments.find(e => e.course_id === courseId);
    if (existingEnrollment) {
      router.push(`/academy/courses/${course.slug}/learn`);
      return;
    }

    // Check if paid course
    if (!course.is_free && course.price > 0) {
      setSelectedCourseId(courseId);
      setShowEnrollDialog(true);
      return;
    }

    // Free course - enroll directly
    await handleFreeEnroll(course);
  };

  const handleFreeEnroll = async (course: Course) => {
    if (!user) return;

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
      fetchData();
      router.push(`/academy/courses/${course.slug}/learn`);

    } catch (error: any) {
      console.error('Error enrolling:', error);
      addError('Failed to enroll in course');
    } finally {
      setIsEnrolling(false);
    }
  };

  // ============================================
  // PAYMENT CHECKOUT HANDLER
  // ============================================

  const handleCheckout = async () => {
    if (!user || !selectedCourseId) return;

    const course = courses.find(c => c.id === selectedCourseId);
    if (!course) return;

    setIsProcessingPayment(true);
    setShowEnrollDialog(false);

    try {
      const variantId = course.lemon_squeezy_variant_id;

      if (!variantId) {
        addError('Payment configuration missing. Please contact support.');
        setIsProcessingPayment(false);
        setShowEnrollDialog(true);
        return;
      }

      const response = await fetch('/api/academy/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resourceType: 'course',
          resourceId: course.id,
          variantId: variantId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout');
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error('No checkout URL returned');
      }

    } catch (error: any) {
      console.error('Checkout error:', error);
      addError(error.message || 'Failed to start checkout');
      setIsProcessingPayment(false);
      setShowEnrollDialog(true);
    }
  };

  const handleContinue = (slug: string) => {
    router.push(`/academy/courses/${slug}/learn`);
  };

  // ============================================
  // FILTER & SORT
  // ============================================

  const filteredCourses = useMemo(() => {
    let filtered = [...courses];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(query) ||
        (course.short_description?.toLowerCase().includes(query)) ||
        (course.description?.toLowerCase().includes(query)) ||
        course.category?.toLowerCase().includes(query)
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(course => course.category === selectedCategory);
    }

    if (selectedDifficulty !== 'all') {
      filtered = filtered.filter(course => course.difficulty === selectedDifficulty);
    }

    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'popular':
        filtered.sort((a, b) => (b.enrolled_count || 0) - (a.enrolled_count || 0));
        break;
      case 'highest_rated':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'price_low':
        filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case 'price_high':
        filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      default:
        break;
    }

    return filtered;
  }, [courses, searchQuery, selectedCategory, selectedDifficulty, sortBy]);

  // ============================================
  // HELPERS
  // ============================================

  const isEnrolled = (courseId: string) => {
    return enrollments.some(e => e.course_id === courseId && 
      (e.status === 'active' || e.status === 'completed')
    );
  };

  const getEnrollmentStatus = (courseId: string) => {
    const enrollment = enrollments.find(e => e.course_id === courseId);
    return enrollment?.status || null;
  };

  const getCourseProgress = (courseId: string) => {
    const progress = userProgress.find(p => p.course_id === courseId);
    return progress?.progress || 0;
  };

  const getDaysRemaining = (courseId: string) => {
    const enrollment = enrollments.find(e => e.course_id === courseId);
    return calculateDaysRemaining(enrollment?.expires_at || null);
  };

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) {
    return <AcademySkeleton />;
  }

  const featuredCourses = courses.filter(c => c.is_featured).slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      <AcademyHero stats={stats} studentCount={studentCount} />

      {featuredCourses.length > 0 && (
        <section className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Crown className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Featured Courses</h2>
                <p className="text-sm text-muted-foreground">Handpicked premium courses for you</p>
              </div>
            </div>
            <Link href="/academy/courses">
              <Button variant="ghost" className="gap-1 text-sm">
                View all
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                isEnrolled={isEnrolled(course.id)}
                enrollmentStatus={getEnrollmentStatus(course.id)}
                progress={getCourseProgress(course.id)}
                daysRemaining={getDaysRemaining(course.id)}
                onEnroll={handleEnroll}
                onContinue={handleContinue}
                viewMode="grid"
                featured={true}
              />
            ))}
          </div>
        </section>
      )}

      <AcademyFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedDifficulty={selectedDifficulty}
        onDifficultyChange={setSelectedDifficulty}
        sortBy={sortBy}
        onSortChange={setSortBy}
        showFilters={showFilters}
        onToggleFilters={setShowFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        categories={categories}
        totalCourses={courses.length}
        filteredCount={filteredCourses.length}
      />

      <section className="container mx-auto px-4 py-8 max-w-7xl">
        {filteredCourses.length > 0 ? (
          <div className={cn(
            "gap-6",
            viewMode === 'grid'
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              : "space-y-4"
          )}>
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                isEnrolled={isEnrolled(course.id)}
                enrollmentStatus={getEnrollmentStatus(course.id)}
                progress={getCourseProgress(course.id)}
                daysRemaining={getDaysRemaining(course.id)}
                onEnroll={handleEnroll}
                onContinue={handleContinue}
                viewMode={viewMode}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedDifficulty={selectedDifficulty}
            onClearFilters={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedDifficulty('all');
            }}
          />
        )}
      </section>

      <EnrollDialog
        open={showEnrollDialog}
        onOpenChange={setShowEnrollDialog}
        courseId={selectedCourseId}
        courses={courses}
        onConfirm={handleCheckout}
        isProcessing={isProcessingPayment}
      />
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

function AcademyHero({ stats, studentCount }: { stats: any; studentCount: number }) {
  return (
    <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-primary/5 via-background to-background pt-12 pb-16">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 gap-2 px-5 py-2 rounded-full text-sm font-medium">
            <GraduationCap className="h-4 w-4" />
            AI Seeker Academy
          </Badge>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Master AI Training &{' '}
            <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-600 bg-clip-text text-transparent">
              Shape the Future
            </span>
          </h1>

          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Gain hands-on skills in Prompt Engineering, Data Annotation, RLHF, and AI Safety.
            Get certified and fast-track your AI career.
          </p>

          {stats && (
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <StatBadge icon={BookOpen} label="Courses" value={stats.total} />
              <StatBadge icon={Users} label="Students" value={`${studentCount > 0 ? `${studentCount}+` : '15,000+'}`} />
              <StatBadge icon={Award} label="Certifications" value="8" />
              <StatBadge icon={Star} label="Avg Rating" value="4.8" />
              <StatBadge icon={DollarSign} label="Free Courses" value={stats.free} />
              <StatBadge icon={Crown} label="Premium" value={stats.paid} />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button className="gap-2 rounded-xl px-6 shadow-lg shadow-primary/25">
              <Sparkles className="h-4 w-4" />
              Explore Courses
            </Button>
            <Button variant="outline" className="gap-2 rounded-xl px-6 border-border/50">
              <Brain className="h-4 w-4" />
              Learning Path
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatBadge({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-2.5 bg-background/60 backdrop-blur-md px-5 py-2.5 rounded-full border border-border/40 shadow-lg">
      <Icon className="h-4 w-4 text-primary" />
      <span className="font-bold text-lg">{value}</span>
      <span className="text-muted-foreground text-sm">{label}</span>
    </div>
  );
}

function AcademyFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedDifficulty,
  onDifficultyChange,
  sortBy,
  onSortChange,
  showFilters,
  onToggleFilters,
  viewMode,
  onViewModeChange,
  categories,
  totalCourses,
  filteredCount,
}: any) {
  return (
    <section className="sticky top-16 z-30 bg-background/80 backdrop-blur-xl border-b border-border/40 shadow-sm">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col md:flex-row gap-3 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses, skills, topics..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-11 h-11 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onToggleFilters(!showFilters)}
                className="h-11 px-4 rounded-xl gap-2 border-border/40 hover:border-primary/30 transition-all"
              >
                <Filter className="h-4 w-4" />
                Filters
                {(selectedCategory !== 'all' || selectedDifficulty !== 'all') && (
                  <Badge variant="secondary" className="ml-0.5 h-5 w-5 p-0 flex items-center justify-center rounded-full text-[10px] bg-primary/20">
                    {(selectedCategory !== 'all' ? 1 : 0) + (selectedDifficulty !== 'all' ? 1 : 0)}
                  </Badge>
                )}
              </Button>

              <div className="w-[150px]">
                <ChoicesSelect
                  value={sortBy}
                  onChange={onSortChange}
                  options={SORT_OPTIONS}
                  placeholder="Sort by"
                  className="h-11"
                />
              </div>

              <div className="flex gap-0.5 border border-border/40 rounded-xl p-0.5 bg-background/50">
                <button
                  onClick={() => onViewModeChange('grid')}
                  className={cn(
                    "p-2 rounded-lg transition-all",
                    viewMode === 'grid'
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                  )}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onViewModeChange('list')}
                  className={cn(
                    "p-2 rounded-lg transition-all",
                    viewMode === 'list'
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {showFilters && (
            <div className="pt-4 border-t border-border/30 space-y-4 animate-in slide-in-from-top-2 duration-200">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Categories</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((category) => (
                    <button
                      key={category.value}
                      onClick={() => onCategoryChange(category.value)}
                      className={cn(
                        'px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border',
                        selectedCategory === category.value
                          ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                          : 'bg-background/50 hover:bg-muted/30 text-muted-foreground border-border/50 hover:border-primary/30'
                      )}
                    >
                      {category.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Difficulty</p>
                <div className="flex flex-wrap gap-2">
                  {DIFFICULTY_LEVELS.map((level) => (
                    <button
                      key={level.value}
                      onClick={() => onDifficultyChange(level.value)}
                      className={cn(
                        'px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border',
                        selectedDifficulty === level.value
                          ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                          : 'bg-background/50 hover:bg-muted/30 text-muted-foreground border-border/50 hover:border-primary/30'
                      )}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              {(selectedCategory !== 'all' || selectedDifficulty !== 'all' || searchQuery) && (
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/20">
                  <span className="text-xs font-medium text-muted-foreground">Active filters:</span>
                  {selectedCategory !== 'all' && (
                    <FilterBadge label={selectedCategory} onRemove={() => onCategoryChange('all')} />
                  )}
                  {selectedDifficulty !== 'all' && (
                    <FilterBadge 
                      label={getDifficultyLabel(selectedDifficulty)} 
                      onRemove={() => onDifficultyChange('all')} 
                    />
                  )}
                  {searchQuery && (
                    <FilterBadge label={`"${searchQuery}"`} onRemove={() => onSearchChange('')} />
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onCategoryChange('all');
                      onDifficultyChange('all');
                      onSearchChange('');
                      onSortChange('newest');
                    }}
                    className="h-7 text-xs text-muted-foreground hover:text-foreground hover:bg-primary/10 transition-all"
                  >
                    Clear all
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function FilterBadge({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <Badge variant="secondary" className="text-xs gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
      {label}
      <button onClick={onRemove} className="hover:text-destructive transition-colors ml-0.5">
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}

function CourseCard({
  course,
  isEnrolled,
  enrollmentStatus,
  progress,
  daysRemaining,
  onEnroll,
  onContinue,
  viewMode,
  featured = false,
}: any) {
  const [isHovered, setIsHovered] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const isPaid = !course.is_free && course.price > 0;
  const hasEnrolled = isEnrolled;

  const handleShare = async () => {
    const url = `${window.location.origin}/academy/courses/${course.slug}`;
    await navigator.clipboard.writeText(url);
    setShowShare(true);
    setTimeout(() => setShowShare(false), 2000);
  };

  if (viewMode === 'list') {
    return (
      <Card
        className={cn(
          "overflow-hidden bg-card/60 backdrop-blur-xl border border-border/40 transition-all duration-300",
          "hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5",
          featured && "border-amber-500/30 shadow-amber-500/10",
          isHovered && "transform scale-[1.01]"
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex flex-col md:flex-row gap-4 p-4">
          <div className="relative w-full md:w-64 h-40 md:h-auto flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5">
            {course.cover_image_url ? (
              <Image
                src={course.cover_image_url}
                alt={course.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 256px"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl">
                📚
              </div>
            )}
            {course.is_featured && (
              <Badge className="absolute top-2 right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg">
                <Star className="h-3 w-3 mr-1 fill-white" />
                Featured
              </Badge>
            )}
            {isPaid && !hasEnrolled && (
              <Badge className="absolute top-2 left-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg">
                <DollarSign className="h-3 w-3 mr-1" />
                Premium
              </Badge>
            )}
            {hasEnrolled && (
              <Badge className="absolute bottom-2 left-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 text-[10px] shadow-lg">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                {enrollmentStatus === 'completed' ? 'Completed' : 'Enrolled'}
              </Badge>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                  <span>{course.category || 'Uncategorized'}</span>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <span>{getDifficultyLabel(course.difficulty)}</span>
                  {isPaid && !hasEnrolled && (
                    <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                      <Lock className="h-3 w-3 mr-1" />
                      {formatCurrency(course.price, course.currency)}
                    </Badge>
                  )}
                </div>
                <Link href={`/academy/courses/${course.slug}`}>
                  <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
                    {course.title}
                  </h3>
                </Link>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge className={cn(
                  "px-3 py-1 text-xs font-bold border-0",
                  course.is_free ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"
                )}>
                  {course.is_free ? 'Free' : formatCurrency(course.price, course.currency)}
                </Badge>
              </div>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
              {course.short_description || course.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {course.estimated_duration || 0} min
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                {course.lessons_count || 0} lessons
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {course.enrolled_count || 0} students
              </span>
              {course.rating > 0 && (
                <span className="flex items-center gap-1 text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-500" />
                  {course.rating.toFixed(1)}
                </span>
              )}
            </div>
            {hasEnrolled && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{progress || 0}%</span>
                </div>
                <Progress value={progress || 0} className="h-1.5" />
                {daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0 && (
                  <p className="text-xs text-amber-500 mt-1 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {daysRemaining} days left
                  </p>
                )}
              </div>
            )}
            <div className="mt-3 flex items-center gap-2">
              {hasEnrolled ? (
                <Button
                  onClick={() => onContinue(course.slug)}
                  className="gap-2 shadow-lg shadow-primary/20 rounded-xl h-9"
                  size="sm"
                >
                  <Play className="h-3.5 w-3.5" />
                  {enrollmentStatus === 'completed' ? 'Review Course' : 'Continue Learning'}
                </Button>
              ) : isPaid ? (
                <Button
                  onClick={() => onEnroll(course.id)}
                  className="gap-2 rounded-xl h-9 shadow-lg shadow-amber-500/30 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                  size="sm"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Enroll - {formatCurrency(course.price, course.currency)}
                </Button>
              ) : (
                <Button
                  onClick={() => onEnroll(course.id)}
                  className="gap-2 rounded-xl h-9 shadow-lg shadow-emerald-500/30 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                  size="sm"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start Free Course
                </Button>
              )}
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl border-border/40 hover:border-primary/30 transition-all"
                onClick={handleShare}
              >
                {showShare ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Share2 className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  // Grid view
  return (
    <Card
      className={cn(
        "overflow-hidden bg-card/60 backdrop-blur-xl border border-border/40 transition-all duration-300 group",
        "hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5",
        featured && "border-amber-500/30 shadow-amber-500/10",
        isHovered && "transform scale-[1.02]"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-48 bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
        {course.cover_image_url ? (
          <Image
            src={course.cover_image_url}
            alt={course.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">
            📚
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {course.is_featured && (
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg px-3 py-1">
              <Star className="h-3 w-3 mr-1 fill-white" />
              Featured
            </Badge>
          )}
          {isPaid && !hasEnrolled && (
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg px-3 py-1">
              <DollarSign className="h-3 w-3 mr-1" />
              Premium
            </Badge>
          )}
          {hasEnrolled && (
            <Badge className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 text-[10px] shadow-lg px-3 py-1">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              {enrollmentStatus === 'completed' ? 'Completed' : 'Enrolled'}
            </Badge>
          )}
        </div>
        <div className="absolute bottom-3 left-3">
          <Badge className={cn(
            "text-xs font-bold px-4 py-1.5 shadow-lg border-0",
            course.is_free
              ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white"
              : "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
          )}>
            {course.is_free ? 'Free' : formatCurrency(course.price, course.currency)}
          </Badge>
        </div>
        <div className="absolute bottom-3 right-3">
          <Badge className={cn('text-[10px] font-semibold shadow-lg border-0', getDifficultyColor(course.difficulty))}>
            {getDifficultyLabel(course.difficulty)}
          </Badge>
        </div>
      </div>

      <div className="p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
          <span className="font-medium">{course.category || 'Uncategorized'}</span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {course.enrolled_count || 0}
          </span>
          {course.rating > 0 && (
            <>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <span className="flex items-center gap-1 text-amber-500">
                <Star className="h-3 w-3 fill-amber-500" />
                {course.rating.toFixed(1)}
              </span>
            </>
          )}
          {isPaid && !hasEnrolled && (
            <>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                <Lock className="h-3 w-3 mr-1" />
                {formatCurrency(course.price, course.currency)}
              </Badge>
            </>
          )}
        </div>

        <Link href={`/academy/courses/${course.slug}`} className="block">
          <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
            {course.title}
          </h3>
        </Link>

        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {course.short_description || course.description}
        </p>

        <div className="flex items-center gap-3 text-xs text-muted-foreground pt-2 border-t border-border/30">
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {course.estimated_duration || 0} min
          </span>
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            {course.lessons_count || 0} lessons
          </span>
        </div>

        {hasEnrolled && (
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{progress || 0}%</span>
            </div>
            <Progress value={progress || 0} className="h-1.5" />
            {daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0 && (
              <p className="text-xs text-amber-500 mt-1 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {daysRemaining} days left
              </p>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 pt-1">
          {hasEnrolled ? (
            <Button
              onClick={() => onContinue(course.slug)}
              className="flex-1 gap-2 shadow-lg shadow-primary/20 rounded-xl h-10 font-semibold"
              size="sm"
            >
              <Play className="h-3.5 w-3.5" />
              {enrollmentStatus === 'completed' ? 'Review Course' : 'Continue Learning'}
            </Button>
          ) : isPaid ? (
            <Button
              onClick={() => onEnroll(course.id)}
              className="flex-1 gap-2 rounded-xl h-10 font-semibold shadow-lg shadow-amber-500/30 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
              size="sm"
            >
              <Lock className="h-3.5 w-3.5" />
              Enroll - {formatCurrency(course.price, course.currency)}
            </Button>
          ) : (
            <Button
              onClick={() => onEnroll(course.id)}
              className="flex-1 gap-2 rounded-xl h-10 font-semibold shadow-lg shadow-emerald-500/30 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
              size="sm"
            >
              <Play className="h-3.5 w-3.5" />
              Start Free Course
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 flex-shrink-0 rounded-xl border-border/40 hover:border-primary/30 transition-all"
            onClick={handleShare}
          >
            {showShare ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}

function EmptyState({ searchQuery, selectedCategory, selectedDifficulty, onClearFilters }: any) {
  const hasFilters = searchQuery || selectedCategory !== 'all' || selectedDifficulty !== 'all';

  return (
    <div className="text-center py-20 border border-border/40 rounded-3xl bg-card/40 backdrop-blur-xl shadow-lg">
      <div className="flex flex-col items-center gap-4">
        <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <BookOpen className="h-10 w-10 text-muted-foreground/40" />
        </div>
        <div>
          <h3 className="text-xl font-bold">No courses found</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Check back soon for new courses'}
          </p>
        </div>
        {hasFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="rounded-xl mt-2"
          >
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}

function EnrollDialog({ open, onOpenChange, courseId, courses, onConfirm, isProcessing }: any) {
  const course = courses.find((c: any) => c.id === courseId);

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
              <Badge variant="outline" className="rounded-full text-xs capitalize">
                {getDifficultyLabel(course.difficulty)}
              </Badge>
              <Badge variant="outline" className="rounded-full text-xs">
                {course.estimated_duration || 0} min
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
              <span>Full course access</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
              <span>Certificate of completion</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
              <span>Lifetime access</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
              <span>Practice quizzes</span>
            </div>
          </div>

          <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 text-xs text-muted-foreground flex items-start gap-2.5">
            <Shield className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
            <span className="leading-relaxed">
              You&apos;ll be redirected to <strong>Lemon Squeezy</strong> to complete your payment securely.
              After successful payment, you&apos;ll get instant access to this course.
            </span>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)} 
            className="rounded-xl"
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isProcessing}
            className="rounded-xl gap-2 bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all min-w-[140px]"
          >
            {isProcessing ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                Proceed to Checkout
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AcademySkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-8">
          <div className="space-y-4 text-center">
            <Skeleton className="h-8 w-64 mx-auto rounded-xl" />
            <Skeleton className="h-4 w-96 mx-auto rounded-lg" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-[440px] rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AcademyPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Academy page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AcademyContent />
    </ErrorBoundary>
  );
}