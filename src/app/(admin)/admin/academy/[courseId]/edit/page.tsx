// app/(admin)/admin/acaemy/[courseId]/edit/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Crown,
  ArrowLeft,
  User,
  Save,
  CheckCircle2,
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
  RefreshCw,
  Eye,
  ExternalLink,
  Copy,
  Check,
  AlertTriangle,
  Shield,
  Zap,
  Layers,
  BookOpen,
  GraduationCap,
  Award,
  TrendingUp,
  Calendar,
  FileText,
  Video,
  Play,
  Lock,
  Unlock,
  ChevronDown,
  ChevronUp,
  Settings,
  BarChart3,
  Share2,
  QrCode,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { slugify, formatCurrency, getInitials } from '@/lib/utils';

// =============================================
// TYPES - Full Supabase Schema Alignment
// =============================================

interface CourseFormData {
  id: string;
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
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  views: number;
  created_at: string;
  updated_at: string;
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

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
}

function StatsCard({ label, value, icon, color, subValue }: StatsCardProps) {
  return (
    <Card className={cn(
      "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
      "hover:border-primary/20 hover:shadow-lg"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
        </div>
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
          color
        )}>
          {icon}
        </div>
      </div>
    </Card>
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

export default function EditCoursePage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const courseId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingSlug, setIsGeneratingSlug] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);
  const [hasImageChanged, setHasImageChanged] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showUnpublishDialog, setShowUnpublishDialog] = useState(false);
  const [courseSlug, setCourseSlug] = useState('');
  const [originalData, setOriginalData] = useState<CourseFormData | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSlugAvailable, setIsSlugAvailable] = useState<boolean | null>(null);
  const [isCheckingSlug, setIsCheckingSlug] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [copiedSlug, setCopiedSlug] = useState(false);

  const [formData, setFormData] = useState<CourseFormData>({
    id: '',
    title: '',
    slug: '',
    description: '',
    content: '',
    cover_image: null,
    level: 'Beginner',
    category: 'AI Training',
    price_type: 'paid',
    price_amount: 29.00,
    currency: 'USD',
    lemon_squeezy_variant_id: '',
    lemon_squeezy_product_id: '',
    duration: '4 weeks',
    lessons_count: 0,
    skills: [],
    instructor: '',
    instructor_avatar: null,
    instructor_bio: '',
    is_published: false,
    is_featured: false,
    enrolled_count: 0,
    rating: 0,
    reviews_count: 0,
    views: 0,
    created_at: '',
    updated_at: '',
  });

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH COURSE DATA
  // ============================================

  const fetchCourse = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('academy_courses')
        .select('*')
        .eq('id', courseId)
        .single();

      if (error) throw error;

      if (!data) {
        addError('Course not found');
        router.push('/admin/academy');
        return;
      }

      const courseData: CourseFormData = {
        id: data.id,
        title: data.title || '',
        slug: data.slug || '',
        description: data.description || '',
        content: data.content || '',
        cover_image: data.cover_image || null,
        level: data.level || 'Beginner',
        category: data.category || 'AI Training',
        price_type: data.price_type || 'paid',
        price_amount: data.price_amount || 29.00,
        currency: data.currency || 'USD',
        lemon_squeezy_variant_id: data.lemon_squeezy_variant_id || '',
        lemon_squeezy_product_id: data.lemon_squeezy_product_id || '',
        duration: data.duration || '4 weeks',
        lessons_count: data.lessons_count || 0,
        skills: data.skills || [],
        instructor: data.instructor || '',
        instructor_avatar: data.instructor_avatar || null,
        instructor_bio: data.instructor_bio || '',
        is_published: data.is_published || false,
        is_featured: data.is_featured || false,
        enrolled_count: data.enrolled_count || 0,
        rating: data.rating || 0,
        reviews_count: data.reviews_count || 0,
        views: data.views || 0,
        created_at: data.created_at || '',
        updated_at: data.updated_at || '',
      };

      setFormData(courseData);
      setOriginalData(courseData);
      setCoverImagePreview(data.cover_image || null);
      setCourseSlug(data.slug || '');
      setIsSlugAvailable(true);

    } catch (error: any) {
      console.error('Error fetching course:', error);
      addError('Failed to load course');
      router.push('/admin/academy');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, supabase, addError, router, courseId]);

  useEffect(() => {
    if (courseId && isAdmin) {
      fetchCourse();
    }
  }, [courseId, isAdmin, fetchCourse]);

  // ============================================
  // CHECK SLUG AVAILABILITY
  // ============================================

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
          .neq('id', courseId)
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
  }, [formData.slug, courseId, supabase]);

  // ============================================
  // TRACK CHANGES
  // ============================================

  useEffect(() => {
    if (originalData) {
      const hasChanges = JSON.stringify(formData) !== JSON.stringify(originalData) || hasImageChanged;
      setHasChanges(hasChanges);
    }
  }, [formData, originalData, hasImageChanged]);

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

  // Auto-generate slug when title changes (if slug is empty or was auto-generated)
  useEffect(() => {
    if (formData.title && !formData.slug) {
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
  // COVER IMAGE
  // ============================================

  const handleCoverImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      setHasImageChanged(true);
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
    setHasImageChanged(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ============================================
  // UPLOAD IMAGE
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
  // VALIDATE FORM
  // ============================================

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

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
    if (!formData.category) {
      newErrors.category = 'Category is required';
    }
    if (formData.price_type === 'paid' && formData.price_amount <= 0) {
      newErrors.price_amount = 'Price must be greater than 0';
    }
    if (formData.skills.length === 0) {
      newErrors.skills = 'Add at least one skill';
    }
    if (!formData.instructor.trim()) {
      newErrors.instructor = 'Instructor name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============================================
  // SUBMIT FORM
  // ============================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Upload cover image if changed
      let coverImageUrl = formData.cover_image;
      if (coverImageFile) {
        coverImageUrl = await uploadImage(coverImageFile);
      }

      // Check if slug already exists (for other courses)
      const { data: existingCourse } = await supabase
        .from('academy_courses')
        .select('id, slug')
        .eq('slug', formData.slug)
        .neq('id', courseId)
        .single();

      if (existingCourse) {
        addError('A course with this slug already exists. Please change the slug.');
        setIsSubmitting(false);
        return;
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
        is_published: formData.is_published,
        is_featured: formData.is_featured,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('academy_courses')
        .update(courseData)
        .eq('id', courseId);

      if (error) throw error;

      setHasChanges(false);
      setHasImageChanged(false);
      setOriginalData(formData);
      addSuccess(`Course "${formData.title}" updated successfully!`);
      await fetchCourse();

    } catch (error: any) {
      console.error('Error updating course:', error);
      addError(error.message || 'Failed to update course');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // DELETE COURSE
  // ============================================

  const handleDeleteCourse = async () => {
    setIsDeleting(true);

    try {
      // Check if there are enrollments
      const { count } = await supabase
        .from('academy_enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', courseId);

      if (count && count > 0) {
        addError(`Cannot delete this course because it has ${count} enrollment(s)`);
        setShowDeleteDialog(false);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_courses')
        .delete()
        .eq('id', courseId);

      if (error) throw error;

      addSuccess('Course deleted successfully');
      router.push('/admin/academy');

    } catch (error: any) {
      console.error('Error deleting course:', error);
      addError('Failed to delete course');
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  // ============================================
  // UNPUBLISH COURSE
  // ============================================

  const unpublishCourse = async () => {
    try {
      const { error } = await supabase
        .from('academy_courses')
        .update({
          is_published: false,
          updated_at: new Date().toISOString(),
        })
        .eq('id', courseId);

      if (error) throw error;

      setFormData(prev => ({ ...prev, is_published: false }));
      addSuccess('Course unpublished successfully');
      setShowUnpublishDialog(false);
      await fetchCourse();

    } catch (error: any) {
      console.error('Error unpublishing course:', error);
      addError('Failed to unpublish course');
    }
  };

  // ============================================
  // COPY SLUG
  // ============================================

  const copySlug = async () => {
    await navigator.clipboard.writeText(`/academy/${formData.slug}`);
    setCopiedSlug(true);
    addSuccess('Slug copied to clipboard');
    setTimeout(() => setCopiedSlug(false), 2000);
  };

  // ============================================
  // GET LEVEL COLOR
  // ============================================

  const getLevelColor = (level: string) => {
    const found = LEVELS.find(l => l.value === level);
    return found?.color || 'bg-muted/10 text-muted-foreground';
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  if (!formData.id) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold">Course not found</h2>
        <p className="text-muted-foreground text-sm mt-2">The course you're looking for doesn't exist.</p>
        <Link href="/admin/academy">
          <Button className="mt-4">Back to Academy</Button>
        </Link>
      </div>
    );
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
          <Badge variant={formData.is_published ? 'default' : 'secondary'} className="text-xs">
            {formData.is_published ? 'Published' : 'Draft'}
          </Badge>
          {formData.is_featured && (
            <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-xs">
              ⭐ Featured
            </Badge>
          )}
          {hasChanges && (
            <Badge variant="outline" className="text-amber-500 border-amber-500/30 text-xs animate-pulse">
              Unsaved changes
            </Badge>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Edit Course
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Editing "{formData.title}". Make your changes and save.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link href={`/academy/${formData.slug}`} target="_blank">
                    <Button variant="outline" size="sm" className="gap-2">
                      <ExternalLink className="h-4 w-4" />
                      View Course
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent>Preview course on site</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copySlug}
                    className="gap-2"
                  >
                    {copiedSlug ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    Copy Slug
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy course URL slug</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {formData.is_published && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowUnpublishDialog(true)}
                className="gap-2 text-amber-500 hover:text-amber-600 border-amber-500/30"
              >
                <Eye className="h-4 w-4" />
                Unpublish
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDeleteDialog(true)}
              className="gap-2 text-destructive hover:text-destructive border-destructive/30"
              disabled={formData.enrolled_count > 0}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                fetchCourse();
                addSuccess('Course data refreshed');
              }}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <StatsCard
          label="Enrollments"
          value={formData.enrolled_count || 0}
          icon={<Users className="h-5 w-5 text-blue-500" />}
          color="bg-blue-500/10"
        />
        <StatsCard
          label="Rating"
          value={formData.rating?.toFixed(1) || '0.0'}
          icon={<Star className="h-5 w-5 text-amber-500" />}
          color="bg-amber-500/10"
          subValue={`${formData.reviews_count || 0} reviews`}
        />
        <StatsCard
          label="Views"
          value={formData.views || 0}
          icon={<Eye className="h-5 w-5 text-purple-500" />}
          color="bg-purple-500/10"
        />
        <StatsCard
          label="Price"
          value={formData.price_type === 'free' ? 'Free' : formatCurrency(formData.price_amount, formData.currency)}
          icon={<DollarSign className="h-5 w-5 text-emerald-500" />}
          color="bg-emerald-500/10"
        />
        <StatsCard
          label="Lessons"
          value={formData.lessons_count || 0}
          icon={<BookOpen className="h-5 w-5 text-cyan-500" />}
          color="bg-cyan-500/10"
        />
        <StatsCard
          label="Level"
          value={formData.level}
          icon={<GraduationCap className="h-5 w-5 text-rose-500" />}
          color="bg-rose-500/10"
        />
      </div>

      {/* Form Tabs */}
      <Card className="bg-background/60 backdrop-blur-xl border border-border/50">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="p-4">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl">
            <TabsTrigger value="basic" className="gap-2">
              <FileText className="h-4 w-4" />
              Basic Info
            </TabsTrigger>
            <TabsTrigger value="content" className="gap-2">
              <Layers className="h-4 w-4" />
              Content
            </TabsTrigger>
            <TabsTrigger value="instructor" className="gap-2">
              <User className="h-4 w-4" />
              Instructor
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit} className="mt-6">
            {/* Basic Info Tab */}
            <TabsContent value="basic" className="space-y-6">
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
                  <Label className="text-sm font-semibold">Level</Label>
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
                          <span className={cn("px-2 py-0.5 rounded-full text-xs", level.color)}>
                            {level.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            {/* Content Tab */}
            <TabsContent value="content" className="space-y-6">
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
            </TabsContent>

            {/* Instructor Tab */}
            <TabsContent value="instructor" className="space-y-6">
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
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      You can manage lessons in the lessons management page
                    </p>
                  </div>
                </div>
              </div>

              {/* Lemon Squeezy */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-primary" />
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

              {/* Course Settings */}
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
            </TabsContent>

            {/* Submit Actions */}
            <div className="flex items-center gap-3 pt-4 border-t mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/admin/academy')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || !hasChanges}
                className="gap-2 shadow-lg shadow-primary/20"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {formData.is_published ? 'Update Course' : 'Save Draft'}
                  </>
                )}
              </Button>
              {!hasChanges && !isSubmitting && (
                <span className="text-xs text-muted-foreground">No changes to save</span>
              )}
            </div>
          </form>
        </Tabs>
      </Card>

      {/* Unpublish Confirmation Dialog */}
      <AlertDialog open={showUnpublishDialog} onOpenChange={setShowUnpublishDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Unpublish Course
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unpublish "{formData.title}"?
              <br />
              <span className="text-muted-foreground text-sm">
                This will make the course hidden from students. Current enrollments will remain active.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={unpublishCourse}
              className="bg-amber-500 text-amber-50 hover:bg-amber-600"
            >
              Unpublish
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Course
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{formData.title}"?
              <br />
              {formData.enrolled_count > 0 ? (
                <span className="text-destructive block mt-2">
                  ⚠️ This course has {formData.enrolled_count} enrollment(s).
                  You must delete all enrollments first.
                </span>
              ) : (
                <span className="text-muted-foreground text-sm">
                  This action cannot be undone. All course data will be permanently removed.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCourse}
              disabled={isDeleting || formData.enrolled_count > 0}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Course
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}