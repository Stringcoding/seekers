'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  Award,
  Users,
  Star,
  CheckCircle2,
  Brain,
  Target,
  Clock,
  Calendar,
  TrendingUp,
  BarChart3,
  Trophy,
  Medal,
  Gem,
  Diamond,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Sparkle,
  Wand2,
  Settings,
  Bookmark,
  Tag,
  SortAsc,
  SortDesc,
  Columns,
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
  Code as CodeIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Video,
  Music,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck as FileCheckIcon,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileArchive,
  FileKey,
  FileLock,
  Play,
  Eye,
  Info,
  AlertCircle,
  Sparkles,
  Crown,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Target as TargetIcon,
  Users as UsersIcon,
  Award as AwardIcon,
  DollarSign,
  Shield,
  CreditCard,
  ShoppingBag,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Mail,
  MessageSquare,
  Globe,
  MapPin,
  Phone,
  User,
  Settings as SettingsIcon,
  Bookmark as BookmarkIcon,
  Tag as TagIcon,
  SortAsc as SortAscIcon,
  SortDesc as SortDescIcon,
  Columns as ColumnsIcon,
  FileSpreadsheet as FileSpreadsheetIcon2,
  Printer as PrinterIcon,
  Send as SendIcon,
  Archive as ArchiveIcon,
  Undo2 as Undo2Icon,
  Redo2 as Redo2Icon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Maximize2 as Maximize2Icon,
  Minimize2 as Minimize2Icon,
  GripVertical as GripVerticalIcon,
  GripHorizontal as GripHorizontalIcon,
  AlignLeft as AlignLeftIcon,
  AlignCenter as AlignCenterIcon,
  AlignRight as AlignRightIcon,
  AlignJustify as AlignJustifyIcon,
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  Strikethrough as StrikethroughIcon,
  List as ListIcon2,
  ListOrdered as ListOrderedIcon,
  Quote as QuoteIcon,
  Code as CodeIcon2,
  Link as LinkIcon2,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  File as FileIcon,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  FolderPlus as FolderPlusIcon,
  FilePlus as FilePlusIcon,
  FileMinus as FileMinusIcon,
  FileCheck as FileCheckIcon2,
  FileX as FileXIcon,
  FileSearch as FileSearchIcon,
  FileText as FileTextIcon2,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  Pause,
  XCircle,
  Circle,
  FilterX,
  HelpCircle,
  X,
  AlertTriangle,
  Check,
  Copy,
  Share2,
  Download,
  Trash2,
  Edit,
  MoreVertical,
  MoreHorizontal,
  PlusCircle,
  MinusCircle,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  BarChart as BarChartIcon,
  PieChart,
  LineChart,
  Activity as ActivityIcon,
  Database,
  Cloud,
  Server,
  Cpu,
  Code,
  Terminal,
  GitBranch,
  GitCommit,
  GitPullRequest,
  ThumbsUp,
  ThumbsDown,
  Share,
  MoreHorizontal as MoreHorizontalIcon,
  MoreVertical as MoreVerticalIcon,
  ExternalLink as ExternalLinkIcon,
  RefreshCw as RefreshCwIcon,
  Search as SearchIcon,
  Filter as FilterIcon,
  Sliders,
  Menu,
  Home,
  LayoutDashboard,
  FolderTree,
  FileCode,
  FileJson,
  FileSpreadsheet as FileSpreadsheetIcon3,
  FileText as FileTextIcon3,
  FileVideo,
  FileAudio,
  FileImage,
  FileArchive as FileArchiveIcon2,
  FileKey as FileKeyIcon2,
  FileLock as FileLockIcon2,
  FileCheck as FileCheckIcon3,
  FileX as FileXIcon2,
  FileSearch as FileSearchIcon2,
  FileClock,
  FileUser,
  FileCheck2,
  FileX2,
  FilePlus2,
  FileMinus2,
  Shield as ShieldIcon,
  CreditCard as CreditCardIcon,
  ShoppingBag as ShoppingBagIcon,
  Loader2 as Loader2Icon,
  RefreshCw as RefreshCwIcon2,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ExternalLink as ExternalLinkIcon2,
  Mail as MailIcon2,
  MessageSquare as MessageSquareIcon2,
  Globe as GlobeIcon2,
  MapPin as MapPinIcon2,
  Phone as PhoneIcon2,
  User as UserIcon,
  Settings as SettingsIcon2,
  Bookmark as BookmarkIcon2,
  Tag as TagIcon2,
  SortAsc as SortAscIcon2,
  SortDesc as SortDescIcon2,
  Columns as ColumnsIcon2,
  FileSpreadsheet as FileSpreadsheetIcon4,
  Printer as PrinterIcon2,
  Send as SendIcon2,
  Archive as ArchiveIcon2,
  Undo2 as Undo2Icon2,
  Redo2 as Redo2Icon2,
  ZoomIn as ZoomInIcon2,
  ZoomOut as ZoomOutIcon2,
  Maximize2 as Maximize2Icon2,
  Minimize2 as Minimize2Icon2,
  GripVertical as GripVerticalIcon2,
  GripHorizontal as GripHorizontalIcon2,
  AlignLeft as AlignLeftIcon2,
  AlignCenter as AlignCenterIcon2,
  AlignRight as AlignRightIcon2,
  AlignJustify as AlignJustifyIcon2,
  Bold as BoldIcon2,
  Italic as ItalicIcon2,
  Underline as UnderlineIcon2,
  Strikethrough as StrikethroughIcon2,
  List as ListIcon3,
  ListOrdered as ListOrderedIcon2,
  Quote as QuoteIcon2,
  Code as CodeIcon3,
  Link as LinkIcon3,
  Image as ImageIcon3,
  Video as VideoIcon2,
  Music as MusicIcon2,
  File as FileIcon2,
  Folder as FolderIcon2,
  FolderOpen as FolderOpenIcon2,
  FolderPlus as FolderPlusIcon2,
  FilePlus as FilePlusIcon2,
  FileMinus as FileMinusIcon2,
  FileCheck as FileCheckIcon4,
  FileX as FileXIcon3,
  FileSearch as FileSearchIcon3,
  FileText as FileTextIcon4,
  FileSpreadsheet as FileSpreadsheetIcon5,
  Image as ImageIcon4,
  Video as VideoIcon3,
  Music as MusicIcon3,
  FileArchive as FileArchiveIcon3,
  FileKey as FileKeyIcon3,
  FileLock as FileLockIcon3,
  Eye as EyeIcon,
  Lock,
} from 'lucide-react';

