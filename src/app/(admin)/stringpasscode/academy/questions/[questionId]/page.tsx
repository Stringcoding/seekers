'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronLeft,
  Edit,
  Trash2,
  Save,
  X,
  Loader2,
  RefreshCw,
  Eye,
  Copy,
  Check,
  AlertCircle,
  AlertTriangle,
  Info,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Clock,
  Users,
  BookOpen,
  FileText,
  Tag,
  Settings,
  BarChart3,
  TrendingUp,
  Activity,
  Timer,
  MessageCircle,
  Heart,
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
  Sparkles,
  Wand2,
  Shield,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Target,
  Users as UsersIcon,
  Award,
  GraduationCap,
  Brain,
  DollarSign,
  CreditCard,
  ShoppingBag,
  Wallet,
  Globe,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  FilterX,
  Sliders,
  Menu,
  Home,
  LayoutDashboard,
  FolderTree,
  FileCode,
  FileJson,
  FileSpreadsheet as FileSpreadsheetIcon,
  FileText as FileTextIcon2,
  FileVideo,
  FileAudio,
  FileImage,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  Archive,
  Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
// TYPES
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
  // Joined data
  course?: {
    id: string;
    title: string;
    slug: string;
  };
  module?: {
    id: string;
    title: string;
  };
  skill?: {
    id: string;
    name: string;
  };
  options?: QuestionOption[];
  correct_answer?: {
    correct_option_id: string;
  };
}

interface QuestionOption {
  id: string;
  question_id: string;
  option_key: string;
  option_text: string;
  display_order: number;
}

interface QuestionStats {
  total_attempts: number;
  correct_attempts: number;
  incorrect_attempts: number;
  skipped_attempts: number;
  success_rate: number;
  avg_time_spent: number;
  times_used_in_assessments: number;
}

interface ExamAnswer {
  is_correct: boolean;
  answered_at: string;
  selected_option_id: string | null;
}

// =============================================
// CONSTANTS
// =============================================

const QUESTION_TYPES = [
  { value: 'multiple_choice', label: 'Multiple Choice', icon: '📝' },
  { value: 'true_false', label: 'True/False', icon: '✅' },
  { value: 'image_based', label: 'Image Based', icon: '🖼️' },
  { value: 'matching', label: 'Matching', icon: '🔗' },
  { value: 'ordering', label: 'Ordering', icon: '📋' },
];

