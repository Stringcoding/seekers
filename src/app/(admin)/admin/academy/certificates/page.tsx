'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  TrendingDown,
  Award,
  Search,
  Plus,
  Eye,
  Download,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  MoreVertical,
  Calendar,
  User,
  Mail,
  CheckCircle2,
  AlertCircle,
  Filter,
  ChevronDown,
  ChevronUp,
  FileText,
  ExternalLink,
  Copy,
  QrCode,
  Sparkles,
  Users,
  BookOpen,
  ArrowLeft,
  GraduationCap,
  TrendingUp,
  Clock,
  Shield,
  Zap,
  Check,
  AlertTriangle,
  HelpCircle,
  Info,
  Share2,
  Printer,
  Star,
  Crown,
  LayoutGrid,
  LayoutList,
  PanelTop,
  GripVertical,
  Maximize2,
  Minimize2,
  Columns,
  Filter as FilterIcon,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ChoicesSelect } from '@/components/ui/choices-select';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatDistanceToNow, format, getInitials } from '@/lib/utils';

// =============================================
// TYPES
// =============================================

interface Certificate {
  id: string;
  user_id: string;
  course_id: string;
  certificate_number: string;
  issued_at: string;
  expires_at: string | null;
  verification_url: string | null;
  created_at: string;
  user_name?: string;
  user_email?: string;
  course_title?: string;
  course_slug?: string;
  course_level?: string;
  user_avatar?: string;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  level: string;
  category: string;
}

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
}

interface Stats {
  total: number;
  issued_this_month: number;
  issued_this_week: number;
  expired: number;
  active: number;
  unique_users: number;
  unique_courses: number;
}

interface CertificateStats {
  byCourse: Record<string, number>;
  byMonth: Record<string, number>;
}

// =============================================
// CONSTANTS
// =============================================

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Certificates' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
  { value: 'expiring_soon', label: 'Expiring Soon' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'user', label: 'By User' },
  { value: 'course', label: 'By Course' },
  { value: 'expiring', label: 'Expiring Soon' },
];

const ITEMS_PER_PAGE = 10;

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
  trend?: number;
}

function StatsCard({ label, value, icon, color, subValue, trend }: StatsCardProps) {
  return (
    <Card className={cn(
      "p-4 sm:p-5 bg-card/60 backdrop-blur-xl border border-border/40 shadow-lg hover:shadow-2xl transition-all duration-300 group relative overflow-hidden",
      "hover:border-primary/40 hover:-translate-y-0.5"
    )}>
      <div className="absolute -right-10 -top-10 w-28 h-28 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none" />
      
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider truncate">
            {label}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight bg-gradient-to-r from-foreground to-foreground/75 bg-clip-text text-transparent">
            {value.toLocaleString()}
          </p>
          {subValue && (
            <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 font-medium truncate">{subValue}</p>
          )}
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-1 text-[11px] sm:text-xs mt-1 font-semibold",
              trend > 0 ? "text-emerald-500" : "text-rose-500"
            )}>
              {trend > 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={cn(
          "h-11 w-11 sm:h-12 sm:w-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner",
          "bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/20",
          "group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/20 transition-all duration-300",
          color
        )}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

const getStatusBadge = (certificate: Certificate) => {
  const now = new Date();
  const expiresAt = certificate.expires_at ? new Date(certificate.expires_at) : null;

  if (expiresAt && expiresAt < now) {
    return (
      <Badge variant="destructive" className="text-xs font-medium flex items-center gap-1.5 rounded-full px-3 py-1 shadow-sm">
        <AlertCircle className="h-3 w-3" />
        Expired
      </Badge>
    );
  }

  if (expiresAt) {
    const daysRemaining = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysRemaining <= 7) {
      return (
        <Badge className="text-xs font-medium flex items-center gap-1.5 rounded-full px-3 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-sm">
          <Clock className="h-3 w-3" />
          Expiring Soon
        </Badge>
      );
    }
  }

  return (
    <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-medium flex items-center gap-1.5 rounded-full px-3 py-1 shadow-sm">
      <CheckCircle2 className="h-3 w-3" />
      Active
    </Badge>
  );
};

// =============================================
// CertificateRow Component
// =============================================

interface CertificateRowProps {
  certificate: Certificate;
  onView: (certificate: Certificate) => void;
  onDelete: (certificate: Certificate) => void;
  onCopy: (url: string) => void;
  onShare: (certificate: Certificate) => void;
  onDownload: (certificate: Certificate) => void;
}

