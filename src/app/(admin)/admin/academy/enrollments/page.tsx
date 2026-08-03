'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  Mail,
  DollarSign,
  Filter,
  ArrowLeft,
  Eye,
  Download,
  Filter as FilterIcon,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Award,
  BookOpen,
  GraduationCap,
  ExternalLink,
  Copy,
  Check,
  AlertTriangle,
  Shield,
  Zap,
  Layers,
  Info,
  HelpCircle,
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
  RefreshCw as RefreshIcon,
  ArrowUp,
  ArrowDown,
  SortAsc,
  SortDesc,
  Columns,
  PanelLeftClose,
  PanelLeftOpen,
  Maximize2,
  Minimize2,
  FileSpreadsheet,
  FileJson,
  Printer,
  Send,
  Archive,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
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
  FileText as FileTextIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
  FileJson as FileJsonIcon,
  FileCode,
  FileImage,
  FileVideo,
  FileAudio,
  FileArchive,
  FilePdf,
  FileWord,
  FilePowerpoint,
  FileExcel,
  FileKey,
  FileLock,
  FileUnlock,
  FileHeart,
  FileStar,
  FileClock,
  FileCheck2,
  FileX2,
  FileMinus2,
  FilePlus2,
  FileSearch2,
  FileText2,
  FileSpreadsheet2,
  FileJson2,
  FileCode2,
  FileImage2,
  FileVideo2,
  FileAudio2,
  FileArchive2,
  FilePdf2,
  FileWord2,
  FilePowerpoint2,
  FileExcel2,
  FileKey2,
  FileLock2,
  FileUnlock2,
  FileHeart2,
  FileStar2,
  FileClock2,
  FileCheck3,
  FileX3,
  FileMinus3,
  FilePlus3,
  FileSearch3,
  FileText3,
  FileSpreadsheet3,
  FileJson3,
  FileCode3,
  FileImage3,
  FileVideo3,
  FileAudio3,
  FileArchive3,
  FilePdf3,
  FileWord3,
  FilePowerpoint3,
  FileExcel3,
  FileKey3,
  FileLock3,
  FileUnlock3,
  FileHeart3,
  FileStar3,
  FileClock3
} from 'lucide-react';

// ✅ UI Components
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatDistanceToNow, format, formatCurrency } from 'date-fns';

// =============================================
// TYPES
// =============================================

interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'expired' | 'dropped';
  progress: number;
  enrolled_at: string;
  expires_at: string;
  completed_at: string | null;
  payment_id: string | null;
  amount_paid: number | null;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  // Joined fields
  full_name: string | null;
  email: string | null;
  course_title: string | null;
  course_slug: string | null;
  course_price: number | null;
}

interface EnrollmentStats {
  total: number;
  active: number;
  completed: number;
  expired: number;
  dropped: number;
  paid: number;
  pending: number;
  failed: number;
  refunded: number;
  totalRevenue: number;
  avgProgress: number;
  completionRate: number;
  activeUsers: number;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status', icon: Layers, color: 'text-muted-foreground' },
  { value: 'active', label: 'Active', icon: CheckCircle2, color: 'text-emerald-500' },
  { value: 'completed', label: 'Completed', icon: Award, color: 'text-blue-500' },
  { value: 'expired', label: 'Expired', icon: Clock, color: 'text-rose-500' },
  { value: 'dropped', label: 'Dropped', icon: X, color: 'text-muted-foreground' },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'all', label: 'All Payments', icon: DollarSign, color: 'text-muted-foreground' },
  { value: 'paid', label: 'Paid', icon: CheckCircle2, color: 'text-emerald-500' },
  { value: 'pending', label: 'Pending', icon: Clock, color: 'text-amber-500' },
  { value: 'failed', label: 'Failed', icon: AlertCircle, color: 'text-rose-500' },
  { value: 'refunded', label: 'Refunded', icon: ArrowLeft, color: 'text-muted-foreground' },
];

