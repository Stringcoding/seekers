'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Target,
  GraduationCap,
  Clock,
  CheckCircle2,
  Award,
  Users,
  BookOpen,
  Star,
  Brain,
  Calendar,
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
  FileLock,
  Play,
  Eye,
  Info,
  AlertCircle,
  Sparkles,
  Crown,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Target as TargetIcon,
  Users as UsersIcon,
  Award as AwardIcon,
  Search,
  Filter,
  X,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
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
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface Result {
  id: string;
  attempt_id: string;
  user_id: string;
  exam_id: string;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  skipped_answers: number;
  total_points: number;
  earned_points: number;
  percentage: number;
  passed: boolean;
  time_spent_seconds: number;
  skill_scores: Record<string, number>;
  created_at: string;
  // Related data
  exam: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    assessment_type: 'practice' | 'course' | 'professional' | 'certification';
    passing_percentage: number;
    question_count: number;
    duration_minutes: number;
    course_id: string | null;
    course: {
      title: string;
      slug: string;
    } | null;
  };
  attempt: {
    id: string;
    attempt_number: number;
    started_at: string;
    submitted_at: string;
  };
  credential?: {
    id: string;
    credential_number: string;
    title: string;
    issued_at: string;
  };
}

interface Stats {
  total: number;
  passed: number;
  failed: number;
  avg_score: number;
  best_score: number;
  worst_score: number;
  total_questions: number;
  total_correct: number;
  total_time_spent: number;
  certifications: number;
  professional: number;
}

// =============================================
// CONSTANTS
// =============================================