import {
  FaGithub,
  FaLinkedin,
  FaTwitter,
  FaYoutube,
  FaInstagram,
  FaFacebook,
} from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface Course {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  thumbnail_url: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  is_free: boolean;
  is_featured: boolean;
  estimated_duration: number;
  lessons_count: number;
  enrolled_count: number;
  rating: number;
  price: number;
  currency: string;
}

interface Enrollment {
  id: string;
  course_id: string;
  status: 'active' | 'completed' | 'paused' | 'dropped' | 'expired';
  progress: number;
  current_lesson_id: string | null;
  enrolled_at: string;
  completed_at: string | null;
  expires_at: string | null;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid: number;
}

interface CourseProgress {
  course_id: string;
  total_lessons: number;
  completed_lessons: number;
  progress: number;
  status: string;
}

interface Assessment {
  id: string;
  title: string;
  slug: string;
  assessment_type: 'practice' | 'course' | 'professional' | 'certification';
  passing_percentage: number;
  is_paid: boolean;
  price: number;
  currency: string;
}

interface AssessmentAttempt {
  id: string;
  exam_id: string;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded';
  result?: {
    percentage: number;
    passed: boolean;
  };
  payment_status?: string;
}

interface Credential {
  id: string;
  credential_number: string;
  title: string;
  issued_at: string;
  status: 'active' | 'revoked' | 'expired';
}

interface Skill {
  id: string;
  name: string;
  score: number;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  verification_status: 'unverified' | 'verified' | 'certified';
}

interface Purchase {
  id: string;
  product_id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'disputed';
  created_at: string;
  product_type?: 'course' | 'exam' | 'subscription_plan' | 'bundle';
}

interface Subscription {
  id: string;
  subscription_plan_id: string;
  status: 'active' | 'cancelled' | 'expired' | 'past_due' | 'paused';
  started_at: string;
  expires_at: string | null;
  assessments_used_this_month: number;
  assessments_limit: number;
  plan_name?: string;
}

interface Stats {
  total_courses: number;
  total_enrollments: number;
  active_enrollments: number;
  completed_courses: number;
  total_credentials: number;
  total_assessments: number;
  passed_assessments: number;
  avg_score: number;
  total_practice_sessions: number;
  avg_practice_score: number;
  total_spent: number;
  total_purchases: number;
  has_active_subscription: boolean;
  subscription_status: string | null;
  subscription_attempts_remaining: number;
  subscription_attempts_limit: number;
}

// =============================================
// CONSTANTS
// =============================================