const ITEMS_PER_PAGE = 10;

// =============================================
// HELPER FUNCTIONS
// =============================================

const getStatusBadge = (status: string) => {
  const variants: Record<string, { className: string; label: string; icon: React.ReactNode }> = {
    active: {
      className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      label: 'Active',
      icon: <CheckCircle2 className="h-3 w-3 mr-1" />
    },
    completed: {
      className: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      label: 'Completed',
      icon: <Award className="h-3 w-3 mr-1" />
    },
    expired: {
      className: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
      label: 'Expired',
      icon: <Clock className="h-3 w-3 mr-1" />
    },
    dropped: {
      className: 'bg-muted/10 text-muted-foreground border-border/20',
      label: 'Dropped',
      icon: <X className="h-3 w-3 mr-1" />
    },
  };
  const variant = variants[status] || variants.dropped;
  return (
    <Badge className={cn("flex items-center rounded-full px-3 py-1 text-xs font-medium", variant.className)}>
      {variant.icon}
      {variant.label}
    </Badge>
  );
};

const getPaymentBadge = (status: string) => {
  const variants: Record<string, { className: string; label: string; icon: React.ReactNode }> = {
    paid: {
      className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      label: 'Paid',
      icon: <CheckCircle2 className="h-3 w-3 mr-1" />
    },
    pending: {
      className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      label: 'Pending',
      icon: <Clock className="h-3 w-3 mr-1" />
    },
    failed: {
      className: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
      label: 'Failed',
      icon: <AlertCircle className="h-3 w-3 mr-1" />
    },
    refunded: {
      className: 'bg-muted/10 text-muted-foreground border-border/20',
      label: 'Refunded',
      icon: <ArrowLeft className="h-3 w-3 mr-1" />
    },
  };
  const variant = variants[status] || variants.pending;
  return (
    <Badge className={cn("flex items-center rounded-full px-3 py-1 text-xs font-medium", variant.className)}>
      {variant.icon}
      {variant.label}
    </Badge>
  );
};

const getDaysRemaining = (expiresAt: string) => {
  const expiry = new Date(expiresAt);
  const now = new Date();
  const diff = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
};

const getTimeAgo = (dateString: string) => {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  } catch {
    return 'Unknown';
  }
};

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    active: 'bg-emerald-500',
    completed: 'bg-blue-500',
    expired: 'bg-rose-500',
    dropped: 'bg-muted-500',
  };
  return colors[status] || 'bg-muted-500';
};

// =============================================
// STATS CARD COMPONENT
// =============================================

interface StatsCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
  trend?: number;
  trendLabel?: string;
}

