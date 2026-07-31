'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface Course {
  id: string;
  title: string;
  price_amount: number;
}

interface User {
  id: string;
  full_name: string;
  email: string;
}

interface FormData {
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'dropped';
  progress: number;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid: number;
  expires_at: string;
}

// =============================================
// COMPONENT
// =============================================

export default function CreateEnrollmentPage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    user_id: '',
    course_id: '',
    status: 'active',
    progress: 0,
    payment_status: 'paid',
    amount_paid: 29.00,
    expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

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
          .select('id, title, price_amount')
          .eq('is_published', true)
          .order('title');

        if (coursesError) throw coursesError;
        setCourses(coursesData || []);

        // Fetch users (profiles)
        const { data: usersData, error: usersError } = await supabase
          .from('profiles')
          .select('id, full_name, email')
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    // Auto-set amount when course changes
    if (name === 'course_id') {
      const selectedCourse = courses.find(c => c.id === value);
      if (selectedCourse) {
        setFormData(prev => ({ ...prev, amount_paid: selectedCourse.price_amount }));
      }
    }
  };

  // ============================================
  // VALIDATE FORM
  // ============================================

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.user_id) newErrors.user_id = 'Please select a user';
    if (!formData.course_id) newErrors.course_id = 'Please select a course';
    if (!formData.expires_at) newErrors.expires_at = 'Expiry date is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============================================
  // SUBMIT FORM
  // ============================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Check if user is already enrolled
      const { data: existing } = await supabase
        .from('academy_enrollments')
        .select('id')
        .eq('user_id', formData.user_id)
        .eq('course_id', formData.course_id)
        .single();

      if (existing) {
        addError('This user is already enrolled in this course');
        setIsSubmitting(false);
        return;
      }

      const { error } = await supabase
        .from('academy_enrollments')
        .insert({
          user_id: formData.user_id,
          course_id: formData.course_id,
          status: formData.status,
          progress: formData.progress,
          payment_status: formData.payment_status,
          amount_paid: formData.amount_paid,
          expires_at: new Date(formData.expires_at).toISOString(),
          enrolled_at: new Date().toISOString(),
        });

      if (error) throw error;

      addSuccess('Enrollment created successfully!');
      router.push('/admin/academy/enrollments');

    } catch (error: any) {
      console.error('Error creating enrollment:', error);
      addError('Failed to create enrollment');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-24 w-full" />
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/academy/enrollments"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2 group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Enrollments
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Create Enrollment</h1>
          <p className="text-muted-foreground text-sm">
            Enroll a user in a course manually
          </p>
        </div>
      </div>

      {/* Form */}
      <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* User */}
            <div className="space-y-2">
              <Label htmlFor="user_id" className="text-sm font-semibold">
                User <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.user_id}
                onValueChange={(value) => handleSelectChange('user_id', value)}
              >
                <SelectTrigger className={cn(errors.user_id && 'border-destructive')}>
                  <SelectValue placeholder="Select a user..." />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.full_name || user.email} ({user.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.user_id && (
                <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.user_id}
                </p>
              )}
            </div>

            {/* Course */}
            <div className="space-y-2">
              <Label htmlFor="course_id" className="text-sm font-semibold">
                Course <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.course_id}
                onValueChange={(value) => handleSelectChange('course_id', value)}
              >
                <SelectTrigger className={cn(errors.course_id && 'border-destructive')}>
                  <SelectValue placeholder="Select a course..." />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title} (${course.price_amount})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.course_id && (
                <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.course_id}
                </p>
              )}
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status" className="text-sm font-semibold">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleSelectChange('status', value as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="dropped">Dropped</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Progress */}
            <div className="space-y-2">
              <Label htmlFor="progress" className="text-sm font-semibold">Progress (%)</Label>
              <Input
                type="number"
                name="progress"
                min="0"
                max="100"
                value={formData.progress}
                onChange={handleChange}
                className="h-10"
              />
            </div>

            {/* Payment Status */}
            <div className="space-y-2">
              <Label htmlFor="payment_status" className="text-sm font-semibold">Payment Status</Label>
              <Select
                value={formData.payment_status}
                onValueChange={(value) => handleSelectChange('payment_status', value as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Amount Paid */}
            <div className="space-y-2">
              <Label htmlFor="amount_paid" className="text-sm font-semibold">Amount Paid ($)</Label>
              <Input
                type="number"
                name="amount_paid"
                step="0.01"
                value={formData.amount_paid}
                onChange={handleChange}
                className="h-10"
              />
            </div>

            {/* Expiry Date */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="expires_at" className="text-sm font-semibold">
                Expiry Date <span className="text-destructive">*</span>
              </Label>
              <Input
                type="datetime-local"
                name="expires_at"
                value={formData.expires_at}
                onChange={handleChange}
                className={cn('h-10', errors.expires_at && 'border-destructive')}
              />
              <p className="text-xs text-muted-foreground">
                Default is 3 months from enrollment (90 days)
              </p>
              {errors.expires_at && (
                <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.expires_at}
                </p>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin/academy/enrollments')}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-2">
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
        </form>
      </Card>
    </div>
  );
}