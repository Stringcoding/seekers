'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

const supabase = createClient();

function AssessmentEditContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();

  const assessmentId = params?.assessmentId as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<any>({
    title: '',
    slug: '',
    description: '',
    assessment_type: 'practice',
    question_count: 10,
    duration_minutes: 30,
    passing_percentage: 70,
    max_attempts: 3,
    randomize_questions: false,
    randomize_options: false,
    show_results: true,
    show_correct_answers: true,
    allow_review: true,
    allow_resume: true,
    retake_delay_hours: 24,
    attempt_policy: 'multiple',
    is_paid: false,
    price: 0,
    currency: 'USD',
    status: 'draft',
  });

  useEffect(() => {
    async function fetchAssessment() {
      if (!assessmentId) return;

      try {
        const { data, error } = await supabase
          .from('academy_exams')
          .select('*')
          .eq('id', assessmentId)
          .single();

        if (error || !data) {
          addError('Assessment not found');
          router.push('./stringpasscode/academy/assessments');
          return;
        }

        setFormData(data);
      } catch (error) {
        console.error('Error fetching assessment:', error);
        addError('Failed to load assessment');
      } finally {
        setLoading(false);
      }
    }

    void fetchAssessment();
  }, [assessmentId, addError, router]);

  const handleSave = async () => {
    setSaving(true);

    try {
      const { error } = await supabase
        .from('academy_exams')
        .update({
          ...formData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', assessmentId);

      if (error) throw error;

      addSuccess('Assessment updated successfully');
      router.push(`./stringpasscode/academy/assessments/${assessmentId}`);
    } catch (error) {
      console.error('Error saving assessment:', error);
      addError('Failed to save assessment');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="px-4 py-6">
        <div className="mx-auto max-w-4xl">
          <Skeleton className="h-10 w-40 rounded-xl" />
          <Skeleton className="mt-6 h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href={`./stringpasscode/academy/assessments/${assessmentId}`}>
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">Edit Assessment</h1>
          </div>
          <Button onClick={handleSave} disabled={saving} className="gap-2 rounded-xl">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>

        {/* Form */}
        <Card className="rounded-2xl border-border/50 p-6">
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Assessment title"
                  className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  value={formData.slug || ''}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="assessment-slug"
                  className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the assessment"
                rows={3}
                className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* ✅ Native HTML Select for Assessment Type */}
              <div className="space-y-2">
                <Label htmlFor="assessment_type">Assessment Type</Label>
                <select
                  id="assessment_type"
                  value={formData.assessment_type}
                  onChange={(e) => setFormData({ ...formData, assessment_type: e.target.value })}
                  className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
                >
                  <option value="practice">Practice</option>
                  <option value="course">Course Assessment</option>
                  <option value="professional">Professional</option>
                  <option value="certification">Certification</option>
                </select>
              </div>

              {/* ✅ Native HTML Select for Status */}
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <Separator />

            {/* Assessment Settings */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="questions">Number of Questions</Label>
                <Input
                  id="questions"
                  type="number"
                  value={formData.question_count}
                  onChange={(e) => setFormData({ ...formData, question_count: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="passing">Passing Percentage</Label>
                <Input
                  id="passing"
                  type="number"
                  value={formData.passing_percentage}
                  onChange={(e) => setFormData({ ...formData, passing_percentage: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="attempts">Max Attempts</Label>
                <Input
                  id="attempts"
                  type="number"
                  value={formData.max_attempts}
                  onChange={(e) => setFormData({ ...formData, max_attempts: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="retake">Retake Delay (hours)</Label>
                <Input
                  id="retake"
                  type="number"
                  value={formData.retake_delay_hours}
                  onChange={(e) => setFormData({ ...formData, retake_delay_hours: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
            </div>

            <Separator />

            {/* Toggles */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Randomize Questions</Label>
                  <p className="text-xs text-muted-foreground">Shuffle question order for each attempt</p>
                </div>
                <Switch
                  checked={formData.randomize_questions}
                  onCheckedChange={(checked) => setFormData({ ...formData, randomize_questions: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Randomize Options</Label>
                  <p className="text-xs text-muted-foreground">Shuffle answer options for each attempt</p>
                </div>
                <Switch
                  checked={formData.randomize_options}
                  onCheckedChange={(checked) => setFormData({ ...formData, randomize_options: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Show Results</Label>
                  <p className="text-xs text-muted-foreground">Display results after completion</p>
                </div>
                <Switch
                  checked={formData.show_results}
                  onCheckedChange={(checked) => setFormData({ ...formData, show_results: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Show Correct Answers</Label>
                  <p className="text-xs text-muted-foreground">Display correct answers in results</p>
                </div>
                <Switch
                  checked={formData.show_correct_answers}
                  onCheckedChange={(checked) => setFormData({ ...formData, show_correct_answers: checked })}
                />
              </div>
            </div>

            <Separator />

            {/* Pricing */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Is Paid</Label>
                <div className="flex items-center gap-2 pt-2">
                  <Switch
                    checked={formData.is_paid}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_paid: checked })}
                  />
                  <span className="text-sm">{formData.is_paid ? 'Premium' : 'Free'}</span>
                </div>
              </div>
              {formData.is_paid && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <select
                      id="currency"
                      value={formData.currency}
                      onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                      className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="NGN">NGN</option>
                      <option value="AUD">AUD</option>
                      <option value="CAD">CAD</option>
                      <option value="JPY">JPY</option>
                      <option value="CNY">CNY</option>
                    </select>
                  </div>
                </>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function AssessmentEditPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error('Assessment edit page error:', error);
      }}
      onReset={() => window.location.reload()}
    >
      <AssessmentEditContent />
    </ErrorBoundary>
  );
}