const TYPE_CONFIG = {
  practice: {
    label: 'Practice',
    emoji: '📝',
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  course: {
    label: 'Course Assessment',
    emoji: '📚',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  professional: {
    label: 'Professional',
    emoji: '🏆',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  certification: {
    label: 'Certification',
    emoji: '🎓',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
};

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'score_high', label: 'Highest Score' },
  { value: 'score_low', label: 'Lowest Score' },
  { value: 'duration', label: 'Time Taken' },
];

const COLOR_CLASSES: Record<string, string> = {
  primary: 'bg-primary/5 text-primary border-primary/20',
  emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
  amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
  blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
  purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  rose: 'bg-rose-500/5 text-rose-500 border-rose-500/20',
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
};

// =============================================
// MAIN COMPONENT
// =============================================

function MyResultsContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  // State
  const [results, setResults] = useState<Result[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchMyResults = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      // 1. Fetch all results with related data
      const { data: resultsData, error: resultsError } = await supabase
        .from('academy_assessment_results')
        .select(`
          *,
          academy_exam_attempts!attempt_id (
            id,
            attempt_number,
            started_at,
            submitted_at,
            academy_exams!exam_id (
              id,
              title,
              slug,
              description,
              assessment_type,
              passing_percentage,
              question_count,
              duration_minutes,
              course_id,
              academy_courses!left (
                title,
                slug
              )
            )
          ),
          academy_credentials!left (
            id,
            credential_number,
            title,
            issued_at
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (resultsError) throw resultsError;

      // Process results
      const processedResults = resultsData?.map((result: any) => {
        const attempt = result.academy_exam_attempts;
        const exam = attempt?.academy_exams;
        const course = exam?.academy_courses;
        const credential = result.academy_credentials?.[0];

        return {
          ...result,
          exam: {
            ...exam,
            course: course || null,
          },
          attempt: {
            id: attempt?.id,
            attempt_number: attempt?.attempt_number,
            started_at: attempt?.started_at,
            submitted_at: attempt?.submitted_at,
          },
          credential: credential || undefined,
        };
      }) || [];

      if (!isMounted.current) return;

      setResults(processedResults);

      // 2. Calculate stats
      const total = processedResults.length;
      const passed = processedResults.filter((r: any) => r.passed).length;
      const failed = processedResults.filter((r: any) => !r.passed).length;
      
      const scores = processedResults.map((r: any) => r.percentage);
      const avgScore = scores.length > 0 
        ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) 
        : 0;
      const bestScore = scores.length > 0 ? Math.max(...scores) : 0;
      const worstScore = scores.length > 0 ? Math.min(...scores) : 0;

      const totalQuestions = processedResults.reduce((sum: number, r: any) => sum + r.total_questions, 0);
      const totalCorrect = processedResults.reduce((sum: number, r: any) => sum + r.correct_answers, 0);
      const totalTimeSpent = processedResults.reduce((sum: number, r: any) => sum + r.time_spent_seconds, 0);

      const certifications = processedResults.filter((r: any) => 
        r.exam?.assessment_type === 'certification' && r.passed
      ).length;

      const professional = processedResults.filter((r: any) => 
        r.exam?.assessment_type === 'professional' && r.passed
      ).length;

      setStats({
        total,
        passed,
        failed,
        avg_score: avgScore,
        best_score: bestScore,
        worst_score: worstScore,
        total_questions: totalQuestions,
        total_correct: totalCorrect,
        total_time_spent: totalTimeSpent,
        certifications,
        professional,
      });

    } catch (error: any) {
      console.error('Error fetching results:', error);
      addError('Failed to load your results');
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [user, supabase, addError]);

  // ============================================
  // EFFECT - Proper React 19 pattern with mounted flag
  // ============================================

  useEffect(() => {
    let isEffectMounted = true;

    const loadData = async () => {
      if (!isEffectMounted) return;
      await fetchMyResults();
    };

    void loadData();

    return () => {
      isEffectMounted = false;
    };
  }, [fetchMyResults]);

  // ============================================
  // HELPERS
  // ============================================

  const getTypeConfig = (type: string) => {
    return TYPE_CONFIG[type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.practice;
  };

  const getStatusBadge = (passed: boolean) => {
    return passed ? (
      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
        <CheckCircle2 className="h-3 w-3 mr-1" />
        Passed
      </Badge>
    ) : (
      <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">
        <AlertCircle className="h-3 w-3 mr-1" />
        Failed
      </Badge>
    );
  };

  // ============================================
  // FILTER & SORT
  // ============================================

  const filteredResults = useMemo(() => {
    let filtered = [...results];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r =>
        r.exam?.title?.toLowerCase().includes(query) ||
        r.exam?.description?.toLowerCase().includes(query) ||
        r.exam?.course?.title?.toLowerCase().includes(query)
      );
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(r => r.exam?.assessment_type === typeFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      const passed = statusFilter === 'passed';
      filtered = filtered.filter(r => r.passed === passed);
    }

    // Sort
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'score_high':
        filtered.sort((a, b) => b.percentage - a.percentage);
        break;
      case 'score_low':
        filtered.sort((a, b) => a.percentage - b.percentage);
        break;
      case 'duration':
        filtered.sort((a, b) => a.time_spent_seconds - b.time_spent_seconds);
        break;
      default:
        break;
    }

    return filtered;
  }, [results, searchQuery, typeFilter, statusFilter, sortBy]);

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <MyResultsSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-150 h-75 bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-100 h-100 bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-75 h-75 bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">My Results</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Track your assessment performance and progress
              </p>
            </div>
            <Link href="/academy/assessments">
              <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                <Target className="h-4 w-4" />
                Take Assessment
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <StatCard
              label="Total"
              value={stats.total}
              icon={Target}
              color="primary"
            />
            <StatCard
              label="Passed"
              value={stats.passed}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Failed"
              value={stats.failed}
              icon={X}
              color="rose"
            />
            <StatCard
              label="Avg Score"
              value={`${stats.avg_score}%`}
              icon={TrendingUp}
              color="amber"
            />
            <StatCard
              label="Best Score"
              value={`${stats.best_score}%`}
              icon={Trophy}
              color="purple"
            />
            <StatCard
              label="Certifications"
              value={stats.certifications}
              icon={GraduationCap}
              color="emerald"
            />
            <StatCard
              label="Professional"
              value={stats.professional}
              icon={Award}
              color="amber"
            />
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search results by assessment title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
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

          <div className="flex gap-2 flex-wrap">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="practice">Practice</SelectItem>
                <SelectItem value="course">Course</SelectItem>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="certification">Certification</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="passed">Passed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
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
                <LayoutGrid className="h-4 w-4" />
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
                <ListIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{filteredResults.length}</span> of{' '}
            <span className="font-medium">{results.length}</span> results
          </p>
          {filteredResults.length !== results.length && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('all');
                setStatusFilter('all');
                setSortBy('recent');
              }}
              className="text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Results Grid/List */}
        {filteredResults.length > 0 ? (
          <div className={cn(
            "gap-4",
            viewMode === 'grid'
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              : "space-y-4"
          )}>
            {filteredResults.map((result) => {
              const typeConfig = getTypeConfig(result.exam?.assessment_type || 'practice');

              if (viewMode === 'list') {
                return (
                  <ResultListItem
                    key={result.id}
                    result={result}
                    typeConfig={typeConfig}
                    getStatusBadge={getStatusBadge}
                  />
                );
              }

              return (
                <ResultGridItem
                  key={result.id}
                  result={result}
                  typeConfig={typeConfig}
                  getStatusBadge={getStatusBadge}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            typeFilter={typeFilter}
            statusFilter={statusFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setTypeFilter('all');
              setStatusFilter('all');
            }}
          />
        )}
      </div>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}

function StatCard({ label, value, icon: Icon, color }: StatCardProps) {
  const colorClass = COLOR_CLASSES[color] || COLOR_CLASSES.primary;

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClass)}>
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        </div>
      </div>
    </Card>
  );
}

interface ResultGridItemProps {
  result: Result;
  typeConfig: { label: string; emoji: string; color: string };
  getStatusBadge: (passed: boolean) => React.ReactNode;
}

function ResultGridItem({ result, typeConfig, getStatusBadge }: ResultGridItemProps) {
  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group">
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <Badge className={cn('text-[10px] font-semibold border-0', typeConfig.color)}>
            {typeConfig.emoji} {typeConfig.label}
          </Badge>
          {getStatusBadge(result.passed)}
        </div>

        <Link href={`/academy/results/${result.id}`}>
          <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
            {result.exam?.title || 'Assessment'}
          </h3>
        </Link>

        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="text-3xl font-bold">{Math.round(result.percentage)}%</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Score</p>
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Correct</span>
              <span className="font-medium text-emerald-500">
                {result.correct_answers}/{result.total_questions}
              </span>
            </div>
            <Progress 
              value={(result.correct_answers / result.total_questions) * 100} 
              className="h-1.5" 
            />
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Incorrect</span>
              <span className="font-medium text-rose-500">
                {result.incorrect_answers}/{result.total_questions}
              </span>
            </div>
            <Progress 
              value={(result.incorrect_answers / result.total_questions) * 100} 
              className="h-1.5" 
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground pt-2 border-t border-border/30">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatTime(result.time_spent_seconds)}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(result.created_at)}
          </span>
          {result.exam?.course?.title && (
            <span className="flex items-center gap-1 ml-auto">
              <BookOpen className="h-3.5 w-3.5" />
              {result.exam.course.title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <Link href={`/academy/results/${result.id}`} className="flex-1">
            <Button className="w-full gap-2 rounded-xl bg-linear-to-r from-primary to-primary/80 shadow-primary/30">
              <Eye className="h-3.5 w-3.5" />
              View Details
            </Button>
          </Link>
          {result.credential && (
            <Link href={`/academy/certificates/${result.credential.id}`}>
              <Button variant="outline" className="gap-2 rounded-xl">
                <Award className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}

interface ResultListItemProps {
  result: Result;
  typeConfig: { label: string; emoji: string; color: string };
  getStatusBadge: (passed: boolean) => React.ReactNode;
}

function ResultListItem({ result, typeConfig, getStatusBadge }: ResultListItemProps) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={cn('text-[10px] font-semibold border-0', typeConfig.color)}>
              {typeConfig.emoji} {typeConfig.label}
            </Badge>
            {getStatusBadge(result.passed)}
            {result.credential && (
              <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 text-[10px]">
                <Award className="h-3 w-3 mr-1" />
                Certified
              </Badge>
            )}
          </div>
          <Link href={`/academy/results/${result.id}`}>
            <h3 className="font-semibold hover:text-primary transition-colors mt-1">
              {result.exam?.title || 'Assessment'}
            </h3>
          </Link>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Target className="h-3.5 w-3.5" />
              {Math.round(result.percentage)}%
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-emerald-500">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {result.correct_answers}/{result.total_questions} correct
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatTime(result.time_spent_seconds)}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(result.created_at)}
            </span>
            {result.exam?.course?.title && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5" />
                  {result.exam.course.title}
                </span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link href={`/academy/results/${result.id}`}>
            <Button className="gap-2 rounded-xl bg-linear-to-r from-primary to-primary/80 shadow-primary/30">
              <Eye className="h-3.5 w-3.5" />
              View Details
            </Button>
          </Link>
          {result.credential && (
            <Link href={`/academy/certificates/${result.credential.id}`}>
              <Button variant="outline" className="gap-2 rounded-xl">
                <Award className="h-3.5 w-3.5" />
                Certificate
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}

interface EmptyStateProps {
  searchQuery: string;
  typeFilter: string;
  statusFilter: string;
  onClearFilters: () => void;
}

function EmptyState({ searchQuery, typeFilter, statusFilter, onClearFilters }: EmptyStateProps) {
  const hasFilters = searchQuery || typeFilter !== 'all' || statusFilter !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <Target className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching results' : 'No results yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Complete an assessment to see your results here'}
          </p>
        </div>
        {hasFilters ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="rounded-xl mt-2"
          >
            Clear filters
          </Button>
        ) : (
          <Link href="/academy/assessments">
            <Button className="rounded-xl gap-2">
              <Target className="h-4 w-4" />
              Take Assessment
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

function MyResultsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mt-6">
          {[...Array(7)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-2xl" />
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

export default function MyResultsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('My results page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <MyResultsContent />
    </ErrorBoundary>
  );
}