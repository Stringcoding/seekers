'use client';

import { Suspense,  useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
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
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Zap,
  Target,
  ArrowRight,
  Calendar,
  BookMarked,
  Flame,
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
  FileCheck,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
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

// Dynamic imports for performance
const ChoicesSelect = dynamic(
  () => import('@/components/ui/choices-select').then((mod) => mod.ChoicesSelect),
  { 
    ssr: false, 
    loading: () => <div className="h-11 w-full rounded-xl bg-muted/20 animate-pulse border border-border/40" /> 
  }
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
  // Instructor info
  instructor: string | null;
  instructor_avatar: string | null;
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

interface Category {
  name: string;
  count: number;
  icon?: string;
}

interface Stats {
  total: number;
  free: number;
  paid: number;
  featured: number;
  beginner: number;
  intermediate: number;
  advanced: number;
  expert: number;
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
  { value: 'newest', label: '🕐 Newest' },
  { value: 'popular', label: '🔥 Most Popular' },
  { value: 'highest_rated', label: '⭐ Highest Rated' },
  { value: 'price_low', label: '💰 Price: Low to High' },
  { value: 'price_high', label: '💰 Price: High to Low' },
  { value: 'featured', label: '👑 Featured First' },
];

const ITEMS_PER_PAGE = 12;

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

const getDifficultyEmoji = (level: string) => {
  const emojis: Record<string, string> = {
    'beginner': '🌱',
    'intermediate': '🌿',
    'advanced': '🚀',
    'expert': '🏆',
  };
  return emojis[level] || '📚';
};

const getCategoryIcon = (category: string | null) => {
  const icons: Record<string, string> = {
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
  return icons[category || ''] || '📚';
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

// ✅ FIXED: Pure function for calculating days remaining
const calculateDaysRemaining = (expiresAt: string | null): number | null => {
  if (!expiresAt) return null;
  const diff = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
};

// =============================================
// MAIN COMPONENT
// =============================================

function CoursesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  // ✅ FIXED: Use selectedCountry instead of country
  const { selectedCountry } = useCountry();
  const supabase = createClient();

  // State
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams?.get('category') || 'all');
  const [selectedDifficulty, setSelectedDifficulty] = useState(searchParams?.get('level') || 'all');
  const [sortBy, setSortBy] = useState(searchParams?.get('sort') || 'newest');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [stats, setStats] = useState<Stats | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [studentCount, setStudentCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Refs
  const fetchedRef = useRef(false);
  const isInitialMount = useRef(true);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      // Build query
      let query = supabase
        .from('academy_courses')
        .select(`
          *,
          academy_lessons(count),
          academy_course_enrollments(count)
        `, { count: 'exact' })
        .eq('status', 'published');

      // Search
      if (searchQuery) {
        const queryText = searchQuery.toLowerCase();
        query = query.or(
          `title.ilike.%${queryText}%,` +
          `short_description.ilike.%${queryText}%,` +
          `description.ilike.%${queryText}%,` +
          `category.ilike.%${queryText}%`
        );
      }

      // Category filter
      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory);
      }

      // Difficulty filter
      if (selectedDifficulty !== 'all') {
        query = query.eq('difficulty', selectedDifficulty);
      }

      // Sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'popular':
          query = query.order('enrolled_count', { ascending: false });
          break;
        case 'highest_rated':
          query = query.order('rating', { ascending: false });
          break;
        case 'price_low':
          query = query.order('price', { ascending: true });
          break;
        case 'price_high':
          query = query.order('price', { ascending: false });
          break;
        case 'featured':
          query = query.order('is_featured', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data: coursesData, error: coursesError, count } = await query;

      if (coursesError) throw coursesError;

      // Transform to include aggregated counts
      const transformedCourses = coursesData?.map(course => ({
        ...course,
        lessons_count: course.academy_lessons?.[0]?.count || 0,
        enrolled_count: course.academy_course_enrollments?.[0]?.count || 0,
      })) || [];

      setCourses(transformedCourses);
      setTotalCount(count || 0);
      setTotalPages(Math.ceil((count || 0) / ITEMS_PER_PAGE));

      // 2. Calculate stats
      const allCourses = transformedCourses;
      const total = allCourses.length;
      const free = allCourses.filter(c => c.is_free).length;
      const paid = total - free;
      const featured = allCourses.filter(c => c.is_featured).length;
      const beginner = allCourses.filter(c => c.difficulty === 'beginner').length;
      const intermediate = allCourses.filter(c => c.difficulty === 'intermediate').length;
      const advanced = allCourses.filter(c => c.difficulty === 'advanced').length;
      const expert = allCourses.filter(c => c.difficulty === 'expert').length;

      setStats({ total, free, paid, featured, beginner, intermediate, advanced, expert });

      // 3. Get categories with counts
      const categoryMap = new Map<string, number>();
      allCourses.forEach(c => {
        if (c.category) {
          categoryMap.set(c.category, (categoryMap.get(c.category) || 0) + 1);
        }
      });
      const categoryList = Array.from(categoryMap.entries()).map(([name, count]) => ({
        name,
        count,
        icon: getCategoryIcon(name),
      }));
      setCategories(categoryList);

      // 4. Get student count
      const { count: totalStudents, error: studentError } = await supabase
        .from('academy_course_enrollments')
        .select('user_id', { count: 'exact', head: true });

      if (!studentError) {
        setStudentCount(totalStudents || 0);
      }

      // 5. If logged in, fetch enrollments
      if (user) {
        const { data: enrollmentsData, error: enrollmentsError } = await supabase
          .from('academy_course_enrollments')
          .select('*')
          .eq('user_id', user.id);

        if (enrollmentsError) throw enrollmentsError;
        setEnrollments(enrollmentsData || []);

        const enrolledSet = new Set(
          (enrollmentsData || [])
            .filter((e: any) => e.status === 'active' || e.status === 'completed')
            .map((e: any) => e.course_id)
        );
        setEnrolledCourseIds(enrolledSet);
      }

    } catch (error: any) {
      console.error('Error fetching courses:', error);
      addError('Failed to load courses');
    } finally {
      setIsLoading(false);
    }
  }, [supabase, addError, user, searchQuery, selectedCategory, selectedDifficulty, sortBy, currentPage]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchData();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchData]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (selectedDifficulty !== 'all') params.set('level', selectedDifficulty);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    if (currentPage > 1) params.set('page', String(currentPage));
    
    const newUrl = `/academy/courses${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [searchQuery, selectedCategory, selectedDifficulty, sortBy, currentPage]);

  // ✅ FIXED: Reset page on filter change - using ref to track previous values
  const prevSearchQuery = useRef(searchQuery);
  const prevSelectedCategory = useRef(selectedCategory);
  const prevSelectedDifficulty = useRef(selectedDifficulty);
  const prevSortBy = useRef(sortBy);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const hasChanged = 
      prevSearchQuery.current !== searchQuery ||
      prevSelectedCategory.current !== selectedCategory ||
      prevSelectedDifficulty.current !== selectedDifficulty ||
      prevSortBy.current !== sortBy;

    if (hasChanged) {
      prevSearchQuery.current = searchQuery;
      prevSelectedCategory.current = selectedCategory;
      prevSelectedDifficulty.current = selectedDifficulty;
      prevSortBy.current = sortBy;
      setCurrentPage(1);
    }
  }, [searchQuery, selectedCategory, selectedDifficulty, sortBy]);

  // ============================================
  // ENROLLMENT LOGIC
  // ============================================

  const handleEnroll = async (courseId: string) => {
    if (!user) {
      addError('Please sign in to enroll in courses');
      router.push('/sign-in?redirect=/academy/courses');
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
    setIsEnrolling(true);
    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 90); // 90 days access

      const { error } = await supabase
        .from('academy_course_enrollments')
        .insert({
          user_id: user.id,
          course_id: courseId,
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

  const handleContinue = (slug: string) => {
    router.push(`/academy/courses/${slug}/learn`);
  };

  // ============================================
  // HELPERS
  // ============================================

  const isEnrolled = (courseId: string) => {
    return enrolledCourseIds.has(courseId);
  };

  const getEnrollmentStatus = (courseId: string) => {
    const enrollment = enrollments.find(e => e.course_id === courseId);
    return enrollment?.status || null;
  };

  const getCourseProgress = (courseId: string) => {
    const enrollment = enrollments.find(e => e.course_id === courseId);
    return enrollment?.progress || 0;
  };

  const getDaysRemaining = (courseId: string) => {
    const enrollment = enrollments.find(e => e.course_id === courseId);
    return calculateDaysRemaining(enrollment?.expires_at || null);
  };

  const copyCourseLink = async (slug: string) => {
    const url = `${window.location.origin}/academy/courses/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(slug);
    addSuccess('Course link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) {
    return <CoursesSkeleton />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header Section */}
      <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-primary/5 via-background to-background pt-8 pb-12">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 gap-2 px-4 py-1.5 rounded-full text-sm font-medium">
                  <GraduationCap className="h-4 w-4" />
                  Courses
                </Badge>
                {stats && (
                  <Badge variant="outline" className="bg-background/60 text-muted-foreground border-border/40 px-3 py-1.5 rounded-full text-xs">
                    {totalCount} courses
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight mt-2">
                Explore AI Courses
              </h1>
              <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
                Master AI training, data annotation, and evaluation through structured courses designed by industry experts.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href="/academy/assessments">
                      <Button variant="outline" className="gap-2 rounded-xl border-border/50">
                        <Target className="h-4 w-4" />
                        Assessments
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>Test your skills with assessments</TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href="/academy/practice">
                      <Button variant="outline" className="gap-2 rounded-xl border-border/50">
                        <Brain className="h-4 w-4" />
                        Practice
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>Practice with AI questions</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          {/* Stats */}
          {stats && (
            <div className="flex flex-wrap gap-3 mt-6">
              <StatPill icon={BookOpen} label="Total" value={stats.total} color="primary" />
              <StatPill icon={Crown} label="Featured" value={stats.featured} color="amber" />
              <StatPill icon={CheckCircle2} label="Free" value={stats.free} color="emerald" />
              <StatPill icon={Lock} label="Premium" value={stats.paid} color="blue" />
              <StatPill icon={getDifficultyEmoji('beginner')} label="Beginner" value={stats.beginner} color="emerald" />
              <StatPill icon={getDifficultyEmoji('intermediate')} label="Intermediate" value={stats.intermediate} color="amber" />
              <StatPill icon={getDifficultyEmoji('advanced')} label="Advanced" value={stats.advanced} color="rose" />
              <StatPill icon={getDifficultyEmoji('expert')} label="Expert" value={stats.expert} color="purple" />
            </div>
          )}
        </div>
      </section>

      {/* Search & Filters */}
      <CoursesFilters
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
        totalCount={totalCount}
        filteredCount={courses.length}
      />

      {/* Courses Grid */}
      <section className="container mx-auto px-4 py-8 max-w-7xl">
        {courses.length > 0 ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{courses.length}</span> of{' '}
                <span className="font-semibold text-foreground">{totalCount}</span> courses
                {courses.length < totalCount && (
                  <span className="text-xs text-muted-foreground ml-1">
                    ({Math.round((courses.length / totalCount) * 100)}% shown)
                  </span>
                )}
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {selectedCategory !== 'all' && (
                  <Badge variant="outline" className="text-[10px] rounded-full px-2.5 py-0.5 border-primary/30 text-primary bg-primary/5">
                    {selectedCategory}
                  </Badge>
                )}
                {selectedDifficulty !== 'all' && (
                  <Badge variant="outline" className="text-[10px] rounded-full px-2.5 py-0.5 border-primary/30 text-primary bg-primary/5">
                    {getDifficultyLabel(selectedDifficulty)}
                  </Badge>
                )}
                {searchQuery && (
                  <Badge variant="outline" className="text-[10px] rounded-full px-2.5 py-0.5 border-primary/30 text-primary bg-primary/5">
                    &quot;{searchQuery}&quot;
                  </Badge>
                )}
              </div>
            </div>

            <div className={cn(
              "gap-6",
              viewMode === 'grid'
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3"
                : "space-y-4"
            )}>
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  isEnrolled={isEnrolled(course.id)}
                  enrollmentStatus={getEnrollmentStatus(course.id)}
                  progress={getCourseProgress(course.id)}
                  daysRemaining={getDaysRemaining(course.id)}
                  onEnroll={handleEnroll}
                  onContinue={handleContinue}
                  onCopyLink={copyCourseLink}
                  viewMode={viewMode}
                  copiedId={copiedId}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-4 border-t border-border/30">
                <p className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="gap-1 rounded-xl"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                          className={cn(
                            "w-9 h-9 rounded-xl",
                            currentPage === pageNum && "shadow-lg shadow-primary/20"
                          )}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="gap-1 rounded-xl"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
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

      {/* Enroll Dialog */}
      <EnrollDialog
        open={showEnrollDialog}
        onOpenChange={setShowEnrollDialog}
        courseId={selectedCourseId}
        courses={courses}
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

function StatPill({ icon, label, value, color = 'primary' }: any) {
  // ✅ FIXED: Properly typed color mapping
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    rose: 'bg-rose-500/5 text-rose-500 border-rose-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  };

  const colorClass = colorClasses[color] || colorClasses.primary;

  return (
    <div className={cn(
      "flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium backdrop-blur-md bg-background/40",
      colorClass
    )}>
      <span>{icon}</span>
      <span className="font-bold">{value}</span>
      <span className="text-muted-foreground/80">{label}</span>
    </div>
  );
}

function CoursesFilters({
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
  totalCount,
  filteredCount,
}: any) {
  const hasActiveFilters = selectedCategory !== 'all' || selectedDifficulty !== 'all' || searchQuery;

  return (
    <section className="sticky top-16 z-30 bg-background/80 backdrop-blur-xl border-b border-border/40 shadow-sm">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col md:flex-row gap-3 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses by title, description, category, or instructor..."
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
                className={cn(
                  "h-11 px-4 rounded-xl gap-2 border-border/40 hover:border-primary/30 transition-all",
                  hasActiveFilters && "border-primary/50 bg-primary/5"
                )}
              >
                <Filter className="h-4 w-4" />
                Filters
                {hasActiveFilters && (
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
                      {categories.find((c: any) => c.name === category.value)?.count > 0 && (
                        <span className="ml-1 text-[10px] text-muted-foreground/60">
                          ({categories.find((c: any) => c.name === category.value)?.count})
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Difficulty Level</p>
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

              {hasActiveFilters && (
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
  onCopyLink,
  viewMode,
  copiedId,
}: any) {
  const [isHovered, setIsHovered] = useState(false);

  if (viewMode === 'list') {
    return (
      <Card
        className={cn(
          "overflow-hidden bg-card/60 backdrop-blur-xl border border-border/40 transition-all duration-300",
          "hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5",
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
                {getCategoryIcon(course.category)}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
            {course.is_featured && (
              <Badge className="absolute top-2 right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg">
                <Star className="h-3 w-3 mr-1 fill-white" />
                Featured
              </Badge>
            )}
            {isEnrolled && (
              <Badge className="absolute bottom-2 left-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 text-[10px] shadow-lg">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                {enrollmentStatus === 'completed' ? 'Completed' : 'Enrolled'}
              </Badge>
            )}
            {daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0 && isEnrolled && (
              <Badge className="absolute bottom-2 right-2 bg-gradient-to-r from-amber-500 to-red-500 text-white border-0 text-[10px] shadow-lg animate-pulse">
                <Clock className="h-3 w-3 mr-1" />
                {daysRemaining}d left
              </Badge>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{course.category || 'Uncategorized'}</span>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <span className="flex items-center gap-1">
                    {getDifficultyEmoji(course.difficulty)}
                    {getDifficultyLabel(course.difficulty)}
                  </span>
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
                </div>
                <Link href={`/academy/courses/${course.slug}`}>
                  <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
                    {course.title}
                  </h3>
                </Link>
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                  {course.short_description || course.description}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge className={cn(
                  "px-3 py-1.5 text-sm font-bold border-0 shadow-lg",
                  course.is_free 
                    ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-emerald-500/30" 
                    : "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/30"
                )}>
                  {course.is_free ? 'Free' : formatCurrency(course.price, course.currency)}
                </Badge>
              </div>
            </div>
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
                <Calendar className="h-3.5 w-3.5" />
                {getTimeAgo(course.created_at)}
              </span>
              {course.instructor && (
                <>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <span className="flex items-center gap-1.5">
                    {course.instructor_avatar ? (
                      <div className="relative h-5 w-5 rounded-full overflow-hidden">
                        <Image 
                          src={course.instructor_avatar} 
                          alt={course.instructor} 
                          fill
                          className="object-cover"
                          sizes="20px"
                        />
                      </div>
                    ) : (
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-[8px] font-bold text-primary">
                        {getInitials(course.instructor)}
                      </div>
                    )}
                    {course.instructor}
                  </span>
                </>
              )}
            </div>
            {isEnrolled && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{progress || 0}%</span>
                </div>
                <Progress value={progress || 0} className="h-1.5 bg-muted/30" />
              </div>
            )}
            <div className="mt-3 flex items-center gap-2">
              {isEnrolled ? (
                <Button
                  onClick={() => onContinue(course.slug)}
                  className="gap-2 shadow-lg shadow-primary/20 rounded-xl h-9 px-5"
                  size="sm"
                >
                  <Play className="h-3.5 w-3.5" />
                  {enrollmentStatus === 'completed' ? 'Review Course' : 'Continue Learning'}
                </Button>
              ) : (
                <Button
                  onClick={() => onEnroll(course.id)}
                  className={cn(
                    "gap-2 rounded-xl h-9 px-5 shadow-lg transition-all",
                    course.is_free
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30"
                      : "bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50"
                  )}
                  size="sm"
                >
                  {course.is_free ? (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Start Free Course
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      Enroll Now
                    </>
                  )}
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3 rounded-xl border-border/40 hover:border-primary/30 transition-all gap-1.5"
                onClick={() => onCopyLink(course.slug)}
              >
                {copiedId === course.slug ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
              </Button>
              <Link href={`/academy/courses/${course.slug}`}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 px-3 rounded-xl text-muted-foreground hover:text-primary transition-colors"
                >
                  <Eye className="h-3.5 w-3.5" />
                </Button>
              </Link>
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
        isHovered && "transform scale-[1.02]"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-52 bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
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
            {getCategoryIcon(course.category)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        
        {/* Top badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {course.is_featured && (
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg px-3 py-1">
              <Star className="h-3 w-3 mr-1 fill-white" />
              Featured
            </Badge>
          )}
          {isEnrolled && (
            <Badge className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 text-[10px] shadow-lg px-3 py-1">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              {enrollmentStatus === 'completed' ? 'Completed' : 'Enrolled'}
            </Badge>
          )}
        </div>

        {/* Bottom badges */}
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
          <Badge className={cn(
            "text-xs font-bold px-3.5 py-1.5 shadow-lg border-0",
            course.is_free
              ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-emerald-500/30"
              : "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/30"
          )}>
            {course.is_free ? 'Free' : formatCurrency(course.price, course.currency)}
          </Badge>
          <Badge className={cn(
            'text-[10px] font-semibold shadow-lg border-0',
            getDifficultyColor(course.difficulty)
          )}>
            {getDifficultyEmoji(course.difficulty)} {getDifficultyLabel(course.difficulty)}
          </Badge>
        </div>

        {daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0 && isEnrolled && (
          <div className="absolute bottom-3 right-3">
            <Badge className="bg-gradient-to-r from-amber-500 to-red-500 text-white border-0 text-[10px] shadow-lg animate-pulse px-3 py-1">
              <Clock className="h-3 w-3 mr-1" />
              {daysRemaining}d left
            </Badge>
          </div>
        )}
      </div>

      <div className="p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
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
          <span className="flex items-center gap-1.5 ml-auto">
            <Eye className="h-3.5 w-3.5" />
            {course.views || 0}
          </span>
        </div>

        {course.instructor && (
          <div className="flex items-center gap-2 text-xs">
            <div className="relative h-6 w-6 rounded-full overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
              {course.instructor_avatar ? (
                <Image src={course.instructor_avatar} alt={course.instructor} fill className="object-cover" sizes="24px" />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-[10px] font-bold text-primary">
                  {getInitials(course.instructor)}
                </div>
              )}
            </div>
            <span className="text-muted-foreground">{course.instructor}</span>
            <span className="text-muted-foreground/60 text-[10px]">• {getTimeAgo(course.created_at)}</span>
          </div>
        )}

        {isEnrolled && (
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{progress || 0}%</span>
            </div>
            <Progress value={progress || 0} className="h-1.5 bg-muted/30" />
          </div>
        )}

        <div className="flex items-center gap-2 pt-1">
          {isEnrolled ? (
            <Button
              onClick={() => onContinue(course.slug)}
              className="flex-1 gap-2 shadow-lg shadow-primary/20 rounded-xl h-10 font-semibold"
              size="sm"
            >
              <Play className="h-3.5 w-3.5" />
              {enrollmentStatus === 'completed' ? 'Review Course' : 'Continue Learning'}
            </Button>
          ) : (
            <Button
              onClick={() => onEnroll(course.id)}
              className={cn(
                "flex-1 gap-2 rounded-xl h-10 font-semibold shadow-lg transition-all",
                course.is_free
                  ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30"
                  : "bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50"
              )}
              size="sm"
            >
              {course.is_free ? (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Start Free Course
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Enroll Now
                </>
              )}
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 flex-shrink-0 rounded-xl border-border/40 hover:border-primary/30 transition-all"
            onClick={() => onCopyLink(course.slug)}
          >
            {copiedId === course.slug ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
          </Button>
          <Link href={`/academy/courses/${course.slug}`}>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 flex-shrink-0 rounded-xl text-muted-foreground hover:text-primary transition-colors"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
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

function EnrollDialog({ open, onOpenChange, courseId, courses, onConfirm }: any) {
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
            This is a premium course. You&apos;ll be redirected to complete your enrollment.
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
                {getDifficultyLabel(course.difficulty)}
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

function CoursesSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-8">
          <div className="space-y-4 text-center">
            <Skeleton className="h-8 w-64 mx-auto rounded-xl" />
            <Skeleton className="h-4 w-96 mx-auto rounded-lg" />
          </div>
          <div className="flex flex-wrap gap-2">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-8 w-20 rounded-full" />
            ))}
          </div>
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-11 flex-1 rounded-xl" />
            <Skeleton className="h-11 w-32 rounded-xl" />
            <Skeleton className="h-11 w-32 rounded-xl" />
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

// =============================================
// EXPORT WITH ERROR BOUNDARY + SUSPENSE
// =============================================

export default function CoursesPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Courses page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <Suspense fallback={<CoursesSkeleton />}>
        <CoursesContent />
      </Suspense>
    </ErrorBoundary>
  );
}