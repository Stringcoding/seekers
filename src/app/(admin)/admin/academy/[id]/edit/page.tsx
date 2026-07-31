// app/(admin)/admin/academy/[id]/edit/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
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
  RefreshCw,
  Eye,
  ExternalLink,
  Copy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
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
  created_at: string;
  updated_at: string;
}

// =============================================
// CONSTANTS
// =============================================

const CATEGORIES = [
  'AI Training',
  'Prompt Engineering',
  'Data Annotation',
  'Machine Learning',
  'Languages',
  'AI Safety',
  'Career',
  'Software Engineering',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Healthcare',
  'Finance',
  'Legal',
];

const LEVELS = [
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Advanced', label: 'Advanced' },
];

const DURATION_OPTIONS = [
  '2 weeks',
  '3 weeks',
  '4 weeks',
  '6 weeks',
  '8 weeks',
  '12 weeks',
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
];

// =============================================
// COMPONENT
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
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);
  const [hasImageChanged, setHasImageChanged] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showUnpublishDialog, setShowUnpublishDialog] = useState(false);
  const [courseSlug, setCourseSlug] = useState('');
  const [originalData, setOriginalData] = useState<CourseFormData | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const [formData, setFormData] = useState<CourseFormData>({
    id: '',
    title: '',
    slug: '',
    description: '',
    content: '',
    cover_image: null,
    level: 'Beginner',
    category: 'AI Training',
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
        created_at: data.created_at || '',
        updated_at: data.updated_at || '',
      };

      setFormData(courseData);
      setOriginalData(courseData);
      setCoverImagePreview(data.cover_image || null);
      setCourseSlug(data.slug || '');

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

    const slug = formData.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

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
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // ============================================
  // SKILLS MANAGEMENT
  // ============================================

  const addSkill = (skill: string) => {
    const trimmedSkill = skill.trim();
    if (trimmedSkill && !formData.skills.includes(trimmedSkill) && formData.skills.length < 10) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, trimmedSkill],
      }));
      setSkillInput('');
      setShowSkillSuggestions(false);
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove),
    }));
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill(skillInput);
    }
    if (e.key === ',' || e.key === ' ') {
      e.preventDefault();
      addSkill(skillInput);
    }
  };

  const filteredSkillSuggestions = SKILL_SUGGESTIONS
    .filter(skill =>
      skill.toLowerCase().includes(skillInput.toLowerCase()) &&
      !formData.skills.includes(skill)
    )
    .slice(0, 8);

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

    if (file.size > 5 * 1024 * 1024) {
      addError('Image size must be less than 5MB');
      return;
    }

    setCoverImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverImagePreview(reader.result as string);
      setHasImageChanged(true);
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
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!formData.slug.trim()) {
      newErrors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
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
    if (formData.price_amount <= 0) {
      newErrors.price_amount = 'Price must be greater than 0';
    }
    if (formData.skills.length === 0) {
      newErrors.skills = 'Add at least one skill';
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
      fetchCourse();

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
      fetchCourse();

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
    addSuccess('Slug copied to clipboard');
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/academy"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2 group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Academy
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">Edit Course</h1>
            <Badge variant={formData.is_published ? 'default' : 'secondary'} className="text-xs">
              {formData.is_published ? 'Published' : 'Draft'}
            </Badge>
            {hasChanges && (
              <Badge variant="outline" className="text-amber-500 border-amber-500/30 text-xs">
                Unsaved changes
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground text-sm">
            Editing "{formData.title}". Make your changes and save.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Link href={`/academy/${formData.slug}`} target="_blank">
            <Button variant="outline" size="sm" className="gap-2">
              <ExternalLink className="h-4 w-4" />
              View Course
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={copySlug}
            className="gap-2"
          >
            <Copy className="h-4 w-4" />
            Copy Slug
          </Button>
          {formData.is_published && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowUnpublishDialog(true)}
              className="gap-2 text-amber-500 hover:text-amber-600"
            >
              Unpublish
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
            className="gap-2 text-destructive hover:text-destructive"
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

      {/* Course Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Enrollments</p>
              <p className="text-2xl font-bold">{formData.enrolled_count || 0}</p>
            </div>
            <Users className="h-8 w-8 text-muted-foreground/60" />
          </div>
        </Card>
        <Card className="p-4 bg-amber-500/5 border-amber-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Rating</p>
              <p className="text-2xl font-bold text-amber-500">{formData.rating?.toFixed(1) || '0.0'}</p>
            </div>
            <Star className="h-8 w-8 text-amber-500/60" />
          </div>
        </Card>
        <Card className="p-4 bg-primary/5 border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Price</p>
              <p className="text-2xl font-bold text-primary">${formData.price_amount}</p>
            </div>
            <DollarSign className="h-8 w-8 text-primary/60" />
          </div>
        </Card>
        <Card className="p-4 bg-blue-500/5 border-blue-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Lessons</p>
              <p className="text-2xl font-bold text-blue-500">{formData.lessons_count || 0}</p>
            </div>
            <BookOpen className="h-8 w-8 text-blue-500/60" />
          </div>
        </Card>
      </div>

      {/* Form */}
      <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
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
                  className={cn(errors.title && 'border-destructive')}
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
                    Slug <span className="text-destructive">*</span>
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={generateSlug}
                    disabled={isGeneratingSlug || !formData.title}
                    className="h-6 text-xs"
                  >
                    {isGeneratingSlug ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    Generate
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">/academy/</span>
                  <Input
                    id="slug"
                    name="slug"
                    placeholder="mastering-prompt-engineering"
                    value={formData.slug}
                    onChange={handleChange}
                    className={cn('flex-1', errors.slug && 'border-destructive')}
                  />
                </div>
                {errors.slug && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.slug}
                  </p>
                )}
              </div>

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
                  rows={3}
                  className={cn('resize-none', errors.description && 'border-destructive')}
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
                  Course Content <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="content"
                  name="content"
                  placeholder="Write the full course content, lesson plans, and curriculum..."
                  value={formData.content}
                  onChange={handleChange}
                  rows={10}
                  className={cn('resize-none font-mono text-sm', errors.content && 'border-destructive')}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{formData.content.length} characters</span>
                  <span>Min 100 characters</span>
                </div>
                <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
                  <Info className="h-3 w-3 inline mr-1" />
                  Use # for headings, ## for subheadings, and - for lists.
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
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.skills.map((skill) => (
                    <Badge key={skill} className="gap-1 px-2 py-1">
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="hover:text-destructive transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="relative">
                  <Input
                    value={skillInput}
                    onChange={(e) => {
                      setSkillInput(e.target.value);
                      setShowSkillSuggestions(true);
                    }}
                    onKeyDown={handleSkillKeyDown}
                    onFocus={() => setShowSkillSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSkillSuggestions(false), 200)}
                    placeholder="Type a skill and press Enter..."
                    className={cn(errors.skills && 'border-destructive')}
                  />
                  {showSkillSuggestions && filteredSkillSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                      {filteredSkillSuggestions.map((skill) => (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => addSkill(skill)}
                          className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors"
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{formData.skills.length}/10 skills added</span>
                  <span>Press Enter or comma to add</span>
                </div>
                {errors.skills && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.skills}
                  </p>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Publish Settings */}
              <Card className="p-4 border-border/60">
                <h3 className="font-semibold text-sm mb-4">Publish Settings</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Status</Label>
                    <div className="flex items-center gap-3">
                      <Button
                        type="button"
                        variant={formData.is_published ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFormData(prev => ({ ...prev, is_published: true }))}
                        className="flex-1"
                      >
                        Published
                      </Button>
                      <Button
                        type="button"
                        variant={!formData.is_published ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFormData(prev => ({ ...prev, is_published: false }))}
                        className="flex-1"
                      >
                        Draft
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Featured</Label>
                    <Button
                      type="button"
                      variant={formData.is_featured ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFormData(prev => ({ ...prev, is_featured: !prev.is_featured }))}
                      className="w-full"
                    >
                      {formData.is_featured ? '⭐ Featured' : 'Set as Featured'}
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Course URL</Label>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted/50 px-2 py-1 rounded flex-1 truncate">
                        /academy/{formData.slug}
                      </code>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={copySlug}
                        className="h-7 px-2"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Course Details */}
              <Card className="p-4 border-border/60">
                <h3 className="font-semibold text-sm mb-4">Course Details</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Level</Label>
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
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Category</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => handleSelectChange('category', value)}
                    >
                      <SelectTrigger className={cn(errors.category && 'border-destructive')}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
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
                    <Label className="text-xs font-medium text-muted-foreground">Price ($)</Label>
                    <Input
                      type="number"
                      name="price_amount"
                      value={formData.price_amount}
                      onChange={handleNumberChange}
                      step="0.01"
                      min="0.01"
                      className={cn(errors.price_amount && 'border-destructive')}
                    />
                    {errors.price_amount && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.price_amount}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Duration</Label>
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
                    <Label className="text-xs font-medium text-muted-foreground">Lesson Count</Label>
                    <Input
                      type="number"
                      name="lessons_count"
                      value={formData.lessons_count}
                      onChange={handleNumberChange}
                      min="0"
                      className="h-9"
                    />
                  </div>
                </div>
              </Card>

              {/* Instructor */}
              <Card className="p-4 border-border/60">
                <h3 className="font-semibold text-sm mb-4">Instructor</h3>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Name</Label>
                    <Input
                      name="instructor"
                      value={formData.instructor}
                      onChange={handleChange}
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Bio</Label>
                    <Textarea
                      name="instructor_bio"
                      value={formData.instructor_bio}
                      onChange={handleChange}
                      rows={2}
                      className="resize-none text-sm"
                    />
                  </div>
                </div>
              </Card>

              {/* Lemon Squeezy */}
              <Card className="p-4 border-border/60">
                <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-primary" />
                  Lemon Squeezy
                </h3>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Product ID</Label>
                    <Input
                      name="lemon_squeezy_product_id"
                      value={formData.lemon_squeezy_product_id}
                      onChange={handleChange}
                      placeholder="ls_..."
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Variant ID</Label>
                    <Input
                      name="lemon_squeezy_variant_id"
                      value={formData.lemon_squeezy_variant_id}
                      onChange={handleChange}
                      placeholder="var_..."
                      className="h-9"
                    />
                  </div>
                  <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
                    <HelpCircle className="h-3 w-3 inline mr-1" />
                    Get these from your Lemon Squeezy dashboard after creating a product.
                  </div>
                </div>
              </Card>

              {/* Cover Image */}
              <Card className="p-4 border-border/60">
                <h3 className="font-semibold text-sm mb-4">Cover Image</h3>
                <div
                  className={cn(
                    'relative border-2 border-dashed rounded-lg p-4 text-center transition-all cursor-pointer',
                    coverImagePreview
                      ? 'border-primary/50 bg-primary/5'
                      : 'border-muted-foreground/30 hover:border-primary/50'
                  )}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverImageUpload}
                    className="hidden"
                  />
                  {coverImagePreview ? (
                    <div className="relative">
                      <img
                        src={coverImagePreview}
                        alt="Cover preview"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeCoverImage();
                        }}
                        className="absolute top-2 right-2 p-1 bg-background/80 rounded-full hover:bg-destructive/10 transition-colors"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <ImageIcon className="h-8 w-8 mx-auto text-muted-foreground/60" />
                      <p className="text-sm font-medium">Click to upload cover image</p>
                      <p className="text-xs text-muted-foreground">PNG, JPG, or WebP (max 5MB)</p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center gap-3 pt-4 border-t">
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
              className="gap-2"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {formData.is_published ? 'Update' : 'Save Draft'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Unpublish Confirmation Dialog */}
      <Dialog open={showUnpublishDialog} onOpenChange={setShowUnpublishDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Unpublish Course</DialogTitle>
            <DialogDescription>
              Are you sure you want to unpublish "{formData.title}"? This will make it hidden from students.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUnpublishDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={unpublishCourse}
            >
              Unpublish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Course</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{formData.title}"?
              {formData.enrolled_count > 0 ? (
                <span className="text-destructive block mt-2">
                  ⚠️ This course has {formData.enrolled_count} enrollment(s). You must delete all enrollments first.
                </span>
              ) : (
                ' This action cannot be undone.'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteCourse}
              disabled={isDeleting || formData.enrolled_count > 0}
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
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Course Updated Successfully! ✅</DialogTitle>
            <DialogDescription>
              Your course has been updated. Changes are now live.
            </DialogDescription>
          </DialogHeader>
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