'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Target,
  Plus,
  Search,
  Filter,
  X,
  Edit,
  Trash2,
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
  Copy,
  Check,
  AlertCircle,
  AlertTriangle,
  Info,
  Save,
  List,
  LayoutGrid,
  ExternalLink,
  Lock,
  Globe,
  Tag,
  Star,
  Crown,
  Award,
  GraduationCap,
  BarChart3,
  TrendingUp,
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
  CheckCircle,
  CheckCircle2,
  XCircle,
  Circle,
  FilterX,
  DollarSign,
  Shield,
  Zap,
  Flame,
  Rocket,
  Sparkles,
  Wand2,
  Brain,
  Trophy,
  Archive,
  Save as SaveIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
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
  randomize_questions: boolean;
  randomize_options: boolean;
  show_results: boolean;
  show_correct_answers: boolean;
  allow_review: boolean;
  allow_resume: boolean;
  retake_delay_hours: number;
  attempt_policy: 'single' | 'multiple' | 'limited';
  is_paid: boolean;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  course_id: string | null;
  course_title?: string;
  course_slug?: string;
  attempt_count: number;
  completed_count: number;
  pass_count: number;
  avg_score: number;
}

interface Stats {
  total: number;
  published: number;
  draft: number;
  archived: number;
  by_type: Record<string, number>;
  paid: number;
  free: number;
  total_attempts: number;
  total_completed: number;
  total_passed: number;
  avg_pass_rate: number;
}

// =============================================
// CONSTANTS
// =============================================

const TYPE_CONFIG: Record<string, { label: string; emoji: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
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

const STATUS_CONFIG: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; className: string }> = {
  published: {
    label: 'Published',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  draft: {
    label: 'Draft',
    icon: FileText,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  },
  archived: {
    label: 'Archived',
    icon: Archive,
    className: 'bg-muted/10 text-muted-foreground border-border/20'
  },
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'score', label: 'Highest Avg Score' },
  { value: 'attempts', label: 'Most Attempts' },
];

