'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Target,
  Search,
  Filter,
  Eye,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Clock,
  Users,
  BookOpen,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  List,
  LayoutGrid,
  ExternalLink,
  Lock,
  Tag,
  Star,
  Crown,
  Award,
  GraduationCap,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Plus as PlusIcon,
  Minus,
  ArrowUpRight,
  ArrowDownRight,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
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
  FileSpreadsheet,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Undo2,
  Redo2,
  GripVertical,
  GripHorizontal,
  HelpCircle,
  XCircle as XCircleIcon,
  Circle,
  FilterX,
  DollarSign,
  Shield,
  Zap,
  Flame,
  Rocket,
  Sparkles,
  Wand2,
  Settings,
  Bookmark,
  Tag as TagIcon,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet as FileSpreadsheetIcon,
  Printer,
  Send,
  Archive,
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
  FileCheck as FileCheckIcon,
  FileX as FileXIcon,
  FileSearch as FileSearchIcon,
  FileText as FileTextIcon2,
  FileSpreadsheet as FileSpreadsheetIcon2,
  Image as ImageIcon4,
  Video as VideoIcon3,
  Music as MusicIcon3,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  Globe,
  Mail,
  MessageSquare,
  MapPin,
  Phone,
  User,
  LogOut,
  LogIn,
  UserPlus,
  Sun,
  Moon,
  Menu,
  X,
  Trophy,
  Check,
  Copy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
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
// SUPABASE CLIENT - Stable reference outside component
// =============================================

const supabase = createClient();

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface Attempt {
  id: string;
  user_id: string;
  exam_id: string;
  attempt_number: number;
  started_at: string;
  expires_at: string | null;
  submitted_at: string | null;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded';
  created_at: string;
  // Related data
  user?: {
    id: string;
    full_name: string;
    email: string;
    avatar_url: string | null;
  };
  exam?: {
    id: string;
    title: string;
    slug: string;
    assessment_type: string;
    passing_percentage: number;
    question_count: number;
    duration_minutes: number;
    course_id: string | null;
    course_title?: string | null;
  };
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
  in_progress: number;
  submitted: number;
  graded: number;
  expired: number;
  passed: number;
  failed: number;
  avg_score: number;
  pass_rate: number;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_CONFIG: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; className: string }> = {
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
    icon: XCircle,
    className: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  },
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'score', label: 'Highest Score' },
  { value: 'status', label: 'Status' },
];

const ITEMS_PER_PAGE = 15;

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

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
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

