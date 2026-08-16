'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Folder,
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
  AlertTriangle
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

interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order_number: number;
  created_at: string;
  updated_at: string;
  lessons_count?: number;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  status: string;
}

interface ModuleFormData {
  course_id: string;
  title: string;
  description: string;
  order_number: number;
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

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

function AdminEditModuleContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();
  const moduleId = params?.moduleId as string;

  // State
  const [module, setModule] = useState<Module | null>(null);
  const [formData, setFormData] = useState<ModuleFormData>({
    course_id: '',
    title: '',
    description: '',
    order_number: 1,
  });

  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // ============================================
  // FETCH DATA - Single effect with proper loading
  // ============================================
  //
  // IMPORTANT:
  // The component already starts with isLoading = true
  // so we don't need to set it again in the effect.

  useEffect(() => {
    if (!moduleId || !isAdmin) return;

    let cancelled = false;

    const fetchModuleData = async () => {
      try {
        // 1. Fetch module
        const { data: moduleData, error: moduleError } = await supabase
          .from('academy_modules')
          .select(`
            *,
            academy_lessons(count)
          `)
          .eq('id', moduleId)
          .single();

        if (cancelled) return;

        if (moduleError || !moduleData) {
          addError('Module not found');
          router.push('/admin/academy/modules');
          return;
        }

        const formattedModule = {
          ...moduleData,
          lessons_count: moduleData.academy_lessons?.[0]?.count || 0,
        };

        setModule(formattedModule);
        setFormData({
          course_id: moduleData.course_id,
          title: moduleData.title,
          description: moduleData.description || '',
          order_number: moduleData.order_number,
        });

        // 2. Fetch courses
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('id, title, slug, status')
          .order('title', { ascending: true });

        if (cancelled) return;

        if (coursesError) throw coursesError;
        setCourses(coursesData || []);

      } catch (error: any) {
        if (!cancelled) {
          console.error('Error fetching module:', error);
          addError('Failed to load module data');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchModuleData();

    return () => {
      cancelled = true;
    };
  }, [moduleId, isAdmin, addError, router]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleChange = (
    field: keyof ModuleFormData,
    value: string | number
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleCourseChange = async (courseId: string) => {
    setFormData(prev => ({ ...prev, course_id: courseId }));

    // If changing course, check if we need to update order number
    if (courseId !== module?.course_id) {
      const { data: modules } = await supabase
        .from('academy_modules')
        .select('order_number')
        .eq('course_id', courseId)
        .order('order_number', { ascending: false })
        .limit(1);

      const maxOrder = modules && modules.length > 0 ? modules[0].order_number : 0;
      setFormData(prev => ({ ...prev, order_number: maxOrder + 1 }));
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.course_id) {
      errors.course_id = 'Please select a course';
    }

    if (!formData.title.trim()) {
      errors.title = 'Module title is required';
    }

    if (formData.order_number < 1) {
      errors.order_number = 'Order number must be at least 1';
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

    setIsSaving(true);

    try {
      const updateData = {
        course_id: formData.course_id,
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        order_number: formData.order_number,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('academy_modules')
        .update(updateData)
        .eq('id', moduleId);

      if (error) throw error;

      addSuccess(`Module "${formData.title}" updated successfully!`);
      
      // Refresh data
      setIsLoading(true);
      // The effect will re-run

    } catch (error: any) {
      console.error('Error updating module:', error);
      addError(error.message || 'Failed to update module');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!module) return;
    setIsDeleting(true);

    try {
      // Check if module has lessons
      if (module.lessons_count && module.lessons_count > 0) {
        addError(`Cannot delete module with ${module.lessons_count} lesson(s). Delete or reassign lessons first.`);
        setDeleteDialogOpen(false);
        setIsDeleting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_modules')
        .delete()
        .eq('id', moduleId);

      if (error) throw error;

      addSuccess(`Module "${module.title}" deleted successfully`);
      setDeleteDialogOpen(false);
      router.push('/admin/academy/modules');

    } catch (error: any) {
      console.error('Error deleting module:', error);
      addError('Failed to delete module');
    } finally {
      setIsDeleting(false);
    }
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
          <p className="text-muted-foreground">You don&apos;t have permission to edit modules.</p>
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
    return <AdminEditModuleSkeleton />;
  }

  if (!module) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Folder className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Module Not Found</h2>
          <p className="text-muted-foreground">The module you&apos;re looking for doesn&apos;t exist.</p>
          <Button onClick={() => router.push('/admin/academy/modules')} className="rounded-xl">
            Back to Modules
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
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-150 h-75 bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-100 h-100 bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-75 h-75 bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 max-w-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/admin/academy/modules/${moduleId}`}>
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold truncate max-w-50 md:max-w-xs">
                  Edit Module
                </h1>
                <p className="text-xs text-muted-foreground">Update module information</p>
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

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Course Selection */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Course Selection
            </h2>

            <div className="space-y-2">
              <Label htmlFor="course_id" className="text-sm font-medium">
                Course <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={formData.course_id}
                onValueChange={handleCourseChange}
              >
                <SelectTrigger className={cn(
                  "bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                  validationErrors.course_id && "border-rose-500/50 focus-visible:ring-rose-500/20"
                )}>
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      <div className="flex items-center gap-2">
                        <span>{course.title}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {course.status}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {validationErrors.course_id && (
                <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {validationErrors.course_id}
                </p>
              )}
            </div>
          </Card>

          {/* Module Information */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Folder className="h-5 w-5 text-primary" />
              Module Information
            </h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium">
                  Module Title <span className="text-rose-500">*</span>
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

              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium">
                  Description
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe what this module covers..."
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  className="bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 min-h-25 resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  Optional description to help students understand the module content.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="order_number" className="text-sm font-medium">
                  Order Number
                </Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="order_number"
                    type="number"
                    min="1"
                    value={formData.order_number}
                    onChange={(e) => handleChange('order_number', parseInt(e.target.value) || 1)}
                    className={cn(
                      "w-24 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30",
                      validationErrors.order_number && "border-rose-500/50 focus-visible:ring-rose-500/20"
                    )}
                  />
                  <p className="text-xs text-muted-foreground">
                    Modules are ordered by this number (1, 2, 3...)
                  </p>
                </div>
                {validationErrors.order_number && (
                  <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {validationErrors.order_number}
                  </p>
                )}
              </div>
            </div>
          </Card>

          {/* Summary */}
          <Card className="p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Module Title</p>
                <p className="font-medium">{formData.title || 'Not set'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Course</p>
                <p className="font-medium">
                  {courses.find(c => c.id === formData.course_id)?.title || 'Not selected'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Order Number</p>
                <p className="font-medium">{formData.order_number}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Lessons</p>
                <p className="font-medium">{module.lessons_count || 0}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Created</p>
                <p className="font-medium">{formatDate(module.created_at)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Updated</p>
                <p className="font-medium">{formatDate(module.updated_at)}</p>
              </div>
            </div>
          </Card>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
            <Link href={`/admin/academy/modules/${moduleId}`}>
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
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Module Preview</DialogTitle>
            <DialogDescription>
              This is how your module will appear to students
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3">
              <Badge className="bg-primary/10 text-primary border-primary/20">
                Module {formData.order_number || 1}
              </Badge>
              {courses.find(c => c.id === formData.course_id) && (
                <Badge variant="outline" className="text-xs">
                  {courses.find(c => c.id === formData.course_id)?.title}
                </Badge>
              )}
            </div>

            <h3 className="text-xl font-bold">{formData.title || 'Untitled Module'}</h3>

            {formData.description && (
              <p className="text-sm text-muted-foreground">{formData.description}</p>
            )}

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <List className="h-4 w-4" />
                {module.lessons_count || 0} lessons
              </span>
            </div>

            {module.lessons_count === 0 && (
              <div className="p-4 bg-muted/20 rounded-xl border border-border/30 text-center text-sm text-muted-foreground">
                No lessons added yet. Add lessons to populate this module.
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
              Delete Module
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{module.title}&quot;?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {module.lessons_count && module.lessons_count > 0 ? (
              <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-sm text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This module has <strong>{module.lessons_count}</strong> lesson(s).
                  You must delete or reassign all lessons before deleting this module.
                </span>
              </div>
            ) : (
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40 text-sm text-muted-foreground">
                <p>This action will:</p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                  <li>Permanently delete the module</li>
                  <li>This action <strong className="text-rose-500">cannot be undone</strong></li>
                </ul>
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
              disabled={isDeleting || (module.lessons_count || 0) > 0}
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
                  Delete Module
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

function AdminEditModuleSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-3xl">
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

export default function AdminEditModulePage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin edit module page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminEditModuleContent />
    </ErrorBoundary>
  );
}