'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  Eye,
  EyeOff,
  Plus,
  X,
  Loader2,
  Image,
  Calendar,
  Tag,
  User,
  Clock,
  AlertCircle,
  Check,
  Upload,
  FileImage,
  Trash2,
  Sparkles,
  RefreshCw,
  Globe,
  Info,
  HelpCircle,
  Edit,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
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
import ErrorBoundary from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

interface FormData {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  tags: string[];
  category: string;
  meta_description: string;
  read_time: number;
  is_published: boolean;
  published_at: string | null;
}

interface TagOption {
  value: string;
  label: string;
}

interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
}

// =============================================
// CONSTANTS
// =============================================

// ✅ Only keep TAG_OPTIONS (these are tags, not categories)
const TAG_OPTIONS: TagOption[] = [
  { value: 'AI Training', label: 'AI Training' },
  { value: 'RLHF', label: 'RLHF' },
  { value: 'Prompt Engineering', label: 'Prompt Engineering' },
  { value: 'Data Annotation', label: 'Data Annotation' },
  { value: 'Machine Learning', label: 'Machine Learning' },
  { value: 'Career', label: 'Career' },
  { value: 'Remote Work', label: 'Remote Work' },
  { value: 'Industry News', label: 'Industry News' },
  { value: 'Tips', label: 'Tips' },
  { value: 'Interviews', label: 'Interviews' },
  { value: 'AI Safety', label: 'AI Safety' },
  { value: 'Productivity', label: 'Productivity' },
  { value: 'Community', label: 'Community' },
  { value: 'Company Spotlight', label: 'Company Spotlight' },
];

// Image upload constants
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_TAGS = 10;

// =============================================
// COMPONENT
// =============================================

