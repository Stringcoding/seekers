// src/app/(public)/academy/[course-slug]/exam/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Flag,
  HelpCircle,
  Award,
  Timer,
  Check,
  X,
  GraduationCap,
  Sparkles,
  Shield,
  Zap,
  Brain,
  Target,
  Trophy,
  Medal,
  Star,
  Crown,
  BarChart3,
  ListChecks,
  PlayCircle,
  PauseCircle,
  StopCircle,
  RefreshCw,
  Home,
  BookOpen,
  User,
  Settings,
  LogOut,
  Menu,
  ChevronDown,
  ChevronUp,
  Grid3X3,
  List,
  Filter,
  Search,
  Plus,
  Minus,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  Eye,
  EyeOff,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// UTILITY FUNCTIONS
// =============================================

function formatExamTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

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

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  completed_lessons: string[];
  enrolled_at: string;
  expires_at: string;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  level: string;
  category: string;
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface QuestionNavigatorProps {
  total: number;
  current: number;
  answered: Set<string>;
  flagged: Set<string>;
  onSelect: (index: number) => void;
}

function QuestionNavigator({ total, current, answered, flagged, onSelect }: QuestionNavigatorProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {Array.from({ length: total }, (_, i) => {
        const questionId = `q-${i}`;
        const isAnswered = answered.has(questionId);
        const isFlagged = flagged.has(questionId);
        const isCurrent = i === current;

        return (
          <button
            key={i}
            onClick={() => onSelect(i)}
            className={cn(
              'relative w-8 h-8 rounded-lg text-xs font-medium transition-all border-2',
              isCurrent && 'border-primary bg-primary/10',
              isAnswered && !isCurrent && !isFlagged && 'bg-emerald-500/20 border-emerald-500/30',
              isFlagged && !isCurrent && 'border-amber-500',
              !isAnswered && !isCurrent && !isFlagged && 'border-border/50 hover:border-primary/30'
            )}
          >
            {i + 1}
            {isFlagged && (
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-500" />
            )}
          </button>
        );
      })}
    </div>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function ExamPage() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const slug = params['course-slug'] as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [examStarted, setExamStarted] = useState(false);
  const [examCompleted, setExamCompleted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [passed, setPassed] = useState<boolean | null>(null);
  const [results, setResults] = useState<{ questionId: string; correct: boolean; selected: string }[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [showConfirmExit, setShowConfirmExit] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // ============================================
  // FETCH EXAM DATA
  // ============================================

  const fetchExamData = useCallback(async () => {
    if (!user) {
      router.push('/sign-in');
      return;
    }

    setIsLoading(true);

    try {
      // Fetch course
      const { data: courseData, error: courseError } = await supabase
        .from('academy_courses')
        .select('id, title, slug, level, category')
        .eq('slug', slug)
        .single();

      if (courseError) throw courseError;

      if (!courseData) {
        router.push('/academy');
        return;
      }

      setCourse(courseData);

      // Check enrollment
      const { data: enrollmentData, error: enrollmentError } = await supabase
        .from('academy_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .eq('course_id', courseData.id)
        .single();

      if (enrollmentError || !enrollmentData) {
        addError('Please enroll in this course to take the exam');
        router.push(`/academy/${slug}`);
        return;
      }

      if (enrollmentData.status === 'expired') {
        addError('Your enrollment has expired. Please re-enroll.');
        router.push(`/academy/${slug}`);
        return;
      }

      setEnrollment(enrollmentData);

      // Fetch exam
      const { data: examData, error: examError } = await supabase
        .from('academy_exams')
        .select('*')
        .eq('course_id', courseData.id)
        .single();

      if (examError) {
        addError('No exam found for this course');
        router.push(`/academy/${slug}`);
        return;
      }

      setExam(examData);

      // Fetch questions
      const { data: questionsData, error: questionsError } = await supabase
        .from('academy_exam_questions')
        .select('*')
        .eq('exam_id', examData.id)
        .order('order_number', { ascending: true });

      if (questionsError) throw questionsError;

      setQuestions(questionsData || []);

      // Check if there's an existing attempt
      const { data: existingAttempt, error: attemptError } = await supabase
        .from('academy_exam_attempts')
        .select('*')
        .eq('user_id', user.id)
        .eq('exam_id', examData.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existingAttempt) {
        setAttempt(existingAttempt);
        if (existingAttempt.completed_at) {
          // Already completed
          setExamCompleted(true);
          setShowResults(true);
          setScore(existingAttempt.score);
          setPassed(existingAttempt.passed);
          if (existingAttempt.answers) {
            setAnswers(existingAttempt.answers);
          }
        } else {
          // Resume exam
          setExamStarted(true);
          if (existingAttempt.answers) {
            setAnswers(existingAttempt.answers);
          }
          // Calculate remaining time
          const started = new Date(existingAttempt.started_at);
          const elapsed = Math.floor((Date.now() - started.getTime()) / 1000);
          const remaining = Math.max(0, ((examData.time_limit || 30) * 60) - elapsed);
          setTimeRemaining(remaining);
        }
      }

    } catch (error: any) {
      console.error('Error fetching exam data:', error);
      addError('Failed to load exam');
    } finally {
      setIsLoading(false);
    }
  }, [slug, user, supabase, addError, router]);

  useEffect(() => {
    if (user && slug) {
      fetchExamData();
    }
  }, [user, slug, fetchExamData]);

  // ============================================
  // TIMER
  // ============================================

  useEffect(() => {
    if (!examStarted || examCompleted) return;

    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examStarted, examCompleted]);

  // ============================================
  // FULLSCREEN
  // ============================================

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  // ============================================
  // START EXAM
  // ============================================

  const startExam = async () => {
    if (!exam || !user || !course) return;

    try {
      const { data, error } = await supabase
        .from('academy_exam_attempts')
        .insert({
          user_id: user.id,
          exam_id: exam.id,
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      setAttempt(data);
      setExamStarted(true);
      setTimeRemaining((exam.time_limit || 30) * 60);
      addInfo('Exam started! Good luck!');

      // Request fullscreen
      if (document.documentElement.requestFullscreen) {
        try {
          await document.documentElement.requestFullscreen();
        } catch {
          // User might have blocked fullscreen
        }
      }
    } catch (error: any) {
      console.error('Error starting exam:', error);
      addError('Failed to start exam');
    }
  };

  // ============================================
  // ANSWER SELECTION
  // ============================================

  const selectAnswer = (questionId: string, option: string) => {
    setAnswers(prev => {
      const newAnswers = { ...prev, [questionId]: option };
      return newAnswers;
    });
  };

  // ============================================
  // FLAG QUESTION
  // ============================================

  const toggleFlag = (questionId: string) => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  // ============================================
  // NAVIGATION
  // ============================================

  const goToQuestion = (index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentQuestionIndex(index);
    }
  };

  // ============================================
  // SUBMIT EXAM
  // ============================================

  const handleSubmitExam = async () => {
    if (!exam || !attempt || !questions.length) return;

    setIsSubmitting(true);

    try {
      // Calculate score
      let correctCount = 0;
      const resultsData: { questionId: string; correct: boolean; selected: string }[] = [];

      questions.forEach(q => {
        const selected = answers[q.id] || '';
        const correct = selected === q.correct_answer;
        if (correct) correctCount++;
        resultsData.push({
          questionId: q.id,
          correct,
          selected,
        });
      });

      const totalQuestions = questions.length;
      const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
      const passed = scorePercentage >= exam.passing_score;

      setScore(scorePercentage);
      setPassed(passed);
      setResults(resultsData);
      setShowResults(true);

      // Save results
      const { error } = await supabase
        .from('academy_exam_attempts')
        .update({
          answers: answers,
          score: scorePercentage,
          passed: passed,
          completed_at: new Date().toISOString(),
        })
        .eq('id', attempt.id);

      if (error) throw error;

      // If passed, update enrollment
      if (passed && enrollment) {
        await supabase
          .from('academy_enrollments')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            progress: 100,
          })
          .eq('id', enrollment.id);
      }

      setExamCompleted(true);
      addSuccess(passed ? '🎉 Congratulations! You passed the exam!' : 'You did not pass this time. Please review and try again.');

      // Exit fullscreen
      if (document.fullscreenElement) {
        document.exitFullscreen();
      }

    } catch (error: any) {
      console.error('Error submitting exam:', error);
      addError('Failed to submit exam');
    } finally {
      setIsSubmitting(false);
      setShowConfirmSubmit(false);
    }
  };

  // ============================================
  // EXIT EXAM
  // ============================================

  const handleExitExam = () => {
    if (examStarted && !examCompleted) {
      setShowConfirmExit(true);
    } else {
      router.push(`/academy/${slug}`);
    }
  };

  // ============================================
  // RETRY EXAM
  // ============================================

  const handleRetry = () => {
    setExamStarted(false);
    setShowResults(false);
    setAnswers({});
    setFlaggedQuestions(new Set());
    setCurrentQuestionIndex(0);
    setScore(null);
    setPassed(null);
    setResults([]);
    setExamCompleted(false);
    setAttempt(null);
    setTimeRemaining(0);
    fetchExamData();
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-64 w-full rounded-xl" />
          <div className="space-y-4 mt-6">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!exam || !questions.length) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md space-y-4">
          <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center mx-auto">
            <AlertCircle className="h-8 w-8 text-muted-foreground/60" />
          </div>
          <h2 className="text-xl font-bold">No Exam Available</h2>
          <p className="text-muted-foreground">This course doesn't have an exam configured yet.</p>
          <Link href={`/academy/${slug}`}>
            <Button className="mt-2 gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Course
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ============================================
  // RESULTS VIEW
  // ============================================

  if (showResults) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <Link
            href={`/academy/${slug}`}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Course
          </Link>

          <Card className="p-8 border-2 border-primary/20 shadow-xl">
            <div className="text-center space-y-6">
              {/* Result Icon */}
              <div className="flex justify-center">
                <div className={cn(
                  "w-24 h-24 rounded-full border-4 flex items-center justify-center",
                  passed 
                    ? "border-emerald-500 bg-emerald-500/10" 
                    : "border-rose-500 bg-rose-500/10"
                )}>
                  {passed ? (
                    <Trophy className="h-12 w-12 text-emerald-500" />
                  ) : (
                    <Target className="h-12 w-12 text-rose-500" />
                  )}
                </div>
              </div>

              <h1 className={cn(
                "text-3xl font-bold",
                passed ? "text-emerald-500" : "text-rose-500"
              )}>
                {passed ? '🎉 Congratulations!' : 'Keep Learning!'}
              </h1>

              <p className="text-muted-foreground">
                {passed 
                  ? 'You have successfully passed the exam! Your certificate is being prepared.'
                  : 'You didn\'t pass this time. Review the material and try again.'}
              </p>

              {/* Score Display */}
              <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto">
                <div className="bg-muted/20 rounded-xl p-4">
                  <p className="text-3xl font-bold">{score}%</p>
                  <p className="text-xs text-muted-foreground">Your Score</p>
                </div>
                <div className="bg-muted/20 rounded-xl p-4">
                  <p className="text-3xl font-bold">{exam.passing_score}%</p>
                  <p className="text-xs text-muted-foreground">Passing Score</p>
                </div>
                <div className="bg-muted/20 rounded-xl p-4">
                  <p className="text-3xl font-bold">{questions.length}</p>
                  <p className="text-xs text-muted-foreground">Questions</p>
                </div>
              </div>

              {/* Question Review */}
              <div className="text-left mt-6">
                <p className="text-sm font-semibold mb-4 flex items-center gap-2">
                  <ListChecks className="h-4 w-4" />
                  Review Your Answers
                </p>
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {questions.map((q, idx) => {
                    const result = results.find(r => r.questionId === q.id);
                    const selected = result?.selected || '';
                    const isCorrect = result?.correct || false;

                    return (
                      <div
                        key={q.id}
                        className={cn(
                          'p-4 rounded-xl border',
                          isCorrect 
                            ? 'border-emerald-500/30 bg-emerald-500/5' 
                            : 'border-rose-500/30 bg-rose-500/5'
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-sm font-medium text-muted-foreground mt-0.5">
                            {idx + 1}.
                          </span>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{q.question}</p>
                            <div className="mt-2 space-y-1">
                              {q.options.map((option, oi) => {
                                const isSelected = selected === option;
                                const isCorrectAnswer = option === q.correct_answer;

                                return (
                                  <div
                                    key={oi}
                                    className={cn(
                                      'text-xs p-2 rounded-lg border',
                                      isSelected && isCorrect && 'border-emerald-500 bg-emerald-500/10 text-emerald-600',
                                      isSelected && !isCorrect && 'border-rose-500 bg-rose-500/10 text-rose-600',
                                      !isSelected && isCorrectAnswer && 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600',
                                      !isSelected && !isCorrectAnswer && 'border-border/30 text-muted-foreground'
                                    )}
                                  >
                                    <span className="font-medium mr-2">{String.fromCharCode(65 + oi)}.</span>
                                    {option}
                                    {isSelected && isCorrect && <Check className="h-3 w-3 inline ml-2 text-emerald-500" />}
                                    {isSelected && !isCorrect && <X className="h-3 w-3 inline ml-2 text-rose-500" />}
                                    {!isSelected && isCorrectAnswer && (
                                      <CheckCircle2 className="h-3 w-3 inline ml-2 text-emerald-500" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          <div className="shrink-0 mt-0.5">
                            {isCorrect ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                            ) : (
                              <XCircle className="h-5 w-5 text-rose-500" />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-4 border-t">
                {!passed && (
                  <Button onClick={handleRetry} className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Retry Exam
                  </Button>
                )}
                <Link href={`/academy/${slug}`}>
                  <Button variant="outline" className="gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Course
                  </Button>
                </Link>
                {passed && (
                  <Link href="/dashboard/academy/certificates">
                    <Button variant="outline" className="gap-2">
                      <GraduationCap className="h-4 w-4" />
                      View Certificates
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // ============================================
  // EXAM IN PROGRESS
  // ============================================

  if (examStarted) {
    const currentQuestion = questions[currentQuestionIndex];
    const answeredCount = Object.keys(answers).length;
    const totalQuestions = questions.length;
    const isTimeLow = timeRemaining < 60;
    const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

    const answeredSet = new Set(Object.keys(answers));
    const flaggedSet = new Set(flaggedQuestions);

    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-xl border-b shadow-sm">
          <div className="container mx-auto px-4 py-3 max-w-4xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleExitExam}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span className="hidden sm:inline ml-1">Exit</span>
                </Button>
                <div className="hidden sm:block h-6 w-px bg-border" />
                <span className="text-sm font-medium hidden sm:block">{course?.title}</span>
              </div>

              <div className="flex items-center gap-3">
                {/* Timer */}
                <div className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border",
                  isTimeLow ? "border-rose-500/30 bg-rose-500/10" : "border-border/50"
                )}>
                  <Timer className={cn(
                    "h-4 w-4",
                    isTimeLow ? "text-rose-500 animate-pulse" : "text-amber-500"
                  )} />
                  <span className={cn(
                    "font-mono font-bold text-sm",
                    isTimeLow && "text-rose-500"
                  )}>
                    {formatExamTime(timeRemaining)}
                  </span>
                </div>

                {/* Progress Badge */}
                <Badge variant="secondary" className="text-xs">
                  {answeredCount}/{totalQuestions}
                </Badge>

                {/* Fullscreen Toggle */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={toggleFullscreen}
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-2">
              <Progress value={progress} className="h-1.5" />
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6 max-w-4xl">
          <div className="grid lg:grid-cols-4 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-3">
              <Card className="p-6">
                {/* Question Info */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-sm">
                      Question {currentQuestionIndex + 1} of {totalQuestions}
                    </Badge>
                    <button
                      onClick={() => toggleFlag(currentQuestion.id)}
                      className={cn(
                        'flex items-center gap-1.5 text-xs transition-colors',
                        flaggedQuestions.has(currentQuestion.id)
                          ? 'text-amber-500'
                          : 'text-muted-foreground hover:text-amber-500'
                      )}
                    >
                      <Flag className={cn(
                        'h-4 w-4',
                        flaggedQuestions.has(currentQuestion.id) && 'fill-amber-500'
                      )} />
                      {flaggedQuestions.has(currentQuestion.id) ? 'Flagged' : 'Flag'}
                    </button>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {answeredCount} answered
                  </span>
                </div>

                <Separator className="mb-4" />

                {/* Question */}
                <div className="space-y-6">
                  <p className="text-lg font-medium">{currentQuestion.question}</p>

                  <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => {
                      const isSelected = answers[currentQuestion.id] === option;
                      const letter = String.fromCharCode(65 + index);
                      return (
                        <button
                          key={index}
                          onClick={() => selectAnswer(currentQuestion.id, option)}
                          className={cn(
                            'w-full text-left p-4 rounded-xl border-2 transition-all group',
                            isSelected
                              ? 'border-primary bg-primary/5 shadow-sm'
                              : 'border-border/60 hover:border-primary/30 hover:bg-muted/30'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors flex-shrink-0",
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted/20 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                            )}>
                              {letter}
                            </div>
                            <span className="flex-1">{option}</span>
                            {isSelected && <Check className="h-5 w-5 text-primary" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => goToQuestion(currentQuestionIndex - 1)}
                    disabled={currentQuestionIndex === 0}
                    className="gap-2"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowConfirmSubmit(true)}
                      className="gap-2 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
                    >
                      <X className="h-4 w-4" />
                      Submit
                    </Button>
                    <Button
                      onClick={() => goToQuestion(currentQuestionIndex + 1)}
                      disabled={currentQuestionIndex === totalQuestions - 1}
                      className="gap-2"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card className="p-4 sticky top-24">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Question Navigator
                </p>
                <QuestionNavigator
                  total={totalQuestions}
                  current={currentQuestionIndex}
                  answered={answeredSet}
                  flagged={flaggedSet}
                  onSelect={goToQuestion}
                />

                <Separator className="my-4" />

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-primary/20 border-2 border-primary" />
                    <span className="text-muted-foreground">Current</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-emerald-500/30 border border-emerald-500/50" />
                    <span className="text-muted-foreground">Answered</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-amber-500/30 border-2 border-amber-500" />
                    <span className="text-muted-foreground">Flagged</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full border border-border/50" />
                    <span className="text-muted-foreground">Unanswered</span>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="space-y-1 text-xs text-muted-foreground">
                  <p>Answered: {answeredCount}/{totalQuestions}</p>
                  <p>Flagged: {flaggedQuestions.size}</p>
                  <p>Remaining: {totalQuestions - answeredCount}</p>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Confirm Submit Dialog */}
        <div className={cn(
          "fixed inset-0 z-50 flex items-center justify-center bg-black/50 transition-opacity",
          showConfirmSubmit ? "opacity-100" : "opacity-0 pointer-events-none"
        )}>
          <Card className="max-w-md w-full mx-4 p-6">
            <div className="text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto">
                <AlertTriangle className="h-6 w-6 text-amber-500" />
              </div>
              <h3 className="text-lg font-bold">Submit Exam?</h3>
              <p className="text-sm text-muted-foreground">
                You have answered {answeredCount} out of {totalQuestions} questions.
                {totalQuestions - answeredCount > 0 && (
                  <span className="block text-amber-500 mt-1">
                    ⚠️ {totalQuestions - answeredCount} questions unanswered
                  </span>
                )}
                This action cannot be undone.
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmSubmit(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitExam}
                  disabled={isSubmitting}
                  className="flex-1 gap-2"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  Submit
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Confirm Exit Dialog */}
        <div className={cn(
          "fixed inset-0 z-50 flex items-center justify-center bg-black/50 transition-opacity",
          showConfirmExit ? "opacity-100" : "opacity-0 pointer-events-none"
        )}>
          <Card className="max-w-md w-full mx-4 p-6">
            <div className="text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto">
                <AlertCircle className="h-6 w-6 text-rose-500" />
              </div>
              <h3 className="text-lg font-bold">Exit Exam?</h3>
              <p className="text-sm text-muted-foreground">
                You have answered {answeredCount} out of {totalQuestions} questions.
                Your progress will be saved, but the timer will continue.
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmExit(false)}
                  className="flex-1"
                >
                  Continue Exam
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setShowConfirmExit(false);
                    router.push(`/academy/${slug}`);
                  }}
                  className="flex-1"
                >
                  Exit
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // ============================================
  // EXAM START SCREEN
  // ============================================

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <Link
          href={`/academy/${slug}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to Course
        </Link>

        <Card className="p-8 border-2 border-primary/20 shadow-xl">
          <div className="text-center space-y-6">
            {/* Icon */}
            <div className="flex justify-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border-2 border-primary/30 flex items-center justify-center">
                <Brain className="h-12 w-12 text-primary" />
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-bold">{exam.title}</h1>
              {exam.description && (
                <p className="text-muted-foreground text-sm mt-2">{exam.description}</p>
              )}
              {course && (
                <Badge variant="outline" className="mt-2">
                  {course.level} • {course.category}
                </Badge>
              )}
            </div>

            <Separator />

            {/* Exam Details */}
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="bg-muted/20 rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Questions</p>
                <p className="text-2xl font-bold">{exam.questions_count}</p>
              </div>
              <div className="bg-muted/20 rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Time Limit</p>
                <p className="text-2xl font-bold">{exam.time_limit || 30}m</p>
              </div>
              <div className="bg-muted/20 rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Passing Score</p>
                <p className="text-2xl font-bold">{exam.passing_score}%</p>
              </div>
            </div>

            {/* Warning */}
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div className="text-left text-sm">
                  <p className="font-medium text-amber-600 dark:text-amber-400">Important</p>
                  <ul className="text-xs text-amber-600/80 dark:text-amber-400/80 space-y-0.5 mt-1">
                    <li>• Once started, the timer cannot be paused</li>
                    <li>• You must complete the exam in one sitting</li>
                    <li>• {exam.passing_score}% required to pass</li>
                    <li>• Fullscreen is recommended for focus</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button
              size="lg"
              onClick={startExam}
              className="w-full gap-2 shadow-lg shadow-primary/20"
            >
              <PlayCircle className="h-5 w-5" />
              Start Exam
            </Button>

            <p className="text-xs text-muted-foreground">
              Good luck! Take your time and read each question carefully.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}