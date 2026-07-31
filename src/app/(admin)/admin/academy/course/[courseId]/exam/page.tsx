// app/(admin)/admin/academy/[courseId]/exam/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  MoreVertical,
  Clock,
  FileText,
  CheckCircle2,
  AlertCircle,
  GripVertical,
  Eye,
  BookOpen,
  Save,
  Copy,
  ExternalLink,
  Calendar,
  User,
  GraduationCap,
  Layers,
  Zap,
  Shield,
  Info,
  HelpCircle,
  Check,
  AlertTriangle,
  Award,
  Users,
  TrendingUp,
  BarChart3,
  Filter,
  Search,
  Play,
  StopCircle,
  Timer,
  ListChecks,
  Square,
  Circle,
  CheckSquare,
  Radio,
  Trash,
  MoveUp,
  MoveDown,
  PlusCircle,
  MinusCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatDistanceToNow, format } from '@/lib/utils';

// =============================================
// TYPES - Full Supabase Schema Alignment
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
}

interface Question {
  id: string;
  exam_id: string;
  question: string;
  options: string[];
  correct_answer: string;
  order_number: number;
  created_at: string;
  updated_at: string;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  level: string;
  is_published: boolean;
}

interface ExamStats {
  total_questions: number;
  total_attempts: number;
  pass_rate: number;
  avg_score: number;
}

// =============================================
// CONSTANTS
// =============================================

const PASSING_SCORE_OPTIONS = [50, 60, 70, 75, 80, 85, 90];
const TIME_LIMIT_OPTIONS = [5, 10, 15, 20, 30, 45, 60, 90, 120];

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
}