const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  { value: 'medium', label: 'Medium', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  { value: 'hard', label: 'Hard', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  { value: 'expert', label: 'Expert', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
];

const STATUS_CONFIG: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; className: string }> = {
  published: {
    label: 'Published',
    icon: Check,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  draft: {
    label: 'Draft',
    icon: FileText,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  archived: {
    label: 'Archived',
    icon: Archive,
    className: 'bg-muted/10 text-muted-foreground border-border/20',
  },
};

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatTime = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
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

function AdminQuestionDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const questionId = params?.questionId as string;

  // State
  const [question, setQuestion] = useState<Question | null>(null);
  const [options, setOptions] = useState<QuestionOption[]>([]);
  const [correctOptionId, setCorrectOptionId] = useState<string | null>(null);
  const [stats, setStats] = useState<QuestionStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [modules, setModules] = useState<{ id: string; title: string }[]>([]);
  const [skills, setSkills] = useState<{ id: string; name: string }[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    question_text: '',
    question_type: 'multiple_choice' as Question['question_type'],
    difficulty: 'medium' as Question['difficulty'],
    topic: '',
    points: 1,
    explanation: '',
    image_url: '',
    video_url: '',
    reference_url: '',
    status: 'draft' as Question['status'],
    course_id: '',
    module_id: '',
    skill_id: '',
  });

  const [formOptions, setFormOptions] = useState<{ key: string; text: string }[]>([
    { key: 'A', text: '' },
    { key: 'B', text: '' },
    { key: 'C', text: '' },
    { key: 'D', text: '' },
  ]);
  const [formCorrectOption, setFormCorrectOption] = useState<string>('A');

  // ============================================
  // FETCH DATA - Single effect with Promise.all
  // ============================================
  //
  // IMPORTANT:
  // The component already starts with isLoading = true
  // so we don't need to set it again in the effect.

  useEffect(() => {
    if (!questionId || !isAdmin) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        // 1. Fetch question with relations
        const { data: questionData, error: questionError } = await supabase
          .from('academy_exam_questions')
          .select(`
            *,
            academy_courses!course_id (
              id,
              title,
              slug
            ),
            academy_modules!module_id (
              id,
              title
            ),
            academy_skills!skill_id (
              id,
              name
            )
          `)
          .eq('id', questionId)
          .single();

        if (cancelled) return;

        if (questionError || !questionData) {
          addError('Question not found');
          router.push('/admin/academy/questions');
          return;
        }

        setQuestion({
          ...questionData,
          course: questionData.academy_courses,
          module: questionData.academy_modules,
          skill: questionData.academy_skills,
        });

        // 2. Fetch options
        const { data: optionsData, error: optionsError } = await supabase
          .from('academy_question_options')
          .select('*')
          .eq('question_id', questionId)
          .order('display_order', { ascending: true });

        if (!optionsError && optionsData) {
          setOptions(optionsData);
          setFormOptions(optionsData.map(opt => ({ key: opt.option_key, text: opt.option_text })));
        }

        // 3. Fetch correct answer
        const { data: answerData, error: answerError } = await supabase
          .from('academy_question_answers')
          .select('correct_option_id')
          .eq('question_id', questionId)
          .single();

        if (!answerError && answerData) {
          setCorrectOptionId(answerData.correct_option_id);
          const correctOption = optionsData?.find(o => o.id === answerData.correct_option_id);
          if (correctOption) {
            setFormCorrectOption(correctOption.option_key);
          }
        }

        // 4. Fetch stats
        const { data: statsData } = await supabase
          .from('academy_exam_answers')
          .select('is_correct, answered_at, selected_option_id')
          .eq('question_id', questionId);

        if (statsData) {
          const typedStatsData = statsData as ExamAnswer[];
          const total = typedStatsData.length;
          const correct = typedStatsData.filter(a => a.is_correct).length;
          const incorrect = typedStatsData.filter(a => a.is_correct === false).length;
          const skipped = typedStatsData.filter(a => a.selected_option_id === null).length;
          const successRate = total > 0 ? Math.round((correct / total) * 100) : 0;

          // Get avg time spent (using answered_at timestamps)
          let avgTime = 0;
          if (typedStatsData.length > 0) {
            const times = typedStatsData.map(a => new Date(a.answered_at).getTime());
            const diffs = [];
            for (let i = 1; i < times.length; i++) {
              diffs.push((times[i] - times[i-1]) / 1000);
            }
            avgTime = diffs.length > 0 ? Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length) : 0;
          }

          // Get times used in assessments
          const { count: assessmentCount } = await supabase
            .from('academy_attempt_questions')
            .select('*', { count: 'exact', head: true })
            .eq('question_id', questionId);

          setStats({
            total_attempts: total,
            correct_attempts: correct,
            incorrect_attempts: incorrect,
            skipped_attempts: skipped,
            success_rate: successRate,
            avg_time_spent: avgTime,
            times_used_in_assessments: assessmentCount || 0,
          });
        }

        // 5. Fetch dropdown data
        const [
          coursesResult,
          modulesResult,
          skillsResult
        ] = await Promise.all([
          supabase
            .from('academy_courses')
            .select('id, title')
            .eq('status', 'published')
            .order('title', { ascending: true }),
          supabase
            .from('academy_modules')
            .select('id, title')
            .order('title', { ascending: true }),
          supabase
            .from('academy_skills')
            .select('id, name')
            .order('name', { ascending: true })
        ]);

        if (!cancelled) {
          setCourses(coursesResult.data || []);
          setModules(modulesResult.data || []);
          setSkills(skillsResult.data || []);
        }

      } catch (error: any) {
        if (!cancelled) {
          console.error('Error fetching question:', error);
          addError('Failed to load question details');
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
  }, [questionId, isAdmin, addError, router]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleRefresh = () => {
    setIsLoading(true);
  };

  const handleUpdateQuestion = async () => {
    if (!question) return;
    setIsSaving(true);

    try {
      // 1. Update question
      const { error: questionError } = await supabase
        .from('academy_exam_questions')
        .update({
          question_text: formData.question_text,
          question_type: formData.question_type,
          difficulty: formData.difficulty,
          topic: formData.topic || null,
          points: formData.points,
          explanation: formData.explanation || null,
          image_url: formData.image_url || null,
          video_url: formData.video_url || null,
          reference_url: formData.reference_url || null,
          status: formData.status,
          course_id: formData.course_id || null,
          module_id: formData.module_id || null,
          skill_id: formData.skill_id || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', questionId);

      if (questionError) throw questionError;

      // 2. Update options
      // Delete existing options
      await supabase
        .from('academy_question_options')
        .delete()
        .eq('question_id', questionId);

      // Insert new options
      const optionsToInsert = formOptions.map((opt, index) => ({
        question_id: questionId,
        option_key: opt.key,
        option_text: opt.text,
        display_order: index,
      }));

      const { error: optionsError } = await supabase
        .from('academy_question_options')
        .insert(optionsToInsert);

      if (optionsError) throw optionsError;

      // 3. Update correct answer
      // Delete existing correct answer
      await supabase
        .from('academy_question_answers')
        .delete()
        .eq('question_id', questionId);

      // Find the option ID for the correct answer
      const correctOption = optionsToInsert.find(o => o.option_key === formCorrectOption);
      if (correctOption) {
        const { data: insertedOption } = await supabase
          .from('academy_question_options')
          .select('id')
          .eq('question_id', questionId)
          .eq('option_key', formCorrectOption)
          .single();

        if (insertedOption) {
          await supabase
            .from('academy_question_answers')
            .insert({
              question_id: questionId,
              correct_option_id: insertedOption.id,
            });
        }
      }

      addSuccess('Question updated successfully');
      setShowEditDialog(false);
      setIsLoading(true);

    } catch (error: any) {
      console.error('Error updating question:', error);
      addError('Failed to update question');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!question) return;
    setIsDeleting(true);

    try {
      // Check if question is used in any attempts
      const { count, error: countError } = await supabase
        .from('academy_attempt_questions')
        .select('*', { count: 'exact', head: true })
        .eq('question_id', questionId);

      if (countError) throw countError;

      if (count && count > 0) {
        addError(`Cannot delete question used in ${count} assessment(s). Archive it instead.`);
        setShowDeleteDialog(false);
        setIsDeleting(false);
        return;
      }

      // Delete related data
      await supabase.from('academy_question_answers').delete().eq('question_id', questionId);
      await supabase.from('academy_question_options').delete().eq('question_id', questionId);
      
      const { error } = await supabase
        .from('academy_exam_questions')
        .delete()
        .eq('id', questionId);

      if (error) throw error;

      addSuccess('Question deleted successfully');
      router.push('/admin/academy/questions');

    } catch (error: any) {
      console.error('Error deleting question:', error);
      addError('Failed to delete question');
    } finally {
      setIsDeleting(false);
    }
  };

  const copyQuestionLink = async () => {
    const url = `${window.location.origin}/admin/academy/questions/${questionId}`;
    await navigator.clipboard.writeText(url);
    setCopiedId('link');
    addSuccess('Question link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const addOption = () => {
    if (formOptions.length >= 6) return;
    const nextKey = OPTION_KEYS[formOptions.length];
    setFormOptions([...formOptions, { key: nextKey, text: '' }]);
  };

  const removeOption = (index: number) => {
    if (formOptions.length <= 2) {
      addError('Minimum 2 options required');
      return;
    }
    const newOptions = formOptions.filter((_, i) => i !== index);
    setFormOptions(newOptions);
    if (formCorrectOption === formOptions[index].key) {
      setFormCorrectOption(newOptions[0]?.key || 'A');
    }
  };

  const updateOption = (index: number, field: 'key' | 'text', value: string) => {
    const newOptions = [...formOptions];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setFormOptions(newOptions);
  };

  const openEditDialog = () => {
    if (!question) return;
    setFormData({
      question_text: question.question_text,
      question_type: question.question_type,
      difficulty: question.difficulty,
      topic: question.topic || '',
      points: question.points,
      explanation: question.explanation || '',
      image_url: question.image_url || '',
      video_url: question.video_url || '',
      reference_url: question.reference_url || '',
      status: question.status,
      course_id: question.course_id || '',
      module_id: question.module_id || '',
      skill_id: question.skill_id || '',
    });
    setFormOptions(options.map(opt => ({ key: opt.option_key, text: opt.option_text })));
    setFormCorrectOption(options.find(o => o.id === correctOptionId)?.option_key || 'A');
    setShowEditDialog(true);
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
          <p className="text-muted-foreground">You don&apos;t have permission to view this question.</p>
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
    return <QuestionDetailSkeleton />;
  }

  if (!question) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <FileText className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Question Not Found</h2>
          <p className="text-muted-foreground">The question you&apos;re looking for doesn&apos;t exist.</p>
          <Button onClick={() => router.push('/admin/academy/questions')} className="rounded-xl">
            Back to Questions
          </Button>
        </div>
      </div>
    );
  }

  const difficultyConfig = DIFFICULTY_LEVELS.find(d => d.value === question.difficulty) || DIFFICULTY_LEVELS[0];
  const statusConfig = STATUS_CONFIG[question.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft;
  const typeConfig = QUESTION_TYPES.find(t => t.value === question.question_type) || QUESTION_TYPES[0];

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
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin/academy/questions">
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold truncate max-w-50 md:max-w-xs">
                  Question Detail
                </h1>
                <p className="text-xs text-muted-foreground">
                  {typeConfig.icon} {typeConfig.label} • {difficultyConfig.label}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPreviewDialog(true)}
                className="gap-2 rounded-xl"
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                className="gap-2 rounded-xl"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="rounded-xl">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={openEditDialog}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Question
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={copyQuestionLink}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Link
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowDeleteDialog(true)} className="text-rose-500">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Question
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Question Card */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-3">
                    <Badge className={cn('text-[10px] font-medium border-0', difficultyConfig.color)}>
                      {difficultyConfig.label}
                    </Badge>
                    <Badge className={cn('text-[10px] border-0', statusConfig.className)}>
                      {(() => {
                        const StatusIcon = statusConfig.icon;
                        return <StatusIcon className="h-3 w-3 mr-1" />;
                      })()}
                      {statusConfig.label}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {typeConfig.icon} {typeConfig.label}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {question.points} point{question.points > 1 ? 's' : ''}
                    </Badge>
                  </div>

                  <h2 className="text-xl font-semibold leading-relaxed">
                    {question.question_text}
                  </h2>

                  {question.topic && (
                    <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                      <Tag className="h-3.5 w-3.5" />
                      <span>{question.topic}</span>
                    </div>
                  )}

                  {question.explanation && (
                    <div className="mt-4 p-4 bg-muted/20 rounded-xl border border-border/30">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Explanation</p>
                      <p className="text-sm">{question.explanation}</p>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Options Card */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h3 className="font-semibold text-sm mb-4">Answer Options</h3>
              <div className="space-y-2">
                {options.map((option) => {
                  const isCorrect = option.id === correctOptionId;
                  return (
                    <div
                      key={option.id}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl border transition-all",
                        isCorrect
                          ? "border-emerald-500/50 bg-emerald-500/5"
                          : "border-border/30 hover:border-border/50"
                      )}
                    >
                      <div className={cn(
                        "h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0",
                        isCorrect
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-muted/20 text-muted-foreground"
                      )}>
                        {option.option_key}
                      </div>
                      <div className="flex-1">
                        <p className={cn(
                          "text-sm",
                          isCorrect ? "text-emerald-500 font-medium" : ""
                        )}>
                          {option.option_text}
                        </p>
                      </div>
                      {isCorrect && (
                        <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                          <Check className="h-3 w-3 mr-1" />
                          Correct
                        </Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Media References */}
            {(question.image_url || question.video_url || question.reference_url) && (
              <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                <h3 className="font-semibold text-sm mb-4">Media & References</h3>
                <div className="space-y-3">
                  {question.image_url && (
                    <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl border border-border/30">
                      <ImageIcon className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm truncate flex-1">{question.image_url}</span>
                      <a href={question.image_url} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm" className="h-8 w-8 rounded-lg">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </a>
                    </div>
                  )}
                  {question.video_url && (
                    <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl border border-border/30">
                      <Video className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm truncate flex-1">{question.video_url}</span>
                      <a href={question.video_url} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm" className="h-8 w-8 rounded-lg">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </a>
                    </div>
                  )}
                  {question.reference_url && (
                    <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl border border-border/30">
                      <LinkIcon className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm truncate flex-1">{question.reference_url}</span>
                      <a href={question.reference_url} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm" className="h-8 w-8 rounded-lg">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </a>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Associations */}
            {(question.course || question.module || question.skill) && (
              <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                <h3 className="font-semibold text-sm mb-4">Associations</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {question.course && (
                    <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                      <p className="text-xs text-muted-foreground">Course</p>
                      <p className="font-medium text-sm">{question.course.title}</p>
                    </div>
                  )}
                  {question.module && (
                    <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                      <p className="text-xs text-muted-foreground">Module</p>
                      <p className="font-medium text-sm">{question.module.title}</p>
                    </div>
                  )}
                  {question.skill && (
                    <div className="p-3 bg-muted/20 rounded-xl border border-border/30">
                      <p className="text-xs text-muted-foreground">Skill</p>
                      <p className="font-medium text-sm">{question.skill.name}</p>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Stats */}
            {stats && (
              <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                <h4 className="font-medium text-sm mb-4 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  Performance Stats
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Attempts</span>
                    <span className="font-medium">{stats.total_attempts}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Success Rate</span>
                    <span className={cn(
                      "font-medium",
                      stats.success_rate >= 70 ? "text-emerald-500" :
                      stats.success_rate >= 50 ? "text-amber-500" :
                      "text-rose-500"
                    )}>
                      {stats.success_rate}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Correct</span>
                    <span className="font-medium text-emerald-500">{stats.correct_attempts}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Incorrect</span>
                    <span className="font-medium text-rose-500">{stats.incorrect_attempts}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Skipped</span>
                    <span className="font-medium text-amber-500">{stats.skipped_attempts}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg Time</span>
                    <span className="font-medium">{formatTime(stats.avg_time_spent)}</span>
                  </div>
                  <Separator className="border-border/30" />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Used in Assessments</span>
                    <span className="font-medium">{stats.times_used_in_assessments}</span>
                  </div>
                </div>
              </Card>
            )}

            {/* Metadata */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h4 className="font-medium text-sm mb-4">Metadata</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span className="font-medium">{formatDate(question.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated</span>
                  <span className="font-medium">{formatDate(question.updated_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Question ID</span>
                  <span className="font-mono text-xs truncate max-w-30">{question.id}</span>
                </div>
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <h4 className="font-medium text-sm mb-4">Quick Actions</h4>
              <div className="space-y-2">
                <Button
                  onClick={openEditDialog}
                  className="w-full gap-2 rounded-xl"
                >
                  <Edit className="h-4 w-4" />
                  Edit Question
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowPreviewDialog(true)}
                  className="w-full gap-2 rounded-xl"
                >
                  <Eye className="h-4 w-4" />
                  Preview
                </Button>
                <Button
                  variant="outline"
                  onClick={copyQuestionLink}
                  className="w-full gap-2 rounded-xl"
                >
                  {copiedId === 'link' ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  Copy Link
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => setShowDeleteDialog(true)}
                  className="w-full gap-2 rounded-xl"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Question
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Edit className="h-5 w-5 text-primary" />
              Edit Question
            </DialogTitle>
            <DialogDescription>
              Update question details, options, and correct answer
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Question Text */}
            <div className="space-y-2">
              <Label htmlFor="question_text" className="text-sm font-medium">
                Question Text <span className="text-rose-500">*</span>
              </Label>
              <Textarea
                id="question_text"
                placeholder="Enter your question here..."
                value={formData.question_text}
                onChange={(e) => setFormData(prev => ({ ...prev, question_text: e.target.value }))}
                className="bg-background/50 border-border/40 rounded-xl min-h-25"
              />
            </div>

            {/* Question Type & Difficulty */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="question_type" className="text-sm font-medium">
                  Question Type
                </Label>
                <Select
                  value={formData.question_type}
                  onValueChange={(value: any) => setFormData(prev => ({ ...prev, question_type: value }))}
                >
                  <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {QUESTION_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.icon} {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty" className="text-sm font-medium">
                  Difficulty
                </Label>
                <Select
                  value={formData.difficulty}
                  onValueChange={(value: any) => setFormData(prev => ({ ...prev, difficulty: value }))}
                >
                  <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
                    <SelectValue placeholder="Select difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    {DIFFICULTY_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Topic & Points */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="topic" className="text-sm font-medium">
                  Topic
                </Label>
                <Input
                  id="topic"
                  placeholder="e.g., Machine Learning"
                  value={formData.topic}
                  onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                  className="bg-background/50 border-border/40 rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="points" className="text-sm font-medium">
                  Points
                </Label>
                <Input
                  id="points"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.points}
                  onChange={(e) => setFormData(prev => ({ ...prev, points: parseInt(e.target.value) || 1 }))}
                  className="bg-background/50 border-border/40 rounded-xl"
                />
              </div>
            </div>

            {/* Associations */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="course_id" className="text-sm font-medium">
                  Course
                </Label>
                <Select
                  value={formData.course_id}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, course_id: value }))}
                >
                  <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="module_id" className="text-sm font-medium">
                  Module
                </Label>
                <Select
                  value={formData.module_id}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, module_id: value }))}
                >
                  <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
                    <SelectValue placeholder="Select module" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {modules.map((module) => (
                      <SelectItem key={module.id} value={module.id}>
                        {module.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="skill_id" className="text-sm font-medium">
                  Skill
                </Label>
                <Select
                  value={formData.skill_id}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, skill_id: value }))}
                >
                  <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
                    <SelectValue placeholder="Select skill" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {skills.map((skill) => (
                      <SelectItem key={skill.id} value={skill.id}>
                        {skill.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator className="border-border/40" />

            {/* Options */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Answer Options</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addOption}
                  disabled={formOptions.length >= 6}
                  className="gap-1 rounded-xl"
                >
                  <Plus className="h-4 w-4" />
                  Add Option
                </Button>
              </div>

              {formOptions.map((option, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correct_answer"
                      checked={formCorrectOption === option.key}
                      onChange={() => setFormCorrectOption(option.key)}
                      className="h-4 w-4 rounded-full border-border/60 text-primary focus:ring-primary/20"
                    />
                    <span className="text-sm font-medium w-6">{option.key}.</span>
                  </div>
                  <Input
                    placeholder={`Option ${option.key}`}
                    value={option.text}
                    onChange={(e) => updateOption(index, 'text', e.target.value)}
                    className="flex-1 bg-background/50 border-border/40 rounded-xl"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeOption(index)}
                    className="h-8 w-8 text-muted-foreground hover:text-rose-500"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <p className="text-xs text-muted-foreground">Select the radio button for the correct answer</p>
            </div>

            <Separator className="border-border/40" />

            {/* Explanation */}
            <div className="space-y-2">
              <Label htmlFor="explanation" className="text-sm font-medium">
                Explanation (Optional)
              </Label>
              <Textarea
                id="explanation"
                placeholder="Explain why the correct answer is right..."
                value={formData.explanation}
                onChange={(e) => setFormData(prev => ({ ...prev, explanation: e.target.value }))}
                className="bg-background/50 border-border/40 rounded-xl min-h-20"
              />
            </div>

            {/* Media URLs */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="image_url" className="text-sm font-medium">
                  Image URL
                </Label>
                <Input
                  id="image_url"
                  placeholder="https://example.com/image.jpg"
                  value={formData.image_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
                  className="bg-background/50 border-border/40 rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="video_url" className="text-sm font-medium">
                  Video URL
                </Label>
                <Input
                  id="video_url"
                  placeholder="https://example.com/video.mp4"
                  value={formData.video_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, video_url: e.target.value }))}
                  className="bg-background/50 border-border/40 rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference_url" className="text-sm font-medium">
                  Reference URL
                </Label>
                <Input
                  id="reference_url"
                  placeholder="https://example.com/reference"
                  value={formData.reference_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, reference_url: e.target.value }))}
                  className="bg-background/50 border-border/40 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: any) => setFormData(prev => ({ ...prev, status: value }))}
              >
                <SelectTrigger className="bg-background/50 border-border/40 rounded-xl">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">📝 Draft</SelectItem>
                  <SelectItem value="published">🚀 Published</SelectItem>
                  <SelectItem value="archived">📦 Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEditDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={handleUpdateQuestion}
              disabled={isSaving || !formData.question_text.trim() || formOptions.some(o => !o.text.trim())}
              className="rounded-xl gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-2xl rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Eye className="h-5 w-5 text-primary" />
              Question Preview
            </DialogTitle>
            <DialogDescription>
              Preview of how this question appears to students
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={cn('text-[10px] font-medium border-0', difficultyConfig.color)}>
                {difficultyConfig.label}
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                {typeConfig.icon} {typeConfig.label}
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                {question.points} point{question.points > 1 ? 's' : ''}
              </Badge>
            </div>

            <h3 className="text-lg font-semibold">{question.question_text}</h3>

            {question.image_url && (
              <div className="aspect-video bg-muted/20 rounded-xl overflow-hidden border border-border/30 relative">
                <Image
                  src={question.image_url}
                  alt="Question image"
                  fill
                  className="object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '';
                  }}
                />
              </div>
            )}

            <div className="space-y-2">
              {options.map((option) => {
                const isCorrect = option.id === correctOptionId;
                return (
                  <div
                    key={option.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl border transition-all",
                      isCorrect
                        ? "border-emerald-500/50 bg-emerald-500/5"
                        : "border-border/30 hover:border-border/50"
                    )}
                  >
                    <div className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0",
                      isCorrect
                        ? "bg-emerald-500/10 text-emerald-500"
                        : "bg-muted/20 text-muted-foreground"
                    )}>
                      {option.option_key}
                    </div>
                    <div className="flex-1">
                      <p className={cn(
                        "text-sm",
                        isCorrect ? "text-emerald-500 font-medium" : ""
                      )}>
                        {option.option_text}
                      </p>
                    </div>
                    {isCorrect && (
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        <Check className="h-3 w-3 mr-1" />
                        Correct
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>

            {question.explanation && (
              <div className="p-4 bg-muted/20 rounded-xl border border-border/30">
                <p className="text-xs font-medium text-muted-foreground mb-1">Explanation</p>
                <p className="text-sm">{question.explanation}</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreviewDialog(false)} className="rounded-xl">
              Close
            </Button>
            <Button onClick={openEditDialog} className="gap-2 rounded-xl">
              <Edit className="h-4 w-4" />
              Edit Question
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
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
              <p className="font-medium text-sm line-clamp-2">{question.question_text}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Badge className={cn('text-[10px] font-medium border-0', difficultyConfig.color)}>
                  {difficultyConfig.label}
                </Badge>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{typeConfig.icon} {typeConfig.label}</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{options.length} options</span>
              </div>
            </div>

            {stats && stats.total_attempts > 0 && (
              <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-sm text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This question has been attempted <strong>{stats.total_attempts}</strong> time(s).
                  It cannot be deleted. Consider archiving it instead.
                </span>
              </div>
            )}

            <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
              <p>This action will:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                <li>Permanently delete the question</li>
                <li>Remove all associated options</li>
                <li>Remove the correct answer mapping</li>
                <li>This action <strong className="text-rose-500">cannot be undone</strong></li>
              </ul>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteQuestion}
              disabled={isDeleting || (stats?.total_attempts || 0) > 0}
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
// SKELETON
// =============================================

function QuestionDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Separator orientation="vertical" className="h-6" />
            <div>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32 mt-1" />
            </div>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-10 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-48 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminQuestionDetailPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin question detail page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminQuestionDetailContent />
    </ErrorBoundary>
  );
}