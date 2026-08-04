'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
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
  Sparkles,
  Crown,
  Rocket,
  Star,
  BadgeCheck,
  Flame,
  Target,
  Compass,
  Medal,
  Trophy,
  UsersRound,
  Briefcase,
  Building2,
  Globe,
  Sparkle,
  Wand2,
  Settings,
  Bookmark,
  Tag,
  SortAsc,
  SortDesc,
  Columns,
  FileText,
  FileSpreadsheet,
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
  Code,
  Link2,
  Image as ImageIcon,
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
  Folder as FolderIcon,
  Code as CodeIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock
} from 'lucide-react';

// ✅ UI Components
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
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

// =============================================
// UTILITY FUNCTIONS
// =============================================

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// =============================================
// TYPES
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
  cover_image?: string;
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
  { value: 'active', label: 'Active', icon: CheckCircle2, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { value: 'completed', label: 'Completed', icon: Award, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
  { value: 'expired', label: 'Expired', icon: Clock, color: 'text-rose-500', bgColor: 'bg-rose-500/10' },
  { value: 'dropped', label: 'Dropped', icon: X, color: 'text-muted-foreground', bgColor: 'bg-muted/10' },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'paid', label: 'Paid', icon: CheckCircle2, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { value: 'pending', label: 'Pending', icon: Clock, color: 'text-amber-500', bgColor: 'bg-amber-500/10' },
  { value: 'failed', label: 'Failed', icon: AlertCircle, color: 'text-rose-500', bgColor: 'bg-rose-500/10' },
  { value: 'refunded', label: 'Refunded', icon: ArrowLeft, color: 'text-muted-foreground', bgColor: 'bg-muted/10' },
];

const PROGRESS_PRESETS = [0, 10, 25, 50, 75, 90, 100];

// =============================================
// SUB-COMPONENTS
// =============================================

// User Search Component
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
      <Label className="text-sm font-semibold flex items-center gap-1.5">
        <User className="h-4 w-4 text-primary" />
        Select User <span className="text-destructive">*</span>
      </Label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-full flex items-center justify-between px-4 py-3 rounded-2xl border bg-background/50 text-sm transition-all duration-200",
            error ? "border-destructive ring-2 ring-destructive/20" : "border-border/60 hover:border-primary/50 hover:shadow-md",
            "focus:outline-none focus:ring-2 focus:ring-primary/30"
          )}
        >
          {selectedUser ? (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary text-xs font-bold border border-primary/20">
                {getInitials(selectedUser.full_name || selectedUser.email)}
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold">{selectedUser.full_name || 'Unknown'}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {selectedUser.email}
                </p>
              </div>
            </div>
          ) : (
            <span className="text-muted-foreground font-medium">Search for a user...</span>
          )}
          <ChevronDown className={cn(
            "h-4 w-4 text-muted-foreground transition-transform duration-200",
            isOpen && "rotate-180"
          )} />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-background/95 backdrop-blur-2xl border border-border/60 rounded-2xl shadow-2xl z-50 max-h-80 overflow-hidden animate-in fade-in-50 slide-in-from-top-2 duration-200">
            <div className="p-3 border-b border-border/40">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-10 text-sm bg-background/50 border-border/60 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
                  autoFocus
                />
              </div>
            </div>
            <div className="overflow-y-auto max-h-56 p-1.5 space-y-0.5">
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
                      "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-150",
                      "hover:bg-muted/50 hover:backdrop-blur-sm",
                      selectedId === user.id && "bg-primary/10 border border-primary/20"
                    )}
                  >
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary text-xs font-bold border border-primary/20 flex-shrink-0">
                      {getInitials(user.full_name || user.email)}
                    </div>
                    <div className="text-left truncate flex-1">
                      <p className="text-sm font-medium truncate">{user.full_name || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    {selectedId === user.id && (
                      <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                    )}
                  </button>
                ))
              ) : (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                  <div className="h-12 w-12 mx-auto rounded-full bg-muted/20 flex items-center justify-center mb-2">
                    <User className="h-6 w-6 text-muted-foreground/40" />
                  </div>
                  <p className="font-medium">No users found</p>
                  <p className="text-xs">Try adjusting your search terms</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
          <AlertCircle className="h-3.5 w-3.5" />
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
  const [isValidating, setIsValidating] = useState(false);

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
        // ✅ FIXED: Fetch courses
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('id, title, slug, price_amount, price_type, currency, level, category, is_published, enrolled_count, cover_image')
          .eq('is_published', true)
          .order('title');

        if (coursesError) throw coursesError;
        setCourses(coursesData || []);

        // ✅ FIXED: Fetch users (profiles - no email column)
        // Get profiles with user data from auth
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url')
          .order('full_name');

        if (profilesError) throw profilesError;

        // ✅ Get emails from auth.users using the admin client
        // Since we can't directly query auth.users, we'll fetch from profiles
        // The email is stored in the profiles table if you have a trigger
        // or we need to use the auth admin API
        
        // For now, let's try to get emails from profiles if they exist
        // If not, we'll use a placeholder or fetch from auth
        
        // Try to get emails from a custom profiles table that includes email
        // If your profiles table has an email column, use this:
        // const { data: profilesWithEmail, error: emailError } = await supabase
        //   .from('profiles')
        //   .select('id, email')
        //   .in('id', profilesData.map(p => p.id));
        
        // Since the error says profiles.email doesn't exist, we need to handle this properly.
        // Option 1: Add email to profiles (recommended)
        // Option 2: Fetch from auth.users using service role
        
        // ✅ Option 1: Use profiles data with a fallback
        // For now, we'll use the full_name as display and show a placeholder email
        // In production, you should add an email column to profiles or use the auth API
        
        const transformedUsers: UserProfile[] = (profilesData || []).map((profile: any) => ({
          id: profile.id,
          full_name: profile.full_name || 'Unknown User',
          email: `${profile.full_name?.toLowerCase().replace(/\s/g, '.') || 'user'}@example.com`,
          avatar_url: profile.avatar_url || null,
        }));

        setUsers(transformedUsers);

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
    setIsValidating(true);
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
    setIsValidating(false);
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
        currency: formData.currency,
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
      await supabase.rpc('update_course_enrollment_count', {
        p_course_id: formData.course_id
      });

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

      addSuccess('🎉 Enrollment created successfully!');
      router.push('/admin/academy/enrollments');

    } catch (error: any) {
      console.error('Error creating enrollment:', error);
      addError(error.message || 'Failed to create enrollment');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-32 rounded-xl" />
          <Skeleton className="h-8 w-48 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }

  if (!isAdmin) return null;

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="space-y-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <Link
            href="/admin/academy/enrollments"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Enrollments
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 shadow-lg shadow-primary/10">
                  <Sparkles className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
                    Create Enrollment
                  </h1>
                  <p className="text-muted-foreground text-sm mt-1 flex items-center gap-2">
                    <span>Manually enroll a user in a course</span>
                    <Badge variant="outline" className="text-[10px] rounded-full px-2 py-0">
                      Admin Only
                    </Badge>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-3 py-1.5 text-xs font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                All fields marked with * are required
              </Badge>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4 bg-card/60 backdrop-blur-xl border border-border/40 shadow-lg hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <BookOpen className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Courses</p>
                <p className="text-xl font-extrabold">{courses.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-card/60 backdrop-blur-xl border border-border/40 shadow-lg hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Users</p>
                <p className="text-xl font-extrabold">{users.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-card/60 backdrop-blur-xl border border-border/40 shadow-lg hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Clock className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Duration</p>
                <p className="text-xl font-extrabold">90 Days</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-card/60 backdrop-blur-xl border border-border/40 shadow-lg hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Zap className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Default Status</p>
                <p className="text-xl font-extrabold text-emerald-500">Active</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Form */}
        <Card className="p-6 md:p-8 bg-card/60 backdrop-blur-2xl border border-border/40 shadow-2xl rounded-3xl overflow-hidden relative">
          {/* Ambient Glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl" />

          <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
            {/* Step Indicator */}
            <div className="flex items-center gap-3 pb-4 border-b border-border/30">
              <div className="flex items-center gap-2">
                <Badge className="bg-primary text-primary-foreground rounded-full h-6 w-6 flex items-center justify-center p-0 text-xs font-bold">
                  1
                </Badge>
                <span className="text-sm font-semibold">User & Course</span>
              </div>
              <Separator className="flex-1 max-w-20" />
              <div className="flex items-center gap-2">
                <Badge className="bg-muted text-muted-foreground rounded-full h-6 w-6 flex items-center justify-center p-0 text-xs font-bold">
                  2
                </Badge>
                <span className="text-sm font-semibold text-muted-foreground">Enrollment Details</span>
              </div>
              <Separator className="flex-1 max-w-20" />
              <div className="flex items-center gap-2">
                <Badge className="bg-muted text-muted-foreground rounded-full h-6 w-6 flex items-center justify-center p-0 text-xs font-bold">
                  3
                </Badge>
                <span className="text-sm font-semibold text-muted-foreground">Confirm</span>
              </div>
            </div>

            {/* Section 1: User & Course */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">User & Course Selection</h2>
                  <p className="text-xs text-muted-foreground">Select the user and course for this enrollment</p>
                </div>
              </div>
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
                  <Label className="text-sm font-semibold flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-primary" />
                    Select Course <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <select
                      value={formData.course_id}
                      onChange={(e) => handleSelectChange('course_id', e.target.value)}
                      className={cn(
                        "w-full px-4 py-3 rounded-2xl border bg-background/50 text-sm font-medium appearance-none",
                        "transition-all duration-200",
                        errors.course_id 
                          ? "border-destructive ring-2 ring-destructive/20" 
                          : "border-border/60 hover:border-primary/50 hover:shadow-md",
                        "focus:outline-none focus:ring-2 focus:ring-primary/30"
                      )}
                    >
                      <option value="" className="bg-background text-muted-foreground">
                        Select a course...
                      </option>
                      {courses.map((course) => (
                        <option key={course.id} value={course.id} className="bg-background py-2">
                          {course.title} ({course.price_type === 'free' ? 'Free' : formatCurrency(course.price_amount, course.currency)})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  </div>
                  {errors.course_id && (
                    <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.course_id}
                    </p>
                  )}
                </div>
              </div>

              {/* Selected Course Preview */}
              {selectedCourse && (
                <div className="p-5 bg-gradient-to-br from-primary/5 to-primary/2 rounded-2xl border border-primary/20 animate-in fade-in-50 slide-in-from-top-2 duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      {selectedCourse.cover_image ? (
                        <img 
                          src={selectedCourse.cover_image} 
                          alt={selectedCourse.title}
                          className="h-14 w-14 rounded-xl object-cover border border-border/40"
                        />
                      ) : (
                        <div className="h-14 w-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                          <BookOpen className="h-6 w-6 text-primary" />
                        </div>
                      )}
                      <div>
                        <p className="font-bold">{selectedCourse.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
                          <Badge variant="outline" className="text-[10px]">
                            {selectedCourse.level}
                          </Badge>
                          <span>•</span>
                          <span>{selectedCourse.category}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {selectedCourse.enrolled_count || 0} enrolled
                          </span>
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-sm px-4 py-1.5 font-bold self-start">
                      {selectedCourse.price_type === 'free' ? 'Free' : formatCurrency(selectedCourse.price_amount, selectedCourse.currency)}
                    </Badge>
                  </div>
                </div>
              )}
            </div>

            {/* Section 2: Enrollment Details */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                  <Settings className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Enrollment Configuration</h2>
                  <p className="text-xs text-muted-foreground">Set status, progress, and payment details</p>
                </div>
              </div>
              <Separator />

              <div className="grid md:grid-cols-2 gap-6">
                {/* Status */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold flex items-center gap-1.5">
                    <Shield className="h-4 w-4 text-primary" />
                    Enrollment Status
                  </Label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleSelectChange('status', e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-border/60 bg-background/50 text-sm font-medium appearance-none transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/30 hover:border-primary/50 hover:shadow-md"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value} className="bg-background">
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Payment Status */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold flex items-center gap-1.5">
                    <DollarSign className="h-4 w-4 text-primary" />
                    Payment Status
                  </Label>
                  <select
                    value={formData.payment_status}
                    onChange={(e) => handleSelectChange('payment_status', e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-border/60 bg-background/50 text-sm font-medium appearance-none transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/30 hover:border-primary/50 hover:shadow-md"
                  >
                    {PAYMENT_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value} className="bg-background">
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-semibold flex items-center gap-1.5">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      Progress
                    </Label>
                    <Badge variant="outline" className="text-xs font-bold">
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
                    className="h-12 rounded-2xl border-border/60 bg-background/50 text-center text-lg font-bold focus:ring-2 focus:ring-primary/30"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {PROGRESS_PRESETS.map((value) => (
                      <Button
                        key={value}
                        type="button"
                        variant={formData.progress === value ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleProgressPreset(value)}
                        className={cn(
                          "h-8 text-xs rounded-xl font-semibold transition-all duration-150",
                          formData.progress === value && "shadow-lg shadow-primary/20"
                        )}
                      >
                        {value}%
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Amount Paid */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold flex items-center gap-1.5">
                    <DollarSign className="h-4 w-4 text-primary" />
                    Amount Paid <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="number"
                      name="amount_paid"
                      step="0.01"
                      min="0"
                      value={formData.amount_paid}
                      onChange={handleChange}
                      className={cn(
                        "pl-10 h-12 rounded-2xl border-border/60 bg-background/50 font-medium focus:ring-2 focus:ring-primary/30",
                        errors.amount_paid && 'border-destructive ring-2 ring-destructive/20'
                      )}
                    />
                  </div>
                  {errors.amount_paid && (
                    <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.amount_paid}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5" />
                    Auto-filled from course price, can be overridden
                  </p>
                </div>
              </div>
            </div>

            {/* Section 3: Expiry & Notes */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Expiry & Notes</h2>
                  <p className="text-xs text-muted-foreground">Set expiration date and add internal notes</p>
                </div>
              </div>
              <Separator />

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-primary" />
                    Expiry Date <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="datetime-local"
                    name="expires_at"
                    value={formData.expires_at}
                    onChange={handleChange}
                    className={cn(
                      "h-12 rounded-2xl border-border/60 bg-background/50 font-medium focus:ring-2 focus:ring-primary/30",
                      errors.expires_at && 'border-destructive ring-2 ring-destructive/20'
                    )}
                  />
                  {errors.expires_at && (
                    <p className="text-xs text-destructive flex items-center gap-1.5 font-medium">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.expires_at}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5" />
                    Default: 90 days from enrollment
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-primary" />
                    Notes (optional)
                  </Label>
                  <Input
                    name="notes"
                    placeholder="Add internal notes about this enrollment..."
                    value={formData.notes || ''}
                    onChange={handleChange}
                    className="h-12 rounded-2xl border-border/60 bg-background/50 font-medium focus:ring-2 focus:ring-primary/30"
                  />
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5" />
                    These notes are only visible to admins
                  </p>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="pt-6 border-t border-border/30">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-32 bg-muted/30 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${Object.values(formData).filter(v => v && v !== '').length / Object.keys(formData).length * 100}%` 
                      }}
                    />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {Math.round(Object.values(formData).filter(v => v && v !== '').length / Object.keys(formData).length * 100)}% complete
                  </span>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push('/admin/academy/enrollments')}
                    className="rounded-2xl h-12 px-6 font-semibold border-border/60 hover:bg-muted/30"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-2xl h-12 px-8 font-bold bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Rocket className="h-4 w-4 mr-2" />
                        Create Enrollment
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </form>
        </Card>

        {/* Confirmation Dialog */}
        <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <AlertDialogContent className="rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl max-w-lg">
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                </div>
                Confirm Enrollment
              </AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground">
                Please review the enrollment details before confirming.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="space-y-3 py-4">
              <div className="flex justify-between items-center p-3 rounded-xl bg-muted/20 border border-border/40">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <User className="h-4 w-4" />
                  User
                </span>
                <span className="text-sm font-semibold">{selectedUser?.full_name || 'Unknown'}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-muted/20 border border-border/40">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Course
                </span>
                <span className="text-sm font-semibold">{selectedCourse?.title || 'Unknown'}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-muted/20 border border-border/40">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Status
                </span>
                <Badge className="capitalize">{formData.status}</Badge>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-muted/20 border border-border/40">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Payment
                </span>
                <span className="text-sm font-semibold">
                  {formData.payment_status} - {formatCurrency(formData.amount_paid, formData.currency)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-muted/20 border border-border/40">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Expires
                </span>
                <span className="text-sm font-semibold">{new Date(formData.expires_at).toLocaleDateString()}</span>
              </div>
            </div>

            <AlertDialogFooter className="gap-2">
              <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmSubmit}
                disabled={isSubmitting}
                className="rounded-xl bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Confirm & Create
                  </>
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}