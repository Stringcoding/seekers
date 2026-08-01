// app/(admin)/admin/academy/[courseId]/lessons/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  MoreVertical,
  Clock,
  Video,
  FileText,
  Play,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  GripVertical,
  Eye,
  BookOpen,
  Save,
  Copy,
  ExternalLink,
  Calendar,
  User,
  GraduationCap,
  Layers,
  Zap,
  Shield,
  Info,
  HelpCircle,
  Check,
  AlertTriangle,
  Film,

  Link2,
  Square,
} from 'lucide-react';
import { FaYoutube } from "react-icons/fa"
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatDistanceToNow, format } from '@/lib/utils';

// =============================================
// TYPES - Full Supabase Schema Alignment
// =============================================

interface Lesson {
  id: string;
  course_id: string;
  title: string;
  content: string | null;
  video_url: string | null;
  duration: number | null;
  order_number: number;
  is_free_preview: boolean;
  created_at: string;
  updated_at: string;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  lessons_count: number;
  level: string;
  category: string;
  is_published: boolean;
  instructor: string | null;
}

interface LessonStats {
  total: number;
  withVideo: number;
  freePreview: number;
  totalDuration: number;
}

// =============================================
// CONSTANTS
// =============================================

const VIDEO_PLATFORMS = [
  { id: 'youtube', label: 'YouTube', icon: FaYoutube, color: 'text-red-500' },
  { id: 'vimeo', label: 'Vimeo', icon: Video, color: 'text-blue-500' },
  { id: 'other', label: 'Other', icon: Film, color: 'text-muted-foreground' },
];