function StatsCard({ label, value, icon, color, subValue, trend, trendLabel }: StatsCardProps) {
  return (
    <Card className={cn(
      "p-6 bg-card/60 backdrop-blur-xl border border-border/40 transition-all duration-300",
      "hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 group",
      "relative overflow-hidden"
    )}>
      <div className="absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {label}
            </p>
            <p className="text-3xl font-extrabold mt-2 tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {typeof value === 'number' ? value.toLocaleString() : value}
            </p>
            {subValue && (
              <p className="text-xs text-muted-foreground mt-1 font-medium">{subValue}</p>
            )}
            {trend !== undefined && (
              <div className={cn(
                "flex items-center gap-1 text-xs mt-2 font-semibold",
                trend > 0 ? "text-emerald-500" : "text-rose-500"
              )}>
                {trend > 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                <span>{Math.abs(trend)}%</span>
                {trendLabel && <span className="text-muted-foreground font-normal">{trendLabel}</span>}
              </div>
            )}
          </div>
          <div className={cn(
            "h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-300",
            "bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20",
            "group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/20",
            color
          )}>
            {icon}
          </div>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// ENROLLMENT ROW COMPONENT
// =============================================

interface EnrollmentRowProps {
  enrollment: Enrollment;
  onEdit: (id: string) => void;
  onDelete: (enrollment: Enrollment) => void;
  onView: (enrollment: Enrollment) => void;
}

function EnrollmentRow({ enrollment, onEdit, onDelete, onView }: EnrollmentRowProps) {
  const daysRemaining = getDaysRemaining(enrollment.expires_at);
  const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 7;
  const isExpired = daysRemaining <= 0;

  return (
    <TableRow className="group hover:bg-muted/20 transition-colors duration-200">
      <TableCell className="py-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center flex-shrink-0 border border-primary/20 group-hover:scale-105 transition-transform">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="font-semibold text-sm">{enrollment.full_name || 'Unknown User'}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {enrollment.email || 'No email'}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="py-4">
        <div>
          <Link
            href={`/academy/${enrollment.course_slug}`}
            className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1.5 group/link"
            target="_blank"
          >
            <BookOpen className="h-3.5 w-3.5 text-muted-foreground/60 group-hover/link:text-primary transition-colors" />
            {enrollment.course_title || 'Unknown Course'}
            <ExternalLink className="h-3 w-3 text-muted-foreground/40" />
          </Link>
          {enrollment.course_price && (
            <div className="text-xs text-muted-foreground mt-0.5 font-medium">
              {formatCurrency(enrollment.course_price, 'USD')}
            </div>
          )}
        </div>
      </TableCell>
      <TableCell className="py-4">
        {getStatusBadge(enrollment.status)}
      </TableCell>
      <TableCell className="py-4">
        <div className="flex items-center gap-3 min-w-[120px]">
          <div className="flex-1 h-1.5 bg-muted/50 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                enrollment.progress >= 70 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' :
                  enrollment.progress >= 40 ? 'bg-gradient-to-r from-amber-500 to-amber-400' :
                    'bg-gradient-to-r from-rose-500 to-rose-400'
              )}
              style={{ width: `${enrollment.progress}%` }}
            />
          </div>
          <span className="text-xs font-bold w-10 text-right tabular-nums">
            {enrollment.progress}%
          </span>
        </div>
      </TableCell>
      <TableCell className="py-4">
        <div>
          {getPaymentBadge(enrollment.payment_status)}
          {enrollment.amount_paid && enrollment.amount_paid > 0 && (
            <div className="text-xs font-medium text-emerald-500 mt-0.5">
              {formatCurrency(enrollment.amount_paid, 'USD')}
            </div>
          )}
        </div>
      </TableCell>
      <TableCell className="py-4">
        <div>
          <div className="text-sm font-medium">
            {new Date(enrollment.expires_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </div>
          {enrollment.status === 'active' && (
            <div className="mt-0.5">
              {isExpired ? (
                <Badge variant="destructive" className="text-[10px] py-0 px-2 rounded-full">
                  Expired
                </Badge>
              ) : isExpiringSoon ? (
                <Badge className="text-[10px] py-0 px-2 rounded-full bg-rose-500/20 text-rose-500 border-rose-500/30">
                  {daysRemaining} days left
                </Badge>
              ) : (
                <Badge variant="outline" className="text-[10px] py-0 px-2 rounded-full">
                  {daysRemaining} days left
                </Badge>
              )}
            </div>
          )}
        </div>
      </TableCell>
      <TableCell className="py-4">
        <div>
          <div className="text-sm font-medium">
            {new Date(enrollment.enrolled_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric'
            })}
          </div>
          <div className="text-xs text-muted-foreground">
            {getTimeAgo(enrollment.enrolled_at)}
          </div>
          {enrollment.completed_at && (
            <div className="text-[10px] text-emerald-500 mt-0.5 font-medium">
              ✓ Completed {getTimeAgo(enrollment.completed_at)}
            </div>
          )}
        </div>
      </TableCell>
      <TableCell className="py-4">
        <div className="flex items-center justify-end gap-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
                  onClick={() => onView(enrollment)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">View details</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
                  onClick={() => onEdit(enrollment.id)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">Edit enrollment</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                  onClick={() => onDelete(enrollment)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">Delete enrollment</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </TableCell>
    </TableRow>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function AdminAcademyEnrollments() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [stats, setStats] = useState<EnrollmentStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [dateRange, setDateRange] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [enrollmentToDelete, setEnrollmentToDelete] = useState<Enrollment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'progress' | 'expiring'>('newest');

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // ✅ FIXED: FETCH ENROLLMENTS WITH CORRECT JOIN
  // ============================================

  const fetchEnrollments = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('academy_enrollments')
        .select(`
          *,
          profiles!academy_enrollments_user_id_fkey (
            full_name
          ),
          courses:course_id (
            title,
            slug,
            price_amount
          )
        `, { count: 'exact' });

      // Search
      if (searchQuery) {
        query = query.or(
          `profiles.full_name.ilike.%${searchQuery}%,` +
          `courses.title.ilike.%${searchQuery}%`
        );
      }

      // Status filter
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      // Payment filter
      if (paymentFilter !== 'all') {
        query = query.eq('payment_status', paymentFilter);
      }

      // Date range filter
      if (dateRange === 'today') {
        const today = new Date().toISOString().split('T')[0];
        query = query.gte('enrolled_at', today);
      } else if (dateRange === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        query = query.gte('enrolled_at', weekAgo.toISOString());
      } else if (dateRange === 'month') {
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        query = query.gte('enrolled_at', monthAgo.toISOString());
      }

      // Sorting
      switch (sortBy) {
        case 'newest':
          query = query.order('enrolled_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('enrolled_at', { ascending: true });
          break;
        case 'progress':
          query = query.order('progress', { ascending: false });
          break;
        case 'expiring':
          query = query.order('expires_at', { ascending: true });
          break;
        default:
          query = query.order('enrolled_at', { ascending: false });
      }

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      // ✅ FIXED: Transform data with email from auth
      const transformedEnrollments: Enrollment[] = await Promise.all(
        (data || []).map(async (item: any) => {
          // Get email from auth.users table
          let email = null;
          if (item.user_id) {
            const { data: userData } = await supabase
              .from('profiles')
              .select('email')
              .eq('id', item.user_id)
              .single();
            
            if (userData) {
              email = userData.email;
            }
          }

          return {
            ...item,
            full_name: item.profiles?.full_name || 'Unknown User',
            email: email || '',
            course_title: item.courses?.title || 'Unknown Course',
            course_slug: item.courses?.slug || '',
            course_price: item.courses?.price_amount || 0,
          };
        })
      );

      setEnrollments(transformedEnrollments);
      setTotalCount(count || 0);

      // Calculate stats
      const allData = data || [];
      const statsData: EnrollmentStats = {
        total: allData.length,
        active: allData.filter((e: any) => e.status === 'active').length,
        completed: allData.filter((e: any) => e.status === 'completed').length,
        expired: allData.filter((e: any) => e.status === 'expired').length,
        dropped: allData.filter((e: any) => e.status === 'dropped').length,
        paid: allData.filter((e: any) => e.payment_status === 'paid').length,
        pending: allData.filter((e: any) => e.payment_status === 'pending').length,
        failed: allData.filter((e: any) => e.payment_status === 'failed').length,
        refunded: allData.filter((e: any) => e.payment_status === 'refunded').length,
        totalRevenue: allData
          .filter((e: any) => e.payment_status === 'paid')
          .reduce((sum: number, e: any) => sum + (e.amount_paid || 0), 0),
        avgProgress: allData.length > 0
          ? Math.round(allData.reduce((sum: number, e: any) => sum + (e.progress || 0), 0) / allData.length)
          : 0,
        completionRate: allData.length > 0
          ? Math.round((allData.filter((e: any) => e.status === 'completed').length / allData.length) * 100)
          : 0,
        activeUsers: allData.filter((e: any) => e.status === 'active' || e.status === 'completed').length,
      };

      setStats(statsData);

    } catch (error: any) {
      console.error('Error fetching enrollments:', error);
      addError(error.message || 'Failed to load enrollments');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, searchQuery, statusFilter, paymentFilter, dateRange, sortBy, currentPage]);

  useEffect(() => {
    if (isAdmin) {
      fetchEnrollments();
    }
  }, [isAdmin, fetchEnrollments]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, paymentFilter, dateRange, sortBy]);

  // ============================================
  // DELETE ENROLLMENT
  // ============================================

  const handleDeleteEnrollment = async () => {
    if (!enrollmentToDelete) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_enrollments')
        .delete()
        .eq('id', enrollmentToDelete.id);

      if (error) throw error;

      addSuccess('Enrollment deleted successfully');
      setDeleteDialogOpen(false);
      setEnrollmentToDelete(null);
      fetchEnrollments();

    } catch (error: any) {
      console.error('Error deleting enrollment:', error);
      addError('Failed to delete enrollment');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // VIEW ENROLLMENT DETAILS
  // ============================================

  const viewEnrollment = (enrollment: Enrollment) => {
    setSelectedEnrollment(enrollment);
    setViewDialogOpen(true);
  };

  // ============================================
  // EXPORT DATA
  // ============================================

  const exportData = () => {
    const headers = ['User', 'Email', 'Course', 'Status', 'Progress', 'Payment', 'Amount', 'Enrolled', 'Expires'];
    const rows = enrollments.map(e => [
      e.full_name || 'Unknown',
      e.email || '',
      e.course_title || 'Unknown',
      e.status,
      `${e.progress}%`,
      e.payment_status,
      e.amount_paid ? `$${e.amount_paid.toFixed(2)}` : '$0.00',
      new Date(e.enrolled_at).toLocaleDateString(),
      new Date(e.expires_at).toLocaleDateString(),
    ]);

    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enrollments-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addSuccess('Enrollments exported successfully');
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-12 w-full rounded-2xl" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  // ============================================
  // MAIN RENDER - ENHANCED UI
  // ============================================

  return (
    <TooltipProvider>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* ============================================
            HEADER SECTION
        ============================================ */}
        <div className="flex flex-col gap-4">
          <Link
            href="/admin/academy"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Academy
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
                  <GraduationCap className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
                    Enrollments
                  </h1>
                  <p className="text-muted-foreground text-sm mt-1">
                    Manage all course enrollments • <span className="font-semibold text-foreground">{totalCount}</span> total enrollments
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsRefreshing(true);
                  fetchEnrollments();
                  addSuccess('Enrollments refreshed');
                }}
                disabled={isRefreshing}
                className="gap-2 rounded-xl h-10 px-4 bg-card/50 border-border/40 hover:bg-card hover:border-primary/30 transition-all"
              >
                {isRefreshing ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={exportData}
                className="gap-2 rounded-xl h-10 px-4 bg-card/50 border-border/40 hover:bg-card hover:border-primary/30 transition-all"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Link href="/admin/academy/enrollments/new">
                <Button className="gap-2 rounded-xl h-10 px-5 bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                  <Plus className="h-4 w-4" />
                  New Enrollment
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* ============================================
            STATS CARDS - ENHANCED
        ============================================ */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <StatsCard
              label="Total Enrollments"
              value={stats.total}
              icon={<Users className="h-5 w-5 text-blue-500" />}
              color=""
              subValue={`${stats.activeUsers} active users`}
            />
            <StatsCard
              label="Active"
              value={stats.active}
              icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
              color=""
              trend={stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}
              trendLabel="of total"
            />
            <StatsCard
              label="Completed"
              value={stats.completed}
              icon={<Award className="h-5 w-5 text-blue-500" />}
              color=""
              subValue={`${stats.completionRate}% rate`}
            />
            <StatsCard
              label="Revenue"
              value={`$${stats.totalRevenue.toLocaleString()}`}
              icon={<DollarSign className="h-5 w-5 text-emerald-500" />}
              color=""
              subValue={`${stats.paid} paid enrollments`}
            />
            <StatsCard
              label="Avg Progress"
              value={stats.avgProgress}
              icon={<TrendingUp className="h-5 w-5 text-amber-500" />}
              color=""
              subValue={`${stats.active} active learners`}
            />
            <StatsCard
              label="Expired"
              value={stats.expired}
              icon={<Clock className="h-5 w-5 text-rose-500" />}
              color=""
              subValue={`${stats.dropped} dropped`}
            />
          </div>
        )}

        {/* ============================================
            FILTERS SECTION - ENHANCED
        ============================================ */}
        <Card className="p-6 bg-card/60 backdrop-blur-xl border border-border/40 shadow-xl">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by user or course..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-11 h-11 rounded-xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex gap-2 flex-wrap">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-11 w-[140px] rounded-xl border-border/40 bg-background/50">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 bg-card/95 backdrop-blur-xl">
                    {STATUS_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      return (
                        <SelectItem key={option.value} value={option.value} className="rounded-lg cursor-pointer">
                          <span className="flex items-center gap-2">
                            <Icon className={cn("h-4 w-4", option.color)} />
                            {option.label}
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>

                <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                  <SelectTrigger className="h-11 w-[140px] rounded-xl border-border/40 bg-background/50">
                    <SelectValue placeholder="Payment" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 bg-card/95 backdrop-blur-xl">
                    {PAYMENT_STATUS_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      return (
                        <SelectItem key={option.value} value={option.value} className="rounded-lg cursor-pointer">
                          <span className="flex items-center gap-2">
                            <Icon className={cn("h-4 w-4", option.color)} />
                            {option.label}
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>

                <Select value={dateRange} onValueChange={(v: any) => setDateRange(v)}>
                  <SelectTrigger className="h-11 w-[140px] rounded-xl border-border/40 bg-background/50">
                    <SelectValue placeholder="Date" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 bg-card/95 backdrop-blur-xl">
                    <SelectItem value="all" className="rounded-lg cursor-pointer">All Time</SelectItem>
                    <SelectItem value="today" className="rounded-lg cursor-pointer">Today</SelectItem>
                    <SelectItem value="week" className="rounded-lg cursor-pointer">This Week</SelectItem>
                    <SelectItem value="month" className="rounded-lg cursor-pointer">This Month</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                  <SelectTrigger className="h-11 w-[140px] rounded-xl border-border/40 bg-background/50">
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40 bg-card/95 backdrop-blur-xl">
                    <SelectItem value="newest" className="rounded-lg cursor-pointer">Newest First</SelectItem>
                    <SelectItem value="oldest" className="rounded-lg cursor-pointer">Oldest First</SelectItem>
                    <SelectItem value="progress" className="rounded-lg cursor-pointer">Highest Progress</SelectItem>
                    <SelectItem value="expiring" className="rounded-lg cursor-pointer">Expiring Soon</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active Filters */}
            {(statusFilter !== 'all' || paymentFilter !== 'all' || dateRange !== 'all' || searchQuery) && (
              <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-border/30">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active filters:</span>
                {statusFilter !== 'all' && (
                  <Badge variant="secondary" className="text-xs gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    {STATUS_OPTIONS.find(s => s.value === statusFilter)?.label}
                    <button onClick={() => setStatusFilter('all')} className="hover:text-destructive transition-colors ml-0.5">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {paymentFilter !== 'all' && (
                  <Badge variant="secondary" className="text-xs gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    {PAYMENT_STATUS_OPTIONS.find(p => p.value === paymentFilter)?.label}
                    <button onClick={() => setPaymentFilter('all')} className="hover:text-destructive transition-colors ml-0.5">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {dateRange !== 'all' && (
                  <Badge variant="secondary" className="text-xs gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    {dateRange.charAt(0).toUpperCase() + dateRange.slice(1)}
                    <button onClick={() => setDateRange('all')} className="hover:text-destructive transition-colors ml-0.5">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {searchQuery && (
                  <Badge variant="secondary" className="text-xs gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    &quot;{searchQuery}&quot;
                    <button onClick={() => setSearchQuery('')} className="hover:text-destructive transition-colors ml-0.5">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setStatusFilter('all');
                    setPaymentFilter('all');
                    setDateRange('all');
                    setSearchQuery('');
                    setSortBy('newest');
                  }}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground hover:bg-primary/10 transition-all"
                >
                  Clear all
                </Button>
              </div>
            )}
          </div>
        </Card>

        {/* ============================================
            ENROLLMENTS TABLE - ENHANCED
        ============================================ */}
        <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border border-border/40 shadow-xl">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border/40 bg-muted/10 hover:bg-muted/10">
                  <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    User
                  </TableHead>
                  <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Course
                  </TableHead>
                  <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </TableHead>
                  <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Progress
                  </TableHead>
                  <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Payment
                  </TableHead>
                  <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Expires
                  </TableHead>
                  <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Enrolled
                  </TableHead>
                  <TableHead className="py-4 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrollments.length > 0 ? (
                  enrollments.map((enrollment) => (
                    <EnrollmentRow
                      key={enrollment.id}
                      enrollment={enrollment}
                      onEdit={(id) => router.push(`/admin/academy/enrollments/${id}/edit`)}
                      onDelete={(e) => {
                        setEnrollmentToDelete(e);
                        setDeleteDialogOpen(true);
                      }}
                      onView={viewEnrollment}
                    />
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="py-16 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center">
                          <GraduationCap className="h-8 w-8 text-muted-foreground/40" />
                        </div>
                        <div>
                          <p className="text-lg font-semibold">No enrollments found</p>
                          <p className="text-sm text-muted-foreground max-w-md mx-auto">
                            {searchQuery || statusFilter !== 'all' || paymentFilter !== 'all' || dateRange !== 'all'
                              ? 'Try adjusting your filters to see more results'
                              : 'Enrollments will appear here once students enroll in courses'}
                          </p>
                        </div>
                        {(searchQuery || statusFilter !== 'all' || paymentFilter !== 'all' || dateRange !== 'all') && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setStatusFilter('all');
                              setPaymentFilter('all');
                              setDateRange('all');
                              setSearchQuery('');
                            }}
                            className="rounded-xl"
                          >
                            Clear filters
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          
          <div className="px-6 py-4 border-t border-border/40 bg-muted/5">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Showing <span className="font-semibold text-foreground">{enrollments.length}</span> of{' '}
                <span className="font-semibold text-foreground">{totalCount}</span> enrollments
                {stats && (
                  <> • <span className="text-emerald-500 font-semibold">{stats.active} active</span></>
                )}
              </span>
              <span className="flex items-center gap-4">
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
                <Badge variant="outline" className="text-[10px] rounded-full px-2 py-0">
                  {enrollments.length > 0 ? 'Live' : 'No data'}
                </Badge>
              </span>
            </div>
          </div>
        </Card>

        {/* ============================================
            PAGINATION
        ============================================ */}
        {totalCount > ITEMS_PER_PAGE && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-card/40 backdrop-blur-xl rounded-2xl border border-border/40">
            <p className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
              {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} enrollments
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="gap-1 rounded-xl h-9"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => p + 1)}
                disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
                className="gap-1 rounded-xl h-9"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ============================================
            VIEW DETAILS DIALOG - ENHANCED
        ============================================ */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="sm:max-w-2xl bg-card/95 backdrop-blur-2xl border-border/40 rounded-3xl shadow-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-primary" />
                Enrollment Details
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Complete information about this enrollment
              </DialogDescription>
            </DialogHeader>
            
            {selectedEnrollment && (
              <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto px-1">
                {/* User & Course */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-2xl bg-muted/10 border border-border/40">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">User</p>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold">{selectedEnrollment.full_name || 'Unknown'}</p>
                        <p className="text-sm text-muted-foreground">{selectedEnrollment.email}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Course</p>
                    <Link
                      href={`/academy/${selectedEnrollment.course_slug}`}
                      className="font-semibold hover:text-primary transition-colors flex items-center gap-2 group"
                      target="_blank"
                    >
                      <BookOpen className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      {selectedEnrollment.course_title}
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/40" />
                    </Link>
                  </div>
                </div>

                <Separator />

                {/* Status & Progress */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</p>
                    <div>{getStatusBadge(selectedEnrollment.status)}</div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Progress</p>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-2 bg-muted/50 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-500',
                            selectedEnrollment.progress >= 70 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' :
                              selectedEnrollment.progress >= 40 ? 'bg-gradient-to-r from-amber-500 to-amber-400' :
                                'bg-gradient-to-r from-rose-500 to-rose-400'
                          )}
                          style={{ width: `${selectedEnrollment.progress}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold tabular-nums">{selectedEnrollment.progress}%</span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Payment */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Payment Status</p>
                    <div>{getPaymentBadge(selectedEnrollment.payment_status)}</div>
                    {selectedEnrollment.amount_paid && selectedEnrollment.amount_paid > 0 && (
                      <p className="text-sm font-bold text-emerald-500">
                        {formatCurrency(selectedEnrollment.amount_paid, 'USD')}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Payment ID</p>
                    <p className="text-sm font-mono text-xs bg-muted/20 px-3 py-1.5 rounded-lg border border-border/40 truncate">
                      {selectedEnrollment.payment_id || 'N/A'}
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Enrolled At</p>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      {new Date(selectedEnrollment.enrolled_at).toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground">{getTimeAgo(selectedEnrollment.enrolled_at)}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Expires At</p>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      {new Date(selectedEnrollment.expires_at).toLocaleString()}
                    </div>
                    {selectedEnrollment.status === 'active' && (
                      <p className={cn(
                        "text-xs font-semibold",
                        getDaysRemaining(selectedEnrollment.expires_at) <= 7 ? "text-rose-500" : "text-muted-foreground"
                      )}>
                        {getDaysRemaining(selectedEnrollment.expires_at)} days remaining
                      </p>
                    )}
                  </div>
                </div>

                {selectedEnrollment.completed_at && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Completed At</p>
                      <div className="flex items-center gap-2 text-sm font-medium text-emerald-500">
                        <CheckCircle2 className="h-4 w-4" />
                        {new Date(selectedEnrollment.completed_at).toLocaleString()}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
            
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setViewDialogOpen(false)} className="rounded-xl">
                Close
              </Button>
              {selectedEnrollment && (
                <Link href={`/admin/academy/enrollments/${selectedEnrollment.id}/edit`}>
                  <Button className="gap-2 rounded-xl">
                    <Edit className="h-4 w-4" />
                    Edit Enrollment
                  </Button>
                </Link>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ============================================
            DELETE CONFIRMATION DIALOG - ENHANCED
        ============================================ */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent className="rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 rounded-xl bg-destructive/10 text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                Delete Enrollment
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-2">
                <p>
                  Are you sure you want to delete the enrollment for{' '}
                  <span className="font-semibold text-foreground">{enrollmentToDelete?.full_name}</span> in{' '}
                  <span className="font-semibold text-foreground">{enrollmentToDelete?.course_title}</span>?
                </p>
                <p className="text-sm text-muted-foreground/80">
                  This action cannot be undone. All enrollment data will be permanently removed.
                </p>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteEnrollment}
                disabled={isDeleting}
                className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90 gap-2"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete Enrollment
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