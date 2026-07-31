// app/(public)/academy/page.tsx

'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { formatCurrency, getInitials } from '@/lib/utils';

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
  { value: 'all', label: 'All Categories', icon: '📚' },
  { value: 'AI Training', label: 'AI Training', icon: '🤖' },
  { value: 'Prompt Engineering', label: 'Prompt Engineering', icon: '💬' },
  { value: 'Data Annotation', label: 'Data Annotation', icon: '📊' },
  { value: 'Machine Learning', label: 'Machine Learning', icon: '🧠' },
  { value: 'Languages', label: 'Languages', icon: '🌍' },
  { value: 'AI Safety', label: 'AI Safety', icon: '🛡️' },
  { value: 'Career', label: 'Career Development', icon: '💼' },
  { value: 'Software Engineering', label: 'Software Engineering', icon: '💻' },
  { value: 'Mathematics', label: 'Mathematics', icon: '📐' },
];

const LEVELS = [
  { value: 'all', label: 'All Levels' },
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Advanced', label: 'Advanced' },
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
        "overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50 transition-all group",
        "hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5",
        isHovered && "transform scale-[1.02]"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Cover Image */}
      <div className="relative h-48 bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
        {course.cover_image ? (
          <img
            src={course.cover_image}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-background/80 flex items-center justify-center text-4xl">
              {getCategoryIcon(course.category)}
            </div>
          </div>
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {course.is_featured && (
            <Badge className="bg-amber-500/90 text-white border-0 text-[10px] shadow-lg">
              <Star className="h-3 w-3 mr-1 fill-white" />
              Featured
            </Badge>
          )}
          {enrolled && (
            <Badge className="bg-emerald-500/90 text-white border-0 text-[10px] shadow-lg">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              {enrollmentStatus === 'completed' ? 'Completed' : 'Enrolled'}
            </Badge>
          )}
          {enrolled && daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0 && (
            <Badge className="bg-amber-500/90 text-white border-0 text-[10px] shadow-lg animate-pulse">
              <Clock className="h-3 w-3 mr-1" />
              {daysRemaining} days left
            </Badge>
          )}
        </div>

        {/* Price Badge */}
        <div className="absolute bottom-3 left-3">
          <Badge
            className={cn(
              'text-xs font-semibold px-3 py-1 shadow-lg',
              course.price_type === 'paid' && course.price_amount > 0
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0'
                : 'bg-emerald-500/90 text-white border-0'
            )}
          >
            {course.price_type === 'paid' && course.price_amount > 0 ? (
              <>
                <Crown className="h-3 w-3 mr-1" />
                {formatCurrency(course.price_amount, course.currency || 'USD')}
              </>
            ) : (
              'Free'
            )}
          </Badge>
        </div>

        {/* Level Badge */}
        <div className="absolute bottom-3 right-3">
          <Badge className={cn('text-[10px] font-medium border shadow-lg', getLevelColor(course.level))}>
            {course.level}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-3">
        {/* Category & Meta */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{course.category}</span>
          <span className="text-xs text-muted-foreground">•</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            {course.enrolled_count || 0}
          </span>
          {course.rating > 0 && (
            <>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="flex items-center gap-1 text-xs">
                <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                {course.rating.toFixed(1)}
              </span>
            </>
          )}
        </div>

        {/* Title */}
        <Link href={`/academy/${course.slug}`}>
          <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
            {course.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2">
          {course.description}
        </p>

        {/* Skills */}
        {course.skills && course.skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {course.skills.slice(0, 3).map((skill) => (
              <Badge
                key={skill}
                variant="outline"
                className="text-[10px] px-2 py-0.5 bg-muted/30"
              >
                {skill}
              </Badge>
            ))}
            {course.skills.length > 3 && (
              <Badge variant="outline" className="text-[10px] px-2 py-0.5">
                +{course.skills.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground pt-2 border-t border-border/40">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {course.duration}
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" />
            {course.lessons_count} lessons
          </span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="flex items-center gap-1 ml-auto cursor-help">
                  <Eye className="h-3.5 w-3.5" />
                  {course.views || 0}
                </span>
              </TooltipTrigger>
              <TooltipContent>Total views</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Instructor */}
        <div className="flex items-center gap-2 text-xs">
          <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
            {course.instructor_avatar ? (
              <img src={course.instructor_avatar} alt={course.instructor} className="h-full w-full rounded-full object-cover" />
            ) : (
              getInitials(course.instructor)
            )}
          </div>
          <span className="text-muted-foreground">{course.instructor}</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          {enrolled ? (
            <Button
              onClick={() => onContinue(course.slug)}
              className="flex-1 gap-2 shadow-lg shadow-primary/20"
              size="sm"
            >
              <Play className="h-3.5 w-3.5" />
              {enrollmentStatus === 'completed' ? 'Review Course' : 'Continue Learning'}
            </Button>
          ) : (
            <Button
              onClick={() => onEnroll(course.id)}
              className={cn(
                "flex-1 gap-2",
                course.price_type === 'free' 
                  ? "bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-500/20"
                  : "shadow-lg shadow-primary/20"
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
                  className="h-9 w-9 flex-shrink-0"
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
// MAIN COMPONENT
// =============================================

export default function AcademyPage() {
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

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      // Fetch published courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('academy_courses')
        .select('*')
        .eq('is_published', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (coursesError) throw coursesError;

      setCourses(coursesData || []);

      // Calculate stats
      const total = coursesData?.length || 0;
      const paid = coursesData?.filter(c => c.price_type === 'paid' && c.price_amount > 0).length || 0;
      const free = total - paid;
      const featured = coursesData?.filter(c => c.is_featured).length || 0;
      setStats({ total, free, paid, featured });

      // Calculate categories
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

      // Fetch user enrollments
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
  // ENROLLMENT
  // ============================================

  const handleEnroll = async (courseId: string) => {
    if (!user) {
      addError('Please sign in to enroll in courses');
      return;
    }

    const course = courses.find(c => c.id === courseId);
    if (!course) return;

    // Check if already enrolled
    if (enrolledCourseIds.has(courseId)) {
      const enrollment = enrollments.find(e => e.course_id === courseId);
      if (enrollment) {
        const slug = courses.find(c => c.id === courseId)?.slug;
        if (slug) {
          window.location.href = `/academy/${slug}/learn`;
        }
      }
      return;
    }

    // If paid course, redirect to checkout
    if (course.price_type === 'paid' && course.price_amount > 0) {
      setSelectedCourseId(courseId);
      setShowEnrollDialog(true);
      return;
    }

    // Free course - enroll immediately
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
      
      // Navigate to course
      window.location.href = `/academy/${course.slug}/learn`;

    } catch (error: any) {
      console.error('Error enrolling:', error);
      addError('Failed to enroll in course');
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleContinue = (slug: string) => {
    window.location.href = `/academy/${slug}/learn`;
  };

  // ============================================
  // FILTER & SORT
  // ============================================

  const filteredCourses = useMemo(() => {
    let filtered = [...courses];

    // Search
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

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(course => course.category === selectedCategory);
    }

    // Level filter
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(course => course.level === selectedLevel);
    }

    // Sort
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
              <Skeleton className="h-8 w-64 mx-auto" />
              <Skeleton className="h-4 w-96 mx-auto" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-[420px] rounded-xl" />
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
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background pt-12 pb-16">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 gap-1.5 px-4 py-1.5">
              <GraduationCap className="h-3.5 w-3.5" />
              AI Seeker Academy
            </Badge>

            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              Master AI Training &{' '}
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Shape the Future
              </span>
            </h1>

            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
              Gain hands-on skills in Prompt Engineering, Data Annotation, RLHF, and AI Safety. 
              Get certified and fast-track your AI career.
            </p>

            {/* Stats */}
            {stats && (
              <div className="flex flex-wrap justify-center gap-6 pt-2 text-sm">
                <div className="flex items-center gap-2 bg-background/50 px-4 py-2 rounded-full border border-border/50">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="font-semibold">{stats.total}</span>
                  <span className="text-muted-foreground">Courses</span>
                </div>
                <div className="flex items-center gap-2 bg-background/50 px-4 py-2 rounded-full border border-border/50">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="font-semibold">15,000+</span>
                  <span className="text-muted-foreground">Students</span>
                </div>
                <div className="flex items-center gap-2 bg-background/50 px-4 py-2 rounded-full border border-border/50">
                  <Award className="h-4 w-4 text-primary" />
                  <span className="font-semibold">8</span>
                  <span className="text-muted-foreground">Certifications</span>
                </div>
                <div className="flex items-center gap-2 bg-background/50 px-4 py-2 rounded-full border border-border/50">
                  <Star className="h-4 w-4 text-amber-500" />
                  <span className="font-semibold">4.8</span>
                  <span className="text-muted-foreground">Avg Rating</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="sticky top-16 z-30 bg-background/80 backdrop-blur-xl border-b">
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col md:flex-row gap-3 items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search courses, skills, topics, or instructors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-11 bg-background/50 border-border/60 rounded-xl focus:ring-2 focus:ring-primary/20"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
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
                  className="h-11 px-4 rounded-xl gap-2"
                >
                  <Filter className="h-4 w-4" />
                  Filters
                  {(selectedCategory !== 'all' || selectedLevel !== 'all') && (
                    <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center rounded-full">
                      {(selectedCategory !== 'all' ? 1 : 0) + (selectedLevel !== 'all' ? 1 : 0)}
                    </Badge>
                  )}
                </Button>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-11 w-[150px] rounded-xl border-border/60 bg-background/50">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex gap-1 border rounded-xl p-0.5 bg-background/50">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="icon"
                    className="h-9 w-9 rounded-lg"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="icon"
                    className="h-9 w-9 rounded-lg"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Filter Panel */}
            {showFilters && (
              <div className="pt-3 border-t border-border/40 space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground font-medium mb-2">Categories</p>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((category) => (
                      <button
                        key={category.value}
                        onClick={() => setSelectedCategory(category.value)}
                        className={cn(
                          'px-3 py-1.5 rounded-full text-xs font-medium transition-all border',
                          selectedCategory === category.value
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                        )}
                      >
                        <span className="mr-1">{category.icon}</span>
                        {category.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground font-medium mb-2">Level</p>
                  <div className="flex flex-wrap gap-2">
                    {LEVELS.map((level) => (
                      <button
                        key={level.value}
                        onClick={() => setSelectedLevel(level.value)}
                        className={cn(
                          'px-3 py-1.5 rounded-full text-xs font-medium transition-all border',
                          selectedLevel === level.value
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-background hover:bg-muted text-muted-foreground border-border/60'
                        )}
                      >
                        {level.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Active Filters */}
                {(selectedCategory !== 'all' || selectedLevel !== 'all' || searchQuery) && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/30">
                    <span className="text-xs text-muted-foreground">Active filters:</span>
                    {selectedCategory !== 'all' && (
                      <Badge variant="secondary" className="text-xs gap-1">
                        Category: {selectedCategory}
                        <button onClick={() => setSelectedCategory('all')}>
                          <X className="h-3 w-3 ml-1 hover:text-destructive" />
                        </button>
                      </Badge>
                    )}
                    {selectedLevel !== 'all' && (
                      <Badge variant="secondary" className="text-xs gap-1">
                        Level: {selectedLevel}
                        <button onClick={() => setSelectedLevel('all')}>
                          <X className="h-3 w-3 ml-1 hover:text-destructive" />
                        </button>
                      </Badge>
                    )}
                    {searchQuery && (
                      <Badge variant="secondary" className="text-xs gap-1">
                        Search: {searchQuery}
                        <button onClick={() => setSearchQuery('')}>
                          <X className="h-3 w-3 ml-1 hover:text-destructive" />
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
                      className="h-6 text-xs text-muted-foreground hover:text-foreground"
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
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{filteredCourses.length}</span> of{' '}
                <span className="font-semibold text-foreground">{courses.length}</span> courses
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Found {filteredCourses.filter(c => c.is_featured).length} featured</span>
              </div>
            </div>

            <div className={cn(
              "grid gap-6",
              viewMode === 'grid' 
                ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" 
                : "grid-cols-1"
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
          <div className="text-center py-16 border rounded-xl bg-muted/10">
            <div className="flex flex-col items-center gap-3">
              <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center">
                <BookOpen className="h-8 w-8 text-muted-foreground/60" />
              </div>
              <h3 className="text-xl font-semibold">No courses found</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                {searchQuery || selectedCategory !== 'all' || selectedLevel !== 'all'
                  ? 'Try adjusting your search or filters to see more results'
                  : 'Check back soon for new courses'}
              </p>
              {(searchQuery || selectedCategory !== 'all' || selectedLevel !== 'all') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setSelectedLevel('all');
                  }}
                  className="mt-2"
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" />
              Premium Course
            </DialogTitle>
            <DialogDescription>
              This is a premium course. You'll be redirected to complete your enrollment.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {selectedCourseId && (() => {
              const course = courses.find(c => c.id === selectedCourseId);
              if (!course) return null;
              return (
                <>
                  <div className="p-4 bg-muted/20 rounded-lg border border-border/50">
                    <p className="font-medium">{course.title}</p>
                    <p className="text-sm text-muted-foreground mt-1">{course.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                        {formatCurrency(course.price_amount, course.currency || 'USD')}
                      </Badge>
                      <Badge variant="outline">{course.level}</Badge>
                    </div>
                  </div>
                  <div className="bg-muted/30 p-3 rounded-lg text-xs text-muted-foreground flex items-start gap-2">
                    <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
                    <span>
                      You'll be redirected to complete payment and gain full access to this course.
                    </span>
                  </div>
                </>
              );
            })()}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEnrollDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                setShowEnrollDialog(false);
                // Redirect to checkout or payment page
                addSuccess('Redirecting to checkout...');
              }}
              className="gap-2"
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