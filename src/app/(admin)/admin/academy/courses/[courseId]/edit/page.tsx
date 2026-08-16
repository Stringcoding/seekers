'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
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
  RefreshCw,
  CreditCard,
  DollarSign,
  Shield,
  HelpCircle,
  AlertTriangle,
  Copy,
  CheckCircle2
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT - Stable reference outside component
// =============================================

const supabase = createClient();

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface CourseFormData {
  title: string;
  slug: string;
  short_description: string;
  description: string;
  thumbnail_url: string;
  cover_image_url: string;
  category: string;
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
  // Payment fields
  lemon_squeezy_variant_id: string;
  lemon_squeezy_product_id: string;
  enable_payment: boolean;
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

const CATEGORY_OPTIONS = [
  'AI Training',
  'Prompt Engineering',
  'Data Annotation',
  'Machine Learning',
  'Languages',
  'AI Safety',
  'Career',
  'Software Engineering',
  'Mathematics',
];

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'NGN', label: 'NGN (₦)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
];

const STATUS_OPTIONS = [
  { value: 'draft', label: '📝 Draft' },
  { value: 'published', label: '🚀 Published' },
  { value: 'archived', label: '📦 Archived' },
];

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

function AdminEditCourseContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const courseId = params?.courseId as string;

  // Form state
  const [formData, setFormData] = useState<CourseFormData>({
    title: '',
    slug: '',
    short_description: '',
    description: '',
    thumbnail_url: '',
    cover_image_url: '',
    category: '',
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
    lemon_squeezy_variant_id: '',
    lemon_squeezy_product_id: '',
    enable_payment: false,
  });

  const [originalSlug, setOriginalSlug] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSlugAutoGenerated, setIsSlugAutoGenerated] = useState(true);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [showInstructorFields, setShowInstructorFields] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [testMode, setTestMode] = useState(false);

  // ============================================
  // FETCH DATA - Single effect with proper loading
  // ============================================
  //
  // IMPORTANT:
  // The component already starts with isLoading = true
  // so we don't need to set it again in the effect.

  useEffect(() => {
    if (!courseId || !isAdmin) return;

    let cancelled = false;

    const fetchCourse = async () => {
      try {
        const { data, error } = await supabase
          .from('academy_courses')
          .select('*')
          .eq('id', courseId)
          .single();

        if (cancelled) return;

        if (error || !data) {
          addError('Course not found');
          router.push('/admin/academy/courses');
          return;
        }

        setFormData({
          title: data.title || '',
          slug: data.slug || '',
          short_description: data.short_description || '',
          description: data.description || '',
          thumbnail_url: data.thumbnail_url || '',
          cover_image_url: data.cover_image_url || '',
          category: data.category || '',
          difficulty: data.difficulty || 'beginner',
          estimated_duration: data.estimated_duration || 60,
          is_free: data.is_free ?? true,
          price: data.price || 0,
          currency: data.currency || 'USD',
          is_featured: data.is_featured || false,
          status: data.status || 'draft',
          instructor: data.instructor || '',
          instructor_avatar: data.instructor_avatar || '',
          instructor_bio: data.instructor_bio || '',
          lemon_squeezy_variant_id: data.lemon_squeezy_variant_id || '',
          lemon_squeezy_product_id: data.lemon_squeezy_product_id || '',
          enable_payment: data.lemon_squeezy_variant_id ? true : false,
        });

        setOriginalSlug(data.slug || '');
        setShowInstructorFields(!!data.instructor);

      } catch (error: any) {
        if (!cancelled) {
          console.error('Error fetching course:', error);
          addError('Failed to load course data');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchCourse();

    return () => {
      cancelled = true;
    };
  }, [courseId, isAdmin, addError, router]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleChange = (
    field: keyof CourseFormData,
    value: string | number | boolean
  ) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };

      // Auto-generate slug when title changes (only if not manually edited)
      if (field === 'title' && isSlugAutoGenerated) {
        newData.slug = generateSlug(value as string);
      }

      // Auto-enable payment when price is set
      if (field === 'price' && typeof value === 'number' && value > 0 && !prev.is_free) {
        newData.enable_payment = true;
      }

      // Disable payment when free
      if (field === 'is_free' && value === true) {
        newData.enable_payment = false;
        newData.price = 0;
        newData.lemon_squeezy_variant_id = '';
        newData.lemon_squeezy_product_id = '';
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

    if (!formData.category) {
      addError('Please select a category');
      return;
    }

    // Validate payment fields if paid course
    if (!formData.is_free && formData.price > 0) {
      if (formData.enable_payment && !formData.lemon_squeezy_variant_id) {
        addError('Lemon Squeezy Variant ID is required for paid courses');
        return;
      }
      if (formData.enable_payment && !formData.lemon_squeezy_product_id) {
        addError('Lemon Squeezy Product ID is required for paid courses');
        return;
      }
    }

    // Check if slug is unique (only if changed)
    if (formData.slug !== originalSlug) {
      const { data: existing } = await supabase
        .from('academy_courses')
        .select('slug')
        .eq('slug', formData.slug)
        .neq('id', courseId)
        .single();

      if (existing) {
        addError('Slug already exists. Please use a different slug.');
        return;
      }
    }

    setIsSaving(true);

    try {
      const updateData = {
        title: formData.title,
        slug: formData.slug,
        short_description: formData.short_description || null,
        description: formData.description || null,
        thumbnail_url: formData.thumbnail_url || null,
        cover_image_url: formData.cover_image_url || null,
        category: formData.category || null,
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
        // Payment fields
        lemon_squeezy_variant_id: formData.enable_payment && !formData.is_free ? formData.lemon_squeezy_variant_id : null,
        lemon_squeezy_product_id: formData.enable_payment && !formData.is_free ? formData.lemon_squeezy_product_id : null,
        updated_by: user?.id,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('academy_courses')
        .update(updateData)
        .eq('id', courseId);

      if (error) throw error;

      addSuccess(`Course "${formData.title}" updated successfully!`);
      
      // Refresh data
      setIsLoading(true);
      // The effect will re-run

    } catch (error: any) {
      console.error('Error updating course:', error);
      addError(error.message || 'Failed to update course');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!courseId) return;
    setIsDeleting(true);

    try {
      // Check for enrollments
      const { count } = await supabase
        .from('academy_course_enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', courseId);

      if (count && count > 0) {
        addError(`Cannot delete course with ${count} enrollment(s). Archive it instead.`);
        setDeleteDialogOpen(false);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_courses')
        .delete()
        .eq('id', courseId);

      if (error) throw error;

      addSuccess('Course deleted successfully');
      setDeleteDialogOpen(false);
      router.push('/admin/academy/courses');

    } catch (error: any) {
      console.error('Error deleting course:', error);
      addError('Failed to delete course');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderDifficultyBadge = (difficulty: string) => {
    const config = DIFFICULTY_OPTIONS.find(o => o.value === difficulty);
    return config ? config.label : difficulty;
  };

  const isPaymentConfigured = () => {
    return formData.enable_payment && 
           !formData.is_free && 
           formData.price > 0 &&
           formData.lemon_squeezy_variant_id &&
           formData.lemon_squeezy_product_id;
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
          <p className="text-muted-foreground">You don&apos;t have permission to edit courses.</p>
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
    return <AdminEditCourseSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  const isPaymentConfiguredValue = isPaymentConfigured();

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-150 h-75 bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-100 h-100 bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-75 h-75 bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 max-w-5xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/admin/academy/courses`}>
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold">Edit Course</h1>
                <p className="text-xs text-muted-foreground">Update course information and payment settings</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 mr-2 text-xs text-muted-foreground">
                <span>Test Mode</span>
                <Switch
                  checked={testMode}
                  onCheckedChange={setTestMode}
                  className="data-[state=checked]:bg-amber-500"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => setPreviewDialogOpen(true)}
                className="gap-2 rounded-xl"
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <Button
                variant="destructive"
                onClick={() => setDeleteDialogOpen(true)}
                className="gap-2 rounded-xl"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSaving}
                className="gap-2 rounded-xl shadow-lg shadow-primary/20"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Tabs Navigation */}
          <div className="bg-card/40 backdrop-blur-xl border border-border/40 rounded-2xl p-1">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full justify-start bg-transparent p-0 h-auto gap-1">
                <TabsTrigger 
                  value="basic" 
                  className="data-[state=active]:bg-background/60 rounded-lg px-4 py-2.5 text-sm font-medium transition-all"
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Basic Info
                </TabsTrigger>
                <TabsTrigger 
                  value="payment" 
                  className="data-[state=active]:bg-background/60 rounded-lg px-4 py-2.5 text-sm font-medium transition-all"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Payment
                  {isPaymentConfiguredValue && (
                    <Badge className="ml-2 bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[9px] px-1.5">
                      Configured
                    </Badge>
                  )}
                  {!formData.is_free && formData.price > 0 && !isPaymentConfiguredValue && (
                    <Badge className="ml-2 bg-amber-500/10 text-amber-500 border-amber-500/20 text-[9px] px-1.5">
                      Incomplete
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger 
                  value="instructor" 
                  className="data-[state=active]:bg-background/60 rounded-lg px-4 py-2.5 text-sm font-medium transition-all"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Instructor
                </TabsTrigger>
              </TabsList>

              {/* Basic Info Tab */}
              <TabsContent value="basic" className="mt-6 space-y-6">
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
                        className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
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
                          className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 flex-1"
                          required
                        />
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-10 w-10 rounded-xl border-border/40 shrink-0"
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
                      className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-15 resize-none"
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
                      className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-37.5"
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
                    <div className="space-y-2">
                      <Label htmlFor="thumbnail_url" className="text-sm font-medium">
                        Thumbnail URL
                      </Label>
                      <Input
                        id="thumbnail_url"
                        placeholder="https://example.com/thumbnail.jpg"
                        value={formData.thumbnail_url}
                        onChange={(e) => handleChange('thumbnail_url', e.target.value)}
                        className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                      />
                      <p className="text-xs text-muted-foreground">Small image for course cards (recommended: 400x225)</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cover_image_url" className="text-sm font-medium">
                        Cover Image URL
                      </Label>
                      <Input
                        id="cover_image_url"
                        placeholder="https://example.com/cover.jpg"
                        value={formData.cover_image_url}
                        onChange={(e) => handleChange('cover_image_url', e.target.value)}
                        className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                      />
                      <p className="text-xs text-muted-foreground">Hero image for course page (recommended: 1200x630)</p>
                    </div>
                  </div>

                  {(formData.thumbnail_url || formData.cover_image_url) && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {formData.thumbnail_url && (
                        <div className="relative aspect-video rounded-xl overflow-hidden border border-border/40 bg-muted/10">
                          <Image
                            src={formData.thumbnail_url}
                            alt="Thumbnail preview"
                            fill
                            className="object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '';
                            }}
                          />
                          <p className="absolute bottom-2 left-2 text-xs bg-black/50 text-white px-2 py-1 rounded">Thumbnail</p>
                        </div>
                      )}
                      {formData.cover_image_url && (
                        <div className="relative aspect-video rounded-xl overflow-hidden border border-border/40 bg-muted/10">
                          <Image
                            src={formData.cover_image_url}
                            alt="Cover preview"
                            fill
                            className="object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '';
                            }}
                          />
                          <p className="absolute bottom-2 left-2 text-xs bg-black/50 text-white px-2 py-1 rounded">Cover</p>
                        </div>
                      )}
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
                    <div className="space-y-2">
                      <Label htmlFor="category" className="text-sm font-medium">
                        Category <span className="text-rose-500">*</span>
                      </Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) => handleChange('category', value)}
                      >
                        <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORY_OPTIONS.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="difficulty" className="text-sm font-medium">
                        Difficulty Level
                      </Label>
                      <Select
                        value={formData.difficulty}
                        onValueChange={(value: any) => handleChange('difficulty', value)}
                      >
                        <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                          <SelectValue placeholder="Select difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                          {DIFFICULTY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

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
                        className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Course Type</Label>
                      <div className="flex gap-4 pt-1">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            checked={formData.is_free}
                            onChange={() => {
                              handleChange('is_free', true);
                              handleChange('price', 0);
                              handleChange('enable_payment', false);
                              handleChange('lemon_squeezy_variant_id', '');
                              handleChange('lemon_squeezy_product_id', '');
                            }}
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
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              handleChange('price', val);
                              if (val > 0) {
                                handleChange('enable_payment', true);
                              }
                            }}
                            className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="currency" className="text-sm font-medium">
                            Currency
                          </Label>
                          <Select
                            value={formData.currency}
                            onValueChange={(value) => handleChange('currency', value)}
                          >
                            <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                              <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                            <SelectContent>
                              {CURRENCY_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    )}

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Status</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value: any) => handleChange('status', value)}
                      >
                        <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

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
              </TabsContent>

              {/* Payment Tab */}
              <TabsContent value="payment" className="mt-6 space-y-6">
                <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    Payment Configuration
                  </h2>
                  
                  <div className="space-y-6">
                    {/* Course Type */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Course Type</Label>
                      <div className="flex gap-6 pt-1">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            checked={formData.is_free}
                            onChange={() => {
                              handleChange('is_free', true);
                              handleChange('price', 0);
                              handleChange('enable_payment', false);
                              handleChange('lemon_squeezy_variant_id', '');
                              handleChange('lemon_squeezy_product_id', '');
                            }}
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

                    {/* Price Configuration */}
                    {!formData.is_free && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <Label htmlFor="price" className="text-sm font-medium">
                              Price <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                              id="price"
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="29.99"
                              value={formData.price}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                handleChange('price', val);
                                if (val > 0) {
                                  handleChange('enable_payment', true);
                                }
                              }}
                              className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="currency" className="text-sm font-medium">
                              Currency
                            </Label>
                            <Select
                              value={formData.currency}
                              onValueChange={(value) => handleChange('currency', value)}
                            >
                              <SelectTrigger className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30">
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                              <SelectContent>
                                {CURRENCY_OPTIONS.map((option) => (
                                  <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <Separator className="border-border/40" />

                        {/* Lemon Squeezy Configuration */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-medium">Lemon Squeezy Integration</h3>
                            <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[9px]">
                              Required
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Configure Lemon Squeezy product IDs for payment processing.
                            <Link href="https://docs.lemonsqueezy.com/" target="_blank" className="text-primary hover:underline ml-1">
                              Learn more →
                            </Link>
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <Label htmlFor="lemon_squeezy_product_id" className="text-sm font-medium">
                                Product ID <span className="text-rose-500">*</span>
                              </Label>
                              <Input
                                id="lemon_squeezy_product_id"
                                placeholder="e.g., prod_abc123..."
                                value={formData.lemon_squeezy_product_id}
                                onChange={(e) => handleChange('lemon_squeezy_product_id', e.target.value)}
                                className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 font-mono text-sm"
                              />
                              <p className="text-xs text-muted-foreground">
                                Find this in Lemon Squeezy Dashboard → Products
                              </p>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="lemon_squeezy_variant_id" className="text-sm font-medium">
                                Variant ID <span className="text-rose-500">*</span>
                              </Label>
                              <Input
                                id="lemon_squeezy_variant_id"
                                placeholder="e.g., var_xyz789..."
                                value={formData.lemon_squeezy_variant_id}
                                onChange={(e) => handleChange('lemon_squeezy_variant_id', e.target.value)}
                                className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 font-mono text-sm"
                              />
                              <p className="text-xs text-muted-foreground">
                                Find this in Lemon Squeezy Dashboard → Products → Variants
                              </p>
                            </div>
                          </div>

                          <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 flex items-start gap-2.5">
                            <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                            <div className="text-xs text-muted-foreground">
                              <p className="font-medium text-amber-500">⚠️ Important</p>
                              <p className="leading-relaxed mt-0.5">
                                Make sure the product is <strong>published</strong> in Lemon Squeezy 
                                and has a valid price set. The variant ID must match the one used in your checkout.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Payment Summary */}
                        <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
                          <h4 className="text-sm font-medium mb-2">Payment Summary</h4>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="text-muted-foreground">Price:</div>
                            <div className="font-medium text-right">
                              {formatCurrency(formData.price, formData.currency)}
                            </div>
                            <div className="text-muted-foreground">Product ID:</div>
                            <div className="font-mono text-xs text-right truncate">
                              {formData.lemon_squeezy_product_id || 'Not set'}
                            </div>
                            <div className="text-muted-foreground">Variant ID:</div>
                            <div className="font-mono text-xs text-right truncate">
                              {formData.lemon_squeezy_variant_id || 'Not set'}
                            </div>
                            <div className="text-muted-foreground">Status:</div>
                            <div className="text-right">
                              <Badge className={cn(
                                "text-[10px]",
                                isPaymentConfiguredValue
                                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                  : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                              )}>
                                {isPaymentConfiguredValue
                                  ? '✅ Ready'
                                  : '⚠️ Incomplete'
                                }
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {formData.is_free && (
                      <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/20 flex items-start gap-2.5">
                        <Shield className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <div className="text-xs text-muted-foreground">
                          <p className="font-medium text-emerald-500">Free Course</p>
                          <p className="leading-relaxed mt-0.5">
                            Students can enroll without payment. No Lemon Squeezy configuration needed.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              </TabsContent>

              {/* Instructor Tab */}
              <TabsContent value="instructor" className="mt-6">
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
                      <div className="space-y-2">
                        <Label htmlFor="instructor" className="text-sm font-medium">
                          Instructor Name
                        </Label>
                        <Input
                          id="instructor"
                          placeholder="e.g., John Doe"
                          value={formData.instructor}
                          onChange={(e) => handleChange('instructor', e.target.value)}
                          className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="instructor_avatar" className="text-sm font-medium">
                          Instructor Avatar URL
                        </Label>
                        <Input
                          id="instructor_avatar"
                          placeholder="https://example.com/avatar.jpg"
                          value={formData.instructor_avatar}
                          onChange={(e) => handleChange('instructor_avatar', e.target.value)}
                          className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                        />
                      </div>

                      <div className="md:col-span-2 space-y-2">
                        <Label htmlFor="instructor_bio" className="text-sm font-medium">
                          Instructor Bio
                        </Label>
                        <Textarea
                          id="instructor_bio"
                          placeholder="Brief biography of the instructor..."
                          value={formData.instructor_bio}
                          onChange={(e) => handleChange('instructor_bio', e.target.value)}
                          className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-25"
                        />
                      </div>
                    </div>
                  )}
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
            <Link href={`/admin/academy/courses`}>
              <Button variant="outline" className="rounded-xl gap-2">
                <X className="h-4 w-4" />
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
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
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
            <div className="flex items-center gap-3 flex-wrap">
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
              {!formData.is_free && formData.price > 0 && (
                <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                  <DollarSign className="h-3 w-3 mr-1" />
                  {formatCurrency(formData.price, formData.currency)}
                </Badge>
              )}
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

            {formData.category && (
              <div className="flex items-center gap-1 text-sm">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <span>{formData.category}</span>
              </div>
            )}

            {formData.instructor && (
              <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl border border-border/30">
                <div className="h-10 w-10 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center text-sm font-bold text-primary border border-primary/20 overflow-hidden">
                  {formData.instructor_avatar ? (
                    <Image
                      src={formData.instructor_avatar}
                      alt={formData.instructor}
                      width={40}
                      height={40}
                      className="h-full w-full object-cover"
                    />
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              Delete Course
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{formData.title}&quot;?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
              <p>This action will:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                <li>Permanently delete the course</li>
                <li>Delete all modules and lessons</li>
                <li>Delete all enrollments and progress data</li>
                <li>This action <strong className="text-rose-500">cannot be undone</strong></li>
              </ul>
            </div>
            {!formData.is_free && formData.price > 0 && (
              <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 text-xs text-amber-500 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Note:</strong> This is a paid course. Deleting it will remove all payment configurations.
                  Consider archiving instead if you want to preserve data.
                </span>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="rounded-xl gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete Course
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
// SKELETON
// =============================================

function AdminEditCourseSkeleton() {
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
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
        <div className="space-y-6 mt-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminEditCoursePage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin edit course page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminEditCourseContent />
    </ErrorBoundary>
  );
}