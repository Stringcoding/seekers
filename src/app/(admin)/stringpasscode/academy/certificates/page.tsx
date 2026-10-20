'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import  Image  from 'next/image';
import {
  Award,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Search,
  Filter,
  X,
  RefreshCw,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Users,
  BookOpen,
  FileText,
  Copy,
  Check,
  AlertCircle,
  AlertTriangle,
  Info,
  Save,
  List,
  LayoutGrid,
  ExternalLink,
  Lock,
  Tag,
  Star,
  Crown,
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
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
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
  FileCheck,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Undo2,
  Redo2,
  GripVertical,
  GripHorizontal,
  HelpCircle,
  Sparkles,
  Wand2,
  Shield,
  Zap,
  Flame,
  Rocket,
  Coffee,
  Target,
  Users as UsersIcon,
  Award as AwardIcon,
  Brain,
  DollarSign,
  CreditCard,
  ShoppingBag,
  Wallet,
  Printer,
  Download,
  Send,
  Archive,
  Settings,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity as ActivityIcon,
  Calendar as CalendarIcon,
  Clock as ClockIcon,
  MessageSquare,
  ExternalLink as ExternalLinkIcon,
  Mail,
  Globe,
  MapPin,
  Phone,
  User,
  Bookmark,
  Tag as TagIcon,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet as FileSpreadsheetIcon,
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
  Image as ImageIcon3,
  Video as VideoIcon2,
  Music as MusicIcon2,
  File as FileIcon,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  FolderPlus as FolderPlusIcon,
  FilePlus as FilePlusIcon,
  FileMinus as FileMinusIcon,
  FileCheck as FileCheckIcon,
  FileX as FileXIcon,
  FileSearch as FileSearchIcon,
  FileText as FileTextIcon2,
  FileSpreadsheet as FileSpreadsheetIcon2,
  Image as ImageIcon4,
  Video as VideoIcon3,
  Music as MusicIcon3,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  Shield as ShieldIcon,
  Crown as CrownIcon,
  Sparkles as SparklesIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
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
// SUPABASE CLIENT - Stable reference outside component
// =============================================

const supabase = createClient();

// =============================================
// TYPES
// =============================================

interface Certificate {
  id: string;
  user_id: string;
  exam_id: string;
  result_id: string;
  credential_number: string;
  credential_type: 'course' | 'professional' | 'certification';
  title: string;
  description: string | null;
  issued_at: string;
  expires_at: string | null;
  status: 'active' | 'revoked' | 'expired';
  verification_token: string;
  public_url: string | null;
  created_at: string;
  // Joined data
  user: {
    id: string;
    full_name: string;
    email: string;
    avatar_url: string | null;
  };
  exam: {
    id: string;
    title: string;
    slug: string;
    assessment_type: string;
    passing_percentage: number;
    course: {
      id: string;
      title: string;
      slug: string;
    } | null;
  };
  result: {
    percentage: number;
    passed: boolean;
    total_questions: number;
    correct_answers: number;
  };
  verification_count: number;
}

interface Stats {
  total: number;
  active: number;
  expired: number;
  revoked: number;
  certifications: number;
  professional: number;
  course: number;
  total_verifications: number;
  issued_this_month: number;
  issued_this_week: number;
}

// =============================================
// CONSTANTS
// =============================================

const TYPE_CONFIG: Record<string, { label: string; emoji: string; color: string; icon: React.ComponentType<{ className?: string }>; borderColor: string; bgGradient: string }> = {
  course: {
    label: 'Course Certificate',
    emoji: '📚',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    icon: BookOpen,
    borderColor: 'border-emerald-500/30',
    bgGradient: 'from-emerald-500/5 to-emerald-500/10'
  },
  professional: {
    label: 'Professional Certificate',
    emoji: '🏆',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    icon: Trophy,
    borderColor: 'border-amber-500/30',
    bgGradient: 'from-amber-500/5 to-amber-500/10'
  },
  certification: {
    label: 'Certification',
    emoji: '🎓',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    icon: Award,
    borderColor: 'border-purple-500/30',
    bgGradient: 'from-purple-500/5 to-purple-500/10'
  },
};

const STATUS_CONFIG: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; className: string }> = {
  active: {
    label: 'Active',
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  },
  expired: {
    label: 'Expired',
    icon: Clock,
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  },
  revoked: {
    label: 'Revoked',
    icon: XCircle,
    className: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  },
};

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'title', label: 'Title' },
  { value: 'type', label: 'Type' },
  { value: 'verifications', label: 'Most Verified' },
];

