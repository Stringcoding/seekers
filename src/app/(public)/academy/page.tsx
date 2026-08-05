'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Info,
  GraduationCap,
  Sparkles,
  Clock,
  Award,
  Users,
  BookOpen,
  ChevronRight,
  Star,
  CheckCircle2,
  Brain,
  Code,
  Languages,
  PenTool,
  Target,
  Shield,
  Rocket,
  Search,
  Filter,
  Loader2,
  Crown,
  Play,
  Lock,
  Calendar,
  X,
  TrendingUp,
  Zap,
  Globe,
  BarChart3,
  Trophy,
  Medal,
  Gem,
  Diamond,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Flame,
  Timer,
  MessageCircle,
  Share2,
  Heart,
  Eye,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  Grid3X3,
  List,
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
// ✅ FIX 1: Added Error Boundary import
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ✅ DYNAMIC IMPORT WITH SSR DISABLED - THIS FIXES THE document is not defined ERROR
const ChoicesSelect = dynamic(
  () => import('@/components/ui/choices-select').then((mod) => mod.ChoicesSelect),
  { 
    ssr: false,
    loading: () => (
      <div className="h-11 w-full rounded-xl bg-muted/20 animate-pulse border border-border/40" />
    )
  }
);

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

// =============================================
// TYPES
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string | null;
  cover_image: string | null;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  price_type: 'free' | 'paid';
  price_amount: number;
  currency: string;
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

