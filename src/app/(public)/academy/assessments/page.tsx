'use client';

import {
  Suspense,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Target,
  GraduationCap,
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
  Sparkles,
  ArrowRight,
  Calendar,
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

interface Assessment {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  assessment_type: 'practice' | 'course' | 'professional' | 'certification';
  question_count: number;
  duration_minutes: number;
  passing_percentage: number;
  max_attempts: number;
  is_paid: boolean;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  // Aggregated
  attempt_count: number;
  completed_count: number;
  pass_count: number;
  avg_score: number;
  // Course info
  course_id: string | null;
  course_title: string | null;
  course_slug: string | null;
}

interface UserAttempt {
  id: string;
  exam_id: string;
  attempt_number: number;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded';
  started_at: string;
  submitted_at: string | null;
  result?: {
    percentage: number;
    passed: boolean;
  };
}

interface Stats {
  total: number;
  free: number;
  paid: number;
  professional: number;
  certification: number;
  practice: number;
  course: number;
}

// =============================================
// CONSTANTS
// =============================================

const ASSESSMENT_TYPES = [
  { value: 'all', label: 'All Types' },
  { value: 'practice', label: '📝 Practice' },
  { value: 'course', label: '📚 Course' },
  { value: 'professional', label: '🏆 Professional' },
  { value: 'certification', label: '🎓 Certification' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: '🕐 Newest' },
  { value: 'popular', label: '🔥 Most Popular' },
  { value: 'highest_rated', label: '⭐ Highest Rated' },
  { value: 'easiest', label: '🌱 Easiest' },
  { value: 'hardest', label: '🚀 Hardest' },
];

const ITEMS_PER_PAGE = 12;

const TYPE_CONFIG = {
  practice: {
    label: 'Practice',
    emoji: '📝',
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    description: 'Test your knowledge with unlimited practice'
  },
  course: {
    label: 'Course Assessment',
    emoji: '📚',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    description: 'Complete your course with a final assessment'
  },
  professional: {
    label: 'Professional',
    emoji: '🏆',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    description: 'Validate your skills with professional assessment'
  },
  certification: {
    label: 'Certification',
    emoji: '🎓',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    description: 'Earn a certification with official examination'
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

// =============================================
// MAIN COMPONENT
// =============================================

function AssessmentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  // State
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [userAttempts, setUserAttempts] = useState<UserAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');
  const [selectedType, setSelectedType] = useState(searchParams?.get('type') || 'all');
  const [sortBy, setSortBy] = useState(searchParams?.get('sort') || 'newest');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [stats, setStats] = useState<Stats | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Refs for tracking
  const fetchedRef = useRef(false);
  const isInitialMount = useRef(true);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchAssessments = useCallback(async () => {
    setIsLoading(true);

    try {
      // Build query
      let query = supabase
        .from('academy_exams')
        .select(`
          *,
          academy_courses!left (
            id,
            title,
            slug
          ),
          academy_exam_attempts(count),
          academy_assessment_results(count),
          academy_assessment_results!inner(passed, percentage)
        `, { count: 'exact' })
        .eq('status', 'published');

      // Search
      if (searchQuery) {
        const queryText = searchQuery.toLowerCase();
        query = query.or(
          `title.ilike.%${queryText}%,` +
          `description.ilike.%${queryText}%`
        );
      }

      // Type filter
      if (selectedType !== 'all') {
        query = query.eq('assessment_type', selectedType);
      }

      // Sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'popular':
          query = query.order('attempt_count', { ascending: false });
          break;
        case 'highest_rated':
          query = query.order('avg_score', { ascending: false });
          break;
        case 'easiest':
          query = query.order('passing_percentage', { ascending: true });
          break;
        case 'hardest':
          query = query.order('passing_percentage', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data: assessmentsData, error: assessmentsError, count } = await query;

      if (assessmentsError) throw assessmentsError;

      // Transform data
      const transformed = assessmentsData?.map((item: any) => {
        // Calculate aggregate stats from the results
        const results = item.academy_assessment_results || [];
        const totalResults = results.length;
        const passedResults = results.filter((r: any) => r.passed).length;
        const avgScore = results.length > 0 
          ? results.reduce((sum: number, r: any) => sum + (r.percentage || 0), 0) / results.length 
          : 0;

        return {
          ...item,
          attempt_count: item.academy_exam_attempts?.[0]?.count || 0,
          completed_count: totalResults,
          pass_count: passedResults,
          avg_score: Math.round(avgScore),
          course_id: item.academy_courses?.id || null,
          course_title: item.academy_courses?.title || null,
          course_slug: item.academy_courses?.slug || null,
        };
      }) || [];

      setAssessments(transformed);
      setTotalCount(count || 0);
      setTotalPages(Math.ceil((count || 0) / ITEMS_PER_PAGE));

      // Calculate stats
      const total = transformed.length;
      const free = transformed.filter(a => !a.is_paid || a.price === 0).length;
      const paid = total - free;
      const professional = transformed.filter(a => a.assessment_type === 'professional').length;
      const certification = transformed.filter(a => a.assessment_type === 'certification').length;
      const practice = transformed.filter(a => a.assessment_type === 'practice').length;
      const course = transformed.filter(a => a.assessment_type === 'course').length;

      setStats({ total, free, paid, professional, certification, practice, course });

      // Fetch user attempts if logged in
      if (user) {
        const { data: attemptsData, error: attemptsError } = await supabase
          .from('academy_exam_attempts')
          .select(`
            *,
            academy_assessment_results!left (
              percentage,
              passed
            )
          `)
          .eq('user_id', user.id)
          .in('exam_id', transformed.map((a: any) => a.id));

        if (!attemptsError && attemptsData) {
          setUserAttempts(attemptsData);
        }
      }

    } catch (error: any) {
      console.error('Error fetching assessments:', error);
      addError('Failed to load assessments');
    } finally {
      setIsLoading(false);
    }
  }, [supabase, addError, user, searchQuery, selectedType, sortBy, currentPage]);

  // ============================================
  // EFFECTS - ✅ FIXED with setTimeout to break sync chain
  // ============================================

  // Effect 1: Fetch assessments
  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchAssessments();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchAssessments]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (selectedType !== 'all') params.set('type', selectedType);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    if (currentPage > 1) params.set('page', String(currentPage));
    
    const newUrl = `/academy/assessments${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [searchQuery, selectedType, sortBy, currentPage]);

  // ✅ FIXED: Reset page on filter change - using useRef to track previous values
  const prevSearchQuery = useRef(searchQuery);
  const prevSelectedType = useRef(selectedType);
  const prevSortBy = useRef(sortBy);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const hasChanged = 
      prevSearchQuery.current !== searchQuery ||
      prevSelectedType.current !== selectedType ||
      prevSortBy.current !== sortBy;

    if (hasChanged) {
      prevSearchQuery.current = searchQuery;
      prevSelectedType.current = selectedType;
      prevSortBy.current = sortBy;
      setCurrentPage(1);
    }
  }, [searchQuery, selectedType, sortBy]);

  // ============================================
  // HELPERS
  // ============================================

  const getUserAttempt = (assessmentId: string) => {
    return userAttempts.find(a => a.exam_id === assessmentId);
  };

  const getUserBestScore = (assessmentId: string) => {
    const attempts = userAttempts.filter(a => a.exam_id === assessmentId && a.result);
    if (attempts.length === 0) return null;
    const best = attempts.reduce((best, a) => {
      const score = a.result?.percentage || 0;
      return score > (best.result?.percentage || 0) ? a : best;
    }, attempts[0]);
    return best.result?.percentage || null;
  };

  const getUserPassed = (assessmentId: string) => {
    const attempts = userAttempts.filter(a => a.exam_id === assessmentId && a.result?.passed);
    return attempts.length > 0;
  };

  const getUserAttemptsCount = (assessmentId: string) => {
    return userAttempts.filter(a => a.exam_id === assessmentId).length;
  };

  const copyLink = async (slug: string) => {
    const url = `${window.location.origin}/academy/assessments/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(slug);
    addSuccess('Assessment link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const startAssessment = (assessmentId: string) => {
    router.push(`/academy/assessments/${assessmentId}`);
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderTypeBadge = (type: string) => {
    const config = TYPE_CONFIG[type as keyof typeof TYPE_CONFIG];
    if (!config) return null;
    return (
      <Badge className={cn('text-[10px] font-semibold border-0', config.color)}>
        {config.emoji} {config.label}
      </Badge>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AssessmentsSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-primary/5 via-background to-background pt-8 pb-12">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 gap-2 px-4 py-1.5 rounded-full text-sm font-medium">
                  <Target className="h-4 w-4" />
                  Assessments
                </Badge>
                {stats && (
                  <Badge variant="outline" className="bg-background/60 text-muted-foreground border-border/40 px-3 py-1.5 rounded-full text-xs">
                    {totalCount} assessments
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight mt-2">
                AI Skill Assessments
              </h1>
              <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
                Test your knowledge, validate your skills, and earn certifications with our professional assessments.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href="/academy/courses">
                      <Button variant="outline" className="gap-2 rounded-xl border-border/50">
                        <BookOpen className="h-4 w-4" />
                        Courses
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>Browse courses</TooltipContent>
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
                  <TooltipContent>Practice questions</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          {/* Stats */}
          {stats && (
            <div className="flex flex-wrap gap-3 mt-6">
              <StatPill icon={Target} label="Total" value={stats.total} color="primary" />
              <StatPill icon={Crown} label="Professional" value={stats.professional} color="amber" />
              <StatPill icon={Award} label="Certification" value={stats.certification} color="purple" />
              <StatPill icon={CheckCircle2} label="Free" value={stats.free} color="emerald" />
              <StatPill icon={Lock} label="Premium" value={stats.paid} color="blue" />
              <StatPill icon={Brain} label="Practice" value={stats.practice} color="blue" />
              <StatPill icon={BookOpen} label="Course" value={stats.course} color="emerald" />
            </div>
          )}
        </div>
      </section>

      {/* Search & Filters */}
      <AssessmentsFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        sortBy={sortBy}
        onSortChange={setSortBy}
        showFilters={showFilters}
        onToggleFilters={setShowFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        totalCount={totalCount}
        filteredCount={assessments.length}
      />

      {/* Assessments Grid */}
      <section className="container mx-auto px-4 py-8 max-w-7xl">
        {assessments.length > 0 ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{assessments.length}</span> of{' '}
                <span className="font-semibold text-foreground">{totalCount}</span> assessments
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {selectedType !== 'all' && (
                  <Badge variant="outline" className="text-[10px] rounded-full px-2.5 py-0.5 border-primary/30 text-primary bg-primary/5">
                    {ASSESSMENT_TYPES.find(t => t.value === selectedType)?.label}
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
              {assessments.map((assessment) => (
                <AssessmentCard
                  key={assessment.id}
                  assessment={assessment}
                  userScore={getUserBestScore(assessment.id)}
                  userPassed={getUserPassed(assessment.id)}
                  userAttempts={getUserAttemptsCount(assessment.id)}
                  onStart={startAssessment}
                  onCopyLink={copyLink}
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
            selectedType={selectedType}
            onClearFilters={() => {
              setSearchQuery('');
              setSelectedType('all');
              setSortBy('newest');
            }}
          />
        )}
      </section>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

function StatPill({ icon: Icon, label, value, color = 'primary' }: any) {
  // ✅ FIXED: Properly typed color mapping
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  };

  const colorClass = colorClasses[color] || colorClasses.primary;

  return (
    <div className={cn(
      "flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium backdrop-blur-md bg-background/40",
      colorClass
    )}>
      <Icon className="h-3.5 w-3.5" />
      <span className="font-bold">{value}</span>
      <span className="text-muted-foreground/80">{label}</span>
    </div>
  );
}

function AssessmentsFilters({
  searchQuery,
  onSearchChange,
  selectedType,
  onTypeChange,
  sortBy,
  onSortChange,
  showFilters,
  onToggleFilters,
  viewMode,
  onViewModeChange,
  totalCount,
  filteredCount,
}: any) {
  const hasActiveFilters = selectedType !== 'all' || searchQuery;

  return (
    <section className="sticky top-16 z-30 bg-background/80 backdrop-blur-xl border-b border-border/40 shadow-sm">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col md:flex-row gap-3 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assessments by title or description..."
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
                    {selectedType !== 'all' ? 1 : 0}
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
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Assessment Type</p>
                <div className="flex flex-wrap gap-2">
                  {ASSESSMENT_TYPES.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => onTypeChange(type.value)}
                      className={cn(
                        'px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border',
                        selectedType === type.value
                          ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                          : 'bg-background/50 hover:bg-muted/30 text-muted-foreground border-border/50 hover:border-primary/30'
                      )}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/20">
                  <span className="text-xs font-medium text-muted-foreground">Active filters:</span>
                  {selectedType !== 'all' && (
                    <FilterBadge 
                      label={ASSESSMENT_TYPES.find(t => t.value === selectedType)?.label || selectedType} 
                      onRemove={() => onTypeChange('all')} 
                    />
                  )}
                  {searchQuery && (
                    <FilterBadge label={`"${searchQuery}"`} onRemove={() => onSearchChange('')} />
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onTypeChange('all');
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

function AssessmentCard({
  assessment,
  userScore,
  userPassed,
  userAttempts,
  onStart,
  onCopyLink,
  viewMode,
  copiedId,
}: any) {
  const [isHovered, setIsHovered] = useState(false);
  const config = TYPE_CONFIG[assessment.assessment_type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.practice;

  const getStatusBadge = () => {
    if (userPassed) {
      return (
        <Badge className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 text-[10px] shadow-lg">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Passed
        </Badge>
      );
    }
    if (userAttempts > 0) {
      return (
        <Badge variant="outline" className="text-[10px] border-amber-500/30 text-amber-500 bg-amber-500/5">
          <Clock className="h-3 w-3 mr-1" />
          {userAttempts} attempt{userAttempts > 1 ? 's' : ''}
        </Badge>
      );
    }
    return null;
  };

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
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className={cn('text-[10px] font-semibold border-0', config.color)}>
                    {config.emoji} {config.label}
                  </Badge>
                  {assessment.is_paid && assessment.price > 0 && (
                    <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px]">
                      {formatCurrency(assessment.price, assessment.currency)}
                    </Badge>
                  )}
                  {getStatusBadge()}
                </div>
                <Link href={`/academy/assessments/${assessment.slug}`}>
                  <h3 className="font-bold text-lg hover:text-primary transition-colors mt-1">
                    {assessment.title}
                  </h3>
                </Link>
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                  {assessment.description}
                </p>
                {assessment.course_title && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Course: {assessment.course_title}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <FileTextIcon className="h-3.5 w-3.5" />
                {assessment.question_count} questions
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {assessment.duration_minutes} min
              </span>
              <span className="flex items-center gap-1">
                <Target className="h-3.5 w-3.5" />
                {assessment.passing_percentage}% to pass
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {assessment.attempt_count || 0} attempts
              </span>
              {assessment.avg_score > 0 && (
                <span className="flex items-center gap-1 text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-500" />
                  {assessment.avg_score}% avg
                </span>
              )}
              {userScore !== null && (
                <span className={cn(
                  "flex items-center gap-1 font-medium",
                  userScore >= assessment.passing_percentage ? "text-emerald-500" : "text-amber-500"
                )}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Best: {userScore}%
                </span>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <Button
                onClick={() => onStart(assessment.id)}
                className={cn(
                  "gap-2 rounded-xl h-9 px-5 shadow-lg transition-all",
                  userPassed
                    ? "bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-emerald-500/30"
                    : "bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50"
                )}
                size="sm"
              >
                {userPassed ? (
                  <>
                    <Award className="h-3.5 w-3.5" />
                    Review
                  </>
                ) : userAttempts > 0 ? (
                  <>
                    <ArrowRight className="h-3.5 w-3.5" />
                    Continue
                  </>
                ) : (
                  <>
                    <Target className="h-3.5 w-3.5" />
                    Start Assessment
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3 rounded-xl border-border/40 hover:border-primary/30 transition-all gap-1.5"
                onClick={() => onCopyLink(assessment.slug)}
              >
                {copiedId === assessment.slug ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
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
        isHovered && "transform scale-[1.02]"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex flex-wrap gap-1.5">
            <Badge className={cn('text-[10px] font-semibold border-0', config.color)}>
              {config.emoji} {config.label}
            </Badge>
            {assessment.is_paid && assessment.price > 0 && (
              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px]">
                {formatCurrency(assessment.price, assessment.currency)}
              </Badge>
            )}
          </div>
          {getStatusBadge()}
        </div>

        {/* Title */}
        <Link href={`/academy/assessments/${assessment.slug}`}>
          <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
            {assessment.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {assessment.description}
        </p>

        {assessment.course_title && (
          <p className="text-xs text-muted-foreground">
            📚 {assessment.course_title}
          </p>
        )}

        {/* Stats */}
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground pt-2 border-t border-border/30">
          <span className="flex items-center gap-1">
            <FileTextIcon className="h-3.5 w-3.5" />
            {assessment.question_count}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {assessment.duration_minutes}m
          </span>
          <span className="flex items-center gap-1">
            <Target className="h-3.5 w-3.5" />
            {assessment.passing_percentage}%
          </span>
          <span className="flex items-center gap-1 ml-auto">
            <Users className="h-3.5 w-3.5" />
            {assessment.attempt_count || 0}
          </span>
        </div>

        {/* Score and Progress */}
        {userScore !== null && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Your best score</span>
              <span className={cn(
                "font-medium",
                userScore >= assessment.passing_percentage ? "text-emerald-500" : "text-amber-500"
              )}>
                {userScore}%
              </span>
            </div>
            <Progress 
              value={userScore} 
              className="h-1.5" 
              // ✅ FIXED: Removed indicatorClassName - not a valid prop
            />
            {userPassed && (
              <p className="text-[10px] text-emerald-500 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Passed
              </p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <Button
            onClick={() => onStart(assessment.id)}
            className={cn(
              "flex-1 gap-2 rounded-xl h-10 font-semibold shadow-lg transition-all",
              userPassed
                ? "bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-emerald-500/30"
                : "bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50"
            )}
            size="sm"
          >
            {userPassed ? (
              <>
                <Award className="h-3.5 w-3.5" />
                Review
              </>
            ) : userAttempts > 0 ? (
              <>
                <ArrowRight className="h-3.5 w-3.5" />
                Continue
              </>
            ) : (
              <>
                <Target className="h-3.5 w-3.5" />
                Start Assessment
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 flex-shrink-0 rounded-xl border-border/40 hover:border-primary/30 transition-all"
            onClick={() => onCopyLink(assessment.slug)}
          >
            {copiedId === assessment.slug ? (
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

function EmptyState({ searchQuery, selectedType, onClearFilters }: any) {
  const hasFilters = searchQuery || selectedType !== 'all';

  return (
    <div className="text-center py-20 border border-border/40 rounded-3xl bg-card/40 backdrop-blur-xl shadow-lg">
      <div className="flex flex-col items-center gap-4">
        <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <Target className="h-10 w-10 text-muted-foreground/40" />
        </div>
        <div>
          <h3 className="text-xl font-bold">No assessments found</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Check back soon for new assessments'}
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

function AssessmentsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-8">
          <div className="space-y-4 text-center">
            <Skeleton className="h-8 w-64 mx-auto rounded-xl" />
            <Skeleton className="h-4 w-96 mx-auto rounded-lg" />
          </div>
          <div className="flex flex-wrap gap-2">
            {[...Array(6)].map((_, i) => (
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
              <Skeleton key={i} className="h-[280px] rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH SUSPENSE + ERROR BOUNDARY
// =============================================

export default function AssessmentsPage() {
  return (
    <Suspense fallback={<AssessmentsSkeleton />}>
      <ErrorBoundary
        variant="hero"
        showReport={true}
        onError={(error) => {
          console.error('Assessments page error:', error);
        }}
        onReset={() => {
          window.location.reload();
        }}
      >
        <AssessmentsContent />
      </ErrorBoundary>
    </Suspense>
  );
}