const ITEMS_PER_PAGE = 12;

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatCurrency = (amount: number, currency: string = 'USD') => {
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
// MAIN COMPONENT
// =============================================

function AdminAssessmentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();

  // State
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');
  const [typeFilter, setTypeFilter] = useState(searchParams?.get('type') || 'all');
  const [statusFilter, setStatusFilter] = useState(searchParams?.get('status') || 'all');
  const [priceFilter, setPriceFilter] = useState(searchParams?.get('price') || 'all');
  const [sortBy, setSortBy] = useState(searchParams?.get('sort') || 'newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] = useState<Assessment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedAssessments, setSelectedAssessments] = useState<Set<string>>(new Set());
  const [isBulkActionOpen, setIsBulkActionOpen] = useState(false);

  // Ref to track filter values for detecting changes
  const prevFilters = useRef({
    searchQuery: '',
    typeFilter: 'all',
    statusFilter: 'all',
    priceFilter: 'all',
    sortBy: 'newest',
  });

  // ============================================
  // FETCH DATA - Single effect with Promise.all
  // ============================================
  //
  // IMPORTANT:
  // The component already starts with isLoading = true
  // so we don't need to set it again in the effect.

 useEffect(() => {
  if (!isAdmin) return;

  let cancelled = false;

  const fetchData = async () => {
    try {
      // 1. Fetch assessments with course data
      let query = supabase
        .from('academy_exams')
        .select(`
          *,
          academy_courses!course_id (id, title, slug)
        `, { count: 'exact' });

      // Search
      if (searchQuery) {
        const queryText = searchQuery.toLowerCase();
        query = query.or(
          `title.ilike.%${queryText}%,` +
          `description.ilike.%${queryText}%`
        );
      }

      // Type filter
      if (typeFilter !== 'all') {
        query = query.eq('assessment_type', typeFilter);
      }

      // Status filter
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      // Price filter
      if (priceFilter === 'paid') {
        query = query.eq('is_paid', true);
      } else if (priceFilter === 'free') {
        query = query.eq('is_paid', false);
      }

      // Sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        case 'popular':
          query = query.order('created_at', { ascending: false });
          break;
        case 'score':
          query = query.order('created_at', { ascending: false });
          break;
        case 'attempts':
          query = query.order('created_at', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      // Fetch assessments
      const assessmentsResult = await query;

      if (cancelled) return;

      if (assessmentsResult.error) {
        console.error('Error fetching assessments:', assessmentsResult.error);
        addError('Failed to load assessments');
        setAssessments([]);
        setTotalCount(0);
        return;
      }

      const data = assessmentsResult.data || [];
      const examIds = data.map((item: any) => item.id);

      // 2. Fetch attempt counts separately
      let attemptCounts: Record<string, number> = {};
      let resultCounts: Record<string, { total: number; passed: number; avg_score: number }> = {};

      if (examIds.length > 0) {
        // Get attempt counts
        const { data: attemptsData } = await supabase
          .from('academy_exam_attempts')
          .select('exam_id')
          .in('exam_id', examIds);

        if (attemptsData) {
          attemptCounts = attemptsData.reduce((acc: Record<string, number>, item: any) => {
            acc[item.exam_id] = (acc[item.exam_id] || 0) + 1;
            return acc;
          }, {});
        }

        // Get result data
        const { data: resultsData } = await supabase
          .from('academy_assessment_results')
          .select('exam_id, passed, percentage')
          .in('exam_id', examIds);

        if (resultsData) {
          resultCounts = resultsData.reduce((acc: Record<string, { total: number; passed: number; avg_score: number }>, item: any) => {
            if (!acc[item.exam_id]) {
              acc[item.exam_id] = { total: 0, passed: 0, avg_score: 0 };
            }
            acc[item.exam_id].total += 1;
            if (item.passed) acc[item.exam_id].passed += 1;
            acc[item.exam_id].avg_score += item.percentage || 0;
            return acc;
          }, {});

          // Calculate averages
          Object.keys(resultCounts).forEach(key => {
            const stats = resultCounts[key];
            stats.avg_score = stats.total > 0 ? Math.round(stats.avg_score / stats.total) : 0;
          });
        }
      }

      // 3. Transform assessments with stats
      const transformedAssessments = data.map((item: any) => {
        const attemptCount = attemptCounts[item.id] || 0;
        const resultStats = resultCounts[item.id] || { total: 0, passed: 0, avg_score: 0 };

        return {
          ...item,
          course_id: item.academy_courses?.id || null,
          course_title: item.academy_courses?.title || null,
          course_slug: item.academy_courses?.slug || null,
          attempt_count: attemptCount,
          completed_count: resultStats.total,
          pass_count: resultStats.passed,
          avg_score: resultStats.avg_score,
        };
      });

      setAssessments(transformedAssessments);
      setTotalCount(assessmentsResult.count || 0);

      // 4. Fetch stats
      const { data: statsData } = await supabase
        .from('academy_exams')
        .select('status, assessment_type, is_paid');

      if (statsData) {
        const total = statsData.length;
        const published = statsData.filter(a => a.status === 'published').length;
        const draft = statsData.filter(a => a.status === 'draft').length;
        const archived = statsData.filter(a => a.status === 'archived').length;
        const byType: Record<string, number> = {};
        const paid = statsData.filter(a => a.is_paid).length;
        const free = total - paid;

        statsData.forEach(a => {
          byType[a.assessment_type] = (byType[a.assessment_type] || 0) + 1;
        });

        // Get attempt stats from the counts we already have
        const totalAttempts = Object.values(attemptCounts).reduce((sum, val) => sum + val, 0);
        const totalCompleted = Object.values(resultCounts).reduce((sum, val) => sum + val.total, 0);
        const totalPassed = Object.values(resultCounts).reduce((sum, val) => sum + val.passed, 0);
        const totalResults = Object.values(resultCounts).reduce((sum, val) => sum + val.total, 0);
        const passRate = totalResults > 0 ? Math.round((totalPassed / totalResults) * 100) : 0;

        setStats({
          total,
          published,
          draft,
          archived,
          by_type: byType,
          paid,
          free,
          total_attempts: totalAttempts,
          total_completed: totalCompleted,
          total_passed: totalPassed,
          avg_pass_rate: passRate,
        });
      }

    } catch (error: any) {
      if (!cancelled) {
        console.error('Error fetching data:', error);
        addError('Failed to load data');
      }
    } finally {
      if (!cancelled) {
        setIsLoading(false);
      }
    }
  };

  void fetchData();

  return () => {
    cancelled = true;
  };
}, [isAdmin, addError, searchQuery, typeFilter, statusFilter, priceFilter, sortBy, currentPage]);

  // ============================================
  // RESET PAGE WHEN FILTERS CHANGE
  // ============================================
  //
  // IMPORTANT:
  // Instead of calling setCurrentPage directly in a useEffect,
  // we detect filter changes using a ref and only update
  // the page if filters actually changed.

  useEffect(() => {
    if (!isAdmin) return;

    const currentFilters = {
      searchQuery,
      typeFilter,
      statusFilter,
      priceFilter,
      sortBy,
    };

    const prev = prevFilters.current;

    const filtersChanged =
      prev.searchQuery !== currentFilters.searchQuery ||
      prev.typeFilter !== currentFilters.typeFilter ||
      prev.statusFilter !== currentFilters.statusFilter ||
      prev.priceFilter !== currentFilters.priceFilter ||
      prev.sortBy !== currentFilters.sortBy;

    if (filtersChanged) {
      // Update the ref to current values
      prevFilters.current = currentFilters;
      // Reset to page 1
      setCurrentPage(1);
    }
  }, [isAdmin, searchQuery, typeFilter, statusFilter, priceFilter, sortBy]);

  // ============================================
  // UPDATE URL WHEN FILTERS CHANGE
  // ============================================

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (typeFilter !== 'all') params.set('type', typeFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (priceFilter !== 'all') params.set('price', priceFilter);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    if (currentPage > 1) params.set('page', String(currentPage));
    
    const newUrl = `/stringpasscode/academy/assessments${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [searchQuery, typeFilter, statusFilter, priceFilter, sortBy, currentPage]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleRefresh = () => {
    setIsLoading(true);
    // The effect will re-run with the same dependencies
  };

  const handleDeleteAssessment = async () => {
    if (!assessmentToDelete) return;
    setIsDeleting(true);

    try {
      // Check if assessment has attempts
      if (assessmentToDelete.attempt_count > 0) {
        addError(`Cannot delete assessment with ${assessmentToDelete.attempt_count} attempt(s). Archive it instead.`);
        setDeleteDialogOpen(false);
        setAssessmentToDelete(null);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_exams')
        .delete()
        .eq('id', assessmentToDelete.id);

      if (error) throw error;

      addSuccess(`Assessment deleted successfully`);
      setDeleteDialogOpen(false);
      setAssessmentToDelete(null);
      setIsLoading(true);
      // The effect will re-run

    } catch (error: any) {
      console.error('Error deleting assessment:', error);
      addError('Failed to delete assessment');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkAction = async (action: 'publish' | 'unpublish' | 'archive' | 'feature') => {
    if (selectedAssessments.size === 0) {
      addError('No assessments selected');
      return;
    }

    setIsBulkActionOpen(false);

    try {
      const updates: any = { updated_at: new Date().toISOString() };

      switch (action) {
        case 'publish':
          updates.status = 'published';
          break;
        case 'unpublish':
          updates.status = 'draft';
          break;
        case 'archive':
          updates.status = 'archived';
          break;
        default:
          return;
      }

      const { error } = await supabase
        .from('academy_exams')
        .update(updates)
        .in('id', Array.from(selectedAssessments));

      if (error) throw error;

      const actionLabel = {
        publish: 'published',
        unpublish: 'unpublished',
        archive: 'archived',
      }[action];

      addSuccess(`Successfully ${actionLabel} ${selectedAssessments.size} assessment(s)`);
      setSelectedAssessments(new Set());
      setIsLoading(true);
      // The effect will re-run

    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError('Failed to perform bulk action');
    }
  };

  const toggleSelectAll = () => {
    if (selectedAssessments.size === assessments.length) {
      setSelectedAssessments(new Set());
    } else {
      setSelectedAssessments(new Set(assessments.map(a => a.id)));
    }
  };

  const toggleSelectAssessment = (id: string) => {
    const newSet = new Set(selectedAssessments);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedAssessments(newSet);
  };

  const copyAssessmentLink = async (slug: string) => {
    const url = `${window.location.origin}/academy/assessments/${slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(slug);
    addSuccess('Assessment link copied to clipboard');
    // Timeout only for UI feedback, not for state management
    setTimeout(() => setCopiedId(null), 3000);
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const getTypeConfig = (type: string) => {
    return TYPE_CONFIG[type] || TYPE_CONFIG.practice;
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status] || STATUS_CONFIG.draft;
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AdminAssessmentsSkeleton />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Lock className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">You don&apos;t have permission to manage assessments.</p>
          <Button onClick={() => router.push('/stringpasscode/academy')} className="rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Premium ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/[0.07] blur-3xl" />
        <div className="absolute top-1/3 -left-32 h-72 w-72 rounded-full bg-blue-500/[0.04] blur-3xl" />
        <div className="absolute bottom-0 -right-24 h-80 w-80 rounded-full bg-purple-500/[0.04] blur-3xl" />
      </div>

      <main className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        {/* Header */}
        <section className="relative overflow-hidden rounded-3xl border border-border/50 bg-card/80 shadow-sm backdrop-blur-xl">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.06] via-transparent to-transparent" />
          <div className="relative flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-2">
                <Badge variant="outline" className="rounded-full border-primary/20 bg-primary/[0.06] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                  <Target className="mr-1.5 h-3.5 w-3.5" />
                  Academy assessments
                </Badge>
                {stats && (
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    {stats.total} total assessments
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                Assessment Management
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Build, monitor and manage quizzes, course assessments, professional exams and certifications from one workspace.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleRefresh}
                      className="h-10 w-10 rounded-xl border-border/60 bg-background/70"
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span className="sr-only">Refresh assessments</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Refresh assessments</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Link href="/stringpasscode/academy/assessments/new">
                <Button className="h-10 gap-2 rounded-xl px-4 shadow-lg shadow-primary/20">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">New Assessment</span>
                  <span className="sm:hidden">New</span>
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* KPI overview */}
        {stats && (
          <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
            <StatCard label="Total" value={stats.total} icon={Target} color="primary" />
            <StatCard label="Published" value={stats.published} icon={CheckCircle2} color="emerald" />
            <StatCard label="Drafts" value={stats.draft} icon={FileText} color="amber" />
            <StatCard label="Archived" value={stats.archived} icon={Archive} color="muted" />
            <StatCard label="Free" value={stats.free} icon={Sparkles} color="emerald" />
            <StatCard label="Premium" value={stats.paid} icon={Crown} color="amber" />
            <StatCard label="Pass Rate" value={`${stats.avg_pass_rate}%`} icon={TrendingUp} color="blue" />
          </section>
        )}

        {/* Secondary analytics strip */}
        {stats && (
          <section className="mt-4 grid gap-3 sm:grid-cols-3">
            <MetricPanel
              icon={Users}
              label="Total Attempts"
              value={stats.total_attempts}
              detail={`${stats.total_completed} graded`}
              color="blue"
            />
            <MetricPanel
              icon={CheckCircle2}
              label="Successful Attempts"
              value={stats.total_passed}
              detail={`${stats.avg_pass_rate}% overall pass rate`}
              color="emerald"
            />
            <MetricPanel
              icon={Activity}
              label="Assessment Mix"
              value={stats.total}
              detail={`${Object.keys(stats.by_type || {}).length} assessment types`}
              color="purple"
            />
          </section>
        )}

        {/* Workspace */}
        <section className="mt-5 overflow-hidden rounded-3xl border border-border/50 bg-card/70 shadow-sm backdrop-blur-xl">
          {/* Toolbar */}
          <div className="border-b border-border/40 p-4 sm:p-5">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="relative min-w-0 flex-1 xl:max-w-2xl">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search by title or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-11 rounded-xl border-border/60 bg-background/70 pl-10 pr-10 shadow-none transition-all focus-visible:border-primary/40 focus-visible:ring-4 focus-visible:ring-primary/10"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
                    <Filter className="h-3.5 w-3.5" />
                    <span>Refine results</span>
                  </div>
                  <div className="flex rounded-xl border border-border/50 bg-background/70 p-1">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            className={cn(
                              'flex h-8 w-9 items-center justify-center rounded-lg transition-all',
                              viewMode === 'grid'
                                ? 'bg-foreground text-background shadow-sm'
                                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                            )}
                          >
                            <LayoutGrid className="h-4 w-4" />
                            <span className="sr-only">Grid view</span>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Grid view</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            onClick={() => setViewMode('list')}
                            className={cn(
                              'flex h-8 w-9 items-center justify-center rounded-lg transition-all',
                              viewMode === 'list'
                                ? 'bg-foreground text-background shadow-sm'
                                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                            )}
                          >
                            <ListIcon className="h-4 w-4" />
                            <span className="sr-only">List view</span>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>List view</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:flex xl:flex-wrap">
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="h-10 w-full rounded-xl border-border/60 bg-background/70 xl:w-44">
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
                  <SelectTrigger className="h-10 w-full rounded-xl border-border/60 bg-background/70 xl:w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={priceFilter} onValueChange={setPriceFilter}>
                  <SelectTrigger className="h-10 w-full rounded-xl border-border/60 bg-background/70 xl:w-40">
                    <SelectValue placeholder="Price" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Pricing</SelectItem>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="paid">Premium</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-10 w-full rounded-xl border-border/60 bg-background/70 xl:w-48">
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

                {(searchQuery || typeFilter !== 'all' || statusFilter !== 'all' || priceFilter !== 'all' || sortBy !== 'newest') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchQuery('');
                      setTypeFilter('all');
                      setStatusFilter('all');
                      setPriceFilter('all');
                      setSortBy('newest');
                    }}
                    className="h-10 rounded-xl px-3 text-muted-foreground hover:text-foreground"
                  >
                    <FilterX className="mr-1.5 h-4 w-4" />
                    Reset
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Selection / results bar */}
          <div className="flex flex-col gap-3 border-b border-border/40 bg-muted/[0.12] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={toggleSelectAll}
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all',
                  selectedAssessments.size === assessments.length && assessments.length > 0
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border/70 bg-background hover:border-primary/40'
                )}
                aria-label="Select all assessments"
              >
                {selectedAssessments.size === assessments.length && assessments.length > 0 ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span className="h-2.5 w-2.5 rounded-sm border border-muted-foreground/40" />
                )}
              </button>
              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {selectedAssessments.size > 0
                    ? `${selectedAssessments.size} selected`
                    : 'Assessment library'}
                </p>
                <p className="text-xs text-muted-foreground">
                  Showing <span className="font-medium text-foreground">{assessments.length}</span> of{' '}
                  <span className="font-medium text-foreground">{totalCount}</span>
                </p>
              </div>
            </div>

            {selectedAssessments.size > 0 && (
              <div className="flex items-center gap-2">
                <DropdownMenu open={isBulkActionOpen} onOpenChange={setIsBulkActionOpen}>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9 gap-2 rounded-xl bg-background">
                      Bulk Actions
                      <ChevronDown className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52 rounded-xl">
                    <DropdownMenuLabel>Update selected</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleBulkAction('publish')}>
                      <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-500" />
                      Publish
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('unpublish')}>
                      <FileText className="mr-2 h-4 w-4 text-amber-500" />
                      Move to Draft
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('archive')}>
                      <Archive className="mr-2 h-4 w-4 text-muted-foreground" />
                      Archive
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedAssessments(new Set())}
                  className="h-9 rounded-xl text-muted-foreground"
                >
                  Clear
                </Button>
              </div>
            )}
          </div>

          {/* Results */}
          <div className="p-4 sm:p-5">
            {assessments.length > 0 ? (
              viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {assessments.map((assessment) => (
                    <AssessmentGridCard
                      key={assessment.id}
                      assessment={assessment}
                      onDelete={() => {
                        setAssessmentToDelete(assessment);
                        setDeleteDialogOpen(true);
                      }}
                      onCopyLink={copyAssessmentLink}
                      copiedId={copiedId}
                      isSelected={selectedAssessments.has(assessment.id)}
                      onToggleSelect={() => toggleSelectAssessment(assessment.id)}
                      getTypeConfig={getTypeConfig}
                      getStatusConfig={getStatusConfig}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {assessments.map((assessment) => (
                    <AssessmentListItem
                      key={assessment.id}
                      assessment={assessment}
                      onDelete={() => {
                        setAssessmentToDelete(assessment);
                        setDeleteDialogOpen(true);
                      }}
                      onCopyLink={copyAssessmentLink}
                      copiedId={copiedId}
                      isSelected={selectedAssessments.has(assessment.id)}
                      onToggleSelect={() => toggleSelectAssessment(assessment.id)}
                      getTypeConfig={getTypeConfig}
                      getStatusConfig={getStatusConfig}
                    />
                  ))}
                </div>
              )
            ) : (
              <EmptyState
                searchQuery={searchQuery}
                typeFilter={typeFilter}
                statusFilter={statusFilter}
                priceFilter={priceFilter}
                onClearFilters={() => {
                  setSearchQuery('');
                  setTypeFilter('all');
                  setStatusFilter('all');
                  setPriceFilter('all');
                }}
              />
            )}
          </div>

          {/* Pagination */}
          {totalCount > ITEMS_PER_PAGE && (
            <div className="flex flex-col gap-3 border-t border-border/40 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-xs text-muted-foreground">
                Page <span className="font-medium text-foreground">{currentPage}</span> of{' '}
                <span className="font-medium text-foreground">{Math.ceil(totalCount / ITEMS_PER_PAGE)}</span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-9 gap-1.5 rounded-xl"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => p + 1)}
                  disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
                  className="h-9 gap-1.5 rounded-xl"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Delete confirmation */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-3xl border-border/50 bg-card/95 p-0 shadow-2xl backdrop-blur-2xl">
          <div className="p-6 sm:p-7">
            <DialogHeader>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/10">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              <DialogTitle className="text-xl font-bold">Delete assessment?</DialogTitle>
              <DialogDescription className="pt-1 leading-6">
                This action permanently removes the assessment and its associated rules/data.
              </DialogDescription>
            </DialogHeader>

            <div className="my-6 rounded-2xl border border-border/50 bg-muted/[0.18] p-4">
              <p className="line-clamp-2 font-semibold">{assessmentToDelete?.title}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge className={cn('rounded-full border px-2.5 py-1 text-[10px] font-medium', getTypeConfig(assessmentToDelete?.assessment_type || 'practice').color)}>
                  {getTypeConfig(assessmentToDelete?.assessment_type || 'practice').emoji}{' '}
                  {getTypeConfig(assessmentToDelete?.assessment_type || 'practice').label}
                </Badge>
                <span>{assessmentToDelete?.question_count || 0} questions</span>
                <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                <span>{assessmentToDelete?.duration_minutes || 0} min</span>
              </div>
            </div>

            {assessmentToDelete?.attempt_count && assessmentToDelete.attempt_count > 0 ? (
              <div className="flex items-start gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/[0.07] p-4 text-sm text-rose-500">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="leading-5">
                  This assessment has <strong>{assessmentToDelete.attempt_count}</strong> attempt(s), so it cannot be deleted. Consider archiving it instead.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-rose-500/15 bg-rose-500/[0.04] p-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">This cannot be undone.</p>
                <p className="mt-1 text-xs leading-5">The assessment and its associated rules/data will be permanently removed.</p>
              </div>
            )}

            <DialogFooter className="mt-6 gap-2 sm:justify-end">
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteAssessment}
                disabled={isDeleting || (assessmentToDelete?.attempt_count || 0) > 0}
                className="gap-2 rounded-xl"
              >
                {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                {isDeleting ? 'Deleting...' : 'Delete Assessment'}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// PREMIUM UI SUB-COMPONENTS
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple' | 'muted';
}

function StatCard({ label, value, icon: Icon, color = 'primary' }: StatCardProps) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/10 text-primary ring-primary/10',
    emerald: 'bg-emerald-500/10 text-emerald-500 ring-emerald-500/10',
    amber: 'bg-amber-500/10 text-amber-500 ring-amber-500/10',
    blue: 'bg-blue-500/10 text-blue-500 ring-blue-500/10',
    purple: 'bg-purple-500/10 text-purple-500 ring-purple-500/10',
    muted: 'bg-muted text-muted-foreground ring-border/20',
  };

  return (
    <Card className="group relative overflow-hidden rounded-2xl border-border/50 bg-card/80 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-md">
      <div className="flex items-center gap-3">
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1', colorClasses[color])}>
          <Icon className="h-[18px] w-[18px]" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xl font-bold tracking-tight sm:text-2xl">{value}</p>
          <p className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
        </div>
      </div>
    </Card>
  );
}

interface MetricPanelProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  detail: string;
  color: 'blue' | 'emerald' | 'purple';
}