interface Enrollment {
  id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  expires_at: string;
  enrolled_at: string;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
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

const LEVELS = [
  { value: 'all', label: 'All Levels' },
  { value: 'Beginner', label: '🌱 Beginner' },
  { value: 'Intermediate', label: '🌿 Intermediate' },
  { value: 'Advanced', label: '🚀 Advanced' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'highest_rated', label: 'Highest Rated' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface CourseCardProps {
  course: Course;
  enrolled: boolean;
  enrollmentStatus: string | null;
  daysRemaining: number | null;
  onEnroll: (courseId: string) => void;
  onContinue: (slug: string) => void;
}

function CourseCard({
  course,
  enrolled,
  enrollmentStatus,
  daysRemaining,
  onEnroll,
  onContinue
}: CourseCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      'Beginner': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      'Intermediate': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
      'Advanced': 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    };
    return colors[level] || 'bg-muted/10 text-muted-foreground border-border/20';
  };

  const getCategoryIcon = (category: string) => {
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
    return icons[category] || '📚';
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/academy/${course.slug}`;
    await navigator.clipboard.writeText(url);
    setShowShare(true);
    setTimeout(() => setShowShare(false), 2000);
  };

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
      {/* Ambient Glow */}
      <div className="absolute -right-20 -top-20 w-40 h-40 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all pointer-events-none" />

      {/* Cover Image */}
      <div className="relative h-48 bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
        {course.cover_image ? (
          <img
            src={course.cover_image}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-background/80 backdrop-blur-md flex items-center justify-center text-4xl border border-border/40 shadow-lg">
              {getCategoryIcon(course.category)}
            </div>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {course.is_featured && (
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] shadow-lg px-3 py-1">
              <Star className="h-3 w-3 mr-1 fill-white" />
              Featured
            </Badge>
          )}
          {enrolled && (
            <Badge className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 text-[10px] shadow-lg px-3 py-1">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              {enrollmentStatus === 'completed' ? 'Completed' : 'Enrolled'}
            </Badge>
          )}
          {enrolled && daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0 && (
            <Badge className="bg-gradient-to-r from-amber-500 to-red-500 text-white border-0 text-[10px] shadow-lg px-3 py-1 animate-pulse">
              <Clock className="h-3 w-3 mr-1" />
              {daysRemaining} days left
            </Badge>
          )}
        </div>

        {/* Price Badge */}
        <div className="absolute bottom-3 left-3">
          <Badge
            className={cn(
              'text-xs font-bold px-4 py-1.5 shadow-lg border-0',
              course.price_type === 'paid' && course.price_amount > 0
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                : 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
            )}
          >
            {course.price_type === 'paid' && course.price_amount > 0 ? (
              <>
                <Crown className="h-3 w-3 mr-1.5" />
                {formatCurrency(course.price_amount, course.currency || 'USD')}
              </>
            ) : (
              'Free'
            )}
          </Badge>
        </div>

        {/* Level Badge */}
        <div className="absolute bottom-3 right-3">
          <Badge className={cn('text-[10px] font-semibold shadow-lg border-0', getLevelColor(course.level))}>
            {course.level}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-3 relative z-10">
        {/* Category & Meta */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium">{course.category}</span>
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

        {/* Title */}
        <Link href={`/academy/${course.slug}`} className="block group/title">
          <h3 className="font-bold text-lg group-hover/title:text-primary transition-colors line-clamp-1">
            {course.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {course.description}
        </p>

        {/* Skills */}
        {course.skills && course.skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {course.skills.slice(0, 3).map((skill) => (
              <Badge
                key={skill}
                variant="outline"
                className="text-[10px] px-2.5 py-0.5 bg-muted/30 border-border/40 rounded-full"
              >
                {skill}
              </Badge>
            ))}
            {course.skills.length > 3 && (
              <Badge variant="outline" className="text-[10px] px-2.5 py-0.5 rounded-full">
                +{course.skills.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground pt-2 border-t border-border/30">
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {course.duration}
          </span>
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            {course.lessons_count} lessons
          </span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="flex items-center gap-1.5 ml-auto cursor-help">
                  <Eye className="h-3.5 w-3.5" />
                  {course.views || 0}
                </span>
              </TooltipTrigger>
              <TooltipContent>Total views</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Instructor */}
        <div className="flex items-center gap-2.5 text-xs">
          <div className="h-6 w-6 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20">
            {course.instructor_avatar ? (
              <img src={course.instructor_avatar} alt={course.instructor} className="h-full w-full rounded-full object-cover" />
            ) : (
              getInitials(course.instructor)
            )}
          </div>
          <span className="text-muted-foreground font-medium">{course.instructor}</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          {enrolled ? (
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
                course.price_type === 'free'
                  ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30"
                  : "bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50"
              )}
              size="sm"
            >
              {course.price_type === 'free' ? (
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
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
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
              </TooltipTrigger>
              <TooltipContent>Share course</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// ✅ FIX 2: Main Content Component (renamed)
// =============================================

function AcademyContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const { country } = useCountry();
  const supabase = createClient();

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const [stats, setStats] = useState<{ total: number; free: number; paid: number; featured: number } | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  // ✅ FIX 3: Add student count state
  const [studentCount, setStudentCount] = useState<number>(15000);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      const { data: coursesData, error: coursesError } = await supabase
        .from('academy_courses')
        .select('*')
        .eq('is_published', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (coursesError) throw coursesError;

      setCourses(coursesData || []);

      // ✅ FIX 3: Fetch actual student count from enrollments
      const { count: totalStudents, error: studentError } = await supabase
        .from('academy_enrollments')
        .select('user_id', { count: 'exact', head: true });

      if (!studentError && totalStudents !== null) {
        // Use actual distinct user count
        const { data: distinctUsers, error: distinctError } = await supabase
          .from('academy_enrollments')
          .select('user_id', { count: 'exact', head: false })
          .limit(10000);

        if (!distinctError && distinctUsers) {
          const uniqueUserIds = new Set(distinctUsers.map(e => e.user_id));
          setStudentCount(uniqueUserIds.size || totalStudents);
        } else {
          setStudentCount(totalStudents || 15000);
        }
      }

      const total = coursesData?.length || 0;
      const paid = coursesData?.filter(c => c.price_type === 'paid' && c.price_amount > 0).length || 0;
      const free = total - paid;
      const featured = coursesData?.filter(c => c.is_featured).length || 0;
      setStats({ total, free, paid, featured });

      const categoryMap = new Map<string, number>();
      coursesData?.forEach(c => {
        if (c.category) {
          categoryMap.set(c.category, (categoryMap.get(c.category) || 0) + 1);
        }
      });
      const categoryList = Array.from(categoryMap.entries()).map(([name, count]) => ({
        id: name.toLowerCase().replace(/\s+/g, '-'),
        name,
        icon: '📚',
        count,
      }));
      setCategories(categoryList);

      if (user) {
        const { data: enrollmentsData, error: enrollmentsError } = await supabase
          .from('academy_enrollments')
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
  }, [supabase, addError, user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ============================================
  // ENROLLMENT - ✅ FIX 4: Use router for navigation
  // ============================================

  const handleEnroll = async (courseId: string) => {
    if (!user) {
      addError('Please sign in to enroll in courses');
      return;
    }

    const course = courses.find(c => c.id === courseId);
    if (!course) return;

    if (enrolledCourseIds.has(courseId)) {
      const enrollment = enrollments.find(e => e.course_id === courseId);
      if (enrollment) {
        const slug = courses.find(c => c.id === courseId)?.slug;
        if (slug) {
          router.push(`/academy/${slug}/learn`);
        }
      }
      return;
    }

    if (course.price_type === 'paid' && course.price_amount > 0) {
      setSelectedCourseId(courseId);
      setShowEnrollDialog(true);
      return;
    }

    setIsEnrolling(true);
    try {
      const { error } = await supabase
        .from('academy_enrollments')
        .insert({
          user_id: user.id,
          course_id: courseId,
          status: 'active',
          progress: 0,
          enrolled_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
          payment_status: 'paid',
          amount_paid: 0,
        });

      if (error) throw error;

      addSuccess(`Successfully enrolled in "${course.title}"!`);
      fetchData();
      router.push(`/academy/${course.slug}/learn`);

    } catch (error: any) {
      console.error('Error enrolling:', error);
      addError('Failed to enroll in course');
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleContinue = (slug: string) => {
    router.push(`/academy/${slug}/learn`);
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
        course.description.toLowerCase().includes(query) ||
        course.skills.some(skill => skill.toLowerCase().includes(query)) ||
        course.instructor.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query)
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(course => course.category === selectedCategory);
    }

    if (selectedLevel !== 'all') {
      filtered = filtered.filter(course => course.level === selectedLevel);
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
        filtered.sort((a, b) => (a.price_amount || 0) - (b.price_amount || 0));
        break;
      case 'price_high':
        filtered.sort((a, b) => (b.price_amount || 0) - (a.price_amount || 0));
        break;
      default:
        break;
    }

    return filtered;
  }, [courses, searchQuery, selectedCategory, selectedLevel, sortBy]);

  // ============================================
  // GET USER ENROLLMENT
  // ============================================

  const getUserEnrollment = (courseId: string) => {
    return enrollments.find(e => e.course_id === courseId);
  };

  const isEnrolled = (courseId: string) => {
    return enrolledCourseIds.has(courseId);
  };

  const getEnrollmentStatus = (courseId: string) => {
    const enrollment = getUserEnrollment(courseId);
    if (!enrollment) return null;
    return enrollment.status;
  };

  const getDaysRemaining = (courseId: string) => {
    const enrollment = getUserEnrollment(courseId);
    if (!enrollment || !enrollment.expires_at) return null;
    const diff = Math.ceil((new Date(enrollment.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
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

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Hero Section */}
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
                <div className="flex items-center gap-2.5 bg-background/60 backdrop-blur-md px-5 py-2.5 rounded-full border border-border/40 shadow-lg">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="font-bold text-lg">{stats.total}</span>
                  <span className="text-muted-foreground text-sm">Courses</span>
                </div>
                {/* ✅ FIX 3: Use dynamic student count */}
                <div className="flex items-center gap-2.5 bg-background/60 backdrop-blur-md px-5 py-2.5 rounded-full border border-border/40 shadow-lg">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="font-bold text-lg">{studentCount > 0 ? `${studentCount}+` : '15,000+'}</span>
                  <span className="text-muted-foreground text-sm">Students</span>
                </div>
                <div className="flex items-center gap-2.5 bg-background/60 backdrop-blur-md px-5 py-2.5 rounded-full border border-border/40 shadow-lg">
                  <Award className="h-4 w-4 text-primary" />
                  <span className="font-bold text-lg">8</span>
                  <span className="text-muted-foreground text-sm">Certifications</span>
                </div>
                <div className="flex items-center gap-2.5 bg-background/60 backdrop-blur-md px-5 py-2.5 rounded-full border border-border/40 shadow-lg">
                  <Star className="h-4 w-4 text-amber-500" />
                  <span className="font-bold text-lg">4.8</span>
                  <span className="text-muted-foreground text-sm">Avg Rating</span>
                </div>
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

      {/* Search & Filters */}
      <section className="sticky top-16 z-30 bg-background/80 backdrop-blur-xl border-b border-border/40 shadow-sm">
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col md:flex-row gap-3 items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search courses, skills, topics, or instructors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-11 h-11 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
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
                  onClick={() => setShowFilters(!showFilters)}
                  className="h-11 px-4 rounded-xl gap-2 border-border/40 hover:border-primary/30 transition-all"
                >
                  <Filter className="h-4 w-4" />
                  Filters
                  {(selectedCategory !== 'all' || selectedLevel !== 'all') && (
                    <Badge variant="secondary" className="ml-0.5 h-5 w-5 p-0 flex items-center justify-center rounded-full text-[10px] bg-primary/20">
                      {(selectedCategory !== 'all' ? 1 : 0) + (selectedLevel !== 'all' ? 1 : 0)}
                    </Badge>
                  )}
                </Button>

                <div className="w-[150px]">
                  <ChoicesSelect
                    value={sortBy}
                    onChange={(value) => setSortBy(value)}
                    options={SORT_OPTIONS}
                    placeholder="Sort by"
                    className="h-11"
                  />
                </div>

                <div className="flex gap-0.5 border border-border/40 rounded-xl p-0.5 bg-background/50">
                  <button
                    onClick={() => setViewMode('grid')}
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
                    onClick={() => setViewMode('list')}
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
                        onClick={() => setSelectedCategory(category.value)}
                        className={cn(
                          'px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border',
                          selectedCategory === category.value
                            ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                            : 'bg-background/50 hover:bg-muted/30 text-muted-foreground border-border/50 hover:border-primary/30'
                        )}
                      >
                        <span className="mr-1">{category.label.split(' ')[0]}</span>
                        {category.label.split(' ').slice(1).join(' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Level</p>
                  <div className="flex flex-wrap gap-2">
                    {LEVELS.map((level) => (
                      <button
                        key={level.value}
                        onClick={() => setSelectedLevel(level.value)}
                        className={cn(
                          'px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border',
                          selectedLevel === level.value
                            ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                            : 'bg-background/50 hover:bg-muted/30 text-muted-foreground border-border/50 hover:border-primary/30'
                        )}
                      >
                        {level.label}
                      </button>
                    ))}
                  </div>
                </div>

                {(selectedCategory !== 'all' || selectedLevel !== 'all' || searchQuery) && (
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/20">
                    <span className="text-xs font-medium text-muted-foreground">Active filters:</span>
                    {selectedCategory !== 'all' && (
                      <Badge variant="secondary" className="text-xs gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                        {selectedCategory}
                        <button onClick={() => setSelectedCategory('all')} className="hover:text-destructive transition-colors ml-0.5">
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )}
                    {selectedLevel !== 'all' && (
                      <Badge variant="secondary" className="text-xs gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                        {selectedLevel}
                        <button onClick={() => setSelectedLevel('all')} className="hover:text-destructive transition-colors ml-0.5">
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )}
                    {searchQuery && (
                      <Badge variant="secondary" className="text-xs gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                        &quot;{searchQuery}&quot;
                        <button onClick={() => setSearchQuery('')} className="hover:text-destructive transition-colors ml-0.5">
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedCategory('all');
                        setSelectedLevel('all');
                        setSearchQuery('');
                        setSortBy('newest');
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

      {/* Courses Grid */}
      <section className="container mx-auto px-4 py-8 max-w-7xl">
        {filteredCourses.length > 0 ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{filteredCourses.length}</span> of{' '}
                <span className="font-semibold text-foreground">{courses.length}</span> courses
                {filteredCourses.length < courses.length && (
                  <span className="text-xs text-muted-foreground ml-1">
                    ({Math.round((filteredCourses.length / courses.length) * 100)}% shown)
                  </span>
                )}
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="outline" className="text-[10px] rounded-full px-2.5 py-0.5 border-amber-500/30 text-amber-500 bg-amber-500/5">
                  <Star className="h-3 w-3 mr-0.5 fill-amber-500" />
                  {filteredCourses.filter(c => c.is_featured).length} featured
                </Badge>
                <Badge variant="outline" className="text-[10px] rounded-full px-2.5 py-0.5 border-emerald-500/30 text-emerald-500 bg-emerald-500/5">
                  <Users className="h-3 w-3 mr-0.5" />
                  {filteredCourses.filter(c => c.price_type === 'free').length} free
                </Badge>
              </div>
            </div>

            <div className={cn(
              "gap-6",
              viewMode === 'grid'
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                : "space-y-4"
            )}>
              {filteredCourses.map((course) => {
                const enrolled = isEnrolled(course.id);
                const daysRemaining = getDaysRemaining(course.id);
                const status = getEnrollmentStatus(course.id);

                return (
                  <CourseCard
                    key={course.id}
                    course={course}
                    enrolled={enrolled}
                    enrollmentStatus={status}
                    daysRemaining={daysRemaining}
                    onEnroll={handleEnroll}
                    onContinue={handleContinue}
                  />
                );
              })}
            </div>
          </>
        ) : (
          <div className="text-center py-20 border border-border/40 rounded-3xl bg-card/40 backdrop-blur-xl shadow-lg">
            <div className="flex flex-col items-center gap-4">
              <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
                <BookOpen className="h-10 w-10 text-muted-foreground/40" />
              </div>
              <div>
                <h3 className="text-xl font-bold">No courses found</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1">
                  {searchQuery || selectedCategory !== 'all' || selectedLevel !== 'all'
                    ? 'Try adjusting your search or filters to see more results'
                    : 'Check back soon for new courses'}
                </p>
              </div>
              {(searchQuery || selectedCategory !== 'all' || selectedLevel !== 'all') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setSelectedLevel('all');
                  }}
                  className="rounded-xl mt-2"
                >
                  Clear filters
                </Button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Enroll Dialog - Premium Course */}
      <Dialog open={showEnrollDialog} onOpenChange={setShowEnrollDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Crown className="h-5 w-5 text-amber-500" />
              </div>
              Premium Course
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              This is a premium course. You'll be redirected to complete your enrollment.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {selectedCourseId && (() => {
              const course = courses.find(c => c.id === selectedCourseId);
              if (!course) return null;
              return (
                <>
                  <div className="p-5 bg-muted/20 rounded-2xl border border-border/40 space-y-2">
                    <p className="font-bold text-base">{course.title}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 px-3 py-1">
                        {formatCurrency(course.price_amount, course.currency || 'USD')}
                      </Badge>
                      <Badge variant="outline" className="rounded-full">{course.level}</Badge>
                      <Badge variant="outline" className="rounded-full">{course.duration}</Badge>
                    </div>
                  </div>
                  <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 text-xs text-muted-foreground flex items-start gap-2.5">
                    <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
                    <span className="leading-relaxed">
                      You'll be redirected to complete payment and gain full access to this course.
                    </span>
                  </div>
                </>
              );
            })()}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEnrollDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={() => {
                setShowEnrollDialog(false);
                addSuccess('Redirecting to checkout...');
                // ✅ FIX 5: This is a placeholder - actual payment integration needed
                // TODO: Integrate with Lemon Squeezy or Stripe
                // window.location.href = `/api/checkout?course=${selectedCourseId}`;
              }}
              className="rounded-xl gap-2 bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all"
            >
              <Lock className="h-4 w-4" />
              Proceed to Checkout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// ✅ FIX 1: MAIN EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AcademyPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Academy page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AcademyContent />
    </ErrorBoundary>
  );
}