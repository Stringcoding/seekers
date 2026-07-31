'use client';

import { useState, useEffect, useCallback } from 'react';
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface Exam {
  id: string;
  title: string;
  description: string | null;
  passing_score: number;
  time_limit: number;
  questions_count: number;
}

interface Question {
  id: string;
  question: string;
  options: string[];
  correct_answer: string;
  order_number: number;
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
}

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  completed_lessons: string[];
}

// =============================================
// COMPONENT
// =============================================

export default function ExamPage() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const slug = params['course-slug'] as string;

  const [course, setCourse] = useState<{ id: string; title: string; slug: string } | null>(null);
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
        .select('id, title, slug')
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

      // Check if exam already passed
      const { data: existingAttempt, error: attemptError } = await supabase
        .from('academy_exam_attempts')
        .select('*')
        .eq('user_id', user.id)
        .eq('exam_id', exam?.id || '')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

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
      if (existingAttempt) {
        setAttempt(existingAttempt);
        if (existingAttempt.completed_at) {
          // Already completed
          setExamCompleted(true);
          setShowResults(true);
          setScore(existingAttempt.score);
          setPassed(existingAttempt.passed);
          // Parse answers if available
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
          const remaining = Math.max(0, examData.time_limit * 60 - elapsed);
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

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examStarted, examCompleted]);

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
      setTimeRemaining(exam.time_limit * 60);
      addInfo('Exam started! Good luck!');
    } catch (error: any) {
      console.error('Error starting exam:', error);
      addError('Failed to start exam');
    }
  };

  // ============================================
  // ANSWER SELECTION
  // ============================================

  const selectAnswer = (questionId: string, option: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: option }));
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
        const selected = answers[q.id];
        const correct = selected === q.correct_answer;
        if (correct) correctCount++;
        resultsData.push({
          questionId: q.id,
          correct,
          selected: selected || '',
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
      if (passed) {
        await supabase
          .from('academy_enrollments')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            progress: 100,
          })
          .eq('id', enrollment!.id);
      }

      setExamCompleted(true);
      addSuccess(passed ? '🎉 Congratulations! You passed the exam!' : 'You did not pass this time. Please review and try again.');

    } catch (error: any) {
      console.error('Error submitting exam:', error);
      addError('Failed to submit exam');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // FORMAT TIME
  // ============================================

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold">No Exam Available</h2>
          <p className="text-muted-foreground mt-2">This course doesn't have an exam yet.</p>
          <Link href={`/academy/${slug}`}>
            <Button className="mt-4">Back to Course</Button>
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

          <Card className="p-8 border-2 border-primary/20">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                {passed ? (
                  <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-4 border-emerald-500 flex items-center justify-center">
                    <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-full bg-rose-500/10 border-4 border-rose-500 flex items-center justify-center">
                    <XCircle className="h-10 w-10 text-rose-500" />
                  </div>
                )}
              </div>

              <h1 className="text-3xl font-bold">
                {passed ? '🎉 You Passed!' : 'Not Quite There'}
              </h1>

              <div className="flex items-center justify-center gap-4">
                <div className="text-center">
                  <p className="text-4xl font-bold">{score}%</p>
                  <p className="text-xs text-muted-foreground">Your Score</p>
                </div>
                <div className="w-px h-12 bg-border" />
                <div className="text-center">
                  <p className="text-4xl font-bold">{exam.passing_score}%</p>
                  <p className="text-xs text-muted-foreground">Passing Score</p>
                </div>
              </div>

              {passed ? (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4">
                  <p className="text-sm text-emerald-600 dark:text-emerald-400">
                    Congratulations! You've successfully passed the exam. Your certificate is being prepared.
                  </p>
                </div>
              ) : (
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-4">
                  <p className="text-sm text-rose-600 dark:text-rose-400">
                    You need {exam.passing_score}% to pass. Review the course material and try again.
                  </p>
                </div>
              )}

              {/* Question Review */}
              <div className="mt-6 text-left">
                <p className="text-sm font-semibold mb-4">Review Your Answers</p>
                <div className="space-y-3">
                  {questions.map((q, idx) => {
                    const result = results.find(r => r.questionId === q.id);
                    const selected = result?.selected || '';
                    const isCorrect = result?.correct || false;

                    return (
                      <div
                        key={q.id}
                        className={cn(
                          'p-4 rounded-lg border',
                          isCorrect ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5'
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

              <div className="flex flex-wrap gap-3 pt-4 border-t">
                {!passed && (
                  <Button onClick={() => {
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
                    fetchExamData();
                  }}>
                    Retry Exam
                  </Button>
                )}
                <Link href={`/academy/${slug}`}>
                  <Button variant="outline">Back to Course</Button>
                </Link>
                {passed && (
                  <Link href={`/dashboard/academy/certificates`}>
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

    return (
      <div className="min-h-screen bg-background">
        <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b">
          <div className="container mx-auto px-4 py-3 max-w-4xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link
                  href={`/academy/${slug}`}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Exit Exam
                </Link>
                <div className="h-6 w-px bg-border" />
                <span className="text-sm font-medium">{course?.title}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Timer className="h-4 w-4 text-amber-500" />
                  <span className={cn(
                    'font-mono font-bold',
                    timeRemaining < 60 ? 'text-rose-500' : 'text-foreground'
                  )}>
                    {formatTime(timeRemaining)}
                  </span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {answeredCount}/{totalQuestions}
                </Badge>
              </div>
            </div>
            <Progress value={(answeredCount / totalQuestions) * 100} className="mt-2" />
          </div>
        </div>

        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <Card className="p-6">
            {/* Question Header */}
            <div className="flex items-center justify-between mb-6">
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
              <div className="flex items-center gap-2">
                {Array.from({ length: totalQuestions }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => goToQuestion(i)}
                    className={cn(
                      'w-6 h-6 rounded-full text-xs font-medium transition-all',
                      i === currentQuestionIndex && 'bg-primary text-primary-foreground',
                      answers[questions[i]?.id] && i !== currentQuestionIndex && 'bg-emerald-500/20 text-emerald-600',
                      flaggedQuestions.has(questions[i]?.id) && 'border-2 border-amber-500'
                    )}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Question */}
            <div className="space-y-6">
              <p className="text-lg font-medium">{currentQuestion.question}</p>

              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = answers[currentQuestion.id] === option;
                  return (
                    <button
                      key={index}
                      onClick={() => selectAnswer(currentQuestion.id, option)}
                      className={cn(
                        'w-full text-left p-4 rounded-lg border transition-all',
                        isSelected
                          ? 'border-primary bg-primary/5'
                          : 'border-border/60 hover:border-primary/30 hover:bg-muted/30'
                      )}
                    >
                      <span className="font-medium mr-3">{String.fromCharCode(65 + index)}.</span>
                      {option}
                      {isSelected && <Check className="h-4 w-4 float-right text-primary" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => goToQuestion(currentQuestionIndex - 1)}
                disabled={currentQuestionIndex === 0}
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={handleSubmitExam}
                  disabled={isSubmitting}
                  className="gap-2 text-rose-500 hover:text-rose-600"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}
                  Submit Exam
                </Button>
                <Button
                  onClick={() => goToQuestion(currentQuestionIndex + 1)}
                  disabled={currentQuestionIndex === totalQuestions - 1}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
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

        <Card className="p-8 border-2 border-primary/20">
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center">
                <HelpCircle className="h-10 w-10 text-primary" />
              </div>
            </div>

            <div>
              <h1 className="text-2xl font-bold">{exam.title}</h1>
              {exam.description && (
                <p className="text-muted-foreground text-sm mt-2">{exam.description}</p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="bg-muted/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Questions</p>
                <p className="font-bold">{exam.questions_count}</p>
              </div>
              <div className="bg-muted/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Time Limit</p>
                <p className="font-bold">{exam.time_limit} min</p>
              </div>
              <div className="bg-muted/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Passing Score</p>
                <p className="font-bold">{exam.passing_score}%</p>
              </div>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
              <p className="text-sm text-amber-600 dark:text-amber-400">
                ⚠️ Once you start the exam, the timer will begin. You cannot pause or restart.
              </p>
            </div>

            <Button
              size="lg"
              onClick={startExam}
              className="w-full gap-2"
            >
              <Clock className="h-5 w-5" />
              Start Exam
            </Button>

            <p className="text-xs text-muted-foreground">
              You must complete the exam in one sitting. Good luck!
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}