const ITEMS_PER_PAGE = 12;

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const formatShortDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// =============================================
// MAIN COMPONENT
// =============================================

function AdminCertificatesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addError, addSuccess } = useToast();
  const { user, isAdmin } = useAuth();

  // State
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');
  const [typeFilter, setTypeFilter] = useState(searchParams?.get('type') || 'all');
  const [statusFilter, setStatusFilter] = useState(searchParams?.get('status') || 'all');
  const [sortBy, setSortBy] = useState(searchParams?.get('sort') || 'recent');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showRevokeDialog, setShowRevokeDialog] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showVerifyDialog, setShowVerifyDialog] = useState(false);
  const [verificationUrl, setVerificationUrl] = useState('');

  // Ref to track filter changes
  const prevFilters = useRef({
    searchQuery: '',
    typeFilter: 'all',
    statusFilter: 'all',
    sortBy: 'recent',
  });

  // ============================================
  // FETCH DATA - Single effect with Promise.all
  // ============================================
  //
  // IMPORTANT:
  // The component already starts with isLoading = true
  // so we don't need to set it again in the effect.

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        // Build query
        let query = supabase
          .from('academy_credentials')
          .select(`
            *,
            profiles!user_id (
              id,
              full_name,
              email,
              avatar_url
            ),
            academy_exams!exam_id (
              id,
              title,
              slug,
              assessment_type,
              passing_percentage,
              academy_courses!left (
                id,
                title,
                slug
              )
            ),
            academy_assessment_results!result_id (
              percentage,
              passed,
              total_questions,
              correct_answers
            ),
            academy_credential_verifications(count)
          `, { count: 'exact' });

        // Search
        if (searchQuery) {
          const queryText = searchQuery.toLowerCase();
          query = query.or(
            `profiles.full_name.ilike.%${queryText}%,` +
            `profiles.email.ilike.%${queryText}%,` +
            `title.ilike.%${queryText}%,` +
            `credential_number.ilike.%${queryText}%`
          );
        }

        // Type filter
        if (typeFilter !== 'all') {
          query = query.eq('credential_type', typeFilter);
        }

        // Status filter
        if (statusFilter !== 'all') {
          query = query.eq('status', statusFilter);
        }

        // Sorting
        switch (sortBy) {
          case 'recent':
            query = query.order('issued_at', { ascending: false });
            break;
          case 'oldest':
            query = query.order('issued_at', { ascending: true });
            break;
          case 'title':
            query = query.order('title', { ascending: true });
            break;
          case 'type':
            query = query.order('credential_type', { ascending: true });
            break;
          case 'verifications':
            query = query.order('verification_count', { ascending: false });
            break;
          default:
            query = query.order('issued_at', { ascending: false });
        }

        // Pagination
        const from = (currentPage - 1) * ITEMS_PER_PAGE;
        const to = from + ITEMS_PER_PAGE - 1;
        query = query.range(from, to);

        // Fetch stats
        const statsQuery = supabase
          .from('academy_credentials')
          .select('status, credential_type, issued_at');

        // Fetch verifications count
        const verificationsQuery = supabase
          .from('academy_credential_verifications')
          .select('*', { count: 'exact', head: true });

        // Fetch all in parallel
        const [
          certificatesResult,
          statsResult,
          verificationsResult
        ] = await Promise.all([
          query,
          statsQuery,
          verificationsQuery
        ]);

        if (cancelled) return;

        // ========================================
        // PROCESS CERTIFICATES
        // ========================================

        if (certificatesResult.error) {
          console.error('Error fetching certificates:', certificatesResult.error);
          addError('Failed to load certificates');
        } else {
          const processedCertificates = certificatesResult.data?.map((cert: any) => ({
            ...cert,
            user: cert.profiles || { 
              id: cert.user_id, 
              full_name: 'Unknown', 
              email: 'unknown@email.com',
              avatar_url: null 
            },
            exam: {
              ...cert.academy_exams,
              course: cert.academy_exams?.academy_courses || null,
            },
            result: cert.academy_assessment_results || {
              percentage: 0,
              passed: false,
              total_questions: 0,
              correct_answers: 0,
            },
            verification_count: cert.academy_credential_verifications?.[0]?.count || 0,
          })) || [];

          setCertificates(processedCertificates);
          setTotalCount(certificatesResult.count || 0);
        }

        // ========================================
        // PROCESS STATS
        // ========================================

        if (statsResult.error) {
          console.error('Error fetching stats:', statsResult.error);
        } else {
          const data = statsResult.data || [];
          const total = data.length;
          const active = data.filter(c => c.status === 'active').length;
          const expired = data.filter(c => c.status === 'expired').length;
          const revoked = data.filter(c => c.status === 'revoked').length;
          
          const certifications = data.filter(c => c.credential_type === 'certification').length;
          const professional = data.filter(c => c.credential_type === 'professional').length;
          const course = data.filter(c => c.credential_type === 'course').length;

          // This month and week
          const now = new Date();
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
          const weekStart = new Date(now);
          weekStart.setDate(weekStart.getDate() - 7);

          const issuedThisMonth = data.filter(c => new Date(c.issued_at) >= monthStart).length;
          const issuedThisWeek = data.filter(c => new Date(c.issued_at) >= weekStart).length;

          setStats({
            total,
            active,
            expired,
            revoked,
            certifications,
            professional,
            course,
            total_verifications: verificationsResult.count || 0,
            issued_this_month: issuedThisMonth,
            issued_this_week: issuedThisWeek,
          });
        }

      } catch (error: any) {
        if (!cancelled) {
          console.error('Error fetching data:', error);
          addError('Failed to load data');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchData();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, addError, searchQuery, typeFilter, statusFilter, sortBy, currentPage]);

  // ============================================
  // RESET PAGE WHEN FILTERS CHANGE
  // ============================================

  useEffect(() => {
    if (!isAdmin) return;

    const currentFilters = {
      searchQuery,
      typeFilter,
      statusFilter,
      sortBy,
    };

    const prev = prevFilters.current;

    const filtersChanged =
      prev.searchQuery !== currentFilters.searchQuery ||
      prev.typeFilter !== currentFilters.typeFilter ||
      prev.statusFilter !== currentFilters.statusFilter ||
      prev.sortBy !== currentFilters.sortBy;

    if (filtersChanged) {
      prevFilters.current = currentFilters;
      setCurrentPage(1);
    }
  }, [isAdmin, searchQuery, typeFilter, statusFilter, sortBy]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (typeFilter !== 'all') params.set('type', typeFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (sortBy !== 'recent') params.set('sort', sortBy);
    if (currentPage > 1) params.set('page', String(currentPage));
    
    const newUrl = `/stringpasscode/academy/certificates${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [searchQuery, typeFilter, statusFilter, sortBy, currentPage]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleRefresh = () => {
    setIsLoading(true);
  };

  const handleRevokeCertificate = async () => {
    if (!selectedCertificate) return;
    setIsRevoking(true);

    try {
      const { error } = await supabase
        .from('academy_credentials')
        .update({
          status: 'revoked',
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedCertificate.id);

      if (error) throw error;

      addSuccess(`Certificate revoked successfully`);
      setShowRevokeDialog(false);
      setSelectedCertificate(null);
      setIsLoading(true);

    } catch (error: any) {
      console.error('Error revoking certificate:', error);
      addError('Failed to revoke certificate');
    } finally {
      setIsRevoking(false);
    }
  };

  const handleRestoreCertificate = async (id: string) => {
    try {
      const { error } = await supabase
        .from('academy_credentials')
        .update({
          status: 'active',
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      addSuccess('Certificate restored successfully');
      setIsLoading(true);

    } catch (error: any) {
      console.error('Error restoring certificate:', error);
      addError('Failed to restore certificate');
    }
  };

  const copyCertificateLink = async (certificate: Certificate) => {
    const url = `${window.location.origin}/verify/${certificate.credential_number}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(certificate.id);
    addSuccess('Verification link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const rows = [
        ['Certificate Number', 'Title', 'Type', 'Student', 'Email', 'Status', 'Issued Date', 'Expiry Date', 'Verifications', 'Score'],
      ];

      certificates.forEach((cert) => {
        rows.push([
          cert.credential_number,
          cert.title,
          cert.credential_type,
          cert.user.full_name || 'Unknown',
          cert.user.email || '',
          cert.status,
          formatDate(cert.issued_at),
          cert.expires_at ? formatDate(cert.expires_at) : 'N/A',
          String(cert.verification_count),
          `${cert.result.percentage}%`,
        ]);
      });

      const csv = rows.map(row => row.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificates-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      
      addSuccess('Certificates exported successfully');

    } catch (error) {
      console.error('Error exporting certificates:', error);
      addError('Failed to export certificates');
    } finally {
      setIsExporting(false);
    }
  };

  const handleVerifyCertificate = (certificate: Certificate) => {
    setSelectedCertificate(certificate);
    setVerificationUrl(`${window.location.origin}/verify/${certificate.credential_number}`);
    setShowVerifyDialog(true);
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const getTypeConfig = (type: string) => {
    return TYPE_CONFIG[type] || TYPE_CONFIG.certification;
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status] || STATUS_CONFIG.active;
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
          <p className="text-muted-foreground">You don&apos;t have permission to manage certificates.</p>
          <Button onClick={() => router.push('/stringpasscode/academy')} className="rounded-xl">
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
    return <AdminCertificatesSkeleton />;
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
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Certificates</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Manage all issued certificates and verifications
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                className="gap-2 rounded-xl"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                disabled={isExporting || certificates.length === 0}
                className="gap-2 rounded-xl"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-3">
            <StatCard
              label="Total"
              value={stats.total}
              icon={Award}
              color="primary"
            />
            <StatCard
              label="Active"
              value={stats.active}
              icon={CheckCircle2}
              color="emerald"
            />
            <StatCard
              label="Expired"
              value={stats.expired}
              icon={Clock}
              color="amber"
            />
            <StatCard
              label="Revoked"
              value={stats.revoked}
              icon={XCircle}
              color="rose"
            />
            <StatCard
              label="Certifications"
              value={stats.certifications}
              icon={GraduationCap}
              color="purple"
            />
            <StatCard
              label="Professional"
              value={stats.professional}
              icon={Trophy}
              color="amber"
            />
            <StatCard
              label="Course"
              value={stats.course}
              icon={BookOpen}
              color="emerald"
            />
            <StatCard
              label="Verifications"
              value={stats.total_verifications}
              icon={Eye}
              color="blue"
            />
            <StatCard
              label="Issued (Month)"
              value={stats.issued_this_month}
              icon={Calendar}
              color="purple"
            />
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by student, certificate number, or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-background/50 border-border/40 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30"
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
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="course">Course</SelectItem>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="certification">Certification</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="revoked">Revoked</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 w-35 rounded-xl border-border/60 bg-background/50">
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

            <div className="flex gap-0.5 border border-border/40 rounded-xl p-0.5 bg-background/50">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  viewMode === 'grid'
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  viewMode === 'list'
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                )}
              >
                <ListIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{certificates.length}</span> of{' '}
            <span className="font-medium">{totalCount}</span> certificates
          </p>
          {certificates.length !== totalCount && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('all');
                setStatusFilter('all');
                setSortBy('recent');
              }}
              className="text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Certificates View */}
        {certificates.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {certificates.map((certificate) => (
                <CertificateGridCard
                  key={certificate.id}
                  certificate={certificate}
                  onCopyLink={copyCertificateLink}
                  onRevoke={() => {
                    setSelectedCertificate(certificate);
                    setShowRevokeDialog(true);
                  }}
                  onRestore={handleRestoreCertificate}
                  onVerify={handleVerifyCertificate}
                  copiedId={copiedId}
                  getTypeConfig={getTypeConfig}
                  getStatusConfig={getStatusConfig}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {certificates.map((certificate) => (
                <CertificateListItem
                  key={certificate.id}
                  certificate={certificate}
                  onCopyLink={copyCertificateLink}
                  onRevoke={() => {
                    setSelectedCertificate(certificate);
                    setShowRevokeDialog(true);
                  }}
                  onRestore={handleRestoreCertificate}
                  onVerify={handleVerifyCertificate}
                  copiedId={copiedId}
                  getTypeConfig={getTypeConfig}
                  getStatusConfig={getStatusConfig}
                />
              ))}
            </div>
          )
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            typeFilter={typeFilter}
            statusFilter={statusFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setTypeFilter('all');
              setStatusFilter('all');
              setSortBy('recent');
            }}
          />
        )}

        {/* Pagination */}
        {totalCount > ITEMS_PER_PAGE && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-border/30">
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {Math.ceil(totalCount / ITEMS_PER_PAGE)}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="gap-1 rounded-xl"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => p + 1)}
                disabled={currentPage * ITEMS_PER_PAGE >= totalCount}
                className="gap-1 rounded-xl"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Revoke Dialog */}
      <Dialog open={showRevokeDialog} onOpenChange={setShowRevokeDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              </div>
              Revoke Certificate
            </DialogTitle>
            <DialogDescription>
              This will permanently revoke this certificate. This action can be undone.
            </DialogDescription>
          </DialogHeader>

          {selectedCertificate && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
                <p className="font-medium text-sm">{selectedCertificate.title}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedCertificate.user.full_name} • {selectedCertificate.credential_number}
                </p>
                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                  <Badge className={cn('text-[10px] font-medium border-0', getStatusConfig(selectedCertificate.status).className)}>
                    {(() => {
                      const StatusIcon = getStatusConfig(selectedCertificate.status).icon;
                      return <StatusIcon className="h-3 w-3 mr-1" />;
                    })()}
                    {getStatusConfig(selectedCertificate.status).label}
                  </Badge>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <span>Issued: {formatDate(selectedCertificate.issued_at)}</span>
                </div>
              </div>

              <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <div className="text-xs text-muted-foreground">
                  <p className="font-medium text-amber-500">⚠️ Warning</p>
                  <p className="leading-relaxed mt-0.5">
                    Revoking this certificate will make it invalid. The student will be notified 
                    and the verification page will show &quot;Revoked&quot; status.
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowRevokeDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRevokeCertificate}
              disabled={isRevoking}
              className="rounded-xl gap-2"
            >
              {isRevoking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Revoking...
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" />
                  Revoke Certificate
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Verify Dialog */}
      <Dialog open={showVerifyDialog} onOpenChange={setShowVerifyDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <Eye className="h-5 w-5 text-primary" />
              Verification Link
            </DialogTitle>
            <DialogDescription>
              Share this link for certificate verification
            </DialogDescription>
          </DialogHeader>

          {selectedCertificate && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
                <p className="font-medium text-sm">{selectedCertificate.title}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedCertificate.user.full_name} • {selectedCertificate.credential_number}
                </p>
              </div>

              <div className="flex items-center gap-2 p-3 bg-muted/20 rounded-xl border border-border/30">
                <Input
                  value={verificationUrl}
                  readOnly
                  className="bg-transparent border-0 focus-visible:ring-0 text-sm font-mono"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(verificationUrl);
                    addSuccess('Verification link copied!');
                  }}
                  className="shrink-0"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 gap-2 rounded-xl"
                  onClick={() => window.open(verificationUrl, '_blank')}
                >
                  <ExternalLink className="h-4 w-4" />
                  Open
                </Button>
                <Button
                  className="flex-1 gap-2 rounded-xl bg-linear-to-r from-primary to-primary/80"
                  onClick={() => {
                    navigator.clipboard.writeText(verificationUrl);
                    addSuccess('Verification link copied!');
                  }}
                >
                  <Copy className="h-4 w-4" />
                  Copy Link
                </Button>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowVerifyDialog(false)} className="rounded-xl">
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
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'emerald' | 'amber' | 'blue' | 'purple' | 'rose';
}