function CertificateRow({
  certificate,
  onView,
  onDelete,
  onCopy,
  onShare,
  onDownload
}: CertificateRowProps) {
  const [isCopied, setIsCopied] = useState(false);

  const getTimeAgo = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  const handleCopy = async () => {
    if (certificate.verification_url) {
      await navigator.clipboard.writeText(certificate.verification_url);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      onCopy(certificate.verification_url);
    }
  };

  return (
    <div className="border-b border-border/40 hover:bg-muted/20 transition-all duration-200 group">
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3 sm:gap-4 p-4 md:px-5 md:py-4 items-start md:items-center">
        {/* Certificate Number */}
        <div className="md:col-span-1">
          <div className="font-mono text-xs font-semibold flex items-center gap-2">
            <div className="p-1 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <Award className="h-3.5 w-3.5 flex-shrink-0" />
            </div>
            <span className="truncate">{certificate.certificate_number}</span>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 hover:text-primary transition-colors font-medium"
            >
              <QrCode className="h-3 w-3" />
              {isCopied ? (
                <span className="text-emerald-500 font-semibold">Copied!</span>
              ) : (
                <span className="hover:underline">Copy link</span>
              )}
            </button>
          </div>
        </div>

        {/* User */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 md:h-10 md:w-10 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0 border border-primary/25 shadow-sm">
              {getInitials(certificate.user_name || 'Unknown')}
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm truncate text-foreground/90">{certificate.user_name || 'Unknown User'}</div>
              <div className="text-xs text-muted-foreground truncate flex items-center gap-1 mt-0.5">
                <Mail className="h-3 w-3 flex-shrink-0 text-muted-foreground/70" />
                <span>{certificate.user_email || 'No email'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Course */}
        <div className="md:col-span-1">
          <Link
            href={`/academy/${certificate.course_slug}`}
            className="text-sm font-medium hover:text-primary transition-colors inline-flex items-center gap-1.5 max-w-full group/link"
            target="_blank"
          >
            <BookOpen className="h-3.5 w-3.5 text-muted-foreground/70 flex-shrink-0 group-hover/link:text-primary transition-colors" />
            <span className="truncate">{certificate.course_title || 'Unknown Course'}</span>
            <ExternalLink className="h-3 w-3 text-muted-foreground/40 flex-shrink-0 group-hover/link:translate-x-0.5 transition-transform" />
          </Link>
          {certificate.course_level && (
            <div className="mt-1">
              <Badge variant="outline" className="text-[10px] font-medium rounded-full px-2 py-0 border-border/60 bg-muted/30">
                {certificate.course_level}
              </Badge>
            </div>
          )}
        </div>

        {/* Status */}
        <div className="md:col-span-1">
          {getStatusBadge(certificate)}
        </div>

        {/* Issued */}
        <div className="md:col-span-1">
          <div className="text-sm font-medium">
            {new Date(certificate.issued_at).toLocaleDateString()}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {getTimeAgo(certificate.issued_at)}
          </div>
        </div>

        {/* Expires & Actions */}
        <div className="md:col-span-1 flex items-center justify-between md:justify-start gap-3">
          <div>
            {certificate.expires_at ? (
              <>
                <div className="text-sm font-medium">
                  {new Date(certificate.expires_at).toLocaleDateString()}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {getTimeAgo(certificate.expires_at)}
                </div>
              </>
            ) : (
              <span className="text-xs text-muted-foreground font-medium">Never expires</span>
            )}
          </div>

          <div className="flex items-center gap-1 md:ml-auto">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
                    onClick={() => onView(certificate)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="rounded-xl">View details</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link href={`/academy/certificate/verify/${certificate.certificate_number}`} target="_blank">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="top" className="rounded-xl">View on site</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-all">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-2xl border-border/50 bg-card/95 backdrop-blur-2xl shadow-2xl p-1.5">
                <DropdownMenuLabel className="text-[11px] font-semibold text-muted-foreground px-2 py-1.5 uppercase tracking-wider">Actions</DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1 bg-border/40" />
                <DropdownMenuItem onClick={() => onView(certificate)} className="gap-2.5 cursor-pointer rounded-xl px-2.5 py-2 text-xs font-medium">
                  <Eye className="h-3.5 w-3.5 text-primary" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onShare(certificate)} className="gap-2.5 cursor-pointer rounded-xl px-2.5 py-2 text-xs font-medium">
                  <Share2 className="h-3.5 w-3.5 text-blue-500" />
                  Share
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDownload(certificate)} className="gap-2.5 cursor-pointer rounded-xl px-2.5 py-2 text-xs font-medium">
                  <Download className="h-3.5 w-3.5 text-emerald-500" />
                  Download PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleCopy} className="gap-2.5 cursor-pointer rounded-xl px-2.5 py-2 text-xs font-medium">
                  <Copy className="h-3.5 w-3.5 text-amber-500" />
                  Copy Link
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-1 bg-border/40" />
                <DropdownMenuItem
                  onClick={() => onDelete(certificate)}
                  className="gap-2.5 text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer rounded-xl px-2.5 py-2 text-xs font-medium"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function AdminCertificatesPage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [certStats, setCertStats] = useState<CertificateStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [courseFilter, setCourseFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [certificateToDelete, setCertificateToDelete] = useState<Certificate | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isIssuingDialogOpen, setIsIssuingDialogOpen] = useState(false);
  const [isIssuing, setIsIssuing] = useState(false);
  const [issueFormData, setIssueFormData] = useState({
    user_id: '',
    course_id: '',
  });
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  // Check admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ============================================
  // FETCH CERTIFICATES
  // ============================================

  const fetchCertificates = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      let query = supabase
        .from('academy_certificates')
        .select(`
          *,
          profiles:user_id (full_name, email, avatar_url),
          courses:course_id (title, slug, level)
        `, { count: 'exact' });

      if (searchQuery) {
        query = query.or(
          `profiles.full_name.ilike.%${searchQuery}%,` +
          `profiles.email.ilike.%${searchQuery}%,` +
          `courses.title.ilike.%${searchQuery}%,` +
          `certificate_number.ilike.%${searchQuery}%`
        );
      }

      const now = new Date().toISOString();
      if (statusFilter === 'active') {
        query = query.or(`expires_at.is.null`).or(`expires_at.gt.${now}`);
      } else if (statusFilter === 'expired') {
        query = query.not('expires_at', 'is', null).lt('expires_at', now);
      } else if (statusFilter === 'expiring_soon') {
        const soon = new Date();
        soon.setDate(soon.getDate() + 7);
        query = query.not('expires_at', 'is', null)
          .gt('expires_at', now)
          .lt('expires_at', soon.toISOString());
      }

      if (courseFilter !== 'all') {
        query = query.eq('course_id', courseFilter);
      }

      switch (sortBy) {
        case 'newest':
          query = query.order('issued_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('issued_at', { ascending: true });
          break;
        case 'user':
          query = query.order('profiles.full_name', { ascending: true });
          break;
        case 'course':
          query = query.order('courses.title', { ascending: true });
          break;
        case 'expiring':
          query = query.order('expires_at', { ascending: true });
          break;
        default:
          query = query.order('issued_at', { ascending: false });
      }

      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      const transformedCertificates: Certificate[] = (data || []).map((item: any) => ({
        ...item,
        user_name: item.profiles?.full_name || 'Unknown User',
        user_email: item.profiles?.email || '',
        user_avatar: item.profiles?.avatar_url || null,
        course_title: item.courses?.title || 'Unknown Course',
        course_slug: item.courses?.slug || '',
        course_level: item.courses?.level || '',
      }));

      setCertificates(transformedCertificates);
      setTotalCount(count || 0);

    } catch (error: any) {
      console.error('Error fetching certificates:', error);
      addError('Failed to load certificates');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, supabase, addError, searchQuery, statusFilter, courseFilter, sortBy, currentPage]);

  // ============================================
  // FETCH STATS
  // ============================================

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('academy_certificates')
        .select('issued_at, expires_at, user_id, course_id');

      if (error) throw error;

      const total = data.length;
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - 7);

      const issued_this_month = data.filter(c =>
        new Date(c.issued_at) >= monthStart
      ).length;

      const issued_this_week = data.filter(c =>
        new Date(c.issued_at) >= weekStart
      ).length;

      const expired = data.filter(c =>
        c.expires_at && new Date(c.expires_at) < now
      ).length;

      const active = data.filter(c =>
        !c.expires_at || new Date(c.expires_at) >= now
      ).length;

      const unique_users = new Set(data.map(c => c.user_id)).size;
      const unique_courses = new Set(data.map(c => c.course_id)).size;

      const byCourse: Record<string, number> = {};
      data.forEach(c => {
        byCourse[c.course_id] = (byCourse[c.course_id] || 0) + 1;
      });

      const byMonth: Record<string, number> = {};
      data.forEach(c => {
        const month = new Date(c.issued_at).toISOString().slice(0, 7);
        byMonth[month] = (byMonth[month] || 0) + 1;
      });

      setStats({
        total,
        issued_this_month,
        issued_this_week,
        expired,
        active,
        unique_users,
        unique_courses,
      });

      setCertStats({ byCourse, byMonth });

    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [isAdmin, supabase]);

  // ============================================
  // FETCH COURSES AND USERS
  // ============================================

  const fetchCourses = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('academy_courses')
        .select('id, title, slug, level, category')
        .eq('is_published', true)
        .order('title');

      if (error) throw error;
      setCourses(data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  }, [isAdmin, supabase]);

  const fetchUsers = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, avatar_url')
        .order('full_name');

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  }, [isAdmin, supabase]);

  useEffect(() => {
    if (isAdmin) {
      fetchCertificates();
      fetchStats();
      fetchCourses();
      fetchUsers();
    }
  }, [isAdmin, fetchCertificates, fetchStats, fetchCourses, fetchUsers]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, courseFilter, sortBy]);

  // ============================================
  // ISSUE CERTIFICATE
  // ============================================

  const handleIssueCertificate = async () => {
    if (!issueFormData.user_id || !issueFormData.course_id) {
      addError('Please select both a user and a course');
      return;
    }

    setIsIssuing(true);

    try {
      const { data: existing } = await supabase
        .from('academy_certificates')
        .select('id')
        .eq('user_id', issueFormData.user_id)
        .eq('course_id', issueFormData.course_id)
        .single();

      if (existing) {
        addError('This user already has a certificate for this course');
        setIsIssuing(false);
        return;
      }

      const timestamp = Date.now().toString(36).toUpperCase();
      const random = Math.random().toString(36).substring(2, 6).toUpperCase();
      const certificateNumber = `AIS-${timestamp.slice(-4)}-${random}`;
      const verificationUrl = `${window.location.origin}/academy/certificate/verify/${certificateNumber}`;

      const { error } = await supabase
        .from('academy_certificates')
        .insert({
          user_id: issueFormData.user_id,
          course_id: issueFormData.course_id,
          certificate_number: certificateNumber,
          issued_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
          verification_url: verificationUrl,
        });

      if (error) throw error;

      await supabase
        .from('user_activity')
        .insert({
          user_id: issueFormData.user_id,
          action_type: 'certificate_issued',
          entity_type: 'course',
          entity_id: issueFormData.course_id,
          metadata: {
            certificate_number: certificateNumber,
            admin_id: user?.id,
          },
          created_at: new Date().toISOString(),
        });

      addSuccess(`Certificate ${certificateNumber} issued successfully!`);
      setIsIssuingDialogOpen(false);
      setIssueFormData({ user_id: '', course_id: '' });
      fetchCertificates();
      fetchStats();

    } catch (error: any) {
      console.error('Error issuing certificate:', error);
      addError('Failed to issue certificate');
    } finally {
      setIsIssuing(false);
    }
  };

  // ============================================
  // DELETE CERTIFICATE
  // ============================================

  const handleDeleteCertificate = async () => {
    if (!certificateToDelete) return;

    setIsDeleting(true);

    try {
      const { error } = await supabase
        .from('academy_certificates')
        .delete()
        .eq('id', certificateToDelete.id);

      if (error) throw error;

      addSuccess('Certificate deleted successfully');
      setDeleteDialogOpen(false);
      setCertificateToDelete(null);
      fetchCertificates();
      fetchStats();

    } catch (error: any) {
      console.error('Error deleting certificate:', error);
      addError('Failed to delete certificate');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============================================
  // SHARE CERTIFICATE
  // ============================================

  const handleShare = (certificate: Certificate) => {
    setSelectedCertificate(certificate);
    setShareUrl(certificate.verification_url || '');
    setIsShareDialogOpen(true);
  };

  const copyShareLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    addSuccess('Link copied to clipboard');
  };

  const handleDownload = (certificate: Certificate) => {
    addSuccess('PDF download coming soon!');
  };

  const handleCopyUrl = (url: string) => {
    addSuccess('Verification URL copied to clipboard');
  };

  const getExpiryStatus = (certificate: Certificate) => {
    if (!certificate.expires_at) return { label: 'Never', color: 'text-muted-foreground' };

    const now = new Date();
    const expiry = new Date(certificate.expires_at);
    const days = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (days < 0) return { label: 'Expired', color: 'text-rose-500' };
    if (days <= 7) return { label: `${days} days left`, color: 'text-amber-500' };
    if (days <= 30) return { label: `${days} days left`, color: 'text-blue-500' };
    return { label: `${days} days left`, color: 'text-emerald-500' };
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Skeleton className="h-8 w-48 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-24 sm:h-28 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="flex flex-col gap-4">
        <Link
          href="/admin/academy"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-muted-foreground hover:text-primary transition-colors group w-fit"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to Academy
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="p-3 sm:p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-500/5 border border-amber-500/20 shadow-xl shadow-amber-500/10 flex-shrink-0">
              <Award className="h-7 w-7 sm:h-8 sm:w-8 text-amber-500" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Certificates
              </h1>
              <p className="text-muted-foreground text-xs sm:text-sm mt-0.5 flex items-center gap-2 flex-wrap">
                <span>Manage and audit course certificates</span>
                <Badge variant="outline" className="text-[10px] font-semibold rounded-full px-2.5 py-0.5 border-amber-500/30 bg-amber-500/5 text-amber-500">
                  {totalCount} total
                </Badge>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsRefreshing(true);
                fetchCertificates();
                fetchStats();
                addSuccess('Certificates refreshed');
              }}
              disabled={isRefreshing}
              className="gap-2 rounded-2xl h-10 px-4 bg-card/60 backdrop-blur-xl border-border/40 hover:bg-card hover:border-primary/30 transition-all shadow-sm"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              <span className="text-xs sm:text-sm font-medium">Refresh</span>
            </Button>
            <Button
              onClick={() => setIsIssuingDialogOpen(true)}
              className="gap-2 rounded-2xl h-10 px-5 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-medium shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Sparkles className="h-4 w-4" />
              <span className="text-xs sm:text-sm">Issue Certificate</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <StatsCard
            label="Total Issued"
            value={stats.total}
            icon={<Award className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
          />
          <StatsCard
            label="Active"
            value={stats.active}
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
            subValue={`${stats.active > 0 ? Math.round((stats.active / stats.total) * 100) : 0}% of total`}
          />
          <StatsCard
            label="Expired"
            value={stats.expired}
            icon={<AlertCircle className="h-5 w-5 text-rose-500" />}
            color="bg-rose-500/10"
          />
          <StatsCard
            label="This Month"
            value={stats.issued_this_month}
            icon={<Calendar className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
            subValue={`${stats.issued_this_week} this week`}
          />
          <StatsCard
            label="Unique Users"
            value={stats.unique_users}
            icon={<Users className="h-5 w-5 text-purple-500" />}
            color="bg-purple-500/10"
          />
          <StatsCard
            label="Unique Courses"
            value={stats.unique_courses}
            icon={<BookOpen className="h-5 w-5 text-cyan-500" />}
            color="bg-cyan-500/10"
          />
        </div>
      )}

      {/* Filters Section */}
      <Card className="p-4 sm:p-5 bg-card/60 backdrop-blur-2xl border border-border/40 shadow-xl rounded-2xl sm:rounded-3xl">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row gap-3 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user, email, course, or certificate..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 pr-10 h-11 rounded-2xl bg-background/50 border-border/40 focus-visible:ring-2 focus-visible:ring-primary/30 text-xs sm:text-sm transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-full hover:bg-muted/50"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
              <div className="w-full sm:w-[150px]">
                <ChoicesSelect
                  value={statusFilter}
                  onChange={(value) => setStatusFilter(value)}
                  options={STATUS_OPTIONS}
                  placeholder="Status"
                  className="h-11 rounded-2xl"
                />
              </div>

              <div className="w-full sm:w-[160px]">
                <ChoicesSelect
                  value={courseFilter}
                  onChange={(value) => setCourseFilter(value)}
                  options={[
                    { value: 'all', label: 'All Courses' },
                    ...courses.map((course) => ({
                      value: course.id,
                      label: course.title,
                    }))
                  ]}
                  placeholder="Course"
                  className="h-11 rounded-2xl"
                />
              </div>

              <div className="col-span-2 sm:w-[150px]">
                <ChoicesSelect
                  value={sortBy}
                  onChange={(value) => setSortBy(value)}
                  options={SORT_OPTIONS}
                  placeholder="Sort by"
                  className="h-11 rounded-2xl"
                />
              </div>
            </div>
          </div>

          {(statusFilter !== 'all' || courseFilter !== 'all' || searchQuery) && (
            <div className="flex flex-wrap items-center gap-2 pt-3 sm:pt-4 border-t border-border/40">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Active filters:</span>
              {statusFilter !== 'all' && (
                <Badge variant="secondary" className="text-xs font-medium gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 shadow-sm">
                  {STATUS_OPTIONS.find(s => s.value === statusFilter)?.label}
                  <button onClick={() => setStatusFilter('all')} className="hover:text-destructive transition-colors ml-0.5">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {courseFilter !== 'all' && (
                <Badge variant="secondary" className="text-xs font-medium gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 shadow-sm">
                  {courses.find(c => c.id === courseFilter)?.title || 'Unknown'}
                  <button onClick={() => setCourseFilter('all')} className="hover:text-destructive transition-colors ml-0.5">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="text-xs font-medium gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 shadow-sm max-w-[200px] truncate">
                  <span className="truncate">&quot;{searchQuery}&quot;</span>
                  <button onClick={() => setSearchQuery('')} className="hover:text-destructive transition-colors ml-0.5 flex-shrink-0">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStatusFilter('all');
                  setCourseFilter('all');
                  setSearchQuery('');
                  setSortBy('newest');
                }}
                className="h-7 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all rounded-xl ml-auto"
              >
                Clear all filters
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Certificates List */}
      <Card className="overflow-hidden bg-card/60 backdrop-blur-2xl border border-border/40 shadow-xl rounded-2xl sm:rounded-3xl">
        <div className="overflow-x-auto">
          {certificates.length > 0 ? (
            certificates.map((certificate) => (
              <CertificateRow
                key={certificate.id}
                certificate={certificate}
                onView={(cert) => {
                  setSelectedCertificate(cert);
                  setIsViewDialogOpen(true);
                }}
                onDelete={(cert) => {
                  setCertificateToDelete(cert);
                  setDeleteDialogOpen(true);
                }}
                onCopy={handleCopyUrl}
                onShare={handleShare}
                onDownload={handleDownload}
              />
            ))
          ) : (
            <div className="py-16 sm:py-24 text-center px-4">
              <div className="flex flex-col items-center gap-4 max-w-sm mx-auto">
                <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-amber-500/10 to-amber-500/5 border border-amber-500/20 flex items-center justify-center shadow-lg">
                  <Award className="h-10 w-10 text-amber-500/70" />
                </div>
                <div>
                  <p className="text-lg font-bold">No certificates found</p>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                    {searchQuery || statusFilter !== 'all' || courseFilter !== 'all'
                      ? 'Try adjusting your search criteria or clearing active filters to view results.'
                      : 'Get started by issuing certificates to students who have completed courses.'}
                  </p>
                </div>
                {(searchQuery || statusFilter !== 'all' || courseFilter !== 'all') && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setStatusFilter('all');
                      setCourseFilter('all');
                      setSearchQuery('');
                    }}
                    className="rounded-2xl mt-1 text-xs font-medium"
                  >
                    Clear all filters
                  </Button>
                )}
                {!searchQuery && statusFilter === 'all' && courseFilter === 'all' && (
                  <Button
                    size="sm"
                    onClick={() => setIsIssuingDialogOpen(true)}
                    className="rounded-2xl mt-1 gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-medium shadow-lg shadow-amber-500/20"
                  >
                    <Plus className="h-4 w-4" />
                    Issue First Certificate
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="px-4 sm:px-6 py-4 border-t border-border/40 bg-muted/10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <span className="font-medium">
              Showing <span className="font-semibold text-foreground">{certificates.length}</span> of{' '}
              <span className="font-semibold text-foreground">{totalCount}</span> certificates
              {stats && (
                <> • <span className="text-emerald-500 font-semibold">{stats.active} active</span></>
              )}
            </span>
            <span className="flex items-center gap-3">
              <span className="hidden sm:inline">Last updated: {new Date().toLocaleTimeString()}</span>
              <Badge variant="outline" className="text-[10px] font-semibold rounded-full px-2.5 py-0.5 border-emerald-500/30 bg-emerald-500/5 text-emerald-500">
                {certificates.length > 0 ? 'Live Sync' : 'Idle'}
              </Badge>
            </span>
          </div>
        </div>
      </Card>

      {/* Pagination */}
      {totalCount > ITEMS_PER_PAGE && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 bg-card/60 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-border/40 shadow-lg">
          <p className="text-xs sm:text-sm text-muted-foreground font-medium">
            Showing <span className="font-semibold text-foreground">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{' '}
            <span className="font-semibold text-foreground">{Math.min(currentPage * ITEMS_PER_PAGE, totalCount)}</span> of{' '}
            <span className="font-semibold text-foreground">{totalCount}</span> certificates
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="gap-1.5 rounded-2xl h-10 px-4 text-xs font-medium"
            >
              <ChevronUp className="h-4 w-4 rotate-[-90deg]" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
              className="gap-1.5 rounded-2xl h-10 px-4 text-xs font-medium"
            >
              Next
              <ChevronDown className="h-4 w-4 rotate-[-90deg]" />
            </Button>
          </div>
        </div>
      )}

      {/* Issue Certificate Dialog */}
      <Dialog open={isIssuingDialogOpen} onOpenChange={setIsIssuingDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/50 shadow-2xl p-6 sm:p-7">
          <DialogHeader className="space-y-2">
            <div className="h-12 w-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mb-1">
              <Sparkles className="h-6 w-6" />
            </div>
            <DialogTitle className="text-xl font-extrabold tracking-tight">
              Issue Certificate
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm leading-relaxed">
              Issue an official course certificate to a registered student. The certificate remains valid for 90 days from issuance.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Select User <span className="text-destructive">*</span>
              </Label>
              <ChoicesSelect
                value={issueFormData.user_id}
                onChange={(value) => setIssueFormData(prev => ({ ...prev, user_id: value }))}
                options={users.map((user) => ({
                  value: user.id,
                  label: user.full_name || user.email,
                }))}
                placeholder="Search or select a user..."
                className="h-11 rounded-2xl"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Select Course <span className="text-destructive">*</span>
              </Label>
              <ChoicesSelect
                value={issueFormData.course_id}
                onChange={(value) => setIssueFormData(prev => ({ ...prev, course_id: value }))}
                options={courses.map((course) => ({
                  value: course.id,
                  label: course.title,
                }))}
                placeholder="Search or select a course..."
                className="h-11 rounded-2xl"
              />
            </div>

            <div className="bg-muted/30 p-4 rounded-2xl border border-border/40 text-xs space-y-2">
              <p className="flex items-center gap-2 font-semibold text-foreground">
                <Info className="h-4 w-4 text-primary flex-shrink-0" />
                Issuance Protocol:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-1 text-muted-foreground font-medium">
                <li>Automated unique certificate identifier (AIS-XXXX-XXXX)</li>
                <li>Public secure verification URL generation</li>
                <li>Instant user activity audit log recording</li>
              </ul>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button variant="outline" onClick={() => setIsIssuingDialogOpen(false)} className="rounded-2xl h-11 px-5">
              Cancel
            </Button>
            <Button onClick={handleIssueCertificate} disabled={isIssuing} className="rounded-2xl h-11 px-6 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-medium shadow-lg shadow-amber-500/25">
              {isIssuing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Issuing Certificate...
                </>
              ) : (
                <>
                  <Award className="h-4 w-4 mr-2" />
                  Confirm & Issue
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Certificate Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-lg rounded-3xl bg-card/95 backdrop-blur-2xl border-border/50 shadow-2xl p-6 sm:p-7">
          {selectedCertificate && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl font-extrabold">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    <Award className="h-5 w-5" />
                  </div>
                  Certificate Details
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Detailed breakdown and cryptographic verification info for this certificate.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5 py-3 max-h-[70vh] overflow-y-auto px-1">
                <div className="p-6 text-center bg-gradient-to-br from-amber-500/10 via-background to-amber-500/5 rounded-3xl border border-amber-500/25 shadow-inner relative overflow-hidden">
                  <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
                  <div className="h-14 w-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto mb-3 shadow-sm">
                    <Award className="h-7 w-7 text-amber-500" />
                  </div>
                  <h3 className="font-extrabold text-base sm:text-lg font-mono tracking-wider">{selectedCertificate.certificate_number}</h3>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-0.5">Verified Certificate Code</p>
                  {selectedCertificate.verification_url && (
                    <div className="mt-3 inline-flex">
                      <button
                        onClick={copyShareLink}
                        className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20"
                      >
                        <Copy className="h-3 w-3" />
                        Copy verification link
                      </button>
                    </div>
                  )}
                </div>

                <Separator className="bg-border/50" />

                <div className="grid grid-cols-2 gap-4 text-sm bg-muted/20 p-4 rounded-2xl border border-border/40">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Recipient User</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="h-7 w-7 rounded-xl bg-primary/15 flex items-center justify-center text-primary text-xs font-bold border border-primary/25">
                        {getInitials(selectedCertificate.user_name || 'Unknown')}
                      </div>
                      <p className="font-semibold text-xs sm:text-sm truncate">{selectedCertificate.user_name}</p>
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate pl-9">{selectedCertificate.user_email}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Associated Course</p>
                    <p className="font-semibold text-xs sm:text-sm mt-1 truncate">{selectedCertificate.course_title}</p>
                    {selectedCertificate.course_level && (
                      <div className="mt-1">
                        <Badge variant="outline" className="text-[10px] font-medium rounded-full px-2 py-0">
                          {selectedCertificate.course_level}
                        </Badge>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 pt-2 border-t border-border/30">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Issued Date</p>
                    <p className="font-semibold text-xs sm:text-sm">
                      {new Date(selectedCertificate.issued_at).toLocaleDateString()}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDistanceToNow(new Date(selectedCertificate.issued_at), { addSuffix: true })}
                    </p>
                  </div>

                  <div className="space-y-1 pt-2 border-t border-border/30">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Current Status</p>
                    <div className="mt-1">
                      {getStatusBadge(selectedCertificate)}
                    </div>
                    {selectedCertificate.expires_at && (
                      <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">
                        {getExpiryStatus(selectedCertificate).label}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-2 rounded-2xl h-11 text-xs font-medium"
                    onClick={() => {
                      if (selectedCertificate.verification_url) {
                        navigator.clipboard.writeText(selectedCertificate.verification_url);
                        addSuccess('Verification URL copied to clipboard');
                      }
                    }}
                  >
                    <Copy className="h-4 w-4 text-primary" />
                    Copy URL
                  </Button>
                  <Link
                    href={`/academy/certificate/verify/${selectedCertificate.certificate_number}`}
                    target="_blank"
                    className="flex-1"
                  >
                    <Button variant="outline" size="sm" className="w-full gap-2 rounded-2xl h-11 text-xs font-medium">
                      <ExternalLink className="h-4 w-4 text-primary" />
                      View Live Site
                    </Button>
                  </Link>
                </div>
              </div>

              <DialogFooter className="pt-2">
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)} className="rounded-2xl h-11 px-6 w-full sm:w-auto">
                  Close Window
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/50 shadow-2xl p-6 sm:p-7">
          <DialogHeader className="space-y-2">
            <div className="h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 mb-1">
              <Share2 className="h-6 w-6" />
            </div>
            <DialogTitle className="text-xl font-extrabold">
              Share Certificate
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Quickly distribute or share this certificate verification link with recipients or stakeholders.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-3">
            <div className="p-4 bg-muted/30 rounded-2xl border border-border/40 space-y-1.5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Public Verification Link</p>
              <p className="text-xs font-mono break-all text-foreground/90 font-medium">{shareUrl}</p>
            </div>

            <div className="flex gap-2.5">
              <Button
                variant="default"
                className="flex-1 gap-2 rounded-2xl h-11 text-xs font-medium shadow-md shadow-primary/20"
                onClick={copyShareLink}
              >
                <Copy className="h-4 w-4" />
                Copy Link
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-2 rounded-2xl h-11 text-xs font-medium"
                onClick={() => {
                  if (selectedCertificate) {
                    window.open(`/academy/certificate/verify/${selectedCertificate.certificate_number}`, '_blank');
                  }
                }}
              >
                <ExternalLink className="h-4 w-4" />
                Open in Tab
              </Button>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setIsShareDialogOpen(false)} className="rounded-2xl h-11 w-full sm:w-auto px-6">
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="rounded-3xl bg-card/95 backdrop-blur-2xl border-border/50 shadow-2xl p-6 sm:p-7">
          <AlertDialogHeader className="space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-destructive/10 text-destructive border border-destructive/20 flex items-center justify-center mb-1">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <AlertDialogTitle className="text-xl font-extrabold">
              Delete Certificate
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2 text-xs sm:text-sm leading-relaxed">
              <p>
                Are you sure you want to permanently delete the certificate for{' '}
                <span className="font-semibold text-foreground">{certificateToDelete?.user_name}</span> in{' '}
                <span className="font-semibold text-foreground">{certificateToDelete?.course_title}</span>?
              </p>
              <p className="text-muted-foreground">
                This action is irreversible. The verification link will immediately become inactive.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0 pt-4">
            <AlertDialogCancel className="rounded-2xl h-11 px-5">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCertificate}
              disabled={isDeleting}
              className="rounded-2xl h-11 px-6 bg-destructive text-destructive-foreground hover:bg-destructive/90 gap-2 font-medium shadow-lg shadow-destructive/20"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Yes, Delete Certificate
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}