const getStatusConfig = (status: string) => {
  return STATUS_CONFIG[status] || STATUS_CONFIG.in_progress;
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminAttemptsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();

  // State
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams?.get('status') || 'all');
  const [examFilter, setExamFilter] = useState(searchParams?.get('exam') || 'all');
  const [sortBy, setSortBy] = useState(searchParams?.get('sort') || 'newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [exams, setExams] = useState<{ id: string; title: string }[]>([]);
  const [selectedAttempt, setSelectedAttempt] = useState<Attempt | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Ref to track if we're resetting page
  const isResettingPage = useRef(false);

  // ============================================
  // ADMIN ACCESS
  // ============================================

  useEffect(() => {
    if (!isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [isAdmin, router, addError]);

  // ============================================
  // LOAD DATA - Single effect with Promise.all
  // ============================================
  //
  // IMPORTANT:
  //
  // We intentionally do NOT call setState before
  // starting the async operation.
  //
  // The component already starts with:
  //
  //   isLoading = true
  //
  // so there is no reason to set it to true again.
  //

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    const loadData = async () => {
      try {
        // Build the attempts query
        let attemptsQuery = supabase
          .from('academy_exam_attempts')
          .select(`
            *,
            profiles!user_id (
              id,
              full_name,
              email,
              avatar_url
            ),
            academy_exams!exam_id (
              id,
              title,
              slug,
              assessment_type,
              passing_percentage,
              question_count,
              duration_minutes,
              course_id,
              academy_courses!course_id (
                title
              )
            ),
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
            )
          `, { count: 'exact' });

        // Search
        if (searchQuery) {
          const queryText = searchQuery.toLowerCase();
          attemptsQuery = attemptsQuery.or(
            `profiles.full_name.ilike.%${queryText}%,` +
            `profiles.email.ilike.%${queryText}%,` +
            `academy_exams.title.ilike.%${queryText}%`
          );
        }

        // Status filter
        if (statusFilter !== 'all') {
          attemptsQuery = attemptsQuery.eq('status', statusFilter);
        }

        // Exam filter
        if (examFilter !== 'all') {
          attemptsQuery = attemptsQuery.eq('exam_id', examFilter);
        }

        // Sorting
        switch (sortBy) {
          case 'newest':
            attemptsQuery = attemptsQuery.order('created_at', { ascending: false });
            break;
          case 'oldest':
            attemptsQuery = attemptsQuery.order('created_at', { ascending: true });
            break;
          case 'score':
            attemptsQuery = attemptsQuery.order('percentage', { ascending: false });
            break;
          case 'status':
            attemptsQuery = attemptsQuery.order('status', { ascending: true });
            break;
          default:
            attemptsQuery = attemptsQuery.order('created_at', { ascending: false });
        }

        // Pagination
        const from = (currentPage - 1) * ITEMS_PER_PAGE;
        const to = from + ITEMS_PER_PAGE - 1;
        attemptsQuery = attemptsQuery.range(from, to);

        // Fetch all data in parallel
        const [
          attemptsResult,
          statsResult,
          examsResult
        ] = await Promise.all([
          attemptsQuery,
          supabase
            .from('academy_exam_attempts')
            .select('status'),
          supabase
            .from('academy_exams')
            .select('id, title')
            .eq('status', 'published')
            .order('title', { ascending: true })
        ]);

        if (cancelled) return;

        // ========================================
        // PROCESS ATTEMPTS
        // ========================================

        if (attemptsResult.error) {
          console.error('Error fetching attempts:', attemptsResult.error);
          addError('Failed to load attempts');
        } else {
          const transformedAttempts = attemptsResult.data?.map((attempt: any) => ({
            ...attempt,
            user: attempt.profiles || null,
            exam: {
              ...attempt.academy_exams,
              course_title: attempt.academy_exams?.academy_courses?.title || null,
            },
            result: attempt.academy_assessment_results || null,
          })) || [];

          setAttempts(transformedAttempts);
          setTotalCount(attemptsResult.count || 0);
        }

        // ========================================
        // PROCESS STATS
        // ========================================

        if (statsResult.error) {
          console.error('Error fetching stats:', statsResult.error);
        } else {
          const data = statsResult.data || [];
          const total = data.length;
          const in_progress = data.filter(a => a.status === 'in_progress').length;
          const submitted = data.filter(a => a.status === 'submitted').length;
          const graded = data.filter(a => a.status === 'graded').length;
          const expired = data.filter(a => a.status === 'expired').length;

          // Get results for pass/fail stats
          const { data: results, error: resultsError } = await supabase
            .from('academy_assessment_results')
            .select('passed, percentage');

          if (!resultsError) {
            const passed = results?.filter(r => r.passed).length || 0;
            const failed = (results?.length || 0) - passed;
            const avgScore = results && results.length > 0
              ? Math.round(results.reduce((sum, r) => sum + (r.percentage || 0), 0) / results.length)
              : 0;
            const passRate = results && results.length > 0 ? Math.round((passed / results.length) * 100) : 0;

            setStats({
              total,
              in_progress,
              submitted,
              graded,
              expired,
              passed,
              failed,
              avg_score: avgScore,
              pass_rate: passRate,
            });
          }
        }

        // ========================================
        // PROCESS EXAMS
        // ========================================

        if (examsResult.error) {
          console.error('Error fetching exams:', examsResult.error);
        } else {
          setExams(examsResult.data || []);
        }

      } catch (error) {
        if (!cancelled) {
          console.error('Error loading attempts data:', error);
          addError('Failed to load attempts data');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          isResettingPage.current = false;
        }
      }
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, supabase, addError, searchQuery, statusFilter, examFilter, sortBy, currentPage]);

  // Reset page when filters change
  useEffect(() => {
    if (isAdmin && !isResettingPage.current) {
      isResettingPage.current = true;
      setCurrentPage(1);
    }
  }, [searchQuery, statusFilter, examFilter, sortBy]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (examFilter !== 'all') params.set('exam', examFilter);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    if (currentPage > 1) params.set('page', String(currentPage));
    
    const newUrl = `/admin/academy/attempts${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [searchQuery, statusFilter, examFilter, sortBy, currentPage]);

  // ============================================
  // HANDLERS
  // ============================================

  const viewAttemptDetail = (attempt: Attempt) => {
    setSelectedAttempt(attempt);
    setDetailDialogOpen(true);
  };

  const copyAttemptLink = async (attemptId: string) => {
    const url = `${window.location.origin}/admin/academy/attempts/${attemptId}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(attemptId);
    addSuccess('Attempt link copied to clipboard');
    // Only for UI feedback, not for React state management
    setTimeout(() => setCopiedId(null), 3000);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    // Reset page to trigger reload
    setCurrentPage(1);
    // The effect will re-run with the new page
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setExamFilter('all');
    setSortBy('newest');
    // Page reset will happen automatically via the filter change effect
  };

  // ============================================
  // CHECK ADMIN ACCESS
  // ============================================

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">You don&apo;t have permission to view attempts.</p>
          <Button onClick={() => router.push('/admin/academy')} className="rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AdminAttemptsSkeleton />;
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
              <h1 className="text-3xl font-bold tracking-tight">Assessment Attempts</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Monitor and manage all student assessment attempts
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                className="gap-2 rounded-xl"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>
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
              label="Submitted"
              value={stats.submitted}
              icon={Clock}
              color="amber"
            />
            <StatCard
              label="Graded"
              value={stats.graded}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Expired"
              value={stats.expired}
              icon={XCircle}
              color="rose"
            />
            <StatCard
              label="Pass Rate"
              value={`${stats.pass_rate}%`}
              icon={Trophy}
              color="emerald"
            />
            <StatCard
              label="Avg Score"
              value={`${stats.avg_score}%`}
              icon={TrendingUp}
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
              placeholder="Search by student name, email, or assessment..."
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
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="graded">Graded</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>

            <Select value={examFilter} onValueChange={setExamFilter}>
              <SelectTrigger className="h-10 w-45 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="All Assessments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Assessments</SelectItem>
                {exams.map((exam) => (
                  <SelectItem key={exam.id} value={exam.id}>
                    {exam.title}
                  </SelectItem>
                ))}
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
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{attempts.length}</span> of{' '}
            <span className="font-medium">{totalCount}</span> attempts
          </p>
          {(searchQuery || statusFilter !== 'all' || examFilter !== 'all' || sortBy !== 'newest') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Attempts Table */}
        <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/20">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Student
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Assessment
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Attempt
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Score
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Started
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {attempts.length > 0 ? (
                  attempts.map((attempt) => {
                    const statusConfig = getStatusConfig(attempt.status);
                    const hasResult = !!attempt.result;

                    return (
                      <tr
                        key={attempt.id}
                        className="border-b border-border/30 hover:bg-muted/10 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center text-xs font-bold text-primary border border-primary/20 overflow-hidden">
                              {attempt.user?.avatar_url ? (
                                <img src={attempt.user.avatar_url} alt={attempt.user.full_name} className="h-full w-full object-cover" />
                              ) : (
                                getInitials(attempt.user?.full_name || 'Unknown')
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-sm truncate max-w-30">
                                {attempt.user?.full_name || 'Unknown'}
                              </p>
                              <p className="text-xs text-muted-foreground truncate max-w-30">
                                {attempt.user?.email || 'No email'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium text-sm truncate max-w-37.5">
                              {attempt.exam?.title || 'Unknown Assessment'}
                            </p>
                            {attempt.exam?.course_title && (
                              <p className="text-xs text-muted-foreground">
                                {attempt.exam.course_title}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-xs">
                            #{attempt.attempt_number}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {hasResult ? (
                            <div>
                              <span className={cn(
                                "font-bold text-sm",
                                attempt.result?.passed ? "text-emerald-500" : "text-rose-500"
                              )}>
                                {attempt.result?.percentage}%
                              </span>
                              <div className="flex items-center gap-1 mt-0.5">
                                <span className="text-xs text-muted-foreground">
                                  {attempt.result?.correct_answers}/{attempt.result?.total_questions}
                                </span>
                                {attempt.result?.passed ? (
                                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                                ) : (
                                  <XCircle className="h-3 w-3 text-rose-500" />
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={statusConfig.className}>
                            <statusConfig.icon className="h-3 w-3 mr-1" />
                            {statusConfig.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-muted-foreground">
                            {formatDate(attempt.started_at)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-0.5">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              onClick={() => viewAttemptDetail(attempt)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              onClick={() => copyAttemptLink(attempt.id)}
                            >
                              {copiedId === attempt.id ? (
                                <Check className="h-4 w-4 text-emerald-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center">
                          <Target className="h-6 w-6 text-muted-foreground/40" />
                        </div>
                        <p className="text-sm font-medium">No attempts found</p>
                        <p className="text-xs text-muted-foreground max-w-sm">
                          {searchQuery || statusFilter !== 'all' || examFilter !== 'all'
                            ? 'Try adjusting your search or filters'
                            : 'Students will appear here once they start assessments'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalCount > ITEMS_PER_PAGE && (
            <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
                  {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} attempts
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => p + 1)}
                    disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
                    className="gap-1"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Attempt Details</DialogTitle>
            <DialogDescription>
              Detailed information about this assessment attempt
            </DialogDescription>
          </DialogHeader>

          {selectedAttempt && (
            <div className="space-y-6 py-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusConfig(selectedAttempt.status).className}>
                      {(() => {
                        const StatusIcon = getStatusConfig(selectedAttempt.status).icon;
                        return <StatusIcon className="h-3 w-3 mr-1" />;
                      })()}
                      {getStatusConfig(selectedAttempt.status).label}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Attempt #{selectedAttempt.attempt_number}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold mt-2">
                    {selectedAttempt.exam?.title || 'Unknown Assessment'}
                  </h3>
                  {selectedAttempt.exam?.course_title && (
                    <p className="text-sm text-muted-foreground">
                      Course: {selectedAttempt.exam.course_title}
                    </p>
                  )}
                </div>
                {selectedAttempt.result && (
                  <div className="text-right">
                    <p className={cn(
                      "text-3xl font-bold",
                      selectedAttempt.result.passed ? "text-emerald-500" : "text-rose-500"
                    )}>
                      {selectedAttempt.result.percentage}%
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selectedAttempt.result.passed ? '✅ Passed' : '❌ Failed'}
                    </p>
                  </div>
                )}
              </div>

              <Separator />

              {/* Student Info */}
              <div>
                <h4 className="font-medium text-sm mb-3">Student Information</h4>
                <div className="flex items-center gap-3 p-3 bg-muted/10 rounded-xl border border-border/30">
                  <div className="h-10 w-10 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center text-sm font-bold text-primary border border-primary/20 overflow-hidden">
                    {selectedAttempt.user?.avatar_url ? (
                      <img src={selectedAttempt.user.avatar_url} alt={selectedAttempt.user.full_name} className="h-full w-full object-cover" />
                    ) : (
                      getInitials(selectedAttempt.user?.full_name || 'Unknown')
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{selectedAttempt.user?.full_name || 'Unknown'}</p>
                    <p className="text-sm text-muted-foreground">{selectedAttempt.user?.email || 'No email'}</p>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h4 className="font-medium text-sm mb-3">Timeline</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between p-2 bg-muted/10 rounded-lg border border-border/30">
                    <span className="text-muted-foreground">Started</span>
                    <span className="font-medium">{formatDate(selectedAttempt.started_at)}</span>
                  </div>
                  {selectedAttempt.submitted_at && (
                    <div className="flex justify-between p-2 bg-muted/10 rounded-lg border border-border/30">
                      <span className="text-muted-foreground">Submitted</span>
                      <span className="font-medium">{formatDate(selectedAttempt.submitted_at)}</span>
                    </div>
                  )}
                  {selectedAttempt.expires_at && (
                    <div className="flex justify-between p-2 bg-muted/10 rounded-lg border border-border/30">
                      <span className="text-muted-foreground">Expires</span>
                      <span className="font-medium">{formatDate(selectedAttempt.expires_at)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Results (if available) */}
              {selectedAttempt.result && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium text-sm mb-3">Results Breakdown</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="p-3 bg-muted/10 rounded-xl border border-border/30 text-center">
                        <p className="text-2xl font-bold text-emerald-500">
                          {selectedAttempt.result.correct_answers}
                        </p>
                        <p className="text-xs text-muted-foreground">Correct</p>
                      </div>
                      <div className="p-3 bg-muted/10 rounded-xl border border-border/30 text-center">
                        <p className="text-2xl font-bold text-rose-500">
                          {selectedAttempt.result.incorrect_answers}
                        </p>
                        <p className="text-xs text-muted-foreground">Incorrect</p>
                      </div>
                      <div className="p-3 bg-muted/10 rounded-xl border border-border/30 text-center">
                        <p className="text-2xl font-bold text-amber-500">
                          {selectedAttempt.result.skipped_answers}
                        </p>
                        <p className="text-xs text-muted-foreground">Skipped</p>
                      </div>
                      <div className="p-3 bg-muted/10 rounded-xl border border-border/30 text-center">
                        <p className="text-2xl font-bold text-blue-500">
                          {selectedAttempt.result.total_questions}
                        </p>
                        <p className="text-xs text-muted-foreground">Total</p>
                      </div>
                    </div>
                    <div className="mt-3 p-3 bg-muted/10 rounded-xl border border-border/30">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Points</span>
                        <span className="font-medium">
                          {selectedAttempt.result.earned_points} / {selectedAttempt.result.total_points}
                        </span>
                      </div>
                      <Progress 
                        value={(selectedAttempt.result.earned_points / selectedAttempt.result.total_points) * 100} 
                        className="h-1.5 mt-1" 
                      />
                    </div>
                  </div>
                </>
              )}

              <Separator />

              {/* Actions */}
              <div className="flex gap-2">
                {selectedAttempt.result && (
                  <Link href={`/academy/results/${selectedAttempt.result.id}`}>
                    <Button className="gap-2 rounded-xl">
                      <Eye className="h-4 w-4" />
                      View Results
                    </Button>
                  </Link>
                )}
                <Button
                  variant="outline"
                  className="gap-2 rounded-xl"
                  onClick={() => {
                    navigator.clipboard.writeText(selectedAttempt.id);
                    addSuccess('Attempt ID copied');
                  }}
                >
                  <Copy className="h-4 w-4" />
                  Copy ID
                </Button>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)} className="rounded-xl">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple' | 'rose';
}

function StatCard({ label, value, icon: Icon, color = 'primary' }: StatCardProps) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
    rose: 'bg-rose-500/5 text-rose-500 border-rose-500/20',
  };

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClasses[color])}>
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

function AdminAttemptsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-24 rounded-xl" />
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
            <Skeleton className="h-10 w-45 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
          </div>
          <Skeleton className="h-100 rounded-2xl mt-4" />
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminAttemptsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin attempts page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminAttemptsContent />
    </ErrorBoundary>
  );
}