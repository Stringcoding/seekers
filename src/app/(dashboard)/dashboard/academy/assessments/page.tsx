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
  course_id: string | null;
  course_title: string | null;
  course_slug: string | null;
  attempts: Attempt[];
}

interface Attempt {
  id: string;
  user_id: string;
  exam_id: string;
  attempt_number: number;
  started_at: string;
  expires_at: string | null;
  submitted_at: string | null;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded';
  result?: {
    id: string;
    percentage: number;
    passed: boolean;
    total_questions: number;
    correct_answers: number;
    incorrect_answers: number;
    skipped_answers: number;
    earned_points: number;
    total_points: number;
    created_at: string;
  };
}

interface Stats {
  total: number;
  completed: number;
  passed: number;
  failed: number;
  in_progress: number;
  avg_score: number;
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
    icon: Brain
  },
  course: {
    label: 'Course Assessment',
    emoji: '📚',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    icon: BookOpen
  },
  professional: {
    label: 'Professional',
    emoji: '🏆',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    icon: Trophy
  },
  certification: {
    label: 'Certification',
    emoji: '🎓',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    icon: Award
  },
};

const STATUS_CONFIG = {
  in_progress: {
    label: 'In Progress',
    icon: Clock,
    className: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
  },
  submitted: {
    label: 'Submitted',
    icon: Clock,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  },
  graded: {
    label: 'Graded',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  expired: {
    label: 'Expired',
    icon: X,
    className: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  },
  passed: {
    label: 'Passed',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  failed: {
    label: 'Failed',
    icon: AlertCircle,
    className: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  },
  not_started: {
    label: 'Not Started',
    icon: Clock,
    className: 'bg-muted/10 text-muted-foreground border-border/20'
  },
};

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'score', label: 'Highest Score' },
  { value: 'status', label: 'Status' },
  { value: 'type', label: 'Type' },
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

// =============================================
// MAIN COMPONENT
// =============================================

function MyAssessmentsContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  // State
  const [assessments, setAssessments] = useState<Assessment[]>([]);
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

  const fetchMyAssessments = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      // 1. Fetch all attempts
      const { data: attemptsData, error: attemptsError } = await supabase
        .from('academy_exam_attempts')
        .select(`
          *,
          academy_assessment_results!left (
            id,
            percentage,
            passed,
            total_questions,
            correct_answers,
            incorrect_answers,
            skipped_answers,
            earned_points,
            total_points,
            created_at
          ),
          academy_exams!inner (
            id,
            title,
            slug,
            description,
            assessment_type,
            question_count,
            duration_minutes,
            passing_percentage,
            max_attempts,
            is_paid,
            price,
            currency,
            status,
            created_at,
            course_id,
            academy_courses!left (
              title,
              slug
            )
          )
        `)
        .eq('user_id', user.id)
        .order('started_at', { ascending: false });

      if (attemptsError) throw attemptsError;

      // Process attempts and build assessment list
      const examMap = new Map<string, Assessment>();
      const processedAttempts = attemptsData || [];

      processedAttempts.forEach((attempt: any) => {
        const exam = attempt.academy_exams;
        if (!exam) return;

        if (!examMap.has(exam.id)) {
          examMap.set(exam.id, {
            ...exam,
            course_id: exam.course_id || null,
            course_title: exam.academy_courses?.title || null,
            course_slug: exam.academy_courses?.slug || null,
            attempts: [],
          });
        }
        const assessment = examMap.get(exam.id)!;
        assessment.attempts.push({
          ...attempt,
          result: attempt.academy_assessment_results || undefined,
        });
      });

      if (!isMounted.current) return;
      
      const assessmentList = Array.from(examMap.values());
      setAssessments(assessmentList);

      // 2. Calculate stats
      const total = processedAttempts.length;
      const completed = processedAttempts.filter((a: any) => a.status === 'graded').length;
      const passed = processedAttempts.filter((a: any) => a.academy_assessment_results?.passed).length;
      const failed = processedAttempts.filter((a: any) => a.status === 'graded' && !a.academy_assessment_results?.passed).length;
      const in_progress = processedAttempts.filter((a: any) => a.status === 'in_progress').length;
      
      const scores = processedAttempts
        .filter((a: any) => a.academy_assessment_results)
        .map((a: any) => a.academy_assessment_results.percentage);
      const avgScore = scores.length > 0 
        ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) 
        : 0;

      const certifications = processedAttempts.filter((a: any) => 
        a.academy_exams?.assessment_type === 'certification' && a.academy_assessment_results?.passed
      ).length;
      const professional = processedAttempts.filter((a: any) => 
        a.academy_exams?.assessment_type === 'professional' && a.academy_assessment_results?.passed
      ).length;

      setStats({
        total,
        completed,
        passed,
        failed,
        in_progress,
        avg_score: avgScore,
        certifications,
        professional,
      });

    } catch (error: any) {
      console.error('Error fetching assessments:', error);
      addError('Failed to load your assessments');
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
      await fetchMyAssessments();
    };

    void loadData();

    return () => {
      isEffectMounted = false;
    };
  }, [fetchMyAssessments]);

  // ============================================
  // HELPERS
  // ============================================

  const getTypeConfig = (type: string) => {
    return TYPE_CONFIG[type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.practice;
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.not_started;
  };

  const getBestAttempt = (attempts: Attempt[]) => {
    const graded = attempts.filter(a => a.status === 'graded' && a.result);
    if (graded.length === 0) return null;
    return graded.reduce((best, current) => {
      const bestScore = best.result?.percentage || 0;
      const currentScore = current.result?.percentage || 0;
      return currentScore > bestScore ? current : best;
    }, graded[0]);
  };

  const getLatestAttempt = (attempts: Attempt[]) => {
    if (attempts.length === 0) return null;
    return attempts.reduce((latest, current) => {
      return new Date(current.started_at) > new Date(latest.started_at) ? current : latest;
    }, attempts[0]);
  };

  const getStatus = (attempts: Attempt[]): string => {
    if (attempts.some(a => a.status === 'in_progress')) return 'in_progress';
    if (attempts.some(a => a.status === 'graded' && a.result?.passed)) return 'passed';
    if (attempts.some(a => a.status === 'graded' && !a.result?.passed)) return 'failed';
    if (attempts.some(a => a.status === 'submitted')) return 'submitted';
    if (attempts.some(a => a.status === 'expired')) return 'expired';
    return 'not_started';
  };

  const getAttemptsCount = (attempts: Attempt[]) => {
    return attempts.length;
  };

  const getBestScore = (attempts: Attempt[]): number | null => {
    const best = getBestAttempt(attempts);
    return best?.result?.percentage || null;
  };

  const isPassed = (attempts: Attempt[]) => {
    return attempts.some(a => a.status === 'graded' && a.result?.passed);
  };

  const hasInProgress = (attempts: Attempt[]) => {
    return attempts.some(a => a.status === 'in_progress');
  };

  // ============================================
  // FILTER & SORT
  // ============================================

  const filteredAssessments = useMemo(() => {
    let filtered = [...assessments];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(a =>
        a.title.toLowerCase().includes(query) ||
        (a.description?.toLowerCase().includes(query)) ||
        (a.course_title?.toLowerCase().includes(query))
      );
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(a => a.assessment_type === typeFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(a => {
        const status = getStatus(a.attempts);
        return status === statusFilter;
      });
    }

    // Sort
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => {
          const aLatest = getLatestAttempt(a.attempts);
          const bLatest = getLatestAttempt(b.attempts);
          if (!aLatest) return 1;
          if (!bLatest) return -1;
          return new Date(bLatest.started_at).getTime() - new Date(aLatest.started_at).getTime();
        });
        break;
      case 'score':
        filtered.sort((a, b) => {
          const aScore = getBestScore(a.attempts) || 0;
          const bScore = getBestScore(b.attempts) || 0;
          return bScore - aScore;
        });
        break;
      case 'status':
        filtered.sort((a, b) => {
          const statusOrder = { passed: 0, in_progress: 1, submitted: 2, failed: 3, expired: 4, not_started: 5 };
          const aStatus = getStatus(a.attempts);
          const bStatus = getStatus(b.attempts);
          return (statusOrder[aStatus as keyof typeof statusOrder] || 5) - (statusOrder[bStatus as keyof typeof statusOrder] || 5);
        });
        break;
      case 'type':
        filtered.sort((a, b) => {
          const typeOrder = { certification: 0, professional: 1, course: 2, practice: 3 };
          return (typeOrder[a.assessment_type as keyof typeof typeOrder] || 4) - (typeOrder[b.assessment_type as keyof typeof typeOrder] || 4);
        });
        break;
      default:
        break;
    }

    return filtered;
  }, [assessments, searchQuery, typeFilter, statusFilter, sortBy]);

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderStatusBadge = (attempts: Attempt[]) => {
    const status = getStatus(attempts);
    const config = getStatusConfig(status);
    
    if (status === 'passed') {
      return (
        <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Passed
        </Badge>
      );
    }
    if (status === 'failed') {
      return (
        <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">
          <AlertCircle className="h-3 w-3 mr-1" />
          Failed
        </Badge>
      );
    }
    if (status === 'not_started') {
      return (
        <Badge className="bg-muted/10 text-muted-foreground border-border/20">
          <Clock className="h-3 w-3 mr-1" />
          Not Started
        </Badge>
      );
    }
    return (
      <Badge className={config.className}>
        <config.icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <MyAssessmentsSkeleton />;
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
              <h1 className="text-3xl font-bold tracking-tight">My Assessments</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Track your assessment history and performance
              </p>
            </div>
            <Link href="/academy/assessments">
              <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                <Target className="h-4 w-4" />
                Browse Assessments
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
              label="In Progress"
              value={stats.in_progress}
              icon={Clock}
              color="blue"
            />
            <StatCard
              label="Completed"
              value={stats.completed}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Passed"
              value={stats.passed}
              icon={Award}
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
              label="Certifications"
              value={stats.certifications}
              icon={GraduationCap}
              color="purple"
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
              placeholder="Search assessments..."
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
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="not_started">Not Started</SelectItem>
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
            Showing <span className="font-medium">{filteredAssessments.length}</span> of{' '}
            <span className="font-medium">{assessments.length}</span> assessments
          </p>
          {filteredAssessments.length !== assessments.length && (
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

        {/* Assessments Grid/List */}
        {filteredAssessments.length > 0 ? (
          <div className={cn(
            "gap-4",
            viewMode === 'grid'
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              : "space-y-4"
          )}>
            {filteredAssessments.map((assessment) => {
              const attempts = assessment.attempts;
              const typeConfig = getTypeConfig(assessment.assessment_type);
              const bestScore = getBestScore(attempts);
              const passed = isPassed(attempts);
              const inProgress = hasInProgress(attempts);
              const attemptCount = getAttemptsCount(attempts);
              const latestAttempt = getLatestAttempt(attempts);

              if (viewMode === 'list') {
                return (
                  <AssessmentListItem
                    key={assessment.id}
                    assessment={assessment}
                    attempts={attempts}
                    typeConfig={typeConfig}
                    bestScore={bestScore}
                    passed={passed}
                    inProgress={inProgress}
                    attemptCount={attemptCount}
                    latestAttempt={latestAttempt}
                    renderStatusBadge={renderStatusBadge}
                  />
                );
              }

              return (
                <AssessmentGridItem
                  key={assessment.id}
                  assessment={assessment}
                  attempts={attempts}
                  typeConfig={typeConfig}
                  bestScore={bestScore}
                  passed={passed}
                  inProgress={inProgress}
                  attemptCount={attemptCount}
                  latestAttempt={latestAttempt}
                  renderStatusBadge={renderStatusBadge}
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

interface AssessmentGridItemProps {
  assessment: Assessment;
  attempts: Attempt[];
  typeConfig: { label: string; emoji: string; color: string };
  bestScore: number | null;
  passed: boolean;
  inProgress: boolean;
  attemptCount: number;
  latestAttempt: Attempt | null;
  renderStatusBadge: (attempts: Attempt[]) => React.ReactNode;
}

function AssessmentGridItem({
  assessment,
  attempts,
  typeConfig,
  bestScore,
  passed,
  inProgress,
  attemptCount,
  latestAttempt,
  renderStatusBadge,
}: AssessmentGridItemProps) {
  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group">
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex flex-wrap gap-1.5">
            <Badge className={cn('text-[10px] font-semibold border-0', typeConfig.color)}>
              {typeConfig.emoji} {typeConfig.label}
            </Badge>
          </div>
          {renderStatusBadge(attempts)}
        </div>

        <Link href={`/academy/assessments/${assessment.slug}`}>
          <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
            {assessment.title}
          </h3>
        </Link>

        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {assessment.description}
        </p>

        {assessment.course_title && (
          <p className="text-xs text-muted-foreground">
            📚 {assessment.course_title}
          </p>
        )}

        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground pt-2 border-t border-border/30">
          <span className="flex items-center gap-1">
            <FileTextIcon className="h-3.5 w-3.5" />
            {assessment.question_count} Qs
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {assessment.duration_minutes}m
          </span>
          <span className="flex items-center gap-1">
            <Target className="h-3.5 w-3.5" />
            {assessment.passing_percentage}%
          </span>
          {attemptCount > 0 && (
            <span className="flex items-center gap-1 ml-auto">
              <Users className="h-3.5 w-3.5" />
              {attemptCount} attempt{attemptCount > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {bestScore !== null && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Best score</span>
              <span className={cn(
                "font-medium",
                passed ? "text-emerald-500" : "text-amber-500"
              )}>
                {bestScore}%
              </span>
            </div>
            <Progress 
              value={bestScore} 
              className="h-1.5"
            />
          </div>
        )}

        <div className="flex items-center gap-2 pt-1">
          {inProgress ? (
            <Link href={`/academy/assessments/${assessment.slug}/attempt/${latestAttempt?.id}`} className="flex-1">
              <Button className="w-full gap-2 rounded-xl bg-linear-to-r from-amber-500 to-amber-600 shadow-amber-500/30">
                <Clock className="h-3.5 w-3.5" />
                Continue
              </Button>
            </Link>
          ) : passed ? (
            <Link href={`/academy/assessments/${assessment.slug}`} className="flex-1">
              <Button variant="outline" className="w-full gap-2 rounded-xl">
                <Eye className="h-3.5 w-3.5" />
                Review
              </Button>
            </Link>
          ) : (
            <Link href={`/academy/assessments/${assessment.slug}`} className="flex-1">
              <Button className="w-full gap-2 rounded-xl bg-linear-to-r from-primary to-primary/80 shadow-primary/30">
                <Target className="h-3.5 w-3.5" />
                {attemptCount > 0 ? 'Retry' : 'Start'}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}

interface AssessmentListItemProps {
  assessment: Assessment;
  attempts: Attempt[];
  typeConfig: { label: string; emoji: string; color: string };
  bestScore: number | null;
  passed: boolean;
  inProgress: boolean;
  attemptCount: number;
  latestAttempt: Attempt | null;
  renderStatusBadge: (attempts: Attempt[]) => React.ReactNode;
}

function AssessmentListItem({
  assessment,
  attempts,
  typeConfig,
  bestScore,
  passed,
  inProgress,
  attemptCount,
  latestAttempt,
  renderStatusBadge,
}: AssessmentListItemProps) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={cn('text-[10px] font-semibold border-0', typeConfig.color)}>
              {typeConfig.emoji} {typeConfig.label}
            </Badge>
            {renderStatusBadge(attempts)}
            {assessment.is_paid && assessment.price > 0 && (
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                💰 Premium
              </Badge>
            )}
          </div>
          <Link href={`/academy/assessments/${assessment.slug}`}>
            <h3 className="font-semibold hover:text-primary transition-colors mt-1">
              {assessment.title}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground line-clamp-1">
            {assessment.description}
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span>{assessment.question_count} questions</span>
            <span>•</span>
            <span>{assessment.duration_minutes} min</span>
            <span>•</span>
            <span>{assessment.passing_percentage}% to pass</span>
            {assessment.course_title && (
              <>
                <span>•</span>
                <span>📚 {assessment.course_title}</span>
              </>
            )}
            {attemptCount > 0 && (
              <>
                <span>•</span>
                <span>{attemptCount} attempt{attemptCount > 1 ? 's' : ''}</span>
              </>
            )}
            {bestScore !== null && (
              <>
                <span>•</span>
                <span className={passed ? "text-emerald-500" : "text-amber-500"}>
                  Best: {bestScore}%
                </span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {inProgress ? (
            <Link href={`/academy/assessments/${assessment.slug}/attempt/${latestAttempt?.id}`}>
              <Button className="gap-2 rounded-xl bg-linear-to-r from-amber-500 to-amber-600 shadow-amber-500/30">
                <Clock className="h-3.5 w-3.5" />
                Continue
              </Button>
            </Link>
          ) : passed ? (
            <Link href={`/academy/assessments/${assessment.slug}`}>
              <Button variant="outline" className="gap-2 rounded-xl">
                <Eye className="h-3.5 w-3.5" />
                Review
              </Button>
            </Link>
          ) : (
            <Link href={`/academy/assessments/${assessment.slug}`}>
              <Button className="gap-2 rounded-xl bg-linear-to-r from-primary to-primary/80 shadow-primary/30">
                <Target className="h-3.5 w-3.5" />
                {attemptCount > 0 ? 'Retry' : 'Start'}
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
            {hasFilters ? 'No matching assessments' : 'No assessments yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Start your assessment journey by taking an assessment'}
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
              Browse Assessments
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

function MyAssessmentsSkeleton() {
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
              <Skeleton key={i} className="h-64 rounded-2xl" />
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

export default function MyAssessmentsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('My assessments page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <MyAssessmentsContent />
    </ErrorBoundary>
  );
}