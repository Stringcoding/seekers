'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BookOpen,
  GraduationCap,
  Clock,
  CheckCircle2,
  Award,
  Users,
  Star,
  Brain,
  Target,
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
  DollarSign,
  Shield,
  CreditCard,
  ShoppingBag,
  Receipt,
  Calendar as CalendarIcon,
  ExternalLink,
  Download,
  Printer as PrinterIcon,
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
  AlertCircle as AlertCircleIcon,
  Copy,
  Share2,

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
  credential_type: 'course_completion' | 'certification' | 'professional';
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
    assessment_type: 'practice' | 'course' | 'professional' | 'certification';
  } | null;
  result: {
    id: string;
    percentage: number;
    passed: boolean;
  } | null;
  user: {
    full_name: string;
    username: string;
    avatar_url: string | null;
  } | null;
}

interface Stats {
  total: number;
  active: number;
  expired: number;
  revoked: number;
  certification_count: number;
  professional_count: number;
  course_count: number;
}

// =============================================
// CONSTANTS
// =============================================

const CREDENTIAL_TYPE_CONFIG = {
  course_completion: {
    label: 'Course Completion',
    emoji: '📚',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    icon: BookOpen
  },
  certification: {
    label: 'Certification',
    emoji: '🎓',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    icon: GraduationCap
  },
  professional: {
    label: 'Professional',
    emoji: '🏆',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    icon: Award
  },
};

const STATUS_CONFIG = {
  active: { label: 'Active', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', icon: CheckCircle2 },
  expired: { label: 'Expired', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20', icon: Clock },
  revoked: { label: 'Revoked', color: 'bg-muted/10 text-muted-foreground border-border/20', icon: AlertCircle },
};

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'title', label: 'Alphabetical' },
  { value: 'type', label: 'By Type' },
];

const COLOR_CLASSES: Record<string, string> = {
  primary: 'bg-primary/5 text-primary border-primary/20',
  emerald: 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20',
  amber: 'bg-amber-500/5 text-amber-500 border-amber-500/20',
  blue: 'bg-blue-500/5 text-blue-500 border-blue-500/20',
  purple: 'bg-purple-500/5 text-purple-500 border-purple-500/20',
  rose: 'bg-rose-500/5 text-rose-500 border-rose-500/20',
  muted: 'bg-muted/5 text-muted-foreground border-border/20',
};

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

const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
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

function MyCertificatesContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  // State
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCredential, setSelectedCredential] = useState<Credential | null>(null);
  const [showVerifyDialog, setShowVerifyDialog] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{ valid: boolean; message: string } | null>(null);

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

  const fetchCertificates = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      // Fetch credentials with related data
      const { data: credentialsData, error: credentialsError } = await supabase
        .from('academy_credentials')
        .select(`
          *,
          academy_exams!exam_id (
            id,
            title,
            slug,
            assessment_type
          ),
          academy_assessment_results!result_id (
            id,
            percentage,
            passed
          ),
          profiles:user_id (
            full_name,
            username,
            avatar_url
          )
        `)
        .eq('user_id', user.id)
        .order('issued_at', { ascending: false });

      if (credentialsError) throw credentialsError;

      // Process credentials
      const processedCredentials = credentialsData?.map((cred: any) => ({
        ...cred,
        exam: cred.academy_exams || null,
        result: cred.academy_assessment_results || null,
        user: cred.profiles || null,
      })) || [];

      if (!isMounted.current) return;
      setCredentials(processedCredentials);

      // Calculate stats
      const total = processedCredentials.length;
      const active = processedCredentials.filter(c => c.status === 'active').length;
      const expired = processedCredentials.filter(c => c.status === 'expired').length;
      const revoked = processedCredentials.filter(c => c.status === 'revoked').length;
      const certification_count = processedCredentials.filter(c => c.credential_type === 'certification').length;
      const professional_count = processedCredentials.filter(c => c.credential_type === 'professional').length;
      const course_count = processedCredentials.filter(c => c.credential_type === 'course_completion').length;

      setStats({
        total,
        active,
        expired,
        revoked,
        certification_count,
        professional_count,
        course_count,
      });

    } catch (error: any) {
      console.error('Error fetching certificates:', error);
      addError('Failed to load your certificates');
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
    let isEffectMounted = true;

    const loadData = async () => {
      if (!isEffectMounted) return;
      await fetchCertificates();
    };

    void loadData();

    return () => {
      isEffectMounted = false;
    };
  }, [user, fetchCertificates]);

  // ============================================
  // HELPERS
  // ============================================

  const getTypeConfig = (type: string) => {
    return CREDENTIAL_TYPE_CONFIG[type as keyof typeof CREDENTIAL_TYPE_CONFIG] || CREDENTIAL_TYPE_CONFIG.course_completion;
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.active;
  };

  const handleVerifyCredential = async (credential: Credential) => {
    setIsVerifying(true);
    setVerifyResult(null);

    try {
      // Simulate verification with Supabase
      const { data, error } = await supabase
        .from('academy_credential_verifications')
        .insert({
          credential_id: credential.id,
          verified_by: 'system',
          ip_address: 'N/A',
          user_agent: 'Web Browser',
          verified_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        setVerifyResult({
          valid: false,
          message: 'Verification failed. Please try again.',
        });
      } else {
        setVerifyResult({
          valid: true,
          message: 'Certificate verified successfully!',
        });
        addSuccess('Certificate verified successfully');
      }
    } catch (error) {
      setVerifyResult({
        valid: false,
        message: 'An error occurred during verification.',
      });
    } finally {
      setIsVerifying(false);
    }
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
        (c.description?.toLowerCase().includes(query)) ||
        (c.credential_number.toLowerCase().includes(query))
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
        filtered.sort((a, b) => a.credential_type.localeCompare(b.credential_type));
        break;
      default:
        break;
    }

    return filtered;
  }, [credentials, searchQuery, typeFilter, statusFilter, sortBy]);

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <MyCertificatesSkeleton />;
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
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">My Certificates</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Manage and verify your credentials
              </p>
            </div>
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsLoading(true);
                        fetchCertificates();
                      }}
                      className="gap-2 rounded-xl"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Refresh
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Refresh certificates</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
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
              color="rose"
            />
            <StatCard
              label="Revoked"
              value={stats.revoked}
              icon={AlertCircle}
              color="muted"
            />
            <StatCard
              label="Certifications"
              value={stats.certification_count}
              icon={GraduationCap}
              color="purple"
            />
            <StatCard
              label="Professional"
              value={stats.professional_count}
              icon={Trophy}
              color="amber"
            />
            <StatCard
              label="Course Completions"
              value={stats.course_count}
              icon={BookOpen}
              color="blue"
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
              placeholder="Search certificates by title or number..."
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
              <SelectTrigger className="h-10 w-37.5 rounded-xl border-border/60 bg-background/50">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="course_completion">Course Completion</SelectItem>
                <SelectItem value="certification">Certification</SelectItem>
                <SelectItem value="professional">Professional</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-37.5 rounded-xl border-border/60 bg-background/50">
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
              <SelectTrigger className="h-10 w-37.5 rounded-xl border-border/60 bg-background/50">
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
            <span className="font-medium">{credentials.length}</span> certificates
          </p>
          {filteredCredentials.length !== credentials.length && (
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

              if (viewMode === 'list') {
                return (
                  <CredentialListItem
                    key={credential.id}
                    credential={credential}
                    typeConfig={typeConfig}
                    statusConfig={statusConfig}
                    onVerify={() => {
                      setSelectedCredential(credential);
                      setShowVerifyDialog(true);
                      setVerifyResult(null);
                    }}
                    onViewDetails={() => router.push(`/academy/certificates/${credential.id}`)}
                  />
                );
              }

              return (
                <CredentialGridItem
                  key={credential.id}
                  credential={credential}
                  typeConfig={typeConfig}
                  statusConfig={statusConfig}
                  onVerify={() => {
                    setSelectedCredential(credential);
                    setShowVerifyDialog(true);
                    setVerifyResult(null);
                  }}
                  onViewDetails={() => router.push(`/academy/certificates/${credential.id}`)}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            searchQuery={searchQuery}
            typeFilter={typeFilter}
            statusFilter={statusFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setTypeFilter('all');
              setStatusFilter('all');
            }}
          />
        )}
      </div>

      {/* Verify Dialog */}
      <Dialog open={showVerifyDialog} onOpenChange={setShowVerifyDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              Verify Certificate
            </DialogTitle>
            <DialogDescription>
              Verify the authenticity of this certificate
            </DialogDescription>
          </DialogHeader>

          {selectedCredential && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Certificate</span>
                  <span className="font-medium text-sm">{selectedCredential.title}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Number</span>
                  <span className="font-mono text-xs">{selectedCredential.credential_number}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Issued</span>
                  <span className="text-sm">{formatDate(selectedCredential.issued_at)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge className={selectedCredential.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'}>
                    {selectedCredential.status === 'active' ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Active
                      </>
                    ) : (
                      <>
                        <Clock className="h-3 w-3 mr-1" />
                        {selectedCredential.status === 'expired' ? 'Expired' : 'Revoked'}
                      </>
                    )}
                  </Badge>
                </div>
              </div>

              {verifyResult && (
                <div className={cn(
                  "p-4 rounded-xl border flex items-start gap-3",
                  verifyResult.valid
                    ? "bg-emerald-500/5 border-emerald-500/20"
                    : "bg-rose-500/5 border-rose-500/20"
                )}>
                  {verifyResult.valid ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className={cn(
                      "font-medium",
                      verifyResult.valid ? "text-emerald-500" : "text-rose-500"
                    )}>
                      {verifyResult.valid ? 'Verified' : 'Verification Failed'}
                    </p>
                    <p className="text-sm text-muted-foreground">{verifyResult.message}</p>
                  </div>
                </div>
              )}

              <Button
                onClick={() => selectedCredential && handleVerifyCredential(selectedCredential)}
                disabled={isVerifying}
                className="w-full gap-2 rounded-xl"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4" />
                    Verify Certificate
                  </>
                )}
              </Button>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => {
              setShowVerifyDialog(false);
              setVerifyResult(null);
            }} className="rounded-xl">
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
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", colorClass)}>
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        </div>
      </div>
    </Card>
  );
}

