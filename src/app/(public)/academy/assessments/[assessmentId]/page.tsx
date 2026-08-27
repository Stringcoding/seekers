// src/app/(public)/academy/assessments/[assessmentId]/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Target,
  Users,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ArrowRight,
  Award,
  Brain,
  Trophy,
  GraduationCap,
  Sparkles,
  Lock,
  Crown,
  FileText,
  Share2,
  Check,
  Copy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

const supabase = createClient();

interface AssessmentDetail {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  assessment_type: 'practice' | 'course' | 'professional' | 'certification';
  question_count: number;
  duration_minutes: number;
  passing_percentage: number;
  max_attempts: number;
  is_paid: boolean;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  course_id: string | null;
  course_title?: string;
  course_slug?: string;
}

interface UserAttempt {
  id: string;
  attempt_number: number;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded';
  started_at: string;
  submitted_at: string | null;
  result?: {
    percentage: number;
    passed: boolean;
  };
}

const TYPE_CONFIG = {
  practice: {
    label: 'Practice',
    icon: Brain,
    color: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    description: 'Build confidence before the real assessment.'
  },
  course: {
    label: 'Course Assessment',
    icon: BookOpen,
    color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    description: 'Complete your learning journey.'
  },
  professional: {
    label: 'Professional',
    icon: Trophy,
    color: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    description: 'Validate practical AI skills.'
  },
  certification: {
    label: 'Certification',
    icon: GraduationCap,
    color: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    description: 'Earn an official credential.'
  },
};

function AssessmentDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const assessmentId = params?.assessmentId as string;

  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [userAttempt, setUserAttempt] = useState<UserAttempt | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchAssessment = useCallback(async () => {
    if (!assessmentId) return;

    setIsLoading(true);

    try {
      // Get assessment with course info
      const { data, error } = await supabase
        .from('academy_exams')
        .select(`
          *,
          academy_courses!course_id (id, title, slug)
        `)
        .eq('id', assessmentId)
        .single();

      if (error || !data) {
        addError('Assessment not found');
        router.push('/academy/assessments');
        return;
      }

      setAssessment({
        ...data,
        course_title: data.academy_courses?.title || null,
        course_slug: data.academy_courses?.slug || null,
      });

      // Check for existing attempt
      if (user) {
        const { data: attemptData, error: attemptError } = await supabase
          .from('academy_exam_attempts')
          .select(`
            *,
            academy_assessment_results!left (
              percentage,
              passed
            )
          `)
          .eq('exam_id', assessmentId)
          .eq('user_id', user.id)
          .eq('status', 'in_progress')
          .maybeSingle();

        if (!attemptError && attemptData) {
          const result = attemptData.academy_assessment_results?.[0];
          setUserAttempt({
            ...attemptData,
            result: result ? {
              percentage: Number(result.percentage || 0),
              passed: Boolean(result.passed),
            } : undefined,
          });
        }
      }

    } catch (error) {
      console.error('Error fetching assessment:', error);
      addError('Failed to load assessment');
    } finally {
      setIsLoading(false);
    }
  }, [assessmentId, addError, router, user]);

  useEffect(() => {
    void fetchAssessment();
  }, [fetchAssessment]);

  const startAssessment = async () => {
    if (!user) {
      addError('Please sign in to start this assessment');
      router.push(`/sign-in?redirect=/academy/assessments/${assessmentId}`);
      return;
    }

    if (!assessment) return;

    setIsStarting(true);

    try {
      // Check if user has reached max attempts
      const { count, error: countError } = await supabase
        .from('academy_exam_attempts')
        .select('*', { count: 'exact', head: true })
        .eq('exam_id', assessment.id)
        .eq('user_id', user.id);

      if (countError) throw countError;

      if ((count || 0) >= assessment.max_attempts && assessment.max_attempts > 0) {
        addError(`You've reached the maximum of ${assessment.max_attempts} attempts`);
        return;
      }

      // Create new attempt
      const { data, error } = await supabase
        .from('academy_exam_attempts')
        .insert({
          exam_id: assessment.id,
          user_id: user.id,
          attempt_number: (count || 0) + 1,
          status: 'in_progress',
          started_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (error) throw error;

      addSuccess('Assessment started! Good luck!');
      router.push(`/academy/assessments/${assessment.id}/attempt/${data.id}`);

    } catch (error) {
      console.error('Error starting assessment:', error);
      addError('Failed to start assessment');
    } finally {
      setIsStarting(false);
    }
  };

  const continueAssessment = () => {
    if (!userAttempt || !assessment) return;
    router.push(`/academy/assessments/${assessment.id}/attempt/${userAttempt.id}`);
  };

  const viewResults = () => {
    if (!userAttempt || !assessment) return;
    router.push(`/dashboard/academy/results/${userAttempt.id}`);
  };

  const copyLink = async () => {
    if (!assessment) return;
    const url = `${window.location.origin}/academy/assessments/${assessment.slug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    addSuccess('Link copied!');
    setTimeout(() => setCopied(false), 3000);
  };

  if (isLoading) {
    return <AssessmentDetailSkeleton />;
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="mx-auto mb-6 h-20 w-20 rounded-3xl border bg-muted/20 flex items-center justify-center">
            <AlertTriangle className="h-9 w-9 text-muted-foreground/50" />
          </div>
          <h1 className="text-2xl font-bold">Assessment Not Found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The assessment you're looking for doesn't exist or has been removed.
          </p>
          <Button className="mt-6 rounded-xl" onClick={() => router.push('/academy/assessments')}>
            Back to Assessments
          </Button>
        </div>
      </div>
    );
  }

  const typeConfig = TYPE_CONFIG[assessment.assessment_type] || TYPE_CONFIG.practice;
  const TypeIcon = typeConfig.icon;
  const isPaid = assessment.is_paid && assessment.price > 0;

  return (
    <div className="min-h-screen bg-background px-4 py-6">
      <div className="mx-auto max-w-4xl">
        {/* Back button */}
        <Link href="/academy/assessments">
          <Button variant="ghost" className="gap-2 rounded-xl mb-4">
            <ArrowLeft className="h-4 w-4" />
            All Assessments
          </Button>
        </Link>

        {/* Main Card */}
        <Card className="overflow-hidden rounded-3xl border-border/40 bg-card/80 shadow-xl backdrop-blur-xl">
          {/* Top accent bar */}
          <div className={cn('h-2 w-full', typeConfig.color)} />

          <div className="p-6 sm:p-8">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={cn(
                  'flex h-14 w-14 items-center justify-center rounded-2xl border',
                  typeConfig.color
                )}>
                  <TypeIcon className="h-7 w-7" />
                </div>
                <div>
                  <Badge className={cn('rounded-full border', typeConfig.color)}>
                    {typeConfig.label}
                  </Badge>
                  {isPaid && (
                    <Badge className="ml-2 rounded-full border-0 bg-amber-500/10 text-amber-600">
                      <Crown className="mr-1 h-3 w-3" />
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: assessment.currency || 'USD',
                        minimumFractionDigits: 0,
                      }).format(assessment.price)}
                    </Badge>
                  )}
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={copyLink} className="rounded-xl">
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>

            {/* Title & Description */}
            <h1 className="mt-6 text-3xl font-bold tracking-tight">{assessment.title}</h1>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              {assessment.description || typeConfig.description}
            </p>

            {assessment.course_title && (
              <Link href={`/academy/courses/${assessment.course_slug}`} className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline">
                <BookOpen className="h-4 w-4" />
                Part of: {assessment.course_title}
              </Link>
            )}

            <Separator className="my-6" />

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="text-center">
                <p className="text-2xl font-bold">{assessment.question_count}</p>
                <p className="text-xs text-muted-foreground">Questions</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{assessment.duration_minutes}m</p>
                <p className="text-xs text-muted-foreground">Duration</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{assessment.passing_percentage}%</p>
                <p className="text-xs text-muted-foreground">Passing Score</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{assessment.max_attempts || '∞'}</p>
                <p className="text-xs text-muted-foreground">Max Attempts</p>
              </div>
            </div>

            {/* User Progress */}
            {userAttempt && (
              <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-emerald-500" />
                    <span className="font-semibold">Attempt #{userAttempt.attempt_number}</span>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                    {userAttempt.status === 'in_progress' ? 'In Progress' : 'Completed'}
                  </Badge>
                </div>
                {userAttempt.result && (
                  <div className="mt-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Score</span>
                      <span className={cn(
                        'font-bold',
                        userAttempt.result.passed ? 'text-emerald-500' : 'text-amber-500'
                      )}>
                        {userAttempt.result.percentage}%
                      </span>
                    </div>
                    <Progress value={userAttempt.result.percentage} className="h-2 mt-1" />
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {userAttempt && userAttempt.status === 'in_progress' ? (
                <>
                  <Button onClick={continueAssessment} size="lg" className="flex-1 rounded-xl gap-2">
                    Continue Assessment
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  {userAttempt.result && (
                    <Button variant="outline" size="lg" onClick={viewResults} className="rounded-xl gap-2">
                      View Results
                      <FileText className="h-4 w-4" />
                    </Button>
                  )}
                </>
              ) : userAttempt && userAttempt.result?.passed ? (
                <>
                  <Button onClick={viewResults} size="lg" className="flex-1 rounded-xl gap-2 bg-emerald-600 hover:bg-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    View Results
                  </Button>
                  <Button variant="outline" size="lg" onClick={startAssessment} disabled={isStarting} className="rounded-xl gap-2">
                    {isStarting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Retake Assessment'}
                  </Button>
                </>
              ) : (
                <Button onClick={startAssessment} size="lg" disabled={isStarting} className="flex-1 rounded-xl gap-2 shadow-lg shadow-primary/20">
                  {isStarting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      {userAttempt ? 'Retake Assessment' : 'Start Assessment'}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Price info for paid assessments */}
            {isPaid && !userAttempt && (
              <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-center text-sm text-muted-foreground">
                <Lock className="inline-block h-4 w-4 mr-2 text-amber-500" />
                This is a premium assessment. Complete payment to access.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function AssessmentDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background px-4 py-6">
      <div className="mx-auto max-w-4xl">
        <Skeleton className="h-10 w-40 rounded-xl mb-4" />
        <Skeleton className="h-[450px] rounded-3xl" />
      </div>
    </div>
  );
}

export default function AssessmentDetailPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error('Assessment detail page error:', error);
      }}
      onReset={() => window.location.reload()}
    >
      <AssessmentDetailContent />
    </ErrorBoundary>
  );
}