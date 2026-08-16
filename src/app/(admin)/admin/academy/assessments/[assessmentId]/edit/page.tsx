'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Target,
  ChevronLeft,
  Save,
  X,
  Plus,
  Trash2,
  Loader2,
  Check,
  AlertCircle,
  Info,
  ArrowRight,
  Eye,
  Lock,
  Users,
  Clock,
  BookOpen,
  List,
  FileText,
  Calendar,
  Tag,
  Settings,
  GripVertical,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  DollarSign,
  Crown,
  Award,
  GraduationCap,
  Brain,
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
  Plus as PlusIcon,
  Minus,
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
  GripVertical as GripVerticalIcon,
  GripHorizontal,
  HelpCircle,
  CheckCircle,
  XCircle,
  Circle,
  FilterX,
  Sparkles,
  Wand2,
  Shield,
  Zap,
  Flame,
  Rocket,
  AlertTriangle,
  CreditCard,
  Copy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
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
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
// TYPES - Aligned with V2 Schema
// =============================================

interface Assessment {
  id: string;
  course_id: string | null;
  title: string;
  slug: string;
  description: string | null;
  assessment_type: 'practice' | 'course' | 'professional' | 'certification';
  question_count: number;
  duration_minutes: number;
  passing_percentage: number;
  max_attempts: number;
  randomize_questions: boolean;
  randomize_options: boolean;
  show_results: boolean;
  show_correct_answers: boolean;
  allow_review: boolean;
  allow_resume: boolean;
  retake_delay_hours: number;
  attempt_policy: 'single' | 'multiple' | 'limited';
  is_paid: boolean;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  attempt_count: number;
  completed_count: number;
  pass_count: number;
  avg_score: number;
  // Payment fields
  lemon_squeezy_variant_id: string | null;
  lemon_squeezy_product_id: string | null;
}

interface Course {
  id: string;
  title: string;
  slug: string;
}

interface AssessmentFormData {
  course_id: string;
  title: string;
  slug: string;
  description: string;
  assessment_type: 'practice' | 'course' | 'professional' | 'certification';
  question_count: number;
  duration_minutes: number;
  passing_percentage: number;
  max_attempts: number;
  randomize_questions: boolean;
  randomize_options: boolean;
  show_results: boolean;
  show_correct_answers: boolean;
  allow_review: boolean;
  allow_resume: boolean;
  retake_delay_hours: number;
  attempt_policy: 'single' | 'multiple' | 'limited';
  is_paid: boolean;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  // Payment fields
  lemon_squeezy_variant_id: string;
  lemon_squeezy_product_id: string;
  enable_payment: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const ASSESSMENT_TYPES = [
  { value: 'practice', label: '📝 Practice', description: 'Free, unlimited attempts' },
  { value: 'course', label: '📚 Course Assessment', description: 'Course completion required' },
  { value: 'professional', label: '🏆 Professional', description: 'Paid, timed, limited attempts' },
  { value: 'certification', label: '🎓 Certification', description: 'Official certification exam' },
];

const STATUS_OPTIONS = [
  { value: 'draft', label: '📝 Draft' },
  { value: 'published', label: '🚀 Published' },
  { value: 'archived', label: '📦 Archived' },
];

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'NGN', label: 'NGN (₦)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
];

const ATTEMPT_POLICIES = [
  { value: 'single', label: 'Single Attempt' },
  { value: 'multiple', label: 'Multiple Attempts' },
  { value: 'limited', label: 'Limited Attempts' },
];