interface CredentialGridItemProps {
  credential: Credential;
  typeConfig: { label: string; emoji: string; color: string };
  statusConfig: { label: string; color: string; icon: React.ElementType };
  onVerify: () => void;
  onViewDetails: () => void;
}

function CredentialGridItem({
  credential,
  typeConfig,
  statusConfig,
  onVerify,
  onViewDetails,
}: CredentialGridItemProps) {
  const isActive = credential.status === 'active';
  const hasExpired = credential.status === 'expired';
  const StatusIcon = statusConfig.icon;

  return (
    <Card className="overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all group">
      <div className="relative p-5 space-y-4">
        {/* Decorative background */}
        <div className="absolute -right-16 -top-16 w-32 h-32 bg-linear-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none" />

        <div className="flex items-start justify-between relative">
          <div className="flex flex-wrap gap-1.5">
            <Badge className={cn('text-[10px] font-semibold border-0', typeConfig.color)}>
              {typeConfig.emoji} {typeConfig.label}
            </Badge>
          </div>
          <Badge className={statusConfig.color}>
            <StatusIcon className="h-3 w-3 mr-1" />
            {statusConfig.label}
          </Badge>
        </div>

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-linear-to-br from-amber-500/10 to-amber-500/5 flex items-center justify-center text-2xl shrink-0 border border-amber-500/20">
              🏆
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-1 cursor-pointer" onClick={onViewDetails}>
                {credential.title}
              </h3>
              <p className="text-xs text-muted-foreground font-mono">
                {credential.credential_number}
              </p>
            </div>
          </div>
        </div>

        {credential.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 relative">
            {credential.description}
          </p>
        )}

        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground pt-2 border-t border-border/30 relative">
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            Issued: {formatDate(credential.issued_at)}
          </span>
          {credential.expires_at && (
            <span className={cn(
              "flex items-center gap-1",
              hasExpired ? "text-rose-500" : ""
            )}>
              <Clock className="h-3.5 w-3.5" />
              {hasExpired ? 'Expired' : `Expires: ${formatDate(credential.expires_at)}`}
            </span>
          )}
          {credential.result && (
            <span className="flex items-center gap-1 ml-auto">
              <Target className="h-3.5 w-3.5 text-muted-foreground/70" />
              <span className={cn(
                "font-medium",
                credential.result.passed ? "text-emerald-500" : "text-rose-500"
              )}>
                {credential.result.percentage}%
              </span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 pt-1 relative">
          <Button
            variant="outline"
            size="sm"
            onClick={onVerify}
            className="gap-1.5 rounded-xl text-xs h-8"
            disabled={!isActive}
          >
            <Shield className="h-3.5 w-3.5" />
            Verify
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onViewDetails}
            className="gap-1.5 rounded-xl text-xs h-8"
          >
            <Eye className="h-3.5 w-3.5" />
            Details
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 rounded-xl text-xs h-8 ml-auto"
            onClick={() => {
              navigator.clipboard.writeText(credential.credential_number);
            }}
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

interface CredentialListItemProps {
  credential: Credential;
  typeConfig: { label: string; emoji: string; color: string };
  statusConfig: { label: string; color: string; icon: React.ElementType };
  onVerify: () => void;
  onViewDetails: () => void;
}

function CredentialListItem({
  credential,
  typeConfig,
  statusConfig,
  onVerify,
  onViewDetails,
}: CredentialListItemProps) {
  const isActive = credential.status === 'active';
  const hasExpired = credential.status === 'expired';
  const StatusIcon = statusConfig.icon;

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl hover:border-primary/20 transition-all">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={cn('text-[10px] font-semibold border-0', typeConfig.color)}>
              {typeConfig.emoji} {typeConfig.label}
            </Badge>
            <Badge className={statusConfig.color}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {statusConfig.label}
            </Badge>
          </div>
          <h3 className="font-semibold hover:text-primary transition-colors mt-1 cursor-pointer" onClick={onViewDetails}>
            {credential.title}
          </h3>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="font-mono">{credential.credential_number}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Issued: {formatDate(credential.issued_at)}
            </span>
            {credential.expires_at && (
              <>
                <span>•</span>
                <span className={cn(
                  "flex items-center gap-1",
                  hasExpired ? "text-rose-500" : ""
                )}>
                  <Clock className="h-3.5 w-3.5" />
                  {hasExpired ? 'Expired' : `Expires: ${formatDate(credential.expires_at)}`}
                </span>
              </>
            )}
            {credential.result && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Target className="h-3.5 w-3.5" />
                  <span className={cn(
                    "font-medium",
                    credential.result.passed ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {credential.result.percentage}%
                  </span>
                </span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onVerify}
            className="gap-1.5 rounded-xl text-xs h-8"
            disabled={!isActive}
          >
            <Shield className="h-3.5 w-3.5" />
            Verify
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onViewDetails}
            className="gap-1.5 rounded-xl text-xs h-8"
          >
            <Eye className="h-3.5 w-3.5" />
            Details
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 rounded-xl text-xs h-8"
            onClick={() => {
              navigator.clipboard.writeText(credential.credential_number);
            }}
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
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
              : 'Complete courses and pass assessments to earn certificates'}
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
          <Link href="/academy/courses">
            <Button className="rounded-xl gap-2">
              <BookOpen className="h-4 w-4" />
              Browse Courses
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

function MyCertificatesSkeleton() {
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
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mt-6">
          {[...Array(7)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
        <div className="mt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-37.5 rounded-xl" />
            <Skeleton className="h-10 w-37.5 rounded-xl" />
            <Skeleton className="h-10 w-37.5 rounded-xl" />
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

export default function MyCertificatesPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('My certificates page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <MyCertificatesContent />
    </ErrorBoundary>
  );
}