function AdminEditBlogPostContent() {
  const params = useParams();
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const postId = params.id as string;

  const [formData, setFormData] = useState<FormData>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    cover_image: null,
    tags: [],
    category: '',
    meta_description: '',
    read_time: 5,
    is_published: false,
    published_at: null,
  });

  // ✅ NEW: State for categories from database
  const [blogCategories, setBlogCategories] = useState<BlogCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  const [originalPost, setOriginalPost] = useState<FormData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isGeneratingSlug, setIsGeneratingSlug] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tagInput, setTagInput] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);
  const [contentLength, setContentLength] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH CATEGORIES FROM DATABASE
  // ============================================

  const fetchCategories = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoadingCategories(true);

    try {
      const { data, error } = await supabase
        .from('blog_categories')
        .select('id, name, slug, is_active')
        .eq('is_active', true)
        .order('name', { ascending: true });

      if (error) throw error;

      setBlogCategories(data || []);
    } catch (error: any) {
      console.error('Error fetching blog categories:', error);
      addError('Failed to load categories');
    } finally {
      setIsLoadingCategories(false);
    }
  }, [isAdmin, supabase, addError]);

  // ============================================
  // FETCH POST
  // ============================================

  const fetchPost = useCallback(async () => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('id', postId)
        .single();

      if (error) throw error;

      if (!data) {
        addError('Post not found');
        router.push('/admin/blog');
        return;
      }

      const postData: FormData = {
        title: data.title || '',
        slug: data.slug || '',
        excerpt: data.excerpt || '',
        content: data.content || '',
        cover_image: data.cover_image || null,
        tags: data.tags || [],
        category: data.category || '',
        meta_description: data.meta_description || '',
        read_time: data.read_time || 5,
        is_published: data.is_published || false,
        published_at: data.published_at || null,
      };

      setFormData(postData);
      setOriginalPost(postData);
      setContentLength(data.content?.length || 0);
      setCoverImagePreview(data.cover_image || null);

    } catch (error: any) {
      console.error('Error fetching post:', error);
      addError('Failed to load post');
      router.push('/admin/blog');
    } finally {
      setIsLoading(false);
    }
  }, [postId, supabase, addError, router]);

  // Fetch categories and post on mount
  useEffect(() => {
    if (postId && isAdmin) {
      fetchCategories();
      fetchPost();
    }
  }, [postId, isAdmin, fetchCategories, fetchPost]);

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

  // ============================================
  // HANDLE FORM CHANGES
  // ============================================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setHasChanges(true);

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    if (name === 'content') {
      setContentLength(value.length);
    }
  };

  // ============================================
  // HANDLE TAG INPUT
  // ============================================

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase();
      if (tag && !formData.tags.includes(tag) && formData.tags.length < MAX_TAGS) {
        setFormData(prev => ({
          ...prev,
          tags: [...prev.tags, tag],
        }));
        setTagInput('');
        setShowTagSuggestions(false);
        setHasChanges(true);
      }
    }
  };

  const addTag = (tag: string) => {
    if (!formData.tags.includes(tag) && formData.tags.length < MAX_TAGS) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag],
      }));
      setTagInput('');
      setShowTagSuggestions(false);
      setHasChanges(true);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
    setHasChanges(true);
  };

  const filteredTagSuggestions = TAG_OPTIONS
    .filter(option =>
      option.value.toLowerCase().includes(tagInput.toLowerCase()) &&
      !formData.tags.includes(option.value)
    )
    .slice(0, 5);

  // ============================================
  // HANDLE COVER IMAGE UPLOAD
  // ============================================

  const handleCoverImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      addError('Please upload a valid image file (JPEG, PNG, WebP, GIF, AVIF)');
      e.target.value = '';
      return;
    }

    // Validate file extension
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_IMAGE_EXTENSIONS.includes(fileExt)) {
      addError('Invalid file extension. Please upload a valid image.');
      e.target.value = '';
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      addError(`Image size must be less than ${MAX_FILE_SIZE / 1024 / 1024}MB`);
      e.target.value = '';
      return;
    }

    // Sanitize filename (remove special characters)
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.\-]/g, '');
    const sanitizedFile = new File([file], sanitizedFileName, { type: file.type });

    setCoverImageFile(sanitizedFile);
    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverImagePreview(reader.result as string);
      setHasChanges(true);
    };
    reader.readAsDataURL(sanitizedFile);
  };

  const removeCoverImage = () => {
    setCoverImageFile(null);
    setCoverImagePreview(null);
    setFormData(prev => ({ ...prev, cover_image: null }));
    setHasChanges(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ============================================
  // UPLOAD IMAGE TO SUPABASE STORAGE
  // ============================================

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `blog/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('blog-images')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage
      .from('blog-images')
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
    if (!formData.excerpt.trim()) {
      newErrors.excerpt = 'Excerpt is required';
    } else if (formData.excerpt.length < 50) {
      newErrors.excerpt = 'Excerpt should be at least 50 characters';
    }
    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
    } else if (formData.content.length < 100) {
      newErrors.content = 'Content should be at least 100 characters';
    }
    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }
    if (formData.meta_description.length > 160) {
      newErrors.meta_description = 'Meta description must be less than 160 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============================================
  // SAVE POST
  // ============================================

  const savePost = async (publish: boolean = false) => {
    // Validate user authentication
    if (!user?.id) {
      addError('You must be logged in to update a post.');
      return;
    }

    if (!isAdmin) {
      addError('You do not have permission to update posts.');
      return;
    }

    if (!validateForm()) return;

    setIsSaving(true);
    if (publish) setIsPublishing(true);

    let uploadedFilePath: string | null = null;
    let coverImageUrl = formData.cover_image;

    try {
      // Upload cover image if changed
      if (coverImageFile) {
        setIsUploadingImage(true);
        const fileExt = coverImageFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `blog/${fileName}`;
        uploadedFilePath = filePath;

        const { error: uploadError } = await supabase.storage
          .from('blog-images')
          .upload(filePath, coverImageFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('blog-images')
          .getPublicUrl(filePath);
        coverImageUrl = urlData.publicUrl;
        setIsUploadingImage(false);
      }

      // Check if slug already exists (and is not this post) - using maybeSingle()
      const { data: existingPost } = await supabase
        .from('blog_posts')
        .select('id, slug')
        .eq('slug', formData.slug)
        .neq('id', postId)
        .maybeSingle();

      if (existingPost) {
        addError('A post with this slug already exists. Please change the slug.');
        // Clean up uploaded image if it exists
        if (uploadedFilePath) {
          await supabase.storage.from('blog-images').remove([uploadedFilePath]);
        }
        setIsSaving(false);
        setIsPublishing(false);
        return;
      }

      const updateData = {
        title: formData.title,
        slug: formData.slug,
        excerpt: formData.excerpt,
        content: formData.content,
        cover_image: coverImageUrl,
        tags: formData.tags,
        category: formData.category,
        meta_description: formData.meta_description,
        read_time: formData.read_time,
        is_published: publish,
        published_at: publish ? new Date().toISOString() : formData.published_at,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('blog_posts')
        .update(updateData)
        .eq('id', postId);

      if (error) {
        // Clean up uploaded image on update failure
        if (uploadedFilePath) {
          await supabase.storage.from('blog-images').remove([uploadedFilePath]);
        }
        throw error;
      }

      setHasChanges(false);

      addSuccess(
        publish
          ? `Post published successfully! View it at /blog/${formData.slug}`
          : 'Post updated successfully!'
      );

      if (publish) {
        router.push('/admin/blog');
      } else {
        // Refresh post data
        fetchPost();
      }

    } catch (error: any) {
      console.error('Error saving post:', error);
      addError(error.message || 'Failed to save post');
      // Clean up any orphaned files
      if (uploadedFilePath) {
        await supabase.storage.from('blog-images').remove([uploadedFilePath]);
      }
    } finally {
      setIsSaving(false);
      setIsPublishing(false);
      setIsUploadingImage(false);
    }
  };

  // ============================================
  // DELETE POST
  // ============================================

  const deletePost = async () => {
    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('blog_posts')
        .delete()
        .eq('id', postId);

      if (error) throw error;

      addSuccess('Post deleted successfully');
      router.push('/admin/blog');
    } catch (error: any) {
      console.error('Error deleting post:', error);
      addError('Failed to delete post');
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  // ============================================
  // DUPLICATE POST
  // ============================================

  const duplicatePost = async () => {
    try {
      const newSlug = `${formData.slug}-copy-${Date.now()}`;
      const { error } = await supabase
        .from('blog_posts')
        .insert({
          title: `${formData.title} (Copy)`,
          slug: newSlug,
          excerpt: formData.excerpt,
          content: formData.content,
          cover_image: formData.cover_image,
          tags: formData.tags,
          category: formData.category,
          meta_description: formData.meta_description,
          read_time: formData.read_time,
          author_id: user?.id,
          is_published: false,
        });

      if (error) throw error;

      addSuccess('Post duplicated successfully');
      router.push('/admin/blog');
    } catch (error: any) {
      console.error('Error duplicating post:', error);
      addError('Failed to duplicate post');
    }
  };

  // ============================================
  // UNSAVED CHANGES WARNING
  // ============================================

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasChanges]);

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || isLoadingCategories || authLoading) {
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

  const isFormDisabled = isUploadingImage || isSaving || isPublishing;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/blog"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2 group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Blog Management
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">Edit Post</h1>
            <Badge variant={formData.is_published ? 'default' : 'secondary'} className="text-xs">
              {formData.is_published ? 'Published' : 'Draft'}
            </Badge>
            {hasChanges && (
              <Badge variant="outline" className="text-amber-500 border-amber-500/30 text-xs">
                <AlertCircle className="h-3 w-3 mr-1" />
                Unsaved changes
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground text-sm">
            Editing "{formData.title}". Make your changes and save or publish.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/blog/${formData.slug}`} target="_blank">
            <Button variant="outline" size="sm" className="gap-2">
              <ExternalLink className="h-4 w-4" />
              View Post
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
            disabled={isFormDisabled}
            className="gap-2"
          >
            <Eye className="h-4 w-4" />
            {showPreview ? 'Edit' : 'Preview'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={duplicatePost}
            disabled={isFormDisabled}
            className="gap-2"
          >
            <Copy className="h-4 w-4" />
            Duplicate
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
            disabled={isFormDisabled}
            className="gap-2 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => savePost(false)}
            disabled={isFormDisabled}
            className="gap-2"
          >
            {isSaving && !isPublishing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Draft
          </Button>
          <Button
            onClick={() => savePost(true)}
            disabled={isFormDisabled}
            className="gap-2"
          >
            {isPublishing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {formData.is_published ? 'Update' : 'Publish'}
          </Button>
        </div>
      </div>

      {/* Main Form */}
      {showPreview ? (
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="prose prose-sm sm:prose-base max-w-none">
            <h1>{formData.title || 'Untitled Post'}</h1>
            {coverImagePreview && (
              <img
                src={coverImagePreview}
                alt={formData.title}
                className="rounded-xl"
              />
            )}
            <div className="flex gap-4 text-sm text-muted-foreground">
              <span>By {user?.email?.split('@')[0] || 'Admin'}</span>
              <span>{formData.read_time || 5} min read</span>
              {formData.category && <span>Category: {formData.category}</span>}
            </div>
            <p className="text-lg font-medium">{formData.excerpt}</p>
            <div className="whitespace-pre-wrap">{formData.content || 'No content yet...'}</div>
          </div>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4">
            {/* Title */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <label className="text-sm font-semibold mb-1.5 block">
                Title <span className="text-destructive">*</span>
              </label>
              <Input
                name="title"
                placeholder="Enter post title..."
                value={formData.title}
                onChange={handleChange}
                disabled={isFormDisabled}
                className={cn(errors.title && 'border-destructive')}
              />
              {errors.title && (
                <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.title}
                </p>
              )}
            </Card>

            {/* Slug */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold">
                  Slug <span className="text-destructive">*</span>
                </label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={generateSlug}
                  disabled={isGeneratingSlug || !formData.title || isFormDisabled}
                  className="h-6 text-xs"
                >
                  {isGeneratingSlug ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3 w-3" />
                  )}
                  Generate
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">/blog/</span>
                <Input
                  name="slug"
                  placeholder="post-slug"
                  value={formData.slug}
                  onChange={handleChange}
                  disabled={isFormDisabled}
                  className={cn('flex-1', errors.slug && 'border-destructive')}
                />
              </div>
              {errors.slug && (
                <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.slug}
                </p>
              )}
            </Card>

            {/* Excerpt */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <label className="text-sm font-semibold mb-1.5 block">
                Excerpt <span className="text-destructive">*</span>
              </label>
              <Textarea
                name="excerpt"
                placeholder="Write a brief summary of your post..."
                value={formData.excerpt}
                onChange={handleChange}
                rows={2}
                disabled={isFormDisabled}
                className={cn('resize-none', errors.excerpt && 'border-destructive')}
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>{formData.excerpt.length} characters</span>
                <span>Min 50 characters</span>
              </div>
              {errors.excerpt && (
                <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.excerpt}
                </p>
              )}
            </Card>

            {/* Content */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold">
                  Content <span className="text-destructive">*</span>
                </label>
                <span className="text-xs text-muted-foreground">
                  {contentLength} characters
                </span>
              </div>
              <Textarea
                name="content"
                placeholder="Write your post content here. Use # for headings..."
                value={formData.content}
                onChange={handleChange}
                rows={12}
                disabled={isFormDisabled}
                className={cn('resize-none font-mono text-sm', errors.content && 'border-destructive')}
              />
              {errors.content && (
                <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.content}
                </p>
              )}
              <div className="mt-2 text-xs text-muted-foreground">
                <span className="font-medium">Tip:</span> Use # for headings, ## for subheadings, and - for lists.
              </div>
            </Card>

            {/* Tags */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <label className="text-sm font-semibold mb-1.5 block">
                Tags <span className="text-muted-foreground font-normal">(max {MAX_TAGS})</span>
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.tags.map((tag) => (
                  <Badge key={tag} className="gap-1 px-2 py-1">
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      disabled={isFormDisabled}
                      className="hover:text-destructive transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="relative">
                <Input
                  value={tagInput}
                  onChange={(e) => {
                    setTagInput(e.target.value);
                    setShowTagSuggestions(true);
                  }}
                  onKeyDown={handleTagInputKeyDown}
                  onFocus={() => setShowTagSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowTagSuggestions(false), 200)}
                  placeholder="Type a tag and press Enter..."
                  disabled={isFormDisabled || formData.tags.length >= MAX_TAGS}
                  className="text-sm"
                />
                {showTagSuggestions && filteredTagSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                    {filteredTagSuggestions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => addTag(option.value)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors"
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {formData.tags.length}/{MAX_TAGS} tags used
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Publish Settings */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold text-sm mb-3">Publish Settings</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">
                    Status
                  </label>
                  <Badge variant={formData.is_published ? 'default' : 'secondary'} className="text-xs">
                    {formData.is_published ? 'Published' : 'Draft'}
                  </Badge>
                  {formData.published_at && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Published: {new Date(formData.published_at).toLocaleDateString()}
                    </p>
                  )}
                </div>

                {/* ✅ FIXED: Category dropdown from database */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">
                    Category <span className="text-destructive">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    disabled={isFormDisabled || blogCategories.length === 0}
                    className={cn(
                      'mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer',
                      errors.category && 'border-destructive'
                    )}
                  >
                    <option value="">Select a category...</option>
                    {blogCategories.map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.category}
                    </p>
                  )}
                  {blogCategories.length === 0 && (
                    <p className="text-xs text-amber-500 mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      No categories found. Please create a category first.
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">
                    Read Time (minutes)
                  </label>
                  <Input
                    name="read_time"
                    type="number"
                    min="1"
                    max="60"
                    value={formData.read_time}
                    onChange={handleChange}
                    disabled={isFormDisabled}
                    className="text-sm"
                  />
                </div>
              </div>
            </Card>

            {/* Cover Image */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold text-sm mb-3">Cover Image</h3>
              <div                className={cn(
                  'relative border-2 border-dashed rounded-lg p-4 text-center transition-all cursor-pointer',
                  coverImagePreview
                    ? 'border-primary/50 bg-primary/5'
                    : 'border-muted-foreground/30 hover:border-primary/50',
                  isFormDisabled && 'opacity-50 cursor-not-allowed'
                )}
                onClick={() => !isFormDisabled && fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleCoverImageUpload}
                  disabled={isFormDisabled}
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
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCoverImage();
                      }}
                      disabled={isFormDisabled}
                      className="absolute top-2 right-2 p-1 bg-background/80 rounded-full hover:bg-destructive/10 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <FileImage className="h-8 w-8 mx-auto text-muted-foreground/60" />
                    <p className="text-sm font-medium">Click to upload cover image</p>
                    <p className="text-xs text-muted-foreground">JPEG, PNG, WebP, GIF, AVIF (max 5MB)</p>
                  </div>
                )}
              </div>
              {isUploadingImage && (
                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading image...
                </div>
              )}
            </Card>

            {/* SEO */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-primary" />
                SEO Settings
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">
                    Meta Description
                  </label>
                  <Textarea
                    name="meta_description"
                    placeholder="Brief description for search engines..."
                    value={formData.meta_description}
                    onChange={handleChange}
                    rows={2}
                    disabled={isFormDisabled}
                    className={cn('resize-none text-sm', errors.meta_description && 'border-destructive')}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>{formData.meta_description.length} / 160 characters</span>
                    {errors.meta_description && (
                      <span className="text-destructive">{errors.meta_description}</span>
                    )}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
                  <Info className="h-3 w-3 inline mr-1" />
                  A good meta description helps improve click-through rates from search results.
                </div>
              </div>
            </Card>

            {/* Post Info */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-1.5">
                <Info className="h-4 w-4 text-primary" />
                Post Info
              </h3>
              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span>Created</span>
                  <span className="font-medium text-foreground">
                    {originalPost?.published_at ? new Date(originalPost.published_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Last Updated</span>
                  <span className="font-medium text-foreground">
                    {new Date().toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Author</span>
                  <span className="font-medium text-foreground">
                    {user?.email?.split('@')[0] || 'Admin'}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Post</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{formData.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={deletePost}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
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
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminEditBlogPost() {
  return (
    <ErrorBoundary variant="default" showReport>
      <AdminEditBlogPostContent />
    </ErrorBoundary>
  );
}