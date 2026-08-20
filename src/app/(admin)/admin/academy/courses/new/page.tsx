// src/app/(admin)/admin/academy/courses/new/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  RefreshCw,
  BookOpen,
  ChevronLeft,
  Save,
  X,
  Plus,
  Trash2,
  Image as ImageIcon,
  Upload,
  Loader2,
  Check,
  AlertCircle,
  Info,
  ArrowRight,
  Eye,
  Globe,
  Lock,
  Users,
  Star,
  Clock,
  Award,
  Crown,
  Sparkles,
  Wand2,
  Settings,
  Tag,
  FileText,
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
  Download,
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
  Code as CodeIcon,
  Link as LinkIcon,
  Image as ImageIcon3,
  Video as VideoIcon2,
  Music as MusicIcon2,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  UserCircle,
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  is_active: boolean;
}

interface CourseFormData {
  title: string;
  slug: string;
  short_description: string;
  description: string;
  thumbnail_url: string;
  cover_image_url: string;
  category_id: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimated_duration: number;
  is_free: boolean;
  price: number;
  currency: string;
  is_featured: boolean;
  status: 'draft' | 'published' | 'archived';
  instructor: string;
  instructor_avatar: string;
  instructor_bio: string;
}

interface UploadingFile {
  file: File;
  preview: string;
  progress: number;
  field: 'thumbnail' | 'cover' | 'instructor';
  uploading: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_OPTIONS = [
  { value: 'beginner', label: '🌱 Beginner' },
  { value: 'intermediate', label: '🌿 Intermediate' },
  { value: 'advanced', label: '🚀 Advanced' },
  { value: 'expert', label: '🏆 Expert' },
];

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'NGN', label: 'NGN (₦)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
];

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];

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