const DIFFICULTY_CONFIG = {
  beginner: { label: 'Beginner', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  intermediate: { label: 'Intermediate', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  advanced: { label: 'Advanced', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

const SKILL_LEVELS = {
  beginner: { label: 'Beginner', emoji: '🌱', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  intermediate: { label: 'Intermediate', emoji: '🌿', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  advanced: { label: 'Advanced', emoji: '🚀', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  expert: { label: 'Expert', emoji: '🏆', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
};

const SUBSCRIPTION_STATUS_CONFIG = {
  active: { label: 'Active', icon: CheckCircle2, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  cancelled: { label: 'Cancelled', icon: X, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  expired: { label: 'Expired', icon: Clock, color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  past_due: { label: 'Past Due', icon: AlertCircle, color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  paused: { label: 'Paused', icon: Pause, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
};

const PAYMENT_STATUS_CONFIG = {
  paid: { label: 'Paid', icon: CheckCircle2, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  pending: { label: 'Pending', icon: Clock, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  failed: { label: 'Failed', icon: XCircle, color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  refunded: { label: 'Refunded', icon: TrendingUp, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
};

const COLOR_CLASSES: Record<string, string> = {
  primary: 'bg-primary/5 text-primary border-primary/20',
  emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
  amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
  blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
  purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  indigo: 'bg-indigo-500/5 text-indigo-500 border-indigo-500/20',
  rose: 'bg-rose-500/5 text-rose-500 border-rose-500/20',
};

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getDaysRemaining = (dateString: string | null) => {
  if (!dateString) return null;
  const diff = Math.ceil((new Date(dateString).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
};

// =============================================
// MAIN COMPONENT
// =============================================

function AcademyDashboardContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  // State
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courseProgress, setCourseProgress] = useState<CourseProgress[]>([]);
  const [courseDetails, setCourseDetails] = useState<Record<string, Course>>({});
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [assessmentAttempts, setAssessmentAttempts] = useState<AssessmentAttempt[]>([]);
  const [assessments, setAssessments] = useState<Record<string, Assessment>>({});
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'skills' | 'credentials'>('overview');
  const [showPurchaseHistory, setShowPurchaseHistory] = useState(false);

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchDashboardData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      // 1. Fetch enrollments
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('academy_course_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .order('enrolled_at', { ascending: false });

      if (enrollmentsError) throw enrollmentsError;
      if (!isMounted.current) return;
      setEnrollments(enrollmentsData || []);

      // 2. Fetch course details for enrolled courses
      const courseIds = (enrollmentsData || []).map(e => e.course_id);
      if (courseIds.length > 0) {
        const { data: coursesData, error: coursesError } = await supabase
          .from('academy_courses')
          .select('*')
          .in('id', courseIds);

        if (!coursesError && coursesData && isMounted.current) {
          const courseMap: Record<string, Course> = {};
          coursesData.forEach((c: any) => {
            courseMap[c.id] = c;
          });
          setCourseDetails(courseMap);
        }
      }

      // 3. Fetch course progress
      if (courseIds.length > 0) {
        const { data: progressData, error: progressError } = await supabase
          .from('academy_lesson_progress')
          .select('lesson_id, is_completed')
          .eq('user_id', user.id);

        if (!progressError && progressData && isMounted.current) {
          const progressMap: Record<string, { total: number; completed: number }> = {};
          
          const { data: lessonsData } = await supabase
            .from('academy_lessons')
            .select('id, module_id')
            .in('module_id', 
              (await supabase
                .from('academy_modules')
                .select('id')
                .in('course_id', courseIds)
              ).data?.map(m => m.id) || []
            );

          if (lessonsData) {
            lessonsData.forEach((lesson: any) => {
              const moduleId = lesson.module_id;
              const courseId = courseIds.find(cid => 
                (enrollmentsData || []).some(e => e.course_id === cid)
              );
              if (courseId) {
                if (!progressMap[courseId]) {
                  progressMap[courseId] = { total: 0, completed: 0 };
                }
                progressMap[courseId].total++;
              }
            });
          }

          (progressData || []).forEach((p: any) => {
            if (p.is_completed) {
              courseIds.forEach(cid => {
                if (!progressMap[cid]) {
                  progressMap[cid] = { total: 0, completed: 0 };
                }
                progressMap[cid].completed++;
              });
            }
          });

          const progressList: CourseProgress[] = courseIds.map(cid => {
            const p = progressMap[cid] || { total: 0, completed: 0 };
            return {
              course_id: cid,
              total_lessons: p.total,
              completed_lessons: p.completed,
              progress: p.total > 0 ? Math.round((p.completed / p.total) * 100) : 0,
              status: enrollmentsData?.find(e => e.course_id === cid)?.status || 'active',
            };
          });
          setCourseProgress(progressList);
        }
      }

      // 4. Fetch credentials
      const { data: credentialsData, error: credentialsError } = await supabase
        .from('academy_credentials')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('issued_at', { ascending: false });

      if (!credentialsError && credentialsData && isMounted.current) {
        setCredentials(credentialsData);
      }

      // 5. Fetch skills
      const { data: skillsData, error: skillsError } = await supabase
        .from('academy_user_skills')
        .select(`
          *,
          academy_skills!skill_id (
            name
          )
        `)
        .eq('user_id', user.id)
        .order('score', { ascending: false });

      if (!skillsError && skillsData && isMounted.current) {
        const formattedSkills = skillsData.map((s: any) => ({
          id: s.id,
          name: s.academy_skills?.name || 'Unknown Skill',
          score: s.score,
          level: s.level || 'beginner',
          verification_status: s.verification_status || 'unverified',
        }));
        setSkills(formattedSkills);
      }

      // 6. Fetch assessment attempts
      const { data: attemptsData, error: attemptsError } = await supabase
        .from('academy_exam_attempts')
        .select(`
          *,
          academy_assessment_results!left (
            percentage,
            passed
          )
        `)
        .eq('user_id', user.id)
        .order('started_at', { ascending: false });

      if (!attemptsError && attemptsData && isMounted.current) {
        const formattedAttempts = attemptsData.map((a: any) => ({
          ...a,
          result: a.academy_assessment_results || undefined,
        }));
        setAssessmentAttempts(formattedAttempts);

        const examIds = attemptsData.map(a => a.exam_id).filter((id, i, arr) => arr.indexOf(id) === i);
        if (examIds.length > 0) {
          const { data: examsData } = await supabase
            .from('academy_exams')
            .select('id, title, slug, assessment_type, passing_percentage, is_paid, price, currency')
            .in('id', examIds);

          if (examsData && isMounted.current) {
            const examMap: Record<string, Assessment> = {};
            examsData.forEach((e: any) => {
              examMap[e.id] = e;
            });
            setAssessments(examMap);
          }
        }
      }

      // 7. Fetch purchases
      const { data: purchasesData, error: purchasesError } = await supabase
        .from('academy_purchases')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!purchasesError && purchasesData && isMounted.current) {
        setPurchases(purchasesData);
      }

      // 8. Fetch subscription
      const { data: subscriptionData, error: subscriptionError } = await supabase
        .from('academy_subscriptions')
        .select(`
          *,
          academy_subscription_plans!subscription_plan_id (
            name
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();

      if (!subscriptionError && subscriptionData && isMounted.current) {
        setSubscription({
          ...subscriptionData,
          plan_name: subscriptionData.academy_subscription_plans?.name || 'Premium Plan',
        });
      }

      // 9. Calculate stats
      const totalEnrollments = enrollmentsData?.length || 0;
      const activeEnrollments = enrollmentsData?.filter(e => e.status === 'active').length || 0;
      const completedCourses = enrollmentsData?.filter(e => e.status === 'completed').length || 0;

      const totalCredentials = credentialsData?.length || 0;

      const totalAssessments = attemptsData?.length || 0;
      const passedAssessments = attemptsData?.filter(a => a.academy_assessment_results?.passed).length || 0;
      
      const scores = attemptsData
        ?.filter(a => a.academy_assessment_results)
        .map(a => a.academy_assessment_results?.percentage || 0) || [];
      const avgScore = scores.length > 0 
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) 
        : 0;

      const totalSpent = purchasesData?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;

      if (isMounted.current) {
        setStats({
          total_courses: courseIds.length,
          total_enrollments: totalEnrollments,
          active_enrollments: activeEnrollments,
          completed_courses: completedCourses,
          total_credentials: totalCredentials,
          total_assessments: totalAssessments,
          passed_assessments: passedAssessments,
          avg_score: avgScore,
          total_practice_sessions: 0,
          avg_practice_score: 0,
          total_spent: totalSpent,
          total_purchases: purchasesData?.length || 0,
          has_active_subscription: !!subscriptionData,
          subscription_status: subscriptionData?.status || null,
          subscription_attempts_remaining: subscriptionData 
            ? (subscriptionData.assessments_limit - subscriptionData.assessments_used_this_month) 
            : 0,
          subscription_attempts_limit: subscriptionData?.assessments_limit || 0,
        });
      }

    } catch (error: any) {
      console.error('Error fetching dashboard:', error);
      addError('Failed to load dashboard data');
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [user, supabase, addError]);

  // ============================================
  // EFFECT - Proper React 19 pattern with mounted flag
  // ============================================

  useEffect(() => {
    if (!user) return;

    let isEffectMounted = true;

    const loadData = async () => {
      if (!isEffectMounted) return;
      await fetchDashboardData();
    };

    void loadData();

    return () => {
      isEffectMounted = false;
    };
  }, [user, fetchDashboardData]);

  // ============================================
  // HELPERS
  // ============================================

  const getCourseProgress = (courseId: string) => {
    return courseProgress.find(p => p.course_id === courseId);
  };

  const getEnrollment = (courseId: string) => {
    return enrollments.find(e => e.course_id === courseId);
  };

  const getDaysRemainingForCourse = (courseId: string) => {
    const enrollment = getEnrollment(courseId);
    if (!enrollment?.expires_at) return null;
    return getDaysRemaining(enrollment.expires_at);
  };

  const getDifficultyConfig = (difficulty: string) => {
    return DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
  };

  const getSkillLevelConfig = (level: string) => {
    return SKILL_LEVELS[level as keyof typeof SKILL_LEVELS] || SKILL_LEVELS.beginner;
  };

  const getPaymentStatusConfig = (status: string) => {
    return PAYMENT_STATUS_CONFIG[status as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG.pending;
  };

  const getSubscriptionStatusConfig = (status: string | null) => {
    if (!status) return { label: 'None', icon: XCircle, color: 'bg-muted/10 text-muted-foreground border-border/20' };
    return SUBSCRIPTION_STATUS_CONFIG[status as keyof typeof SUBSCRIPTION_STATUS_CONFIG] || SUBSCRIPTION_STATUS_CONFIG.expired;
  };

  const isCoursePaid = (course: Course) => {
    return !course.is_free && course.price > 0;
  };

  const hasUserPaidForCourse = (courseId: string): boolean => {
    const purchase = purchases.find(p => p.product_id === courseId);
    return purchase !== undefined && purchase.status === 'completed';
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  const subscriptionStatusConfig = getSubscriptionStatusConfig(stats?.subscription_status || null);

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
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">My Academy</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Track your learning progress, skills, and achievements
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/academy/courses">
                <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                  <BookOpen className="h-4 w-4" />
                  Browse Courses
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats with Payment Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            <StatCard
              label="Active Courses"
              value={stats.active_enrollments}
              icon={BookOpen}
              color="primary"
            />
            <StatCard
              label="Completed"
              value={stats.completed_courses}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Certificates"
              value={stats.total_credentials}
              icon={Award}
              color="amber"
            />
            <StatCard
              label="Assessments"
              value={stats.total_assessments}
              icon={Target}
              color="blue"
            />
            <StatCard
              label="Pass Rate"
              value={stats.total_assessments > 0 ? `${Math.round((stats.passed_assessments / stats.total_assessments) * 100)}%` : 'N/A'}
              icon={TrendingUp}
              color="purple"
            />
            <StatCard
              label="Avg Score"
              value={stats.avg_score > 0 ? `${stats.avg_score}%` : 'N/A'}
              icon={Star}
              color="amber"
            />
            <StatCard
              label="Purchases"
              value={stats.total_purchases}
              icon={ShoppingBag}
              color="indigo"
            />
            <StatCard
              label="Total Spent"
              value={formatCurrency(stats.total_spent)}
              icon={CreditCard}
              color="rose"
            />
          </div>

          {/* Subscription Status */}
          {stats.has_active_subscription && (
            <Card className="mt-4 p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center", subscriptionStatusConfig.color)}>
                    <subscriptionStatusConfig.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">Subscription: {subscription?.plan_name || 'Premium'}</h4>
                      <Badge className={subscriptionStatusConfig.color}>
                        {subscriptionStatusConfig.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {stats.subscription_attempts_remaining > 0 ? (
                        <>Assessments remaining: <span className="font-medium text-foreground">{stats.subscription_attempts_remaining} / {stats.subscription_attempts_limit}</span></>
                      ) : (
                        <span className="text-amber-500">No assessments remaining this month</span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {subscription?.expires_at && (
                    <span className="text-xs text-muted-foreground">
                      Renews: {formatDate(subscription.expires_at)}
                    </span>
                  )}
                  <Button variant="outline" size="sm" className="rounded-xl">
                    Manage
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* No Subscription - Upgrade CTA */}
          {!stats.has_active_subscription && stats.total_purchases > 0 && (
            <Card className="mt-4 p-4 bg-linear-to-r from-primary/5 to-primary/10 border-primary/20 rounded-2xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    <Crown className="h-5 w-5 text-amber-500" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Upgrade to Premium</h4>
                    <p className="text-xs text-muted-foreground">
                      Get unlimited assessments and exclusive content
                    </p>
                  </div>
                </div>
                <Link href="/academy/subscriptions">
                  <Button size="sm" className="rounded-xl gap-2 bg-linear-to-r from-amber-500 to-orange-500">
                    <Crown className="h-4 w-4" />
                    Subscribe Now
                  </Button>
                </Link>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
          <TabsList className="w-full justify-start bg-muted/20 p-1 rounded-xl border border-border/30 mb-6">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-background">
              <LayoutGrid className="h-4 w-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="courses" className="rounded-lg data-[state=active]:bg-background">
              <BookOpen className="h-4 w-4 mr-2" />
              My Courses
              <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] bg-muted/50">
                {enrollments.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="skills" className="rounded-lg data-[state=active]:bg-background">
              <Brain className="h-4 w-4 mr-2" />
              Skills
              <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] bg-muted/50">
                {skills.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="credentials" className="rounded-lg data-[state=active]:bg-background">
              <Award className="h-4 w-4 mr-2" />
              Credentials
              <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] bg-muted/50">
                {credentials.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Courses */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">Recent Courses</h3>
                  <Link href="/dashboard/academy/courses" className="text-sm text-primary hover:underline">
                    View all →
                  </Link>
                </div>
                {enrollments.slice(0, 3).map((enrollment) => {
                  const course = courseDetails[enrollment.course_id];
                  if (!course) return null;
                  const progress = getCourseProgress(enrollment.course_id);
                  const daysLeft = getDaysRemainingForCourse(enrollment.course_id);
                  const difficulty = getDifficultyConfig(course.difficulty);
                  const isPaid = isCoursePaid(course);
                  const hasPaid = hasUserPaidForCourse(course.id);
                  const needsPayment = isPaid && !hasPaid && enrollment.payment_status !== 'paid';

                  return (
                    <RecentCourseCard
                      key={enrollment.id}
                      course={course}
                      enrollment={enrollment}
                      progress={progress}
                      daysLeft={daysLeft}
                      difficulty={difficulty}
                      isPaid={isPaid}
                      hasPaid={hasPaid}
                      needsPayment={needsPayment}
                    />
                  );
                })}
                {enrollments.length === 0 && (
                  <EmptyState
                    title="No courses yet"
                    description="Start your learning journey by enrolling in a course"
                    actionLabel="Browse Courses"
                    actionHref="/academy/courses"
                  />
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Recent Credentials */}
                {credentials.length > 0 && (
                  <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                    <h4 className="font-medium text-sm mb-3">Recent Credentials</h4>
                    <div className="space-y-2">
                      {credentials.slice(0, 3).map((cred) => (
                        <Link key={cred.id} href={`/academy/certificates/${cred.id}`}>
                          <div className="flex items-center gap-3 p-2 hover:bg-muted/20 rounded-xl transition-colors">
                            <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center text-sm">
                              🏆
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{cred.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(cred.issued_at)}
                              </p>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                    <Link href="/dashboard/academy/credentials" className="text-xs text-primary hover:underline mt-2 block">
                      View all credentials →
                    </Link>
                  </Card>
                )}

                {/* Purchase History Summary */}
                {purchases.length > 0 && (
                  <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                    <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      Purchase History
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total purchases</span>
                        <span className="font-medium">{purchases.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total spent</span>
                        <span className="font-medium text-amber-500">
                          {formatCurrency(stats?.total_spent || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Last purchase</span>
                        <span className="font-medium text-xs">
                          {purchases.length > 0 ? formatDate(purchases[0].created_at) : 'N/A'}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-2 text-xs"
                      onClick={() => setShowPurchaseHistory(true)}
                    >
                      View all purchases →
                    </Button>
                  </Card>
                )}

                {/* Quick Stats */}
                <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
                  <h4 className="font-medium text-sm mb-3">Quick Stats</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Courses enrolled</span>
                      <span className="font-medium">{enrollments.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Completed courses</span>
                      <span className="font-medium text-emerald-500">
                        {enrollments.filter(e => e.status === 'completed').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Assessments taken</span>
                      <span className="font-medium">{assessmentAttempts.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Certificates earned</span>
                      <span className="font-medium text-amber-500">{credentials.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Skills verified</span>
                      <span className="font-medium text-purple-500">
                        {skills.filter(s => s.verification_status === 'verified' || s.verification_status === 'certified').length}
                      </span>
                    </div>
                    <Separator className="my-1" />
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total spent</span>
                      <span className="font-medium text-amber-500">
                        {formatCurrency(stats?.total_spent || 0)}
                      </span>
                    </div>
                    {stats?.has_active_subscription && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subscription</span>
                        <span className="font-medium text-emerald-500">Active ✅</span>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {enrollments.map((enrollment) => {
                const course = courseDetails[enrollment.course_id];
                if (!course) return null;
                const progress = getCourseProgress(enrollment.course_id);
                const daysLeft = getDaysRemainingForCourse(enrollment.course_id);
                const difficulty = getDifficultyConfig(course.difficulty);
                const isPaid = isCoursePaid(course);
                const hasPaid = hasUserPaidForCourse(course.id);
                const needsPayment = isPaid && !hasPaid && enrollment.payment_status !== 'paid';

                return (
                  <DashboardCourseCard
                    key={enrollment.id}
                    course={course}
                    enrollment={enrollment}
                    progress={progress}
                    daysLeft={daysLeft}
                    difficulty={difficulty}
                    isPaid={isPaid}
                    hasPaid={hasPaid}
                    needsPayment={needsPayment}
                  />
                );
              })}
              {enrollments.length === 0 && (
                <div className="col-span-full">
                  <EmptyState
                    title="No courses yet"
                    description="Start your learning journey by enrolling in a course"
                    actionLabel="Browse Courses"
                    actionHref="/academy/courses"
                  />
                </div>
              )}
            </div>
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills">
            {skills.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {skills.map((skill) => {
                  const level = getSkillLevelConfig(skill.level);
                  return (
                    <SkillCard key={skill.id} skill={skill} level={level} />
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No skills yet"
                description="Complete assessments to build your skill profile"
                actionLabel="Browse Assessments"
                actionHref="/academy/assessments"
              />
            )}
          </TabsContent>

          {/* Credentials Tab */}
          <TabsContent value="credentials">
            {credentials.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {credentials.map((cred) => (
                  <CredentialCard key={cred.id} credential={cred} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No credentials yet"
                description="Complete and pass assessments to earn certificates"
                actionLabel="Browse Assessments"
                actionHref="/academy/assessments"
              />
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Purchase History Dialog */}
      <Dialog open={showPurchaseHistory} onOpenChange={setShowPurchaseHistory}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <CreditCard className="h-5 w-5 text-primary" />
              Purchase History
            </DialogTitle>
            <DialogDescription>
              All your academy purchases and transactions
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {purchases.length > 0 ? (
              purchases.map((purchase) => {
                const statusConfig = getPaymentStatusConfig(purchase.status);
                return (
                  <div
                    key={purchase.id}
                    className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border/30"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center", statusConfig.color)}>
                        <statusConfig.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          {purchase.product_type || 'Product'} Purchase
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(purchase.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-amber-500">
                        {formatCurrency(purchase.amount, purchase.currency)}
                      </p>
                      <Badge className={statusConfig.color}>
                        {statusConfig.label}
                      </Badge>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <ShoppingBag className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
                <p>No purchases yet</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPurchaseHistory(false)} className="rounded-xl">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}

function StatCard({ label, value, icon: Icon, color }: StatCardProps) {
  const colorClass = COLOR_CLASSES[color] || COLOR_CLASSES.primary;

  return (
    <Card className="p-3 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-2">
        <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", colorClass)}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0">
          <p className="text-lg font-bold truncate">{value}</p>
          <p className="text-[8px] text-muted-foreground uppercase tracking-wider truncate">{label}</p>
        </div>
      </div>
    </Card>
  );
}

interface RecentCourseCardProps {
  course: Course;
  enrollment: Enrollment;
  progress?: CourseProgress;
  daysLeft: number | null;
  difficulty: { label: string; emoji: string; color: string };
  isPaid: boolean;
  hasPaid: boolean;
  needsPayment: boolean;
}

function RecentCourseCard({ course, enrollment, progress, daysLeft, difficulty, isPaid, hasPaid, needsPayment }: RecentCourseCardProps) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-lg bg-linear-to-br from-primary/10 to-primary/5 flex items-center justify-center text-2xl shrink-0 overflow-hidden">
          {course.thumbnail_url ? (
            <Image
              src={course.thumbnail_url}
              alt={course.title}
              className="h-full w-full rounded-lg object-cover"
              width={48}
              height={48}
              unoptimized
            />
          ) : (
            '📚'
          )}
        </div>
        <div className="flex-1 min-w-0">
          <Link href={`/academy/courses/${course.slug}`}>
            <h4 className="font-medium hover:text-primary transition-colors truncate">
              {course.title}
            </h4>
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
            <Badge className={cn('text-[10px] font-medium border-0', difficulty.color)}>
              {difficulty.emoji} {difficulty.label}
            </Badge>
            <span>•</span>
            <span>{course.estimated_duration || 0} min</span>
            <span>•</span>
            <span>{enrollment.status === 'completed' ? '✅ Completed' : `${progress?.progress || 0}% complete`}</span>
            {isPaid && !needsPayment && (
              <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                ✅ Paid
              </Badge>
            )}
            {needsPayment && (
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px] animate-pulse">
                <Lock className="h-3 w-3 mr-1" />
                Payment Required
              </Badge>
            )}
          </div>
        </div>
        <Link href={`/academy/courses/${course.slug}/learn`}>
          <Button variant="ghost" size="sm" className="rounded-xl" disabled={needsPayment}>
            {needsPayment ? 'Unlock' : enrollment.status === 'completed' ? 'Review' : 'Continue'}
            <ArrowUpRight className="h-3 w-3 ml-1" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}

interface DashboardCourseCardProps {
  course: Course;
  enrollment: Enrollment;
  progress?: CourseProgress;
  daysLeft: number | null;
  difficulty: { label: string; emoji: string; color: string };
  isPaid: boolean;
  hasPaid: boolean;
  needsPayment: boolean;
}

function DashboardCourseCard({ course, enrollment, progress, daysLeft, difficulty, isPaid, hasPaid, needsPayment }: DashboardCourseCardProps) {
  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="relative h-32 bg-linear-to-br from-primary/10 to-primary/5">
        {course.thumbnail_url ? (
          <Image
            src={course.thumbnail_url}
            alt={course.title}
            className="w-full h-full object-cover"
            width={400}
            height={128}
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">📚</div>
        )}
        {enrollment.status === 'completed' && (
          <Badge className="absolute top-2 right-2 bg-linear-to-r from-emerald-500 to-emerald-600 text-white border-0">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        )}
        {needsPayment && (
          <Badge className="absolute top-2 right-2 bg-linear-to-r from-amber-500 to-orange-500 text-white border-0 animate-pulse">
            <Lock className="h-3 w-3 mr-1" />
            Premium
          </Badge>
        )}
        {daysLeft !== null && daysLeft <= 7 && daysLeft > 0 && enrollment.status !== 'completed' && !needsPayment && (
          <Badge className="absolute bottom-2 right-2 bg-linear-to-r from-amber-500 to-red-500 text-white border-0 text-[10px] animate-pulse">
            <Clock className="h-3 w-3 mr-1" />
            {daysLeft} days left
          </Badge>
        )}
        <div className="absolute bottom-2 left-2">
          <Badge className={cn('text-[10px] font-medium border-0', difficulty.color)}>
            {difficulty.emoji} {difficulty.label}
          </Badge>
        </div>
        {isPaid && !needsPayment && (
          <Badge className="absolute top-2 left-2 bg-emerald-500/90 text-white border-0 text-[10px]">
            ✅ Paid
          </Badge>
        )}
      </div>
      <div className="p-4">
        <Link href={`/academy/courses/${course.slug}`}>
          <h4 className="font-medium hover:text-primary transition-colors line-clamp-1">
            {course.title}
          </h4>
        </Link>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
          {course.short_description || 'No description'}
        </p>
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{needsPayment ? '🔒 Locked' : `${progress?.progress || 0}%`}</span>
          </div>
          <Progress value={needsPayment ? 0 : progress?.progress || 0} className="h-1.5 bg-muted/30" />
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <BookOpen className="h-3 w-3" />
            <span>{progress?.completed_lessons || 0}/{progress?.total_lessons || 0} lessons</span>
          </div>
          {needsPayment ? (
            <Button size="sm" className="h-8 rounded-xl text-xs bg-linear-to-r from-amber-500 to-orange-500">
              <Lock className="h-3 w-3 mr-1" />
              Unlock
            </Button>
          ) : (
            <Link href={`/academy/courses/${course.slug}/learn`}>
              <Button variant="ghost" size="sm" className="h-8 rounded-xl text-xs">
                {enrollment.status === 'completed' ? 'Review' : 'Continue'}
                <ArrowUpRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}

interface SkillCardProps {
  skill: Skill;
  level: { label: string; emoji: string; color: string };
}

function SkillCard({ skill, level }: SkillCardProps) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-medium">{skill.name}</h4>
            {skill.verification_status === 'certified' && (
              <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 text-[10px]">
                🎓 Certified
              </Badge>
            )}
            {skill.verification_status === 'verified' && (
              <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                ✅ Verified
              </Badge>
            )}
          </div>
          <Badge className={cn('text-[10px] font-medium border-0 mt-1', level.color)}>
            {level.emoji} {level.label}
          </Badge>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold">{skill.score}%</p>
        </div>
      </div>
      <div className="mt-2">
        <Progress value={skill.score} className="h-1.5 bg-muted/30" />
      </div>
    </Card>
  );
}

interface CredentialCardProps {
  credential: Credential;
}

function CredentialCard({ credential }: CredentialCardProps) {
  return (
    <Link href={`/academy/certificates/${credential.id}`}>
      <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all hover:shadow-lg cursor-pointer">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center text-xl shrink-0">
            🏆
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium truncate">{credential.title}</h4>
            <p className="text-xs text-muted-foreground font-mono">
              {credential.credential_number}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              Issued: {formatDate(credential.issued_at)}
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground shrink-0" />
        </div>
      </Card>
    </Link>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
}

function EmptyState({ title, description, actionLabel, actionHref }: EmptyStateProps) {
  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <BookOpen className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground max-w-sm">{description}</p>
        </div>
        <Link href={actionHref}>
          <Button className="rounded-xl gap-2">
            <Plus className="h-4 w-4" />
            {actionLabel}
          </Button>
        </Link>
      </div>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mt-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <Skeleton className="h-10 w-full rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2 space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-2xl" />
              ))}
            </div>
            <div className="space-y-4">
              <Skeleton className="h-40 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AcademyDashboardPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Academy dashboard error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AcademyDashboardContent />
    </ErrorBoundary>
  );
}