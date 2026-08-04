'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  // Navigation & Actions
  ArrowLeft,
  Save,
  Loader2,
  AlertCircle,
  Plus,
  X,
  Trash2,
  Sparkles,
  Eye,
  EyeOff,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  
  // Core UI Icons
  Crown,
  Image as ImageIcon,
  Upload,
  Clock,
  DollarSign,
  Tag,
  Users,
  Star,
  Globe,
  HelpCircle,
  Info,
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
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  BookMarked,
  Target,
  Compass,
  Medal,
  Trophy,
  UsersRound,
  Sparkle,
  Wand2,
  Settings,
  Tag as TagIcon,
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
  Code,
  Link as LinkIcon,
  Image as ImageIcon2,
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
  Code as CodeIcon,
  Image as ImageIcon3,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  
  // Additional icons used in the component
  RefreshCw,
  User,
  AlignLeft as AlignLeftIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ChoicesSelect } from '@/components/ui/choices-select';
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
// TYPES
// =============================================

interface CourseFormData {
  title: string;
  slug: string;
  description: string;
  content: string;
  cover_image: string | null;
  level: string;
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
// CONSTANTS - For Choices.js
// =============================================

const CATEGORIES = [
  { value: 'AI Training', label: '🤖 AI Training' },
  { value: 'Prompt Engineering', label: '💬 Prompt Engineering' },
  { value: 'Data Annotation', label: '📊 Data Annotation' },
  { value: 'Machine Learning', label: '🧠 Machine Learning' },
  { value: 'Languages', label: '🌍 Languages & Linguistics' },
  { value: 'AI Safety', label: '🛡️ AI Safety & Ethics' },
  { value: 'Career', label: '💼 Career Development' },
  { value: 'Software Engineering', label: '💻 Software Engineering' },
  { value: 'Mathematics', label: '📐 Mathematics' },
  { value: 'Physics', label: '⚛️ Physics' },
  { value: 'Chemistry', label: '🧪 Chemistry' },
  { value: 'Biology', label: '🧬 Biology' },
  { value: 'Healthcare', label: '🏥 Healthcare' },
  { value: 'Finance', label: '💰 Finance' },
  { value: 'Legal', label: '⚖️ Legal' },
  { value: 'Education', label: '📚 Education' },
  { value: 'Cybersecurity', label: '🔒 Cybersecurity' },
  { value: 'Computer Vision', label: '👁️ Computer Vision' },
  { value: 'NLP', label: '📝 Natural Language Processing' },
  { value: 'RLHF', label: '🎯 RLHF & Reinforcement' },
];

const LEVELS = [
  { value: 'Beginner', label: '🌱 Beginner' },
  { value: 'Intermediate', label: '🌿 Intermediate' },
  { value: 'Advanced', label: '🚀 Advanced' },
];

const DURATION_OPTIONS = [
  { value: '2 weeks', label: '2 weeks' },
  { value: '3 weeks', label: '3 weeks' },
  { value: '4 weeks', label: '4 weeks' },
  { value: '6 weeks', label: '6 weeks' },
  { value: '8 weeks', label: '8 weeks' },
  { value: '10 weeks', label: '10 weeks' },
  { value: '12 weeks', label: '12 weeks' },
  { value: '16 weeks', label: '16 weeks' },
  { value: '24 weeks', label: '24 weeks' },
];

const SKILL_SUGGESTIONS = [
  'Prompt Engineering', 'AI Training', 'Data Annotation', 'RLHF',
  'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision',
  'Chain-of-Thought', 'Model Evaluation', 'Python', 'PyTorch',
  'TensorFlow', 'LangChain', 'AI Safety', 'Ethics',
  'Red Teaming', 'Linguistics', 'Translation', 'STEM',
  'Mathematics', 'Statistics', 'Data Science', 'JavaScript',
  'React', 'TypeScript', 'Git', 'Docker',
  'Cloud Computing', 'AWS', 'GCP', 'Azure',
  'SQL', 'NoSQL', 'RAG', 'Fine-tuning',
  'LLM', 'GPT', 'Claude', 'Gemini',
  'Bard', 'Midjourney', 'DALL-E', 'Stable Diffusion',
  'Voice AI', 'Speech Recognition', 'Audio Processing', 'Video Processing',
  '3D Modeling', 'Game AI'
];

const CURRENCIES = [
  { value: 'USD', label: '💵 USD - US Dollar' },
  { value: 'EUR', label: '💶 EUR - Euro' },
  { value: 'GBP', label: '💷 GBP - British Pound' },
  { value: 'CAD', label: '🇨🇦 CAD - Canadian Dollar' },
  { value: 'AUD', label: '🇦🇺 AUD - Australian Dollar' },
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
    <div className="space-y-3 px-1 sm:px-0">
      <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
        <span>
          Step <strong className="text-foreground">{currentStep + 1}</strong> of {steps.length}
        </span>
        <span className="bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-semibold">{Math.round(progress)}% Complete</span>
      </div>
      <div className="relative h-2.5 bg-muted/50 rounded-full overflow-hidden p-0.5 border border-border/40">
        <div 
          className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-500 ease-out shadow-sm shadow-primary/30"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="grid grid-cols-4 gap-1 pt-1 text-center">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={cn(
              "flex flex-col items-center gap-1.5 transition-colors group",
              index <= currentStep ? "text-foreground" : "text-muted-foreground/70"
            )}
          >
            <div className={cn(
              "h-7 w-7 sm:h-8 sm:w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300",
              index < currentStep
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                : index === currentStep
                  ? "bg-primary/20 text-primary border-2 border-primary shadow-lg shadow-primary/15 ring-4 ring-primary/10"
                  : "bg-muted text-muted-foreground border border-border/60"
            )}>
              {index < currentStep ? (
                <Check className="h-4 w-4" />
              ) : (
                index + 1
              )}
            </div>
            <span className="text-[11px] font-medium leading-tight line-clamp-1">{step.label}</span>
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
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-2 min-h-[48px] p-3 rounded-2xl bg-background/60 border border-border/50 shadow-inner focus-within:ring-2 focus-within:ring-primary/30 transition-all">
        {tags.map((tag) => (
          <Badge key={tag} variant="secondary" className="gap-1.5 px-3 py-1.5 text-xs rounded-xl bg-primary/10 text-primary border border-primary/20 font-medium shadow-sm hover:bg-primary/15 transition-colors">
            {tag}
            <button
              type="button"
              onClick={() => onRemoveTag(tag)}
              className="hover:text-destructive transition-colors ml-0.5 p-0.5 rounded-full hover:bg-primary/20"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </Badge>
        ))}
        {tags.length === 0 && (
          <span className="text-xs text-muted-foreground/70 italic flex items-center py-1">No skills added yet</span>
        )}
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
          placeholder={tags.length < maxTags ? placeholder : `Max ${maxTags} tags reached`}
          disabled={tags.length >= maxTags}
          className={cn(
            "h-11 rounded-2xl bg-background/60 border-border/50 px-4 focus-visible:ring-2 focus-visible:ring-primary/30 transition-all",
            error && 'border-destructive focus-visible:ring-destructive'
          )}
        />
      </div>
      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="absolute z-20 w-full mt-1 rounded-2xl bg-card/95 backdrop-blur-2xl border border-border/50 shadow-2xl p-2 max-h-52 overflow-y-auto animate-in fade-in-50 slide-in-from-top-2 duration-200">
          {filteredSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                onAddTag(suggestion);
                setInput('');
                setShowSuggestions(false);
              }}
              className="w-full text-left px-3.5 py-2 text-sm rounded-xl hover:bg-primary/10 hover:text-primary transition-colors font-medium flex items-center justify-between"
            >
              <span>{suggestion}</span>
              <Plus className="h-3.5 w-3.5 opacity-60" />
            </button>
          ))}
        </div>
      )}
      {error && (
        <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
      <p className="text-xs text-muted-foreground flex items-center justify-between pt-0.5">
        <span className="flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 text-primary" />
          Press Enter or comma to add
        </span>
        <span className="font-medium text-foreground/80">{tags.length}/{maxTags} added</span>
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
          .maybeSingle();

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
    const filePath = `course-images/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('course-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      // Try alternative bucket
      const { error: fallbackError } = await supabase.storage
        .from('public')
        .upload(filePath, file);

      if (fallbackError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('public')
        .getPublicUrl(filePath);

      return urlData.publicUrl;
    }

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
      const firstError = Object.keys(errors)[0];
      const element = document.querySelector(`[name="${firstError}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);

    try {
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
      <div className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 rounded-xl" />
            <Skeleton className="h-4 w-64 rounded-xl" />
          </div>
          <Skeleton className="h-10 w-32 rounded-2xl" />
        </div>
        <Skeleton className="h-[600px] w-full rounded-3xl" />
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
    <TooltipProvider>
      <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto px-3 sm:px-6 py-4 md:py-8">
        {/* Ambient Background */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
          <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
          <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
        </div>

        {/* Header */}
        <div className="flex flex-col gap-4">
          <Link
            href="/admin/academy"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors group w-fit"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Academy
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card/40 backdrop-blur-xl p-4 sm:p-6 rounded-3xl border border-border/40 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 shadow-lg shadow-primary/10 flex-shrink-0">
                <Sparkles className="h-7 w-7 text-primary" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/75 bg-clip-text text-transparent">
                    Create New Course
                  </h1>
                  <Badge variant="outline" className="text-[11px] rounded-full px-2.5 py-0.5 border-primary/30 text-primary font-semibold">
                    Admin Portal
                  </Badge>
                </div>
                <p className="text-muted-foreground text-xs sm:text-sm">
                  Design and publish professional AI training curricula for students.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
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
                className="gap-2 rounded-2xl h-10 px-4 bg-card/80 border-border/50 hover:bg-card hover:border-primary/40 shadow-sm transition-all text-xs sm:text-sm font-medium"
              >
                <RefreshCw className="h-4 w-4" />
                Reset Form
              </Button>
            </div>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="bg-card/40 backdrop-blur-xl p-4 sm:p-6 rounded-3xl border border-border/40 shadow-sm">
          <FormProgressBar steps={stepStatuses} currentStep={currentStep} />
        </div>

        {/* Main Card / Form */}
        <Card className="p-4 sm:p-8 md:p-10 bg-card/60 backdrop-blur-2xl border border-border/50 shadow-xl rounded-3xl overflow-hidden relative">
          <div className="absolute -top-24 -right-24 w-56 h-56 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-56 h-56 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <form className="space-y-8 relative z-10">
            {currentStep === 0 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                <div className="flex items-center gap-3.5 pb-4 border-b border-border/40">
                  <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold tracking-tight">Basic Information</h2>
                    <p className="text-xs sm:text-sm text-muted-foreground">Define your course title, unique URL identifier, category, and target level.</p>
                  </div>
                </div>

                {/* Title */}
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-semibold flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-primary" />
                    Course Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="e.g., Mastering Prompt Engineering"
                    value={formData.title}
                    onChange={handleChange}
                    className={cn(
                      "h-12 rounded-2xl bg-background/60 border-border/50 text-base px-4 focus-visible:ring-2 focus-visible:ring-primary/40 transition-all shadow-sm",
                      errors.title && 'border-destructive focus-visible:ring-destructive'
                    )}
                  />
                  {errors.title && (
                    <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
                      <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                      {errors.title}
                    </p>
                  )}
                </div>

                {/* Slug */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <Label htmlFor="slug" className="text-sm font-semibold flex items-center gap-1.5">
                      <Link2 className="h-4 w-4 text-primary" />
                      URL Slug <span className="text-destructive">*</span>
                    </Label>
                    <div className="flex items-center gap-2">
                      {isCheckingSlug && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" /> Checking...
                        </span>
                      )}
                      {isSlugAvailable !== null && formData.slug && !isCheckingSlug && (
                        isSlugAvailable ? (
                          <span className="flex items-center gap-1 text-xs text-emerald-500 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Available
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-destructive font-medium">
                            <AlertCircle className="h-3.5 w-3.5" /> Taken
                          </span>
                        )
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={generateSlug}
                        disabled={isGeneratingSlug || !formData.title}
                        className="h-8 text-xs rounded-xl hover:bg-primary/10 hover:text-primary gap-1"
                      >
                        {isGeneratingSlug ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Sparkles className="h-3 w-3" />
                        )}
                        Auto-generate
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center rounded-2xl bg-background/60 border border-border/50 overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-primary/40 transition-all">
                    <span className="text-xs sm:text-sm font-mono text-muted-foreground whitespace-nowrap bg-muted/50 px-3.5 py-3 border-r border-border/40">
                      /academy/
                    </span>
                    <Input
                      id="slug"
                      name="slug"
                      placeholder="mastering-prompt-engineering"
                      value={formData.slug}
                      onChange={handleChange}
                      className={cn(
                        'flex-1 h-12 rounded-none bg-transparent border-0 font-mono text-sm px-4 focus-visible:ring-0 focus-visible:ring-offset-0',
                        errors.slug && 'text-destructive'
                      )}
                    />
                  </div>
                  {errors.slug && (
                    <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
                      <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                      {errors.slug}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5 pt-0.5">
                    <Info className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                    URL-friendly identifier. Lowercase letters, numbers, and hyphens only.
                  </p>
                </div>

                {/* Category & Level */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold flex items-center gap-1.5">
                      <Tag className="h-4 w-4 text-primary" />
                      Category <span className="text-destructive">*</span>
                    </Label>
                    <ChoicesSelect
                      value={formData.category}
                      onChange={(value) => handleSelectChange('category', value)}
                      options={CATEGORIES}
                      placeholder="Select category..."
                      className="h-12 rounded-2xl bg-background/60 border-border/50"
                    />
                    {errors.category && (
                      <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
                        <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                        {errors.category}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold flex items-center gap-1.5">
                      <Target className="h-4 w-4 text-primary" />
                      Level <span className="text-destructive">*</span>
                    </Label>
                    <ChoicesSelect
                      value={formData.level}
                      onChange={(value) => handleSelectChange('level', value)}
                      options={LEVELS}
                      placeholder="Select level..."
                      className="h-12 rounded-2xl bg-background/60 border-border/50"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                <div className="flex items-center gap-3.5 pb-4 border-b border-border/40">
                  <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold tracking-tight">Course Content</h2>
                    <p className="text-xs sm:text-sm text-muted-foreground">Provide a compelling description and complete markdown curriculum content.</p>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm font-semibold flex items-center gap-1.5">
                    <AlignLeft className="h-4 w-4 text-primary" />
                    Short Description <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Write a compelling summary of what students will achieve..."
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    className={cn(
                      'rounded-2xl bg-background/60 border-border/50 p-4 text-sm leading-relaxed resize-none focus-visible:ring-2 focus-visible:ring-primary/40 transition-all shadow-sm',
                      errors.description && 'border-destructive focus-visible:ring-destructive'
                    )}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground px-1">
                    <span className={cn(formData.description.length < 50 && formData.description.length > 0 ? "text-amber-500 font-medium" : "")}>
                      {formData.description.length} characters
                    </span>
                    <span className="font-medium text-foreground/80">Minimum 50 characters</span>
                  </div>
                  {errors.description && (
                    <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
                      <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                      {errors.description}
                    </p>
                  )}
                </div>

                {/* Content */}
                <div className="space-y-2">
                  <Label htmlFor="content" className="text-sm font-semibold flex items-center gap-1.5">
                    <Code className="h-4 w-4 text-primary" />
                    Full Curriculum Content <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="content"
                    name="content"
                    placeholder="Write the full course curriculum, modules, and learning outcomes in markdown..."
                    value={formData.content}
                    onChange={handleChange}
                    rows={12}
                    className={cn(
                      'rounded-2xl bg-background/60 border-border/50 p-4 text-sm font-mono leading-relaxed resize-y focus-visible:ring-2 focus-visible:ring-primary/40 transition-all shadow-sm',
                      errors.content && 'border-destructive focus-visible:ring-destructive'
                    )}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground px-1">
                    <span className={cn(formData.content.length < 100 && formData.content.length > 0 ? "text-amber-500 font-medium" : "")}>
                      {formData.content.length} characters
                    </span>
                    <span className="font-medium text-foreground/80">Minimum 100 characters</span>
                  </div>
                  <div className="bg-muted/30 p-4 rounded-2xl border border-border/40 text-xs text-muted-foreground space-y-2">
                    <p className="flex items-center gap-1.5 font-semibold text-foreground">
                      <Info className="h-4 w-4 text-primary flex-shrink-0" />
                      Markdown formatting guidelines:
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 list-disc list-inside ml-1">
                      <li># Heading 1, ## Heading 2, ### Heading 3</li>
                      <li>- Bullet points or 1. Numbered lists</li>
                      <li>**Bold** and *italic* text formatting</li>
                      <li>[Link Text](url) and inline `code` blocks</li>
                    </ul>
                  </div>
                  {errors.content && (
                    <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
                      <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                      {errors.content}
                    </p>
                  )}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                <div className="flex items-center gap-3.5 pb-4 border-b border-border/40">
                  <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold tracking-tight">Skills & Instructor</h2>
                    <p className="text-xs sm:text-sm text-muted-foreground">Specify key skills taught and instructor profile credentials.</p>
                  </div>
                </div>

                {/* Skills */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold flex items-center gap-1.5">
                    <TagIcon className="h-4 w-4 text-primary" />
                    Target Skills <span className="text-destructive">*</span>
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
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label htmlFor="instructor" className="text-sm font-semibold flex items-center gap-1.5">
                      <User className="h-4 w-4 text-primary" />
                      Instructor Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="instructor"
                      name="instructor"
                      placeholder="e.g., Jane Doe"
                      value={formData.instructor}
                      onChange={handleChange}
                      className={cn(
                        "h-12 rounded-2xl bg-background/60 border-border/50 px-4 focus-visible:ring-2 focus-visible:ring-primary/40 transition-all shadow-sm",
                        errors.instructor && 'border-destructive focus-visible:ring-destructive'
                      )}
                    />
                    {errors.instructor && (
                      <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
                        <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                        {errors.instructor}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="instructor_bio" className="text-sm font-semibold flex items-center gap-1.5">
                      <FileTextIcon className="h-4 w-4 text-primary" />
                      Instructor Biography
                    </Label>
                    <Textarea
                      id="instructor_bio"
                      name="instructor_bio"
                      placeholder="Brief background and expertise of the instructor..."
                      value={formData.instructor_bio}
                      onChange={handleChange}
                      rows={3}
                      className="rounded-2xl bg-background/60 border-border/50 p-4 text-sm leading-relaxed resize-none focus-visible:ring-2 focus-visible:ring-primary/40 transition-all shadow-sm"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground px-1">
                      <span>{formData.instructor_bio.length} characters</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                <div className="flex items-center gap-3.5 pb-4 border-b border-border/40">
                  <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold tracking-tight">Pricing & Settings</h2>
                    <p className="text-xs sm:text-sm text-muted-foreground">Configure pricing options, checkout integration IDs, and publish status.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Pricing */}
                  <div className="space-y-4 bg-muted/20 p-5 rounded-3xl border border-border/40">
                    <Label className="text-sm font-semibold flex items-center gap-1.5">
                      <DollarSign className="h-4 w-4 text-primary" />
                      Course Pricing Type
                    </Label>
                    <div className="flex items-center gap-3">
                      <Button
                        type="button"
                        variant={formData.price_type === 'free' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleSelectChange('price_type', 'free')}
                        className={cn(
                          "flex-1 rounded-2xl h-11 font-semibold transition-all text-sm",
                          formData.price_type === 'free' && "shadow-md shadow-primary/25"
                        )}
                      >
                        Free Course
                      </Button>
                      <Button
                        type="button"
                        variant={formData.price_type === 'paid' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleSelectChange('price_type', 'paid')}
                        className={cn(
                          "flex-1 rounded-2xl h-11 font-semibold transition-all text-sm",
                          formData.price_type === 'paid' && "shadow-md shadow-primary/25"
                        )}
                      >
                        Paid Course
                      </Button>
                    </div>

                    {formData.price_type === 'paid' && (
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <div className="flex-1 space-y-2">
                          <Label className="text-xs text-muted-foreground font-medium">Price Amount</Label>
                          <Input
                            type="number"
                            name="price_amount"
                            value={formData.price_amount}
                            onChange={handleNumberChange}
                            step="0.01"
                            min="0.01"
                            className={cn(
                              "h-11 rounded-2xl bg-background/60 border-border/50 px-4 focus-visible:ring-2 focus-visible:ring-primary/40 transition-all shadow-sm",
                              errors.price_amount && 'border-destructive focus-visible:ring-destructive'
                            )}
                          />
                        </div>
                        <div className="w-full sm:w-44 space-y-2">
                          <Label className="text-xs text-muted-foreground font-medium">Currency</Label>
                          <ChoicesSelect
                            value={formData.currency}
                            onChange={(value) => handleSelectChange('currency', value)}
                            options={CURRENCIES}
                            placeholder="Currency"
                            className="h-11 rounded-2xl bg-background/60 border-border/50"
                          />
                        </div>
                      </div>
                    )}
                    {errors.price_amount && (
                      <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
                        <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                        {errors.price_amount}
                      </p>
                    )}
                  </div>

                  {/* Duration & Lessons */}
                  <div className="space-y-4 bg-muted/20 p-5 rounded-3xl border border-border/40">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-primary" />
                        Estimated Duration
                      </Label>
                      <ChoicesSelect
                        value={formData.duration}
                        onChange={(value) => handleSelectChange('duration', value)}
                        options={DURATION_OPTIONS}
                        placeholder="Select duration..."
                        className="h-11 rounded-2xl bg-background/60 border-border/50"
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <Label className="text-sm font-semibold flex items-center gap-1.5">
                        <Layers className="h-4 w-4 text-primary" />
                        Initial Lesson Count
                      </Label>
                      <Input
                        type="number"
                        name="lessons_count"
                        value={formData.lessons_count}
                        onChange={handleNumberChange}
                        min="0"
                        className="h-11 rounded-2xl bg-background/60 border-border/50 px-4 focus-visible:ring-2 focus-visible:ring-primary/40 transition-all shadow-sm"
                      />
                      <p className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
                        <Info className="h-3 w-3 text-primary flex-shrink-0" />
                        Lessons can be managed in detail post-creation.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Lemon Squeezy */}
                <div className="space-y-3 pt-2">
                  <Label className="text-sm font-semibold flex items-center gap-2">
                    <Coins className="h-4 w-4 text-amber-500" />
                    Lemon Squeezy Integration
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground font-medium">Product ID</Label>
                      <Input
                        name="lemon_squeezy_product_id"
                        value={formData.lemon_squeezy_product_id}
                        onChange={handleChange}
                        placeholder="ls_..."
                        className="h-11 rounded-2xl bg-background/60 border-border/50 px-4 font-mono text-sm focus-visible:ring-2 focus-visible:ring-primary/40 transition-all shadow-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground font-medium">Variant ID</Label>
                      <Input
                        name="lemon_squeezy_variant_id"
                        value={formData.lemon_squeezy_variant_id}
                        onChange={handleChange}
                        placeholder="var_..."
                        className="h-11 rounded-2xl bg-background/60 border-border/50 px-4 font-mono text-sm focus-visible:ring-2 focus-visible:ring-primary/40 transition-all shadow-sm"
                      />
                    </div>
                  </div>
                  <div className="bg-muted/30 p-4 rounded-2xl border border-border/40 text-xs text-muted-foreground flex items-start gap-3">
                    <HelpCircle className="h-5 w-5 flex-shrink-0 mt-0.5 text-primary" />
                    <span className="leading-relaxed">
                      Retrieve these IDs from your Lemon Squeezy dashboard product configuration. These are necessary to process paid course transactions securely.
                    </span>
                  </div>
                </div>

                {/* Settings Toggles */}
                <div className="space-y-3 pt-2">
                  <Label className="text-sm font-semibold">Course Visibility & Flags</Label>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-2xl border border-border/50 bg-background/40 hover:border-primary/40 transition-all shadow-sm">
                      <div className="flex items-center gap-3.5">
                        <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                          <Crown className="h-5 w-5 text-amber-500" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">Featured Course</p>
                          <p className="text-xs text-muted-foreground">Promote and display prominently on the academy homepage.</p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.is_featured}
                        onCheckedChange={(checked) => handleSwitchChange('is_featured', checked)}
                        className="data-[state=checked]:bg-primary"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-2xl border border-border/50 bg-background/40 hover:border-primary/40 transition-all shadow-sm">
                      <div className="flex items-center gap-3.5">
                        <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                          <Shield className="h-5 w-5 text-emerald-500" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">Immediate Publication</p>
                          <p className="text-xs text-muted-foreground">
                            {formData.is_published ? 'Course will be instantly visible to students.' : 'Course will remain hidden as a draft.'}
                          </p>
                        </div>
                      </div>
                      <Badge variant={formData.is_published ? 'default' : 'secondary'} className="px-3 py-1 font-semibold">
                        {formData.is_published ? 'Published' : 'Draft'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation / Action Footer */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-6 border-t border-border/40">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 0}
                className="rounded-2xl h-12 px-6 font-semibold border-border/60 hover:bg-muted/40 w-full sm:w-auto transition-all"
              >
                <ChevronRight className="h-4 w-4 mr-2 rotate-180" />
                Previous Step
              </Button>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
                {currentStep < 3 ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="rounded-2xl h-12 px-8 font-bold bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all w-full sm:w-auto"
                  >
                    Next Step
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={(e) => handleSubmit(e, false)}
                      disabled={isSubmitting}
                      className="rounded-2xl h-12 px-6 font-semibold border-border/60 hover:bg-muted/40 w-full sm:w-auto transition-all"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Save as Draft
                    </Button>
                    <Button
                      type="button"
                      onClick={(e) => handleSubmit(e, true)}
                      disabled={isSubmitting}
                      className="rounded-2xl h-12 px-8 font-bold bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all w-full sm:w-auto"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Sparkles className="h-4 w-4 mr-2" />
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
          <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/50 shadow-2xl p-6 sm:p-8">
            <DialogHeader className="space-y-3">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              </div>
              <DialogTitle className="text-xl sm:text-2xl font-bold text-center tracking-tight">
                Course Successfully Created!
              </DialogTitle>
              <DialogDescription className="text-center text-muted-foreground text-sm">
                &ldquo;{createdCourse?.title}&rdquo; is ready. Choose your next step below:
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="p-3.5 rounded-2xl bg-muted/30 border border-border/40 space-y-1.5">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Public Academy URL</p>
                <div className="flex items-center gap-2">
                  <code className="text-xs text-primary bg-primary/10 px-3 py-2 rounded-xl flex-1 truncate font-mono">
                    /academy/{createdCourse?.slug}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 flex-shrink-0 rounded-xl hover:bg-primary/10"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `${window.location.origin}/academy/${createdCourse?.slug}`
                      );
                      addSuccess('Link copied to clipboard');
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <Button
                  onClick={() => router.push(`/admin/academy/${createdCourse?.slug}/lessons`)}
                  className="rounded-2xl h-12 gap-2 font-bold bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                >
                  <Layers className="h-4 w-4" />
                  Add Course Lessons
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push(`/academy/${createdCourse?.slug}`)}
                  className="rounded-2xl h-12 gap-2 border-border/60 hover:bg-muted/40 font-semibold"
                >
                  <Eye className="h-4 w-4" />
                  Preview Course Page
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowSuccessDialog(false);
                    router.push('/admin/academy');
                  }}
                  className="rounded-2xl h-11 hover:bg-muted/40 font-medium text-muted-foreground hover:text-foreground"
                >
                  Return to Academy Dashboard
                </Button>
              </div>
            </div>

            <DialogFooter className="sm:justify-center pt-2">
              <Button 
                variant="outline" 
                onClick={() => setShowSuccessDialog(false)} 
                className="rounded-2xl w-full sm:w-auto px-6 h-11 border-border/60"
              >
                Close Dialog
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}