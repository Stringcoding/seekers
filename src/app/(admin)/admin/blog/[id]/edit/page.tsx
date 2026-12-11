'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import parse from 'html-react-parser';
import {
  ArrowLeft,
  Save,
  Eye,
  X,
  Loader2,
  AlertCircle,
  Trash2,
  Sparkles,
  RefreshCw,
  Globe,
  Info,
  Copy,
  ExternalLink,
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
  FileImage,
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
// SUPABASE CLIENT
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
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_TAGS = 10;

// =============================================
// RICH TEXT EDITOR COMPONENT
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

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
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
      const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
      executeCommand('createLink', formattedUrl);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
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
        <button type="button" onClick={() => executeCommand('bold')} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Bold">
          <Bold className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => executeCommand('italic')} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Italic">
          <Italic className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => executeCommand('underline')} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Underline">
          <Underline className="h-4 w-4" />
        </button>
        <div className="w-px h-5 bg-border mx-1" />
        <button type="button" onClick={() => executeCommand('formatBlock', 'h1')} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Heading 1">
          <Heading1 className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => executeCommand('formatBlock', 'h2')} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Heading 2">
          <Heading2 className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => executeCommand('formatBlock', 'blockquote')} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Quote">
          <Quote className="h-4 w-4" />
        </button>
        <div className="w-px h-5 bg-border mx-1" />
        <button type="button" onClick={() => executeCommand('insertUnorderedList')} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Bullet List">
          <List className="h-4 w-4" />
        </button>
        <button type="button" onClick={handleLink} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Insert Link">
          <LinkIcon className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => executeCommand('hiliteColor', '#fef08a')} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Highlight Text">
          <Highlighter className="h-4 w-4" />
        </button>
        <div className="w-px h-5 bg-border mx-1" />
        <button type="button" onClick={() => executeCommand('undo')} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Undo">
          <Undo2 className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => executeCommand('redo')} disabled={disabled} className="p-2 rounded hover:bg-background hover:shadow-sm text-muted-foreground hover:text-foreground transition-all" title="Redo">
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

