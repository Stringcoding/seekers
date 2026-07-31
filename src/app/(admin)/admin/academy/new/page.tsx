// app/(admin)/admin/academy/new/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface CourseFormData {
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

export default function CreateCoursePage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingSlug, setIsGeneratingSlug] = useState(false);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);
  const [skillInput, setSkillInput] = useState('');
  const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [createdCourseSlug, setCreatedCourseSlug] = useState('');

  const [formData, setFormData] = useState<CourseFormData>({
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
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    // If title changes and slug is auto-generated, update slug
    if (name === 'title' && !formData.slug) {
      generateSlug();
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
      // Upload cover image if exists
      let coverImageUrl = formData.cover_image;
      if (coverImageFile) {
        coverImageUrl = await uploadImage(coverImageFile);
      }

      // Check if slug already exists
      const { data: existingCourse } = await supabase
        .from('academy_courses')
        .select('slug')
        .eq('slug', formData.slug)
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
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('academy_courses')
        .insert(courseData)
        .select()
        .single();

      if (error) throw error;

      setCreatedCourseSlug(formData.slug);
      setShowSuccessDialog(true);

      addSuccess(`Course "${formData.title}" created successfully!`);

    } catch (error: any) {
      console.error('Error creating course:', error);
      addError(error.message || 'Failed to create course');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // PUBLISH COURSE
  // ============================================

  const publishCourse = async () => {
    if (!validateForm()) return;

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
        is_published: true,
        is_featured: formData.is_featured,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('academy_courses')
        .insert(courseData)
        .select()
        .single();

      if (error) throw error;

      setCreatedCourseSlug(formData.slug);
      setShowSuccessDialog(true);

      addSuccess(`Course "${formData.title}" published successfully!`);

    } catch (error: any) {
      console.error('Error publishing course:', error);
      addError(error.message || 'Failed to publish course');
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
          <h1 className="text-2xl font-bold tracking-tight">Create New Course</h1>
          <p className="text-muted-foreground text-sm">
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
                price_amount: 29.00,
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
              setSkillInput('');
              setErrors({});
              addSuccess('Form reset');
            }}
            className="gap-2"
          >
            Reset
          </Button>
        </div>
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
              disabled={isSubmitting}
              className="gap-2"
              variant="outline"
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
              onClick={publishCourse}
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
          </div>
        </form>
      </Card>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Course Created Successfully! 🎉</DialogTitle>
            <DialogDescription>
              Your course has been created. You can now add lessons and manage the course from the admin panel.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-lg border border-border/50">
              <p className="text-sm font-medium">Course Slug:</p>
              <code className="text-xs text-primary bg-primary/10 px-2 py-1 rounded">
                /academy/{createdCourseSlug}
              </code>
            </div>
            <div className="flex flex-col gap-2">
              <Button onClick={() => router.push(`/admin/academy/${createdCourseSlug}/lessons`)}>
                Add Lessons
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push(`/academy/${createdCourseSlug}`)}
              >
                View Course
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