function StatCard({ label, value, icon: Icon, color = 'primary' }: StatCardProps) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/5 text-primary border-primary/20',
    emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
    amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
    blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
    purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
    rose: 'bg-rose-500/5 text-rose-500 border-rose-500/20',
  };

  return (
    <Card className="p-3 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-2">
        <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", colorClasses[color])}>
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

interface CertificateGridCardProps {
  certificate: Certificate;
  onCopyLink: (cert: Certificate) => void;
  onRevoke: () => void;
  onRestore: (id: string) => void;
  onVerify: (cert: Certificate) => void;
  copiedId: string | null;
  getTypeConfig: (type: string) => { label: string; emoji: string; color: string; icon: React.ComponentType<{ className?: string }>; borderColor: string; bgGradient: string };
  getStatusConfig: (status: string) => { label: string; icon: React.ComponentType<{ className?: string }>; className: string };
}

function CertificateGridCard({
  certificate,
  onCopyLink,
  onRevoke,
  onRestore,
  onVerify,
  copiedId,
  getTypeConfig,
  getStatusConfig,
}: CertificateGridCardProps) {
  const typeConfig = getTypeConfig(certificate.credential_type);
  const statusConfig = getStatusConfig(certificate.status);

  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group">
      <div className={cn(
        "relative p-4 border-b-2",
        typeConfig.borderColor,
        `bg-linear-to-br ${typeConfig.bgGradient}`
      )}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-background/80 flex items-center justify-center text-xl border border-border/30">
              {typeConfig.emoji}
            </div>
            <div>
              <Badge className={cn('text-[10px] font-medium border-0', typeConfig.color)}>
                {typeConfig.emoji} {typeConfig.label}
              </Badge>
              <Badge className={cn('text-[10px] font-medium border-0 ml-1', statusConfig.className)}>
                {(() => {
                  const StatusIcon = statusConfig.icon;
                  return <StatusIcon className="h-3 w-3 mr-1" />;
                })()}
                {statusConfig.label}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg"
                    onClick={() => onVerify(certificate)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Verify</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg"
                    onClick={() => onCopyLink(certificate)}
                  >
                    {copiedId === certificate.id ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy link</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onVerify(certificate)}>
                  <Eye className="h-4 w-4 mr-2" />
                  Verify
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onCopyLink(certificate)}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Link
                </DropdownMenuItem>
                {certificate.status === 'revoked' ? (
                  <DropdownMenuItem onClick={() => onRestore(certificate.id)}>
                    <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                    Restore
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={onRevoke} className="text-rose-500">
                    <XCircle className="h-4 w-4 mr-2" />
                    Revoke
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <Link href={`/verify/${certificate.credential_number}`}>
          <h3 className="font-semibold hover:text-primary transition-colors line-clamp-1">
            {certificate.title}
          </h3>
        </Link>

        <div className="flex items-center gap-2 text-sm">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-6 w-6 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20 overflow-hidden shrink-0">
              {certificate.user.avatar_url ? (
                <Image src={certificate.user.avatar_url} alt={certificate.user.full_name} className="h-full w-full object-cover" />
              ) : (
                getInitials(certificate.user.full_name)
              )}
            </div>
            <span className="text-sm truncate">{certificate.user.full_name}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="font-mono">{certificate.credential_number}</span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
          <span>{formatShortDate(certificate.issued_at)}</span>
          {certificate.expires_at && (
            <>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <span>Expires: {formatShortDate(certificate.expires_at)}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1">
            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">{certificate.verification_count}</span>
          </div>
          <div className="w-px h-3 bg-border" />
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground">Score:</span>
            <span className="font-medium text-emerald-500">{certificate.result.percentage}%</span>
          </div>
          {certificate.exam.course && (
            <>
              <div className="w-px h-3 bg-border" />
              <span className="text-muted-foreground truncate max-w-25">
                {certificate.exam.course.title}
              </span>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

interface CertificateListItemProps {
  certificate: Certificate;
  onCopyLink: (cert: Certificate) => void;
  onRevoke: () => void;
  onRestore: (id: string) => void;
  onVerify: (cert: Certificate) => void;
  copiedId: string | null;
  getTypeConfig: (type: string) => { label: string; emoji: string; color: string; icon: React.ComponentType<{ className?: string }>; borderColor: string; bgGradient: string };
  getStatusConfig: (status: string) => { label: string; icon: React.ComponentType<{ className?: string }>; className: string };
}

function CertificateListItem({
  certificate,
  onCopyLink,
  onRevoke,
  onRestore,
  onVerify,
  copiedId,
  getTypeConfig,
  getStatusConfig,
}: CertificateListItemProps) {
  const typeConfig = getTypeConfig(certificate.credential_type);
  const statusConfig = getStatusConfig(certificate.status);

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <div className="flex items-center gap-3 shrink-0">
          <div className="h-10 w-10 rounded-full bg-background/80 flex items-center justify-center text-xl border border-border/30">
            {typeConfig.emoji}
          </div>
          <Badge className={cn('text-[10px] font-medium border-0', statusConfig.className)}>
            {(() => {
              const StatusIcon = statusConfig.icon;
              return <StatusIcon className="h-3 w-3 mr-1" />;
            })()}
            {statusConfig.label}
          </Badge>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link href={`/verify/${certificate.credential_number}`}>
              <h3 className="font-semibold hover:text-primary transition-colors">
                {certificate.title}
              </h3>
            </Link>
            <Badge className={cn('text-[10px] font-medium border-0', typeConfig.color)}>
              {typeConfig.emoji} {typeConfig.label}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <div className="h-5 w-5 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center text-[8px] font-bold text-primary border border-primary/20 overflow-hidden">
                {certificate.user.avatar_url ? (
                  <Image src={certificate.user.avatar_url} alt={certificate.user.full_name} className="h-full w-full object-cover" width={20} height={20} />
                ) : (
                  getInitials(certificate.user.full_name)
                )}
              </div>
              <span>{certificate.user.full_name}</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="font-mono">{certificate.credential_number}</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span>Issued: {formatShortDate(certificate.issued_at)}</span>
            {certificate.expires_at && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span>Expires: {formatShortDate(certificate.expires_at)}</span>
              </>
            )}
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {certificate.verification_count}
            </span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="flex items-center gap-1">
              Score: <span className="font-medium text-emerald-500">{certificate.result.percentage}%</span>
            </span>
            {certificate.exam.course && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <span className="truncate max-w-25">{certificate.exam.course.title}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onVerify(certificate)}
            className="gap-1 rounded-lg text-xs h-8"
          >
            <Eye className="h-3.5 w-3.5" />
            Verify
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => onCopyLink(certificate)}
          >
            {copiedId === certificate.id ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onVerify(certificate)}>
                <Eye className="h-4 w-4 mr-2" />
                Verify
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCopyLink(certificate)}>
                <Copy className="h-4 w-4 mr-2" />
                Copy Link
              </DropdownMenuItem>
              {certificate.status === 'revoked' ? (
                <DropdownMenuItem onClick={() => onRestore(certificate.id)}>
                  <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                  Restore
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={onRevoke} className="text-rose-500">
                  <XCircle className="h-4 w-4 mr-2" />
                  Revoke
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
}

interface EmptyStateProps {
  searchQuery: string;
  typeFilter: string;
  statusFilter: string;
  onClearFilters: () => void;
}

function EmptyState({ searchQuery, typeFilter, statusFilter, onClearFilters }: EmptyStateProps) {
  const hasFilters = searchQuery || typeFilter !== 'all' || statusFilter !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <Award className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching certificates' : 'No certificates yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Certificates will appear here when students complete assessments'}
          </p>
        </div>
        {hasFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="rounded-xl mt-2"
          >
            Clear filters
          </Button>
        )}
      </div>
    </Card>
  );
}

function AdminCertificatesSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-24 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-3 mt-6">
          {[...Array(9)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
            <Skeleton className="h-10 w-35 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminCertificatesPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Admin certificates page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminCertificatesContent />
    </ErrorBoundary>
  );
}