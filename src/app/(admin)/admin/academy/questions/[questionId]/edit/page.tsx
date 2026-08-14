'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Brain,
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
  Image as ImageIcon,
  Link as LinkIcon,
  Video,
  HelpCircle,
  CheckCircle,
  XCircle,
  Circle,
  Plus as PlusIcon,
  Minus,
  Star,
  Award,
  Crown,
  Sparkles,
  Wand2,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  List as ListIcon,
  ListOrdered,
  Quote,
  Code as CodeIcon,
  AlertTriangle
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface Question {
  id: string;
  course_id: string | null;
  module_id: string | null;
  skill_id: string | null;
  question_text: string;
  question_type: 'multiple_choice' | 'true_false' | 'image_based' | 'matching' | 'ordering';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  topic: string | null;
  points: number;
  explanation: string | null;
  image_url: string | null;
  video_url: string | null;
  reference_url: string | null;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  usage_count: number;
}

interface Option {
  id: string;
  question_id: string;
  option_key: string;
  option_text: string;
  display_order: number;
  is_correct?: boolean;
}

interface Course {
  id: string;
  title: string;
}

interface Module {
  id: string;
  title: string;
  course_id: string;
}

interface Skill {
  id: string;
  name: string;
}

interface QuestionFormData {
  course_id: string;
  module_id: string;
  skill_id: string;
  question_text: string;
  question_type: 'multiple_choice' | 'true_false' | 'image_based' | 'matching' | 'ordering';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  topic: string;
  points: number;
  explanation: string;
  image_url: string;
  video_url: string;
  reference_url: string;
  status: 'draft' | 'published' | 'archived';
}

// =============================================
// CONSTANTS
// =============================================

const QUESTION_TYPES = [
  { value: 'multiple_choice', label: '📝 Multiple Choice', icon: List },
  { value: 'true_false', label: '✅ True/False', icon: CheckCircle },
  { value: 'image_based', label: '🖼️ Image Based', icon: ImageIcon },
  { value: 'matching', label: '🔗 Matching', icon: LinkIcon },
  { value: 'ordering', label: '📋 Ordering', icon: ListOrdered },
];

