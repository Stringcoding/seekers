// app/(admin)/admin/academy/[courseId]/exam/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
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
  MoreVertical,
  Clock,
  FileText,
  CheckCircle2,
  AlertCircle,
  Eye,
  BookOpen,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ListChecks,
  Award,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface Exam {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  passing_score: number;
  time_limit: number;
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
}

interface Course {
  id: string;
  title: string;
  slug: string;
}

// =============================================
// COMPONENT
// =============================================

export default function ExamManagementPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const courseId = params.courseId as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExamDialogOpen, setIsExamDialogOpen] = useState(false);
  const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [deletingItem, setDeletingItem] = useState<{ id: string; title: string; type: 'exam' | 'question' } | null>(null);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

  const [examFormData, setExamFormData] = useState({
    title: '',
    description: '',
    passing_score: 70,
    time_limit: 30,
  });

  const [questionFormData, setQuestionFormData] = useState({
    question: '',
    options: ['', '', '', ''],
    correct_answer: '',
  });

  const [examErrors, setExamErrors] = useState<Record<string, string>>({});
  const [questionErrors, setQuestionErrors] = useState<Record<string, string>>({});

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
        .select('id, title, slug')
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
        .maybeSingle();

      if (examError) throw examError;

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
      } else {
        setExam(null);
        setQuestions([]);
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
  // EXAM CRUD OPERATIONS
  // ============================================

  const validateExamForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!examFormData.title.trim()) {
      errors.title = 'Exam title is required';
    }
    if (examFormData.passing_score < 0 || examFormData.passing_score > 100) {
      errors.passing_score = 'Passing score must be between 0 and 100';
    }
    if (examFormData.time_limit < 1) {
      errors.time_limit = 'Time limit must be at least 1 minute';
    }

    setExamErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleExamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateExamForm()) return;

    setIsSubmitting(true);

    try {
      const examData = {
        course_id: courseId,
        title: examFormData.title.trim(),
        description: examFormData.description.trim() || null,
        passing_score: examFormData.passing_score,
        time_limit: examFormData.time_limit,
        questions_count: questions.length,
      };

      if (editingExam) {
        const { error } = await supabase
          .from('academy_exams')
          .update({
            ...examData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingExam.id);

        if (error) throw error;

        addSuccess(`Exam "${examFormData.title}" updated successfully`);
      } else {
        const { error } = await supabase
          .from('academy_exams')
          .insert(examData);

        if (error) throw error;

        addSuccess(`Exam "${examFormData.title}" created successfully`);
      }

      setIsExamDialogOpen(false);
      setEditingExam(null);
      setExamFormData({
        title: '',
        description: '',
        passing_score: 70,
        time_limit: 30,
      });
      setExamErrors({});
      fetchData();

    } catch (error: any) {
      console.error('Error saving exam:', error);
      addError('Failed to save exam');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExam = async () => {
    if (!exam) return;

    setIsDeleting(true);

    try {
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

      addSuccess('Exam deleted successfully');
      setExam(null);
      setQuestions([]);
      setIsDeleteDialogOpen(false);
      setDeletingItem(null);
      fetchData();

    } catch (error: any) {
      console.error('Error deleting exam:', error);
      addError('Failed to delete exam');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // QUESTION CRUD OPERATIONS
  // ============================================

  const validateQuestionForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!questionFormData.question.trim()) {
      errors.question = 'Question is required';
    }
    if (questionFormData.options.some(opt => !opt.trim())) {
      errors.options = 'All options must be filled';
    }
    if (!questionFormData.correct_answer.trim()) {
      errors.correct_answer = 'Correct answer is required';
    }
    if (!questionFormData.options.includes(questionFormData.correct_answer)) {
      errors.correct_answer = 'Correct answer must match one of the options';
    }

    setQuestionErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateQuestionForm()) return;

    setIsSubmitting(true);

    try {
      const questionData = {
        exam_id: exam!.id,
        question: questionFormData.question.trim(),
        options: questionFormData.options.filter(opt => opt.trim()),
        correct_answer: questionFormData.correct_answer.trim(),
        order_number: editingQuestion ? editingQuestion.order_number : questions.length,
      };

      if (editingQuestion) {
        const { error } = await supabase
          .from('academy_exam_questions')
          .update({
            ...questionData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingQuestion.id);

        if (error) throw error;

        addSuccess('Question updated successfully');
      } else {
        const { error } = await supabase
          .from('academy_exam_questions')
          .insert(questionData);

        if (error) throw error;

        addSuccess('Question added successfully');
      }

      // Update questions count
      const { count } = await supabase
        .from('academy_exam_questions')
        .select('*', { count: 'exact', head: true })
        .eq('exam_id', exam!.id);

      await supabase
        .from('academy_exams')
        .update({ questions_count: count || 0 })
        .eq('id', exam!.id);

      setIsQuestionDialogOpen(false);
      setEditingQuestion(null);
      setQuestionFormData({
        question: '',
        options: ['', '', '', ''],
        correct_answer: '',
      });
      setQuestionErrors({});
      fetchData();

    } catch (error: any) {
      console.error('Error saving question:', error);
      addError('Failed to save question');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!deletingItem) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_exam_questions')
        .delete()
        .eq('id', deletingItem.id);

      if (error) throw error;

      // Update questions count
      const { count } = await supabase
        .from('academy_exam_questions')
        .select('*', { count: 'exact', head: true })
        .eq('exam_id', exam!.id);

      await supabase
        .from('academy_exams')
        .update({ questions_count: count || 0 })
        .eq('id', exam!.id);

      addSuccess('Question deleted successfully');
      setIsDeleteDialogOpen(false);
      setDeletingItem(null);
      fetchData();

    } catch (error: any) {
      console.error('Error deleting question:', error);
      addError('Failed to delete question');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // OPEN DIALOGS
  // ============================================

  const openCreateExam = () => {
    setEditingExam(null);
    setExamFormData({
      title: '',
      description: '',
      passing_score: 70,
      time_limit: 30,
    });
    setExamErrors({});
    setIsExamDialogOpen(true);
  };

  const openEditExam = (exam: Exam) => {
    setEditingExam(exam);
    setExamFormData({
      title: exam.title,
      description: exam.description || '',
      passing_score: exam.passing_score,
      time_limit: exam.time_limit,
    });
    setExamErrors({});
    setIsExamDialogOpen(true);
  };

  const openCreateQuestion = () => {
    setEditingQuestion(null);
    setQuestionFormData({
      question: '',
      options: ['', '', '', ''],
      correct_answer: '',
    });
    setQuestionErrors({});
    setIsQuestionDialogOpen(true);
  };

  const openEditQuestion = (question: Question) => {
    setEditingQuestion(question);
    setQuestionFormData({
      question: question.question,
      options: [...question.options, '', ''],
      correct_answer: question.correct_answer,
    });
    setQuestionErrors({});
    setIsQuestionDialogOpen(true);
  };

  // ============================================
  // TOGGLE QUESTION EXPAND
  // ============================================

  const toggleQuestionExpand = (questionId: string) => {
    setExpandedQuestion(prev => prev === questionId ? null : questionId);
  };

  // ============================================
  // GET TIME LIMIT DISPLAY
  // ============================================

  const getTimeLimitDisplay = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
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
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
        </div>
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href={`/admin/academy/${courseId}/edit`}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2 group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Course
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{course.title}</h1>
            <Badge variant="secondary" className="text-xs">
              <ListChecks className="h-3 w-3 mr-1" />
              Exam
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Create and manage the final exam for this course.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsRefreshing(true);
              fetchData();
              addSuccess('Data refreshed');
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
          {exam ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openEditExam(exam)}
                className="gap-2"
              >
                <Edit className="h-4 w-4" />
                Edit Exam
              </Button>
              <Button onClick={openCreateQuestion} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Question
              </Button>
            </>
          ) : (
            <Button onClick={openCreateExam} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Exam
            </Button>
          )}
        </div>
      </div>

      {/* Exam Settings Card */}
      {exam ? (
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-muted-foreground">Exam Title</p>
              <p className="font-semibold text-sm">{exam.title}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Passing Score</p>
              <p className="font-semibold text-sm">{exam.passing_score}%</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Time Limit</p>
              <p className="font-semibold text-sm">{getTimeLimitDisplay(exam.time_limit)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Questions</p>
              <p className="font-semibold text-sm">{exam.questions_count || questions.length}</p>
            </div>
          </div>
          {exam.description && (
            <div className="mt-4 pt-4 border-t border-border/30">
              <p className="text-xs text-muted-foreground">Description</p>
              <p className="text-sm">{exam.description}</p>
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-border/30 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Created: {new Date(exam.created_at).toLocaleDateString()}
            </span>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                setDeletingItem({ id: exam.id, title: exam.title, type: 'exam' });
                setIsDeleteDialogOpen(true);
              }}
              className="text-xs gap-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Exam
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="p-12 text-center bg-background/60 backdrop-blur-xl border border-border/50">
          <ListChecks className="h-12 w-12 text-muted-foreground/60 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Exam Created</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            Create a final exam for this course to test students' knowledge and issue certificates upon completion.
          </p>
          <Button onClick={openCreateExam} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Exam
          </Button>
        </Card>
      )}

      {/* Questions List */}
      {exam && questions.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-primary" />
              Questions ({questions.length})
            </h3>
            <Button variant="ghost" size="sm" onClick={openCreateQuestion} className="text-xs gap-1">
              <Plus className="h-3.5 w-3.5" />
              Add Question
            </Button>
          </div>

          {questions.map((question, index) => (
            <Card
              key={question.id}
              className="p-4 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div
                    className="flex items-start gap-3 cursor-pointer"
                    onClick={() => toggleQuestionExpand(question.id)}
                  >
                    <span className="text-xs font-bold text-muted-foreground mt-0.5">
                      #{index + 1}
                    </span>
                    <div>
                      <p className="font-medium text-sm line-clamp-2">{question.question}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span>{question.options.length} options</span>
                        <span>•</span>
                        <span className="text-emerald-500">Correct: {question.correct_answer}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                    onClick={() => toggleQuestionExpand(question.id)}
                  >
                    {expandedQuestion === question.id ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditQuestion(question)}>
                        <Edit className="h-3.5 w-3.5 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setDeletingItem({ id: question.id, title: question.question, type: 'question' });
                          setIsDeleteDialogOpen(true);
                        }}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {expandedQuestion === question.id && (
                <div className="mt-3 pt-3 border-t border-border/30 space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Options:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                    {question.options.map((option, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          'text-xs p-2 rounded-lg border',
                          option === question.correct_answer
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                            : 'bg-muted/20 border-border/40 text-muted-foreground'
                        )}
                      >
                        <span className="font-medium mr-1">{String.fromCharCode(65 + idx)}.</span>
                        {option}
                        {option === question.correct_answer && (
                          <CheckCircle2 className="h-3.5 w-3.5 inline ml-1 text-emerald-500" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Exam Dialog */}
      <Dialog open={isExamDialogOpen} onOpenChange={setIsExamDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingExam ? 'Edit Exam' : 'Create Exam'}
            </DialogTitle>
            <DialogDescription>
              {editingExam
                ? 'Update the exam details below.'
                : 'Create a final exam for this course.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleExamSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="exam_title" className="text-sm font-semibold">
                  Exam Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="exam_title"
                  placeholder="e.g., Final Exam: Prompt Engineering"
                  value={examFormData.title}
                  onChange={(e) => setExamFormData(prev => ({ ...prev, title: e.target.value }))}
                  className={cn(examErrors.title && 'border-destructive')}
                  autoFocus
                />
                {examErrors.title && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {examErrors.title}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="exam_description" className="text-sm font-semibold">
                  Description <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Textarea
                  id="exam_description"
                  placeholder="Brief description of the exam..."
                  value={examFormData.description}
                  onChange={(e) => setExamFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  className="resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="passing_score" className="text-sm font-semibold">
                    Passing Score (%) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="passing_score"
                    type="number"
                    min="0"
                    max="100"
                    value={examFormData.passing_score}
                    onChange={(e) => setExamFormData(prev => ({ ...prev, passing_score: parseInt(e.target.value) || 0 }))}
                    className={cn(examErrors.passing_score && 'border-destructive')}
                  />
                  {examErrors.passing_score && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {examErrors.passing_score}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time_limit" className="text-sm font-semibold">
                    Time Limit (minutes) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="time_limit"
                    type="number"
                    min="1"
                    value={examFormData.time_limit}
                    onChange={(e) => setExamFormData(prev => ({ ...prev, time_limit: parseInt(e.target.value) || 1 }))}
                    className={cn(examErrors.time_limit && 'border-destructive')}
                  />
                  {examErrors.time_limit && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {examErrors.time_limit}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsExamDialogOpen(false);
                  setEditingExam(null);
                  setExamFormData({
                    title: '',
                    description: '',
                    passing_score: 70,
                    time_limit: 30,
                  });
                  setExamErrors({});
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {editingExam ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    {editingExam ? (
                      <>
                        <Edit className="h-4 w-4 mr-2" />
                        Update Exam
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Exam
                      </>
                    )}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Question Dialog */}
      <Dialog open={isQuestionDialogOpen} onOpenChange={setIsQuestionDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingQuestion ? 'Edit Question' : 'Add Question'}
            </DialogTitle>
            <DialogDescription>
              {editingQuestion
                ? 'Update the question and options below.'
                : 'Add a new question to the exam.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleQuestionSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="question" className="text-sm font-semibold">
                  Question <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="question"
                  placeholder="Enter the question..."
                  value={questionFormData.question}
                  onChange={(e) => setQuestionFormData(prev => ({ ...prev, question: e.target.value }))}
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

              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  Options <span className="text-destructive">*</span>
                </Label>
                {questionFormData.options.map((option, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground w-6">
                      {String.fromCharCode(65 + index)}.
                    </span>
                    <Input
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...questionFormData.options];
                        newOptions[index] = e.target.value;
                        setQuestionFormData(prev => ({ ...prev, options: newOptions }));
                      }}
                      className="flex-1"
                    />
                  </div>
                ))}
                {questionErrors.options && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {questionErrors.options}
                  </p>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setQuestionFormData(prev => ({
                      ...prev,
                      options: [...prev.options, ''],
                    }));
                  }}
                  className="text-xs gap-1 mt-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Option
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="correct_answer" className="text-sm font-semibold">
                  Correct Answer <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={questionFormData.correct_answer}
                  onValueChange={(value) => setQuestionFormData(prev => ({ ...prev, correct_answer: value }))}
                >
                  <SelectTrigger className={cn(questionErrors.correct_answer && 'border-destructive')}>
                    <SelectValue placeholder="Select the correct answer..." />
                  </SelectTrigger>
                  <SelectContent>
                    {questionFormData.options.filter(opt => opt.trim()).map((option, index) => (
                      <SelectItem key={index} value={option}>
                        {String.fromCharCode(65 + index)}. {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {questionErrors.correct_answer && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {questionErrors.correct_answer}
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsQuestionDialogOpen(false);
                  setEditingQuestion(null);
                  setQuestionFormData({
                    question: '',
                    options: ['', '', '', ''],
                    correct_answer: '',
                  });
                  setQuestionErrors({});
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {editingQuestion ? 'Updating...' : 'Adding...'}
                  </>
                ) : (
                  <>
                    {editingQuestion ? (
                      <>
                        <Edit className="h-4 w-4 mr-2" />
                        Update Question
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Question
                      </>
                    )}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {deletingItem?.type === 'exam' ? 'Delete Exam' : 'Delete Question'}
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deletingItem?.title}"?
              {deletingItem?.type === 'exam' && (
                <span className="block mt-2 text-amber-500">
                  ⚠️ This will also delete all questions in this exam.
                </span>
              )}
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={deletingItem?.type === 'exam' ? handleDeleteExam : handleDeleteQuestion}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}