function AdminCreateCourseContent() {
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user, isAdmin } = useAuth();
  const supabase = createClient();

  // State
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  // Form state
  const [formData, setFormData] = useState<CourseFormData>({
    title: '',
    slug: '',
    short_description: '',
    description: '',
    thumbnail_url: '',
    cover_image_url: '',
    category_id: '',
    difficulty: 'beginner',
    estimated_duration: 60,
    is_free: true,
    price: 0,
    currency: 'USD',
    is_featured: false,
    status: 'draft',
    instructor: '',
    instructor_avatar: '',
    instructor_bio: '',
  });

  // Upload state
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadField, setUploadField] = useState<'thumbnail' | 'cover' | 'instructor'>('thumbnail');

  const [isLoading, setIsLoading] = useState(false);
  const [isSlugAutoGenerated, setIsSlugAutoGenerated] = useState(true);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [showInstructorFields, setShowInstructorFields] = useState(false);

  // ============================================
  // FETCH CATEGORIES
  // ============================================

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('id, name, slug, icon, is_active')
          .eq('is_active', true)
          .order('name');

        if (error) throw error;
        setCategories(data || []);
      } catch (error) {
        console.error('Error fetching categories:', error);
        addError('Failed to load categories');
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, [supabase, addError]);

  // ============================================
  // IMAGE UPLOAD HANDLERS
  // ============================================

  const handleFileSelect = (field: 'thumbnail' | 'cover' | 'instructor') => {
    setUploadField(field);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];

    // Validate file type
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      addError('Please upload a valid image (JPEG, PNG, WebP, GIF, or SVG)');
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      addError(`File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`);
      return;
    }

    // Create preview URL
    const preview = URL.createObjectURL(file);

    // Add to uploading files
    const uploadFile: UploadingFile = {
      file,
      preview,
      progress: 0,
      field: uploadField,
      uploading: true,
    };

    setUploadingFiles(prev => [...prev, uploadFile]);
    setIsUploading(true);

    try {
      // Determine storage path based on field
      let storagePath: string;
      if (uploadField === 'instructor') {
        storagePath = `instructors/${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.').pop()}`;
      } else {
        storagePath = `courses/${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.').pop()}`;
      }

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('course-images')
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('course-images')
        .getPublicUrl(storagePath);

      // Update form data with the URL
      if (uploadField === 'thumbnail') {
        setFormData(prev => ({ ...prev, thumbnail_url: publicUrl }));
        addSuccess('Thumbnail uploaded successfully!');
      } else if (uploadField === 'cover') {
        setFormData(prev => ({ ...prev, cover_image_url: publicUrl }));
        addSuccess('Cover image uploaded successfully!');
      } else if (uploadField === 'instructor') {
        setFormData(prev => ({ ...prev, instructor_avatar: publicUrl }));
        addSuccess('Instructor avatar uploaded successfully!');
      }

      // Update upload progress
      setUploadingFiles(prev => 
        prev.map(f => 
          f.field === uploadField && f.file.name === file.name
            ? { ...f, progress: 100, uploading: false }
            : f
        )
      );

    } catch (error: any) {
      console.error('Upload error:', error);
      addError(error.message || 'Failed to upload image');
      
      // Remove failed upload
      setUploadingFiles(prev => 
        prev.filter(f => !(f.field === uploadField && f.file.name === file.name))
      );
    } finally {
      setIsUploading(false);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeUploadedImage = (field: 'thumbnail' | 'cover' | 'instructor') => {
    if (field === 'thumbnail') {
      setFormData(prev => ({ ...prev, thumbnail_url: '' }));
    } else if (field === 'cover') {
      setFormData(prev => ({ ...prev, cover_image_url: '' }));
    } else if (field === 'instructor') {
      setFormData(prev => ({ ...prev, instructor_avatar: '' }));
    }
    
    // Remove from uploading files
    setUploadingFiles(prev => prev.filter(f => f.field !== field));
  };

  // ============================================
  // FORM HANDLERS
  // ============================================

  const handleChange = (
    field: keyof CourseFormData,
    value: string | number | boolean
  ) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };

      // Auto-generate slug when title changes
      if (field === 'title' && isSlugAutoGenerated) {
        newData.slug = generateSlug(value as string);
      }

      return newData;
    });
  };

  const handleSlugChange = (value: string) => {
    setFormData((prev) => ({ ...prev, slug: value }));
    setIsSlugAutoGenerated(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAdmin) {
      addError('Access denied. Admin privileges required.');
      return;
    }

    // Validation
    if (!formData.title.trim()) {
      addError('Course title is required');
      return;
    }

    if (!formData.slug.trim()) {
      addError('Course slug is required');
      return;
    }

    if (!formData.category_id) {
      addError('Please select a category');
      return;
    }

    // Check if slug is unique
    const { data: existing } = await supabase
      .from('academy_courses')
      .select('slug')
      .eq('slug', formData.slug)
      .maybeSingle();

    if (existing) {
      addError('Slug already exists. Please use a different slug.');
      return;
    }

    setIsLoading(true);

    try {
      const courseData = {
        title: formData.title,
        slug: formData.slug,
        short_description: formData.short_description || null,
        description: formData.description || null,
        thumbnail_url: formData.thumbnail_url || null,
        cover_image_url: formData.cover_image_url || null,
        category: categories.find(c => c.id === formData.category_id)?.name || null,
        difficulty: formData.difficulty,
        estimated_duration: formData.estimated_duration,
        is_free: formData.is_free,
        price: formData.is_free ? 0 : formData.price,
        currency: formData.currency,
        is_featured: formData.is_featured,
        status: formData.status,
        instructor: formData.instructor || null,
        instructor_avatar: formData.instructor_avatar || null,
        instructor_bio: formData.instructor_bio || null,
        created_by: user?.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('academy_courses')
        .insert(courseData)
        .select()
        .single();

      if (error) throw error;

      addSuccess(`Course "${formData.title}" created successfully!`);
      
      // Navigate to course management
      router.push(`/admin/academy/courses/${data.id}/edit`);

    } catch (error: any) {
      console.error('Error creating course:', error);
      addError(error.message || 'Failed to create course');
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderUploadPreview = (field: 'thumbnail' | 'cover' | 'instructor') => {
    const url = field === 'thumbnail' ? formData.thumbnail_url : 
                field === 'cover' ? formData.cover_image_url : 
                formData.instructor_avatar;
    const label = field === 'thumbnail' ? 'Thumbnail' : 
                  field === 'cover' ? 'Cover Image' : 
                  'Instructor Avatar';
    const aspectClass = field === 'instructor' ? 'aspect-square' : 'aspect-video';
    const sizeClass = field === 'instructor' ? 'w-32 h-32 rounded-full' : '';
    const uploading = uploadingFiles.find(f => f.field === field);

    if (uploading && uploading.uploading) {
      return (
        <div className={`relative ${aspectClass} ${sizeClass || 'w-full'} rounded-xl overflow-hidden border border-border/40 bg-muted/20 flex flex-col items-center justify-center`}>
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground mt-2">Uploading...</p>
          <div className="w-3/4 h-1 bg-muted rounded-full mt-2 overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{ width: `${uploading.progress}%` }}
            />
          </div>
        </div>
      );
    }

    if (url) {
      return (
        <div className={`relative group ${aspectClass} ${sizeClass || 'w-full'} rounded-xl overflow-hidden border border-border/40 bg-muted/10`}>
          <img
            src={url}
            alt={`${label} preview`}
            className={`w-full h-full object-cover ${field === 'instructor' ? 'rounded-full' : ''}`}
            onError={(e) => {
              (e.target as HTMLImageElement).src = '';
            }}
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => removeUploadedImage(field)}
              className="rounded-xl"
            >
              <Trash2 className="h-4 w-4" />
              Remove
            </Button>
          </div>
          <p className="absolute bottom-2 left-2 text-xs bg-black/50 text-white px-2 py-1 rounded">
            {label}
          </p>
        </div>
      );
    }

    return (
      <div 
        className={`relative ${aspectClass} ${sizeClass || 'w-full'} rounded-xl border-2 border-dashed border-border/50 bg-muted/10 hover:bg-muted/20 transition-colors cursor-pointer flex flex-col items-center justify-center group`}
        onClick={() => handleFileSelect(field)}
      >
        {field === 'instructor' ? (
          <UserCircle className="h-12 w-12 text-muted-foreground/50 group-hover:text-primary transition-colors" />
        ) : (
          <Upload className="h-8 w-8 text-muted-foreground/50 group-hover:text-primary transition-colors" />
        )}
        <p className="text-xs text-muted-foreground mt-2">Click to upload {label}</p>
        <p className="text-[10px] text-muted-foreground/60">PNG, JPG, WebP, GIF, SVG (max 5MB)</p>
      </div>
    );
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
          <p className="text-muted-foreground">You don&apos;t have permission to create courses.</p>
          <Button onClick={() => router.push('/admin/academy')} className="rounded-xl">
            Back to Dashboard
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
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(',')}
        onChange={handleFileChange}
        className="hidden"
      />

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
              <Link href="/admin/academy/courses">
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold">Create New Course</h1>
                <p className="text-xs text-muted-foreground">Fill in the details to create a new course</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setPreviewDialogOpen(true)}
                className="gap-2 rounded-xl"
                disabled={!formData.title}
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isLoading || isUploading}
                className="gap-2 rounded-xl shadow-lg shadow-primary/20"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Create Course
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
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Basic Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium">
                  Course Title <span className="text-rose-500">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="e.g., AI Data Annotation Fundamentals"
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  className="h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug" className="text-sm font-medium">
                  Slug <span className="text-rose-500">*</span>
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="slug"
                    placeholder="e.g., ai-data-annotation-fundamentals"
                    value={formData.slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    className="h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30"
                    required
                  />
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="h-11 w-11 rounded-xl border-border/40"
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
                <p className="text-xs text-muted-foreground">
                  URL-friendly identifier. Only lowercase letters, numbers, and hyphens.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <Label htmlFor="short_description" className="text-sm font-medium">
                Short Description
              </Label>
              <Textarea
                id="short_description"
                placeholder="Brief description of the course (max 200 characters)"
                value={formData.short_description}
                onChange={(e) => handleChange('short_description', e.target.value)}
                className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-[60px] resize-none"
                maxLength={200}
              />
              <p className="text-xs text-muted-foreground text-right">
                {formData.short_description.length}/200
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Full Description
              </Label>
              <Textarea
                id="description"
                placeholder="Detailed description of the course, learning objectives, and what students will learn..."
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-[150px]"
              />
            </div>
          </Card>

          {/* Course Images */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-primary" />
              Course Images
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Thumbnail */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">
                  Thumbnail <span className="text-xs text-muted-foreground font-normal">(400x225 recommended)</span>
                </Label>
                {renderUploadPreview('thumbnail')}
                
                <div className="relative flex items-center gap-3">
                  <Separator className="flex-1" />
                  <span className="text-xs text-muted-foreground">OR</span>
                  <Separator className="flex-1" />
                </div>
                
                <Input
                  placeholder="https://example.com/thumbnail.jpg"
                  value={formData.thumbnail_url}
                  onChange={(e) => handleChange('thumbnail_url', e.target.value)}
                  className="h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>

              {/* Cover Image */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">
                  Cover Image <span className="text-xs text-muted-foreground font-normal">(1200x630 recommended)</span>
                </Label>
                {renderUploadPreview('cover')}
                
                <div className="relative flex items-center gap-3">
                  <Separator className="flex-1" />
                  <span className="text-xs text-muted-foreground">OR</span>
                  <Separator className="flex-1" />
                </div>
                
                <Input
                  placeholder="https://example.com/cover.jpg"
                  value={formData.cover_image_url}
                  onChange={(e) => handleChange('cover_image_url', e.target.value)}
                  className="h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
            </div>

            {isUploading && (
              <div className="mt-4 p-3 bg-muted/30 rounded-xl border border-border/40 flex items-center gap-3">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Uploading image...</span>
              </div>
            )}
          </Card>

          {/* Course Details */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              Course Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Category - Native Select */}
              <div className="space-y-2">
                <Label htmlFor="category" className="text-sm font-medium">
                  Category <span className="text-rose-500">*</span>
                </Label>
                <select
                  id="category"
                  value={formData.category_id}
                  onChange={(e) => handleChange('category_id', e.target.value)}
                  className="w-full h-11 rounded-xl bg-background/50 border border-border/40 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                >
                  <option value="">Select a category...</option>
                  {isLoadingCategories ? (
                    <option value="" disabled>Loading categories...</option>
                  ) : (
                    categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.icon || '📂'} {category.name}
                      </option>
                    ))
                  )}
                </select>
                {!isLoadingCategories && categories.length === 0 && (
                  <p className="text-xs text-amber-500">No categories available. Please create one first.</p>
                )}
              </div>

              {/* Difficulty - Native Select */}
              <div className="space-y-2">
                <Label htmlFor="difficulty" className="text-sm font-medium">
                  Difficulty Level
                </Label>
                <select
                  id="difficulty"
                  value={formData.difficulty}
                  onChange={(e) => handleChange('difficulty', e.target.value as any)}
                  className="w-full h-11 rounded-xl bg-background/50 border border-border/40 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                >
                  {DIFFICULTY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Estimated Duration */}
              <div className="space-y-2">
                <Label htmlFor="estimated_duration" className="text-sm font-medium">
                  Estimated Duration (minutes)
                </Label>
                <Input
                  id="estimated_duration"
                  type="number"
                  min="0"
                  placeholder="60"
                  value={formData.estimated_duration}
                  onChange={(e) => handleChange('estimated_duration', parseInt(e.target.value) || 0)}
                  className="h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>

              {/* Course Type */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Course Type</Label>
                <div className="flex gap-4 pt-1">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      checked={formData.is_free}
                      onChange={() => handleChange('is_free', true)}
                      className="rounded-full border-border/60 text-primary focus:ring-primary/20"
                    />
                    Free
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      checked={!formData.is_free}
                      onChange={() => handleChange('is_free', false)}
                      className="rounded-full border-border/60 text-primary focus:ring-primary/20"
                    />
                    Paid
                  </label>
                </div>
              </div>

              {/* Price & Currency - Only if paid */}
              {!formData.is_free && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="price" className="text-sm font-medium">
                      Price
                    </Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="29.99"
                      value={formData.price}
                      onChange={(e) => handleChange('price', parseFloat(e.target.value) || 0)}
                      className="h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="currency" className="text-sm font-medium">
                      Currency
                    </Label>
                    <select
                      id="currency"
                      value={formData.currency}
                      onChange={(e) => handleChange('currency', e.target.value)}
                      className="w-full h-11 rounded-xl bg-background/50 border border-border/40 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    >
                      {CURRENCY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {/* Status - Native Select */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Status</Label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value as any)}
                  className="w-full h-11 rounded-xl bg-background/50 border border-border/40 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Featured */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Featured</Label>
                <div className="flex items-center gap-2 pt-1">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_featured}
                      onChange={(e) => handleChange('is_featured', e.target.checked)}
                      className="rounded border-border/60 text-primary focus:ring-primary/20"
                    />
                    Feature this course on the homepage
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Featured courses are highlighted on the academy landing page.
                </p>
              </div>
            </div>
          </Card>

          {/* Instructor Information - UPDATED with upload */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Instructor Information
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowInstructorFields(!showInstructorFields)}
                className="rounded-xl"
              >
                {showInstructorFields ? 'Hide' : 'Add Instructor'}
              </Button>
            </div>

            {showInstructorFields && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Instructor Name */}
                <div className="space-y-2">
                  <Label htmlFor="instructor" className="text-sm font-medium">
                    Instructor Name
                  </Label>
                  <Input
                    id="instructor"
                    placeholder="e.g., John Doe"
                    value={formData.instructor}
                    onChange={(e) => handleChange('instructor', e.target.value)}
                    className="h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30"
                  />
                </div>

                {/* Instructor Avatar - Upload + URL */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">
                    Instructor Avatar <span className="text-xs text-muted-foreground font-normal">(Square image recommended)</span>
                  </Label>
                  
                  {/* Upload area */}
                  {renderUploadPreview('instructor')}
                  
                  <div className="relative flex items-center gap-3">
                    <Separator className="flex-1" />
                    <span className="text-xs text-muted-foreground">OR</span>
                    <Separator className="flex-1" />
                  </div>
                  
                  <Input
                    placeholder="https://example.com/avatar.jpg"
                    value={formData.instructor_avatar}
                    onChange={(e) => handleChange('instructor_avatar', e.target.value)}
                    className="h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30"
                  />
                </div>

                {/* Instructor Bio */}
                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="instructor_bio" className="text-sm font-medium">
                    Instructor Bio
                  </Label>
                  <Textarea
                    id="instructor_bio"
                    placeholder="Brief biography of the instructor..."
                    value={formData.instructor_bio}
                    onChange={(e) => handleChange('instructor_bio', e.target.value)}
                    className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-[100px]"
                  />
                </div>
              </div>
            )}
          </Card>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
            <Link href="/admin/academy/courses">
              <Button variant="outline" className="rounded-xl gap-2">
                Cancel
              </Button>
            </Link>
            <Button
              onClick={handleSubmit}
              disabled={isLoading || isUploading}
              className="rounded-xl gap-2 shadow-lg shadow-primary/20"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Create Course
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
            <DialogTitle className="text-xl font-bold">Course Preview</DialogTitle>
            <DialogDescription>
              This is how your course will appear to students
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Header */}
            <div className="flex items-center gap-3">
              <Badge className={cn(
                'text-xs font-medium border-0',
                formData.difficulty === 'beginner' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                formData.difficulty === 'intermediate' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                formData.difficulty === 'advanced' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                'bg-purple-500/10 text-purple-500 border-purple-500/20'
              )}>
                {formData.difficulty.charAt(0).toUpperCase() + formData.difficulty.slice(1)}
              </Badge>
              {formData.is_featured && (
                <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                  <Crown className="h-3 w-3 mr-1" />
                  Featured
                </Badge>
              )}
              <Badge className={formData.status === 'published' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}>
                {formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}
              </Badge>
            </div>

            <h3 className="text-2xl font-bold">{formData.title || 'Untitled Course'}</h3>

            {formData.short_description && (
              <p className="text-muted-foreground">{formData.short_description}</p>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formData.estimated_duration} min
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                0 lessons
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                0 students
              </span>
              {formData.is_free ? (
                <span className="text-emerald-500 font-medium">Free</span>
              ) : (
                <span className="text-amber-500 font-medium">
                  {formatCurrency(formData.price, formData.currency)}
                </span>
              )}
            </div>

            {formData.category_id && (
              <div className="flex items-center gap-1 text-sm">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <span>{categories.find(c => c.id === formData.category_id)?.name || 'Uncategorized'}</span>
              </div>
            )}

            {formData.instructor && (
              <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl border border-border/30">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-sm font-bold text-primary border border-primary/20 overflow-hidden">
                  {formData.instructor_avatar ? (
                    <img src={formData.instructor_avatar} alt={formData.instructor} className="h-full w-full object-cover" />
                  ) : (
                    getInitials(formData.instructor)
                  )}
                </div>
                <div>
                  <p className="font-medium text-sm">{formData.instructor}</p>
                  {formData.instructor_bio && (
                    <p className="text-xs text-muted-foreground line-clamp-1">{formData.instructor_bio}</p>
                  )}
                </div>
              </div>
            )}

            {formData.description && (
              <div>
                <h4 className="font-medium text-sm mb-2">Description</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{formData.description}</p>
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
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminCreateCoursePage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin create course page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminCreateCourseContent />
    </ErrorBoundary>
  );
}