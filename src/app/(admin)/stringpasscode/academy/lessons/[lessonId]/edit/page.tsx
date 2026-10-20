'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Play,
  ChevronLeft,
  Save,
  X,
  Plus,
  Trash2,
  Loader2,
  Check,
  AlertCircle,
  Info,
  ArrowRight,
  Eye,
  Lock,
  Users,
  Clock,
  BookOpen,
  List,
  FileText,
  Calendar,
  Tag,
  Settings,
  GripVertical,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Video,
  Image as ImageIcon,
  Link as LinkIcon,
  Code,
  Quote,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List as ListIcon,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  Archive,
  Copy,
  ExternalLink,
  MoreVertical,
  Calendar as CalendarIcon,
  TrendingUp,
  Upload,
  Trash,
  FileVideo,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT
// =============================================

const supabase = createClient();

// =============================================
// TYPES
// =============================================

interface LessonFormData {
  module_id: string;
  title: string;
  slug: string;
  content: string;
  video_url: string;
  duration: number;
  order_number: number;
  is_free_preview: boolean;
  status: 'draft' | 'published' | 'archived';
}

interface ModuleItem {
  id: string;
  title: string;
  course_id: string;
  course_title?: string;
}

interface LessonStats {
  views: number;
  completions: number;
  completion_rate: number;
  avg_watch_time: number;
  student_count: number;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'draft', label: '📝 Draft' },
  { value: 'published', label: '🚀 Published' },
  { value: 'archived', label: '📦 Archived' },
];

