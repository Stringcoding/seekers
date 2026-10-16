'use client';

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';

import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Filter,
  GraduationCap,
  Grid3X3,
  Info,
  List,
  Lock,
  Search,
  SlidersHorizontal,
  Target,
  Users,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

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
import { ErrorBoundary } from '@/components/shared/error-boundary';

const ChoicesSelect = dynamic(
  () =>
    import('@/components/ui/choices-select').then(
      (mod) => mod.ChoicesSelect,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-11 w-full animate-pulse rounded-xl border border-border/40 bg-muted/30" />
    ),
  },
);

/* =========================================================
   TYPES
========================================================= */

interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  short_description?: string | null;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  duration: string;
  lessons: number;
  students: number;
  rating: number;
  category: string;
  icon: string;
  image?: string;
  isPopular: boolean;
  isNew: boolean;
  isFeatured: boolean;
  price: string | number;
  progress: number;
  instructor: {
    name: string;
    role: string;
    avatar: string;
    bio?: string;
  };
  thumbnail_url?: string | null;
  cover_image_url?: string | null;
  difficulty?: string;
  estimated_duration?: number;
  is_free?: boolean;
  currency?: string;
  is_featured?: boolean;
  status?: string;
  created_at?: string;
  updated_at?: string;
  lessons_count?: number;
  enrolled_count?: number;
  reviews_count?: number;
  views?: number;
  instructor_name?: string | null;
  instructor_avatar?: string | null;
  instructor_bio?: string | null;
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

/* =========================================================
   CONSTANTS
========================================================= */

const ITEMS_PER_PAGE = 12;

const CATEGORIES = [
  { value: 'all', label: 'All Courses', icon: '📚' },
  { value: 'AI Training', label: 'AI Training', icon: '🤖' },
  { value: 'Prompt Engineering', label: 'Prompt Engineering', icon: '💬' },
  { value: 'Data Annotation', label: 'Data Annotation', icon: '📊' },
  { value: 'Machine Learning', label: 'Machine Learning', icon: '🧠' },
  { value: 'Languages', label: 'Languages', icon: '🌍' },
  { value: 'AI Safety', label: 'AI Safety', icon: '🛡️' },
  { value: 'Career', label: 'Career', icon: '💼' },
  {
    value: 'Software Engineering',
    label: 'Software Engineering',
    icon: '💻',
  },
  { value: 'Mathematics', label: 'Mathematics', icon: '📐' },
];

const DIFFICULTY_LEVELS = [
  { value: 'all', label: 'All Levels', icon: '📚' },
  { value: 'beginner', label: 'Beginner', icon: '🌱' },
  { value: 'intermediate', label: 'Intermediate', icon: '🌿' },
  { value: 'advanced', label: 'Advanced', icon: '🚀' },
  { value: 'expert', label: 'Expert', icon: '🏆' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'highest_rated', label: 'Highest Rated' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'featured', label: 'Featured First' },
];

const LEVEL_STYLES: Record<string, string> = {
  Beginner: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  Advanced: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  Expert: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
};

const GRADIENT_COLORS = [
  'from-blue-500/30 to-indigo-600/20 border-blue-500/30 text-blue-300',
  'from-emerald-500/30 to-teal-600/20 border-emerald-500/30 text-emerald-300',
  'from-purple-500/30 to-pink-600/20 border-purple-500/30 text-purple-300',
  'from-amber-500/30 to-orange-600/20 border-amber-500/30 text-amber-300',
  'from-rose-500/30 to-red-600/20 border-rose-500/30 text-rose-300',
  'from-cyan-500/30 to-blue-600/20 border-cyan-500/30 text-cyan-300',
];

/* =========================================================
   HELPERS
========================================================= */

function formatCurrency(
  amount: number,
  currency = 'USD',
): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getDifficultyLabel(level: string): string {
  const labels: Record<string, string> = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    expert: 'Expert',
  };
  return labels[level] || level;
}

function getDifficultyEmoji(level: string): string {
  const emojis: Record<string, string> = {
    beginner: '🌱',
    intermediate: '🌿',
    advanced: '🚀',
    expert: '🏆',
  };
  return emojis[level] || '📚';
}

function getCategoryIcon(category: string | null): string {
  const icons: Record<string, string> = {
    'AI Training': '🤖',
    'Prompt Engineering': '💬',
    'Data Annotation': '📊',
    'Machine Learning': '🧠',
    Languages: '🌍',
    'AI Safety': '🛡️',
    Career: '💼',
    'Software Engineering': '💻',
    Mathematics: '📐',
  };
  return icons[category || ''] || '📚';
}

function calculateDaysRemaining(
  expiresAt: string | null,
): number | null {
  if (!expiresAt) return null;
  return Math.ceil(
    (new Date(expiresAt).getTime() - Date.now()) /
      (1000 * 60 * 60 * 24),
  );
}