const DURATION_PRESETS = [
  { label: '5 min', value: 5 },
  { label: '10 min', value: 10 },
  { label: '15 min', value: 15 },
  { label: '20 min', value: 20 },
  { label: '30 min', value: 30 },
  { label: '45 min', value: 45 },
  { label: '60 min', value: 60 },
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface LessonCardProps {
  lesson: Lesson;
  index: number;
  total: number;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onEdit: (lesson: Lesson) => void;
  onDelete: (lesson: Lesson) => void;
  onTogglePreview: (lesson: Lesson) => void;
  onDuplicate: (lesson: Lesson) => void;
  isReordering: boolean;
}

function LessonCard({
  lesson,
  index,
  total,
  onMove,
  onEdit,
  onDelete,
  onTogglePreview,
  onDuplicate,
  isReordering,
}: LessonCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getDurationDisplay = (minutes: number | null) => {
    if (!minutes) return 'N/A';
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const getVideoPlatform = (url: string | null) => {
    if (!url) return null;
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube';
    if (url.includes('vimeo.com')) return 'Vimeo';
    if (url.includes('loom.com')) return 'Loom';
    return 'Video';
  };

  const getVideoEmbedUrl = (url: string | null) => {
    if (!url) return null;
    // YouTube
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    // Vimeo
    if (url.includes('vimeo.com/')) {
      const videoId = url.split('vimeo.com/')[1]?.split('/')[0];
      return `https://player.vimeo.com/video/${videoId}`;
    }
    return url;
  };

  return (
    <div
      className={cn(
        "flex items-center gap-4 p-4 transition-all duration-200",
        "hover:bg-muted/20 group",
        isHovered && "bg-muted/10",
        index % 2 === 0 ? "bg-background/30" : "bg-muted/5"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Order Number */}
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted/30 text-xs font-medium text-muted-foreground flex-shrink-0">
        {index + 1}
      </div>

      {/* Drag Handle */}
      <div className="text-muted-foreground/30 cursor-move hover:text-muted-foreground transition-colors flex-shrink-0">
        <GripVertical className="h-4 w-4" />
      </div>

      {/* Icon */}
      <div className={cn(
        "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
        lesson.video_url
          ? "bg-blue-500/10 text-blue-500"
          : "bg-purple-500/10 text-purple-500"
      )}>
        {lesson.video_url ? (
          <Video className="h-5 w-5" />
        ) : (
          <FileText className="h-5 w-5" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-medium text-sm truncate max-w-[300px]">
            {lesson.title}
          </h3>
          {lesson.is_free_preview && (
            <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20 flex-shrink-0">
              <Play className="h-2.5 w-2.5 mr-0.5" />
              Free Preview
            </Badge>
          )}
          {lesson.video_url && (
            <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-500 border-blue-500/20 flex-shrink-0">
              <Film className="h-2.5 w-2.5 mr-0.5" />
              {getVideoPlatform(lesson.video_url)}
            </Badge>
          )}
          {lesson.duration && (
            <Badge variant="outline" className="text-[10px] flex-shrink-0">
              <Clock className="h-2.5 w-2.5 mr-0.5" />
              {getDurationDisplay(lesson.duration)}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {formatDistanceToNow(new Date(lesson.created_at), { addSuffix: true })}
          </span>
          {lesson.updated_at !== lesson.created_at && (
            <span className="flex items-center gap-1">
              <Edit className="h-3 w-3" />
              Updated {formatDistanceToNow(new Date(lesson.updated_at), { addSuffix: true })}
            </span>
          )}
          {lesson.video_url && (
            <span className="flex items-center gap-1">
              <Link2 className="h-3 w-3" />
              Video attached
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-0.5 flex-shrink-0">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
                onClick={() => onMove(lesson.id, 'up')}
                disabled={index === 0 || isReordering}
              >
                <ChevronUp className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Move up</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
                onClick={() => onMove(lesson.id, 'down')}
                disabled={index === total - 1 || isReordering}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Move down</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-8 w-8 transition-colors",
                  lesson.is_free_preview
                    ? "text-emerald-500 hover:text-emerald-600"
                    : "text-muted-foreground hover:text-primary"
                )}
                onClick={() => onTogglePreview(lesson)}
              >
                {lesson.is_free_preview ? (
                  <Lock className="h-4 w-4" />
                ) : (
                  <Unlock className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {lesson.is_free_preview ? 'Remove free preview' : 'Make free preview'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onEdit(lesson)} className="gap-2">
              <Edit className="h-3.5 w-3.5" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDuplicate(lesson)} className="gap-2">
              <Copy className="h-3.5 w-3.5" />
              Duplicate
            </DropdownMenuItem>
            {lesson.video_url && (
              <DropdownMenuItem
                onClick={() => window.open(getVideoEmbedUrl(lesson.video_url) || lesson.video_url || '', '_blank')}
                className="gap-2"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Video
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(lesson)}
              className="gap-2 text-destructive focus:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subValue?: string;
  color: string;
}

function StatsCard({ icon, label, value, subValue, color }: StatsCardProps) {
  return (
    <Card className={cn(
      "p-4 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/20 transition-colors",
      "flex items-center gap-4"
    )}>
      <div className={cn(
        "h-12 w-12 rounded-full flex items-center justify-center flex-shrink-0",
        color
      )}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        {subValue && <p className="text-xs text-muted-foreground mt-0.5">{subValue}</p>}
      </div>
    </Card>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function LessonsManagementPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const courseId = params.courseId as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [stats, setStats] = useState<LessonStats>({
    total: 0,
    withVideo: 0,
    freePreview: 0,
    totalDuration: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [deletingLesson, setDeletingLesson] = useState<Lesson | null>(null);
  const [reordering, setReordering] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'video' | 'text' | 'free'>('all');

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    video_url: '',
    duration: '',
    is_free_preview: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    if (!isAdmin || !courseId) return;

    setIsLoading(true);

    try {
      // Fetch course
      const { data: courseData, error: courseError } = await supabase
        .from('academy_courses')
        .select('id, title, slug, lessons_count, level, category, is_published, instructor')
        .eq('id', courseId)
        .single();

      if (courseError) throw courseError;

      if (!courseData) {
        addError('Course not found');
        router.push('/admin/academy');
        return;
      }

      setCourse(courseData);

      // Fetch lessons
      const { data: lessonsData, error: lessonsError } = await supabase
        .from('academy_lessons')
        .select('*')
        .eq('course_id', courseId)
        .order('order_number', { ascending: true });

      if (lessonsError) throw lessonsError;

      const lessonList = lessonsData || [];
      setLessons(lessonList);

      // Calculate stats
      const withVideo = lessonList.filter(l => l.video_url).length;
      const freePreview = lessonList.filter(l => l.is_free_preview).length;
      const totalDuration = lessonList.reduce((sum, l) => sum + (l.duration || 0), 0);

      setStats({
        total: lessonList.length,
        withVideo,
        freePreview,
        totalDuration,
      });

    } catch (error: any) {
      console.error('Error fetching data:', error);
      addError('Failed to load lessons');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, router, courseId]);

  useEffect(() => {
    if (courseId && isAdmin) {
      fetchData();
    }
  }, [courseId, isAdmin, fetchData]);

  // ============================================
  // HANDLE FORM CHANGES
  // ============================================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSwitchChange = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      is_free_preview: checked,
    }));
  };

  const handleDurationPreset = (minutes: number) => {
    setFormData(prev => ({
      ...prev,
      duration: minutes.toString(),
    }));
  };

  // ============================================
  // VALIDATE FORM
  // ============================================

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Lesson title is required';
    }
    if (!formData.content.trim()) {
      newErrors.content = 'Lesson content is required';
    } else if (formData.content.length < 20) {
      newErrors.content = 'Content should be at least 20 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============================================
  // CREATE/UPDATE LESSON
  // ============================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const lessonData = {
        course_id: courseId,
        title: formData.title.trim(),
        content: formData.content.trim(),
        video_url: formData.video_url.trim() || null,
        duration: formData.duration ? parseInt(formData.duration) : null,
        is_free_preview: formData.is_free_preview,
        updated_at: new Date().toISOString(),
      };

      if (editingLesson) {
        // Update existing lesson
        const { error } = await supabase
          .from('academy_lessons')
          .update(lessonData)
          .eq('id', editingLesson.id);

        if (error) throw error;

        addSuccess(`Lesson "${formData.title}" updated successfully`);
      } else {
        // Get max order number
        const maxOrder = lessons.reduce((max, l) => Math.max(max, l.order_number), -1);

        const { error } = await supabase
          .from('academy_lessons')
          .insert({
            ...lessonData,
            order_number: maxOrder + 1,
            created_at: new Date().toISOString(),
          });

        if (error) throw error;

        addSuccess(`Lesson "${formData.title}" created successfully`);
      }

      // Update course lessons count
      const { count } = await supabase
        .from('academy_lessons')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', courseId);

      await supabase
        .from('academy_courses')
        .update({ lessons_count: count || 0 })
        .eq('id', courseId);

      // Reset form and close dialog
      resetForm();
      setIsDialogOpen(false);
      setEditingLesson(null);
      fetchData();

    } catch (error: any) {
      console.error('Error saving lesson:', error);
      addError(error.message || 'Failed to save lesson');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // DUPLICATE LESSON
  // ============================================

  const duplicateLesson = async (lesson: Lesson) => {
    try {
      const maxOrder = lessons.reduce((max, l) => Math.max(max, l.order_number), -1);

      const { error } = await supabase
        .from('academy_lessons')
        .insert({
          course_id: courseId,
          title: `${lesson.title} (Copy)`,
          content: lesson.content,
          video_url: lesson.video_url,
          duration: lesson.duration,
          is_free_preview: lesson.is_free_preview,
          order_number: maxOrder + 1,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      // Update course lessons count
      const { count } = await supabase
        .from('academy_lessons')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', courseId);

      await supabase
        .from('academy_courses')
        .update({ lessons_count: count || 0 })
        .eq('id', courseId);

      addSuccess(`Lesson "${lesson.title}" duplicated successfully`);
      fetchData();

    } catch (error: any) {
      console.error('Error duplicating lesson:', error);
      addError('Failed to duplicate lesson');
    }
  };

  // ============================================
  // DELETE LESSON
  // ============================================

  const handleDelete = async () => {
    if (!deletingLesson) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_lessons')
        .delete()
        .eq('id', deletingLesson.id);

      if (error) throw error;

      // Update course lessons count
      const { count } = await supabase
        .from('academy_lessons')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', courseId);

      await supabase
        .from('academy_courses')
        .update({ lessons_count: count || 0 })
        .eq('id', courseId);

      // Reorder remaining lessons
      const { data: remainingLessons } = await supabase
        .from('academy_lessons')
        .select('id, order_number')
        .eq('course_id', courseId)
        .order('order_number', { ascending: true });

      if (remainingLessons) {
        for (let i = 0; i < remainingLessons.length; i++) {
          await supabase
            .from('academy_lessons')
            .update({ order_number: i })
            .eq('id', remainingLessons[i].id);
        }
      }

      addSuccess(`Lesson "${deletingLesson.title}" deleted successfully`);
      setIsDeleteDialogOpen(false);
      setDeletingLesson(null);
      fetchData();

    } catch (error: any) {
      console.error('Error deleting lesson:', error);
      addError('Failed to delete lesson');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // REORDER LESSONS
  // ============================================

  const moveLesson = async (lessonId: string, direction: 'up' | 'down') => {
    const currentIndex = lessons.findIndex(l => l.id === lessonId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= lessons.length) return;

    setReordering(true);

    try {
      const currentLesson = lessons[currentIndex];
      const targetLesson = lessons[newIndex];

      // Swap order numbers
      await supabase
        .from('academy_lessons')
        .update({ order_number: targetLesson.order_number })
        .eq('id', currentLesson.id);

      await supabase
        .from('academy_lessons')
        .update({ order_number: currentLesson.order_number })
        .eq('id', targetLesson.id);

      await fetchData();

    } catch (error: any) {
      console.error('Error reordering lessons:', error);
      addError('Failed to reorder lessons');
    } finally {
      setReordering(false);
    }
  };

  // ============================================
  // TOGGLE FREE PREVIEW
  // ============================================

  const toggleFreePreview = async (lesson: Lesson) => {
    try {
      const { error } = await supabase
        .from('academy_lessons')
        .update({
          is_free_preview: !lesson.is_free_preview,
          updated_at: new Date().toISOString(),
        })
        .eq('id', lesson.id);

      if (error) throw error;

      await fetchData();
      addSuccess(`Free preview ${!lesson.is_free_preview ? 'enabled' : 'disabled'}`);
    } catch (error: any) {
      console.error('Error toggling free preview:', error);
      addError('Failed to update free preview');
    }
  };

  // ============================================
  // RESET FORM
  // ============================================

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      video_url: '',
      duration: '',
      is_free_preview: false,
    });
    setErrors({});
  };

  // ============================================
  // OPEN DIALOGS
  // ============================================

  const openEditDialog = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setFormData({
      title: lesson.title,
      content: lesson.content || '',
      video_url: lesson.video_url || '',
      duration: lesson.duration?.toString() || '',
      is_free_preview: lesson.is_free_preview || false,
    });
    setErrors({});
    setIsDialogOpen(true);
  };

  const openCreateDialog = () => {
    setEditingLesson(null);
    resetForm();
    setIsDialogOpen(true);
  };

  // ============================================
  // GET FILTERED LESSONS
  // ============================================

  const filteredLessons = lessons.filter(lesson => {
    const matchesSearch = lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (lesson.content?.toLowerCase().includes(searchQuery.toLowerCase()) || false);

    if (!matchesSearch) return false;

    switch (filterType) {
      case 'video':
        return !!lesson.video_url;
      case 'text':
        return !lesson.video_url;
      case 'free':
        return lesson.is_free_preview;
      default:
        return true;
    }
  });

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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  if (!course) {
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
            href={`/admin/academy/${courseId}/edit`}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Course
          </Link>
          <Badge variant={course.is_published ? 'default' : 'secondary'} className="text-xs">
            {course.is_published ? 'Published' : 'Draft'}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {course.level}
          </Badge>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              {course.title}
            </h1>
            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
              <span className="flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                {lessons.length} lessons
              </span>
              {course.instructor && (
                <span className="flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  {course.instructor}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Layers className="h-3.5 w-3.5" />
                {course.category}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchData();
                addSuccess('Lessons refreshed');
              }}
              disabled={isRefreshing}
              className="gap-2"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh
            </Button>
            <Link href={`/academy/${course.slug}`} target="_blank">
              <Button variant="outline" size="sm" className="gap-2">
                <ExternalLink className="h-4 w-4" />
                Preview
              </Button>
            </Link>
            <Button onClick={openCreateDialog} className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="h-4 w-4" />
              Add Lesson
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard
          icon={<BookOpen className="h-5 w-5 text-blue-500" />}
          label="Total Lessons"
          value={stats.total}
          color="bg-blue-500/10"
        />
        <StatsCard
          icon={<Video className="h-5 w-5 text-purple-500" />}
          label="With Video"
          value={stats.withVideo}
          subValue={`${stats.total > 0 ? Math.round((stats.withVideo / stats.total) * 100) : 0}% of lessons`}
          color="bg-purple-500/10"
        />
        <StatsCard
          icon={<Play className="h-5 w-5 text-emerald-500" />}
          label="Free Previews"
          value={stats.freePreview}
          subValue={`${stats.total > 0 ? Math.round((stats.freePreview / stats.total) * 100) : 0}% of lessons`}
          color="bg-emerald-500/10"
        />
        <StatsCard
          icon={<Clock className="h-5 w-5 text-amber-500" />}
          label="Total Duration"
          value={stats.totalDuration > 0 ? `${Math.round(stats.totalDuration / 60)}h` : 'N/A'}
          subValue={stats.totalDuration > 0 ? `${stats.totalDuration} minutes` : 'No duration set'}
          color="bg-amber-500/10"
        />
      </div>

      {/* Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Input
              placeholder="Search lessons by title or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-4 h-10 bg-background/50 border-border/60 rounded-xl focus:ring-2 focus:ring-primary/20"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant={filterType === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('all')}
              className="flex-shrink-0"
            >
              All
            </Button>
            <Button
              variant={filterType === 'video' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('video')}
              className="flex-shrink-0"
            >
              <Video className="h-3.5 w-3.5 mr-1" />
              Video
            </Button>
            <Button
              variant={filterType === 'text' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('text')}
              className="flex-shrink-0"
            >
              <FileText className="h-3.5 w-3.5 mr-1" />
              Text
            </Button>
            <Button
              variant={filterType === 'free' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('free')}
              className="flex-shrink-0"
            >
              <Play className="h-3.5 w-3.5 mr-1" />
              Free
            </Button>
          </div>
        </div>
      </Card>

      {/* Lessons List */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="p-3 border-b border-border/30 bg-muted/10 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {filteredLessons.length} {filteredLessons.length === 1 ? 'lesson' : 'lessons'}
            {searchQuery && ` matching "${searchQuery}"`}
            {filterType !== 'all' && ` • Filtered by ${filterType}`}
          </span>
          <span>Drag to reorder</span>
        </div>

        {filteredLessons.length > 0 ? (
          <div className="divide-y divide-border/30">
            {filteredLessons.map((lesson, index) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                index={index}
                total={filteredLessons.length}
                onMove={moveLesson}
                onEdit={openEditDialog}
                onDelete={(l) => {
                  setDeletingLesson(l);
                  setIsDeleteDialogOpen(true);
                }}
                onTogglePreview={toggleFreePreview}
                onDuplicate={duplicateLesson}
                isReordering={reordering}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4">
            {searchQuery || filterType !== 'all' ? (
              <>
                <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-4">
                  <Search className="h-6 w-6 text-muted-foreground/60" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No matching lessons</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Try adjusting your search or filters to find what you're looking for.
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterType('all');
                  }}
                >
                  Clear filters
                </Button>
              </>
            ) : (
              <>
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No lessons yet</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
                  Start building your course by adding lessons. Each lesson can include text content, video, and interactive elements.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Button onClick={openCreateDialog} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add First Lesson
                  </Button>
                  <Link href={`/admin/academy/${courseId}/edit`}>
                    <Button variant="outline" className="gap-2">
                      <Edit className="h-4 w-4" />
                      Edit Course
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </div>
        )}
      </Card>

      {/* Create/Edit Lesson Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              {editingLesson ? (
                <>
                  <Edit className="h-5 w-5 text-primary" />
                  Edit Lesson
                </>
              ) : (
                <>
                  <Plus className="h-5 w-5 text-primary" />
                  Add New Lesson
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {editingLesson
                ? 'Update the lesson details below. Changes will be reflected immediately.'
                : 'Add a new lesson to this course. All fields marked with * are required.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="space-y-6 py-4">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-semibold">
                  Lesson Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="e.g., Introduction to Prompt Engineering"
                  value={formData.title}
                  onChange={handleChange}
                  className={cn(
                    "text-base",
                    errors.title && 'border-destructive focus-visible:ring-destructive'
                  )}
                  autoFocus
                />
                {errors.title && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.title}
                  </p>
                )}
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="content" className="text-sm font-semibold">
                  Content <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="content"
                  name="content"
                  placeholder="Write the lesson content. You can use markdown for formatting..."
                  value={formData.content}
                  onChange={handleChange}
                  rows={8}
                  className={cn(
                    'resize-none font-mono text-sm',
                    errors.content && 'border-destructive focus-visible:ring-destructive'
                  )}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{formData.content.length} characters</span>
                  <span>Min 20 characters</span>
                </div>
                {errors.content && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.content}
                  </p>
                )}
              </div>

              <Separator />

              {/* Video & Duration */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="video_url" className="text-sm font-semibold">
                    Video URL <span className="text-muted-foreground font-normal">(optional)</span>
                  </Label>
                  <Input
                    id="video_url"
                    name="video_url"
                    placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                    value={formData.video_url}
                    onChange={handleChange}
                    className="font-mono text-sm"
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Badge variant="outline" className="text-xs bg-blue-500/5">
                      <FaYoutube className="h-3 w-3 mr-1 text-red-500" />
                      YouTube
                    </Badge>
                    <Badge variant="outline" className="text-xs bg-blue-500/5">
                      <Video className="h-3 w-3 mr-1 text-blue-500" />
                      Vimeo
                    </Badge>
                    <Badge variant="outline" className="text-xs bg-purple-500/5">
                      <Film className="h-3 w-3 mr-1 text-purple-500" />
                      Loom
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Supported platforms: YouTube, Vimeo, Loom, and direct video URLs
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="duration" className="text-sm font-semibold">
                      Duration (minutes) <span className="text-muted-foreground font-normal">(optional)</span>
                    </Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setFormData(prev => ({ ...prev, duration: '' }))}
                      className="h-6 text-xs text-muted-foreground"
                    >
                      Clear
                    </Button>
                  </div>
                  <Input
                    id="duration"
                    name="duration"
                    type="number"
                    min="0"
                    placeholder="15"
                    value={formData.duration}
                    onChange={handleChange}
                    className="w-32"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {DURATION_PRESETS.map((preset) => (
                      <Button
                        key={preset.value}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleDurationPreset(preset.value)}
                        className={cn(
                          "h-7 text-xs",
                          parseInt(formData.duration) === preset.value && "border-primary bg-primary/5"
                        )}
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Free Preview Toggle */}
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/5">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <Play className="h-4 w-4 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Free Preview</p>
                    <p className="text-xs text-muted-foreground">
                      Allow non-enrolled users to preview this lesson
                    </p>
                  </div>
                </div>
                <Switch
                  checked={formData.is_free_preview}
                  onCheckedChange={handleSwitchChange}
                />
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setEditingLesson(null);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="gap-2">
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {editingLesson ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {editingLesson ? 'Update Lesson' : 'Add Lesson'}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Lesson
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingLesson?.title}"?
              <br />
              <span className="text-muted-foreground text-sm">
                This action cannot be undone. All associated data will be permanently removed.
              </span>
              {deletingLesson && lessons.length === 1 && (
                <div className="mt-3 p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                  <p className="text-sm text-amber-500 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>
                      This is the only lesson in the course. The course will have no lessons after deletion.
                    </span>
                  </p>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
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
                  Delete Lesson
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}