'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import parse from 'html-react-parser';
import {
  ArrowLeft,
  Save,
  Eye,
  Loader2,
  Calendar,
  User,
  AlertCircle,
  Sparkles,
  RefreshCw,
  Globe,
  Info,
  X,
  FileImage,
  Trash2,
  Bold,
  Italic,
  Underline,
  Link as LinkIcon,
  Highlighter,
  List,
  Heading1,
  Heading2,
  Quote,
  Undo2,
  Redo2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import ErrorBoundary from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT (Stable - outside component)
// =============================================

const supabase = createClient();

// =============================================
// TYPES & CONSTANTS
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

interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
}

const TAG_OPTIONS = [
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

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_TAGS = 10;

// =============================================
// CUSTOM RICH TEXT EDITOR COMPONENT
// =============================================

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
}

const RichTextEditor = ({ value, onChange, placeholder, disabled, error }: RichTextEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Keep contentEditable synced with form state
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      // If empty, send empty string instead of <br> tags
      onChange(html === '<br>' || html === '<p><br></p>' ? '' : html);
    }
  };

  const executeCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    handleInput();
  };

  const handleLink = () => {
    const url = prompt('Enter link URL:');
    if (url) {
      // Basic formatting check
      const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
      executeCommand('createLink', formattedUrl);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    // Strip formatting on paste for safety and cleanliness
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  };

  return (
    <div
      className={cn(
        'rounded-xl border overflow-hidden bg-background transition-all duration-200',
        isFocused ? 'ring-2 ring-primary/50 border-primary' : 'border-border/50',
        error && 'border-destructive'
      )}
    >
      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center gap-1 p-2 bg-muted/30 border-b border-border/50 sticky top-0 z-10">
        <button
          type="button"
          onClick={() => executeCommand('bold')}
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Bold"
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('italic')}
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Italic"
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('underline')}
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Underline"
        >
          <Underline className="h-4 w-4" />
        </button>
        <div className="w-px h-5 bg-border mx-1" />
        <button
          type="button"
          onClick={() => executeCommand('formatBlock', 'h1')}
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Heading 1"
        >
          <Heading1 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('formatBlock', 'h2')}
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Heading 2"
        >
          <Heading2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('formatBlock', 'blockquote')}
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Quote"
        >
          <Quote className="h-4 w-4" />
        </button>
        <div className="w-px h-5 bg-border mx-1" />
        <button
          type="button"
          onClick={() => executeCommand('insertUnorderedList')}
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Bullet List"
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleLink}
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Insert Link"
        >
          <LinkIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('hiliteColor', '#fef08a')} // Tailwind yellow-200
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Highlight Text"
        >
          <Highlighter className="h-4 w-4" />
        </button>
        <div className="w-px h-5 bg-border mx-1" />
        <button
          type="button"
          onClick={() => executeCommand('undo')}
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Undo"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('redo')}
          disabled={disabled}
          className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all"
          title="Redo"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>

      {/* EDITABLE AREA */}
      <div
        ref={editorRef}
        contentEditable={!disabled}
        onInput={handleInput}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onPaste={handlePaste}
        dangerouslySetInnerHTML={{ __html: value }}
        className={cn(
          'p-4 min-h-[300px] outline-none prose prose-sm sm:prose-base dark:prose-invert max-w-none',
          'focus:ring-0 disabled:opacity-50',
          !value && 'before:content-[attr(data-placeholder)] before:text-muted-foreground before:pointer-events-none'
        )}
        data-placeholder={placeholder}
        style={{ whiteSpace: 'pre-wrap' }}
      />
    </div>
  );
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminCreateBlogPostContent() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const [blogCategories, setBlogCategories] = useState<BlogCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isGeneratingSlug, setIsGeneratingSlug] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tagInput, setTagInput] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // ============================================
  // FETCH CATEGORIES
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

      if (data && data.length > 0 && !formData.category) {
        setFormData(prev => ({ ...prev, category: data[0].name }));
      }
    } catch (error: any) {
      console.error('Error fetching blog categories:', error);
      addError('Failed to load categories');
    } finally {
      setIsLoadingCategories(false);
    }
  }, [isAdmin, addError]); // Removed formData.category to prevent infinite loop

  // ============================================
  // EFFECTS
  // ============================================

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (isAdmin && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      fetchCategories();
    }
  }, [isAdmin, fetchCategories]);

  // ============================================
  // SLUG GENERATION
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

  useEffect(() => {
    if (!formData.slug && formData.title && !isGeneratingSlug) {
      const debounced = setTimeout(() => {
        generateSlug();
      }, 300);
      return () => clearTimeout(debounced);
    }
  }, [formData.title, formData.slug, isGeneratingSlug, generateSlug]);

  // ============================================
  // FORM HANDLERS
  // ============================================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    if (name === 'title' && (!formData.slug || formData.slug === '')) {
      generateSlug();
    }
  };

  const handleRichTextChange = (html: string) => {
    setFormData(prev => ({ ...prev, content: html }));
    if (errors.content) setErrors(prev => ({ ...prev, content: '' }));
  };

  // ============================================
  // TAGS
  // ============================================

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase();
      if (tag && !formData.tags.includes(tag) && formData.tags.length < MAX_TAGS) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
        setTagInput('');
        setShowTagSuggestions(false);
      }
    }
  };

  const addTag = (tag: string) => {
    if (!formData.tags.includes(tag) && formData.tags.length < MAX_TAGS) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
      setTagInput('');
      setShowTagSuggestions(false);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(tag => tag !== tagToRemove) }));
  };

  const filteredTagSuggestions = TAG_OPTIONS.filter(
    option =>
      option.value.toLowerCase().includes(tagInput.toLowerCase()) &&
      !formData.tags.includes(option.value)
  ).slice(0, 5);

  // ============================================
  // IMAGE UPLOAD
  // ============================================

  const handleCoverImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      addError('Please upload a valid image file (JPEG, PNG, WebP, GIF, AVIF)');
      e.target.value = '';
      return;
    }

    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_IMAGE_EXTENSIONS.includes(fileExt)) {
      addError('Invalid file extension. Please upload a valid image.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      addError(`Image size must be less than ${MAX_FILE_SIZE / 1024 / 1024}MB`);
      e.target.value = '';
      return;
    }

    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.\-]/g, '');
    const sanitizedFile = new File([file], sanitizedFileName, { type: file.type });

    setCoverImageFile(sanitizedFile);
    const reader = new FileReader();
    reader.onloadend = () => setCoverImagePreview(reader.result as string);
    reader.readAsDataURL(sanitizedFile);
  };

  const removeCoverImage = () => {
    setCoverImageFile(null);
    setCoverImagePreview(null);
    setFormData(prev => ({ ...prev, cover_image: null }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ============================================
  // VALIDATION
  // ============================================

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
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
    
    // Strip HTML tags for content length validation
    const strippedContent = formData.content.replace(/<[^>]*>?/gm, '').trim();
    if (!strippedContent) {
      newErrors.content = 'Content is required';
    } else if (strippedContent.length < 100) {
      newErrors.content = 'Content should be at least 100 characters';
    }
    
    if (!formData.category) newErrors.category = 'Please select a category';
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
    if (!user?.id) return addError('You must be logged in to create a post.');
    if (!isAdmin) return addError('You do not have permission to create posts.');
    if (!validateForm()) return;

    setIsSaving(true);
    if (publish) setIsPublishing(true);

    let uploadedFilePath: string | null = null;
    let coverImageUrl = formData.cover_image;

    try {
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

        const { data: urlData } = supabase.storage.from('blog-images').getPublicUrl(filePath);
        coverImageUrl = urlData.publicUrl;
        setIsUploadingImage(false);
      }

      const { data: existingPost } = await supabase
        .from('blog_posts')
        .select('slug')
        .eq('slug', formData.slug)
        .maybeSingle();

      if (existingPost) {
        addError('A post with this slug already exists. Please change the slug.');
        if (uploadedFilePath) await supabase.storage.from('blog-images').remove([uploadedFilePath]);
        setIsSaving(false);
        setIsPublishing(false);
        return;
      }

      const postData = {
        title: formData.title,
        slug: formData.slug,
        excerpt: formData.excerpt,
        content: formData.content, // Stores HTML
        cover_image: coverImageUrl,
        tags: formData.tags,
        category: formData.category,
        meta_description: formData.meta_description,
        read_time: formData.read_time,
        author_id: user.id,
        is_published: publish,
        published_at: publish ? new Date().toISOString() : null,
      };

      const { error } = await supabase.from('blog_posts').insert(postData).select().single();

      if (error) {
        if (uploadedFilePath) await supabase.storage.from('blog-images').remove([uploadedFilePath]);
        throw error;
      }

      addSuccess(publish ? 'Post published successfully!' : 'Post saved as draft!');
      router.push('/admin/blog');
    } catch (error: any) {
      console.error('Error saving post:', error);
      addError(error.message || 'Failed to save post');
      if (uploadedFilePath) await supabase.storage.from('blog-images').remove([uploadedFilePath]);
    } finally {
      setIsSaving(false);
      setIsPublishing(false);
      setIsUploadingImage(false);
    }
  };

  // ============================================
  // RENDER
  // ============================================

  if (authLoading || isLoadingCategories) {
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

  if (!isAdmin) return null;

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
          <h1 className="text-2xl font-bold tracking-tight">Create New Post</h1>
          <p className="text-muted-foreground text-sm">
            Write a new blog post. You can save as draft or publish immediately.
          </p>
        </div>
        <div className="flex items-center gap-2">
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
          <Button onClick={() => savePost(true)} disabled={isFormDisabled} className="gap-2">
            {isPublishing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Publish
          </Button>
        </div>
      </div>

      {/* Main Form */}
      {showPreview ? (
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="prose prose-sm sm:prose-base max-w-none dark:prose-invert">
            <h1>{formData.title || 'Untitled Post'}</h1>
            {coverImagePreview && (
              <div className="relative w-full h-64 rounded-xl overflow-hidden my-4">
                <Image
                  src={coverImagePreview}
                  alt={formData.title || 'Cover image'}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div className="flex gap-4 text-sm text-muted-foreground mb-4">
              <span>By {user?.email?.split('@')[0] || 'Admin'}</span>
              <span>{formData.read_time || 5} min read</span>
              {formData.category && <span>Category: {formData.category}</span>}
            </div>
            <p className="text-lg font-medium leading-relaxed">{formData.excerpt}</p>
            <hr />
            {/* RENDER HTML PREVIEW */}
            <div className="rich-text-preview">
              {formData.content ? (
                parse(formData.content)
              ) : (
                <p className="text-muted-foreground italic">No content yet...</p>
              )}
            </div>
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
                className={cn('text-lg font-medium', errors.title && 'border-destructive')}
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

            {/* Rich Content Editor */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold">
                  Content <span className="text-destructive">*</span>
                </label>
                <span className="text-xs text-muted-foreground">
                  {formData.content.replace(/<[^>]*>?/gm, '').length} characters
                </span>
              </div>
              
              <RichTextEditor
                value={formData.content}
                onChange={handleRichTextChange}
                placeholder="Write your amazing post here. Select text to add formatting..."
                disabled={isFormDisabled}
                error={!!errors.content}
              />

              {errors.content && (
                <p className="text-xs text-destructive mt-2 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.content}
                </p>
              )}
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
                  <select
                    value={formData.is_published ? 'published' : 'draft'}
                    onChange={(e) => {
                      const isPublished = e.target.value === 'published';
                      setFormData(prev => ({ 
                        ...prev, 
                        is_published: isPublished,
                        published_at: isPublished ? new Date().toISOString() : null 
                      }));
                    }}
                    disabled={isFormDisabled}
                    className="mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                  >
                    <option value="draft">📝 Draft</option>
                    <option value="published">🚀 Published</option>
                  </select>
                </div>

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
              <div
                className={cn(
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
                    <div className="relative w-full h-32 rounded-lg overflow-hidden">
                      <Image
                        src={coverImagePreview}
                        alt="Cover preview"
                        fill
                        className="object-cover"
                      />
                    </div>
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
                  </div>
                </div>
                <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
                  <Info className="h-3 w-3 inline mr-1" />
                  A good meta description helps improve click-through rates from search results.
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Bottom Actions */}
      <div className="flex items-center justify-between pt-4 border-t">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <User className="h-3.5 w-3.5" />
          <span>Author: {user?.email?.split('@')[0] || 'Admin'}</span>
          {formData.is_published && formData.published_at && (
            <>
              <span className="w-px h-4 bg-border" />
              <Calendar className="h-3.5 w-3.5" />
              <span>Published: {new Date(formData.published_at).toLocaleDateString()}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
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
          <Button onClick={() => savePost(true)} disabled={isFormDisabled} className="gap-2">
            {isPublishing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Publish Now
          </Button>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminCreateBlogPost() {
  return (
    <ErrorBoundary variant="default" showReport>
      <AdminCreateBlogPostContent />
    </ErrorBoundary>
  );
}
