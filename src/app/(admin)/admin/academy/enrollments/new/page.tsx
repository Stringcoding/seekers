'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {

  Settings,
  ArrowLeft,
  Save,
  Loader2,
  AlertCircle,
  User,
  Mail,
  BookOpen,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle2,
  Award,
  TrendingUp,
  Users,
  Zap,
  Shield,
  Info,
  HelpCircle,
  Eye,
  EyeOff,
  Plus,
  X,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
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
import { formatCurrency, getInitials } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

// =============================================
// TYPES - Full Supabase Schema Alignment
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  price_amount: number;
  price_type: 'free' | 'paid';
  currency: string;
  level: string;
  category: string;
  is_published: boolean;
  enrolled_count: number;
}

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
}

interface FormData {
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid: number;
  currency: string;
  expires_at: string;
  notes?: string;
}

interface FormErrors {
  user_id?: string;
  course_id?: string;
  expires_at?: string;
  amount_paid?: string;
  [key: string]: string | undefined;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active', icon: CheckCircle2, color: 'text-emerald-500' },
  { value: 'completed', label: 'Completed', icon: Award, color: 'text-blue-500' },
  { value: 'expired', label: 'Expired', icon: Clock, color: 'text-rose-500' },
  { value: 'dropped', label: 'Dropped', icon: X, color: 'text-muted-foreground' },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'paid', label: 'Paid', icon: CheckCircle2, color: 'text-emerald-500' },
  { value: 'pending', label: 'Pending', icon: Clock, color: 'text-amber-500' },
  { value: 'failed', label: 'Failed', icon: AlertCircle, color: 'text-rose-500' },
  { value: 'refunded', label: 'Refunded', icon: ArrowLeft, color: 'text-muted-foreground' },
];

const PROGRESS_PRESETS = [0, 10, 25, 50, 75, 90, 100];

// =============================================
// SUB-COMPONENTS
// =============================================

interface UserSearchProps {
  users: UserProfile[];
  selectedId: string;
  onSelect: (id: string) => void;
  error?: string;
}

