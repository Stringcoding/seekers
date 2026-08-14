'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  GraduationCap,
  Clock,
  CheckCircle2,
  Users,
  BookOpen,
  Star,
  Brain,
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
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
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
  Search,
  Filter,
  X,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer as PrinterIcon,
  Share2,
  Copy,
  Check,
  DollarSign,
  Shield,
  CreditCard,
  ShoppingBag,
  ExternalLink,
  Mail,
  Twitter,
  Linkedin,
  Facebook,
  Instagram,
  Youtube,
  Github,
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
  Printer as PrinterIcon2,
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
  FileCheck as FileCheckIcon2,
  FileX as FileXIcon,
  FileSearch as FileSearchIcon,
  FileText as FileTextIcon2,
  FileSpreadsheet as FileSpreadsheetIcon3,
  Image as ImageIcon4,
  Video as VideoIcon3,
  Music as MusicIcon3,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  Pause,
  XCircle,
  Circle,
  FilterX,
  HelpCircle,
  AlertTriangle,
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
  Github as GithubIcon,
  Linkedin as LinkedinIcon,
  Twitter as TwitterIcon,
  Youtube as YoutubeIcon,
  Instagram as InstagramIcon,
  Facebook as FacebookIcon,
  Globe as GlobeIcon,
  MapPin as MapPinIcon,
  Phone as PhoneIcon,
  Mail as MailIcon,
  MessageSquare as MessageSquareIcon,
  ThumbsUp,
  ThumbsDown,
  Share,
  MoreHorizontal,
  MoreVertical,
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
  FileMarkdown,
  FileSpreadsheet as FileSpreadsheetIcon4,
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
  FolderTree as FolderTreeIcon,
  FolderPlus as FolderPlusIcon2,
  FolderMinus,
  FolderSearch,
  FolderCheck,
  FolderX,
  FolderClock,
  FolderUser,
  FolderLock as FolderLockIcon2,
  FolderKey,
  FolderHeart,
  FolderStar,
  FolderCog,
  FolderGit,
  FolderCloud,
  FolderDatabase,
  FolderServer,
  FolderCode,
  FolderTerminal,
  FolderGlobe,
  FolderMap,
  FolderPhone,
  FolderMail,
  FolderMessage,
  FolderShare,
  FolderMore,
  FolderRefresh,
  FolderSearch as FolderSearchIcon2,
  FolderFilter,
  FolderSliders,
  FolderX as FolderXIcon3,
  FolderCheck as FolderCheckIcon4,
  FolderPlus as FolderPlusIcon3,
  FolderMinus as FolderMinusIcon2,
  FolderClock as FolderClockIcon2,
  FolderUser as FolderUserIcon2,
  FolderLock as FolderLockIcon3,
  FolderKey as FolderKeyIcon3,
  FolderHeart as FolderHeartIcon2,
  FolderStar as FolderStarIcon2,
  FolderCog as FolderCogIcon2,
  FolderGit as FolderGitIcon2,
  FolderCloud as FolderCloudIcon2,
  FolderDatabase as FolderDatabaseIcon2,
  FolderServer as FolderServerIcon2,
  FolderCode as FolderCodeIcon2,
  FolderTerminal as FolderTerminalIcon2,
  FolderGlobe as FolderGlobeIcon2,
  FolderMap as FolderMapIcon2,
  FolderPhone as FolderPhoneIcon2,
  FolderMail as FolderMailIcon2,
  FolderMessage as FolderMessageIcon2,
  FolderShare as FolderShareIcon2,
  FolderMore as FolderMoreIcon2,
  FolderRefresh as FolderRefreshIcon2,
  DollarSign as DollarSignIcon,
  Shield as ShieldIcon,
  CreditCard as CreditCardIcon,
  ShoppingBag as ShoppingBagIcon,
  Loader2 as Loader2Icon,
  RefreshCw as RefreshCwIcon2,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ExternalLink as ExternalLinkIcon2,
  Mail as MailIcon2,
  Twitter as TwitterIcon2,
  Linkedin as LinkedinIcon2,
  Facebook as FacebookIcon2,
  Instagram as InstagramIcon2,
  Youtube as YoutubeIcon2,
  Github as GithubIcon2,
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
  FileSpreadsheet as FileSpreadsheetIcon5,
  Printer as PrinterIcon3,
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
  Image as ImageIcon5,
  Video as VideoIcon4,
  Music as MusicIcon4,
  File as FileIcon2,
  Folder as FolderIcon2,
  FolderOpen as FolderOpenIcon2,
  FolderPlus as FolderPlusIcon4,
  FilePlus as FilePlusIcon2,
  FileMinus as FileMinusIcon2,
  FileCheck as FileCheckIcon5,
  FileX as FileXIcon3,
  FileSearch as FileSearchIcon3,
  FileText as FileTextIcon4,
  FileSpreadsheet as FileSpreadsheetIcon6,
  Image as ImageIcon6,
  Video as VideoIcon5,
  Music as MusicIcon5,
  FileArchive as FileArchiveIcon3,
  FileKey as FileKeyIcon4,
  FileLock as FileLockIcon4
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
// TYPES - Aligned with V2 Schema
// =============================================

