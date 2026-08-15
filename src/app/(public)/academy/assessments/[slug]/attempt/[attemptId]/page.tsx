'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image'; // ✅ Added for image optimization
import {
  Target,
  ChevronLeft,
  ChevronRight, // ✅ Added missing import
  Clock,
  Award,
  Users,
  BookOpen,
  Star,
  CheckCircle2,
  Brain,
  Lock,
  Play,
  Share2,
  Copy,
  Check,
  Eye,
  Info,
  AlertCircle,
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
  XCircle, // ✅ Added missing import
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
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

interface Attempt {
  id: string;
  user_id: string;
  exam_id: string;
  attempt_number: number;
  started_at: string;
  expires_at: string;
  submitted_at: string | null;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded';
  academy_exams: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    question_count: number;
    duration_minutes: number;
    passing_percentage: number;
    max_attempts: number;
    randomize_questions: boolean;
    randomize_options: boolean;
    assessment_type: string;
  };
}

interface Question {
  id: string;
  question_text: string;
  question_type: 'multiple_choice' | 'true_false' | 'image_based';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  points: number;
  explanation: string | null;
  image_url: string | null;
  display_order: number;
  options: {
    id: string;
    option_key: string;
    option_text: string;
    display_order: number;
  }[];
}

interface Answer {
  question_id: string;
  selected_option_id: string | null;
  is_correct: boolean | null;
  answered_at: string | null;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  easy: { label: 'Easy', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  medium: { label: 'Medium', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  hard: { label: 'Hard', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const getDifficultyLabel = (difficulty: string) => {
  return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG]?.label || difficulty;
};

// =============================================
// MAIN COMPONENT
// =============================================

function AssessmentAttemptContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();
  
  const slug = params?.slug as string;
  const attemptId = params?.attemptId as string;

  // State
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isExpired, setIsExpired] = useState(false);

  // Refs
  const timerInterval = useRef<NodeJS.Timeout | null>(null);
  const isSubmittingRef = useRef(false);
  const fetchedRef = useRef(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchAttempt = useCallback(async () => {
    if (!attemptId || !user) return;
    setIsLoading(true);

    try {
      // 1. Fetch attempt with exam details
      const { data: attemptData, error: attemptError } = await supabase
        .from('academy_exam_attempts')
        .select(`
          *,
          academy_exams!inner (
            id,
            title,
            slug,
            description,
            question_count,
            duration_minutes,
            passing_percentage,
            max_attempts,
            randomize_questions,
            randomize_options,
            assessment_type
          )
        `)
        .eq('id', attemptId)
        .eq('user_id', user.id)
        .single();

      if (attemptError || !attemptData) {
        addError('Attempt not found');
        router.push(`/academy/assessments/${slug}`);
        return;
      }

      // Check if attempt is already submitted or expired
      if (attemptData.status === 'submitted' || attemptData.status === 'graded') {
        addError('This attempt has already been completed');
        router.push(`/academy/assessments/${slug}`);
        return;
      }

      setAttempt(attemptData);

      // Calculate time remaining
      const expiresAt = new Date(attemptData.expires_at);
      const now = new Date();
      const remaining = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000));
      setTimeRemaining(remaining);

      if (remaining <= 0) {
        setIsExpired(true);
      }

      // 2. Fetch frozen questions for this attempt
      const { data: questionsData, error: questionsError } = await supabase
        .from('academy_attempt_questions')
        .select(`
          question_id,
          display_order,
          points,
          academy_exam_questions!inner (
            id,
            question_text,
            question_type,
            difficulty,
            points,
            explanation,
            image_url,
            academy_question_options (
              id,
              option_key,
              option_text,
              display_order
            )
          )
        `)
        .eq('attempt_id', attemptId)
        .order('display_order', { ascending: true });

      if (questionsError) throw questionsError;

      const formattedQuestions = questionsData.map((q: any) => ({
        ...q.academy_exam_questions,
        display_order: q.display_order,
        points: q.points,
        options: q.academy_exam_questions.academy_question_options || [],
      }));

      setQuestions(formattedQuestions);

      // 3. Fetch existing answers
      const { data: answersData, error: answersError } = await supabase
        .from('academy_exam_answers')
        .select('question_id, selected_option_id, is_correct, answered_at')
        .eq('attempt_id', attemptId);

      if (!answersError && answersData) {
        const answerMap: Record<string, Answer> = {};
        answersData.forEach((a: any) => {
          answerMap[a.question_id] = {
            question_id: a.question_id,
            selected_option_id: a.selected_option_id,
            is_correct: a.is_correct,
            answered_at: a.answered_at,
          };
        });
        setAnswers(answerMap);

        // If there are answers, find the first unanswered question
        const firstUnanswered = formattedQuestions.findIndex(
          (q: Question) => !answerMap[q.id] || !answerMap[q.id].selected_option_id
        );
        if (firstUnanswered !== -1) {
          setCurrentIndex(firstUnanswered);
        } else {
          // All questions answered
          setCurrentIndex(formattedQuestions.length - 1);
        }
      }

    } catch (error: any) {
      console.error('Error fetching attempt:', error);
      addError('Failed to load assessment');
    } finally {
      setIsLoading(false);
    }
  }, [attemptId, slug, supabase, addError, router, user]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchAttempt();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchAttempt]);

  // ============================================
  // AUTO-SUBMIT ON EXPIRY - ✅ MOVED BEFORE TIMER EFFECT
  // ============================================

  const handleAutoSubmit = useCallback(async () => {
    if (isSubmittingRef.current || !attempt) return;
    isSubmittingRef.current = true;

    try {
      // Submit any answered questions
      const answeredQuestions = Object.values(answers).filter(a => a.selected_option_id);
      
      if (answeredQuestions.length === 0) {
        // No answers, just mark as expired
        await supabase
          .from('academy_exam_attempts')
          .update({ status: 'expired' })
          .eq('id', attempt.id);
        addError('Time expired. No answers submitted.');
        router.push(`/academy/assessments/${slug}`);
        return;
      }

      // Submit answers for grading
      const response = await fetch('/api/academy/submit-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attempt_id: attempt.id,
          user_id: user?.id,
          answers: answeredQuestions.map(a => ({
            question_id: a.question_id,
            selected_option_id: a.selected_option_id,
          })),
          auto_submit: true,
        }),
      });

      const result = await response.json();
      if (result.success) {
        addSuccess('Assessment auto-submitted due to time expiry');
        router.push(`/academy/results/${result.result_id}`);
      } else {
        throw new Error(result.error || 'Auto-submit failed');
      }
    } catch (error: any) {
      console.error('Auto-submit error:', error);
      addError('Failed to auto-submit assessment');
    } finally {
      isSubmittingRef.current = false;
    }
  }, [attempt, answers, supabase, addError, addSuccess, router, slug, user]);

  // ============================================
  // TIMER - ✅ FIXED: Added handleAutoSubmit to dependencies
  // ============================================

  useEffect(() => {
    if (isLoading || isExpired || attempt?.status !== 'in_progress') return;

    timerInterval.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerInterval.current!);
          setIsExpired(true);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    };
  }, [isLoading, isExpired, attempt?.status, handleAutoSubmit]); // ✅ Added handleAutoSubmit

  // ============================================
  // ANSWER HANDLING
  // ============================================

  const handleSelectOption = (optionId: string) => {
    if (isAnswered || isExpired || attempt?.status !== 'in_progress') return;
    setSelectedOption(optionId);
  };

  const saveAnswer = useCallback(async () => {
    if (!selectedOption || !attempt || !questions[currentIndex]) return;

    const questionId = questions[currentIndex].id;

    // Update local state
    const answer: Answer = {
      question_id: questionId,
      selected_option_id: selectedOption,
      is_correct: null,
      answered_at: new Date().toISOString(),
    };
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
    setIsAnswered(true);

    // Save to Supabase
    try {
      await supabase
        .from('academy_exam_answers')
        .upsert({
          attempt_id: attempt.id,
          question_id: questionId,
          selected_option_id: selectedOption,
          answered_at: new Date().toISOString(),
        }, {
          onConflict: 'attempt_id, question_id',
        });
    } catch (error) {
      console.error('Error saving answer:', error);
    }
  }, [selectedOption, attempt, questions, currentIndex, supabase]);

  const handleSubmitAnswer = async () => {
    if (isAnswered) return;
    await saveAnswer();
  };

  const goToNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      
      // Check if next question has an answer
      const nextQuestion = questions[currentIndex + 1];
      if (nextQuestion && answers[nextQuestion.id]?.selected_option_id) {
        setSelectedOption(answers[nextQuestion.id].selected_option_id || null);
        setIsAnswered(true);
      }
    }
  };

  const goToPreviousQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      const prevQuestion = questions[currentIndex - 1];
      if (prevQuestion && answers[prevQuestion.id]?.selected_option_id) {
        setSelectedOption(answers[prevQuestion.id].selected_option_id || null);
        setIsAnswered(true);
      } else {
        setSelectedOption(null);
        setIsAnswered(false);
      }
    }
  };

  const goToQuestion = (index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentIndex(index);
      const question = questions[index];
      if (question && answers[question.id]?.selected_option_id) {
        setSelectedOption(answers[question.id].selected_option_id || null);
        setIsAnswered(true);
      } else {
        setSelectedOption(null);
        setIsAnswered(false);
      }
    }
  };

  // ============================================
  // SUBMIT ASSESSMENT
  // ============================================

  const handleSubmitAssessment = async () => {
    if (isSubmittingRef.current || !attempt) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setShowSubmitDialog(false);

    try {
      const answeredQuestions = Object.values(answers).filter(a => a.selected_option_id);
      
      if (answeredQuestions.length === 0) {
        addError('Please answer at least one question before submitting');
        setIsSubmitting(false);
        isSubmittingRef.current = false;
        return;
      }

      const response = await fetch('/api/academy/submit-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attempt_id: attempt.id,
          user_id: user?.id,
          answers: answeredQuestions.map(a => ({
            question_id: a.question_id,
            selected_option_id: a.selected_option_id,
          })),
          auto_submit: false,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to submit assessment');
      }

      addSuccess('Assessment submitted successfully!');
      router.push(`/academy/results/${result.result_id}`);

    } catch (error: any) {
      console.error('Submit error:', error);
      addError(error.message || 'Failed to submit assessment');
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  // ============================================
  // HELPERS
  // ============================================

  const getAnsweredCount = () => {
    return Object.values(answers).filter(a => a.selected_option_id).length;
  };

  const getProgress = () => {
    if (questions.length === 0) return 0;
    return Math.round((getAnsweredCount() / questions.length) * 100);
  };

  const getCurrentQuestion = () => {
    return questions[currentIndex] || null;
  };

  const isQuestionAnswered = (questionId: string) => {
    return !!answers[questionId]?.selected_option_id;
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderDifficultyBadge = (difficulty: string) => {
    const config = DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG];
    if (!config) return null;
    return (
      <Badge className={cn('text-[10px] font-semibold border-0', config.color)}>
        {config.emoji} {config.label}
      </Badge>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <AssessmentAttemptSkeleton />;
  }

  if (!attempt || questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Target className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Assessment Not Available</h2>
          <p className="text-muted-foreground">This assessment is no longer accessible.</p>
          <Button onClick={() => router.push(`/academy/assessments/${slug}`)} className="rounded-xl">
            Back to Assessment
          </Button>
        </div>
      </div>
    );
  }

  const currentQuestion = getCurrentQuestion();
  const answeredCount = getAnsweredCount();
  const progress = getProgress();
  const totalQuestions = questions.length;
  const isComplete = answeredCount === totalQuestions;

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
          <div className="flex items-center gap-3 min-w-0">
            <Link href={`/academy/assessments/${slug}`}>
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Exit</span>
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{attempt.academy_exams.title}</p>
              <p className="text-xs text-muted-foreground truncate">
                Question {currentIndex + 1} of {totalQuestions}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Timer */}
            <div className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-mono",
              timeRemaining < 300 ? "bg-rose-500/10 text-rose-500 border-rose-500/20 animate-pulse" : "bg-background/50 border-border/40"
            )}>
              <Clock className="h-4 w-4" />
              <span>{formatTime(timeRemaining)}</span>
            </div>

            {/* Progress */}
            <Badge variant="outline" className="text-xs border-border/40">
              {answeredCount}/{totalQuestions}
            </Badge>

            {/* Submit */}
            <Button
              size="sm"
              onClick={() => setShowSubmitDialog(true)}
              disabled={isSubmitting || isExpired}
              className="rounded-xl gap-1.5 bg-gradient-to-r from-primary to-primary/80 shadow-primary/30"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  Submitting...
                </>
              ) : (
                'Submit'
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-1.5">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>{answeredCount} answered</span>
            <span>{totalQuestions - answeredCount} remaining</span>
          </div>
        </div>

        {/* Question Card */}
        <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs border-border/50">
                Question {currentIndex + 1} of {totalQuestions}
              </Badge>
              {renderDifficultyBadge(currentQuestion?.difficulty || 'medium')}
              <Badge variant="outline" className="text-xs border-border/50">
                {currentQuestion?.points || 1} pts
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              {isQuestionAnswered(currentQuestion?.id || '') && (
                <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Answered
                </Badge>
              )}
            </div>
          </div>

          {/* Question Text */}
          <div className="mb-6">
            <h3 className="text-lg font-medium leading-relaxed">
              {currentQuestion?.question_text}
            </h3>
            {currentQuestion?.image_url && (
              <div className="mt-4 rounded-xl overflow-hidden border border-border/30 relative w-full h-64">
                <Image
                  src={currentQuestion.image_url}
                  alt="Question image"
                  fill
                  className="object-contain bg-muted/10"
                />
              </div>
            )}
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQuestion?.options.map((option) => {
              const isSelected = selectedOption === option.id;
              const isAnswered = isQuestionAnswered(currentQuestion.id);
              const isCorrect = isAnswered && option.id === answers[currentQuestion.id]?.selected_option_id;
              const isWrong = isAnswered && isSelected && option.id !== answers[currentQuestion.id]?.selected_option_id;

              return (
                <button
                  key={option.id}
                  onClick={() => handleSelectOption(option.id)}
                  disabled={isAnswered || isExpired || attempt?.status !== 'in_progress'}
                  className={cn(
                    "w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all",
                    isSelected && !isAnswered && "border-primary bg-primary/5 ring-2 ring-primary/20",
                    isCorrect && "border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/20",
                    isWrong && "border-rose-500 bg-rose-500/10 ring-2 ring-rose-500/20",
                    !isSelected && !isAnswered && "border-border/40 hover:border-primary/30 hover:bg-muted/10",
                    isAnswered && !isSelected && "opacity-60"
                  )}
                >
                  <span className={cn(
                    "flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-medium",
                    isSelected && !isAnswered && "bg-primary text-primary-foreground",
                    isCorrect && "bg-emerald-500 text-white",
                    isWrong && "bg-rose-500 text-white",
                    !isSelected && !isAnswered && "bg-muted/20 text-muted-foreground"
                  )}>
                    {option.option_key}
                  </span>
                  <span className="flex-1">{option.option_text}</span>
                  {isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0" />}
                  {isWrong && <XCircle className="h-5 w-5 text-rose-500 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-3 mt-4">
          <Button
            variant="outline"
            onClick={goToPreviousQuestion}
            disabled={currentIndex === 0}
            className="rounded-xl gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>

          <div className="flex items-center gap-1">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => goToQuestion(index)}
                className={cn(
                  "h-2.5 w-2.5 rounded-full transition-all",
                  index === currentIndex && "bg-primary w-6",
                  index !== currentIndex && isQuestionAnswered(questions[index].id) && "bg-emerald-500",
                  index !== currentIndex && !isQuestionAnswered(questions[index].id) && "bg-muted-foreground/30"
                )}
              />
            ))}
          </div>

          {currentIndex === totalQuestions - 1 ? (
            <Button
              onClick={() => setShowSubmitDialog(true)}
              disabled={!isComplete || isSubmitting || isExpired}
              className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-primary/30"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Finish
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={goToNextQuestion}
              className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-primary/30"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Question Navigator */}
        <div className="mt-6 p-4 bg-muted/10 rounded-xl border border-border/30">
          <div className="flex flex-wrap gap-2">
            {questions.map((q, index) => (
              <button
                key={q.id}
                onClick={() => goToQuestion(index)}
                className={cn(
                  "w-9 h-9 rounded-lg text-xs font-medium transition-all",
                  index === currentIndex && "bg-primary text-primary-foreground shadow-md",
                  index !== currentIndex && isQuestionAnswered(q.id) && "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20",
                  index !== currentIndex && !isQuestionAnswered(q.id) && "bg-muted/20 text-muted-foreground border border-border/30 hover:border-primary/30"
                )}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Submit Dialog */}
      <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <CheckCircle2 className="h-5 w-5 text-primary" />
              </div>
              Submit Assessment
            </DialogTitle>
            <DialogDescription>
              You&apos;re about to submit your assessment. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-muted-foreground">Answered</p>
                  <p className="font-bold">{answeredCount} / {totalQuestions}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Unanswered</p>
                  <p className="font-bold text-amber-500">{totalQuestions - answeredCount}</p>
                </div>
              </div>
            </div>
            {totalQuestions - answeredCount > 0 && (
              <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20 text-sm text-amber-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>You have {totalQuestions - answeredCount} unanswered question(s). You can still submit.</span>
              </div>
            )}
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 text-sm text-muted-foreground flex items-start gap-2.5">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
              <span>Once submitted, you&apos;ll receive your results immediately.</span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowSubmitDialog(false)} className="rounded-xl">
              Continue
            </Button>
            <Button
              onClick={handleSubmitAssessment}
              disabled={isSubmitting}
              className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/30"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Submit Assessment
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

function AssessmentAttemptSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-24 rounded-xl" />
            <Separator orientation="vertical" className="h-6" />
            <div>
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-32 mt-1" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-24 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-9 w-24 rounded-xl" />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Skeleton className="h-8 w-full mb-6" />
        <Skeleton className="h-[400px] rounded-2xl" />
        <div className="flex justify-between mt-4">
          <Skeleton className="h-10 w-24 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AssessmentAttemptPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Assessment attempt page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AssessmentAttemptContent />
    </ErrorBoundary>
  );
}