function StatsCard({ label, value, icon, color, subValue }: StatsCardProps) {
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

interface QuestionCardProps {
  question: Question;
  index: number;
  total: number;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onEdit: (question: Question) => void;
  onDelete: (question: Question) => void;
  onDuplicate: (question: Question) => void;
  isReordering: boolean;
}

function QuestionCard({
  question,
  index,
  total,
  onMove,
  onEdit,
  onDelete,
  onDuplicate,
  isReordering,
}: QuestionCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Get option letter
  const getOptionLetter = (i: number) => {
    return String.fromCharCode(65 + i); // A, B, C, D, ...
  };

  return (
    <div
      className={cn(
        "flex items-start gap-4 p-4 transition-all duration-200",
        "hover:bg-muted/20 group border-b border-border/30",
        isHovered && "bg-muted/10"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Order Number */}
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted/30 text-xs font-medium text-muted-foreground flex-shrink-0 mt-0.5">
        {index + 1}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium line-clamp-2">
            {question.question}
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAnswer(!showAnswer)}
            className="h-7 px-2 text-xs flex-shrink-0"
          >
            {showAnswer ? 'Hide' : 'Show'} Answer
          </Button>
        </div>
        
        {/* Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-2">
          {question.options.map((option, idx) => {
            const isCorrect = option === question.correct_answer;
            const letter = getOptionLetter(idx);
            return (
              <div
                key={idx}
                className={cn(
                  "flex items-center gap-1.5 text-xs px-2 py-1 rounded",
                  showAnswer && isCorrect && "bg-emerald-500/10 text-emerald-500",
                  showAnswer && !isCorrect && "text-muted-foreground",
                  !showAnswer && "text-muted-foreground"
                )}
              >
                <span className="font-mono font-medium">{letter}.</span>
                <span className={cn(
                  showAnswer && isCorrect && "font-medium"
                )}>
                  {option}
                </span>
                {showAnswer && isCorrect && (
                  <CheckCircle2 className="h-3 w-3 text-emerald-500 ml-auto flex-shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-0.5 flex-shrink-0">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
                onClick={() => onMove(question.id, 'up')}
                disabled={index === 0 || isReordering}
              >
                <ChevronUp className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Move up</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
                onClick={() => onMove(question.id, 'down')}
                disabled={index === total - 1 || isReordering}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Move down</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onEdit(question)} className="gap-2">
              <Edit className="h-3.5 w-3.5" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDuplicate(question)} className="gap-2">
              <Copy className="h-3.5 w-3.5" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(question)}
              className="gap-2 text-destructive focus:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function AdminExamManagementPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const courseId = params.courseId as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [stats, setStats] = useState<ExamStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reordering, setReordering] = useState(false);

  // Exam Dialog
  const [isExamDialogOpen, setIsExamDialogOpen] = useState(false);
  const [isCreatingExam, setIsCreatingExam] = useState(true);
  const [examFormData, setExamFormData] = useState({
    title: '',
    description: '',
    passing_score: 70,
    time_limit: 30,
  });
  const [examErrors, setExamErrors] = useState<Record<string, string>>({});

  // Question Dialog
  const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [questionFormData, setQuestionFormData] = useState({
    question: '',
    options: ['', '', '', ''],
    correct_answer: '',
  });
  const [questionErrors, setQuestionErrors] = useState<Record<string, string>>({});

  // Delete Dialogs
  const [deleteExamDialogOpen, setDeleteExamDialogOpen] = useState(false);
  const [deleteQuestionDialogOpen, setDeleteQuestionDialogOpen] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<Question | null>(null);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    if (!isAdmin || !courseId) return;

    setIsLoading(true);

    try {
      // Fetch course
      const { data: courseData, error: courseError } = await supabase
        .from('academy_courses')
        .select('id, title, slug, level, is_published')
        .eq('id', courseId)
        .single();

      if (courseError) throw courseError;

      if (!courseData) {
        addError('Course not found');
        router.push('/admin/academy');
        return;
      }

      setCourse(courseData);

      // Fetch exam
      const { data: examData, error: examError } = await supabase
        .from('academy_exams')
        .select('*')
        .eq('course_id', courseId)
        .single();

      if (examError && examError.code !== 'PGRST116') {
        throw examError;
      }

      if (examData) {
        setExam(examData);

        // Fetch questions
        const { data: questionsData, error: questionsError } = await supabase
          .from('academy_exam_questions')
          .select('*')
          .eq('exam_id', examData.id)
          .order('order_number', { ascending: true });

        if (questionsError) throw questionsError;

        setQuestions(questionsData || []);

        // Fetch stats
        const { data: attemptsData, error: attemptsError } = await supabase
          .from('academy_exam_attempts')
          .select('score, passed')
          .eq('exam_id', examData.id);

        if (attemptsError) throw attemptsError;

        const total_attempts = attemptsData.length;
        const passed_attempts = attemptsData.filter(a => a.passed).length;
        const avg_score = total_attempts > 0
          ? Math.round(attemptsData.reduce((sum, a) => sum + (a.score || 0), 0) / total_attempts)
          : 0;

        setStats({
          total_questions: questionsData?.length || 0,
          total_attempts,
          pass_rate: total_attempts > 0 ? Math.round((passed_attempts / total_attempts) * 100) : 0,
          avg_score,
        });
      } else {
        setExam(null);
        setQuestions([]);
        setStats(null);
      }

    } catch (error: any) {
      console.error('Error fetching data:', error);
      addError('Failed to load exam data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, router, courseId]);

  useEffect(() => {
    if (courseId && isAdmin) {
      fetchData();
    }
  }, [courseId, isAdmin, fetchData]);

  // ============================================
  // EXAM CRUD
  // ============================================

  const validateExamForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!examFormData.title.trim()) {
      errors.title = 'Exam title is required';
    }
    setExamErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateExam = async () => {
    if (!validateExamForm()) return;

    setIsSubmitting(true);

    try {
      const examData = {
        course_id: courseId,
        title: examFormData.title.trim(),
        description: examFormData.description.trim() || null,
        passing_score: examFormData.passing_score,
        time_limit: examFormData.time_limit || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('academy_exams')
        .insert(examData)
        .select()
        .single();

      if (error) throw error;

      setExam(data);
      addSuccess(`Exam "${examFormData.title}" created successfully!`);
      setIsExamDialogOpen(false);
      resetExamForm();
      fetchData();

    } catch (error: any) {
      console.error('Error creating exam:', error);
      addError('Failed to create exam');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateExam = async () => {
    if (!validateExamForm() || !exam) return;

    setIsSubmitting(true);

    try {
      const examData = {
        title: examFormData.title.trim(),
        description: examFormData.description.trim() || null,
        passing_score: examFormData.passing_score,
        time_limit: examFormData.time_limit || null,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('academy_exams')
        .update(examData)
        .eq('id', exam.id);

      if (error) throw error;

      setExam({ ...exam, ...examData });
      addSuccess(`Exam updated successfully!`);
      setIsExamDialogOpen(false);
      resetExamForm();
      fetchData();

    } catch (error: any) {
      console.error('Error updating exam:', error);
      addError('Failed to update exam');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExam = async () => {
    if (!exam) return;

    setIsDeleting(true);

    try {
      // Check if there are attempts
      const { count } = await supabase
        .from('academy_exam_attempts')
        .select('*', { count: 'exact', head: true })
        .eq('exam_id', exam.id);

      if (count && count > 0) {
        addError(`Cannot delete exam because it has ${count} attempt(s)`);
        setDeleteExamDialogOpen(false);
        setIsDeleting(false);
        return;
      }

      // Delete questions first
      await supabase
        .from('academy_exam_questions')
        .delete()
        .eq('exam_id', exam.id);

      // Delete exam
      const { error } = await supabase
        .from('academy_exams')
        .delete()
        .eq('id', exam.id);

      if (error) throw error;

      setExam(null);
      setQuestions([]);
      setStats(null);
      addSuccess('Exam deleted successfully');
      setDeleteExamDialogOpen(false);
      fetchData();

    } catch (error: any) {
      console.error('Error deleting exam:', error);
      addError('Failed to delete exam');
    } finally {
      setIsDeleting(false);
    }
  };

  const resetExamForm = () => {
    setExamFormData({
      title: '',
      description: '',
      passing_score: 70,
      time_limit: 30,
    });
    setExamErrors({});
  };

  const openCreateExamDialog = () => {
    setIsCreatingExam(true);
    resetExamForm();
    setIsExamDialogOpen(true);
  };

  const openEditExamDialog = () => {
    if (!exam) return;
    setIsCreatingExam(false);
    setExamFormData({
      title: exam.title,
      description: exam.description || '',
      passing_score: exam.passing_score,
      time_limit: exam.time_limit || 30,
    });
    setIsExamDialogOpen(true);
  };

  // ============================================
  // QUESTION CRUD
  // ============================================

  const validateQuestionForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!questionFormData.question.trim()) {
      errors.question = 'Question is required';
    }
    if (questionFormData.options.some(o => !o.trim())) {
      errors.options = 'All options must be filled';
    }
    if (!questionFormData.correct_answer) {
      errors.correct_answer = 'Please select the correct answer';
    }
    setQuestionErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateQuestion = async () => {
    if (!validateQuestionForm() || !exam) return;

    setIsSubmitting(true);

    try {
      const maxOrder = questions.reduce((max, q) => Math.max(max, q.order_number), -1);

      const questionData = {
        exam_id: exam.id,
        question: questionFormData.question.trim(),
        options: questionFormData.options,
        correct_answer: questionFormData.correct_answer,
        order_number: maxOrder + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('academy_exam_questions')
        .insert(questionData)
        .select()
        .single();

      if (error) throw error;

      // Update exam questions count
      await supabase
        .from('academy_exams')
        .update({ 
          questions_count: questions.length + 1,
          updated_at: new Date().toISOString()
        })
        .eq('id', exam.id);

      addSuccess('Question added successfully!');
      setIsQuestionDialogOpen(false);
      resetQuestionForm();
      fetchData();

    } catch (error: any) {
      console.error('Error creating question:', error);
      addError('Failed to create question');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateQuestion = async () => {
    if (!validateQuestionForm() || !editingQuestion || !exam) return;

    setIsSubmitting(true);

    try {
      const questionData = {
        question: questionFormData.question.trim(),
        options: questionFormData.options,
        correct_answer: questionFormData.correct_answer,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('academy_exam_questions')
        .update(questionData)
        .eq('id', editingQuestion.id);

      if (error) throw error;

      addSuccess('Question updated successfully!');
      setIsQuestionDialogOpen(false);
      resetQuestionForm();
      setEditingQuestion(null);
      fetchData();

    } catch (error: any) {
      console.error('Error updating question:', error);
      addError('Failed to update question');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!questionToDelete || !exam) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_exam_questions')
        .delete()
        .eq('id', questionToDelete.id);

      if (error) throw error;

      // Update exam questions count
      await supabase
        .from('academy_exams')
        .update({ 
          questions_count: questions.length - 1,
          updated_at: new Date().toISOString()
        })
        .eq('id', exam.id);

      // Reorder remaining questions
      const { data: remainingQuestions } = await supabase
        .from('academy_exam_questions')
        .select('id, order_number')
        .eq('exam_id', exam.id)
        .order('order_number', { ascending: true });

      if (remainingQuestions) {
        for (let i = 0; i < remainingQuestions.length; i++) {
          await supabase
            .from('academy_exam_questions')
            .update({ order_number: i })
            .eq('id', remainingQuestions[i].id);
        }
      }

      addSuccess('Question deleted successfully');
      setDeleteQuestionDialogOpen(false);
      setQuestionToDelete(null);
      fetchData();

    } catch (error: any) {
      console.error('Error deleting question:', error);
      addError('Failed to delete question');
    } finally {
      setIsDeleting(false);
    }
  };

  const duplicateQuestion = async (question: Question) => {
    if (!exam) return;

    try {
      const maxOrder = questions.reduce((max, q) => Math.max(max, q.order_number), -1);

      const questionData = {
        exam_id: exam.id,
        question: `${question.question} (Copy)`,
        options: question.options,
        correct_answer: question.correct_answer,
        order_number: maxOrder + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('academy_exam_questions')
        .insert(questionData);

      if (error) throw error;

      // Update exam questions count
      await supabase
        .from('academy_exams')
        .update({ 
          questions_count: questions.length + 1,
          updated_at: new Date().toISOString()
        })
        .eq('id', exam.id);

      addSuccess('Question duplicated successfully');
      fetchData();

    } catch (error: any) {
      console.error('Error duplicating question:', error);
      addError('Failed to duplicate question');
    }
  };

  const moveQuestion = async (questionId: string, direction: 'up' | 'down') => {
    const currentIndex = questions.findIndex(q => q.id === questionId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= questions.length) return;

    setReordering(true);

    try {
      const currentQuestion = questions[currentIndex];
      const targetQuestion = questions[newIndex];

      // Swap order numbers
      await supabase
        .from('academy_exam_questions')
        .update({ order_number: targetQuestion.order_number })
        .eq('id', currentQuestion.id);

      await supabase
        .from('academy_exam_questions')
        .update({ order_number: currentQuestion.order_number })
        .eq('id', targetQuestion.id);

      await fetchData();

    } catch (error: any) {
      console.error('Error reordering questions:', error);
      addError('Failed to reorder questions');
    } finally {
      setReordering(false);
    }
  };

  const resetQuestionForm = () => {
    setQuestionFormData({
      question: '',
      options: ['', '', '', ''],
      correct_answer: '',
    });
    setQuestionErrors({});
  };

  const openCreateQuestionDialog = () => {
    setEditingQuestion(null);
    resetQuestionForm();
    setIsQuestionDialogOpen(true);
  };

  const openEditQuestionDialog = (question: Question) => {
    setEditingQuestion(question);
    setQuestionFormData({
      question: question.question,
      options: [...question.options],
      correct_answer: question.correct_answer,
    });
    setIsQuestionDialogOpen(true);
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...questionFormData.options];
    newOptions[index] = value;
    setQuestionFormData(prev => ({ ...prev, options: newOptions }));
  };

  const addOption = () => {
    if (questionFormData.options.length < 6) {
      setQuestionFormData(prev => ({
        ...prev,
        options: [...prev.options, '']
      }));
    }
  };

  const removeOption = (index: number) => {
    if (questionFormData.options.length > 2) {
      const newOptions = questionFormData.options.filter((_, i) => i !== index);
      setQuestionFormData(prev => ({
        ...prev,
        options: newOptions,
        correct_answer: prev.correct_answer === prev.options[index] ? '' : prev.correct_answer
      }));
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-48 w-full" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  if (!course) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold">Course not found</h2>
        <p className="text-muted-foreground text-sm mt-2">The course you're looking for doesn't exist.</p>
        <Link href="/admin/academy">
          <Button className="mt-4">Back to Academy</Button>
        </Link>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Link
            href={`/admin/academy/${courseId}/edit`}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Course
          </Link>
          <Badge variant={course.is_published ? 'default' : 'secondary'} className="text-xs">
            {course.is_published ? 'Published' : 'Draft'}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {course.level}
          </Badge>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Exam Management
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {course.title} • {exam ? `${questions.length} questions` : 'No exam configured'}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchData();
                addSuccess('Exam data refreshed');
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
            {exam && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={openEditExamDialog}
                  className="gap-2"
                >
                  <Edit className="h-4 w-4" />
                  Edit Exam
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteExamDialogOpen(true)}
                  className="gap-2 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Exam
                </Button>
              </>
            )}
            {!exam && (
              <Button
                onClick={openCreateExamDialog}
                className="gap-2 shadow-lg shadow-primary/20"
              >
                <Plus className="h-4 w-4" />
                Create Exam
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Exam Stats */}
      {exam && stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatsCard
            label="Questions"
            value={stats.total_questions}
            icon={<ListChecks className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
          />
          <StatsCard
            label="Total Attempts"
            value={stats.total_attempts}
            icon={<Users className="h-5 w-5 text-purple-500" />}
            color="bg-purple-500/10"
          />
          <StatsCard
            label="Pass Rate"
            value={`${stats.pass_rate}%`}
            icon={<TrendingUp className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
            subValue={`${stats.total_attempts > 0 ? `${Math.round(stats.pass_rate * stats.total_attempts / 100)} passed` : 'No attempts'}`}
          />
          <StatsCard
            label="Avg Score"
            value={`${stats.avg_score}%`}
            icon={<BarChart3 className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
          />
        </div>
      )}

      {/* Exam Details Card */}
      {exam ? (
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">{exam.title}</h2>
              {exam.description && (
                <p className="text-sm text-muted-foreground mt-1">{exam.description}</p>
              )}
              <div className="flex items-center gap-3 mt-2 text-sm">
                <Badge variant="outline" className="gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                  Passing Score: {exam.passing_score}%
                </Badge>
                {exam.time_limit && (
                  <Badge variant="outline" className="gap-1">
                    <Timer className="h-3 w-3 text-blue-500" />
                    Time Limit: {exam.time_limit} min
                  </Badge>
                )}
                <Badge variant="outline" className="gap-1">
                  <FileText className="h-3 w-3 text-purple-500" />
                  {questions.length} Questions
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {questions.length > 0 && (
                <Button onClick={openCreateQuestionDialog} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Question
                </Button>
              )}
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-12 text-center bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">No Exam Configured</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              This course doesn't have an exam yet. Create an exam to test students' knowledge and issue certificates.
            </p>
            <Button onClick={openCreateExamDialog} className="gap-2 mt-2">
              <Plus className="h-4 w-4" />
              Create Exam
            </Button>
          </div>
        </Card>
      )}

      {/* Questions List */}
      {exam && questions.length > 0 && (
        <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="p-3 border-b border-border/30 bg-muted/10 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {questions.length} {questions.length === 1 ? 'question' : 'questions'}
            </span>
            <span>Drag to reorder</span>
          </div>
          <div className="divide-y divide-border/30">
            {questions.map((question, index) => (
              <QuestionCard
                key={question.id}
                question={question}
                index={index}
                total={questions.length}
                onMove={moveQuestion}
                onEdit={openEditQuestionDialog}
                onDelete={(q) => {
                  setQuestionToDelete(q);
                  setDeleteQuestionDialogOpen(true);
                }}
                onDuplicate={duplicateQuestion}
                isReordering={reordering}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Create/Edit Exam Dialog */}
      <Dialog open={isExamDialogOpen} onOpenChange={setIsExamDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              {isCreatingExam ? 'Create Exam' : 'Edit Exam'}
            </DialogTitle>
            <DialogDescription>
              {isCreatingExam
                ? 'Configure the exam settings for this course.'
                : 'Update the exam settings for this course.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="exam-title" className="text-sm font-semibold">
                Exam Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="exam-title"
                placeholder="e.g., Final Exam - Prompt Engineering"
                value={examFormData.title}
                onChange={(e) => {
                  setExamFormData(prev => ({ ...prev, title: e.target.value }));
                  if (examErrors.title) setExamErrors(prev => ({ ...prev, title: '' }));
                }}
                className={cn(examErrors.title && 'border-destructive')}
              />
              {examErrors.title && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {examErrors.title}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="exam-description" className="text-sm font-semibold">
                Description <span className="text-muted-foreground font-normal">(optional)</span>
              </Label>
              <Textarea
                id="exam-description"
                placeholder="Describe the exam format and topics..."
                value={examFormData.description}
                onChange={(e) => setExamFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={2}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold">Passing Score</Label>
                <Select
                  value={examFormData.passing_score.toString()}
                  onValueChange={(value) => setExamFormData(prev => ({ ...prev, passing_score: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PASSING_SCORE_OPTIONS.map((score) => (
                      <SelectItem key={score} value={score.toString()}>
                        {score}%
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">Time Limit</Label>
                <Select
                  value={examFormData.time_limit.toString()}
                  onValueChange={(value) => setExamFormData(prev => ({ ...prev, time_limit: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="No limit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">No limit</SelectItem>
                    {TIME_LIMIT_OPTIONS.map((limit) => (
                      <SelectItem key={limit} value={limit.toString()}>
                        {limit} minutes
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExamDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={isCreatingExam ? handleCreateExam : handleUpdateExam} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {isCreatingExam ? 'Creating...' : 'Updating...'}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {isCreatingExam ? 'Create Exam' : 'Update Exam'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Question Dialog */}
      <Dialog open={isQuestionDialogOpen} onOpenChange={setIsQuestionDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-primary" />
              {editingQuestion ? 'Edit Question' : 'Add Question'}
            </DialogTitle>
            <DialogDescription>
              {editingQuestion
                ? 'Update the question and its options.'
                : 'Add a new question to the exam.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Question */}
            <div className="space-y-2">
              <Label htmlFor="question-text" className="text-sm font-semibold">
                Question <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="question-text"
                placeholder="Enter the question..."
                value={questionFormData.question}
                onChange={(e) => {
                  setQuestionFormData(prev => ({ ...prev, question: e.target.value }));
                  if (questionErrors.question) setQuestionErrors(prev => ({ ...prev, question: '' }));
                }}
                rows={2}
                className={cn('resize-none', questionErrors.question && 'border-destructive')}
              />
              {questionErrors.question && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {questionErrors.question}
                </p>
              )}
            </div>

            {/* Options */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">
                  Options <span className="text-destructive">*</span>
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addOption}
                  disabled={questionFormData.options.length >= 6}
                  className="gap-1"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  Add Option
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Minimum 2 options, maximum 6 options. Select the correct answer.
              </p>
              {questionErrors.options && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {questionErrors.options}
                </p>
              )}
              <div className="space-y-2 mt-2">
                {questionFormData.options.map((option, index) => {
                  const letter = String.fromCharCode(65 + index);
                  const isSelected = option === questionFormData.correct_answer;
                  return (
                    <div key={index} className="flex items-center gap-2">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted/30 flex items-center justify-center text-xs font-medium text-muted-foreground">
                        {letter}
                      </div>
                      <Input
                        placeholder={`Option ${letter}`}
                        value={option}
                        onChange={(e) => updateOption(index, e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        variant={isSelected ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => {
                          setQuestionFormData(prev => ({
                            ...prev,
                            correct_answer: isSelected ? '' : option
                          }));
                          if (questionErrors.correct_answer) {
                            setQuestionErrors(prev => ({ ...prev, correct_answer: '' }));
                          }
                        }}
                        className={cn(
                          "h-8 w-8 p-0",
                          isSelected && "bg-emerald-500 hover:bg-emerald-600"
                        )}
                        disabled={!option.trim()}
                      >
                        {isSelected ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <Circle className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeOption(index)}
                        disabled={questionFormData.options.length <= 2}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                      >
                        <MinusCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
              {questionErrors.correct_answer && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {questionErrors.correct_answer}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsQuestionDialogOpen(false);
              resetQuestionForm();
              setEditingQuestion(null);
            }}>
              Cancel
            </Button>
            <Button onClick={editingQuestion ? handleUpdateQuestion : handleCreateQuestion} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {editingQuestion ? 'Updating...' : 'Adding...'}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {editingQuestion ? 'Update Question' : 'Add Question'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Exam Confirmation Dialog */}
      <AlertDialog open={deleteExamDialogOpen} onOpenChange={setDeleteExamDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Exam
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the exam "{exam?.title}"?
              <br />
              {stats && stats.total_attempts > 0 ? (
                <span className="text-destructive block mt-2">
                  ⚠️ This exam has {stats.total_attempts} attempt(s). You must delete all attempts first.
                </span>
              ) : (
                <span className="text-muted-foreground text-sm">
                  This will also delete all {questions.length} questions. This action cannot be undone.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteExam}
              disabled={isDeleting || (stats && stats.total_attempts > 0)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Exam
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Question Confirmation Dialog */}
      <AlertDialog open={deleteQuestionDialogOpen} onOpenChange={setDeleteQuestionDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Question
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this question?
              <br />
              <span className="text-muted-foreground text-sm">
                This action cannot be undone. The question will be permanently removed from the exam.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteQuestion}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Question
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}