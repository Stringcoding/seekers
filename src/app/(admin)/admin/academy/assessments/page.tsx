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
        // Build query
        let query = supabase
          .from('academy_exams')
          .select(`
            *,
            academy_courses!course_id (id, title, slug),
            academy_exam_attempts(count),
            academy_assessment_results(count),
            academy_assessment_results!inner(passed, percentage)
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
            query = query.order('attempt_count', { ascending: false });
            break;
          case 'score':
            query = query.order('avg_score', { ascending: false });
            break;
          case 'attempts':
            query = query.order('attempt_count', { ascending: false });
            break;
          default:
            query = query.order('created_at', { ascending: false });
        }

        // Pagination
        const from = (currentPage - 1) * ITEMS_PER_PAGE;
        const to = from + ITEMS_PER_PAGE - 1;
        query = query.range(from, to);

        // Fetch all data in parallel
        const [
          assessmentsResult,
          statsResult
        ] = await Promise.all([
          query,
          supabase
            .from('academy_exams')
            .select('status, assessment_type, is_paid')
        ]);

        if (cancelled) return;

        // ========================================
        // PROCESS ASSESSMENTS
        // ========================================

        if (assessmentsResult.error) {
          console.error('Error fetching assessments:', assessmentsResult.error);
          addError('Failed to load assessments');
        } else {
          const data = assessmentsResult.data || [];
          const transformedAssessments = data.map((item: any) => {
            const results = item.academy_assessment_results || [];
            const totalResults = results.length;
            const passedResults = results.filter((r: any) => r.passed).length;
            const avgScore = results.length > 0 
              ? Math.round(results.reduce((sum: number, r: any) => sum + (r.percentage || 0), 0) / results.length) 
              : 0;

            return {
              ...item,
              course_id: item.academy_courses?.id || null,
              course_title: item.academy_courses?.title || null,
              course_slug: item.academy_courses?.slug || null,
              attempt_count: item.academy_exam_attempts?.[0]?.count || 0,
              completed_count: totalResults,
              pass_count: passedResults,
              avg_score: avgScore,
            };
          });

          setAssessments(transformedAssessments);
          setTotalCount(assessmentsResult.count || 0);
        }

        // ========================================
        // PROCESS STATS
        // ========================================

        if (statsResult.error) {
          console.error('Error fetching stats:', statsResult.error);
        } else {
          const data = statsResult.data || [];
          const total = data.length;
          const published = data.filter(a => a.status === 'published').length;
          const draft = data.filter(a => a.status === 'draft').length;
          const archived = data.filter(a => a.status === 'archived').length;
          const byType: Record<string, number> = {};
          const paid = data.filter(a => a.is_paid).length;
          const free = total - paid;

          data.forEach(a => {
            byType[a.assessment_type] = (byType[a.assessment_type] || 0) + 1;
          });

          // Get attempt stats
          const { data: attemptsData } = await supabase
            .from('academy_exam_attempts')
            .select('status');

          const totalAttempts = attemptsData?.length || 0;
          const completedAttempts = attemptsData?.filter(a => a.status === 'graded').length || 0;

          // Get pass stats
          const { data: resultsData } = await supabase
            .from('academy_assessment_results')
            .select('passed');

          const totalPassed = resultsData?.filter(r => r.passed).length || 0;
          const totalResults = resultsData?.length || 0;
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
            total_completed: completedAttempts,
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
    
    const newUrl = `/admin/academy/assessments${params.toString() ? `?${params.toString()}` : ''}`;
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
          <Button onClick={() => router.push('/admin/academy')} className="rounded-xl">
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
              <h1 className="text-3xl font-bold tracking-tight">Manage Assessments</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Create and manage exams, quizzes, and certifications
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
              <Link href="/admin/academy/assessments/new">
                <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                  <Plus className="h-4 w-4" />
                  New Assessment
                </Button>
              </Link>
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
              label="Published"
              value={stats.published}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Draft"
              value={stats.draft}
              icon={FileText}
              color="amber"
            />
            <StatCard
              label="Archived"
              value={stats.archived}
              icon={Archive}
              color="muted"
            />
            <StatCard
              label="Free"
              value={stats.free}
              icon={Sparkles}
              color="emerald"
            />
            <StatCard
              label="Premium"
              value={stats.paid}
              icon={Crown}
              color="amber"
            />
            <StatCard
              label="Pass Rate"
              value={`${stats.avg_pass_rate}%`}
              icon={TrendingUp}
              color="blue"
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
              placeholder="Search assessments by title or description..."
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
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priceFilter} onValueChange={setPriceFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Price" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="paid">Premium</SelectItem>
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

        {/* Bulk Actions Bar */}
        {selectedAssessments.size > 0 && (
          <div className="flex items-center gap-3 p-2 bg-primary/5 rounded-xl border border-primary/20 mb-4">
            <span className="text-sm font-medium">
              {selectedAssessments.size} assessment{selectedAssessments.size > 1 ? 's' : ''} selected
            </span>
            <div className="h-4 w-px bg-border" />
            <DropdownMenu open={isBulkActionOpen} onOpenChange={setIsBulkActionOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  Bulk Actions
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Bulk Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleBulkAction('publish')}>
                  <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                  Publish
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('unpublish')}>
                  <FileText className="h-4 w-4 mr-2 text-amber-500" />
                  Unpublish
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction('archive')}>
                  <Archive className="h-4 w-4 mr-2 text-muted-foreground" />
                  Archive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedAssessments(new Set())}
              className="text-muted-foreground"
            >
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>
          </div>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{assessments.length}</span> of{' '}
            <span className="font-medium">{totalCount}</span> assessments
          </p>
          {assessments.length !== totalCount && (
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
              className="text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Assessments View */}
        {assessments.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

        {/* Pagination */}
        {totalCount > ITEMS_PER_PAGE && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-border/30">
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {Math.ceil(totalCount / ITEMS_PER_PAGE)}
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
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => p + 1)}
                disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
                className="gap-1 rounded-xl"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              Delete Assessment
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this assessment?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <p className="font-medium text-sm">{assessmentToDelete?.title}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Badge className={cn('text-[10px] font-medium border-0', getTypeConfig(assessmentToDelete?.assessment_type || 'practice').color)}>
                  {getTypeConfig(assessmentToDelete?.assessment_type || 'practice').emoji} {getTypeConfig(assessmentToDelete?.assessment_type || 'practice').label}
                </Badge>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{assessmentToDelete?.question_count || 0} questions</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{assessmentToDelete?.duration_minutes || 0} min</span>
              </div>
            </div>
            {assessmentToDelete?.attempt_count && assessmentToDelete.attempt_count > 0 ? (
              <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-sm text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This assessment has <strong>{assessmentToDelete.attempt_count}</strong> attempt(s).
                  It cannot be deleted. Consider archiving it instead.
                </span>
              </div>
            ) : (
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
                <p>This action will:</p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                  <li>Permanently delete the assessment</li>
                  <li>Remove all associated rules and data</li>
                  <li>This action <strong className="text-rose-500">cannot be undone</strong></li>
                </ul>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAssessment}
              disabled={isDeleting || (assessmentToDelete?.attempt_count || 0) > 0}
              className="rounded-xl gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete Assessment
                </>
              )}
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
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple' | 'muted';
}

function StatCard({ label, value, icon: Icon, color = 'primary' }: StatCardProps) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
    muted: 'bg-muted/10 text-muted-foreground border-border/20',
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

  return (
    <Card className={cn(
      "overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group",
      isSelected && "border-primary ring-2 ring-primary/20"
    )}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={cn('text-[10px] font-medium border-0', typeConfig.color)}>
                {typeConfig.emoji} {typeConfig.label}
              </Badge>
              <Badge className={statusConfig.className}>
                <statusConfig.icon className="h-3 w-3 mr-1" />
                {statusConfig.label}
              </Badge>
              {assessment.is_paid && assessment.price > 0 && (
                <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                  <DollarSign className="h-3 w-3 mr-1" />
                  {formatCurrency(assessment.price, assessment.currency)}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelect}
              className="rounded border-border/60"
            />
          </div>
        </div>

        <Link href={`/admin/academy/assessments/${assessment.id}`}>
          <h3 className="font-medium mt-2 hover:text-primary transition-colors line-clamp-1">
            {assessment.title}
          </h3>
        </Link>

        {assessment.course_title && (
          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
            📚 {assessment.course_title}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <FileText className="h-3 w-3" />
            {assessment.question_count} Qs
          </span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {assessment.duration_minutes}m
          </span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
          <span className="flex items-center gap-1">
            <Target className="h-3 w-3" />
            {assessment.passing_percentage}%
          </span>
        </div>

        <div className="flex items-center gap-3 mt-2 text-xs">
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3 text-muted-foreground" />
            <span>{assessment.attempt_count || 0}</span>
          </div>
          {assessment.avg_score > 0 && (
            <>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <div className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                <span>{assessment.avg_score}%</span>
              </div>
            </>
          )}
          {assessment.pass_count > 0 && (
            <>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <div className="flex items-center gap-1 text-emerald-500">
                <CheckCircle className="h-3 w-3" />
                <span>{assessment.pass_count} passed</span>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border/30">
          <Link href={`/admin/academy/assessments/${assessment.id}/edit`} className="flex-1">
            <Button variant="ghost" size="sm" className="w-full gap-1 rounded-lg text-xs">
              <Edit className="h-3.5 w-3.5" />
              Edit
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => onCopyLink(assessment.slug)}
          >
            {copiedId === assessment.slug ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-rose-500"
            onClick={onDelete}
            disabled={assessment.attempt_count > 0}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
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

  return (
    <Card className={cn(
      "p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all",
      isSelected && "border-primary ring-2 ring-primary/20"
    )}>
      <div className="flex items-start gap-4">
        <div className="flex items-center gap-2 pt-0.5">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
            className="rounded border-border/60"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={cn('text-[10px] font-medium border-0', typeConfig.color)}>
              {typeConfig.emoji} {typeConfig.label}
            </Badge>
            <Badge className={statusConfig.className}>
              <statusConfig.icon className="h-3 w-3 mr-1" />
              {statusConfig.label}
            </Badge>
            {assessment.is_paid && assessment.price > 0 && (
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px]">
                <DollarSign className="h-3 w-3 mr-1" />
                {formatCurrency(assessment.price, assessment.currency)}
              </Badge>
            )}
          </div>

          <Link href={`/admin/academy/assessments/${assessment.id}`}>
            <h3 className="font-medium hover:text-primary transition-colors">
              {assessment.title}
            </h3>
          </Link>

          {assessment.course_title && (
            <p className="text-xs text-muted-foreground">📚 {assessment.course_title}</p>
          )}

          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" />
              {assessment.question_count} questions
            </span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {assessment.duration_minutes} min
            </span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Target className="h-3.5 w-3.5" />
              {assessment.passing_percentage}% to pass
            </span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {assessment.attempt_count || 0} attempts
            </span>
            {assessment.avg_score > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1 text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-500" />
                  {assessment.avg_score}% avg
                </span>
              </>
            )}
            {assessment.pass_count > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1 text-emerald-500">
                  <CheckCircle className="h-3.5 w-3.5" />
                  {assessment.pass_count} passed
                </span>
              </>
            )}
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(assessment.created_at)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Link href={`/admin/academy/assessments/${assessment.id}/edit`}>
            <Button variant="ghost" size="sm" className="gap-1 rounded-lg text-xs h-8">
              <Edit className="h-3.5 w-3.5" />
              Edit
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => onCopyLink(assessment.slug)}
          >
            {copiedId === assessment.slug ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-rose-500"
            onClick={onDelete}
            disabled={assessment.attempt_count > 0}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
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
              : 'Create your first assessment to test students'}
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
          <Link href="/admin/academy/assessments/new">
            <Button className="rounded-xl gap-2">
              <Plus className="h-4 w-4" />
              Create Assessment
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

function AdminAssessmentsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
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
            <Skeleton className="h-10 w-35 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-2xl" />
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