interface Credential {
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
  // Related data
  exam: {
    id: string;
    title: string;
    slug: string;
    assessment_type: string;
    passing_percentage: number;
    is_paid: boolean;
    price: number;
    currency: string;
    course: {
      title: string;
      slug: string;
    } | null;
  };
  result: {
    percentage: number;
    passed: boolean;
  };
  verification_count: number;
  // Payment info
  purchase_id?: string;
  amount_paid?: number;
  currency?: string;
  payment_status?: 'pending' | 'paid' | 'failed' | 'refunded';
}

interface Purchase {
  id: string;
  product_id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'disputed';
  created_at: string;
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
  total_paid_credentials: number;
  total_spent: number;
}

// =============================================
// CONSTANTS
// =============================================

const TYPE_CONFIG = {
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

const STATUS_CONFIG = {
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
    icon: X,
    className: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  },
};

const PAYMENT_STATUS_CONFIG = {
  paid: { label: 'Paid', icon: CheckCircle2, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  pending: { label: 'Pending', icon: Clock, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  failed: { label: 'Failed', icon: XCircle, color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  refunded: { label: 'Refunded', icon: ArrowUpRight, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
};

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'title', label: 'Title' },
  { value: 'type', label: 'Type' },
  { value: 'price', label: 'Price' },
];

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
    month: 'long',
    day: 'numeric',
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

function MyCredentialsContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  // State
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [selectedCredentialId, setSelectedCredentialId] = useState<string | null>(null);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [selectedCredentialForPayment, setSelectedCredentialForPayment] = useState<Credential | null>(null);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchMyCredentials = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      // 1. Fetch all credentials with related data
      const { data: credentialsData, error: credentialsError } = await supabase
        .from('academy_credentials')
        .select(`
          *,
          academy_exams!exam_id (
            id,
            title,
            slug,
            assessment_type,
            passing_percentage,
            is_paid,
            price,
            currency,
            academy_courses!left (
              title,
              slug
            )
          ),
          academy_assessment_results!result_id (
            percentage,
            passed
          ),
          academy_credential_verifications(count)
        `)
        .eq('user_id', user.id)
        .order('issued_at', { ascending: false });

      if (credentialsError) throw credentialsError;

      // 2. Fetch purchases to check payment status
      const { data: purchasesData, error: purchasesError } = await supabase
        .from('academy_purchases')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false });

      if (!purchasesError && purchasesData) {
        setPurchases(purchasesData);
      }

      // 3. Process credentials with payment info
      const processedCredentials = credentialsData?.map((cred: any) => {
        const exam = cred.academy_exams;
        const course = exam?.academy_courses;
        const result = cred.academy_assessment_results;
        const verificationCount = cred.academy_credential_verifications?.[0]?.count || 0;

        // Find purchase for this exam
        const purchase = purchasesData?.find(p => p.product_id === exam?.id);

        return {
          ...cred,
          exam: {
            ...exam,
            course: course || null,
          },
          result: result || { percentage: 0, passed: false },
          verification_count: verificationCount,
          purchase_id: purchase?.id || null,
          amount_paid: purchase?.amount || null,
          currency: purchase?.currency || exam?.currency || 'USD',
          payment_status: purchase ? 'paid' : (exam?.is_paid ? 'pending' : 'not_required'),
        };
      }) || [];

      setCredentials(processedCredentials);

      // 4. Calculate stats
      const total = processedCredentials.length;
      const active = processedCredentials.filter((c: any) => c.status === 'active').length;
      const expired = processedCredentials.filter((c: any) => c.status === 'expired').length;
      const revoked = processedCredentials.filter((c: any) => c.status === 'revoked').length;
      
      const certifications = processedCredentials.filter((c: any) => c.credential_type === 'certification').length;
      const professional = processedCredentials.filter((c: any) => c.credential_type === 'professional').length;
      const course = processedCredentials.filter((c: any) => c.credential_type === 'course').length;

      const totalVerifications = processedCredentials.reduce(
        (sum: number, c: any) => sum + (c.verification_count || 0), 
        0
      );

      const totalPaidCredentials = processedCredentials.filter((c: any) => c.payment_status === 'paid').length;
      const totalSpent = purchasesData?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;

      setStats({
        total,
        active,
        expired,
        revoked,
        certifications,
        professional,
        course,
        total_verifications: totalVerifications,
        total_paid_credentials: totalPaidCredentials,
        total_spent: totalSpent,
      });

    } catch (error: any) {
      console.error('Error fetching credentials:', error);
      addError('Failed to load your credentials');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    fetchMyCredentials();
  }, [fetchMyCredentials]);

  // ============================================
  // HELPERS
  // ============================================

  const getTypeConfig = (type: string) => {
    return TYPE_CONFIG[type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.certification;
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.active;
  };

  const getPaymentStatusConfig = (status: string) => {
    return PAYMENT_STATUS_CONFIG[status as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG.pending;
  };

  const copyLink = async (credentialId: string) => {
    const url = `${window.location.origin}/academy/certificates/${credentialId}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(credentialId);
    addSuccess('Certificate link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const shareCredential = (credentialId: string) => {
    setSelectedCredentialId(credentialId);
    setShowShareDialog(true);
  };

  const viewPaymentDetails = (credential: Credential) => {
    setSelectedCredentialForPayment(credential);
    setShowPaymentDialog(true);
  };

  // ============================================
  // FILTER & SORT
  // ============================================

  const filteredCredentials = useMemo(() => {
    let filtered = [...credentials];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c =>
        c.title.toLowerCase().includes(query) ||
        c.credential_number.toLowerCase().includes(query) ||
        c.exam?.title?.toLowerCase().includes(query) ||
        c.exam?.course?.title?.toLowerCase().includes(query)
      );
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(c => c.credential_type === typeFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }

    // Payment filter
    if (paymentFilter !== 'all') {
      if (paymentFilter === 'paid') {
        filtered = filtered.filter(c => c.payment_status === 'paid');
      } else if (paymentFilter === 'unpaid') {
        filtered = filtered.filter(c => c.payment_status === 'pending' || c.payment_status === 'not_required');
      } else if (paymentFilter === 'free') {
        filtered = filtered.filter(c => c.payment_status === 'not_required');
      }
    }

    // Sort
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => new Date(b.issued_at).getTime() - new Date(a.issued_at).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.issued_at).getTime() - new Date(b.issued_at).getTime());
        break;
      case 'title':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'type':
        filtered.sort((a, b) => {
          const order = { certification: 0, professional: 1, course: 2 };
          return (order[a.credential_type as keyof typeof order] || 3) - (order[b.credential_type as keyof typeof order] || 3);
        });
        break;
      case 'price':
        filtered.sort((a, b) => (a.amount_paid || 0) - (b.amount_paid || 0));
        break;
      default:
        break;
    }

    return filtered;
  }, [credentials, searchQuery, typeFilter, statusFilter, paymentFilter, sortBy]);

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <MyCredentialsSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">My Credentials</h1>
              <p className="text-muted-foreground text-sm mt-1">
                View and manage your certificates and achievements
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="gap-2 rounded-xl"
                onClick={() => window.print()}
              >
                <PrinterIcon className="h-4 w-4" />
                Print All
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats with Payment Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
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
              label="Verifications"
              value={stats.total_verifications}
              icon={Eye}
              color="blue"
            />
            <StatCard
              label="Paid Credentials"
              value={stats.total_paid_credentials}
              icon={CreditCard}
              color="emerald"
            />
            <StatCard
              label="Total Spent"
              value={formatCurrency(stats.total_spent)}
              icon={DollarSign}
              color="rose"
            />
          </div>
        </div>
      )}

      {/* Filters with Payment Filter */}
      <div className="container mx-auto px-4 pb-8 max-w-7xl">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search credentials by title or certificate number..."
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
              <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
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
              <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="revoked">Revoked</SelectItem>
              </SelectContent>
            </Select>

            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
                <SelectItem value="free">Free</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-10 w-[140px] rounded-xl border-border/60 bg-background/50">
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
            Showing <span className="font-medium">{filteredCredentials.length}</span> of{' '}
            <span className="font-medium">{credentials.length}</span> credentials
          </p>
          {filteredCredentials.length !== credentials.length && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('all');
                setStatusFilter('all');
                setPaymentFilter('all');
                setSortBy('recent');
              }}
              className="text-xs"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Credentials Grid/List */}
        {filteredCredentials.length > 0 ? (
          <div className={cn(
            "gap-4",
            viewMode === 'grid'
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              : "space-y-4"
          )}>
            {filteredCredentials.map((credential) => {
              const typeConfig = getTypeConfig(credential.credential_type);
              const statusConfig = getStatusConfig(credential.status);
              const paymentConfig = getPaymentStatusConfig(credential.payment_status || 'pending');
              const isPaid = credential.payment_status === 'paid';
              const isFree = credential.payment_status === 'not_required';
              const needsPayment = credential.exam?.is_paid && !isPaid && credential.payment_status !== 'not_required';

              if (viewMode === 'list') {
                return (
                  <CredentialListItem
                    key={credential.id}
                    credential={credential}
                    typeConfig={typeConfig}
                    statusConfig={statusConfig}
                    paymentConfig={paymentConfig}
                    isPaid={isPaid}
                    isFree={isFree}
                    needsPayment={needsPayment}
                    onCopyLink={copyLink}
                    onShare={shareCredential}
                    onViewPayment={viewPaymentDetails}
                    copiedId={copiedId}
                  />
                );
              }

              return (
                <CredentialGridItem
                  key={credential.id}
                  credential={credential}
                  typeConfig={typeConfig}
                  statusConfig={statusConfig}
                  paymentConfig={paymentConfig}
                  isPaid={isPaid}
                  isFree={isFree}
                  needsPayment={needsPayment}
                  onCopyLink={copyLink}
                  onShare={shareCredential}
                  onViewPayment={viewPaymentDetails}
                  copiedId={copiedId}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            typeFilter={typeFilter}
            statusFilter={statusFilter}
            paymentFilter={paymentFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setTypeFilter('all');
              setStatusFilter('all');
              setPaymentFilter('all');
            }}
          />
        )}
      </div>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <Share2 className="h-5 w-5 text-primary" />
              </div>
              Share Certificate
            </DialogTitle>
            <DialogDescription>
              Share your certificate with the world
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {selectedCredentialId && (() => {
              const credential = credentials.find(c => c.id === selectedCredentialId);
              if (!credential) return null;
              const url = `${window.location.origin}/academy/certificates/${credential.id}`;
              const shareText = `🎓 I earned "${credential.title}" certification! #AISeeker`;

              return (
                <>
                  <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
                    <p className="font-medium text-sm">{credential.title}</p>
                    <p className="text-xs text-muted-foreground font-mono mt-1">
                      {credential.credential_number}
                    </p>
                    {credential.payment_status === 'paid' && (
                      <Badge className="mt-2 bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                        ✅ Paid Credential
                      </Badge>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      onClick={() => {
                        navigator.clipboard.writeText(url);
                        addSuccess('Link copied to clipboard');
                        setShowShareDialog(false);
                      }}
                      className="gap-2 rounded-xl"
                    >
                      <Copy className="h-4 w-4" />
                      Copy Link
                    </Button>

                    <div className="grid grid-cols-3 gap-2">
                      <Button
                        variant="outline"
                        className="gap-2 rounded-xl"
                        onClick={() => {
                          window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`, '_blank');
                          setShowShareDialog(false);
                        }}
                      >
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                      </Button>
                      <Button
                        variant="outline"
                        className="gap-2 rounded-xl"
                        onClick={() => {
                          window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
                          setShowShareDialog(false);
                        }}
                      >
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                        </svg>
                      </Button>
                      <Button
                        variant="outline"
                        className="gap-2 rounded-xl"
                        onClick={() => {
                          window.open(`mailto:?subject=${encodeURIComponent(shareText)}&body=${encodeURIComponent(`${shareText}\n\n${url}`)}`, '_blank');
                          setShowShareDialog(false);
                        }}
                      >
                        <Mail className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowShareDialog(false)} className="rounded-xl">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Details Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <CreditCard className="h-5 w-5 text-primary" />
              Payment Details
            </DialogTitle>
            <DialogDescription>
              Payment information for this credential
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {selectedCredentialForPayment && (
              <>
                <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
                  <p className="font-medium text-sm">{selectedCredentialForPayment.title}</p>
                  <p className="text-xs text-muted-foreground font-mono mt-1">
                    {selectedCredentialForPayment.credential_number}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 bg-muted/10 rounded-xl border border-border/30">
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge className={selectedCredentialForPayment.payment_status === 'paid' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}>
                      {selectedCredentialForPayment.payment_status === 'paid' ? '✅ Paid' : 
                       selectedCredentialForPayment.payment_status === 'not_required' ? 'Free' : 'Pending'}
                    </Badge>
                  </div>
                  <div className="p-3 bg-muted/10 rounded-xl border border-border/30">
                    <p className="text-xs text-muted-foreground">Amount</p>
                    <p className="font-bold text-amber-500">
                      {selectedCredentialForPayment.amount_paid 
                        ? formatCurrency(selectedCredentialForPayment.amount_paid, selectedCredentialForPayment.currency)
                        : selectedCredentialForPayment.exam?.is_paid 
                          ? formatCurrency(selectedCredentialForPayment.exam.price, selectedCredentialForPayment.exam.currency)
                          : 'Free'}
                    </p>
                  </div>
                </div>

                {selectedCredentialForPayment.purchase_id && (
                  <div className="p-3 bg-muted/10 rounded-xl border border-border/30">
                    <p className="text-xs text-muted-foreground">Purchase ID</p>
                    <p className="text-xs font-mono">{selectedCredentialForPayment.purchase_id}</p>
                  </div>
                )}

                {selectedCredentialForPayment.exam?.is_paid && !selectedCredentialForPayment.purchase_id && (
                  <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-muted-foreground">
                      <p className="font-medium text-amber-500">Payment Pending</p>
                      <p className="leading-relaxed mt-0.5">
                        This credential is for a premium assessment but payment hasn't been recorded yet.
                      </p>
                    </div>
                  </div>
                )}

                {selectedCredentialForPayment.exam?.is_paid && selectedCredentialForPayment.purchase_id && (
                  <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/20 flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-muted-foreground">
                      <p className="font-medium text-emerald-500">Payment Confirmed</p>
                      <p className="leading-relaxed mt-0.5">
                        This credential was earned through a paid assessment.
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPaymentDialog(false)} className="rounded-xl">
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

function StatCard({ label, value, icon: Icon, color = 'primary' }: any) {
  const colorClasses = {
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

function CredentialGridItem({
  credential,
  typeConfig,
  statusConfig,
  paymentConfig,
  isPaid,
  isFree,
  needsPayment,
  onCopyLink,
  onShare,
  onViewPayment,
  copiedId,
}: any) {
  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group">
      <div className={cn(
        "relative p-6 border-b-2",
        typeConfig.borderColor,
        `bg-gradient-to-br ${typeConfig.bgGradient}`
      )}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-background/80 flex items-center justify-center text-2xl border border-border/30">
              {typeConfig.emoji}
            </div>
            <div>
              <Badge className={cn('text-[10px] font-semibold border-0', typeConfig.color)}>
                {typeConfig.emoji} {typeConfig.label}
              </Badge>
              <Badge className={cn('text-[10px] font-semibold border-0 ml-1', statusConfig.className)}>
                <statusConfig.icon className="h-3 w-3 mr-1" />
                {statusConfig.label}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {isPaid && (
              <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Paid
              </Badge>
            )}
            {isFree && (
              <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[10px]">
                Free
              </Badge>
            )}
            {needsPayment && (
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px] animate-pulse">
                <Lock className="h-3 w-3 mr-1" />
                Payment Pending
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <Link href={`/academy/certificates/${credential.id}`}>
          <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1">
            {credential.title}
          </h3>
        </Link>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-mono">{credential.credential_number}</span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
          <span>{formatDate(credential.issued_at)}</span>
          {credential.expires_at && (
            <>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <span>Expires: {formatDate(credential.expires_at)}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground">Score:</span>
            <span className={cn(
              "font-semibold",
              credential.result?.percentage >= (credential.exam?.passing_percentage || 80)
                ? "text-emerald-500"
                : "text-amber-500"
            )}>
              {credential.result?.percentage || 0}%
            </span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1">
            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">{credential.verification_count || 0} verifications</span>
          </div>
          {credential.amount_paid && (
            <>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-1 text-amber-500">
                <DollarSign className="h-3.5 w-3.5" />
                <span>{formatCurrency(credential.amount_paid, credential.currency)}</span>
              </div>
            </>
          )}
        </div>

        {credential.exam?.course && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{credential.exam.course.title}</span>
          </div>
        )}

        <div className="flex items-center gap-2 pt-2 border-t border-border/30">
          <Link href={`/academy/certificates/${credential.id}`} className="flex-1">
            <Button className="w-full gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/80 shadow-primary/30">
              <Eye className="h-3.5 w-3.5" />
              View Certificate
            </Button>
          </Link>
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-xl"
            onClick={() => onViewPayment(credential)}
          >
            <CreditCard className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-xl"
            onClick={() => onCopyLink(credential.id)}
          >
            {copiedId === credential.id ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-xl"
            onClick={() => onShare(credential.id)}
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function CredentialListItem({
  credential,
  typeConfig,
  statusConfig,
  paymentConfig,
  isPaid,
  isFree,
  needsPayment,
  onCopyLink,
  onShare,
  onViewPayment,
  copiedId,
}: any) {
  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="h-12 w-12 rounded-full bg-background/80 flex items-center justify-center text-2xl border border-border/30">
            {typeConfig.emoji}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={cn('text-[10px] font-semibold border-0', typeConfig.color)}>
              {typeConfig.emoji} {typeConfig.label}
            </Badge>
            <Badge className={cn('text-[10px] font-semibold border-0', statusConfig.className)}>
              <statusConfig.icon className="h-3 w-3 mr-1" />
              {statusConfig.label}
            </Badge>
            {isPaid && (
              <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Paid
              </Badge>
            )}
            {isFree && (
              <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[10px]">
                Free
              </Badge>
            )}
            {needsPayment && (
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px] animate-pulse">
                <Lock className="h-3 w-3 mr-1" />
                Payment Pending
              </Badge>
            )}
          </div>
          <Link href={`/academy/certificates/${credential.id}`}>
            <h3 className="font-semibold hover:text-primary transition-colors mt-1">
              {credential.title}
            </h3>
          </Link>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="font-mono">{credential.credential_number}</span>
            <span>•</span>
            <span>Issued: {formatDate(credential.issued_at)}</span>
            {credential.expires_at && (
              <>
                <span>•</span>
                <span>Expires: {formatDate(credential.expires_at)}</span>
              </>
            )}
            <span>•</span>
            <span className={cn(
              "font-medium",
              credential.result?.percentage >= (credential.exam?.passing_percentage || 80)
                ? "text-emerald-500"
                : "text-amber-500"
            )}>
              Score: {credential.result?.percentage || 0}%
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {credential.verification_count || 0} verifications
            </span>
            {credential.amount_paid && (
              <>
                <span>•</span>
                <span className="text-amber-500">
                  {formatCurrency(credential.amount_paid, credential.currency)}
                </span>
              </>
            )}
            {credential.exam?.course && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5" />
                  {credential.exam.course.title}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Link href={`/academy/certificates/${credential.id}`}>
            <Button className="gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/80 shadow-primary/30">
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>
          </Link>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-xl"
            onClick={() => onViewPayment(credential)}
          >
            <CreditCard className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-xl"
            onClick={() => onCopyLink(credential.id)}
          >
            {copiedId === credential.id ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-xl"
            onClick={() => onShare(credential.id)}
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function EmptyState({ searchQuery, typeFilter, statusFilter, paymentFilter, onClearFilters }: any) {
  const hasFilters = searchQuery || typeFilter !== 'all' || statusFilter !== 'all' || paymentFilter !== 'all';

  return (
    <Card className="p-12 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center border border-border/30">
          <Award className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">
            {hasFilters ? 'No matching credentials' : 'No credentials yet'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {hasFilters
              ? 'Try adjusting your search or filters to see more results'
              : 'Complete and pass assessments to earn credentials'}
          </p>
        </div>
        {hasFilters ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="rounded-xl mt-2"
          >
            Clear filters
          </Button>
        ) : (
          <Link href="/academy/assessments">
            <Button className="rounded-xl gap-2">
              <Target className="h-4 w-4" />
              Browse Assessments
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

function MyCredentialsSkeleton() {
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
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-80 rounded-2xl" />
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

export default function MyCredentialsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('My credentials page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <MyCredentialsContent />
    </ErrorBoundary>
  );
}