const STATUS_CONFIG: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; className: string }> = {
  published: {
    label: 'Published',
    icon: Check,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  draft: {
    label: 'Draft',
    icon: FileText,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  archived: {
    label: 'Archived',
    icon: Archive,
    className: 'bg-muted/10 text-muted-foreground border-border/20',
  },
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminEditLessonContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const lessonId = params?.lessonId as string;

  // State
  const [formData, setFormData] = useState<LessonFormData>({
    module_id: '',
    title: '',
    slug: '',
    content: '',
    video_url: '',
    duration: 0,
    order_number: 1,
    is_free_preview: false,
    status: 'draft',
  });

  const [originalSlug, setOriginalSlug] = useState('');
  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [selectedModule, setSelectedModule] = useState<ModuleItem | null>(null);
  const [lessonStats, setLessonStats] = useState<LessonStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSlugAutoGenerated, setIsSlugAutoGenerated] = useState(true);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'content' | 'video'>('content');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Upload states
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // ============================================
  // UPLOAD FUNCTIONS
  // ============================================

  const uploadFile = async (file: File, folder: 'videos'): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${generateSlug(file.name)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { data, error } = await supabase.storage
      .from('lesson-assets')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from('lesson-assets')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const handleVideoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      addError('Please upload a video file');
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      addError('Video must be less than 100MB');
      return;
    }

    setIsUploadingVideo(true);
    setUploadProgress(0);

    try {
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const publicUrl = await uploadFile(file, 'videos');

      clearInterval(progressInterval);
      setUploadProgress(100);

      setFormData(prev => ({ ...prev, video_url: publicUrl }));
      addSuccess('Video uploaded successfully!');

    } catch (error: any) {
      console.error('Upload error:', error);
      addError(error.message || 'Failed to upload video');
    } finally {
      setIsUploadingVideo(false);
      setUploadProgress(0);
    }
  };

  const removeVideo = () => {
    setFormData(prev => ({ ...prev, video_url: '' }));
  };

  // ============================================
  // FETCH DATA
  // ============================================

  useEffect(() => {
    if (!lessonId || !isAdmin) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        // 1. Fetch lesson with module info
        const { data: lessonData, error: lessonError } = await supabase
          .from('academy_lessons')
          .select(`
            *,
            academy_modules!module_id (
              id,
              title,
              course_id,
              academy_courses!course_id (
                id,
                title,
                slug
              )
            )
          `)
          .eq('id', lessonId)
          .single();

        if (cancelled) return;

        if (lessonError || !lessonData) {
          addError('Lesson not found');
          router.push('/admin/academy/lessons');
          return;
        }

        const moduleData = lessonData.academy_modules;
        const course = moduleData?.academy_courses;

        setFormData({
          module_id: lessonData.module_id || '',
          title: lessonData.title || '',
          slug: lessonData.slug || '',
          content: lessonData.content || '',
          video_url: lessonData.video_url || '',
          duration: lessonData.duration || 0,
          order_number: lessonData.order_number || 1,
          is_free_preview: lessonData.is_free_preview || false,
          status: lessonData.status || 'draft',
        });

        setOriginalSlug(lessonData.slug || '');
        setSelectedModule({
          id: moduleData?.id || '',
          title: moduleData?.title || '',
          course_id: moduleData?.course_id || '',
          course_title: course?.title || '',
        });

        // 2. Fetch lesson stats
        const { data: progressData } = await supabase
          .from('academy_lesson_progress')
          .select('user_id, is_completed, watch_time_seconds')
          .eq('lesson_id', lessonId);

        if (progressData) {
          const totalViews = progressData.length;
          const completions = progressData.filter(p => p.is_completed).length;
          const totalWatchTime = progressData.reduce((sum, p) => sum + (p.watch_time_seconds || 0), 0);
          const uniqueStudents = new Set(progressData.map(p => p.user_id)).size;

          setLessonStats({
            views: totalViews,
            completions: completions,
            completion_rate: totalViews > 0 ? Math.round((completions / totalViews) * 100) : 0,
            avg_watch_time: totalViews > 0 ? Math.round(totalWatchTime / totalViews) : 0,
            student_count: uniqueStudents,
          });
        }

        // 3. Fetch modules
        const { data: modulesData, error: modulesError } = await supabase
          .from('academy_modules')
          .select(`
            id,
            title,
            course_id,
            academy_courses!course_id (
              id,
              title,
              slug
            )
          `)
          .order('title', { ascending: true });

        if (cancelled) return;

        if (modulesError) throw modulesError;

        const formattedModules = modulesData?.map((mod: any) => ({
          id: mod.id,
          title: mod.title,
          course_id: mod.course_id,
          course_title: mod.academy_courses?.title || 'Unknown Course',
        })) || [];

        setModules(formattedModules);

      } catch (error: any) {
        if (!cancelled) {
          console.error('Error fetching data:', error);
          addError('Failed to load data');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchData();

    return () => {
      cancelled = true;
    };
  }, [lessonId, isAdmin, addError, router]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleChange = (
    field: keyof LessonFormData,
    value: string | number | boolean
  ) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };

      if (field === 'title' && isSlugAutoGenerated) {
        newData.slug = generateSlug(value as string);
      }

      return newData;
    });

    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSlugChange = (value: string) => {
    setFormData((prev) => ({ ...prev, slug: value }));
    setIsSlugAutoGenerated(false);
  };

  const handleModuleChange = (moduleId: string) => {
    setFormData(prev => ({ ...prev, module_id: moduleId }));
    setSelectedModule(modules.find(m => m.id === moduleId) || null);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.module_id) {
      errors.module_id = 'Please select a module';
    }

    if (!formData.title.trim()) {
      errors.title = 'Lesson title is required';
    }

    if (!formData.slug.trim()) {
      errors.slug = 'Lesson slug is required';
    }

    if (formData.duration < 0) {
      errors.duration = 'Duration must be 0 or greater';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAdmin) {
      addError('Access denied. Admin privileges required.');
      return;
    }

    if (!validate()) {
      addError('Please fix the validation errors');
      return;
    }

    if (formData.slug !== originalSlug) {
      const { data: existing } = await supabase
        .from('academy_lessons')
        .select('slug')
        .eq('slug', formData.slug)
        .neq('id', lessonId)
        .single();

      if (existing) {
        addError('Slug already exists. Please use a different slug.');
        return;
      }
    }

    setIsSaving(true);

    try {
      const updateData = {
        module_id: formData.module_id,
        title: formData.title.trim(),
        slug: formData.slug.trim(),
        content: formData.content.trim() || null,
        video_url: formData.video_url.trim() || null,
        duration: formData.duration || 0,
        order_number: formData.order_number,
        is_free_preview: formData.is_free_preview,
        status: formData.status,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('academy_lessons')
        .update(updateData)
        .eq('id', lessonId);

      if (error) throw error;

      addSuccess(`Lesson "${formData.title}" updated successfully!`);
      setIsLoading(true);

    } catch (error: any) {
      console.error('Error updating lesson:', error);
      addError(error.message || 'Failed to update lesson');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteLesson = async () => {
    if (!lessonId) return;
    setIsDeleting(true);

    try {
      const { count } = await supabase
        .from('academy_lesson_progress')
        .select('*', { count: 'exact', head: true })
        .eq('lesson_id', lessonId);

      if (count && count > 0) {
        addError(`Cannot delete lesson with ${count} student progress records. Archive it instead.`);
        setDeleteDialogOpen(false);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_lessons')
        .delete()
        .eq('id', lessonId);

      if (error) throw error;

      addSuccess('Lesson deleted successfully');
      setDeleteDialogOpen(false);
      router.push('/admin/academy/lessons');

    } catch (error: any) {
      console.error('Error deleting lesson:', error);
      addError('Failed to delete lesson');
    } finally {
      setIsDeleting(false);
    }
  };

  const copyLessonLink = async () => {
    const url = `${window.location.origin}/academy/lessons/${formData.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId('link');
    addSuccess('Lesson link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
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
          <p className="text-muted-foreground">You don&apos;t have permission to edit lessons.</p>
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
    return <AdminEditLessonSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  const statusConfig = STATUS_CONFIG[formData.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft;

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
              <Link href={`/admin/academy/lessons/${lessonId}`}>
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div className="min-w-0">
                <h1 className="text-xl font-semibold truncate max-w-50 md:max-w-xs">
                  Edit Lesson
                </h1>
                <p className="text-xs text-muted-foreground flex items-center gap-2">
                  <span>{formData.title || 'Untitled'}</span>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <Badge className={cn('text-[10px] border-0', statusConfig.className)}>
                    {(() => {
                      const StatusIcon = statusConfig.icon;
                      return <StatusIcon className="h-3 w-3 mr-1" />;
                    })()}
                    {statusConfig.label}
                  </Badge>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={copyLessonLink}
                className="gap-2 rounded-xl"
                size="sm"
              >
                {copiedId === 'link' ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Copy Link
              </Button>
              <Button
                variant="outline"
                onClick={() => setPreviewDialogOpen(true)}
                className="gap-2 rounded-xl"
                size="sm"
                disabled={!formData.title}
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="rounded-xl">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={copyLessonLink}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Link
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setPreviewDialogOpen(true)}>
                    <Eye className="h-4 w-4 mr-2" />
                    Preview
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setDeleteDialogOpen(true)} className="text-rose-500">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Lesson
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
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
          {/* Stats Bar */}
          {lessonStats && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <StatCard
                label="Views"
                value={lessonStats.views}
                icon={Eye}
                color="blue"
              />
              <StatCard
                label="Completions"
                value={lessonStats.completions}
                icon={Check}
                color="emerald"
              />
              <StatCard
                label="Completion Rate"
                value={`${lessonStats.completion_rate}%`}
                icon={TrendingUp}
                color="purple"
              />
              <StatCard
                label="Avg Watch Time"
                value={formatDuration(lessonStats.avg_watch_time)}
                icon={Clock}
                color="amber"
              />
              <StatCard
                label="Students"
                value={lessonStats.student_count}
                icon={Users}
                color="primary"
              />
            </div>
          )}

          {/* Module & Basic Info */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Lesson Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* ✅ Native HTML Select for Module */}
              <div className="space-y-2">
                <Label htmlFor="module_id" className="text-sm font-medium">
                  Module <span className="text-rose-500">*</span>
                </Label>
                <select
                  id="module_id"
                  value={formData.module_id}
                  onChange={(e) => handleModuleChange(e.target.value)}
                  className={cn(
                    "w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30 transition-all",
                    validationErrors.module_id && "border-rose-500/50 focus-visible:ring-rose-500/20"
                  )}
                >
                  <option value="">Select a module...</option>
                  {modules.map((mod) => (
                    <option key={mod.id} value={mod.id}>
                      {mod.title} ({mod.course_title})
                    </option>
                  ))}
                </select>
                {validationErrors.module_id && (
                  <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {validationErrors.module_id}
                  </p>
                )}
                {selectedModule && (
                  <p className="text-xs text-muted-foreground">
                    Course: {selectedModule.course_title}
                  </p>
                )}
              </div>

              {/* ✅ Native HTML Select for Status */}
              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-medium">
                  Status
                </Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full rounded-xl border-border/50 bg-background/50 px-4 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <Label htmlFor="title" className="text-sm font-medium">
                Lesson Title <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="title"
                placeholder="e.g., Introduction to Data Annotation"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                className={cn(
                  "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                  validationErrors.title && "border-rose-500/50 focus-visible:ring-rose-500/20"
                )}
                required
              />
              {validationErrors.title && (
                <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {validationErrors.title}
                </p>
              )}
            </div>

            <div className="mt-4 space-y-2">
              <Label htmlFor="slug" className="text-sm font-medium">
                Slug <span className="text-rose-500">*</span>
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="slug"
                  placeholder="e.g., introduction-to-data-annotation"
                  value={formData.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  className={cn(
                    "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                    validationErrors.slug && "border-rose-500/50 focus-visible:ring-rose-500/20"
                  )}
                  required
                />
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-10 w-10 rounded-xl border-border/40"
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
              {validationErrors.slug && (
                <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {validationErrors.slug}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                URL-friendly identifier. Only lowercase letters, numbers, and hyphens.
              </p>
            </div>
          </Card>

          {/* Content */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Lesson Content
            </h2>

            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
              <TabsList className="mb-4">
                <TabsTrigger value="content">Content</TabsTrigger>
                <TabsTrigger value="video">Video</TabsTrigger>
              </TabsList>

              <TabsContent value="content" className="mt-0">
                <div className="space-y-2">
                  <Label htmlFor="content" className="text-sm font-medium">
                    Content
                  </Label>
                  <Textarea
                    id="content"
                    placeholder="Write your lesson content here. You can use HTML for formatting..."
                    value={formData.content}
                    onChange={(e) => handleChange('content', e.target.value)}
                    className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-75 font-mono text-sm"
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Badge variant="outline" className="text-xs">Supports HTML</Badge>
                    <Badge variant="outline" className="text-xs">Markdown also works</Badge>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="video" className="mt-0">
                <div className="space-y-4">
                  {/* ✅ Video Upload - with file upload, not just URL */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Video
                    </Label>
                    <div className="flex flex-col gap-2">
                      {formData.video_url ? (
                        <div className="relative rounded-xl overflow-hidden border border-border/40 bg-muted/10 p-4">
                          <div className="flex items-center gap-3">
                            <FileVideo className="h-8 w-8 text-primary" />
                            <span className="text-sm text-muted-foreground truncate flex-1">
                              {formData.video_url.split('/').pop() || 'Video uploaded'}
                            </span>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={removeVideo}
                              className="rounded-xl"
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                          <video
                            src={formData.video_url}
                            controls
                            className="mt-2 w-full rounded-xl max-h-64"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => document.getElementById('video-upload-lesson')?.click()}
                            disabled={isUploadingVideo}
                            className="flex-1 rounded-xl gap-2"
                          >
                            {isUploadingVideo ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Uploading... {uploadProgress}%
                              </>
                            ) : (
                              <>
                                <Upload className="h-4 w-4" />
                                Upload Video
                              </>
                            )}
                          </Button>
                          <Input
                            id="video-upload-lesson"
                            type="file"
                            accept="video/*"
                            onChange={handleVideoUpload}
                            className="hidden"
                          />
                        </div>
                      )}
                      {formData.video_url && (
                        <Input
                          value={formData.video_url}
                          onChange={(e) => handleChange('video_url', e.target.value)}
                          placeholder="Or enter video URL"
                          className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                        />
                      )}
                      <p className="text-xs text-muted-foreground">
                        Max 100MB. Supported: MP4, WebM, MOV, AVI
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </Card>

          {/* Settings */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              Lesson Settings
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="duration" className="text-sm font-medium">
                  Duration (seconds)
                </Label>
                <Input
                  id="duration"
                  type="number"
                  min="0"
                  placeholder="300"
                  value={formData.duration}
                  onChange={(e) => handleChange('duration', parseInt(e.target.value) || 0)}
                  className={cn(
                    "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                    validationErrors.duration && "border-rose-500/50 focus-visible:ring-rose-500/20"
                  )}
                />
                {validationErrors.duration && (
                  <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {validationErrors.duration}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Estimated time to complete this lesson (in seconds).
                  {formData.duration > 0 && ` (${formatDuration(formData.duration)})`}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="order_number" className="text-sm font-medium">
                  Order Number
                </Label>
                <Input
                  id="order_number"
                  type="number"
                  min="1"
                  placeholder="1"
                  value={formData.order_number}
                  onChange={(e) => handleChange('order_number', parseInt(e.target.value) || 1)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                />
                <p className="text-xs text-muted-foreground">
                  Lessons are ordered by this number (1, 2, 3...)
                </p>
              </div>

             - <div className="md:col-span-2 space-y-42 pt-2">
                <div className=" flexflex items-center gap-3">
 items                  <Switch
                    id="free_preview"
                    checked={formData.is_free_preview}
                    onCheckedChange={(checked) => handleChange('is_free_preview', checked)}
                  />
                  <Label htmlFor="free_preview" className="text-sm font-medium cursor-pointer">
                    Free Preview
                  </Label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Allow students to preview this lesson without enrolling in the course.
                </p>
              </div>
            </div>
          </Card>

          {/* Summary */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Lesson Title</p>
                <p className="font-medium">{formData.title || 'Not set'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Module</p>
                <p className="font-medium">
                  {modules.find(m => m.id === formData.module_id)?.title || 'Not selected'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <Badge className={formData.status === 'published' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}>
                  {formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Free Preview</p>
                <p className="font-medium">{formData.is_free_preview ? '✅ Yes' : '❌ No'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Duration</p>
                <p className="font-medium">{formatDuration(formData.duration)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Order Number</p>
                <p className="font-medium">{formData.order_number}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Updated</p>
                <p className="font-medium">{formatDate(new Date().toISOString())}</p>
              </div>
            </div>
          </Card>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
            <Link href={`/admin/academy/lessons/${lessonId}`}>
              <Button variant="outline" className="rounded-xl gap-2">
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
            <DialogTitle className="text-xl font-bold">Lesson Preview</DialogTitle>
            <DialogDescription>
              This is how your lesson will appear to students
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Badge className="bg-primary/10 text-primary border-primary/20">
                Lesson {formData.order_number || 1}
              </Badge>
              {formData.is_free_preview && (
                <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                  <Eye className="h-3 w-3 mr-1" />
                  Free Preview
                </Badge>
              )}
              <Badge className={formData.status === 'published' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}>
                {formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}
              </Badge>
            </div>

            <h3 className="text-2xl font-bold">{formData.title || 'Untitled Lesson'}</h3>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatDuration(formData.duration)}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                {modules.find(m => m.id === formData.module_id)?.title || 'No module'}
              </span>
            </div>

            {formData.video_url && (
              <div className="aspect-video rounded-xl overflow-hidden border border-border/40 bg-muted/10">
                <video
                  src={formData.video_url}
                  controls
                  className="w-full h-full"
                />
              </div>
            )}

            {formData.content && (
              <div>
                <h4 className="font-medium text-sm mb-2">Content</h4>
                <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                  {formData.content}
                </div>
              </div>
            )}

            {!formData.content && !formData.video_url && (
              <div className="p-6 bg-muted/20 rounded-xl border border-border/30 text-center text-muted-foreground">
                No content or video added yet.
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewDialogOpen(false)} className="rounded-xl">
              Close Preview
            </Button>
            <Button onClick={handleSubmit} className="gap-2 rounded-xl">
              <Save className="h-4 w-4" />
              Save & Continue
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
              Delete Lesson
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{formData.title}&quot;?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <p className="font-medium text-sm">{formData.title}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Badge className={cn('text-[10px] font-medium border-0', statusConfig.className)}>
                  {(() => {
                    const StatusIcon = statusConfig.icon;
                    return <StatusIcon className="h-3 w-3 mr-1" />;
                  })()}
                  {statusConfig.label}
                </Badge>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>{formatDuration(formData.duration)}</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>Order: {formData.order_number}</span>
              </div>
            </div>

            {lessonStats && lessonStats.views > 0 && (
              <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-sm text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This lesson has been viewed <strong>{lessonStats.views}</strong> time(s).
                  It cannot be deleted. Consider archiving it instead.
                </span>
              </div>
            )}

            <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
              <p>This action will:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                <li>Permanently delete the lesson</li>
                <li>Remove it from all course progress tracking</li>
                <li>This action <strong className="text-rose-500">cannot be undone</strong></li>
              </ul>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteLesson}
              disabled={isDeleting || (lessonStats ? lessonStats.views > 0 : false)}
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
                  Delete Lesson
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
// STAT CARD
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple';
}

function StatCard({ label, value, icon: Icon, color = 'primary' }: StatCardProps) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  };

  return (
    <Card className="p-3 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-2">
        <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", colorClasses[color])}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div>
          <p className="text-sm font-bold">{value}</p>
          <p className="text-[8px] text-muted-foreground uppercase tracking-wider">{label}</p>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// SKELETON
// =============================================

function AdminEditLessonSkeleton() {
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
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="space-y-6 mt-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-100 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminEditLessonPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin edit lesson page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminEditLessonContent />
    </ErrorBoundary>
  );
}