function UserSearch({ users, selectedId, onSelect, error }: UserSearchProps) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const filteredUsers = users.filter(user =>
    user.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    user.email?.toLowerCase().includes(search.toLowerCase())
  );

  const selectedUser = users.find(u => u.id === selectedId);

  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">
        User <span className="text-destructive">*</span>
      </Label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2 rounded-xl border bg-background/50 text-sm transition-colors",
            error ? "border-destructive focus-visible:ring-destructive" : "border-border/60 hover:border-primary/50",
            "focus:outline-none focus:ring-2 focus:ring-primary/20"
          )}
        >
          {selectedUser ? (
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium">
                {getInitials(selectedUser.full_name || selectedUser.email)}
              </div>
              <div className="text-left">
                <p className="text-sm font-medium">{selectedUser.full_name || 'Unknown'}</p>
                <p className="text-xs text-muted-foreground">{selectedUser.email}</p>
              </div>
            </div>
          ) : (
            <span className="text-muted-foreground">Select a user...</span>
          )}
          <ChevronDown className={cn(
            "h-4 w-4 text-muted-foreground transition-transform",
            isOpen && "rotate-180"
          )} />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-xl shadow-lg z-10 max-h-64 overflow-hidden">
            <div className="p-2 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-8 text-sm bg-background/50 border-border/60"
                  autoFocus
                />
              </div>
            </div>
            <div className="overflow-y-auto max-h-48">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => {
                      onSelect(user.id);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-muted transition-colors",
                      selectedId === user.id && "bg-primary/5"
                    )}
                  >
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium flex-shrink-0">
                      {getInitials(user.full_name || user.email)}
                    </div>
                    <div className="text-left truncate">
                      <p className="text-sm font-medium truncate">{user.full_name || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    {selectedId === user.id && (
                      <CheckCircle2 className="h-4 w-4 text-primary ml-auto flex-shrink-0" />
                    )}
                  </button>
                ))
              ) : (
                <div className="px-3 py-4 text-center text-sm text-muted-foreground">
                  No users found
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-destructive flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      )}
    </div>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function CreateEnrollmentPage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    user_id: '',
    course_id: '',
    status: 'active',
    progress: 0,
    payment_status: 'paid',
    amount_paid: 0,
    currency: 'USD',
    expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    notes: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch courses and users
  useEffect(() => {
    const fetchData = async () => {
      if (!isAdmin) return;

      setIsLoading(true);

      try {
        // Fetch courses
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('id, title, slug, price_amount, price_type, currency, level, category, is_published, enrolled_count')
          .eq('is_published', true)
          .order('title');

        if (coursesError) throw coursesError;
        setCourses(coursesData || []);

        // Fetch users (profiles)
        const { data: usersData, error: usersError } = await supabase
          .from('profiles')
          .select('id, full_name, email, avatar_url')
          .order('full_name');

        if (usersError) throw usersError;
        setUsers(usersData || []);

      } catch (error: any) {
        console.error('Error fetching data:', error);
        addError('Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [isAdmin, supabase, addError]);

  // ============================================
  // HANDLE FORM CHANGES
  // ============================================

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSelectChange = (name: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }

    // Update selected course
    if (name === 'course_id') {
      const course = courses.find(c => c.id === value);
      setSelectedCourse(course || null);
      if (course) {
        setFormData(prev => ({
          ...prev,
          amount_paid: course.price_amount,
          currency: course.currency || 'USD',
        }));
      }
    }

    // Update selected user
    if (name === 'user_id') {
      const user = users.find(u => u.id === value);
      setSelectedUser(user || null);
    }
  };

  const handleProgressPreset = (value: number) => {
    setFormData(prev => ({ ...prev, progress: value }));
  };

  // ============================================
  // VALIDATE FORM
  // ============================================

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.user_id) newErrors.user_id = 'Please select a user';
    if (!formData.course_id) newErrors.course_id = 'Please select a course';
    if (!formData.expires_at) newErrors.expires_at = 'Expiry date is required';

    const expiryDate = new Date(formData.expires_at);
    if (expiryDate <= new Date()) {
      newErrors.expires_at = 'Expiry date must be in the future';
    }

    if (formData.payment_status === 'paid' && formData.amount_paid <= 0) {
      newErrors.amount_paid = 'Amount must be greater than 0 for paid status';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============================================
  // CHECK EXISTING ENROLLMENT
  // ============================================

  const checkExistingEnrollment = async (): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('academy_enrollments')
        .select('id, status')
        .eq('user_id', formData.user_id)
        .eq('course_id', formData.course_id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        addError(`This user is already enrolled in this course (Status: ${data.status})`);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error checking enrollment:', error);
      return false;
    }
  };

  // ============================================
  // SUBMIT FORM
  // ============================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Check for existing enrollment
    const canProceed = await checkExistingEnrollment();
    if (!canProceed) return;

    setShowConfirmDialog(true);
  };

  const confirmSubmit = async () => {
    setShowConfirmDialog(false);
    setIsSubmitting(true);

    try {
      const enrollmentData = {
        user_id: formData.user_id,
        course_id: formData.course_id,
        status: formData.status,
        progress: formData.progress,
        payment_status: formData.payment_status,
        amount_paid: formData.amount_paid,
        expires_at: new Date(formData.expires_at).toISOString(),
        enrolled_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        notes: formData.notes || null,
      };

      const { error } = await supabase
        .from('academy_enrollments')
        .insert(enrollmentData);

      if (error) throw error;

      // Update course enrolled count
      const { data: courseData } = await supabase
        .from('academy_courses')
        .select('enrolled_count')
        .eq('id', formData.course_id)
        .single();

      if (courseData) {
        await supabase
          .from('academy_courses')
          .update({
            enrolled_count: (courseData.enrolled_count || 0) + 1,
            updated_at: new Date().toISOString()
          })
          .eq('id', formData.course_id);
      }

      // Log user activity
      await supabase
        .from('user_activity')
        .insert({
          user_id: formData.user_id,
          action_type: 'enrollment_created',
          entity_type: 'course',
          entity_id: formData.course_id,
          metadata: {
            enrollment_status: formData.status,
            payment_status: formData.payment_status,
            admin_id: user?.id,
          },
          created_at: new Date().toISOString(),
        });

      addSuccess('Enrollment created successfully!');
      router.push('/admin/academy/enrollments');

    } catch (error: any) {
      console.error('Error creating enrollment:', error);
      addError(error.message || 'Failed to create enrollment');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // GET EXPIRY DATE DEFAULT
  // ============================================

  const getDefaultExpiry = () => {
    const date = new Date();
    date.setDate(date.getDate() + 90);
    return date.toISOString().slice(0, 16);
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-12 w-full" />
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
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/academy/enrollments"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Enrollments
          </Link>
        </div>

        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Create Enrollment
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Enroll a user in a course manually. All fields marked with * are required.
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-3 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Available Courses</p>
              <p className="text-lg font-bold">{courses.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-3 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <Users className="h-4 w-4 text-emerald-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Available Users</p>
              <p className="text-lg font-bold">{users.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-3 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center">
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Default Duration</p>
              <p className="text-lg font-bold">90 Days</p>
            </div>
          </div>
        </Card>
        <Card className="p-3 bg-background/60 backdrop-blur-xl border border-border/50">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-purple-500/10 flex items-center justify-center">
              <Zap className="h-4 w-4 text-purple-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <p className="text-lg font-bold text-emerald-500">Active</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Form */}
      <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* User & Course Selection */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              User & Course
            </h2>
            <Separator />

            <div className="grid md:grid-cols-2 gap-6">
              {/* User Selection */}
              <UserSearch
                users={users}
                selectedId={formData.user_id}
                onSelect={(id) => handleSelectChange('user_id', id)}
                error={errors.user_id}
              />

              {/* Course Selection */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  Course <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.course_id}
                  onValueChange={(value) => handleSelectChange('course_id', value)}
                >
                  <SelectTrigger className={cn(
                    "h-11",
                    errors.course_id && 'border-destructive focus-visible:ring-destructive'
                  )}>
                    <SelectValue placeholder="Select a course..." />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        <div className="flex items-center justify-between w-full">
                          <span className="truncate">{course.title}</span>
                          <Badge variant="outline" className="ml-2 flex-shrink-0 text-xs">
                            {course.price_type === 'free' ? 'Free' : formatCurrency(course.price_amount, course.currency)}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.course_id && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.course_id}
                  </p>
                )}
              </div>
            </div>

            {/* Selected Course Preview */}
            {selectedCourse && (
              <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{selectedCourse.title}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-xs">
                        {selectedCourse.level}
                      </Badge>
                      <span>•</span>
                      <span>{selectedCourse.category}</span>
                      <span>•</span>
                      <span>{selectedCourse.enrolled_count || 0} enrolled</span>
                    </div>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                    {selectedCourse.price_type === 'free' ? 'Free' : formatCurrency(selectedCourse.price_amount, selectedCourse.currency)}
                  </Badge>
                </div>
              </div>
            )}
          </div>

          {/* Enrollment Details */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              Enrollment Details
            </h2>
            <Separator />

            <div className="grid md:grid-cols-2 gap-6">
              {/* Status */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => handleSelectChange('status', value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      return (
                        <SelectItem key={option.value} value={option.value}>
                          <span className="flex items-center gap-2">
                            <Icon className={cn("h-4 w-4", option.color)} />
                            {option.label}
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Payment Status */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold">Payment Status</Label>
                <Select
                  value={formData.payment_status}
                  onValueChange={(value) => handleSelectChange('payment_status', value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_STATUS_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      return (
                        <SelectItem key={option.value} value={option.value}>
                          <span className="flex items-center gap-2">
                            <Icon className={cn("h-4 w-4", option.color)} />
                            {option.label}
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold">Progress (%)</Label>
                  <Badge variant="outline" className="text-xs">
                    {formData.progress}%
                  </Badge>
                </div>
                <Input
                  type="number"
                  name="progress"
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={handleChange}
                  className="h-11"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {PROGRESS_PRESETS.map((value) => (
                    <Button
                      key={value}
                      type="button"
                      variant={formData.progress === value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleProgressPreset(value)}
                      className="h-7 text-xs"
                    >
                      {value}%
                    </Button>
                  ))}
                </div>
              </div>

              {/* Amount Paid */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  Amount Paid <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    name="amount_paid"
                    step="0.01"
                    min="0"
                    value={formData.amount_paid}
                    onChange={handleChange}
                    className={cn(
                      "pl-9 h-11",
                      errors.amount_paid && 'border-destructive focus-visible:ring-destructive'
                    )}
                  />
                </div>
                {errors.amount_paid && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.amount_paid}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Auto-filled from course price, but can be overridden
                </p>
              </div>
            </div>
          </div>

          {/* Expiry & Notes */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Expiry & Notes
            </h2>
            <Separator />

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  Expiry Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  type="datetime-local"
                  name="expires_at"
                  value={formData.expires_at}
                  onChange={handleChange}
                  className={cn(
                    'h-11',
                    errors.expires_at && 'border-destructive focus-visible:ring-destructive'
                  )}
                />
                {errors.expires_at && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.expires_at}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Default is 90 days from enrollment. Click to change.
                </p>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">Notes (optional)</Label>
                <Input
                  name="notes"
                  placeholder="Add internal notes about this enrollment..."
                  value={formData.notes || ''}
                  onChange={handleChange}
                  className="h-11"
                />
              </div>
            </div>
          </div>

          {/* Preview & Submit */}
          <div className="space-y-4">
            <Separator />
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/admin/academy/enrollments')}
                className="gap-2"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="gap-2 shadow-lg shadow-primary/20"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Create Enrollment
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              Confirm Enrollment
            </AlertDialogTitle>
            <AlertDialogDescription>
              Please review the enrollment details before confirming.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-3 py-4">
            <div className="flex justify-between items-center p-2 bg-muted/20 rounded-lg">
              <span className="text-sm text-muted-foreground">User</span>
              <span className="text-sm font-medium">{selectedUser?.full_name || 'Unknown'}</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-muted/20 rounded-lg">
              <span className="text-sm text-muted-foreground">Course</span>
              <span className="text-sm font-medium">{selectedCourse?.title || 'Unknown'}</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-muted/20 rounded-lg">
              <span className="text-sm text-muted-foreground">Status</span>
              <Badge>{formData.status}</Badge>
            </div>
            <div className="flex justify-between items-center p-2 bg-muted/20 rounded-lg">
              <span className="text-sm text-muted-foreground">Payment</span>
              <span className="text-sm font-medium">{formData.payment_status} - {formatCurrency(formData.amount_paid, formData.currency)}</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-muted/20 rounded-lg">
              <span className="text-sm text-muted-foreground">Expires</span>
              <span className="text-sm font-medium">{new Date(formData.expires_at).toLocaleDateString()}</span>
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSubmit}
              disabled={isSubmitting}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Confirm & Create'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}