function getInitials(name: string): string {
  if (!name?.trim()) return '?';
  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getLevelStyle(level: string) {
  return LEVEL_STYLES[level] || 'bg-white/10 text-muted-foreground border-white/10';
}

function getGradientColor(index: number) {
  return GRADIENT_COLORS[index % GRADIENT_COLORS.length];
}

/* =========================================================
   COURSE CARD COMPONENT (Embedded)
========================================================= */

function CourseCard({
  course,
  userProgress,
  viewMode = 'grid',
  onEnroll,
  onContinue,
  onCopyLink,
  onPractice,
  copiedId,
  isProcessing,
}: {
  course: Course;
  userProgress?: {
    status?: string;
    progress?: number;
    current_lesson_id?: string | null;
    days_remaining?: number | null;
    payment_status?: string;
    amount_paid?: number;
  };
  viewMode?: 'grid' | 'list';
  onEnroll?: (courseId: string) => void;
  onContinue?: (slug: string) => void;
  onCopyLink?: (slug: string) => void;
  onPractice?: (slug: string) => void;
  copiedId?: string | null;
  isProcessing?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);

  const isEnrolled = userProgress?.status && userProgress.status !== 'not_enrolled';
  const isCompleted = userProgress?.status === 'completed';
  const progress = userProgress?.progress || 0;
  const isFree = course.is_free ?? true;

  const courseImage = course.image || course.cover_image_url || course.thumbnail_url || undefined;
  const difficultyConfig = course.difficulty ? getDifficultyConfig(course.difficulty) : null;

  function getDifficultyConfig(difficulty: string) {
    const configs: Record<string, { label: string; emoji: string; color: string }> = {
      beginner: {
        label: 'Beginner',
        emoji: '🌱',
        color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      },
      intermediate: {
        label: 'Intermediate',
        emoji: '🌿',
        color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      },
      advanced: {
        label: 'Advanced',
        emoji: '🚀',
        color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
      },
      expert: {
        label: 'Expert',
        emoji: '🏆',
        color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
      },
    };
    return configs[difficulty] || configs.beginner;
  }

  const handleEnroll = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isEnrolled) {
      onContinue?.(course.slug);
      return;
    }
    onEnroll?.(course.id);
  };

  const handlePractice = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onPractice?.(course.slug);
  };

  return (
    <div
      className={cn(
        'p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10',
        'hover:bg-white/10 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10',
        'transition-all duration-300 flex flex-col justify-between h-full relative overflow-hidden',
        viewMode === 'list' && 'md:flex-row md:items-center gap-6',
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Top Glow Accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="space-y-4 flex-1">
        {/* Card Media */}
        <div
          className={cn(
            'w-full h-44 rounded-2xl bg-gradient-to-br flex flex-col items-center justify-center text-4xl border shadow-inner relative overflow-hidden transition-transform duration-500',
            getGradientColor(0),
            isHovered && 'scale-[1.02]',
          )}
        >
          {courseImage ? (
            <img
              src={courseImage}
              alt={course.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="flex flex-col items-center gap-2 z-10">
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-primary shadow-xl">
                {getCategoryIcon(course.category)}
              </div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {course.category}
              </span>
            </div>
          )}

          {/* Badges over media */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-20">
            {course.isFeatured && (
              <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold shadow-lg flex items-center gap-1 border border-white/20">
                <Crown className="h-3 w-3" />
                Featured
              </span>
            )}
            {isEnrolled && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/80 backdrop-blur-md text-white text-[11px] font-bold shadow-lg flex items-center gap-1 border border-white/20">
                <CheckCircle2 className="h-3 w-3" />
                {isCompleted ? 'Completed' : 'Enrolled'}
              </span>
            )}
          </div>

          {/* Price badge */}
          <div className="absolute bottom-3 left-3 z-20">
            <Badge
              className={cn(
                'text-xs font-bold px-4 py-1.5 shadow-lg border-0',
                isFree
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
                  : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
              )}
            >
              {isFree ? 'Free' : formatCurrency(Number(course.price) || 0, course.currency || 'USD')}
            </Badge>
          </div>

          {/* Difficulty badge */}
          {difficultyConfig && (
            <div className="absolute bottom-3 right-3 z-20">
              <Badge className={cn('text-[10px] font-semibold shadow-lg border-0', difficultyConfig.color)}>
                {difficultyConfig.emoji} {difficultyConfig.label}
              </Badge>
            </div>
          )}
        </div>

        {/* Title & Info */}
        <div className="space-y-2">
          <Link href={`/academy/courses/${course.slug}`}>
            <h3 className="font-bold text-lg font-heading text-foreground group-hover:text-primary transition-colors line-clamp-1">
              {course.title}
            </h3>
          </Link>

          {viewMode === 'grid' && (
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {course.short_description || course.description}
            </p>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold border', getLevelStyle(course.level))}>
              {course.level}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-muted-foreground text-xs font-medium border border-white/10 flex items-center gap-1">
              <Clock className="h-3 w-3 text-primary/70" />
              {course.duration}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-muted-foreground text-xs font-medium border border-white/10 flex items-center gap-1">
              <BookOpen className="h-3 w-3 text-primary/70" />
              {course.lessons} lessons
            </span>
            {course.rating > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-amber-400 text-xs font-medium border border-white/10 flex items-center gap-1">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {course.rating.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        {/* Instructor */}
        {course.instructor && (
          <div className="flex items-center gap-2.5 pt-2 border-t border-white/5">
            <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary overflow-hidden">
              {course.instructor.avatar ? (
                <img
                  src={course.instructor.avatar}
                  alt={course.instructor.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                getInitials(course.instructor.name)
              )}
            </div>
            <div className="text-xs">
              <span className="font-medium text-foreground">{course.instructor.name}</span>
              <span className="text-muted-foreground block text-[10px]">{course.instructor.role}</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className={cn(
        'mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-4',
        viewMode === 'list' && 'mt-0 pt-0 border-t-0 md:border-l md:pl-6 md:min-w-[240px] flex-col md:items-end justify-center',
      )}>
        <div>
          <div className="font-mono font-bold text-lg text-primary">
            {isFree ? 'Free' : `$${course.price}`}
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3 text-primary/70" />
              {course.students.toLocaleString()}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-amber-400 font-semibold">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {course.rating.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Practice Button */}
          <Link href={`/academy/practice/${course.slug}`}>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-10 w-10 flex-shrink-0 rounded-xl border-border/40 hover:border-primary/30 transition-all"
              aria-label="Practice"
            >
              <Brain className="h-4 w-4" />
            </Button>
          </Link>

          {/* Enroll/Continue */}
          <Button
            onClick={handleEnroll}
            disabled={isProcessing}
            className={cn(
              'rounded-xl gap-2 font-semibold shadow-lg transition-all h-10 px-4',
              isEnrolled
                ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30'
                : isFree
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/30 hover:shadow-amber-500/50',
            )}
          >
            {isEnrolled ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                {isCompleted ? 'Review' : 'Continue'}
              </>
            ) : isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                {isFree ? 'Start Free' : 'Enroll Now'}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      {isEnrolled && (
        <div className="mt-4 pt-3 border-t border-white/5 space-y-1.5">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-muted-foreground">Course Progress</span>
            <span className="text-primary font-bold">{progress}%</span>
          </div>
          <Progress value={progress} className="h-1.5 bg-white/10" />
        </div>
      )}
    </div>
  );
}

// Helper component for loading state
const Loader2 = ({ className }: { className?: string }) => (
  <svg
    className={cn('animate-spin', className)}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

const Star = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
  </svg>
);

/* =========================================================
   MAIN CONTENT
========================================================= */

function CoursesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = useMemo(() => createClient(), []);

  /* -------------------------------------------------------
     URL INITIAL STATE
  ------------------------------------------------------- */

  const [searchQuery, setSearchQuery] = useState(
    searchParams.get('q') || '',
  );

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'all',
  );

  const [selectedDifficulty, setSelectedDifficulty] = useState(
    searchParams.get('level') || 'all',
  );

  const [sortBy, setSortBy] = useState(
    searchParams.get('sort') || 'newest',
  );

  const [currentPage, setCurrentPage] = useState(
    Number(searchParams.get('page') || 1),
  );

  /* -------------------------------------------------------
     DATA STATE
  ------------------------------------------------------- */

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [studentCount, setStudentCount] = useState(0);

  /* -------------------------------------------------------
     UI STATE
  ------------------------------------------------------- */

  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  /* =======================================================
     FETCH DATA
  ======================================================= */

  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      // Get total count
      let countQuery = supabase
        .from('academy_courses')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'published');

      if (searchQuery.trim()) {
        const search = searchQuery.trim();
        countQuery = countQuery.or(
          `title.ilike.%${search}%,` +
          `short_description.ilike.%${search}%,` +
          `description.ilike.%${search}%,` +
          `category.ilike.%${search}%`
        );
      }

      if (selectedCategory !== 'all') {
        countQuery = countQuery.eq('category', selectedCategory);
      }

      if (selectedDifficulty !== 'all') {
        countQuery = countQuery.eq('difficulty', selectedDifficulty);
      }

      const { count: totalCountResult, error: countError } = await countQuery;

      if (countError) throw countError;

      const total = totalCountResult || 0;
      setTotalCount(total);
      setTotalPages(Math.ceil(total / ITEMS_PER_PAGE));

      // Fetch paginated data
      let query = supabase
        .from('academy_courses')
        .select('*')
        .eq('status', 'published');

      if (searchQuery.trim()) {
        const search = searchQuery.trim();
        query = query.or(
          `title.ilike.%${search}%,` +
          `short_description.ilike.%${search}%,` +
          `description.ilike.%${search}%,` +
          `category.ilike.%${search}%`
        );
      }

      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory);
      }

      if (selectedDifficulty !== 'all') {
        query = query.eq('difficulty', selectedDifficulty);
      }

      switch (sortBy) {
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
          query = query
            .order('is_featured', { ascending: false })
            .order('created_at', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error } = await query;

      if (error) throw error;

      const transformedCourses: Course[] = (data || []).map((course: any): Course => {
        const levelMap: Record<string, Course['level']> = {
          beginner: 'Beginner',
          intermediate: 'Intermediate',
          advanced: 'Advanced',
          expert: 'Expert',
        };

        return {
          id: course.id,
          slug: course.slug,
          title: course.title,
          description: course.description || course.short_description || 'Explore this course and build practical AI skills.',
          short_description: course.short_description || 'A comprehensive course to build your AI skills.',
          level: levelMap[course.difficulty] || 'Beginner',
          duration: `${course.estimated_duration || 0} min`,
          lessons: course.lessons_count || 0,
          students: course.enrolled_count || 0,
          rating: course.rating || 0,
          category: course.category || 'General',
          icon: getCategoryIcon(course.category) || '📚',
          image: course.cover_image_url || course.thumbnail_url || undefined,
          isPopular: false,
          isNew: false,
          isFeatured: course.is_featured || false,
          price: course.is_free ? 'Free' : (course.price || 0),
          progress: 0,
          instructor: {
            name: course.instructor || 'AI Seeker Academy',
            role: 'Course Instructor',
            avatar: course.instructor_avatar || '',
            bio: course.instructor_bio || '',
          },
          thumbnail_url: course.thumbnail_url,
          cover_image_url: course.cover_image_url,
          difficulty: course.difficulty,
          estimated_duration: course.estimated_duration,
          is_free: course.is_free,
          currency: course.currency,
          is_featured: course.is_featured,
          status: course.status,
          created_at: course.created_at,
          updated_at: course.updated_at,
          lessons_count: course.lessons_count || 0,
          enrolled_count: course.enrolled_count || 0,
          reviews_count: Number(course.reviews_count || 0),
          views: Number(course.views || 0),
          instructor_name: course.instructor,
          instructor_avatar: course.instructor_avatar,
          instructor_bio: course.instructor_bio || null,
        };
      });

      setCourses(transformedCourses);

      // Stats
      setStats({
        total: total,
        free: transformedCourses.filter((c) => c.is_free).length,
        paid: transformedCourses.filter((c) => !c.is_free).length,
        featured: transformedCourses.filter((c) => c.is_featured).length,
        beginner: transformedCourses.filter((c) => c.difficulty === 'beginner').length,
        intermediate: transformedCourses.filter((c) => c.difficulty === 'intermediate').length,
        advanced: transformedCourses.filter((c) => c.difficulty === 'advanced').length,
        expert: transformedCourses.filter((c) => c.difficulty === 'expert').length,
      });

      // Category counts
      const categoryMap = new Map<string, number>();
      transformedCourses.forEach((course) => {
        if (!course.category) return;
        categoryMap.set(course.category, (categoryMap.get(course.category) || 0) + 1);
      });
      setCategories(
        Array.from(categoryMap.entries()).map(([name, count]) => ({
          name,
          count,
        })),
      );

      // Total students
      const { count: totalStudents } = await supabase
        .from('academy_course_enrollments')
        .select('user_id', { count: 'exact', head: true });
      setStudentCount(totalStudents || 0);

      // User enrollments
      if (user) {
        const { data: enrollmentData, error: enrollmentError } = await supabase
          .from('academy_course_enrollments')
          .select('*')
          .eq('user_id', user.id);

        if (enrollmentError) throw enrollmentError;
        setEnrollments(enrollmentData || []);
      } else {
        setEnrollments([]);
      }
    } catch (error) {
      console.error('Error fetching academy courses:', error);
      addError('Failed to load academy courses.');
    } finally {
      setIsLoading(false);
    }
  }, [
    supabase,
    user,
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    sortBy,
    currentPage,
    addError,
  ]);

  /* =======================================================
     FETCH WHEN FILTERS / PAGE CHANGE
  ======================================================= */

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* =======================================================
     RESET PAGE WHEN FILTER CHANGES
  ======================================================= */

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedDifficulty, sortBy]);

  /* =======================================================
     URL SYNC
  ======================================================= */

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (selectedDifficulty !== 'all') params.set('level', selectedDifficulty);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    if (currentPage > 1) params.set('page', String(currentPage));

    const queryString = params.toString();
    const url = queryString ? `/academy/courses?${queryString}` : '/academy/courses';
    window.history.replaceState({}, '', url);
  }, [searchQuery, selectedCategory, selectedDifficulty, sortBy, currentPage]);

  /* =======================================================
     ENROLLMENT
  ======================================================= */

  const handleEnroll = async (courseId: string) => {
    if (!user) {
      addError('Please sign in to enroll in courses.');
      router.push('/sign-in?redirect=/academy/courses');
      return;
    }

    const course = courses.find((item) => item.id === courseId);
    if (!course) return;

    const existingEnrollment = enrollments.find(
      (item) => item.course_id === courseId,
    );

    if (existingEnrollment) {
      router.push(`/academy/courses/${course.slug}/learn`);
      return;
    }

    if (!course.is_free) {
      setSelectedCourseId(courseId);
      setShowEnrollDialog(true);
      return;
    }

    setIsEnrolling(true);

    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 90);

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

      addSuccess(`Successfully enrolled in "${course.title}".`);
      await fetchData();
      router.push(`/academy/courses/${course.slug}/learn`);
    } catch (error) {
      console.error('Enrollment error:', error);
      addError('Failed to enroll in this course.');
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleContinue = (slug: string) => {
    if (!slug) return;
    router.push(`/academy/courses/${slug}/learn`);
  };

  /* =======================================================
     HELPERS
  ======================================================= */

  const getEnrollment = useCallback(
    (courseId: string) => enrollments.find((enrollment) => enrollment.course_id === courseId),
    [enrollments],
  );

  const copyCourseLink = async (slug: string) => {
    if (!slug) return;
    try {
      const url = `${window.location.origin}/academy/courses/${slug}`;
      await navigator.clipboard.writeText(url);
      setCopiedId(slug);
      addSuccess('Course link copied.');
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      addError('Unable to copy course link.');
    }
  };

  const selectedCourse = courses.find((course) => course.id === selectedCourseId) || null;

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <CoursesSkeleton />;
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95">
        <div className="container mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/academy" className="group flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight">AI Seeker Academy</p>
              <p className="hidden text-xs text-muted-foreground sm:block">Learn. Practice. Certify.</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link href="/academy">
              <Button variant="ghost" className="rounded-xl text-muted-foreground hover:text-foreground">
                Academy
              </Button>
            </Link>
            <Link href="/academy/courses">
              <Button className="rounded-xl">Courses</Button>
            </Link>
            <Link href="/academy/practice">
              <Button variant="ghost" className="gap-2 rounded-xl text-muted-foreground hover:text-foreground">
                <Brain className="h-4 w-4" />
                Practice
              </Button>
            </Link>
            <Link href="/academy/assessments">
              <Button variant="ghost" className="gap-2 rounded-xl text-muted-foreground hover:text-foreground">
                <Target className="h-4 w-4" />
                Assessments
              </Button>
            </Link>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <Link href="/academy/practice">
              <Button variant="outline" size="sm" className="rounded-xl">
                Practice
              </Button>
            </Link>
            <Link href="/academy/assessments">
              <Button size="sm" className="rounded-xl">
                Assess
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/[0.07] via-background to-background" />
        <div className="absolute -right-32 -top-40 -z-10 h-[500px] w-[500px] rounded-full bg-primary/[0.08] blur-[120px]" />

        <div className="container mx-auto max-w-7xl px-4 py-10 md:py-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_400px] lg:items-center">
            <div className="max-w-3xl">
              <Badge variant="outline" className="mb-5 gap-2 rounded-full border-primary/20 bg-primary/5 px-3 py-1.5 text-primary">
                <GraduationCap className="h-4 w-4" />
                AI Seeker Academy
              </Badge>

              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Master AI skills.
                <span className="block text-primary">Become job-ready.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                Build practical AI skills through structured courses, hands-on practice, assessments, and
                certification — then use your skills to discover relevant AI opportunities.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button
                  size="lg"
                  className="gap-2 rounded-xl px-6 shadow-lg shadow-primary/20"
                  onClick={() => {
                    document.getElementById('course-library')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Explore Courses
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <Link href="/academy/assessments">
                  <Button size="lg" variant="outline" className="gap-2 rounded-xl px-6">
                    <Target className="h-4 w-4" />
                    View Assessments
                  </Button>
                </Link>
              </div>
            </div>

            {/* Learning path */}
            <div className="rounded-3xl border border-border/40 bg-card/60 p-5 shadow-xl shadow-black/[0.03] backdrop-blur-xl">
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">Your learning path</p>
                <h2 className="mt-1 text-lg font-bold">From learning to opportunity</h2>
              </div>
              <div className="space-y-2">
                <AcademyStep icon={BookOpen} number="01" title="Learn" description="Structured AI courses" active />
                <JourneyConnector />
                <AcademyStep icon={Brain} number="02" title="Practice" description="Build practical skills" />
                <JourneyConnector />
                <AcademyStep icon={Target} number="03" title="Assess" description="Prove your knowledge" />
                <JourneyConnector />
                <AcademyStep icon={Award} number="04" title="Certify" description="Unlock opportunities" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-border/40 bg-muted/[0.18]">
        <div className="container mx-auto max-w-7xl px-4 py-4">
          <div className="grid grid-cols-2 divide-x divide-border/40 sm:grid-cols-4">
            <AcademyStat icon={BookOpen} value={totalCount} label="Courses" />
            <AcademyStat icon={CheckCircle2} value={stats?.free || 0} label="Free courses" />
            <AcademyStat icon={Crown} value={stats?.featured || 0} label="Featured" />
            <AcademyStat icon={Users} value={studentCount} label="Learners" />
          </div>
        </div>
      </section>

      {/* Search / Toolbar */}
      <section id="course-library" className="sticky top-0 z-30 border-b border-border/40 bg-background/95 shadow-sm backdrop-blur-xl">
        <div className="container mx-auto max-w-7xl px-4 py-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search courses, AI skills, topics..."
                className="h-11 rounded-xl border-border/40 bg-muted/[0.18] pl-11 pr-10 focus-visible:ring-primary/30"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters((value) => !value)}
                className={cn(
                  'h-11 gap-2 rounded-xl lg:hidden',
                  showFilters && 'border-primary/40 bg-primary/5 text-primary',
                )}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </Button>

              <div className="w-[165px]">
                <ChoicesSelect value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} placeholder="Sort" className="h-11" />
              </div>

              <div className="hidden items-center gap-1 rounded-xl border border-border/40 bg-muted/[0.15] p-1 sm:flex">
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'rounded-lg p-2 transition',
                    viewMode === 'grid'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'rounded-lg p-2 transition',
                    viewMode === 'list'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {showFilters && (
            <div className="mt-3 border-t border-border/30 pt-4 lg:hidden">
              <MobileFilters
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                selectedDifficulty={selectedDifficulty}
                setSelectedDifficulty={setSelectedDifficulty}
                categories={categories}
              />
            </div>
          )}
        </div>
      </section>

      {/* Main Course Area */}
      <main className="container mx-auto max-w-7xl px-4 py-8 lg:py-10">
        <div className="grid gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-[90px] space-y-6">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold">Filters</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">Refine your learning</p>
                  </div>
                  {(searchQuery || selectedCategory !== 'all' || selectedDifficulty !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('all');
                        setSelectedDifficulty('all');
                        setSortBy('newest');
                      }}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="rounded-2xl border border-border/40 bg-card/50 p-3">
                  <FilterSection title="Category" icon={<BookOpen className="h-3.5 w-3.5" />}>
                    <div className="space-y-1">
                      {CATEGORIES.map((category) => {
                        const count = categories.find((item) => item.name === category.value)?.count;
                        const active = selectedCategory === category.value;
                        return (
                          <button
                            key={category.value}
                            type="button"
                            onClick={() => setSelectedCategory(category.value)}
                            className={cn(
                              'flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition',
                              active
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span>{category.icon}</span>
                              <span className="truncate">{category.label}</span>
                            </span>
                            {count ? (
                              <span className={cn('ml-2 text-[10px]', active ? 'text-primary-foreground/70' : 'text-muted-foreground/60')}>
                                {count}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </FilterSection>

                  <div className="my-4 border-t border-border/30" />

                  <FilterSection title="Skill level" icon={<Target className="h-3.5 w-3.5" />}>
                    <div className="space-y-1">
                      {DIFFICULTY_LEVELS.map((level) => {
                        const active = selectedDifficulty === level.value;
                        return (
                          <button
                            key={level.value}
                            type="button"
                            onClick={() => setSelectedDifficulty(level.value)}
                            className={cn(
                              'flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition',
                              active
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                            )}
                          >
                            <span>{level.icon}</span>
                            <span>{level.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </FilterSection>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/[0.08] to-primary/[0.02] p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Award className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-sm font-bold">Build toward certification</h3>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                  Complete courses, practice your skills, and prepare for Academy assessments.
                </p>
                <Link href="/academy/assessments" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                  View assessments <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Results */}
          <section className="min-w-0">
            <div className="mb-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold tracking-tight">Explore courses</h2>
                    <Badge variant="secondary" className="rounded-full">
                      {totalCount}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Showing <span className="font-semibold text-foreground">{courses.length}</span> of{' '}
                    <span className="font-semibold text-foreground">{totalCount}</span> courses
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedCategory !== 'all' && (
                    <Badge variant="outline" className="gap-1.5 rounded-full border-primary/20 bg-primary/5 text-primary">
                      {getCategoryIcon(selectedCategory)}
                      {selectedCategory}
                      <button type="button" onClick={() => setSelectedCategory('all')} className="ml-1">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {selectedDifficulty !== 'all' && (
                    <Badge variant="outline" className="gap-1.5 rounded-full border-primary/20 bg-primary/5 text-primary">
                      {getDifficultyEmoji(selectedDifficulty)} {getDifficultyLabel(selectedDifficulty)}
                      <button type="button" onClick={() => setSelectedDifficulty('all')} className="ml-1">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                </div>
              </div>

              {searchQuery && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-border/40 bg-muted/[0.15] px-3 py-2">
                  <Search className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Searching for</span>
                  <span className="max-w-[250px] truncate text-xs font-semibold">"{searchQuery}"</span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="ml-auto rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {courses.length > 0 ? (
              <>
                <div
                  className={cn(
                    viewMode === 'grid' ? 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3' : 'space-y-4',
                  )}
                >
                  {courses.map((course) => {
                    const enrollment = getEnrollment(course.id);
                    return (
                      <CourseCard
                        key={course.id}
                        course={course}
                        userProgress={{
                          status: (enrollment?.status === 'dropped' ? 'not_enrolled' : enrollment?.status) || 'not_enrolled',
                          progress: enrollment?.progress || 0,
                          current_lesson_id: enrollment?.current_lesson_id,
                          days_remaining: calculateDaysRemaining(enrollment?.expires_at || null),
                          payment_status: enrollment?.payment_status,
                          amount_paid: enrollment?.amount_paid,
                        }}
                        onEnroll={handleEnroll}
                        onContinue={handleContinue}
                        onCopyLink={copyCourseLink}
                        onPractice={(slug) => router.push(`/academy/practice/${slug}`)}
                        viewMode={viewMode}
                        copiedId={copiedId}
                        isProcessing={isEnrolling}
                      />
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                )}
              </>
            ) : (
              <EmptyState
                hasFilters={Boolean(searchQuery || selectedCategory !== 'all' || selectedDifficulty !== 'all')}
                onClear={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedDifficulty('all');
                }}
              />
            )}
          </section>
        </div>
      </main>

      {/* Enroll Dialog */}
      <EnrollDialog open={showEnrollDialog} onOpenChange={setShowEnrollDialog} course={selectedCourse} />
    </div>
  );
}

/* =========================================================
   SUB-COMPONENTS
========================================================= */

function JourneyConnector() {
  return <div className="ml-[18px] h-2 border-l border-dashed border-border/60" />;
}

function AcademyStep({
  icon: Icon,
  number,
  title,
  description,
  active = false,
}: {
  icon: typeof BookOpen;
  number: string;
  title: string;
  description: string;
  active?: boolean;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border p-3 transition',
        active ? 'border-primary/25 bg-primary/5' : 'border-border/40 bg-background/40',
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
            active
              ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
              : 'bg-muted text-muted-foreground',
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold text-muted-foreground">{number}</span>
            <span className="text-sm font-semibold">{title}</span>
          </div>
          <p className="truncate text-xs text-muted-foreground">{description}</p>
        </div>
        {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
      </div>
    </div>
  );
}

function AcademyStat({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof BookOpen;
  value: number;
  label: string;
}) {
  return (
    <div className="flex items-center justify-center gap-3 px-3 py-2.5 sm:justify-start sm:px-5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-lg font-bold tracking-tight">{value.toLocaleString()}</p>
        <p className="truncate text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function FilterSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 px-1">
        <span className="text-muted-foreground">{icon}</span>
        <span className="text-xs font-semibold">{title}</span>
      </div>
      {children}
    </div>
  );
}

function MobileFilters({
  selectedCategory,
  setSelectedCategory,
  selectedDifficulty,
  setSelectedDifficulty,
  categories,
}: {
  selectedCategory: string;
  setSelectedCategory: (value: string) => void;
  selectedDifficulty: string;
  setSelectedDifficulty: (value: string) => void;
  categories: Category[];
}) {
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Category</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const count = categories.find((item) => item.name === category.value)?.count;
            return (
              <button
                key={category.value}
                type="button"
                onClick={() => setSelectedCategory(category.value)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition',
                  selectedCategory === category.value
                    ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                    : 'border-border/50 bg-background hover:border-primary/30 hover:bg-primary/5',
                )}
              >
                {category.icon} {category.label}
                {count ? <span className="ml-1 opacity-60">{count}</span> : null}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Skill level</p>
        <div className="flex flex-wrap gap-2">
          {DIFFICULTY_LEVELS.map((level) => (
            <button
              key={level.value}
              type="button"
              onClick={() => setSelectedDifficulty(level.value)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-medium transition',
                selectedDifficulty === level.value
                  ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                  : 'border-border/50 bg-background hover:border-primary/30 hover:bg-primary/5',
              )}
            >
              {level.icon} {level.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, index) => {
    if (totalPages <= 5) return index + 1;
    if (currentPage <= 3) return index + 1;
    if (currentPage >= totalPages - 2) return totalPages - 4 + index;
    return currentPage - 2 + index;
  });

  return (
    <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/30 pt-6 sm:flex-row">
      <p className="text-sm text-muted-foreground">
        Page <span className="font-semibold text-foreground">{currentPage}</span> of{' '}
        <span className="font-semibold text-foreground">{totalPages}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage === 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          className="gap-1 rounded-xl"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </Button>
        {pages.map((page) => (
          <Button
            key={page}
            variant={page === currentPage ? 'default' : 'outline'}
            size="sm"
            onClick={() => onPageChange(page)}
            className="h-9 w-9 rounded-xl p-0"
          >
            {page}
          </Button>
        ))}
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          className="gap-1 rounded-xl"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function EmptyState({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div className="rounded-3xl border border-border/40 bg-card/40 px-6 py-20 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
        <BookOpen className="h-9 w-9" />
      </div>
      <h2 className="mt-6 text-xl font-bold">No courses found</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {hasFilters
          ? 'Try changing your search or filters to find more Academy courses.'
          : 'New Academy courses will appear here as they are published.'}
      </p>
      {hasFilters && (
        <Button variant="outline" onClick={onClear} className="mt-6 rounded-xl">
          Clear filters
        </Button>
      )}
    </div>
  );
}

function EnrollDialog({
  open,
  onOpenChange,
  course,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
}) {
  if (!course) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
              <Crown className="h-5 w-5" />
            </span>
            Premium Course
          </DialogTitle>
          <DialogDescription>Complete your enrollment to unlock the full course.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-2xl border border-border/40 bg-muted/20 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold">{course.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{course.short_description || course.description}</p>
              </div>
              <PriceBadge course={course} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="outline" className="rounded-full">
                {getDifficultyEmoji(course.difficulty || 'beginner')} {getDifficultyLabel(course.difficulty || 'beginner')}
              </Badge>
              <Badge variant="outline" className="rounded-full">
                <Clock className="mr-1 h-3 w-3" /> {course.estimated_duration} min
              </Badge>
              <Badge variant="outline" className="rounded-full">
                <BookOpen className="mr-1 h-3 w-3" /> {course.lessons_count} lessons
              </Badge>
            </div>
          </div>

          <div className="flex gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
            <p className="text-xs leading-5 text-muted-foreground">
              You'll be redirected to checkout to complete payment. Once payment is confirmed, the course will become
              available in your Academy learning area.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
            Cancel
          </Button>
          <Button onClick={() => onOpenChange(false)} className="gap-2 rounded-xl bg-amber-500 text-white hover:bg-amber-600">
            <Lock className="h-4 w-4" />
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PriceBadge({ course }: { course: Course }) {
  return (
    <Badge
      className={cn(
        'border-0 px-3 py-1.5 font-bold shadow-lg',
        course.is_free
          ? 'bg-emerald-500 text-white shadow-emerald-500/20'
          : 'bg-amber-500 text-white shadow-amber-500/20',
      )}
    >
      {course.is_free ? 'Free' : formatCurrency(typeof course.price === 'string' ? 0 : Number(course.price) || 0, course.currency)}
    </Badge>
  );
}

function CoursesSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/40">
        <div className="container mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-36 rounded" />
                <Skeleton className="h-3 w-28 rounded" />
              </div>
            </div>
            <Skeleton className="h-9 w-32 rounded-xl" />
          </div>
        </div>
      </div>

      <section className="border-b border-border/40">
        <div className="container mx-auto max-w-7xl px-4 py-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
            <div className="space-y-4">
              <Skeleton className="h-7 w-40 rounded-full" />
              <Skeleton className="h-12 w-full max-w-2xl rounded-xl" />
              <Skeleton className="h-12 w-3/4 max-w-xl rounded-xl" />
              <Skeleton className="h-5 w-full max-w-2xl rounded-lg" />
              <div className="flex gap-3 pt-2">
                <Skeleton className="h-11 w-36 rounded-xl" />
                <Skeleton className="h-11 w-40 rounded-xl" />
              </div>
            </div>
            <Skeleton className="h-[380px] rounded-3xl" />
          </div>
        </div>
      </section>

      <div className="border-b border-border/40">
        <div className="container mx-auto max-w-7xl px-4 py-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-16 rounded-xl" />
            ))}
          </div>
        </div>
      </div>

      <div className="border-b border-border/40">
        <div className="container mx-auto max-w-7xl px-4 py-3">
          <div className="flex gap-3">
            <Skeleton className="h-11 flex-1 rounded-xl" />
            <Skeleton className="h-11 w-28 rounded-xl" />
            <Skeleton className="h-11 w-36 rounded-xl" />
          </div>
        </div>
      </div>

      <main className="container mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
          <Skeleton className="hidden h-[600px] rounded-2xl lg:block" />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Card key={item} className="overflow-hidden rounded-2xl">
                <Skeleton className="h-52 w-full rounded-none" />
                <div className="space-y-4 p-5">
                  <Skeleton className="h-4 w-32 rounded" />
                  <Skeleton className="h-6 w-4/5 rounded" />
                  <Skeleton className="h-10 w-full rounded" />
                  <Skeleton className="h-4 w-full rounded" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/* =========================================================
   PAGE EXPORT
========================================================= */

/* =========================================================
   PAGE EXPORT
========================================================= */

export default function AcademyContentWrapper() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error('Academy page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <ComingSoonWrapper pageKey="academy">
        <CoursesContent />
      </ComingSoonWrapper>
    </ErrorBoundary>
  );
}
}
