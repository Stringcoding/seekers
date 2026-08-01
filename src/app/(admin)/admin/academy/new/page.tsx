// app/(admin)/admin/academy/new/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Crown,
  ArrowLeft,
  Save,
  Loader2,
  AlertCircle,
  Plus,
  X,
  Image as ImageIcon,
  Upload,
  Trash2,
  Sparkles,
  Clock,
  DollarSign,
  Tag,
  Users,
  Star,
  Globe,
  HelpCircle,
  Info,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Shield,
  FileText,
  Layers,
  BookOpen,
  GraduationCap,
  Award,
  Zap,
  Coins,
  Calendar,
  Briefcase,
  Building,
  Mail,
  Phone,
  Globe2,
  MapPin,
  Link2,
  Copy,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { Skeleton } from '@/components/ui/skeleton';

// =============================================
// UTILITY FUNCTIONS
// =============================================

const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// =============================================
// TYPES - Full Supabase Schema Alignment
// =============================================

interface CourseFormData {
  title: string;
  slug: string;
  description: string;
  content: string;
  cover_image: string | null;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  price_type: 'free' | 'paid';
  price_amount: number;
  currency: string;
  lemon_squeezy_variant_id: string;
  lemon_squeezy_product_id: string;
  duration: string;
  lessons_count: number;
  skills: string[];
  instructor: string;
  instructor_avatar: string | null;
  instructor_bio: string;
  is_published: boolean;
  is_featured: boolean;
}

interface FormErrors {
  title?: string;
  slug?: string;
  description?: string;
  content?: string;
  category?: string;
  price_amount?: string;
  skills?: string;
  instructor?: string;
  [key: string]: string | undefined;
}

// =============================================
// CONSTANTS
// =============================================

const CATEGORIES = [
  { value: 'AI Training', label: 'AI Training', icon: '🤖' },
  { value: 'Prompt Engineering', label: 'Prompt Engineering', icon: '💬' },
  { value: 'Data Annotation', label: 'Data Annotation', icon: '📊' },
  { value: 'Machine Learning', label: 'Machine Learning', icon: '🧠' },
  { value: 'Languages', label: 'Languages & Linguistics', icon: '🌍' },
  { value: 'AI Safety', label: 'AI Safety & Ethics', icon: '🛡️' },
  { value: 'Career', label: 'Career Development', icon: '💼' },
  { value: 'Software Engineering', label: 'Software Engineering', icon: '💻' },
  { value: 'Mathematics', label: 'Mathematics', icon: '📐' },
  { value: 'Physics', label: 'Physics', icon: '⚛️' },
  { value: 'Chemistry', label: 'Chemistry', icon: '🧪' },
  { value: 'Biology', label: 'Biology', icon: '🧬' },
  { value: 'Healthcare', label: 'Healthcare', icon: '🏥' },
  { value: 'Finance', label: 'Finance', icon: '💰' },
  { value: 'Legal', label: 'Legal', icon: '⚖️' },
  { value: 'Education', label: 'Education', icon: '📚' },
  { value: 'Cybersecurity', label: 'Cybersecurity', icon: '🔒' },
  { value: 'Computer Vision', label: 'Computer Vision', icon: '👁️' },
  { value: 'NLP', label: 'Natural Language Processing', icon: '📝' },
  { value: 'RLHF', label: 'RLHF & Reinforcement', icon: '🎯' },
];

const LEVELS = [
  { value: 'Beginner', label: 'Beginner', color: 'bg-emerald-500/10 text-emerald-500' },
  { value: 'Intermediate', label: 'Intermediate', color: 'bg-amber-500/10 text-amber-500' },
  { value: 'Advanced', label: 'Advanced', color: 'bg-red-500/10 text-red-500' },
];

const DURATION_OPTIONS = [
  '2 weeks',
  '3 weeks',
  '4 weeks',
  '6 weeks',
  '8 weeks',
  '10 weeks',
  '12 weeks',
  '16 weeks',
  '24 weeks',
];