function MetricPanel({ icon: Icon, label, value, detail, color }: MetricPanelProps) {
  const classes = {
    blue: 'bg-blue-500/10 text-blue-500',
    emerald: 'bg-emerald-500/10 text-emerald-500',
    purple: 'bg-purple-500/10 text-purple-500',
  };

  return (
    <div className="flex items-center justify-between rounded-2xl border border-border/50 bg-card/60 px-4 py-3.5 shadow-sm backdrop-blur-xl">
      <div className="flex min-w-0 items-center gap-3">
        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', classes[color])}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
          <p className="truncate text-sm font-semibold">{detail}</p>
        </div>
      </div>
      <span className="ml-3 text-lg font-bold tracking-tight">{value}</span>
    </div>
  );
}

interface AssessmentGridCardProps {
  assessment: Assessment;
  onDelete: () => void;
  onCopyLink: (slug: string) => void;
  copiedId: string | null;
  isSelected: boolean;
  onToggleSelect: () => void;
  getTypeConfig: (type: string) => { label: string; emoji: string; color: string; icon: React.ComponentType<{ className?: string }> };
  getStatusConfig: (status: string) => { label: string; icon: React.ComponentType<{ className?: string }>; className: string };
}

function AssessmentGridCard({
  assessment,
  onDelete,
  onCopyLink,
  copiedId,
  isSelected,
  onToggleSelect,
  getTypeConfig,
  getStatusConfig,
}: AssessmentGridCardProps) {
  const typeConfig = getTypeConfig(assessment.assessment_type);
  const statusConfig = getStatusConfig(assessment.status);
  const TypeIcon = typeConfig.icon;
  const StatusIcon = statusConfig.icon;
  const completionRate = assessment.attempt_count > 0
    ? Math.min(100, Math.round((assessment.completed_count / assessment.attempt_count) * 100))
    : 0;

  return (
    <Card className={cn(
      'group relative flex min-h-[330px] flex-col overflow-hidden rounded-2xl border-border/50 bg-card/80 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg',
      isSelected && 'border-primary/60 bg-primary/[0.025] ring-2 ring-primary/10'
    )}>
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/70 via-primary/20 to-transparent opacity-70" />

      <div className="flex items-start justify-between gap-3 p-5 pb-3">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <Badge className={cn('rounded-full border px-2.5 py-1 text-[10px] font-semibold', typeConfig.color)}>
            <TypeIcon className="mr-1 h-3 w-3" />
            {typeConfig.label}
          </Badge>
          <Badge className={cn('rounded-full border px-2.5 py-1 text-[10px] font-semibold', statusConfig.className)}>
            <StatusIcon className="mr-1 h-3 w-3" />
            {statusConfig.label}
          </Badge>
        </div>

        <button
          type="button"
          onClick={onToggleSelect}
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all',
            isSelected
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border/60 bg-background/60 text-muted-foreground opacity-70 hover:border-primary/40 hover:opacity-100'
          )}
          aria-label={isSelected ? 'Deselect assessment' : 'Select assessment'}
        >
          {isSelected ? <Check className="h-4 w-4" /> : <span className="h-3 w-3 rounded border border-current" />}
        </button>
      </div>

      <div className="min-w-0 flex-1 px-5">
        <Link href={`/stringpasscode/academy/assessments/${assessment.id}`} className="block">
          <h3 className="line-clamp-2 text-base font-bold leading-6 tracking-tight transition-colors group-hover:text-primary">
            {assessment.title}
          </h3>
        </Link>

        {assessment.course_title ? (
          <div className="mt-2 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted/70">
              <BookOpen className="h-3 w-3" />
            </div>
            <span className="truncate">{assessment.course_title}</span>
          </div>
        ) : (
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-muted/70">
              <Target className="h-3 w-3" />
            </div>
            <span>Standalone assessment</span>
          </div>
        )}

        <div className="mt-5 grid grid-cols-3 divide-x divide-border/40 overflow-hidden rounded-xl border border-border/50 bg-muted/[0.18]">
          <MiniMetric icon={FileText} value={assessment.question_count} label="Questions" />
          <MiniMetric icon={Clock} value={`${assessment.duration_minutes}m`} label="Duration" />
          <MiniMetric icon={Target} value={`${assessment.passing_percentage}%`} label="Pass mark" />
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              <span>Engagement</span>
              <span>{assessment.attempt_count || 0} attempts</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary/70 transition-all" style={{ width: `${completionRate}%` }} />
            </div>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm font-bold">{assessment.avg_score || 0}%</p>
            <p className="text-[10px] text-muted-foreground">avg. score</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/8 px-2 py-1 text-emerald-600 dark:text-emerald-400">
            <CheckCircle className="h-3 w-3" />
            {assessment.pass_count || 0} passed
          </span>
          {assessment.is_paid && assessment.price > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/8 px-2 py-1 font-medium text-amber-600 dark:text-amber-400">
              <Crown className="h-3 w-3" />
              {formatCurrency(assessment.price, assessment.currency)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-muted-foreground">
              <Sparkles className="h-3 w-3" />
              Free
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-1 border-t border-border/40 bg-muted/[0.12] px-4 py-3">
        <Link href={`/stringpasscode/academy/assessments/${assessment.id}/edit`} className="flex-1">
          <Button variant="ghost" size="sm" className="h-9 w-full gap-1.5 rounded-lg text-xs font-semibold">
            <Edit className="h-3.5 w-3.5" />
            Edit
          </Button>
        </Link>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-lg text-muted-foreground hover:text-primary"
                onClick={() => onCopyLink(assessment.slug)}
              >
                {copiedId === assessment.slug ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{copiedId === assessment.slug ? 'Copied' : 'Copy public link'}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-lg text-muted-foreground hover:text-rose-500 disabled:opacity-40"
                onClick={onDelete}
                disabled={assessment.attempt_count > 0}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{assessment.attempt_count > 0 ? 'Cannot delete: has attempts' : 'Delete assessment'}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </Card>
  );
}

function MiniMetric({ icon: Icon, value, label }: { icon: React.ComponentType<{ className?: string }>; value: string | number; label: string }) {
  return (
    <div className="min-w-0 px-2 py-2.5 text-center">
      <Icon className="mx-auto mb-1 h-3.5 w-3.5 text-muted-foreground" />
      <p className="truncate text-xs font-bold">{value}</p>
      <p className="truncate text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}

interface AssessmentListItemProps {
  assessment: Assessment;
  onDelete: () => void;
  onCopyLink: (slug: string) => void;
  copiedId: string | null;
  isSelected: boolean;
  onToggleSelect: () => void;
  getTypeConfig: (type: string) => { label: string; emoji: string; color: string; icon: React.ComponentType<{ className?: string }> };
  getStatusConfig: (status: string) => { label: string; icon: React.ComponentType<{ className?: string }>; className: string };
}

function AssessmentListItem({
  assessment,
  onDelete,
  onCopyLink,
  copiedId,
  isSelected,
  onToggleSelect,
  getTypeConfig,
  getStatusConfig,
}: AssessmentListItemProps) {
  const typeConfig = getTypeConfig(assessment.assessment_type);
  const statusConfig = getStatusConfig(assessment.status);
  const TypeIcon = typeConfig.icon;
  const StatusIcon = statusConfig.icon;

  return (
    <Card className={cn(
      'overflow-hidden rounded-2xl border-border/50 bg-card/80 shadow-sm transition-all hover:border-primary/20 hover:shadow-md',
      isSelected && 'border-primary/60 bg-primary/[0.025] ring-2 ring-primary/10'
    )}>
      <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center">
        <button
          type="button"
          onClick={onToggleSelect}
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all lg:self-start',
            isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-border/60 text-muted-foreground hover:border-primary/40'
          )}
          aria-label={isSelected ? 'Deselect assessment' : 'Select assessment'}
        >
          {isSelected ? <Check className="h-4 w-4" /> : <span className="h-3 w-3 rounded border border-current" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge className={cn('rounded-full border px-2.5 py-1 text-[10px] font-semibold', typeConfig.color)}>
              <TypeIcon className="mr-1 h-3 w-3" />
              {typeConfig.label}
            </Badge>
            <Badge className={cn('rounded-full border px-2.5 py-1 text-[10px] font-semibold', statusConfig.className)}>
              <StatusIcon className="mr-1 h-3 w-3" />
              {statusConfig.label}
            </Badge>
            {assessment.is_paid && assessment.price > 0 && (
              <Badge className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                <Crown className="mr-1 h-3 w-3" />
                {formatCurrency(assessment.price, assessment.currency)}
              </Badge>
            )}
          </div>

          <Link href={`/stringpasscode/academy/assessments/${assessment.id}`} className="block">
            <h3 className="mt-2 line-clamp-1 text-base font-bold tracking-tight transition-colors hover:text-primary">
              {assessment.title}
            </h3>
          </Link>

          <div className="mt-1 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{assessment.course_title || 'Standalone assessment'}</span>
            <span className="hidden h-1 w-1 shrink-0 rounded-full bg-muted-foreground/30 sm:block" />
            <span className="hidden shrink-0 sm:inline">Created {formatDate(assessment.created_at)}</span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <MetaItem icon={FileText} value={`${assessment.question_count} questions`} />
            <MetaItem icon={Clock} value={`${assessment.duration_minutes} min`} />
            <MetaItem icon={Target} value={`${assessment.passing_percentage}% to pass`} />
            <MetaItem icon={Users} value={`${assessment.attempt_count || 0} attempts`} />
            <MetaItem icon={Star} value={`${assessment.avg_score || 0}% avg`} accent="amber" />
            <MetaItem icon={CheckCircle} value={`${assessment.pass_count || 0} passed`} accent="emerald" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-border/40 pt-3 sm:max-w-xs lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <ListMetric label="Attempts" value={assessment.attempt_count || 0} />
          <ListMetric label="Avg. score" value={`${assessment.avg_score || 0}%`} />
          <ListMetric label="Passed" value={assessment.pass_count || 0} />
        </div>

        <div className="flex shrink-0 items-center gap-1 border-t border-border/40 pt-3 lg:border-0 lg:pt-0">
          <Link href={`/stringpasscode/academy/assessments/${assessment.id}/edit`}>
            <Button variant="outline" size="sm" className="h-9 gap-1.5 rounded-xl px-3">
              <Edit className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </Button>
          </Link>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-muted-foreground hover:text-primary" onClick={() => onCopyLink(assessment.slug)}>
                  {copiedId === assessment.slug ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Copy public link</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-muted-foreground hover:text-rose-500 disabled:opacity-40" onClick={onDelete} disabled={assessment.attempt_count > 0}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{assessment.attempt_count > 0 ? 'Cannot delete: has attempts' : 'Delete assessment'}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </Card>
  );
}

function MetaItem({ icon: Icon, value, accent }: { icon: React.ComponentType<{ className?: string }>; value: string; accent?: 'amber' | 'emerald' }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1',
      accent === 'amber' && 'text-amber-500',
      accent === 'emerald' && 'text-emerald-500'
    )}>
      <Icon className={cn('h-3.5 w-3.5', accent === 'amber' && 'fill-current')} />
      {value}
    </span>
  );
}

function ListMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-muted/[0.18] px-3 py-2 text-center">
      <p className="text-sm font-bold">{value}</p>
      <p className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}

interface EmptyStateProps {
  searchQuery: string;
  typeFilter: string;
  statusFilter: string;
  priceFilter: string;
  onClearFilters: () => void;
}

function EmptyState({ searchQuery, typeFilter, statusFilter, priceFilter, onClearFilters }: EmptyStateProps) {
  const hasFilters = searchQuery || typeFilter !== 'all' || statusFilter !== 'all' || priceFilter !== 'all';

  return (
    <div className="flex min-h-[430px] items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/[0.08] px-6 py-12">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-border/50 bg-card shadow-sm">
          {hasFilters ? <Search className="h-7 w-7 text-muted-foreground/50" /> : <Target className="h-7 w-7 text-primary/50" />}
        </div>
        <h3 className="mt-5 text-lg font-bold tracking-tight">
          {hasFilters ? 'No assessments found' : 'Your assessment library is empty'}
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
          {hasFilters
            ? 'No assessments match the current search and filters. Try broadening your criteria.'
            : 'Create your first assessment to start evaluating learners and issuing certifications.'}
        </p>
        <div className="mt-5 flex items-center justify-center gap-2">
          {hasFilters ? (
            <Button variant="outline" size="sm" onClick={onClearFilters} className="gap-2 rounded-xl">
              <FilterX className="h-4 w-4" />
              Clear filters
            </Button>
          ) : (
            <Link href="/stringpasscode/academy/assessments/new">
              <Button size="sm" className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" />
                Create Assessment
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminAssessmentsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <div className="rounded-3xl border border-border/50 bg-card p-6">
          <Skeleton className="h-5 w-40 rounded-full" />
          <Skeleton className="mt-4 h-10 w-72 rounded-xl" />
          <Skeleton className="mt-3 h-5 w-full max-w-2xl rounded-lg" />
          <div className="mt-6 flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {[...Array(7)].map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}
        </div>

        <div className="mt-5 overflow-hidden rounded-3xl border border-border/50 bg-card p-5">
          <Skeleton className="h-11 w-full max-w-2xl rounded-xl" />
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 rounded-xl" />)}
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-[330px] rounded-2xl" />)}
          </div>
        </div>
      </main>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminAssessmentsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin assessments page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminAssessmentsContent />
    </ErrorBoundary>
  );
}