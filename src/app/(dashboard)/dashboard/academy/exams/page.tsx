// app/(dashboard)/dashboard/academy/exams/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FileText,
  Play,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  Calendar,
  Search,
  Filter,
  ChevronRight,
  Sparkles,
  Share2,
  Copy,
  Check,
  Star,
  TrendingUp,
  BarChart3,
  BookOpen,
  GraduationCap,
  Trophy,
  Medal,
  Crown,
  Shield,
  Zap,
  Timer,
  Target,
  Brain,
  Award,
  Users,
  PieChart,
  LineChart,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Eye,
  ExternalLink,
  HelpCircle,
  Info,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
// ✅ FIX 1: Added Error Boundary import
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

interface Exam {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  passing_score: number;
  time_limit: number | null;
  questions_count: number;
  created_at: string;
  updated_at: string;
  course_title?: string;
  course_slug?: string;
  course_level?: string;
}

interface ExamAttempt {
  id: string;
  user_id: string;
  exam_id: string;
  answers: Record<string, string>;
  score: number | null;
  passed: boolean | null;
  started_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

interface ExamStats {
  total_exams: number;
  completed_exams: number;
  passed_exams: number;
  failed_exams: number;
  average_score: number;
  pass_rate: number;
  best_score: number;
  total_time_spent: number;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Exams' },
  { value: 'completed', label: 'Completed' },
  { value: 'passed', label: 'Passed' },
  { value: 'failed', label: 'Failed' },
  { value: 'pending', label: 'Pending' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'score_high', label: 'Highest Score' },
  { value: 'score_low', label: 'Lowest Score' },
  { value: 'recent', label: 'Recently Taken' },
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
  trend?: number;
}

function StatsCard({ label, value, icon, color, subValue, trend }: StatsCardProps) {
  return (
    <Card className={cn(
      "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
      "hover:border-primary/20 hover:shadow-lg"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-0.5 text-xs mt-1",
              trend > 0 ? "text-emerald-500" : "text-rose-500"
            )}>
              {trend > 0 ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
          color
        )}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

interface ExamCardProps {
  exam: Exam;
  attempt: ExamAttempt | null;
  onStart: (examId: string) => void;
  onRetake: (examId: string) => void;
  onViewResults: (attempt: ExamAttempt) => void;
}

function ExamCard({ exam, attempt, onStart, onRetake, onViewResults }: ExamCardProps) {
  const isCompleted = attempt?.completed_at !== null;
  const isPassed = attempt?.passed || false;
  const isPending = attempt && !isCompleted;

  const getStatusBadge = () => {
    if (isPending) {
      return (
        <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
          <Clock className="h-3 w-3 mr-1" />
          In Progress
        </Badge>
      );
    }
    if (isCompleted && isPassed) {
      return (
        <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Passed
        </Badge>
      );
    }
    if (isCompleted && !isPassed) {
      return (
        <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">
          <XCircle className="h-3 w-3 mr-1" />
          Failed
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Not Started
      </Badge>
    );
  };

  const getScoreDisplay = () => {
    if (!attempt || !attempt.score) return null;
    return (
      <div className="text-center">
        <p className="text-2xl font-bold">{attempt.score}%</p>
        <p className="text-xs text-muted-foreground">Your Score</p>
      </div>
    );
  };

  return (
    <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all hover:shadow-lg">
      <div className="p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-lg truncate">{exam.title}</h3>
            </div>
            {exam.course_title && (
              <Link 
                href={`/academy/${exam.course_slug}`}
                className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 mt-0.5"
              >
                <BookOpen className="h-3.5 w-3.5" />
                {exam.course_title}
                {exam.course_level && (
                  <Badge variant="outline" className="text-[10px] ml-1">
                    {exam.course_level}
                  </Badge>
                )}
              </Link>
            )}
          </div>
          {getStatusBadge()}
        </div>

        {/* Description */}
        {exam.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {exam.description}
          </p>
        )}

        {/* Exam Details */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <FileText className="h-4 w-4" />
            {exam.questions_count} questions
          </span>
          {exam.time_limit && (
            <span className="flex items-center gap-1.5">
              <Timer className="h-4 w-4" />
              {exam.time_limit} min
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Target className="h-4 w-4" />
            Passing: {exam.passing_score}%
          </span>
        </div>

        {/* Score / Progress */}
        {attempt && (
          <>
            <Separator />
            <div className="flex items-center justify-between">
              {getScoreDisplay()}
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Taken</p>
                <p className="text-sm font-medium">
                  {formatDistanceToNow(new Date(attempt.started_at), { addSuffix: true })}
                </p>
              </div>
            </div>
          </>
        )}

        {/* Actions */}
        <Separator />
        <div className="flex flex-wrap gap-2">
          {isPending ? (
            <Button 
              className="flex-1 gap-2"
              onClick={() => onStart(exam.id)}
            >
              <Zap className="h-4 w-4" />
              Resume Exam
            </Button>
          ) : isCompleted ? (
            <>
              <Button 
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => onViewResults(attempt!)}
              >
                <Eye className="h-4 w-4" />
                View Results
              </Button>
              {!isPassed && (
                <Button 
                  className="flex-1 gap-2"
                  onClick={() => onRetake(exam.id)}
                >
                  <RefreshCw className="h-4 w-4" />
                  Retake Exam
                </Button>
              )}
            </>
          ) : (
            <Button 
              className="flex-1 gap-2 shadow-lg shadow-primary/20"
              onClick={() => onStart(exam.id)}
            >
              <Play className="h-4 w-4" />
              Start Exam
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// ✅ FIX 2: Fixed formatDistanceToNow with addSuffix support
// =============================================

function formatDistanceToNow(date: Date, options?: { addSuffix: boolean }): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  const suffix = options?.addSuffix ? ' ago' : '';
  
  if (diff < 60) return options?.addSuffix ? 'just now' : 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m${suffix}`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h${suffix}`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d${suffix}`;
  if (diff < 2592000) return `${Math.floor(diff / 604800)}w${suffix}`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// =============================================
// CONTENT COMPONENT
// =============================================

function ExamsContent() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [exams, setExams] = useState<Exam[]>([]);
  const [attempts, setAttempts] = useState<Record<string, ExamAttempt>>({});
  const [stats, setStats] = useState<ExamStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [activeTab, setActiveTab] = useState('all');

  // ============================================
  // FETCH EXAMS DATA
  // ============================================

  const fetchExamsData = useCallback(async () => {
    if (!user) {
      router.push('/sign-in');
      return;
    }

    setIsLoading(true);

    try {
      // Get user's enrollments to find which courses they have access to
      const { data: enrollments, error: enrollmentsError } = await supabase
        .from('academy_enrollments')
        .select('course_id, status')
        .eq('user_id', user.id)
        .in('status', ['active', 'completed']);

      if (enrollmentsError) throw enrollmentsError;

      const courseIds = enrollments?.map(e => e.course_id) || [];

      if (courseIds.length === 0) {
        setExams([]);
        setAttempts({});
        setStats(null);
        setIsLoading(false);
        return;
      }

      // Get exams for enrolled courses
      const { data: examsData, error: examsError } = await supabase
        .from('academy_exams')
        .select(`
          *,
          courses:course_id (title, slug, level)
        `)
        .in('course_id', courseIds)
        .order('created_at', { ascending: false });

      if (examsError) throw examsError;

      const transformedExams: Exam[] = (examsData || []).map((item: any) => ({
        ...item,
        course_title: item.courses?.title,
        course_slug: item.courses?.slug,
        course_level: item.courses?.level,
      }));

      setExams(transformedExams);

      // Get exam attempts
      if (transformedExams.length > 0) {
        const examIds = transformedExams.map(e => e.id);
        const { data: attemptsData, error: attemptsError } = await supabase
          .from('academy_exam_attempts')
          .select('*')
          .eq('user_id', user.id)
          .in('exam_id', examIds)
          .order('created_at', { ascending: false });

        if (attemptsError) throw attemptsError;

        // Keep only the latest attempt per exam
        const attemptMap: Record<string, ExamAttempt> = {};
        (attemptsData || []).forEach((attempt: ExamAttempt) => {
          if (!attemptMap[attempt.exam_id] || 
              new Date(attempt.created_at) > new Date(attemptMap[attempt.exam_id].created_at)) {
            attemptMap[attempt.exam_id] = attempt;
          }
        });

        setAttempts(attemptMap);

        // Calculate stats
        const completedAttempts = (attemptsData || []).filter(a => a.completed_at !== null);
        const passedAttempts = completedAttempts.filter(a => a.passed);
        const failedAttempts = completedAttempts.filter(a => !a.passed);
        const totalScore = completedAttempts.reduce((sum, a) => sum + (a.score || 0), 0);
        const avgScore = completedAttempts.length > 0 ? totalScore / completedAttempts.length : 0;
        const bestScore = completedAttempts.length > 0 ? Math.max(...completedAttempts.map(a => a.score || 0)) : 0;
        
        // Calculate total time spent (simplified - using difference between start and completion)
        const totalTimeSpent = completedAttempts.reduce((sum, a) => {
          if (a.started_at && a.completed_at) {
            const start = new Date(a.started_at).getTime();
            const end = new Date(a.completed_at).getTime();
            return sum + (end - start);
          }
          return sum;
        }, 0);

        setStats({
          total_exams: transformedExams.length,
          completed_exams: completedAttempts.length,
          passed_exams: passedAttempts.length,
          failed_exams: failedAttempts.length,
          average_score: avgScore,
          pass_rate: completedAttempts.length > 0 ? (passedAttempts.length / completedAttempts.length) * 100 : 0,
          best_score: bestScore,
          total_time_spent: Math.floor(totalTimeSpent / 60000), // convert to minutes
        });
      } else {
        setAttempts({});
        setStats(null);
      }

    } catch (error: any) {
      console.error('Error fetching exams data:', error);
      addError('Failed to load exams');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, supabase, addError, router]);

  useEffect(() => {
    if (user) {
      fetchExamsData();
    }
  }, [user, fetchExamsData]);

  // ============================================
  // FILTER & SORT EXAMS
  // ============================================

  const filteredExams = useMemo(() => {
    let filtered = [...exams];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(exam => 
        exam.title.toLowerCase().includes(query) ||
        exam.course_title?.toLowerCase().includes(query) ||
        exam.description?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(exam => {
        const attempt = attempts[exam.id];
        if (statusFilter === 'completed') {
          return attempt?.completed_at !== null;
        }
        if (statusFilter === 'passed') {
          return attempt?.passed === true;
        }
        if (statusFilter === 'failed') {
          return attempt?.passed === false;
        }
        if (statusFilter === 'pending') {
          return attempt && attempt.completed_at === null;
        }
        return true;
      });
    }

    // Tab filter
    if (activeTab === 'available') {
      filtered = filtered.filter(exam => !attempts[exam.id]);
    } else if (activeTab === 'completed') {
      filtered = filtered.filter(exam => attempts[exam.id]?.completed_at !== null);
    } else if (activeTab === 'passed') {
      filtered = filtered.filter(exam => attempts[exam.id]?.passed === true);
    } else if (activeTab === 'failed') {
      filtered = filtered.filter(exam => attempts[exam.id]?.passed === false);
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case 'score_high':
        filtered.sort((a, b) => {
          const scoreA = attempts[a.id]?.score || 0;
          const scoreB = attempts[b.id]?.score || 0;
          return scoreB - scoreA;
        });
        break;
      case 'score_low':
        filtered.sort((a, b) => {
          const scoreA = attempts[a.id]?.score || 0;
          const scoreB = attempts[b.id]?.score || 0;
          return scoreA - scoreB;
        });
        break;
      case 'recent':
        filtered.sort((a, b) => {
          const dateA = attempts[a.id]?.started_at || a.created_at;
          const dateB = attempts[b.id]?.started_at || b.created_at;
          return new Date(dateB).getTime() - new Date(dateA).getTime();
        });
        break;
      default:
        break;
    }

    return filtered;
  }, [exams, attempts, searchQuery, statusFilter, sortBy, activeTab]);

  // ============================================
  // EXAM ACTIONS
  // ============================================

  const handleStartExam = (examId: string) => {
    const exam = exams.find(e => e.id === examId);
    if (exam) {
      router.push(`/academy/${exam.course_slug}/exam`);
    }
  };

  const handleRetakeExam = (examId: string) => {
    handleStartExam(examId);
  };

  // ✅ FIX 3: Fixed handleViewResults to navigate to results page
  const handleViewResults = (attempt: ExamAttempt) => {
    const exam = exams.find(e => e.id === attempt.exam_id);
    if (exam) {
      router.push(`/academy/${exam.course_slug}/exam/results?attempt=${attempt.id}`);
    } else {
      addSuccess('Results view coming soon!');
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              My Exams
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track your exam progress and results
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchExamsData();
                addSuccess('Exams refreshed');
              }}
              disabled={isRefreshing}
              className="gap-2"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <StatsCard
            label="Total Exams"
            value={stats.total_exams}
            icon={<FileText className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
          />
          <StatsCard
            label="Completed"
            value={stats.completed_exams}
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
          />
          <StatsCard
            label="Passed"
            value={stats.passed_exams}
            icon={<Trophy className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
            subValue={`${stats.pass_rate.toFixed(0)}% pass rate`}
          />
          <StatsCard
            label="Failed"
            value={stats.failed_exams}
            icon={<XCircle className="h-5 w-5 text-rose-500" />}
            color="bg-rose-500/10"
          />
          <StatsCard
            label="Avg Score"
            value={`${stats.average_score.toFixed(0)}%`}
            icon={<Target className="h-5 w-5 text-purple-500" />}
            color="bg-purple-500/10"
          />
          <StatsCard
            label="Best Score"
            value={`${stats.best_score}%`}
            icon={<Crown className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
          />
        </div>
      )}

      {/* Tabs & Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col gap-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-4 w-full max-w-md">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="available">Available</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="passed">Passed</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search exams by title, course, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl focus:ring-2 focus:ring-primary/20"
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
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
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
            </div>
          </div>
        </div>
      </Card>

      {/* Exams Grid */}
      {filteredExams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredExams.map((exam) => (
            <ExamCard
              key={exam.id}
              exam={exam}
              attempt={attempts[exam.id] || null}
              onStart={handleStartExam}
              onRetake={handleRetakeExam}
              onViewResults={handleViewResults}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border rounded-xl bg-muted/10">
          <div className="flex flex-col items-center gap-3">
            <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center">
              <FileText className="h-8 w-8 text-muted-foreground/60" />
            </div>
            <h3 className="text-xl font-semibold">No exams found</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              {searchQuery || statusFilter !== 'all' || activeTab !== 'all'
                ? 'Try adjusting your filters to see more results'
                : 'Complete a course to access its exam'}
            </p>
            {(searchQuery || statusFilter !== 'all' || activeTab !== 'all') && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setActiveTab('all');
                }}
                className="mt-2"
              >
                Clear filters
              </Button>
            )}
            {!searchQuery && statusFilter === 'all' && activeTab === 'all' && (
              <Link href="/academy">
                <Button className="mt-2 gap-2">
                  <BookOpen className="h-4 w-4" />
                  Browse Courses
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Performance Tips */}
      {stats && stats.completed_exams > 0 && (
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold">Exam Performance Tips</h4>
              <p className="text-sm text-muted-foreground mt-1">
                {stats.pass_rate >= 70 ? (
                  <>
                    🎉 Great job! You're passing {stats.pass_rate.toFixed(0)}% of your exams. 
                    Keep up the good work!
                  </>
                ) : stats.pass_rate >= 50 ? (
                  <>
                    💪 You're making progress! Focus on reviewing challenging topics 
                    to improve your scores.
                  </>
                ) : (
                  <>
                    📚 Keep learning! Review course materials and try again. 
                    You've got this!
                  </>
                )}
              </p>
              {stats.best_score > 0 && (
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline" className="text-xs">
                    <Trophy className="h-3 w-3 mr-1 text-amber-500" />
                    Best Score: {stats.best_score}%
                  </Badge>
                  {stats.total_time_spent > 0 && (
                    <Badge variant="outline" className="text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      Total Time: {stats.total_time_spent} min
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

// =============================================
// ✅ FIX 1: MAIN EXPORT WITH ERROR BOUNDARY
// =============================================

export default function DashboardExamsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Exams page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <ExamsContent />
    </ErrorBoundary>
  );
}