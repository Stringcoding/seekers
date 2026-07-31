// app/(admin)/admin/academy/[courseId]/lessons/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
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
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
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
}

// =============================================
// COMPONENT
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
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [deletingLesson, setDeletingLesson] = useState<Lesson | null>(null);
  const [reordering, setReordering] = useState(false);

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
        .select('id, title, slug, lessons_count')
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

      setLessons(lessonsData || []);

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
      };

      if (editingLesson) {
        // Update existing lesson
        const { error } = await supabase
          .from('academy_lessons')
          .update({
            ...lessonData,
            updated_at: new Date().toISOString(),
          })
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
      setFormData({
        title: '',
        content: '',
        video_url: '',
        duration: '',
        is_free_preview: false,
      });
      setIsDialogOpen(false);
      setEditingLesson(null);
      fetchData();

    } catch (error: any) {
      console.error('Error saving lesson:', error);
      addError('Failed to save lesson');
    } finally {
      setIsSubmitting(false);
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

      fetchData();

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

      fetchData();
      addSuccess(`Free preview ${!lesson.is_free_preview ? 'enabled' : 'disabled'}`);
    } catch (error: any) {
      console.error('Error toggling free preview:', error);
      addError('Failed to update free preview');
    }
  };

  // ============================================
  // OPEN EDIT DIALOG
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
    setFormData({
      title: '',
      content: '',
      video_url: '',
      duration: '',
      is_free_preview: false,
    });
    setErrors({});
    setIsDialogOpen(true);
  };

  // ============================================
  // GET DURATION DISPLAY
  // ============================================

  const getDurationDisplay = (minutes: number | null) => {
    if (!minutes) return 'N/A';
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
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
            <h1 className="text-2xl font-bold tracking-tight">{course.title}</h1>
            <Badge variant="secondary" className="text-xs">
              {lessons.length} lessons
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Manage lessons for this course. Drag to reorder or use the up/down arrows.
          </p>
        </div>
        <div className="flex items-center gap-2">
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
          <Button onClick={openCreateDialog} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Lesson
          </Button>
        </div>
      </div>

      {/* Lessons List */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        {lessons.length > 0 ? (
          <div className="divide-y divide-border/30">
            {lessons.map((lesson, index) => (
              <div
                key={lesson.id}
                className="flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors group"
              >
                {/* Order Number */}
                <div className="flex items-center gap-1 text-xs text-muted-foreground w-8">
                  #{lesson.order_number + 1}
                </div>

                {/* Drag Handle */}
                <div className="text-muted-foreground/40 cursor-move">
                  <GripVertical className="h-4 w-4" />
                </div>

                {/* Icon */}
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  {lesson.video_url ? (
                    <Video className="h-4 w-4" />
                  ) : (
                    <FileText className="h-4 w-4" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-sm truncate">{lesson.title}</h3>
                    {lesson.is_free_preview && (
                      <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        <Play className="h-2.5 w-2.5 mr-0.5" />
                        Free Preview
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                    {lesson.duration && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {getDurationDisplay(lesson.duration)}
                      </span>
                    )}
                    {lesson.video_url && (
                      <span className="flex items-center gap-1">
                        <Video className="h-3 w-3" />
                        Video
                      </span>
                    )}
                    <span>
                      {new Date(lesson.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                    onClick={() => moveLesson(lesson.id, 'up')}
                    disabled={index === 0 || reordering}
                    title="Move up"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                    onClick={() => moveLesson(lesson.id, 'down')}
                    disabled={index === lessons.length - 1 || reordering}
                    title="Move down"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                    onClick={() => toggleFreePreview(lesson)}
                    title={lesson.is_free_preview ? 'Remove free preview' : 'Make free preview'}
                  >
                    {lesson.is_free_preview ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      <Unlock className="h-4 w-4" />
                    )}
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditDialog(lesson)}>
                        <Edit className="h-3.5 w-3.5 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setDeletingLesson(lesson);
                          setIsDeleteDialogOpen(true);
                        }}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4">
            <BookOpen className="h-12 w-12 text-muted-foreground/60 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No lessons yet</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              Start building your course by adding lessons. Each lesson can include text content and video.
            </p>
            <Button onClick={openCreateDialog} className="gap-2">
              <Plus className="h-4 w-4" />
              Add First Lesson
            </Button>
          </div>
        )}
      </Card>

      {/* Create/Edit Lesson Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingLesson ? 'Edit Lesson' : 'Add New Lesson'}
            </DialogTitle>
            <DialogDescription>
              {editingLesson
                ? 'Update the lesson details below.'
                : 'Add a new lesson to this course.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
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
                  className={cn(errors.title && 'border-destructive')}
                  autoFocus
                />
                {errors.title && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="content" className="text-sm font-semibold">
                  Content <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="content"
                  name="content"
                  placeholder="Write the lesson content..."
                  value={formData.content}
                  onChange={handleChange}
                  rows={6}
                  className={cn('resize-none', errors.content && 'border-destructive')}
                />
                {errors.content && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.content}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="video_url" className="text-sm font-semibold">
                    Video URL <span className="text-muted-foreground font-normal">(optional)</span>
                  </Label>
                  <Input
                    id="video_url"
                    name="video_url"
                    placeholder="https://youtube.com/..."
                    value={formData.video_url}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration" className="text-sm font-semibold">
                    Duration (minutes)
                  </Label>
                  <Input
                    id="duration"
                    name="duration"
                    type="number"
                    min="0"
                    placeholder="15"
                    value={formData.duration}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="is_free_preview"
                  name="is_free_preview"
                  checked={formData.is_free_preview}
                  onChange={handleChange}
                  className="rounded border-border text-primary focus:ring-primary/40"
                />
                <Label htmlFor="is_free_preview" className="text-sm font-medium cursor-pointer">
                  Make this lesson a free preview
                </Label>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setEditingLesson(null);
                  setFormData({
                    title: '',
                    content: '',
                    video_url: '',
                    duration: '',
                    is_free_preview: false,
                  });
                  setErrors({});
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {editingLesson ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    {editingLesson ? (
                      <>
                        <Edit className="h-4 w-4 mr-2" />
                        Update Lesson
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Lesson
                      </>
                    )}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Lesson</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deletingLesson?.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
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