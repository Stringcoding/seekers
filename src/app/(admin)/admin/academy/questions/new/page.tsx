'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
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
  Upload,
  Trash,
  FileImage,
  FileVideo,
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
// SUPABASE CLIENT (Stable - outside component)
// =============================================

const supabase = createClient();

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface QuestionFormData {
  course_id: string;
  exam_id: string;  // ✅ NEW: Link to assessment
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

interface Option {
  id: string;
  option_key: string;
  option_text: string;
  display_order: number;
  is_correct?: boolean;
}

interface Course {
  id: string;
  title: string;
}

interface Exam {
  id: string;
  title: string;
  slug: string;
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

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminCreateQuestionContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { isAdmin, user } = useAuth();

  // Form state
  const [formData, setFormData] = useState<QuestionFormData>({
    course_id: '',
    exam_id: '',  // ✅ NEW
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

  const [options, setOptions] = useState<Option[]>([
    { id: '1', option_key: 'A', option_text: '', display_order: 1 },
    { id: '2', option_key: 'B', option_text: '', display_order: 2 },
    { id: '3', option_key: 'C', option_text: '', display_order: 3 },
    { id: '4', option_key: 'D', option_text: '', display_order: 4 },
  ]);

  const [correctOption, setCorrectOption] = useState<string>('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);  // ✅ NEW
  const [modules, setModules] = useState<Module[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'basic' | 'options' | 'advanced'>('basic');

  // Upload states
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // ============================================
  // FETCH DATA (Defined with useCallback)
  // ============================================

  const fetchData = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoading(true);

    try {
      // Fetch courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('academy_courses')
        .select('id, title')
        .eq('status', 'published')
        .order('title', { ascending: true });

      if (coursesError) throw coursesError;
      setCourses(coursesData || []);

      // ✅ NEW: Fetch exams
      const { data: examsData, error: examsError } = await supabase
        .from('academy_exams')
        .select('id, title, slug')
        .eq('status', 'published')
        .order('title', { ascending: true });

      if (examsError) throw examsError;
      setExams(examsData || []);

      // Fetch skills
      const { data: skillsData, error: skillsError } = await supabase
        .from('academy_skills')
        .select('id, name')
        .order('name', { ascending: true });

      if (skillsError) throw skillsError;
      setSkills(skillsData || []);

      // Set default course if available
      if (coursesData && coursesData.length > 0) {
        setFormData(prev => ({ ...prev, course_id: coursesData[0].id }));
        const { data: modulesData } = await supabase
          .from('academy_modules')
          .select('id, title, course_id')
          .eq('course_id', coursesData[0].id)
          .order('title', { ascending: true });

        if (modulesData) {
          setModules(modulesData);
        }
      }

    } catch (error: any) {
      console.error('Error fetching data:', error);
      addError('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, addError]);

  // ============================================
  // EFFECTS
  // ============================================

  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (isAdmin && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      fetchData();
    }
  }, [isAdmin, fetchData]);

  // ============================================
  // UPLOAD HANDLERS
  // ============================================

  const uploadFile = async (file: File, folder: 'images' | 'videos'): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${generateSlug(file.name)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { data, error } = await supabase.storage
      .from('question-assets')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      throw error;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('question-assets')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addError('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      addError('Image must be less than 5MB');
      return;
    }

    setIsUploadingImage(true);
    setUploadProgress(0);

    try {
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const publicUrl = await uploadFile(file, 'images');

      clearInterval(progressInterval);
      setUploadProgress(100);

      setFormData(prev => ({ ...prev, image_url: publicUrl }));
      addSuccess('Image uploaded successfully!');

    } catch (error: any) {
      console.error('Upload error:', error);
      addError(error.message || 'Failed to upload image');
    } finally {
      setIsUploadingImage(false);
      setUploadProgress(0);
    }
  };

  const handleVideoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      addError('Please upload a video file');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      addError('Video must be less than 50MB');
      return;
    }

    setIsUploadingVideo(true);
    setUploadProgress(0);

    try {
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const publicUrl = await uploadFile(file, 'videos');

      clearInterval(progressInterval);
      setUploadProgress(100);

      setFormData(prev => ({ ...prev, video_url: publicUrl }));
      addSuccess('Video uploaded successfully!');

    } catch (error: any) {
      console.error('Upload error:', error);
      addError(error.message || 'Failed to upload video');
    } finally {
      setIsUploadingVideo(false);
      setUploadProgress(0);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, image_url: '' }));
  };

  const removeVideo = () => {
    setFormData(prev => ({ ...prev, video_url: '' }));
  };

  // ============================================
  // HANDLERS
  // ============================================

  const handleChange = (
    field: keyof QuestionFormData,
    value: string | number
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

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
      { id: String(Date.now()), option_key: newKey, option_text: '', display_order: options.length + 1 }
    ]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) {
      addError('Minimum 2 options required');
      return;
    }
    const newOptions = options.filter((_, i) => i !== index);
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

    if (!formData.exam_id) {  // ✅ NEW: Validate exam_id
      errors.exam_id = 'Please select an assessment';
    }

    if (!formData.question_text.trim()) {
      errors.question_text = 'Question text is required';
    }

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
      const questionData = {
        course_id: formData.course_id || null,
        exam_id: formData.exam_id || null,  // ✅ NEW: Link to assessment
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
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data: question, error: questionError } = await supabase
        .from('academy_exam_questions')
        .insert(questionData)
        .select()
        .single();

      if (questionError) throw questionError;

      const optionsData = options.map((opt) => ({
        question_id: question.id,
        option_key: opt.option_key,
        option_text: opt.option_text.trim(),
        display_order: opt.display_order,
        is_correct: opt.option_key === correctOption,  // ✅ Set correct flag directly
      }));

      const { error: optionsError } = await supabase
        .from('academy_question_options')
        .insert(optionsData);

      if (optionsError) throw optionsError;

      addSuccess('Question created successfully!');
      router.push(`/admin/academy/questions/${question.id}`);

    } catch (error: any) {
      console.error('Error creating question:', error);
      addError(error.message || 'Failed to create question');
    } finally {
      setIsSaving(false);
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
          <p className="text-muted-foreground">You don&apos;t have permission to create questions.</p>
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
    return <AdminCreateQuestionSkeleton />;
  }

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
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 max-w-5xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin/academy/questions">
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold">Create New Question</h1>
                <p className="text-xs text-muted-foreground">Add a new question to the question bank</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setPreviewDialogOpen(true)}
                className="gap-2 rounded-xl"
                disabled={!formData.question_text}
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSaving}
                className="gap-2 rounded-xl shadow-lg shadow-primary/20"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Create Question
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
              {/* Course */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Course <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.course_id}
                  onChange={(e) => handleChange('course_id', e.target.value)}
                  className={cn(
                    "w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all",
                    validationErrors.course_id && "border-rose-500/50 focus-visible:ring-rose-500/20"
                  )}
                >
                  <option value="">Select a course...</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
                {validationErrors.course_id && (
                  <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {validationErrors.course_id}
                  </p>
                )}
              </div>

              {/* ✅ NEW: Assessment */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Assessment <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.exam_id}
                  onChange={(e) => handleChange('exam_id', e.target.value)}
                  className={cn(
                    "w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all",
                    validationErrors.exam_id && "border-rose-500/50 focus-visible:ring-rose-500/20"
                  )}
                >
                  <option value="">Select an assessment...</option>
                  {exams.map((exam) => (
                    <option key={exam.id} value={exam.id}>
                      {exam.title}
                    </option>
                  ))}
                </select>
                {validationErrors.exam_id && (
                  <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {validationErrors.exam_id}
                  </p>
                )}
              </div>

              {/* Module */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Module
                </label>
                <select
                  value={formData.module_id}
                  onChange={(e) => handleChange('module_id', e.target.value)}
                  className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
                >
                  <option value="">Select a module (optional)...</option>
                  {modules.map((module) => (
                    <option key={module.id} value={module.id}>
                      {module.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Skill */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Skill
                </label>
                <select
                  value={formData.skill_id}
                  onChange={(e) => handleChange('skill_id', e.target.value)}
                  className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
                >
                  <option value="">Select a skill (optional)...</option>
                  {skills.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.name}
                    </option>
                  ))}
                </select>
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
                  "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-20",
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
              {/* Question Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Question Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.question_type}
                  onChange={(e) => handleChange('question_type', e.target.value)}
                  className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
                >
                  {QUESTION_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Difficulty */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Difficulty
                </label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => handleChange('difficulty', e.target.value)}
                  className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
                >
                  {DIFFICULTY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Points */}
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

              {/* Topic */}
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

              {/* Status */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full h-12 rounded-2xl bg-background/60 border-white/10 px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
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
                  <div className="shrink-0 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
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
              Select the correct answer by clicking the &quot;Correct&quot; button. Minimum 2 options required.
            </p>
          </Card>

          {/* Advanced Options with Upload */}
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
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-20"
                />
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Image</Label>
                <div className="flex flex-col gap-2">
                  {formData.image_url ? (
                    <div className="relative rounded-xl overflow-hidden border border-border/40 bg-muted/10">
                      <Image
                        src={formData.image_url}
                        alt="Uploaded image"
                        width={200}
                        height={150}
                        className="object-contain w-full h-32"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={removeImage}
                        className="absolute top-2 right-2 rounded-xl"
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('image-upload')?.click()}
                        disabled={isUploadingImage}
                        className="flex-1 rounded-xl gap-2"
                      >
                        {isUploadingImage ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Uploading... {uploadProgress}%
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4" />
                            Upload Image
                          </>
                        )}
                      </Button>
                      <Input
                        id="image-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </div>
                  )}
                  {formData.image_url && (
                    <Input
                      value={formData.image_url}
                      onChange={(e) => handleChange('image_url', e.target.value)}
                      placeholder="Or enter image URL"
                      className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                    />
                  )}
                  <p className="text-xs text-muted-foreground">
                    Max 5MB. Supported: JPG, PNG, GIF, WebP
                  </p>
                </div>
              </div>

              {/* Video Upload */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Video</Label>
                <div className="flex flex-col gap-2">
                  {formData.video_url ? (
                    <div className="relative rounded-xl overflow-hidden border border-border/40 bg-muted/10 p-4">
                      <div className="flex items-center gap-3">
                        <FileVideo className="h-8 w-8 text-primary" />
                        <span className="text-sm text-muted-foreground truncate flex-1">
                          {formData.video_url.split('/').pop() || 'Video uploaded'}
                        </span>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={removeVideo}
                          className="rounded-xl"
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                      <video
                        src={formData.video_url}
                        controls
                        className="mt-2 w-full rounded-xl max-h-48"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('video-upload')?.click()}
                        disabled={isUploadingVideo}
                        className="flex-1 rounded-xl gap-2"
                      >
                        {isUploadingVideo ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Uploading... {uploadProgress}%
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4" />
                            Upload Video
                          </>
                        )}
                      </Button>
                      <Input
                        id="video-upload"
                        type="file"
                        accept="video/*"
                        onChange={handleVideoUpload}
                        className="hidden"
                      />
                    </div>
                  )}
                  {formData.video_url && (
                    <Input
                      value={formData.video_url}
                      onChange={(e) => handleChange('video_url', e.target.value)}
                      placeholder="Or enter video URL"
                      className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                    />
                  )}
                  <p className="text-xs text-muted-foreground">
                    Max 50MB. Supported: MP4, WebM, MOV, AVI
                  </p>
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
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
              {formData.topic && (
                <div>
                  <p className="text-muted-foreground">Topic</p>
                  <p className="font-medium">{formData.topic}</p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Options</p>
                <p className="font-medium">{options.length} options</p>
              </div>
            </div>
          </Card>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
            <Link href="/admin/academy/questions">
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
                  Creating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Create Question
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
              <div className="relative rounded-xl overflow-hidden border border-border/40 bg-muted/10 w-full h-64">
                <Image
                  src={formData.image_url}
                  alt="Question image"
                  fill
                  className="object-contain"
                />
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
                    "shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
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
    </div>
  );
}

// =============================================
// SKELETON
// =============================================

function AdminCreateQuestionSkeleton() {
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

export default function AdminCreateQuestionPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin create question page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminCreateQuestionContent />
    </ErrorBoundary>
  );
}