function AdminEditBlogPostContent() {
  const params = useParams();
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();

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
  const [showPreview, setShowPreview] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchCategories = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoadingCategories(true);
    try {
      const { data, error } = await supabase.from('blog_categories').select('id, name, slug, is_active').eq('is_active', true).order('name', { ascending: true });
      if (error) throw error;
      setBlogCategories(data || []);
    } catch {
      addError('Failed to load categories');
    } finally {
      setIsLoadingCategories(false);
    }
  }, [isAdmin, addError]);

  const fetchPost = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.from('blog_posts').select('*').eq('id', postId).single();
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
      setCoverImagePreview(data.cover_image || null);
    } catch (error: any) {
      addError('Failed to load post');
      router.push('/admin/blog');
    } finally {
      setIsLoading(false);
    }
  }, [postId, addError, router]);

  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (isAdmin && postId && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      fetchCategories();
      fetchPost();
    }
  }, [isAdmin, postId, fetchCategories, fetchPost]);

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
  // UTILITIES
  // ============================================

  // Helper to extract file path from Supabase URL and delete it
  const deleteImageFromStorage = async (imageUrl: string | null) => {
    if (!imageUrl) return;
    try {
      const urlParts = imageUrl.split('/blog-images/');
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        await supabase.storage.from('blog-images').remove([filePath]);
      }
    } catch (err) {
      console.error('Failed to delete image from storage:', err);
    }
  };

  const generateSlug = useCallback(() => {
    if (!formData.title.trim()) return;
    setIsGeneratingSlug(true);
    const slug = formData.title.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim();
    setFormData(prev => ({ ...prev, slug }));
    setIsGeneratingSlug(false);
    setHasChanges(true);
  }, [formData.title]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setHasChanges(true);
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleRichTextChange = (html: string) => {
    setFormData(prev => ({ ...prev, content: html }));
    setHasChanges(true);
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
        setHasChanges(true);
      }
    }
  };

  const addTag = (tag: string) => {
    if (!formData.tags.includes(tag) && formData.tags.length < MAX_TAGS) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
      setTagInput('');
      setShowTagSuggestions(false);
      setHasChanges(true);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(tag => tag !== tagToRemove) }));
    setHasChanges(true);
  };

  const filteredTagSuggestions = TAG_OPTIONS.filter(
    option => option.value.toLowerCase().includes(tagInput.toLowerCase()) && !formData.tags.includes(option.value)
  ).slice(0, 5);

  // ============================================
  // IMAGE UPLOAD & DELETE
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
      addError('Invalid file extension.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      addError(`Image must be less than ${MAX_FILE_SIZE / 1024 / 1024}MB`);
      e.target.value = '';
      return;
    }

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
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ============================================
  // VALIDATION & SAVE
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
    
    const strippedContent = formData.content.replace(/<[^>]*>?/gm, '').trim();
    if (!strippedContent) {
      newErrors.content = 'Content is required';
    } else if (strippedContent.length < 100) {
      newErrors.content = 'Content should be at least 100 characters';
    }

    if (!formData.category) newErrors.category = 'Please select a category';
    if (formData.meta_description.length > 160) newErrors.meta_description = 'Meta description must be less than 160 characters';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const savePost = async (publish: boolean = false) => {
    if (!user?.id || !isAdmin) return addError('Access denied.');
    if (!validateForm()) return;

    setIsSaving(true);
    if (publish) setIsPublishing(true);

    let uploadedFilePath: string | null = null;
    let coverImageUrl = formData.cover_image;
    const oldImageUrl = originalPost?.cover_image;

    try {
      // 1. Upload new image if selected
      if (coverImageFile) {
        setIsUploadingImage(true);
        const fileExt = coverImageFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `blog/${fileName}`;
        uploadedFilePath = filePath;

        const { error: uploadError } = await supabase.storage.from('blog-images').upload(filePath, coverImageFile);
        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('blog-images').getPublicUrl(filePath);
        coverImageUrl = urlData.publicUrl;
        setIsUploadingImage(false);
      }

      // 2. Check slug collision
      const { data: existingPost } = await supabase.from('blog_posts').select('id').eq('slug', formData.slug).neq('id', postId).maybeSingle();
      if (existingPost) {
        addError('A post with this slug already exists. Please change the slug.');
        if (uploadedFilePath) await supabase.storage.from('blog-images').remove([uploadedFilePath]);
        setIsSaving(false);
        setIsPublishing(false);
        return;
      }

      // 3. Update Database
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

      const { error } = await supabase.from('blog_posts').update(updateData).eq('id', postId);
      if (error) {
        if (uploadedFilePath) await supabase.storage.from('blog-images').remove([uploadedFilePath]);
        throw error;
      }

      // 4. Delete old image from storage IF it was replaced or removed
      if (oldImageUrl && oldImageUrl !== coverImageUrl) {
        await deleteImageFromStorage(oldImageUrl);
      }

      setHasChanges(false);
      addSuccess(publish ? `Post published successfully!` : 'Post updated successfully!');
      
      if (publish) {
        router.push('/admin/blog');
      } else {
        fetchPost(); // Reload fresh data
      }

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

  const deletePost = async () => {
    setIsDeleting(true);
    try {
      // 1. Delete image from storage first
      if (originalPost?.cover_image) {
        await deleteImageFromStorage(originalPost.cover_image);
      }
      
      // 2. Delete from database
      const { error } = await supabase.from('blog_posts').delete().eq('id', postId);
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

  const duplicatePost = async () => {
    try {
      const newSlug = `${formData.slug}-copy-${Date.now()}`;
      const { error } = await supabase.from('blog_posts').insert({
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

  if (!isAdmin) return null;
  const isFormDisabled = isUploadingImage || isSaving || isPublishing;

  // ============================================
  // MAIN RENDER
  // ============================================
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link href="/admin/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2 group">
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
            Editing &quot;{formData.title}&quot;. Make your changes and save or publish.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/blog/${formData.slug}`} target="_blank">
            <Button variant="outline" size="sm" className="gap-2">
              <ExternalLink className="h-4 w-4" /> View Post
            </Button>
          </Link>
          <Button variant="outline" size="sm" onClick={() => setShowPreview(!showPreview)} disabled={isFormDisabled} className="gap-2">
            <Eye className="h-4 w-4" /> {showPreview ? 'Edit' : 'Preview'}
          </Button>
          <Button variant="outline" size="sm" onClick={duplicatePost} disabled={isFormDisabled} className="gap-2">
            <Copy className="h-4 w-4" /> Duplicate
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowDeleteDialog(true)} disabled={isFormDisabled} className="gap-2 text-destructive hover:text-destructive">
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
          <Button variant="outline" size="sm" onClick={() => savePost(false)} disabled={isFormDisabled} className="gap-2">
            {isSaving && !isPublishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Draft
          </Button>
          <Button onClick={() => savePost(true)} disabled={isFormDisabled} className="gap-2">
            {isPublishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {formData.is_published ? 'Update' : 'Publish'}
          </Button>
        </div>
      </div>

      {/* Main Form */}
      {showPreview ? (
        <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="prose prose-sm sm:prose-base max-w-none dark:prose-invert">
            <h1>{formData.title || 'Untitled Post'}</h1>
            {coverImagePreview && (
              <div className="relative w-full aspect-[1200/630] rounded-xl overflow-hidden my-4">
                <Image src={coverImagePreview} alt={formData.title || 'Cover image'} fill className="object-cover" />
              </div>
            )}
            <div className="flex gap-4 text-sm text-muted-foreground mb-4">
              <span>By {user?.email?.split('@')[0] || 'Admin'}</span>
              <span>{formData.read_time || 5} min read</span>
              {formData.category && <span>Category: {formData.category}</span>}
            </div>
            <p className="text-lg font-medium leading-relaxed">{formData.excerpt}</p>
            <hr />
            
            {/* 🟢 PARSED HTML PREVIEW */}
            <div className="rich-text-preview">
              {formData.content ? parse(formData.content) : <p className="text-muted-foreground italic">No content yet...</p>}
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* Title */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <label className="text-sm font-semibold mb-1.5 block">Title <span className="text-destructive">*</span></label>
              <Input name="title" placeholder="Enter post title..." value={formData.title} onChange={handleChange} disabled={isFormDisabled} className={cn(errors.title && 'border-destructive')} />
              {errors.title && <p className="text-xs text-destructive mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {errors.title}</p>}
            </Card>

            {/* Slug */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold">Slug <span className="text-destructive">*</span></label>
                <Button variant="ghost" size="sm" onClick={generateSlug} disabled={isGeneratingSlug || !formData.title || isFormDisabled} className="h-6 text-xs">
                  {isGeneratingSlug ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />} Generate
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">/blog/</span>
                <Input name="slug" placeholder="post-slug" value={formData.slug} onChange={handleChange} disabled={isFormDisabled} className={cn('flex-1', errors.slug && 'border-destructive')} />
              </div>
              {errors.slug && <p className="text-xs text-destructive mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {errors.slug}</p>}
            </Card>

            {/* Excerpt */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <label className="text-sm font-semibold mb-1.5 block">Excerpt <span className="text-destructive">*</span></label>
              <Textarea name="excerpt" placeholder="Write a brief summary of your post..." value={formData.excerpt} onChange={handleChange} rows={2} disabled={isFormDisabled} className={cn('resize-none', errors.excerpt && 'border-destructive')} />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>{formData.excerpt.length} characters</span>
                <span>Min 50 characters</span>
              </div>
              {errors.excerpt && <p className="text-xs text-destructive mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {errors.excerpt}</p>}
            </Card>

            {/* 🟢 RICH TEXT EDITOR */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold">Content <span className="text-destructive">*</span></label>
                <span className="text-xs text-muted-foreground">{formData.content.replace(/<[^>]*>?/gm, '').length} characters</span>
              </div>
              
              <RichTextEditor
                value={formData.content}
                onChange={handleRichTextChange}
                placeholder="Write your amazing post here. Select text to add formatting..."
                disabled={isFormDisabled}
                error={!!errors.content}
              />

              {errors.content && <p className="text-xs text-destructive mt-2 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {errors.content}</p>}
            </Card>

            {/* Tags */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <label className="text-sm font-semibold mb-1.5 block">Tags <span className="text-muted-foreground font-normal">(max {MAX_TAGS})</span></label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.tags.map((tag) => (
                  <Badge key={tag} className="gap-1 px-2 py-1">
                    {tag}
                    <button onClick={() => removeTag(tag)} disabled={isFormDisabled} className="hover:text-destructive transition-colors"><X className="h-3 w-3" /></button>
                  </Badge>
                ))}
              </div>
              <div className="relative">
                <Input value={tagInput} onChange={(e) => { setTagInput(e.target.value); setShowTagSuggestions(true); }} onKeyDown={handleTagInputKeyDown} onFocus={() => setShowTagSuggestions(true)} onBlur={() => setTimeout(() => setShowTagSuggestions(false), 200)} placeholder="Type a tag and press Enter..." disabled={isFormDisabled || formData.tags.length >= MAX_TAGS} className="text-sm" />
                {showTagSuggestions && filteredTagSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                    {filteredTagSuggestions.map((option) => (
                      <button key={option.value} onClick={() => addTag(option.value)} className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors">{option.label}</button>
                    ))}
                  </div>
                )}
              </div>
              <div className="text-xs text-muted-foreground mt-1">{formData.tags.length}/{MAX_TAGS} tags used</div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Publish Settings */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold text-sm mb-3">Publish Settings</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Status</label>
                  <Badge variant={formData.is_published ? 'default' : 'secondary'} className="text-xs">{formData.is_published ? 'Published' : 'Draft'}</Badge>
                  {formData.published_at && <p className="text-xs text-muted-foreground mt-1">Published: {new Date(formData.published_at).toLocaleDateString()}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Category <span className="text-destructive">*</span></label>
                  <select name="category" value={formData.category} onChange={handleChange} disabled={isFormDisabled || blogCategories.length === 0} className={cn('mt-1.5 w-full h-12 rounded-xl bg-background/50 border border-white/10 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer', errors.category && 'border-destructive')}>
                    <option value="">Select a category...</option>
                    {blogCategories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
                  </select>
                  {errors.category && <p className="text-xs text-destructive mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {errors.category}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Read Time (minutes)</label>
                  <Input name="read_time" type="number" min="1" max="60" value={formData.read_time} onChange={handleChange} disabled={isFormDisabled} className="text-sm" />
                </div>
              </div>
            </Card>

            {/* Cover Image */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold text-sm mb-3">Cover Image</h3>
              <div
                className={cn('relative border-2 border-dashed rounded-lg p-4 text-center transition-all cursor-pointer aspect-[1200/630] flex flex-col justify-center items-center', coverImagePreview ? 'border-primary/50 bg-primary/5' : 'border-muted-foreground/30 hover:border-primary/50', isFormDisabled && 'opacity-50 cursor-not-allowed')}
                onClick={() => !isFormDisabled && fileInputRef.current?.click()}
              >
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={handleCoverImageUpload} disabled={isFormDisabled} className="hidden" />
                {coverImagePreview ? (
                  <div className="absolute inset-0">
                    <Image src={coverImagePreview} alt="Cover preview" fill className="object-cover rounded-lg" />
                    <button
                      onClick={(e) => { e.stopPropagation(); removeCoverImage(); }}
                      disabled={isFormDisabled}
                      className="absolute top-2 right-2 p-1 bg-background/80 rounded-full hover:bg-destructive/10 transition-colors z-10"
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
              {isUploadingImage && <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Uploading image...</div>}
            </Card>

            {/* SEO */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-1.5"><Globe className="h-4 w-4 text-primary" /> SEO Settings</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Meta Description</label>
                  <Textarea name="meta_description" placeholder="Brief description for search engines..." value={formData.meta_description} onChange={handleChange} rows={2} disabled={isFormDisabled} className={cn('resize-none text-sm', errors.meta_description && 'border-destructive')} />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>{formData.meta_description.length} / 160 characters</span>
                    {errors.meta_description && <span className="text-destructive">{errors.meta_description}</span>}
                  </div>
                </div>
              </div>
            </Card>

            {/* Post Info */}
            <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-1.5"><Info className="h-4 w-4 text-primary" /> Post Info</h3>
              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center justify-between"><span>Created</span><span className="font-medium text-foreground">{originalPost?.published_at ? new Date(originalPost.published_at).toLocaleDateString() : 'N/A'}</span></div>
                <div className="flex items-center justify-between"><span>Last Updated</span><span className="font-medium text-foreground">{new Date().toLocaleDateString()}</span></div>
                <div className="flex items-center justify-between"><span>Author</span><span className="font-medium text-foreground">{user?.email?.split('@')[0] || 'Admin'}</span></div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Post</DialogTitle>
            <DialogDescription>Are you sure you want to delete &quot;{formData.title}&quot;? This action will permanently delete the post and its cover image.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={deletePost} disabled={isDeleting}>
              {isDeleting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Deleting...</> : <><Trash2 className="h-4 w-4 mr-2" /> Delete</>}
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
