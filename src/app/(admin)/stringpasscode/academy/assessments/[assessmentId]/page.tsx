// src/app/stringpasscode/academy/assessments/[assessmentId]/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Eye,
  BookOpen,
  Clock,
  Target,
  Users,
  CheckCircle2,
  Archive,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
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
}

function AssessmentDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { isAdmin } = useAuth();

  const assessmentId = params?.assessmentId as string;

  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchAssessment = useCallback(async () => {
    if (!assessmentId) return;

    setIsLoading(true);

    try {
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
        router.push('/stringpasscode/academy/assessments');
        return;
      }

      setAssessment({
        ...data,
        course_title: data.academy_courses?.title || null,
      });
    } catch (error) {
      console.error('Error fetching assessment:', error);
      addError('Failed to load assessment');
    } finally {
      setIsLoading(false);
    }
  }, [assessmentId, addError, router]);

  useEffect(() => {
    void fetchAssessment();
  }, [fetchAssessment]);

  const handleDelete = async () => {
    if (!assessment) return;
    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_exams')
        .delete()
        .eq('id', assessment.id);

      if (error) throw error;

      addSuccess('Assessment deleted successfully');
      router.push('/stringpasscode/academy/assessments');
    } catch (error) {
      console.error('Error deleting assessment:', error);
      addError('Failed to delete assessment');
    } finally {
      setIsDeleting(false);
    }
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
            The assessment you're looking for doesn't exist or has been deleted.
          </p>
          <Button className="mt-6 rounded-xl" onClick={() => router.push('/stringpasscode/academy/assessments')}>
            Back to Assessments
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 py-6">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link href="/stringpasscode/academy/assessments">
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{assessment.title}</h1>
              <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                <span>Created {new Date(assessment.created_at).toLocaleDateString()}</span>
                <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                <span className="capitalize">{assessment.assessment_type}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={cn(
              'rounded-full px-3 py-1 text-xs font-semibold',
              assessment.status === 'published'
                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                : assessment.status === 'draft'
                  ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                  : 'bg-muted/10 text-muted-foreground border-border/20'
            )}>
              {assessment.status.charAt(0).toUpperCase() + assessment.status.slice(1)}
            </Badge>
            <Link href={`/stringpasscode/academy/assessments/${assessment.id}/edit`}>
              <Button variant="outline" size="sm" className="gap-2 rounded-xl">
                <Edit className="h-4 w-4" />
                Edit
              </Button>
            </Link>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={isDeleting}
              className="gap-2 rounded-xl"
            >
              {isDeleting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="rounded-2xl border-border/50 p-6">
            <h3 className="text-sm font-semibold">Overview</h3>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Type</span>
                <span className="capitalize font-medium">{assessment.assessment_type}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Questions</span>
                <span className="font-medium">{assessment.question_count}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Duration</span>
                <span className="font-medium">{assessment.duration_minutes} minutes</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Passing Score</span>
                <span className="font-medium">{assessment.passing_percentage}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Max Attempts</span>
                <span className="font-medium">{assessment.max_attempts || 'Unlimited'}</span>
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl border-border/50 p-6">
            <h3 className="text-sm font-semibold">Pricing</h3>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <Badge variant="outline" className={cn(
                  'rounded-full px-2 py-0.5 text-[10px]',
                  assessment.is_paid
                    ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                    : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                )}>
                  {assessment.is_paid ? 'Premium' : 'Free'}
                </Badge>
              </div>
              {assessment.is_paid && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-medium">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: assessment.currency || 'USD',
                      minimumFractionDigits: 0,
                    }).format(assessment.price)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Course</span>
                <span className="font-medium">{assessment.course_title || 'Standalone'}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function AssessmentDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background px-4 py-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <div>
            <Skeleton className="h-8 w-64 rounded-xl" />
            <Skeleton className="mt-1 h-4 w-48 rounded-lg" />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Helper function
function cn(...classes: (string | undefined | boolean)[]) {
  return classes.filter(Boolean).join(' ');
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