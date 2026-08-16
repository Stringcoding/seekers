'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Brain,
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
  XCircle,
  Circle,
  FilterX,
  Archive,
  CheckCircle2,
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
// SUPABASE CLIENT (Stable - outside component)
// =============================================

const supabase = createClient();

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface Question {
  id: string;
  course_id: string | null;
  module_id: string | null;
  skill_id: string | null;
  question_text: string;
  question_type: 'multiple_choice' | 'true_false' | 'image_based' | 'matching' | 'ordering';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  topic: string | null;
  points: number;
  explanation: string | null;
  image_url: string | null;
  video_url: string | null;
  reference_url: string | null;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  options_count: number;
  usage_count: number;
  course_title?: string;
  module_title?: string;
  skill_name?: string;
}

interface Stats {
  total: number;
  published: number;
  draft: number;
  archived: number;
  by_type: Record<string, number>;
  by_difficulty: Record<string, number>;
  avg_points: number;
  total_usage: number;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG: Record<string, { label: string; emoji: string; color: string }> = {
  easy: { label: 'Easy', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  medium: { label: 'Medium', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  hard: { label: 'Hard', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

const STATUS_CONFIG: Record<string, { label: string; icon: any; className: string }> = {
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

const TYPE_ICONS: Record<string, string> = {
  multiple_choice: '📝',
  true_false: '✅',
  image_based: '🖼️',
  matching: '🔗',
  ordering: '📋',
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'difficulty', label: 'Difficulty' },
  { value: 'points', label: 'Points' },
  { value: 'usage', label: 'Most Used' },
];

const ITEMS_PER_PAGE = 12;

// =============================================
// HELPER FUNCTIONS
// =============================================

const getTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    multiple_choice: 'Multiple Choice',
    true_false: 'True/False',
    image_based: 'Image Based',
    matching: 'Matching',
    ordering: 'Ordering',
  };
  return labels[type] || type;
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminQuestionsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { isAdmin } = useAuth();

  // State
  const [questions, setQuestions] = useState<Question[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');
  const [typeFilter, setTypeFilter] = useState(searchParams?.get('type') || 'all');
  const [difficultyFilter, setDifficultyFilter] = useState(searchParams?.get('difficulty') || 'all');
  const [statusFilter, setStatusFilter] = useState(searchParams?.get('status') || 'all');
  const [sortBy, setSortBy] = useState(searchParams?.get('sort') || 'newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<Question | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedQuestions, setSelectedQuestions] = useState<Set<string>>(new Set());
  const [isBulkActionOpen, setIsBulkActionOpen] = useState(false);

  // ============================================
  // TRACK FILTER CHANGES
  // ============================================

  const prevFilterKeyRef = useRef<string>('');

  const currentFilterKey = useMemo(() => {
    return JSON.stringify({
      searchQuery,
      typeFilter,
      difficultyFilter,
      statusFilter,
      sortBy,
    });
  }, [searchQuery, typeFilter, difficultyFilter, statusFilter, sortBy]);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchQuestions = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoading(true);

    try {
      let query = supabase
        .from('academy_exam_questions')
        .select(`
          *,
          academy_courses!course_id (title),
          academy_modules!module_id (title),
          academy_skills!skill_id (name)
        `, { count: 'exact' });

      if (searchQuery) {
        const queryText = searchQuery.toLowerCase();
        query = query.or(
          `question_text.ilike.%${queryText}%,` +
          `topic.ilike.%${queryText}%`
        );
      }

      if (typeFilter !== 'all') {
        query = query.eq('question_type', typeFilter);
      }

      if (difficultyFilter !== 'all') {
        query = query.eq('difficulty', difficultyFilter);
      }

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        case 'difficulty':
          query = query.order('difficulty', { ascending: true });
          break;
        case 'points':
          query = query.order('points', { ascending: false });
          break;
        case 'usage':
          query = query.order('usage_count', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      const questionIds = data?.map(q => q.id) || [];
      let optionCounts: Record<string, number> = {};
      let usageCounts: Record<string, number> = {};

      if (questionIds.length > 0) {
        const { data: options } = await supabase
          .from('academy_question_options')
          .select('question_id')
          .in('question_id', questionIds);

        optionCounts = options?.reduce((acc, o) => {
          acc[o.question_id] = (acc[o.question_id] || 0) + 1;
          return acc;
        }, {} as Record<string, number>) || {};

        const { data: usage } = await supabase
          .from('academy_attempt_questions')
          .select('question_id')
          .in('question_id', questionIds);

        usageCounts = usage?.reduce((acc, u) => {
          acc[u.question_id] = (acc[u.question_id] || 0) + 1;
          return acc;
        }, {} as Record<string, number>) || {};
      }

      const transformedQuestions = data?.map((question: any) => ({
        ...question,
        course_title: question.academy_courses?.title || null,
        module_title: question.academy_modules?.title || null,
        skill_name: question.academy_skills?.name || null,
        options_count: optionCounts[question.id] || 0,
        usage_count: usageCounts[question.id] || 0,
      })) || [];

      setQuestions(transformedQuestions);
      setTotalCount(count || 0);

    } catch (error: any) {
      console.error('Error fetching questions:', error);
      addError('Failed to load questions');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, addError, searchQuery, typeFilter, difficultyFilter, statusFilter, sortBy, currentPage]);

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('academy_exam_questions')
        .select('question_type, difficulty, status, points');

      if (error) throw error;

      const total = data.length;
      const published = data.filter(q => q.status === 'published').length;
      const draft = data.filter(q => q.status === 'draft').length;
      const archived = data.filter(q => q.status === 'archived').length;

      const byType: Record<string, number> = {};
      const byDifficulty: Record<string, number> = {};
      let totalPoints = 0;

      data.forEach(q => {
        byType[q.question_type] = (byType[q.question_type] || 0) + 1;
        byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] || 0) + 1;
        totalPoints += q.points || 0;
      });

      const { count: usageCount } = await supabase
        .from('academy_attempt_questions')
        .select('*', { count: 'exact', head: true });

      setStats({
        total,
        published,
        draft,
        archived,
        by_type: byType,
        by_difficulty: byDifficulty,
        avg_points: total > 0 ? Math.round(totalPoints / total) : 0,
        total_usage: usageCount || 0,
      });

    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [isAdmin]);

  // ============================================
  // EFFECTS
  // ============================================

  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (!isAdmin) return;

    if (prevFilterKeyRef.current !== currentFilterKey && prevFilterKeyRef.current !== '') {
      setCurrentPage(1);
    }
    prevFilterKeyRef.current = currentFilterKey;

    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      fetchQuestions();
      fetchStats();
    }
  }, [isAdmin, currentFilterKey, fetchQuestions, fetchStats]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (typeFilter !== 'all') params.set('type', typeFilter);
    if (difficultyFilter !== 'all') params.set('difficulty', difficultyFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    if (currentPage > 1) params.set('page', String(currentPage));
    
    const newUrl = `/admin/academy/questions${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [searchQuery, typeFilter, difficultyFilter, statusFilter, sortBy, currentPage]);

  // ============================================
  // QUESTION OPERATIONS
  // ============================================

  const handleDeleteQuestion = async () => {
    if (!questionToDelete) return;
    setIsDeleting(true);

    try {
      if (questionToDelete.usage_count > 0) {
        addError(`Cannot delete question that has been used ${questionToDelete.usage_count} time(s) in assessments.`);
        setDeleteDialogOpen(false);
        setQuestionToDelete(null);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_exam_questions')
        .delete()
        .eq('id', questionToDelete.id);

      if (error) throw error;

      addSuccess('Question deleted successfully');
      setDeleteDialogOpen(false);
      setQuestionToDelete(null);
      fetchQuestions();
      fetchStats();

    } catch (error: any) {
      console.error('Error deleting question:', error);
      addError('Failed to delete question');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkAction = async (action: 'publish' | 'unpublish' | 'archive' | 'delete') => {
    if (selectedQuestions.size === 0) {
      addError('No questions selected');
      return;
    }

    setIsBulkActionOpen(false);

    try {
      if (action === 'delete') {
        const { data: usage } = await supabase
          .from('academy_attempt_questions')
          .select('question_id')
          .in('question_id', Array.from(selectedQuestions));

        const usedIds = new Set(usage?.map(u => u.question_id) || []);
        const usedCount = usedIds.size;

        if (usedCount > 0) {
          addError(`${usedCount} selected question(s) are being used in assessments and cannot be deleted.`);
          return;
        }

        const { error } = await supabase
          .from('academy_exam_questions')
          .delete()
          .in('id', Array.from(selectedQuestions));

        if (error) throw error;
        addSuccess(`Successfully deleted ${selectedQuestions.size} question(s)`);

      } else {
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
          .from('academy_exam_questions')
          .update(updates)
          .in('id', Array.from(selectedQuestions));

        if (error) throw error;

        const actionLabel = {
          publish: 'published',
          unpublish: 'unpublished',
          archive: 'archived',
          delete: 'deleted'
        }[action];

        addSuccess(`Successfully ${actionLabel} ${selectedQuestions.size} question(s)`);
      }

      setSelectedQuestions(new Set());
      fetchQuestions();
      fetchStats();

    } catch (error: any) {
      console.error('Error performing bulk action:', error);
      addError('Failed to perform bulk action');
    }
  };

  const toggleSelectAll = () => {
    if (selectedQuestions.size === questions.length) {
      setSelectedQuestions(new Set());
    } else {
      setSelectedQuestions(new Set(questions.map(q => q.id)));
    }
  };

  const toggleSelectQuestion = (id: string) => {
    const newSet = new Set(selectedQuestions);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedQuestions(newSet);
  };

  const copyQuestionLink = async (questionId: string) => {
    const url = `${window.location.origin}/admin/academy/questions/${questionId}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(questionId);
    addSuccess('Question link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const getDifficultyConfig = (difficulty: string) => {
    return DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.medium;
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status] || STATUS_CONFIG.draft;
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
          <p className="text-muted-foreground">You don&apos;t have permission to manage questions.</p>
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
    return <AdminQuestionsSkeleton />;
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
              <h1 className="text-3xl font-bold tracking-tight">Question Bank</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Manage assessment questions across all courses
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  hasLoadedRef.current = true;
                  fetchQuestions();
                  fetchStats();
                  addSuccess('Data refreshed');
                }}
                className="gap-2 rounded-xl"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
              <Link href="/admin/academy/questions/new">
                <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                  <Plus className="h-4 w-4" />
                  New Question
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
            <StatCard label="Total" value={stats.total} icon={Brain} color="primary" />
            <StatCard label="Published" value={stats.published} icon={CheckCircle2} color="emerald" />
            <StatCard label="Draft" value={stats.draft} icon={FileText} color="amber" />
            <StatCard label="Archived" value={stats.archived} icon={Archive} color="muted" />
            <StatCard label="Avg Points" value={stats.avg_points} icon={Star} color="blue" />
            <StatCard label="Total Usage" value={stats.total_usage} icon={BarChart3} color="purple" />
            <StatCard label="Types" value={Object.keys(stats.by_type).length} icon={List} color="amber" />
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search questions by text or topic..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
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
                <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                <SelectItem value="true_false">True/False</SelectItem>
                <SelectItem value="image_based">Image Based</SelectItem>
                <SelectItem value="matching">Matching</SelectItem>
                <SelectItem value="ordering">Ordering</SelectItem>
              </SelectContent>
            </Select>

            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
                <SelectItem value="expert">Expert</SelectItem>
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
        {selectedQuestions.size > 0 && (
          <div className="flex items-center gap-3 p-2 bg-primary/5 rounded-xl border border-primary/20 mb-4">
            <span className="text-sm font-medium">
              {selectedQuestions.size} question{selectedQuestions.size > 1 ? 's' : ''} selected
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
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleBulkAction('delete')}
                  className="text-rose-500 focus:text-rose-500"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedQuestions(new Set())}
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
            Showing <span className="font-medium">{questions.length}</span> of{' '}
            <span className="font-medium">{totalCount}</span> questions
          </p>
          {questions.length !== totalCount && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('all');
                setDifficultyFilter('all');
                setStatusFilter('all');
                setSortBy('newest');
              }}
              className="text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Questions View */}
        {questions.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {questions.map((question) => (
                <QuestionGridCard
                  key={question.id}
                  question={question}
                  onDelete={() => {
                    setQuestionToDelete(question);
                    setDeleteDialogOpen(true);
                  }}
                  onCopyLink={copyQuestionLink}
                  copiedId={copiedId}
                  isSelected={selectedQuestions.has(question.id)}
                  onToggleSelect={() => toggleSelectQuestion(question.id)}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {questions.map((question) => (
                <QuestionListItem
                  key={question.id}
                  question={question}
                  onDelete={() => {
                    setQuestionToDelete(question);
                    setDeleteDialogOpen(true);
                  }}
                  onCopyLink={copyQuestionLink}
                  copiedId={copiedId}
                  isSelected={selectedQuestions.has(question.id)}
                  onToggleSelect={() => toggleSelectQuestion(question.id)}
                />
              ))}
            </div>
          )
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            typeFilter={typeFilter}
            difficultyFilter={difficultyFilter}
            statusFilter={statusFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setTypeFilter('all');
              setDifficultyFilter('all');
              setStatusFilter('all');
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
                onClick={() => setCurrentPage((p: number) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="gap-1 rounded-xl"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p: number) => p + 1)}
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
              Delete Question
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this question?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <p className="font-medium text-sm">{questionToDelete?.question_text}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Badge className={cn('text-[10px] font-medium border-0', getDifficultyConfig(questionToDelete?.difficulty || 'medium').color)}>
                  {getDifficultyConfig(questionToDelete?.difficulty || 'medium').emoji} {getDifficultyConfig(questionToDelete?.difficulty || 'medium').label}
                </Badge>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{getTypeLabel(questionToDelete?.question_type || 'multiple_choice')}</span>
                {questionToDelete?.usage_count && questionToDelete.usage_count > 0 && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                    <span className="text-amber-500">Used {questionToDelete.usage_count} times</span>
                  </>
                )}
              </div>
            </div>
            {questionToDelete?.usage_count && questionToDelete.usage_count > 0 ? (
              <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-sm text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This question has been used <strong>{questionToDelete.usage_count}</strong> time(s) in assessments.
                  It cannot be deleted. Consider archiving it instead.
                </span>
              </div>
            ) : (
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
                <p>This action will:</p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                  <li>Permanently delete the question</li>
                  <li>Remove it from all question banks</li>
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
              onClick={handleDeleteQuestion}
              disabled={isDeleting || (questionToDelete?.usage_count || 0) > 0}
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
                  Delete Question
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

function StatCard({ label, value, icon: Icon, color = 'primary' }: any) {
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
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClasses[color] || colorClasses.primary)}>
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

function QuestionGridCard({
  question,
  onDelete,
  onCopyLink,
  copiedId,
  isSelected,
  onToggleSelect,
}: any) {
  const router = useRouter();
  const difficultyConfig = DIFFICULTY_CONFIG[question.difficulty] || DIFFICULTY_CONFIG.medium;
  const statusConfig = STATUS_CONFIG[question.status] || STATUS_CONFIG.draft;
  const StatusIcon = statusConfig.icon;

  return (
    <Card className={cn(
      "overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group",
      isSelected && "border-primary ring-2 ring-primary/20"
    )}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={cn('text-[10px] font-medium border-0', difficultyConfig.color)}>
                {difficultyConfig.emoji} {difficultyConfig.label}
              </Badge>
              <Badge className={statusConfig.className}>
                {StatusIcon && <StatusIcon className="h-3 w-3 mr-1" />}
                {statusConfig.label}
              </Badge>
              {question.question_type && TYPE_ICONS[question.question_type] && (
                <Badge variant="outline" className="text-[10px] border-border/50">
                  {TYPE_ICONS[question.question_type]} {getTypeLabel(question.question_type)}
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

        <Link href={`/admin/academy/questions/${question.id}`}>
          <h3 className="font-medium mt-2 hover:text-primary transition-colors line-clamp-2 text-sm">
            {question.question_text}
          </h3>
        </Link>

        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
          {question.topic && (
            <>
              <span className="flex items-center gap-1">
                <Tag className="h-3 w-3" />
                {question.topic}
              </span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            </>
          )}
          <span className="flex items-center gap-1">
            <Star className="h-3 w-3" />
            {question.points} pts
          </span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
          <span className="flex items-center gap-1">
            <List className="h-3 w-3" />
            {question.options_count} options
          </span>
          {question.usage_count > 0 && (
            <>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <span className="flex items-center gap-1 text-amber-500">
                <BarChart3 className="h-3 w-3" />
                {question.usage_count}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border/30">
          <Link href={`/admin/academy/questions/${question.id}/edit`} className="flex-1">
            <Button variant="ghost" size="sm" className="w-full gap-1 rounded-lg text-xs">
              <Edit className="h-3.5 w-3.5" />
              Edit
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => onCopyLink(question.id)}
          >
            {copiedId === question.id ? (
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
            disabled={question.usage_count > 0}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function QuestionListItem({
  question,
  onDelete,
  onCopyLink,
  copiedId,
  isSelected,
  onToggleSelect,
}: any) {
  const router = useRouter();
  const difficultyConfig = DIFFICULTY_CONFIG[question.difficulty] || DIFFICULTY_CONFIG.medium;
  const statusConfig = STATUS_CONFIG[question.status] || STATUS_CONFIG.draft;
  const StatusIcon = statusConfig.icon;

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
            <Link href={`/admin/academy/questions/${question.id}`}>
              <h3 className="font-medium hover:text-primary transition-colors">
                {question.question_text}
              </h3>
            </Link>
            <Badge className={cn('text-[10px] font-medium border-0', difficultyConfig.color)}>
              {difficultyConfig.emoji} {difficultyConfig.label}
            </Badge>
            <Badge className={statusConfig.className}>
              {StatusIcon && <StatusIcon className="h-3 w-3 mr-1" />}
              {statusConfig.label}
            </Badge>
            {question.question_type && TYPE_ICONS[question.question_type] && (
              <Badge variant="outline" className="text-[10px] border-border/50">
                {TYPE_ICONS[question.question_type]} {getTypeLabel(question.question_type)}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
            {question.topic && (
              <span className="flex items-center gap-1">
                <Tag className="h-3.5 w-3.5" />
                {question.topic}
              </span>
            )}
            {question.course_title && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5" />
                  {question.course_title}
                </span>
              </>
            )}
            {question.module_title && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1">
                  <Folder className="h-3.5 w-3.5" />
                  {question.module_title}
                </span>
              </>
            )}
            {question.skill_name && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1">
                  <Brain className="h-3.5 w-3.5" />
                  {question.skill_name}
                </span>
              </>
            )}
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5" />
              {question.points} pts
            </span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <List className="h-3.5 w-3.5" />
              {question.options_count} options
            </span>
            {question.usage_count > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="flex items-center gap-1 text-amber-500">
                  <BarChart3 className="h-3.5 w-3.5" />
                  Used {question.usage_count} times
                </span>
              </>
            )}
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(question.created_at)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Link href={`/admin/academy/questions/${question.id}/edit`}>
            <Button variant="ghost" size="sm" className="gap-1 rounded-lg text-xs h-8">
              <Edit className="h-3.5 w-3.5" />
              Edit
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => onCopyLink(question.id)}
          >
            {copiedId === question.id ? (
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
            disabled={question.usage_count > 0}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function EmptyState({ searchQuery, typeFilter, difficultyFilter, statusFilter, onClearFilters }: any) {
  const hasFilters = searchQuery || typeFilter !== 'all' || difficultyFilter !== 'all' || statusFilter !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <Brain className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching questions' : 'No questions yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Create your first question to build your question bank'}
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
          <Link href="/admin/academy/questions/new">
            <Button className="rounded-xl gap-2">
              <Plus className="h-4 w-4" />
              Create Question
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

function AdminQuestionsSkeleton() {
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
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-2xl" />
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

export default function AdminQuestionsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin questions page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminQuestionsContent />
    </ErrorBoundary>
  );
}