const SKILL_SUGGESTIONS = [
  'Prompt Engineering',
  'AI Training',
  'Data Annotation',
  'RLHF',
  'Machine Learning',
  'Deep Learning',
  'NLP',
  'Computer Vision',
  'Chain-of-Thought',
  'Model Evaluation',
  'Python',
  'PyTorch',
  'TensorFlow',
  'LangChain',
  'AI Safety',
  'Ethics',
  'Red Teaming',
  'Linguistics',
  'Translation',
  'STEM',
  'Mathematics',
  'Statistics',
  'Data Science',
  'JavaScript',
  'React',
  'TypeScript',
  'Git',
  'Docker',
  'Cloud Computing',
  'AWS',
  'GCP',
  'Azure',
  'SQL',
  'NoSQL',
  'RAG',
  'Fine-tuning',
  'LLM',
  'GPT',
  'Claude',
  'Gemini',
  'Bard',
  'Midjourney',
  'DALL-E',
  'Stable Diffusion',
  'Voice AI',
  'Speech Recognition',
  'Audio Processing',
  'Video Processing',
  '3D Modeling',
  'Game AI',
];

const CURRENCIES = [
  { value: 'USD', label: 'USD - US Dollar' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'GBP', label: 'GBP - British Pound' },
  { value: 'CAD', label: 'CAD - Canadian Dollar' },
  { value: 'AUD', label: 'AUD - Australian Dollar' },
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface ProgressBarProps {
  steps: { id: string; label: string; completed: boolean }[];
  currentStep: number;
}

function FormProgressBar({ steps, currentStep }: ProgressBarProps) {
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Step {currentStep + 1} of {steps.length}
        </span>
        <span>{Math.round(progress)}% Complete</span>
      </div>
      <Progress value={progress} className="h-1.5" />
      <div className="flex justify-between text-xs">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={cn(
              "flex flex-col items-center gap-0.5 transition-colors",
              index <= currentStep ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <div className={cn(
              "h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-medium transition-colors",
              index < currentStep
                ? "bg-primary text-white"
                : index === currentStep
                  ? "bg-primary/20 text-primary border border-primary/50"
                  : "bg-muted text-muted-foreground"
            )}>
              {index < currentStep ? (
                <Check className="h-3 w-3" />
              ) : (
                index + 1
              )}
            </div>
            <span className="hidden sm:block">{step.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface TagInputProps {
  tags: string[];
  suggestions: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  placeholder?: string;
  maxTags?: number;
  error?: string;
}

function TagInput({
  tags,
  suggestions,
  onAddTag,
  onRemoveTag,
  placeholder = 'Type a tag...',
  maxTags = 10,
  error,
}: TagInputProps) {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredSuggestions = suggestions
    .filter(s => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s))
    .slice(0, 8);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
      e.preventDefault();
      const value = input.trim();
      if (value && tags.length < maxTags) {
        onAddTag(value);
        setInput('');
        setShowSuggestions(false);
      }
    }
    if (e.key === 'Backspace' && !input && tags.length > 0) {
      onRemoveTag(tags[tags.length - 1]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <Badge key={tag} variant="secondary" className="gap-1 px-2.5 py-1 text-xs">
            {tag}
            <button
              type="button"
              onClick={() => onRemoveTag(tag)}
              className="hover:text-destructive transition-colors ml-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
      <div className="relative">
        <Input
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setShowSuggestions(true);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          placeholder={tags.length < maxTags ? placeholder : `Max ${maxTags} tags`}
          disabled={tags.length >= maxTags}
          className={cn(error && 'border-destructive')}
        />
        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto p-1">
            {filteredSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  onAddTag(suggestion);
                  setInput('');
                  setShowSuggestions(false);
                }}
                className="w-full text-left px-3 py-1.5 text-sm rounded hover:bg-muted transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-destructive flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        {tags.length}/{maxTags} tags • Press Enter or comma to add
      </p>
    </div>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function CreateCoursePage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingSlug, setIsGeneratingSlug] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [createdCourse, setCreatedCourse] = useState<{ slug: string; title: string } | null>(null);
  const [isSlugAvailable, setIsSlugAvailable] = useState<boolean | null>(null);
  const [isCheckingSlug, setIsCheckingSlug] = useState(false);

  const [formData, setFormData] = useState<CourseFormData>({
    title: '',
    slug: '',
    description: '',
    content: '',
    cover_image: null,
    level: 'Beginner',
    category: 'AI Training',
    price_type: 'paid',
    price_amount: 29.99,
    currency: 'USD',
    lemon_squeezy_variant_id: '',
    lemon_squeezy_product_id: '',
    duration: '4 weeks',
    lessons_count: 0,
    skills: [],
    instructor: user?.user_metadata?.full_name || 'AI Seeker Academy',
    instructor_avatar: null,
    instructor_bio: '',
    is_published: false,
    is_featured: false,
  });

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Check slug availability
  useEffect(() => {
    const checkSlug = async () => {
      if (!formData.slug || formData.slug.length < 3) {
        setIsSlugAvailable(null);
        return;
      }

      setIsCheckingSlug(true);
      try {
        const { data } = await supabase
          .from('academy_courses')
          .select('slug')
          .eq('slug', formData.slug)
          .single();

        setIsSlugAvailable(!data);
      } catch {
        setIsSlugAvailable(true);
      } finally {
        setIsCheckingSlug(false);
      }
    };

    const timer = setTimeout(checkSlug, 500);
    return () => clearTimeout(timer);
  }, [formData.slug, supabase]);

  // ============================================
  // GENERATE SLUG
  // ============================================

  const generateSlug = useCallback(() => {
    if (!formData.title.trim()) return;

    setIsGeneratingSlug(true);
    const slug = slugify(formData.title);
    setFormData(prev => ({ ...prev, slug }));
    setIsGeneratingSlug(false);
  }, [formData.title]);

  // Auto-generate slug when title changes
  useEffect(() => {
    if (!formData.slug && formData.title) {
      generateSlug();
    }
  }, [formData.title, formData.slug, generateSlug]);

  // ============================================
  // HANDLE FORM CHANGES
  // ============================================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value === '' ? 0 : parseFloat(value) || 0,
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  // ============================================
  // SKILLS MANAGEMENT
  // ============================================

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !formData.skills.includes(trimmed) && formData.skills.length < 15) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, trimmed],
      }));
      if (errors.skills) {
        setErrors(prev => ({ ...prev, skills: undefined }));
      }
    }
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill),
    }));
  };

  // ============================================
  // COVER IMAGE HANDLING
  // ============================================

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addError('Please upload an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      addError('Image size must be less than 10MB');
      return;
    }

    setIsUploadingImage(true);
    setCoverImageFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverImagePreview(reader.result as string);
      setIsUploadingImage(false);
    };
    reader.onerror = () => {
      addError('Failed to read image file');
      setIsUploadingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const removeCoverImage = () => {
    setCoverImageFile(null);
    setCoverImagePreview(null);
    setFormData(prev => ({ ...prev, cover_image: null }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ============================================
  // UPLOAD IMAGE TO STORAGE
  // ============================================

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `academy/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('course-images')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage
      .from('course-images')
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  };

  // ============================================
  // VALIDATION
  // ============================================

  const validateStep = (step: number): boolean => {
    const newErrors: FormErrors = {};

    switch (step) {
      case 0: // Basic Info
        if (!formData.title.trim()) {
          newErrors.title = 'Title is required';
        }
        if (!formData.slug.trim()) {
          newErrors.slug = 'Slug is required';
        } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
          newErrors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
        } else if (!isSlugAvailable) {
          newErrors.slug = 'Slug is already taken';
        }
        if (!formData.category) {
          newErrors.category = 'Category is required';
        }
        break;

      case 1: // Description & Content
        if (!formData.description.trim()) {
          newErrors.description = 'Description is required';
        } else if (formData.description.length < 50) {
          newErrors.description = 'Description should be at least 50 characters';
        }
        if (!formData.content.trim()) {
          newErrors.content = 'Course content is required';
        } else if (formData.content.length < 100) {
          newErrors.content = 'Content should be at least 100 characters';
        }
        break;

      case 2: // Skills & Instructor
        if (formData.skills.length === 0) {
          newErrors.skills = 'Add at least one skill';
        }
        if (!formData.instructor.trim()) {
          newErrors.instructor = 'Instructor name is required';
        }
        break;

      case 3: // Pricing & Settings
        if (formData.price_type === 'paid' && formData.price_amount <= 0) {
          newErrors.price_amount = 'Price must be greater than 0';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateForm = (): boolean => {
    const allErrors: FormErrors = {};

    if (!formData.title.trim()) allErrors.title = 'Title is required';
    if (!formData.slug.trim()) allErrors.slug = 'Slug is required';
    if (!formData.category) allErrors.category = 'Category is required';
    if (!formData.description.trim()) allErrors.description = 'Description is required';
    if (!formData.content.trim()) allErrors.content = 'Content is required';
    if (formData.skills.length === 0) allErrors.skills = 'Add at least one skill';
    if (!formData.instructor.trim()) allErrors.instructor = 'Instructor is required';
    if (formData.price_type === 'paid' && formData.price_amount <= 0) {
      allErrors.price_amount = 'Price must be greater than 0';
    }

    setErrors(allErrors);
    return Object.keys(allErrors).length === 0;
  };

  // ============================================
  // STEPS NAVIGATION
  // ============================================

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const steps = [
    { id: 'basic', label: 'Basic Info' },
    { id: 'content', label: 'Content' },
    { id: 'skills', label: 'Skills & Instructor' },
    { id: 'pricing', label: 'Pricing & Settings' },
  ];

  const stepStatuses = steps.map((_, index) => ({
    ...steps[index],
    completed: index < currentStep,
  }));

  // ============================================
  // SUBMIT FORM
  // ============================================

  const handleSubmit = async (e: React.FormEvent, publish = false) => {
    e.preventDefault();
    if (!validateForm()) {
      // Scroll to first error
      const firstError = Object.keys(errors)[0];
      const element = document.querySelector(`[name="${firstError}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload cover image if exists
      let coverImageUrl = formData.cover_image;
      if (coverImageFile) {
        coverImageUrl = await uploadImage(coverImageFile);
      }

      const courseData = {
        title: formData.title.trim(),
        slug: formData.slug,
        description: formData.description.trim(),
        content: formData.content.trim(),
        cover_image: coverImageUrl,
        level: formData.level,
        category: formData.category,
        price_type: formData.price_type,
        price_amount: formData.price_amount,
        currency: formData.currency,
        lemon_squeezy_variant_id: formData.lemon_squeezy_variant_id || null,
        lemon_squeezy_product_id: formData.lemon_squeezy_product_id || null,
        duration: formData.duration,
        lessons_count: formData.lessons_count || 0,
        skills: formData.skills,
        instructor: formData.instructor.trim(),
        instructor_avatar: formData.instructor_avatar || null,
        instructor_bio: formData.instructor_bio.trim(),
        is_published: publish,
        is_featured: formData.is_featured,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('academy_courses')
        .insert(courseData)
        .select()
        .single();

      if (error) throw error;

      setCreatedCourse({
        slug: formData.slug,
        title: formData.title,
      });

      setShowSuccessDialog(true);

      addSuccess(
        publish
          ? `Course "${formData.title}" published successfully!`
          : `Course "${formData.title}" saved as draft!`
      );

    } catch (error: any) {
      console.error('Error saving course:', error);
      addError(error.message || 'Failed to save course');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/academy"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Academy
          </Link>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Create New Course
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Create a new course for the AI Seeker Academy
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFormData({
                  title: '',
                  slug: '',
                  description: '',
                  content: '',
                  cover_image: null,
                  level: 'Beginner',
                  category: 'AI Training',
                  price_type: 'paid',
                  price_amount: 29.99,
                  currency: 'USD',
                  lemon_squeezy_variant_id: '',
                  lemon_squeezy_product_id: '',
                  duration: '4 weeks',
                  lessons_count: 0,
                  skills: [],
                  instructor: user?.user_metadata?.full_name || 'AI Seeker Academy',
                  instructor_avatar: null,
                  instructor_bio: '',
                  is_published: false,
                  is_featured: false,
                });
                setCoverImageFile(null);
                setCoverImagePreview(null);
                setErrors({});
                setCurrentStep(0);
                addSuccess('Form reset');
              }}
              className="gap-2"
            >
              Reset
            </Button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <FormProgressBar steps={stepStatuses} currentStep={currentStep} />

      {/* Form */}
      <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
        <form className="space-y-8">
          {currentStep === 0 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Basic Information
              </h2>
              <Separator />

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-semibold">
                  Course Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="e.g., Mastering Prompt Engineering"
                  value={formData.title}
                  onChange={handleChange}
                  className={cn(
                    "text-base",
                    errors.title && 'border-destructive focus-visible:ring-destructive'
                  )}
                />
                {errors.title && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.title}
                  </p>
                )}
              </div>

              {/* Slug */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="slug" className="text-sm font-semibold">
                    URL Slug <span className="text-destructive">*</span>
                  </Label>
                  <div className="flex items-center gap-2">
                    {isCheckingSlug && (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    )}
                    {isSlugAvailable !== null && formData.slug && (
                      isSlugAvailable ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-destructive" />
                      )
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={generateSlug}
                      disabled={isGeneratingSlug || !formData.title}
                      className="h-7 text-xs"
                    >
                      {isGeneratingSlug ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Sparkles className="h-3 w-3" />
                      )}
                      Generate
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    /academy/
                  </span>
                  <Input
                    id="slug"
                    name="slug"
                    placeholder="mastering-prompt-engineering"
                    value={formData.slug}
                    onChange={handleChange}
                    className={cn(
                      'flex-1 font-mono text-sm',
                      errors.slug && 'border-destructive focus-visible:ring-destructive'
                    )}
                  />
                </div>
                {errors.slug && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.slug}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  URL-friendly identifier. Use lowercase letters, numbers, and hyphens only.
                </p>
              </div>

              {/* Category & Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">
                    Category <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => handleSelectChange('category', value)}
                  >
                    <SelectTrigger className={cn(errors.category && 'border-destructive')}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          <span className="flex items-center gap-2">
                            <span>{cat.icon}</span>
                            {cat.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.category}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold">
                    Level <span className="text-destructive">*</span>
                  </Label>
                  {/* ✅ FIXED: Removed explicit type annotation, let TypeScript infer */}
                  <Select
                    value={formData.level}
                    onValueChange={(value) => handleSelectChange('level', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LEVELS.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          <span className="flex items-center gap-2">
                            <span className={cn("px-2 py-0.5 rounded-full text-xs", level.color)}>
                              {level.label}
                            </span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Course Content
              </h2>
              <Separator />

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-semibold">
                  Description <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Write a compelling course description..."
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className={cn(
                    'resize-none',
                    errors.description && 'border-destructive focus-visible:ring-destructive'
                  )}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{formData.description.length} characters</span>
                  <span>Min 50 characters</span>
                </div>
                {errors.description && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="content" className="text-sm font-semibold">
                  Full Content <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="content"
                  name="content"
                  placeholder="Write the full course content, curriculum, and learning outcomes..."
                  value={formData.content}
                  onChange={handleChange}
                  rows={12}
                  className={cn(
                    'resize-none font-mono text-sm',
                    errors.content && 'border-destructive focus-visible:ring-destructive'
                  )}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{formData.content.length} characters</span>
                  <span>Min 100 characters</span>
                </div>
                <div className="bg-muted/30 p-3 rounded-lg text-xs text-muted-foreground space-y-1">
                  <p className="flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    Markdown formatting supported:
                  </p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li># Heading 1, ## Heading 2, ### Heading 3</li>
                    <li>- Bullet points</li>
                    <li>1. Numbered lists</li>
                    <li>**Bold** and *italic* text</li>
                    <li>[Links](url) and `code` blocks</li>
                  </ul>
                </div>
                {errors.content && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.content}
                  </p>
                )}
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Skills & Instructor
              </h2>
              <Separator />

              {/* Skills */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  Skills <span className="text-destructive">*</span>
                </Label>
                <TagInput
                  tags={formData.skills}
                  suggestions={SKILL_SUGGESTIONS}
                  onAddTag={addSkill}
                  onRemoveTag={removeSkill}
                  placeholder="Type a skill and press Enter..."
                  maxTags={15}
                  error={errors.skills}
                />
              </div>

              {/* Instructor */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="instructor" className="text-sm font-semibold">
                    Instructor Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="instructor"
                    name="instructor"
                    placeholder="e.g., John Doe"
                    value={formData.instructor}
                    onChange={handleChange}
                    className={cn(errors.instructor && 'border-destructive')}
                  />
                  {errors.instructor && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.instructor}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="instructor_bio" className="text-sm font-semibold">
                    Instructor Bio
                  </Label>
                  <Textarea
                    id="instructor_bio"
                    name="instructor_bio"
                    placeholder="Brief bio about the instructor..."
                    value={formData.instructor_bio}
                    onChange={handleChange}
                    rows={3}
                    className="resize-none"
                  />
                  <p className="text-xs text-muted-foreground">
                    {formData.instructor_bio.length} characters
                  </p>
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-primary" />
                Pricing & Settings
              </h2>
              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Pricing */}
                <div className="space-y-4">
                  <Label className="text-sm font-semibold">Pricing</Label>
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant={formData.price_type === 'free' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleSelectChange('price_type', 'free')}
                      className="flex-1"
                    >
                      Free
                    </Button>
                    <Button
                      type="button"
                      variant={formData.price_type === 'paid' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleSelectChange('price_type', 'paid')}
                      className="flex-1"
                    >
                      Paid
                    </Button>
                  </div>

                  {formData.price_type === 'paid' && (
                    <div className="flex gap-3">
                      <div className="flex-1 space-y-2">
                        <Label className="text-xs text-muted-foreground">Amount</Label>
                        <Input
                          type="number"
                          name="price_amount"
                          value={formData.price_amount}
                          onChange={handleNumberChange}
                          step="0.01"
                          min="0.01"
                          className={cn(errors.price_amount && 'border-destructive')}
                        />
                      </div>
                      <div className="w-32 space-y-2">
                        <Label className="text-xs text-muted-foreground">Currency</Label>
                        <Select
                          value={formData.currency}
                          onValueChange={(value) => handleSelectChange('currency', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CURRENCIES.map((c) => (
                              <SelectItem key={c.value} value={c.value}>
                                {c.value}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                  {errors.price_amount && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.price_amount}
                    </p>
                  )}
                </div>

                {/* Duration & Lessons */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Duration</Label>
                    <Select
                      value={formData.duration}
                      onValueChange={(value) => handleSelectChange('duration', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DURATION_OPTIONS.map((duration) => (
                          <SelectItem key={duration} value={duration}>
                            {duration}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Lesson Count</Label>
                    <Input
                      type="number"
                      name="lessons_count"
                      value={formData.lessons_count}
                      onChange={handleNumberChange}
                      min="0"
                      className="h-10"
                    />
                    <p className="text-xs text-muted-foreground">
                      You can add lessons after creating the course
                    </p>
                  </div>
                </div>
              </div>

              {/* Lemon Squeezy */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  <Coins className="h-4 w-4 text-primary" />
                  Lemon Squeezy Integration
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Product ID</Label>
                    <Input
                      name="lemon_squeezy_product_id"
                      value={formData.lemon_squeezy_product_id}
                      onChange={handleChange}
                      placeholder="ls_..."
                      className="h-9 font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Variant ID</Label>
                    <Input
                      name="lemon_squeezy_variant_id"
                      value={formData.lemon_squeezy_variant_id}
                      onChange={handleChange}
                      placeholder="var_..."
                      className="h-9 font-mono text-sm"
                    />
                  </div>
                </div>
                <div className="bg-muted/30 p-3 rounded-lg text-xs text-muted-foreground flex items-start gap-2">
                  <HelpCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>
                    Get these IDs from your Lemon Squeezy dashboard after creating a product.
                    Required for paid courses to process payments.
                  </span>
                </div>
              </div>

              {/* Settings */}
              <div className="space-y-4">
                <Label className="text-sm font-semibold">Course Settings</Label>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center">
                      <Crown className="h-4 w-4 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Featured Course</p>
                      <p className="text-xs text-muted-foreground">Display on homepage</p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.is_featured}
                    onCheckedChange={(checked) => handleSwitchChange('is_featured', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <Shield className="h-4 w-4 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Publish Status</p>
                      <p className="text-xs text-muted-foreground">
                        {formData.is_published ? 'Visible to students' : 'Hidden from students'}
                      </p>
                    </div>
                  </div>
                  <Badge variant={formData.is_published ? 'default' : 'secondary'}>
                    {formData.is_published ? 'Published' : 'Draft'}
                  </Badge>
                </div>
              </div>
            </div>
          )}


          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0}
            >
              Previous
            </Button>

            <div className="flex items-center gap-2">
              {currentStep < 3 ? (
                <Button
                  type="button"
                  onClick={nextStep}
                  className="gap-2"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={(e) => handleSubmit(e, false)}
                    disabled={isSubmitting}
                    className="gap-2"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Save Draft
                  </Button>
                  <Button
                    type="button"
                    onClick={(e) => handleSubmit(e, true)}
                    disabled={isSubmitting}
                    className="gap-2"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    Publish Course
                  </Button>
                </>
              )}
            </div>
          </div>
        </form>
      </Card>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
              </div>
              Course Created Successfully! 🎉
            </DialogTitle>
            <DialogDescription>
              {createdCourse?.title} has been created. What would you like to do next?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-lg border border-border/50">
              <p className="text-sm font-medium mb-1">Course URL:</p>
              <div className="flex items-center gap-2">
                <code className="text-xs text-primary bg-primary/10 px-2 py-1 rounded flex-1 truncate">
                  /academy/{createdCourse?.slug}
                </code>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 flex-shrink-0"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `${window.location.origin}/academy/${createdCourse?.slug}`
                    );
                    addSuccess('Link copied to clipboard');
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button
                onClick={() => router.push(`/admin/academy/${createdCourse?.slug}/lessons`)}
                className="gap-2"
              >
                <Layers className="h-4 w-4" />
                Add Lessons
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push(`/academy/${createdCourse?.slug}`)}
                className="gap-2"
              >
                <Eye className="h-4 w-4" />
                Preview Course
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setShowSuccessDialog(false);
                  router.push('/admin/academy');
                }}
              >
                Go to Academy Dashboard
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSuccessDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}