// =============================================
// UTILITY FUNCTIONS
// =============================================

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminEditAssessmentContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const assessmentId = params?.assessmentId as string;

  // State
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [formData, setFormData] = useState<AssessmentFormData>({
    course_id: '',
    title: '',
    slug: '',
    description: '',
    assessment_type: 'professional',
    question_count: 10,
    duration_minutes: 30,
    passing_percentage: 80,
    max_attempts: 1,
    randomize_questions: true,
    randomize_options: true,
    show_results: true,
    show_correct_answers: false,
    allow_review: false,
    allow_resume: true,
    retake_delay_hours: 24,
    attempt_policy: 'single',
    is_paid: false,
    price: 0,
    currency: 'USD',
    status: 'draft',
    lemon_squeezy_variant_id: '',
    lemon_squeezy_product_id: '',
    enable_payment: false,
  });

  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSlugAutoGenerated, setIsSlugAutoGenerated] = useState(true);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [originalSlug, setOriginalSlug] = useState('');
  const [activeTab, setActiveTab] = useState('basic');

  // ============================================
  // FETCH DATA - Single effect with Promise.all
  // ============================================
  //
  // IMPORTANT:
  // The component already starts with isLoading = true
  // so we don't need to set it again in the effect.

  useEffect(() => {
    if (!assessmentId || !isAdmin) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        // 1. Fetch assessment
        const { data: assessmentData, error: assessmentError } = await supabase
          .from('academy_exams')
          .select(`
            *,
            academy_exam_attempts(count),
            academy_assessment_results(count),
            academy_assessment_results!inner(passed, percentage)
          `)
          .eq('id', assessmentId)
          .single();

        if (cancelled) return;

        if (assessmentError || !assessmentData) {
          addError('Assessment not found');
          router.push('/admin/academy/assessments');
          return;
        }

        // Transform data
        const results = assessmentData.academy_assessment_results || [];
        const totalResults = results.length;
        const passedResults = results.filter((r: any) => r.passed).length;
        const avgScore = results.length > 0 
          ? Math.round(results.reduce((sum: number, r: any) => sum + (r.percentage || 0), 0) / results.length) 
          : 0;

        const formattedAssessment = {
          ...assessmentData,
          attempt_count: assessmentData.academy_exam_attempts?.[0]?.count || 0,
          completed_count: totalResults,
          pass_count: passedResults,
          avg_score: avgScore,
        };

        setAssessment(formattedAssessment);
        setFormData({
          course_id: assessmentData.course_id || '',
          title: assessmentData.title || '',
          slug: assessmentData.slug || '',
          description: assessmentData.description || '',
          assessment_type: assessmentData.assessment_type || 'professional',
          question_count: assessmentData.question_count || 10,
          duration_minutes: assessmentData.duration_minutes || 30,
          passing_percentage: assessmentData.passing_percentage || 80,
          max_attempts: assessmentData.max_attempts || 1,
          randomize_questions: assessmentData.randomize_questions ?? true,
          randomize_options: assessmentData.randomize_options ?? true,
          show_results: assessmentData.show_results ?? true,
          show_correct_answers: assessmentData.show_correct_answers ?? false,
          allow_review: assessmentData.allow_review ?? false,
          allow_resume: assessmentData.allow_resume ?? true,
          retake_delay_hours: assessmentData.retake_delay_hours || 24,
          attempt_policy: assessmentData.attempt_policy || 'single',
          is_paid: assessmentData.is_paid || false,
          price: assessmentData.price || 0,
          currency: assessmentData.currency || 'USD',
          status: assessmentData.status || 'draft',
          lemon_squeezy_variant_id: assessmentData.lemon_squeezy_variant_id || '',
          lemon_squeezy_product_id: assessmentData.lemon_squeezy_product_id || '',
          enable_payment: assessmentData.lemon_squeezy_variant_id ? true : false,
        });
        setOriginalSlug(assessmentData.slug || '');

        // 2. Fetch courses
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('id, title, slug')
          .eq('status', 'published')
          .order('title', { ascending: true });

        if (cancelled) return;

        if (coursesError) throw coursesError;
        setCourses(coursesData || []);

      } catch (error: any) {
        if (!cancelled) {
          console.error('Error fetching assessment:', error);
          addError('Failed to load assessment data');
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
  }, [assessmentId, isAdmin, addError, router]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleChange = (
    field: keyof AssessmentFormData,
    value: string | number | boolean
  ) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };

      // Auto-generate slug when title changes
      if (field === 'title' && isSlugAutoGenerated) {
        newData.slug = generateSlug(value as string);
      }

      // Auto-enable payment when is_paid is true
      if (field === 'is_paid' && value === true) {
        newData.enable_payment = true;
      }

      // Disable payment when is_paid is false
      if (field === 'is_paid' && value === false) {
        newData.enable_payment = false;
        newData.price = 0;
        newData.lemon_squeezy_variant_id = '';
        newData.lemon_squeezy_product_id = '';
      }

      return newData;
    });

    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSlugChange = (value: string) => {
    setFormData((prev) => ({ ...prev, slug: value }));
    setIsSlugAutoGenerated(false);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.title.trim()) {
      errors.title = 'Assessment title is required';
    }

    if (!formData.slug.trim()) {
      errors.slug = 'Assessment slug is required';
    }

    if (formData.question_count < 1) {
      errors.question_count = 'Must have at least 1 question';
    }

    if (formData.duration_minutes < 1) {
      errors.duration_minutes = 'Duration must be at least 1 minute';
    }

    if (formData.passing_percentage < 0 || formData.passing_percentage > 100) {
      errors.passing_percentage = 'Passing percentage must be between 0 and 100';
    }

    if (formData.max_attempts < 1) {
      errors.max_attempts = 'Must have at least 1 attempt';
    }

    if (formData.is_paid && formData.price <= 0) {
      errors.price = 'Price must be greater than 0 for paid assessments';
    }

    if (formData.is_paid && formData.enable_payment) {
      if (!formData.lemon_squeezy_variant_id) {
        errors.lemon_squeezy_variant_id = 'Lemon Squeezy Variant ID is required';
      }
      if (!formData.lemon_squeezy_product_id) {
        errors.lemon_squeezy_product_id = 'Lemon Squeezy Product ID is required';
      }
    }

    if (formData.retake_delay_hours < 0) {
      errors.retake_delay_hours = 'Retake delay cannot be negative';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAdmin) {
      addError('Access denied. Admin privileges required.');
      return;
    }

    if (!validate()) {
      addError('Please fix the validation errors');
      return;
    }

    // Check if slug is unique (only if changed)
    if (formData.slug !== originalSlug) {
      const { data: existing } = await supabase
        .from('academy_exams')
        .select('slug')
        .eq('slug', formData.slug)
        .neq('id', assessmentId)
        .single();

      if (existing) {
        addError('Slug already exists. Please use a different slug.');
        return;
      }
    }

    setIsSaving(true);

    try {
      const updateData = {
        course_id: formData.course_id || null,
        title: formData.title.trim(),
        slug: formData.slug.trim(),
        description: formData.description.trim() || null,
        assessment_type: formData.assessment_type,
        question_count: formData.question_count,
        duration_minutes: formData.duration_minutes,
        passing_percentage: formData.passing_percentage,
        max_attempts: formData.max_attempts,
        randomize_questions: formData.randomize_questions,
        randomize_options: formData.randomize_options,
        show_results: formData.show_results,
        show_correct_answers: formData.show_correct_answers,
        allow_review: formData.allow_review,
        allow_resume: formData.allow_resume,
        retake_delay_hours: formData.retake_delay_hours,
        attempt_policy: formData.attempt_policy,
        is_paid: formData.is_paid,
        price: formData.is_paid ? formData.price : 0,
        currency: formData.currency,
        status: formData.status,
        // Payment fields
        lemon_squeezy_variant_id: formData.enable_payment && formData.is_paid ? formData.lemon_squeezy_variant_id : null,
        lemon_squeezy_product_id: formData.enable_payment && formData.is_paid ? formData.lemon_squeezy_product_id : null,
        updated_by: user?.id,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('academy_exams')
        .update(updateData)
        .eq('id', assessmentId);

      if (error) throw error;

      addSuccess(`Assessment "${formData.title}" updated successfully!`);
      // Refresh data
      setIsLoading(true);
      // The effect will re-run

    } catch (error: any) {
      console.error('Error updating assessment:', error);
      addError(error.message || 'Failed to update assessment');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!assessment) return;
    setIsDeleting(true);

    try {
      if (assessment.attempt_count > 0) {
        addError(`Cannot delete assessment with ${assessment.attempt_count} attempt(s). Archive it instead.`);
        setDeleteDialogOpen(false);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_exams')
        .delete()
        .eq('id', assessmentId);

      if (error) throw error;

      addSuccess(`Assessment deleted successfully`);
      setDeleteDialogOpen(false);
      router.push('/admin/academy/assessments');

    } catch (error: any) {
      console.error('Error deleting assessment:', error);
      addError('Failed to delete assessment');
    } finally {
      setIsDeleting(false);
    }
  };

  const isPaymentConfigured = () => {
    return formData.enable_payment && 
           formData.is_paid && 
           formData.price > 0 &&
           formData.lemon_squeezy_variant_id &&
           formData.lemon_squeezy_product_id;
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
          <p className="text-muted-foreground">You don&apos;t have permission to edit assessments.</p>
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
    return <AdminEditAssessmentSkeleton />;
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Target className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Assessment Not Found</h2>
          <p className="text-muted-foreground">The assessment you&apos;re looking for doesn&apos;t exist.</p>
          <Button onClick={() => router.push('/admin/academy/assessments')} className="rounded-xl">
            Back to Assessments
          </Button>
        </div>
      </div>
    );
  }

  const isPaymentConfiguredValue = isPaymentConfigured();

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
        <div className="container mx-auto px-4 py-4 max-w-5xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/admin/academy/assessments`}>
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold truncate max-w-50 md:max-w-xs">
                  Edit Assessment
                </h1>
                <p className="text-xs text-muted-foreground">Update assessment details and payment settings</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setPreviewDialogOpen(true)}
                className="gap-2 rounded-xl"
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <Button
                variant="destructive"
                onClick={() => setDeleteDialogOpen(true)}
                className="gap-2 rounded-xl"
                disabled={assessment.attempt_count > 0}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSaving}
                className="gap-2 rounded-xl shadow-lg shadow-primary/20"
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
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Tabs Navigation */}
          <div className="bg-card/40 backdrop-blur-xl border border-border/40 rounded-2xl p-1">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full justify-start bg-transparent p-0 h-auto gap-1">
                <TabsTrigger 
                  value="basic" 
                  className="data-[state=active]:bg-background/60 rounded-lg px-4 py-2.5 text-sm font-medium transition-all"
                >
                  <Target className="h-4 w-4 mr-2" />
                  Basic Info
                </TabsTrigger>
                <TabsTrigger 
                  value="settings" 
                  className="data-[state=active]:bg-background/60 rounded-lg px-4 py-2.5 text-sm font-medium transition-all"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </TabsTrigger>
                <TabsTrigger 
                  value="payment" 
                  className="data-[state=active]:bg-background/60 rounded-lg px-4 py-2.5 text-sm font-medium transition-all"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Payment
                  {isPaymentConfiguredValue && (
                    <Badge className="ml-2 bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[9px] px-1.5">
                      Configured
                    </Badge>
                  )}
                  {formData.is_paid && formData.price > 0 && !isPaymentConfiguredValue && (
                    <Badge className="ml-2 bg-amber-500/10 text-amber-500 border-amber-500/20 text-[9px] px-1.5">
                      Incomplete
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              {/* Basic Info Tab */}
              <TabsContent value="basic" className="mt-6 space-y-6">
                <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    Basic Information
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-sm font-medium">
                        Assessment Title <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        id="title"
                        placeholder="e.g., AI Data Annotation Professional Assessment"
                        value={formData.title}
                        onChange={(e) => handleChange('title', e.target.value)}
                        className={cn(
                          "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                          validationErrors.title && "border-rose-500/50 focus-visible:ring-rose-500/20"
                        )}
                        required
                      />
                      {validationErrors.title && (
                        <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                          <AlertCircle className="h-3 w-3" />
                          {validationErrors.title}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="slug" className="text-sm font-medium">
                        Slug <span className="text-rose-500">*</span>
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="slug"
                          placeholder="e.g., ai-data-annotation-professional"
                          value={formData.slug}
                          onChange={(e) => handleSlugChange(e.target.value)}
                          className={cn(
                            "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                            validationErrors.slug && "border-rose-500/50 focus-visible:ring-rose-500/20"
                          )}
                          required
                        />
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-10 w-10 rounded-xl border-border/40"
                                onClick={() => {
                                  const slug = generateSlug(formData.title);
                                  setFormData(prev => ({ ...prev, slug }));
                                  setIsSlugAutoGenerated(true);
                                }}
                              >
                                <RefreshCw className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Auto-generate from title</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      {validationErrors.slug && (
                        <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                          <AlertCircle className="h-3 w-3" />
                          {validationErrors.slug}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        URL-friendly identifier. Only lowercase letters, numbers, and hyphens.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2">
                    <Label htmlFor="description" className="text-sm font-medium">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Describe the assessment, what it covers, and who should take it..."
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-25"
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="course_id" className="text-sm font-medium">
                        Course
                      </Label>
                      <Select
                        value={formData.course_id}
                        onValueChange={(value) => handleChange('course_id', value)}
                      >
                        <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                          <SelectValue placeholder="Select a course (optional)" />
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
                      <Label htmlFor="assessment_type" className="text-sm font-medium">
                        Assessment Type <span className="text-rose-500">*</span>
                      </Label>
                      <Select
                        value={formData.assessment_type}
                        onValueChange={(value: any) => handleChange('assessment_type', value)}
                      >
                        <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {ASSESSMENT_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              <div>
                                <span>{type.label}</span>
                                <span className="text-xs text-muted-foreground block">{type.description}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Card>
              </TabsContent>

              {/* Settings Tab */}
              <TabsContent value="settings" className="mt-6 space-y-6">
                <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Settings className="h-5 w-5 text-primary" />
                    Assessment Settings
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="question_count" className="text-sm font-medium">
                        Number of Questions <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        id="question_count"
                        type="number"
                        min="1"
                        max="200"
                        value={formData.question_count}
                        onChange={(e) => handleChange('question_count', parseInt(e.target.value) || 0)}
                        className={cn(
                          "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                          validationErrors.question_count && "border-rose-500/50 focus-visible:ring-rose-500/20"
                        )}
                      />
                      {validationErrors.question_count && (
                        <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                          <AlertCircle className="h-3 w-3" />
                          {validationErrors.question_count}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="duration_minutes" className="text-sm font-medium">
                        Duration (minutes) <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        id="duration_minutes"
                        type="number"
                        min="1"
                        value={formData.duration_minutes}
                        onChange={(e) => handleChange('duration_minutes', parseInt(e.target.value) || 0)}
                        className={cn(
                          "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                          validationErrors.duration_minutes && "border-rose-500/50 focus-visible:ring-rose-500/20"
                        )}
                      />
                      {validationErrors.duration_minutes && (
                        <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                          <AlertCircle className="h-3 w-3" />
                          {validationErrors.duration_minutes}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="passing_percentage" className="text-sm font-medium">
                        Passing Percentage <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        id="passing_percentage"
                        type="number"
                        min="0"
                        max="100"
                        value={formData.passing_percentage}
                        onChange={(e) => handleChange('passing_percentage', parseInt(e.target.value) || 0)}
                        className={cn(
                          "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                          validationErrors.passing_percentage && "border-rose-500/50 focus-visible:ring-rose-500/20"
                        )}
                      />
                      {validationErrors.passing_percentage && (
                        <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                          <AlertCircle className="h-3 w-3" />
                          {validationErrors.passing_percentage}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="max_attempts" className="text-sm font-medium">
                        Maximum Attempts <span className="text-rose-500">*</span>
                      </Label>
                      <Input
                        id="max_attempts"
                        type="number"
                        min="1"
                        value={formData.max_attempts}
                        onChange={(e) => handleChange('max_attempts', parseInt(e.target.value) || 1)}
                        className={cn(
                          "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                          validationErrors.max_attempts && "border-rose-500/50 focus-visible:ring-rose-500/20"
                        )}
                      />
                      {validationErrors.max_attempts && (
                        <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                          <AlertCircle className="h-3 w-3" />
                          {validationErrors.max_attempts}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="attempt_policy" className="text-sm font-medium">
                        Attempt Policy
                      </Label>
                      <Select
                        value={formData.attempt_policy}
                        onValueChange={(value: any) => handleChange('attempt_policy', value)}
                      >
                        <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                          <SelectValue placeholder="Select policy" />
                        </SelectTrigger>
                        <SelectContent>
                          {ATTEMPT_POLICIES.map((policy) => (
                            <SelectItem key={policy.value} value={policy.value}>
                              {policy.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="retake_delay_hours" className="text-sm font-medium">
                        Retake Delay (hours)
                      </Label>
                      <Input
                        id="retake_delay_hours"
                        type="number"
                        min="0"
                        value={formData.retake_delay_hours}
                        onChange={(e) => handleChange('retake_delay_hours', parseInt(e.target.value) || 0)}
                        className={cn(
                          "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                          validationErrors.retake_delay_hours && "border-rose-500/50 focus-visible:ring-rose-500/20"
                        )}
                      />
                      {validationErrors.retake_delay_hours && (
                        <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                          <AlertCircle className="h-3 w-3" />
                          {validationErrors.retake_delay_hours}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>

                {/* Features */}
                <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Features & Options
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Switch
                        id="randomize_questions"
                        checked={formData.randomize_questions}
                        onCheckedChange={(checked) => handleChange('randomize_questions', checked)}
                      />
                      <Label htmlFor="randomize_questions" className="text-sm font-medium cursor-pointer">
                        Randomize Questions
                      </Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>Questions will appear in random order for each student</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>

                    <div className="flex items-center gap-3">
                      <Switch
                        id="randomize_options"
                        checked={formData.randomize_options}
                        onCheckedChange={(checked) => handleChange('randomize_options', checked)}
                      />
                      <Label htmlFor="randomize_options" className="text-sm font-medium cursor-pointer">
                        Randomize Options
                      </Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>Answer options will appear in random order</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>

                    <div className="flex items-center gap-3">
                      <Switch
                        id="show_results"
                        checked={formData.show_results}
                        onCheckedChange={(checked) => handleChange('show_results', checked)}
                      />
                      <Label htmlFor="show_results" className="text-sm font-medium cursor-pointer">
                        Show Results
                      </Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>Students will see their results after completion</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>

                    <div className="flex items-center gap-3">
                      <Switch
                        id="show_correct_answers"
                        checked={formData.show_correct_answers}
                        onCheckedChange={(checked) => handleChange('show_correct_answers', checked)}
                      />
                      <Label htmlFor="show_correct_answers" className="text-sm font-medium cursor-pointer">
                        Show Correct Answers
                      </Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>Students will see which answers were correct</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>

                    <div className="flex items-center gap-3">
                      <Switch
                        id="allow_review"
                        checked={formData.allow_review}
                        onCheckedChange={(checked) => handleChange('allow_review', checked)}
                      />
                      <Label htmlFor="allow_review" className="text-sm font-medium cursor-pointer">
                        Allow Review
                      </Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>Students can review their answers after submission</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>

                    <div className="flex items-center gap-3">
                      <Switch
                        id="allow_resume"
                        checked={formData.allow_resume}
                        onCheckedChange={(checked) => handleChange('allow_resume', checked)}
                      />
                      <Label htmlFor="allow_resume" className="text-sm font-medium cursor-pointer">
                        Allow Resume
                      </Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>Students can resume incomplete assessments</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                </Card>
              </TabsContent>

              {/* Payment Tab */}
              <TabsContent value="payment" className="mt-6 space-y-6">
                <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    Payment Configuration
                  </h2>

                  <div className="space-y-6">
                    {/* Payment Toggle */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Payment Status</Label>
                      <div className="flex gap-6 pt-1">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            checked={!formData.is_paid}
                            onChange={() => {
                              handleChange('is_paid', false);
                              handleChange('price', 0);
                              handleChange('enable_payment', false);
                              handleChange('lemon_squeezy_variant_id', '');
                              handleChange('lemon_squeezy_product_id', '');
                            }}
                            className="rounded-full border-border/60 text-primary focus:ring-primary/20"
                          />
                          Free
                        </label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            checked={formData.is_paid}
                            onChange={() => handleChange('is_paid', true)}
                            className="rounded-full border-border/60 text-primary focus:ring-primary/20"
                          />
                          Paid
                        </label>
                      </div>
                    </div>

                    {/* Price Configuration */}
                    {formData.is_paid && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <Label htmlFor="price" className="text-sm font-medium">
                              Price <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                              id="price"
                              type="number"
                              min="0.01"
                              step="0.01"
                              value={formData.price}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                handleChange('price', val);
                                if (val > 0) {
                                  handleChange('enable_payment', true);
                                }
                              }}
                              className={cn(
                                "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                                validationErrors.price && "border-rose-500/50 focus-visible:ring-rose-500/20"
                              )}
                              placeholder="29.99"
                            />
                            {validationErrors.price && (
                              <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                                <AlertCircle className="h-3 w-3" />
                                {validationErrors.price}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="currency" className="text-sm font-medium">
                              Currency
                            </Label>
                            <Select
                              value={formData.currency}
                              onValueChange={(value) => handleChange('currency', value)}
                            >
                              <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                              <SelectContent>
                                {CURRENCY_OPTIONS.map((option) => (
                                  <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <Separator className="border-border/40" />

                        {/* Lemon Squeezy Configuration */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-medium">Lemon Squeezy Integration</h3>
                            <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[9px]">
                              Required
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Configure Lemon Squeezy product IDs for payment processing.
                            <Link href="https://docs.lemonsqueezy.com/" target="_blank" className="text-primary hover:underline ml-1">
                              Learn more →
                            </Link>
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <Label htmlFor="lemon_squeezy_product_id" className="text-sm font-medium">
                                Product ID <span className="text-rose-500">*</span>
                              </Label>
                              <Input
                                id="lemon_squeezy_product_id"
                                placeholder="e.g., prod_abc123..."
                                value={formData.lemon_squeezy_product_id}
                                onChange={(e) => handleChange('lemon_squeezy_product_id', e.target.value)}
                                className={cn(
                                  "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 font-mono text-sm",
                                  validationErrors.lemon_squeezy_product_id && "border-rose-500/50 focus-visible:ring-rose-500/20"
                                )}
                              />
                              {validationErrors.lemon_squeezy_product_id && (
                                <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                                  <AlertCircle className="h-3 w-3" />
                                  {validationErrors.lemon_squeezy_product_id}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground">
                                Find this in Lemon Squeezy Dashboard → Products
                              </p>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="lemon_squeezy_variant_id" className="text-sm font-medium">
                                Variant ID <span className="text-rose-500">*</span>
                              </Label>
                              <Input
                                id="lemon_squeezy_variant_id"
                                placeholder="e.g., var_xyz789..."
                                value={formData.lemon_squeezy_variant_id}
                                onChange={(e) => handleChange('lemon_squeezy_variant_id', e.target.value)}
                                className={cn(
                                  "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 font-mono text-sm",
                                  validationErrors.lemon_squeezy_variant_id && "border-rose-500/50 focus-visible:ring-rose-500/20"
                                )}
                              />
                              {validationErrors.lemon_squeezy_variant_id && (
                                <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                                  <AlertCircle className="h-3 w-3" />
                                  {validationErrors.lemon_squeezy_variant_id}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground">
                                Find this in Lemon Squeezy Dashboard → Products → Variants
                              </p>
                            </div>
                          </div>

                          <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 flex items-start gap-2.5">
                            <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                            <div className="text-xs text-muted-foreground">
                              <p className="font-medium text-amber-500">⚠️ Important</p>
                              <p className="leading-relaxed mt-0.5">
                                Make sure the product is <strong>published</strong> in Lemon Squeezy 
                                and has a valid price set. The variant ID must match the one used in your checkout.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Payment Summary */}
                        <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
                          <h4 className="text-sm font-medium mb-2">Payment Summary</h4>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="text-muted-foreground">Price:</div>
                            <div className="font-medium text-right">
                              {formatCurrency(formData.price, formData.currency)}
                            </div>
                            <div className="text-muted-foreground">Product ID:</div>
                            <div className="font-mono text-xs text-right truncate">
                              {formData.lemon_squeezy_product_id || 'Not set'}
                            </div>
                            <div className="text-muted-foreground">Variant ID:</div>
                            <div className="font-mono text-xs text-right truncate">
                              {formData.lemon_squeezy_variant_id || 'Not set'}
                            </div>
                            <div className="text-muted-foreground">Status:</div>
                            <div className="text-right">
                              <Badge className={cn(
                                "text-[10px]",
                                isPaymentConfiguredValue
                                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                  : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                              )}>
                                {isPaymentConfiguredValue
                                  ? '✅ Ready'
                                  : '⚠️ Incomplete'
                                }
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {!formData.is_paid && (
                      <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/20 flex items-start gap-2.5">
                        <Shield className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <div className="text-xs text-muted-foreground">
                          <p className="font-medium text-emerald-500">Free Assessment</p>
                          <p className="leading-relaxed mt-0.5">
                            Students can take this assessment without payment. No Lemon Squeezy configuration needed.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Summary */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Title</p>
                <p className="font-medium">{formData.title || 'Not set'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Type</p>
                <p className="font-medium">{ASSESSMENT_TYPES.find(t => t.value === formData.assessment_type)?.label}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Questions</p>
                <p className="font-medium">{formData.question_count}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Duration</p>
                <p className="font-medium">{formData.duration_minutes} minutes</p>
              </div>
              <div>
                <p className="text-muted-foreground">Passing Score</p>
                <p className="font-medium">{formData.passing_percentage}%</p>
              </div>
              <div>
                <p className="text-muted-foreground">Attempts</p>
                <p className="font-medium">{formData.max_attempts}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Price</p>
                <p className="font-medium">{formData.is_paid ? formatCurrency(formData.price, formData.currency) : 'Free'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Payment Status</p>
                <Badge className={isPaymentConfiguredValue ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}>
                  {isPaymentConfiguredValue ? '✅ Configured' : '⚠️ Not Configured'}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <Badge className={formData.status === 'published' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}>
                  {formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Created</p>
                <p className="font-medium">{formatDate(assessment.created_at)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Updated</p>
                <p className="font-medium">{formatDate(assessment.updated_at)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Attempts</p>
                <p className="font-medium">{assessment.attempt_count}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Pass Rate</p>
                <p className="font-medium">{assessment.avg_score > 0 ? `${assessment.avg_score}%` : 'N/A'}</p>
              </div>
            </div>
          </Card>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
            <Link href={`/admin/academy/assessments`}>
              <Button variant="outline" className="rounded-xl gap-2">
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </Link>
            <Button
              onClick={handleSubmit}
              disabled={isSaving}
              className="rounded-xl gap-2 shadow-lg shadow-primary/20"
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
          </div>
        </form>
      </div>

      {/* Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Assessment Preview</DialogTitle>
            <DialogDescription>
              This is how your assessment will appear to students
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Badge className={cn(
                'text-xs font-medium border-0',
                formData.assessment_type === 'practice' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                formData.assessment_type === 'course' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                formData.assessment_type === 'professional' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                'bg-purple-500/10 text-purple-500 border-purple-500/20'
              )}>
                {ASSESSMENT_TYPES.find(t => t.value === formData.assessment_type)?.label}
              </Badge>
              <Badge className={formData.status === 'published' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}>
                {formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}
              </Badge>
              {formData.is_paid && (
                <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                  <DollarSign className="h-3 w-3 mr-1" />
                  {formatCurrency(formData.price, formData.currency)}
                </Badge>
              )}
              {isPaymentConfiguredValue && (
                <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                  <Check className="h-3 w-3 mr-1" />
                  Payment Configured
                </Badge>
              )}
            </div>

            <h3 className="text-2xl font-bold">{formData.title || 'Untitled Assessment'}</h3>

            {formData.description && (
              <p className="text-muted-foreground">{formData.description}</p>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <FileText className="h-4 w-4" />
                {formData.question_count} questions
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formData.duration_minutes} minutes
              </span>
              <span className="flex items-center gap-1">
                <Target className="h-4 w-4" />
                {formData.passing_percentage}% to pass
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {formData.max_attempts} attempt{formData.max_attempts > 1 ? 's' : ''}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {formData.randomize_questions && (
                <Badge variant="outline" className="text-xs">🔄 Random Questions</Badge>
              )}
              {formData.randomize_options && (
                <Badge variant="outline" className="text-xs">🔀 Random Options</Badge>
              )}
              {formData.show_results && (
                <Badge variant="outline" className="text-xs">📊 Show Results</Badge>
              )}
              {formData.allow_resume && (
                <Badge variant="outline" className="text-xs">⏸️ Resume Allowed</Badge>
              )}
            </div>

            <div className="p-4 bg-muted/20 rounded-xl border border-border/30 text-center text-sm text-muted-foreground">
              {formData.question_count > 0 ? 'Assessment is ready to be taken' : 'Add questions to this assessment'}
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setPreviewDialogOpen(false)} className="rounded-xl">
              Close Preview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              Delete Assessment
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this assessment?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <p className="font-medium text-sm">{assessment.title}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Badge className={cn(
                  'text-[10px] font-medium border-0',
                  assessment.assessment_type === 'practice' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                  assessment.assessment_type === 'course' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                  assessment.assessment_type === 'professional' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                  'bg-purple-500/10 text-purple-500 border-purple-500/20'
                )}>
                  {ASSESSMENT_TYPES.find(t => t.value === assessment.assessment_type)?.label}
                </Badge>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{assessment.question_count} questions</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{assessment.duration_minutes} min</span>
              </div>
            </div>
            {assessment.is_paid && assessment.price > 0 && (
              <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 text-xs text-amber-500 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Note:</strong> This is a paid assessment. Deleting it will remove all payment configurations.
                  Consider archiving instead if you want to preserve data.
                </span>
              </div>
            )}
            {assessment.attempt_count > 0 ? (
              <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-sm text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This assessment has <strong>{assessment.attempt_count}</strong> attempt(s).
                  It cannot be deleted. Consider archiving it instead.
                </span>
              </div>
            ) : (
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
                <p>This action will:</p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                  <li>Permanently delete the assessment</li>
                  <li>Remove all associated rules and data</li>
                  <li>This action <strong className="text-rose-500">cannot be undone</strong></li>
                </ul>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting || assessment.attempt_count > 0}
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
                  Delete Assessment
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

function AdminEditAssessmentSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Separator orientation="vertical" className="h-6" />
            <div>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-24 mt-1" />
            </div>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
        <div className="space-y-6 mt-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminEditAssessmentPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin edit assessment page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminEditAssessmentContent />
    </ErrorBoundary>
  );
}