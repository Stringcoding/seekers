'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Brain,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Clock,
  BookOpen,
  Award,
  Users,
  Star,
  Target,
  Zap,
  Flame,
  ArrowRight,
  FileText,
  Play,
  Lock,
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
  FileCheck,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock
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

interface Course {
  id: string;
  title: string;
  slug: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  is_free: boolean;
  category: string | null;
}

interface Question {
  id: string;
  question_text: string;
  question_type: 'multiple_choice' | 'true_false' | 'image_based';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  points: number;
  explanation: string | null;
  image_url: string | null;
  options: {
    id: string;
    option_key: string;
    option_text: string;
    display_order: number;
  }[];
}

interface PracticeSession {
  id: string;
  user_id: string;
  course_id: string;
  module_id: string | null;
  question_count: number;
  correct_count: number;
  incorrect_count: number;
  skipped_count: number;
  score: number;
  started_at: string;
  completed_at: string | null;
}

interface PracticeAnswer {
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

const QUESTION_TYPES = [
  { value: 'all', label: 'All Types' },
  { value: 'multiple_choice', label: 'Multiple Choice' },
  { value: 'true_false', label: 'True / False' },
  { value: 'image_based', label: 'Image Based' },
];

const QUESTION_COUNTS = [5, 10, 15, 20, 25, 30];

// =============================================
// UTILITY FUNCTIONS
// =============================================

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const getDifficultyLabel = (difficulty: string) => {
  return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG]?.label || difficulty;
};

const getDifficultyEmoji = (difficulty: string) => {
  return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG]?.emoji || '📚';
};

const getDifficultyColor = (difficulty: string) => {
  return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG]?.color || 'bg-muted/10 text-muted-foreground border-border/20';
};

// =============================================
// MAIN COMPONENT
// =============================================

function PracticeContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();
  const courseSlug = params?.courseSlug as string;

  // State
  const [course, setCourse] = useState<Course | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState<Record<string, PracticeAnswer>>({});
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedType, setSelectedType] = useState('all');
  const [questionCount, setQuestionCount] = useState(10);
  const [startTime] = useState(Date.now());

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchPracticeData = useCallback(async () => {
    if (!courseSlug) return;
    setIsLoading(true);

    try {
      // 1. Fetch course
      const { data: courseData, error: courseError } = await supabase
        .from('academy_courses')
        .select('id, title, slug, difficulty, is_free, category')
        .eq('slug', courseSlug)
        .eq('status', 'published')
        .single();

      if (courseError || !courseData) {
        addError('Course not found');
        router.push('/academy/courses');
        return;
      }
      setCourse(courseData);

      // 2. Fetch practice questions
      let query = supabase
        .from('academy_exam_questions')
        .select(`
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
        `)
        .eq('course_id', courseData.id)
        .eq('status', 'published');

      // Filter by type
      if (selectedType !== 'all') {
        query = query.eq('question_type', selectedType);
      }

      const { data: questionsData, error: questionsError } = await query
        .order('created_at', { ascending: false });

      if (questionsError) throw questionsError;

      // Shuffle and limit questions
      const shuffled = shuffleArray(questionsData || []);
      const selectedQuestions = shuffled.slice(0, Math.min(questionCount, shuffled.length));

      // Format questions
      const formattedQuestions = selectedQuestions.map((q: any) => ({
        ...q,
        options: q.academy_question_options || [],
      }));

      setQuestions(formattedQuestions);

      // 3. Create practice session
      if (user && formattedQuestions.length > 0) {
        const { data: sessionData, error: sessionError } = await supabase
          .from('academy_practice_sessions')
          .insert({
            user_id: user.id,
            course_id: courseData.id,
            question_count: formattedQuestions.length,
            started_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (!sessionError && sessionData) {
          setSession(sessionData);
        }
      }

    } catch (error: any) {
      console.error('Error fetching practice data:', error);
      addError('Failed to load practice questions');
    } finally {
      setIsLoading(false);
    }
  }, [courseSlug, supabase, addError, router, user, selectedType, questionCount]);

  useEffect(() => {
    fetchPracticeData();
  }, [fetchPracticeData]);

  // ============================================
  // HELPERS
  // ============================================

  const shuffleArray = (array: any[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const getCurrentQuestion = () => {
    return questions[currentIndex] || null;
  };

  const getProgress = () => {
    const answered = Object.keys(answers).length;
    return Math.round((answered / questions.length) * 100);
  };

  const getCorrectCount = () => {
    return Object.values(answers).filter(a => a.is_correct === true).length;
  };

  const getIncorrectCount = () => {
    return Object.values(answers).filter(a => a.is_correct === false).length;
  };

  const getSkippedCount = () => {
    return Object.values(answers).filter(a => a.selected_option_id === null).length;
  };

  const getScore = () => {
    const correct = getCorrectCount();
    const total = questions.length;
    return total > 0 ? Math.round((correct / total) * 100) : 0;
  };

  // ============================================
  // ANSWER HANDLING
  // ============================================

  const handleSelectOption = (optionId: string) => {
    if (isAnswered) return;
    setSelectedOption(optionId);
  };

  const handleSubmitAnswer = async () => {
    if (!selectedOption || isAnswered) return;

    const question = getCurrentQuestion();
    if (!question) return;

    setIsAnswered(true);
    setShowExplanation(true);

    // Check if correct
    const { data: correctAnswer } = await supabase
      .from('academy_question_answers')
      .select('correct_option_id')
      .eq('question_id', question.id)
      .single();

    const isCorrect = correctAnswer?.correct_option_id === selectedOption;

    // Save answer
    const answerData: PracticeAnswer = {
      question_id: question.id,
      selected_option_id: selectedOption,
      is_correct: isCorrect,
      answered_at: new Date().toISOString(),
    };

    setAnswers(prev => ({ ...prev, [question.id]: answerData }));

    // Update session stats
    if (session) {
      const updates: any = {};
      if (isCorrect) {
        updates.correct_count = (session.correct_count || 0) + 1;
      } else {
        updates.incorrect_count = (session.incorrect_count || 0) + 1;
      }
      
      await supabase
        .from('academy_practice_sessions')
        .update(updates)
        .eq('id', session.id);

      setSession(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const handleSkipQuestion = async () => {
    const question = getCurrentQuestion();
    if (!question) return;

    const answerData: PracticeAnswer = {
      question_id: question.id,
      selected_option_id: null,
      is_correct: null,
      answered_at: new Date().toISOString(),
    };

    setAnswers(prev => ({ ...prev, [question.id]: answerData }));

    if (session) {
      await supabase
        .from('academy_practice_sessions')
        .update({
          skipped_count: (session.skipped_count || 0) + 1,
        })
        .eq('id', session.id);
    }

    goToNextQuestion();
  };

  const goToNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowExplanation(false);
    } else {
      // All questions answered
      handleFinishPractice();
    }
  };

  const goToPreviousQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      const question = questions[currentIndex - 1];
      const prevAnswer = answers[question?.id];
      setSelectedOption(prevAnswer?.selected_option_id || null);
      setIsAnswered(!!prevAnswer);
      setShowExplanation(!!prevAnswer);
    }
  };

  // ============================================
  // FINISH PRACTICE
  // ============================================

  const handleFinishPractice = async () => {
    setIsSubmitting(true);

    try {
      // Update session
      if (session) {
        const score = getScore();
        await supabase
          .from('academy_practice_sessions')
          .update({
            completed_at: new Date().toISOString(),
            score: score,
          })
          .eq('id', session.id);

        setSession(prev => prev ? { ...prev, completed_at: new Date().toISOString(), score } : null);
      }

      setShowResults(true);

    } catch (error: any) {
      console.error('Error finishing practice:', error);
      addError('Failed to save practice results');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    setShowResults(false);
    setCurrentIndex(0);
    setAnswers({});
    setSelectedOption(null);
    setIsAnswered(false);
    setShowExplanation(false);
    fetchPracticeData();
  };

  const handleViewCourse = () => {
    router.push(`/academy/courses/${courseSlug}`);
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

  const renderQuestionType = (type: string) => {
    const types: Record<string, { label: string; emoji: string }> = {
      multiple_choice: { label: 'Multiple Choice', emoji: '📝' },
      true_false: { label: 'True / False', emoji: '✅' },
      image_based: { label: 'Image Based', emoji: '🖼️' },
    };
    const config = types[type] || { label: type, emoji: '📝' };
    return (
      <Badge variant="outline" className="text-[10px] border-border/50">
        {config.emoji} {config.label}
      </Badge>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <PracticeSkeleton />;
  }

  if (!course || questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Brain className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">No Practice Questions</h2>
          <p className="text-muted-foreground max-w-sm">
            There are no practice questions available for this course yet.
          </p>
          <Button onClick={() => router.push(`/academy/courses/${courseSlug}`)} className="rounded-xl">
            Back to Course
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // RESULTS VIEW
  // ============================================

  if (showResults) {
    const correct = getCorrectCount();
    const incorrect = getIncorrectCount();
    const skipped = getSkippedCount();
    const total = questions.length;
    const score = getScore();

    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className={cn(
                "h-24 w-24 rounded-full flex items-center justify-center text-4xl",
                score >= 70
                  ? "bg-emerald-500/10 border-4 border-emerald-500/30"
                  : "bg-amber-500/10 border-4 border-amber-500/30"
              )}>
                {score >= 70 ? '🎉' : '📚'}
              </div>
            </div>

            <h1 className="text-3xl font-bold">Practice Complete!</h1>
            
            <div className="flex justify-center gap-4">
              <Badge className={cn(
                "text-lg px-6 py-2 font-bold border-0",
                score >= 70
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-500 border-amber-500/20"
              )}>
                {score}%
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                <p className="text-2xl font-bold text-emerald-500">{correct}</p>
                <p className="text-xs text-muted-foreground">Correct</p>
              </Card>
              <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                <p className="text-2xl font-bold text-rose-500">{incorrect}</p>
                <p className="text-xs text-muted-foreground">Incorrect</p>
              </Card>
              <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                <p className="text-2xl font-bold text-muted-foreground">{skipped}</p>
                <p className="text-xs text-muted-foreground">Skipped</p>
              </Card>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Button onClick={handleRetry} className="rounded-xl gap-2">
                <RefreshCw className="h-4 w-4" />
                Practice Again
              </Button>
              <Button variant="outline" onClick={handleViewCourse} className="rounded-xl gap-2">
                <BookOpen className="h-4 w-4" />
                Back to Course
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN PRACTICE VIEW
  // ============================================

  const currentQuestion = getCurrentQuestion();
  const progress = getProgress();
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions.length;

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
          <div className="flex items-center gap-3 min-w-0">
            <Link href={`/academy/courses/${courseSlug}`}>
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Exit</span>
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">Practice Mode</p>
              <p className="text-xs text-muted-foreground truncate">{course.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs border-border/40">
              <Brain className="h-3 w-3 mr-1" />
              {answeredCount}/{totalQuestions}
            </Badge>
            <Badge variant="outline" className="text-xs border-border/40">
              <Clock className="h-3 w-3 mr-1" />
              {Math.floor((Date.now() - startTime) / 60000)}m
            </Badge>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-3xl">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-1.5">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs border-border/50">
                Question {currentIndex + 1} of {totalQuestions}
              </Badge>
              {renderQuestionType(currentQuestion?.question_type || '')}
            </div>
            <div className="flex items-center gap-2">
              {renderDifficultyBadge(currentQuestion?.difficulty || 'medium')}
              <Badge variant="outline" className="text-xs border-border/50">
                {currentQuestion?.points || 1} pts
              </Badge>
            </div>
          </div>

          {/* Question Text */}
          <div className="mb-6">
            <h3 className="text-lg font-medium leading-relaxed">
              {currentQuestion?.question_text}
            </h3>
            {currentQuestion?.image_url && (
              <div className="mt-4 rounded-xl overflow-hidden border border-border/30">
                <img
                  src={currentQuestion.image_url}
                  alt="Question image"
                  className="w-full max-h-64 object-contain bg-muted/10"
                />
              </div>
            )}
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQuestion?.options.map((option) => {
              const isSelected = selectedOption === option.id;
              const isCorrect = isAnswered && option.id === correctAnswerId;
              const isWrong = isAnswered && isSelected && option.id !== correctAnswerId;

              return (
                <button
                  key={option.id}
                  onClick={() => handleSelectOption(option.id)}
                  disabled={isAnswered}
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

        {/* Explanation */}
        {showExplanation && currentQuestion?.explanation && (
          <Card className="mt-4 p-4 bg-primary/5 border-primary/20 rounded-2xl">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-primary">Explanation</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {currentQuestion.explanation}
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Actions */}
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

          <div className="flex items-center gap-2">
            {!isAnswered && (
              <Button
                variant="outline"
                onClick={handleSkipQuestion}
                className="rounded-xl text-muted-foreground"
              >
                Skip
              </Button>
            )}
            {isAnswered ? (
              <Button
                onClick={goToNextQuestion}
                className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-primary/30"
              >
                {currentIndex === totalQuestions - 1 ? 'Finish' : 'Next'}
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmitAnswer}
                disabled={!selectedOption}
                className="rounded-xl gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-emerald-500/30"
              >
                <CheckCircle2 className="h-4 w-4" />
                Submit Answer
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// SKELETON
// =============================================

function PracticeSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-24 rounded-xl" />
            <Separator orientation="vertical" className="h-6" />
            <div>
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24 mt-1" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-3xl">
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

export default function PracticePage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Practice page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <PracticeContent />
    </ErrorBoundary>
  );
}