// app/(admin)/admin/academy/certificates/page.tsx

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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
// TYPES - Full Supabase Schema Alignment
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
  { value: 'all', label: 'All Certificates', icon: Award },
  { value: 'active', label: 'Active', icon: CheckCircle2 },
  { value: 'expired', label: 'Expired', icon: AlertCircle },
  { value: 'expiring_soon', label: 'Expiring Soon', icon: Clock },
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
      "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
      "hover:border-primary/20 hover:shadow-lg"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{value.toLocaleString()}</p>
          {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-0.5 text-xs mt-1",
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
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
          color
        )}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// ✅ FIXED: getStatusBadge function moved outside CertificateRow
// =============================================

const getStatusBadge = (certificate: Certificate) => {
  const now = new Date();
  const expiresAt = certificate.expires_at ? new Date(certificate.expires_at) : null;

  if (expiresAt && expiresAt < now) {
    return (
      <Badge variant="destructive" className="text-xs flex items-center gap-1">
        <AlertCircle className="h-3 w-3" />
        Expired
      </Badge>
    );
  }

  if (expiresAt) {
    const daysRemaining = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysRemaining <= 7) {
      return (
        <Badge variant="warning" className="text-xs flex items-center gap-1 bg-amber-500/10 text-amber-500 border-amber-500/20">
          <Clock className="h-3 w-3" />
          Expiring Soon
        </Badge>
      );
    }
  }

  return (
    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-xs flex items-center gap-1">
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
    <tr className="border-b border-border/30 hover:bg-muted/20 transition-colors group">
      <td className="px-4 py-3">
        <div>
          <div className="font-mono text-xs font-medium flex items-center gap-2">
            <Award className="h-3.5 w-3.5 text-amber-500" />
            {certificate.certificate_number}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <QrCode className="h-3 w-3" />
              {isCopied ? (
                <span className="text-emerald-500">Copied!</span>
              ) : (
                <span>Copy verification link</span>
              )}
            </button>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium flex-shrink-0">
            {getInitials(certificate.user_name || 'Unknown')}
          </div>
          <div>
            <div className="font-medium text-sm">{certificate.user_name || 'Unknown User'}</div>
            <div className="text-xs text-muted-foreground">{certificate.user_email || 'No email'}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <div>
          <Link
            href={`/academy/${certificate.course_slug}`}
            className="text-sm hover:text-primary transition-colors flex items-center gap-1"
            target="_blank"
          >
            {certificate.course_title || 'Unknown Course'}
            <ExternalLink className="h-3 w-3 text-muted-foreground" />
          </Link>
          {certificate.course_level && (
            <Badge variant="outline" className="text-[10px] mt-0.5">
              {certificate.course_level}
            </Badge>
          )}
        </div>
      </td>
      <td className="px-4 py-3">
        {getStatusBadge(certificate)}
      </td>
      <td className="px-4 py-3">
        <div>
          <div className="text-sm">
            {new Date(certificate.issued_at).toLocaleDateString()}
          </div>
          <div className="text-xs text-muted-foreground">
            {getTimeAgo(certificate.issued_at)}
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        {certificate.expires_at ? (
          <div>
            <div className="text-sm">
              {new Date(certificate.expires_at).toLocaleDateString()}
            </div>
            <div className="text-xs text-muted-foreground">
              {getTimeAgo(certificate.expires_at)}
            </div>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Never expires</span>
        )}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-0.5">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                  onClick={() => onView(certificate)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>View details</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/academy/certificate/verify/${certificate.certificate_number}`} target="_blank">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>View on site</TooltipContent>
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
              <DropdownMenuItem onClick={() => onView(certificate)} className="gap-2">
                <Eye className="h-3.5 w-3.5" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onShare(certificate)} className="gap-2">
                <Share2 className="h-3.5 w-3.5" />
                Share
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDownload(certificate)} className="gap-2">
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleCopy} className="gap-2">
                <Copy className="h-3.5 w-3.5" />
                Copy Link
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(certificate)}
                className="gap-2 text-destructive focus:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </td>
    </tr>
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

      // Search
      if (searchQuery) {
        query = query.or(
          `profiles.full_name.ilike.%${searchQuery}%,` +
          `profiles.email.ilike.%${searchQuery}%,` +
          `courses.title.ilike.%${searchQuery}%,` +
          `certificate_number.ilike.%${searchQuery}%`
        );
      }

      // Status filter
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

      // Course filter
      if (courseFilter !== 'all') {
        query = query.eq('course_id', courseFilter);
      }

      // Sort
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

      // Pagination
      const from = (currentPage - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      // Transform data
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

      // Calculate by course
      const byCourse: Record<string, number> = {};
      data.forEach(c => {
        byCourse[c.course_id] = (byCourse[c.course_id] || 0) + 1;
      });

      // Calculate by month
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

  // Reset page on filter change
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
      // Check if certificate already exists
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

      // Generate certificate number
      const timestamp = Date.now().toString(36).toUpperCase();
      const random = Math.random().toString(36).substring(2, 6).toUpperCase();
      const certificateNumber = `AIS-${timestamp.slice(-4)}-${random}`;

      // Generate verification URL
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

      // Log activity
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

  // ============================================
  // DOWNLOAD CERTIFICATE (Future)
  // ============================================

  const handleDownload = (certificate: Certificate) => {
    addSuccess('PDF download coming soon!');
  };

  // ============================================
  // COPY VERIFICATION URL
  // ============================================

  const handleCopyUrl = (url: string) => {
    addSuccess('Verification URL copied to clipboard');
  };

  // ============================================
  // GET EXPIRY STATUS
  // ============================================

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
        <Skeleton className="h-12 w-full" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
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
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/academy"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Academy
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Certificates
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage course certificates • {totalCount} total certificates
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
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
              className="gap-2"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh
            </Button>
            <Button
              onClick={() => setIsIssuingDialogOpen(true)}
              className="gap-2 shadow-lg shadow-primary/20"
            >
              <Sparkles className="h-4 w-4" />
              Issue Certificate
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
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

      {/* Filters */}
      <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user, email, course, or certificate number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl focus:ring-2 focus:ring-primary/20"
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

            <div className="flex gap-2 flex-wrap">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5" />
                          {option.label}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>

              <Select value={courseFilter} onValueChange={setCourseFilter}>
                <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Course" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-10 w-[150px] rounded-xl border-border/60 bg-background/50">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters */}
          {(statusFilter !== 'all' || courseFilter !== 'all' || searchQuery) && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/30">
              <span className="text-xs text-muted-foreground">Active filters:</span>
              {statusFilter !== 'all' && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Status: {STATUS_OPTIONS.find(s => s.value === statusFilter)?.label}
                  <button onClick={() => setStatusFilter('all')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              {courseFilter !== 'all' && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Course: {courses.find(c => c.id === courseFilter)?.title || 'Unknown'}
                  <button onClick={() => setCourseFilter('all')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
                  </button>
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="text-xs gap-1">
                  Search: {searchQuery}
                  <button onClick={() => setSearchQuery('')}>
                    <X className="h-3 w-3 ml-1 hover:text-destructive" />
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
                className="h-6 text-xs text-muted-foreground hover:text-foreground"
              >
                Clear all
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Certificates Table */}
      <Card className="overflow-hidden bg-background/60 backdrop-blur-xl border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/20">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Certificate
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  User
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Course
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Issued
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Expires
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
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
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center">
                        <Award className="h-6 w-6 text-muted-foreground/60" />
                      </div>
                      <p className="text-sm font-medium">No certificates found</p>
                      <p className="text-xs text-muted-foreground max-w-sm">
                        {searchQuery || statusFilter !== 'all' || courseFilter !== 'all'
                          ? 'Try adjusting your filters to see more results'
                          : 'Issue certificates to students who have completed courses'}
                      </p>
                      {(searchQuery || statusFilter !== 'all' || courseFilter !== 'all') && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setStatusFilter('all');
                            setCourseFilter('all');
                            setSearchQuery('');
                          }}
                          className="mt-2"
                        >
                          Clear filters
                        </Button>
                      )}
                      {!searchQuery && statusFilter === 'all' && courseFilter === 'all' && (
                        <Button
                          size="sm"
                          onClick={() => setIsIssuingDialogOpen(true)}
                          className="mt-2 gap-2"
                        >
                          <Plus className="h-4 w-4" />
                          Issue Certificate
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Showing <span className="font-semibold text-foreground">{certificates.length}</span> of{' '}
              <span className="font-semibold text-foreground">{totalCount}</span> certificates
              {stats && (
                <> • <span className="text-emerald-500">{stats.active} active</span></>
              )}
            </span>
            <span>
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </Card>

      {/* Pagination */}
      {totalCount > ITEMS_PER_PAGE && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount} certificates
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="gap-1"
            >
              <ChevronUp className="h-3 w-3" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
              className="gap-1"
            >
              Next
              <ChevronDown className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {/* Issue Certificate Dialog */}
      <Dialog open={isIssuingDialogOpen} onOpenChange={setIsIssuingDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Issue Certificate
            </DialogTitle>
            <DialogDescription>
              Issue a certificate to a user who has completed a course.
              The certificate will be valid for 90 days.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold">
                User <span className="text-destructive">*</span>
              </Label>
              <Select
                value={issueFormData.user_id}
                onValueChange={(value) => setIssueFormData(prev => ({ ...prev, user_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a user..." />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      <span className="flex items-center gap-2">
                        <span className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px]">
                          {getInitials(user.full_name || user.email)}
                        </span>
                        {user.full_name || user.email}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold">
                Course <span className="text-destructive">*</span>
              </Label>
              <Select
                value={issueFormData.course_id}
                onValueChange={(value) => setIssueFormData(prev => ({ ...prev, course_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a course..." />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      <span className="flex items-center gap-2">
                        <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                        {course.title}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="bg-muted/30 p-3 rounded-lg text-xs text-muted-foreground space-y-1">
              <p className="flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-primary" />
                Certificate Details:
              </p>
              <ul className="list-disc list-inside space-y-0.5 ml-2">
                <li>Unique certificate number: AIS-XXXX-XXXX</li>
                <li>Public verification URL generated</li>
                <li>Valid for 90 days from issuance</li>
                <li>User can share and verify online</li>
              </ul>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsIssuingDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleIssueCertificate} disabled={isIssuing}>
              {isIssuing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Issuing...
                </>
              ) : (
                <>
                  <Award className="h-4 w-4 mr-2" />
                  Issue Certificate
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Certificate Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          {selectedCertificate && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  Certificate Details
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 py-4">
                {/* Certificate Preview */}
                <div className="p-6 text-center bg-gradient-to-br from-primary/5 via-background to-primary/5 rounded-xl border border-primary/20">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <Award className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg">{selectedCertificate.certificate_number}</h3>
                  <p className="text-sm text-muted-foreground">Certificate Number</p>
                  {selectedCertificate.verification_url && (
                    <div className="mt-2 flex items-center justify-center gap-2 text-xs">
                      <button
                        onClick={() => copyShareLink()}
                        className="text-primary hover:underline flex items-center gap-1"
                      >
                        <Copy className="h-3 w-3" />
                        Copy verification link
                      </button>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">User</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-medium">
                        {getInitials(selectedCertificate.user_name || 'Unknown')}
                      </div>
                      <p className="font-medium">{selectedCertificate.user_name}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{selectedCertificate.user_email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Course</p>
                    <p className="font-medium">{selectedCertificate.course_title}</p>
                    {selectedCertificate.course_level && (
                      <Badge variant="outline" className="text-[10px] mt-0.5">
                        {selectedCertificate.course_level}
                      </Badge>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Issued</p>
                    <p className="font-medium">
                      {new Date(selectedCertificate.issued_at).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(selectedCertificate.issued_at), { addSuffix: true })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <div className="mt-1">
                      {/* ✅ FIXED: getStatusBadge is now defined globally */}
                      {getStatusBadge(selectedCertificate)}
                    </div>
                    {selectedCertificate.expires_at && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {getExpiryStatus(selectedCertificate).label}
                      </p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Actions */}
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2"
                    onClick={() => {
                      if (selectedCertificate.verification_url) {
                        navigator.clipboard.writeText(selectedCertificate.verification_url);
                        addSuccess('Verification URL copied to clipboard');
                      }
                    }}
                  >
                    <Copy className="h-4 w-4" />
                    Copy Verification URL
                  </Button>
                  <Link
                    href={`/academy/certificate/verify/${selectedCertificate.certificate_number}`}
                    target="_blank"
                    className="w-full"
                  >
                    <Button variant="outline" size="sm" className="w-full gap-2">
                      <ExternalLink className="h-4 w-4" />
                      View on Site
                    </Button>
                  </Link>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5 text-primary" />
              Share Certificate
            </DialogTitle>
            <DialogDescription>
              Share this certificate verification link with the user.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex-1 p-3 bg-muted/20 rounded-lg border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Verification Link</p>
                <p className="text-sm font-mono break-all">{shareUrl}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={copyShareLink}
              >
                <Copy className="h-4 w-4" />
                Copy Link
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => {
                  if (selectedCertificate) {
                    window.open(`/academy/certificate/verify/${selectedCertificate.certificate_number}`, '_blank');
                  }
                }}
              >
                <ExternalLink className="h-4 w-4" />
                Open
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsShareDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Certificate
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the certificate for "{certificateToDelete?.user_name}" in "{certificateToDelete?.course_title}"?
              <br />
              <span className="text-muted-foreground text-sm">
                This action cannot be undone. The verification link will no longer work.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCertificate}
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
                  Delete Certificate
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}