const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: '🌱 Easy' },
  { value: 'medium', label: '🌿 Medium' },
  { value: 'hard', label: '🚀 Hard' },
  { value: 'expert', label: '🏆 Expert' },
];

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
];

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminEditQuestionContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const supabase = createClient();
  const questionId = params?.questionId as string;

  // State
  const [question, setQuestion] = useState<Question | null>(null);
  const [formData, setFormData] = useState<QuestionFormData>({
    course_id: '',
    module_id: '',
    skill_id: '',
    question_text: '',
    question_type: 'multiple_choice',
    difficulty: 'medium',
    topic: '',
    points: 1,
    explanation: '',
    image_url: '',
    video_url: '',
    reference_url: '',
    status: 'draft',
  });

  const [options, setOptions] = useState<Option[]>([]);
  const [correctOption, setCorrectOption] = useState<string>('');
  const [originalCorrectOption, setOriginalCorrectOption] = useState<string>('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchQuestionData = useCallback(async () => {
    if (!questionId || !isAdmin) return;
    setIsLoading(true);

    try {
      // 1. Fetch question
      const { data: questionData, error: questionError } = await supabase
        .from('academy_exam_questions')
        .select('*')
        .eq('id', questionId)
        .single();

      if (questionError || !questionData) {
        addError('Question not found');
        router.push('/admin/academy/questions');
        return;
      }

      // Get usage count
      const { count: usageCount } = await supabase
        .from('academy_attempt_questions')
        .select('*', { count: 'exact', head: true })
        .eq('question_id', questionId);

      setQuestion({
        ...questionData,
        usage_count: usageCount || 0,
      });

      setFormData({
        course_id: questionData.course_id || '',
        module_id: questionData.module_id || '',
        skill_id: questionData.skill_id || '',
        question_text: questionData.question_text || '',
        question_type: questionData.question_type || 'multiple_choice',
        difficulty: questionData.difficulty || 'medium',
        topic: questionData.topic || '',
        points: questionData.points || 1,
        explanation: questionData.explanation || '',
        image_url: questionData.image_url || '',
        video_url: questionData.video_url || '',
        reference_url: questionData.reference_url || '',
        status: questionData.status || 'draft',
      });

      // 2. Fetch options
      const { data: optionsData, error: optionsError } = await supabase
        .from('academy_question_options')
        .select('*')
        .eq('question_id', questionId)
        .order('display_order', { ascending: true });

      if (optionsError) throw optionsError;
      setOptions(optionsData || []);

      // 3. Fetch correct answer
      const { data: answerData, error: answerError } = await supabase
        .from('academy_question_answers')
        .select('correct_option_id')
        .eq('question_id', questionId)
        .single();

      if (!answerError && answerData) {
        const correctOpt = optionsData?.find(o => o.id === answerData.correct_option_id);
        if (correctOpt) {
          setCorrectOption(correctOpt.option_key);
          setOriginalCorrectOption(correctOpt.option_key);
        }
      }

      // 4. Fetch courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('academy_courses')
        .select('id, title')
        .eq('status', 'published')
        .order('title', { ascending: true });

      if (coursesError) throw coursesError;
      setCourses(coursesData || []);

      // 5. Fetch modules for the selected course
      if (questionData.course_id) {
        const { data: modulesData } = await supabase
          .from('academy_modules')
          .select('id, title, course_id')
          .eq('course_id', questionData.course_id)
          .order('title', { ascending: true });

        if (modulesData) {
          setModules(modulesData);
        }
      }

      // 6. Fetch skills
      const { data: skillsData, error: skillsError } = await supabase
        .from('academy_skills')
        .select('id, name')
        .order('name', { ascending: true });

      if (skillsError) throw skillsError;
      setSkills(skillsData || []);

    } catch (error: any) {
      console.error('Error fetching question:', error);
      addError('Failed to load question data');
    } finally {
      setIsLoading(false);
    }
  }, [questionId, isAdmin, supabase, addError, router]);

  useEffect(() => {
    fetchQuestionData();
  }, [fetchQuestionData]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleChange = (
    field: keyof QuestionFormData,
    value: string | number
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

    // Fetch modules when course changes
    if (field === 'course_id') {
      const fetchModules = async () => {
        const { data } = await supabase
          .from('academy_modules')
          .select('id, title, course_id')
          .eq('course_id', value)
          .order('title', { ascending: true });

        if (data) {
          setModules(data);
          setFormData(prev => ({ ...prev, module_id: '' }));
        }
      };
      fetchModules();
    }
  };

  const handleOptionChange = (index: number, field: keyof Option, value: string) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setOptions(newOptions);
  };

  const addOption = () => {
    if (options.length >= 6) return;
    const newKey = OPTION_KEYS[options.length];
    setOptions([
      ...options,
      {
        id: String(Date.now()),
        question_id: questionId,
        option_key: newKey,
        option_text: '',
        display_order: options.length + 1,
      }
    ]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) {
      addError('Minimum 2 options required');
      return;
    }
    const newOptions = options.filter((_, i) => i !== index);
    // Update display orders
    newOptions.forEach((opt, i) => {
      opt.display_order = i + 1;
      opt.option_key = OPTION_KEYS[i];
    });
    setOptions(newOptions);
    if (correctOption === options[index].option_key) {
      setCorrectOption('');
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.course_id) {
      errors.course_id = 'Please select a course';
    }

    if (!formData.question_text.trim()) {
      errors.question_text = 'Question text is required';
    }

    // Check options
    const hasEmptyOption = options.some(o => !o.option_text.trim());
    if (hasEmptyOption) {
      errors.options = 'All options must have text';
    }

    if (!correctOption) {
      errors.correct_option = 'Please select the correct answer';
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

    setIsSaving(true);

    try {
      // 1. Update question
      const updateData = {
        course_id: formData.course_id || null,
        module_id: formData.module_id || null,
        skill_id: formData.skill_id || null,
        question_text: formData.question_text.trim(),
        question_type: formData.question_type,
        difficulty: formData.difficulty,
        topic: formData.topic || null,
        points: formData.points,
        explanation: formData.explanation || null,
        image_url: formData.image_url || null,
        video_url: formData.video_url || null,
        reference_url: formData.reference_url || null,
        status: formData.status,
        updated_at: new Date().toISOString(),
      };

      const { error: questionError } = await supabase
        .from('academy_exam_questions')
        .update(updateData)
        .eq('id', questionId);

      if (questionError) throw questionError;

      // 2. Update options
      for (const option of options) {
        if (option.id.startsWith('temp_') || !option.id) {
          // New option - insert
          const { error: insertError } = await supabase
            .from('academy_question_options')
            .insert({
              question_id: questionId,
              option_key: option.option_key,
              option_text: option.option_text.trim(),
              display_order: option.display_order,
            });

          if (insertError) throw insertError;
        } else {
          // Existing option - update
          const { error: updateError } = await supabase
            .from('academy_question_options')
            .update({
              option_key: option.option_key,
              option_text: option.option_text.trim(),
              display_order: option.display_order,
            })
            .eq('id', option.id);

          if (updateError) throw updateError;
        }
      }

      // 3. Update correct answer
      if (correctOption !== originalCorrectOption) {
        // Get the correct option ID
        const correctOpt = options.find(o => o.option_key === correctOption);
        if (correctOpt) {
          // Check if answer exists
          const { data: existingAnswer } = await supabase
            .from('academy_question_answers')
            .select('id')
            .eq('question_id', questionId)
            .single();

          if (existingAnswer) {
            // Update existing
            await supabase
              .from('academy_question_answers')
              .update({ correct_option_id: correctOpt.id })
              .eq('question_id', questionId);
          } else {
            // Insert new
            await supabase
              .from('academy_question_answers')
              .insert({
                question_id: questionId,
                correct_option_id: correctOpt.id,
              });
          }
        }
      }

      addSuccess(`Question updated successfully!`);
      fetchQuestionData();

    } catch (error: any) {
      console.error('Error updating question:', error);
      addError(error.message || 'Failed to update question');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!question) return;
    setIsDeleting(true);

    try {
      if (question.usage_count > 0) {
        addError(`Cannot delete question that has been used ${question.usage_count} time(s) in assessments.`);
        setDeleteDialogOpen(false);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_exam_questions')
        .delete()
        .eq('id', questionId);

      if (error) throw error;

      addSuccess(`Question deleted successfully`);
      setDeleteDialogOpen(false);
      router.push('/admin/academy/questions');

    } catch (error: any) {
      console.error('Error deleting question:', error);
      addError('Failed to delete question');
    } finally {
      setIsDeleting(false);
    }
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
          <p className="text-muted-foreground">You don't have permission to edit questions.</p>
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
    return <AdminEditQuestionSkeleton />;
  }

  if (!question) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Brain className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Question Not Found</h2>
          <p className="text-muted-foreground">The question you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/admin/academy/questions')} className="rounded-xl">
            Back to Question Bank
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 max-w-5xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/admin/academy/questions/${questionId}`}>
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold truncate max-w-[200px] md:max-w-xs">
                  Edit Question
                </h1>
                <p className="text-xs text-muted-foreground">Update question details</p>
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
                disabled={question.usage_count > 0}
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
          {/* Basic Information */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Basic Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="course_id" className="text-sm font-medium">
                  Course <span className="text-rose-500">*</span>
                </Label>
                <Select
                  value={formData.course_id}
                  onValueChange={(value) => handleChange('course_id', value)}
                >
                  <SelectTrigger className={cn(
                    "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                    validationErrors.course_id && "border-rose-500/50 focus-visible:ring-rose-500/20"
                  )}>
                    <SelectValue placeholder="Select a course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {validationErrors.course_id && (
                  <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {validationErrors.course_id}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="module_id" className="text-sm font-medium">
                  Module
                </Label>
                <Select
                  value={formData.module_id}
                  onValueChange={(value) => handleChange('module_id', value)}
                >
                  <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                    <SelectValue placeholder="Select a module (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {modules.map((module) => (
                      <SelectItem key={module.id} value={module.id}>
                        {module.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <Label htmlFor="question_text" className="text-sm font-medium">
                Question Text <span className="text-rose-500">*</span>
              </Label>
              <Textarea
                id="question_text"
                placeholder="Enter your question here..."
                value={formData.question_text}
                onChange={(e) => handleChange('question_text', e.target.value)}
                className={cn(
                  "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-[80px]",
                  validationErrors.question_text && "border-rose-500/50 focus-visible:ring-rose-500/20"
                )}
              />
              {validationErrors.question_text && (
                <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {validationErrors.question_text}
                </p>
              )}
            </div>
          </Card>

          {/* Question Type & Settings */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              Question Settings
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="question_type" className="text-sm font-medium">
                  Question Type <span className="text-rose-500">*</span>
                </Label>
                <Select
                  value={formData.question_type}
                  onValueChange={(value: any) => handleChange('question_type', value)}
                >
                  <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {QUESTION_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty" className="text-sm font-medium">
                  Difficulty
                </Label>
                <Select
                  value={formData.difficulty}
                  onValueChange={(value: any) => handleChange('difficulty', value)}
                >
                  <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                    <SelectValue placeholder="Select difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    {DIFFICULTY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="points" className="text-sm font-medium">
                  Points
                </Label>
                <Input
                  id="points"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.points}
                  onChange={(e) => handleChange('points', parseInt(e.target.value) || 1)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="topic" className="text-sm font-medium">
                  Topic
                </Label>
                <Input
                  id="topic"
                  placeholder="e.g., Data Annotation, Image Classification"
                  value={formData.topic}
                  onChange={(e) => handleChange('topic', e.target.value)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="skill_id" className="text-sm font-medium">
                  Skill
                </Label>
                <Select
                  value={formData.skill_id}
                  onValueChange={(value) => handleChange('skill_id', value)}
                >
                  <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                    <SelectValue placeholder="Select a skill (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {skills.map((skill) => (
                      <SelectItem key={skill.id} value={skill.id}>
                        {skill.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-medium">
                  Status
                </Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: any) => handleChange('status', value)}
                >
                  <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          {/* Options */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <List className="h-5 w-5 text-primary" />
                Answer Options <span className="text-rose-500">*</span>
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addOption}
                disabled={options.length >= 6}
                className="gap-2 rounded-xl"
              >
                <Plus className="h-4 w-4" />
                Add Option
              </Button>
            </div>

            {validationErrors.options && (
              <p className="text-xs text-rose-500 flex items-center gap-1 mb-4">
                <AlertCircle className="h-3 w-3" />
                {validationErrors.options}
              </p>
            )}
            {validationErrors.correct_option && (
              <p className="text-xs text-rose-500 flex items-center gap-1 mb-4">
                <AlertCircle className="h-3 w-3" />
                {validationErrors.correct_option}
              </p>
            )}

            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={option.id} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                    {option.option_key}
                  </div>
                  <Input
                    placeholder={`Option ${option.option_key}`}
                    value={option.option_text}
                    onChange={(e) => handleOptionChange(index, 'option_text', e.target.value)}
                    className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 flex-1"
                  />
                  <Button
                    type="button"
                    variant={correctOption === option.option_key ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCorrectOption(option.option_key)}
                    className={cn(
                      "rounded-xl gap-2",
                      correctOption === option.option_key && "bg-emerald-500 hover:bg-emerald-600"
                    )}
                  >
                    {correctOption === option.option_key ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                    Correct
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-muted-foreground hover:text-rose-500"
                    onClick={() => removeOption(index)}
                    disabled={options.length <= 2}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground mt-3">
              Select the correct answer by clicking the "Correct" button. Minimum 2 options required.
            </p>
          </Card>

          {/* Advanced Options */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              Advanced Options
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="explanation" className="text-sm font-medium">
                  Explanation
                </Label>
                <Textarea
                  id="explanation"
                  placeholder="Explain why this answer is correct..."
                  value={formData.explanation}
                  onChange={(e) => handleChange('explanation', e.target.value)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-[80px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="image_url" className="text-sm font-medium">
                  Image URL
                </Label>
                <Input
                  id="image_url"
                  placeholder="https://example.com/image.jpg"
                  value={formData.image_url}
                  onChange={(e) => handleChange('image_url', e.target.value)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="video_url" className="text-sm font-medium">
                  Video URL
                </Label>
                <Input
                  id="video_url"
                  placeholder="https://example.com/video.mp4"
                  value={formData.video_url}
                  onChange={(e) => handleChange('video_url', e.target.value)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference_url" className="text-sm font-medium">
                  Reference URL
                </Label>
                <Input
                  id="reference_url"
                  placeholder="https://example.com/reference"
                  value={formData.reference_url}
                  onChange={(e) => handleChange('reference_url', e.target.value)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
            </div>
          </Card>

          {/* Summary */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Question Type</p>
                <p className="font-medium">{QUESTION_TYPES.find(t => t.value === formData.question_type)?.label}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Difficulty</p>
                <p className="font-medium">{DIFFICULTY_OPTIONS.find(d => d.value === formData.difficulty)?.label}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Points</p>
                <p className="font-medium">{formData.points}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <Badge className={formData.status === 'published' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}>
                  {formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Usage</p>
                <p className="font-medium text-amber-500">{question.usage_count} times</p>
              </div>
              <div>
                <p className="text-muted-foreground">Created</p>
                <p className="font-medium">{formatDate(question.created_at)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Updated</p>
                <p className="font-medium">{formatDate(question.updated_at)}</p>
              </div>
            </div>
          </Card>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
            <Link href={`/admin/academy/questions/${questionId}`}>
              <Button variant="outline" className="rounded-xl gap-2">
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
            <DialogTitle className="text-xl font-bold">Question Preview</DialogTitle>
            <DialogDescription>
              This is how your question will appear to students
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="flex items-center gap-3">
              <Badge className={cn(
                'text-xs font-medium border-0',
                formData.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                formData.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                formData.difficulty === 'hard' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                'bg-purple-500/10 text-purple-500 border-purple-500/20'
              )}>
                {DIFFICULTY_OPTIONS.find(d => d.value === formData.difficulty)?.label}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {QUESTION_TYPES.find(t => t.value === formData.question_type)?.label}
              </Badge>
              <Badge className={formData.status === 'published' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}>
                {formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}
              </Badge>
            </div>

            <h3 className="text-lg font-bold">{formData.question_text || 'Untitled Question'}</h3>

            {formData.image_url && (
              <div className="rounded-xl overflow-hidden border border-border/40 bg-muted/10">
                <img src={formData.image_url} alt="Question" className="w-full max-h-64 object-contain" />
              </div>
            )}

            <div className="space-y-2">
              {options.map((option) => (
                <div
                  key={option.id}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border",
                    correctOption === option.option_key
                      ? "border-emerald-500 bg-emerald-500/5"
                      : "border-border/40"
                  )}
                >
                  <div className={cn(
                    "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                    correctOption === option.option_key
                      ? "bg-emerald-500 text-white"
                      : "bg-muted/20 text-muted-foreground"
                  )}>
                    {option.option_key}
                  </div>
                  <span className="flex-1">{option.option_text || '(Empty)'}</span>
                  {correctOption === option.option_key && (
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                  )}
                </div>
              ))}
            </div>

            {formData.explanation && (
              <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
                <p className="text-sm font-medium text-primary">Explanation</p>
                <p className="text-sm text-muted-foreground mt-1">{formData.explanation}</p>
              </div>
            )}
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
              Delete Question
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this question?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <p className="font-medium text-sm">{question.question_text}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Badge className={cn(
                  'text-[10px] font-medium border-0',
                  question.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                  question.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                  question.difficulty === 'hard' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                  'bg-purple-500/10 text-purple-500 border-purple-500/20'
                )}>
                  {DIFFICULTY_OPTIONS.find(d => d.value === question.difficulty)?.label}
                </Badge>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{QUESTION_TYPES.find(t => t.value === question.question_type)?.label}</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="text-amber-500">Used {question.usage_count} times</span>
              </div>
            </div>
            {question.usage_count > 0 ? (
              <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-sm text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>
                  This question has been used <strong>{question.usage_count}</strong> time(s) in assessments.
                  It cannot be deleted. Consider archiving it instead.
                </span>
              </div>
            ) : (
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
                <p>This action will:</p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                  <li>Permanently delete the question</li>
                  <li>Remove it from all question banks</li>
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
              disabled={isDeleting || question.usage_count > 0}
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
                  Delete Question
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

function AdminEditQuestionSkeleton() {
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
          <Skeleton className="h-64 rounded-2xl" />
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

export default function AdminEditQuestionPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin edit question page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminEditQuestionContent />
    </ErrorBoundary>
  );
}