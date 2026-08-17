'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
Eye,
GraduationCap ,
ArrowLeft,
  Shield,
  CheckCircle2,
  XCircle,
  Loader2,
  Award,
  Calendar,
  User,
  BookOpen,
  Target,
  Clock,
  Share2,
  Copy,
  Check,
  Mail,
  ExternalLink,
  Info,
  AlertCircle,
  Sparkles,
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
  FileCheck,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Undo2 as UndoIcon,
  Redo2 as RedoIcon,
  GripVertical as GripVerticalIcon,
  GripHorizontal as GripHorizontalIcon,
  HelpCircle,
  XCircle as XCircleIcon,
  Circle,
  FilterX,
  DollarSign,
  Shield as ShieldIcon,
  Zap,
  Flame,
  Rocket,
  Sparkles as SparklesIcon,
  Wand2 as Wand2Icon,
  Crown as CrownIcon,
  Trophy as TrophyIcon,
  Medal as MedalIcon,
  Gem as GemIcon,
  Diamond as DiamondIcon,
  ArrowUpRight as ArrowUpRightIcon,
  ArrowDownRight as ArrowDownRightIcon,
  Activity as ActivityIcon,
  Timer as TimerIcon,
  MessageCircle as MessageCircleIcon,
  Heart as HeartIcon,
  Plus as PlusIcon,
  Minus as MinusIcon,
  ChevronDown as ChevronDownIcon,
  ChevronUp as ChevronUpIcon,
  LayoutGrid as LayoutGridIcon,
  Sparkle as SparkleIcon,
  Wand2 as Wand2Icon2,
  Settings as SettingsIcon,
  Bookmark as BookmarkIcon,
  Tag as TagIcon,
  SortAsc as SortAscIcon,
  SortDesc as SortDescIcon,
  Columns as ColumnsIcon,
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
  GripVertical as GripVerticalIcon2,
  GripHorizontal as GripHorizontalIcon2,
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
  Globe,
  Search,
  Moon,
  Sun,
  LogIn,
  UserPlus
} from 'lucide-react';
// Remove these from lucide-react imports:
// Twitter, Linkedin, Facebook

// Add react-icons imports:
import { FaTwitter, FaLinkedin, FaFacebook } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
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
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES - Aligned with V2 Schema
// =============================================

interface CredentialVerification {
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
  // Related data
  user: {
    full_name: string;
    email: string;
    avatar_url: string | null;
  };
  exam: {
    title: string;
    assessment_type: string;
    passing_percentage: number;
  };
  result: {
    percentage: number;
    passed: boolean;
    total_questions: number;
    correct_answers: number;
    incorrect_answers: number;
    time_spent_seconds: number;
  };
  verification_count: number;
  verifications?: {
    id: string;
    verified_by: string;
    verified_at: string;
  }[];
}

// =============================================
// CONSTANTS
// =============================================

const TYPE_CONFIG = {
  course: {
    label: 'Course Certificate',
    emoji: '📚',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    borderColor: 'border-emerald-500/30',
    bgGradient: 'from-emerald-500/5 to-emerald-500/10'
  },
  professional: {
    label: 'Professional Certificate',
    emoji: '🏆',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    borderColor: 'border-amber-500/30',
    bgGradient: 'from-amber-500/5 to-amber-500/10'
  },
  certification: {
    label: 'Certification',
    emoji: '🎓',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    borderColor: 'border-purple-500/30',
    bgGradient: 'from-purple-500/5 to-purple-500/10'
  },
};

const STATUS_CONFIG = {
  active: {
    label: 'Valid',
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

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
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

function VerifyCertificateContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();
  const credentialNumber = params?.credentialNumber as string;

  // State
  const [credential, setCredential] = useState<CredentialVerification | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchCredential = useCallback(async () => {
    if (!credentialNumber) return;
    setIsLoading(true);
    setError(null);

    try {
      // Fetch credential with related data
      const { data, error: fetchError } = await supabase
        .from('academy_credentials')
        .select(`
          *,
          profiles!user_id (
            full_name,
            email,
            avatar_url
          ),
          academy_exams!exam_id (
            title,
            assessment_type,
            passing_percentage
          ),
          academy_assessment_results!result_id (
            percentage,
            passed,
            total_questions,
            correct_answers,
            incorrect_answers,
            time_spent_seconds
          ),
          academy_credential_verifications!left (
            id,
            verified_by,
            verified_at
          )
        `)
        .eq('credential_number', credentialNumber)
        .single();

      if (fetchError || !data) {
        setError('Certificate not found');
        setIsLoading(false);
        return;
      }

      // Check if credential is active and verifiable
      if (data.status === 'revoked') {
        setError('This certificate has been revoked');
        setIsLoading(false);
        return;
      }

      // Check if credential is expired
      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        setError('This certificate has expired');
        setIsLoading(false);
        return;
      }

      // Format the data
      const formattedCredential: CredentialVerification = {
        id: data.id,
        user_id: data.user_id,
        exam_id: data.exam_id,
        result_id: data.result_id,
        credential_number: data.credential_number,
        credential_type: data.credential_type,
        title: data.title,
        description: data.description,
        issued_at: data.issued_at,
        expires_at: data.expires_at,
        status: data.status,
        verification_token: data.verification_token,
        public_url: data.public_url,
        user: {
          full_name: data.profiles?.full_name || 'Anonymous',
          email: data.profiles?.email || 'No email',
          avatar_url: data.profiles?.avatar_url || null,
        },
        exam: {
          title: data.academy_exams?.title || 'Assessment',
          assessment_type: data.academy_exams?.assessment_type || 'professional',
          passing_percentage: data.academy_exams?.passing_percentage || 80,
        },
        result: {
          percentage: data.academy_assessment_results?.percentage || 0,
          passed: data.academy_assessment_results?.passed || false,
          total_questions: data.academy_assessment_results?.total_questions || 0,
          correct_answers: data.academy_assessment_results?.correct_answers || 0,
          incorrect_answers: data.academy_assessment_results?.incorrect_answers || 0,
          time_spent_seconds: data.academy_assessment_results?.time_spent_seconds || 0,
        },
        verification_count: data.academy_credential_verifications?.length || 0,
        verifications: data.academy_credential_verifications || [],
      };

      setCredential(formattedCredential);

    } catch (error: any) {
      console.error('Error fetching credential:', error);
      setError('Failed to verify certificate');
    } finally {
      setIsLoading(false);
    }
  }, [credentialNumber, supabase]);

  useEffect(() => {
    fetchCredential();
  }, [fetchCredential]);

  // ============================================
  // VERIFICATION LOGGING
  // ============================================

  const logVerification = useCallback(async () => {
    if (!credential) return;
    setIsVerifying(true);

    try {
      // Check if already verified recently (prevent spam)
      const recentVerification = credential.verifications?.some(
        v => new Date(v.verified_at).getTime() > Date.now() - 60000
      );

      if (recentVerification) {
        // Still show success but don't log again
        addSuccess('✅ Certificate verified!');
        setIsVerifying(false);
        return;
      }

      const { error } = await supabase
        .from('academy_credential_verifications')
        .insert({
          credential_id: credential.id,
          verified_by: 'public',
          ip_address: null,
          user_agent: navigator.userAgent,
        });

      if (error) throw error;

      // Update verification count
      setCredential(prev => ({
        ...prev!,
        verification_count: (prev?.verification_count || 0) + 1,
      }));

      addSuccess('✅ Certificate verified successfully!');

    } catch (error: any) {
      console.error('Error logging verification:', error);
      // Don't show error to user, verification still worked
    } finally {
      setIsVerifying(false);
    }
  }, [credential, supabase, addSuccess]);

  // Auto-log verification on load
  useEffect(() => {
    if (credential && credential.status === 'active') {
      logVerification();
    }
  }, [credential]);

  // ============================================
  // SHARE FUNCTIONS
  // ============================================

  const copyLink = async () => {
    const url = `${window.location.origin}/verify/${credentialNumber}`;
    await navigator.clipboard.writeText(url);
    setCopiedId('link');
    addSuccess('Verification link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const shareOnPlatform = (platform: string) => {
    if (!credential) return;
    const url = encodeURIComponent(`${window.location.origin}/verify/${credentialNumber}`);
    const title = encodeURIComponent(`🎓 ${credential.title} - Verified Certificate`);
    
    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      email: `mailto:?subject=${title}&body=${title}%0A%0A${url}`,
    };

    const shareUrl = shareUrls[platform];
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=500');
    }
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const getTypeConfig = (type: string) => {
    return TYPE_CONFIG[type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.certification;
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.active;
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <VerifyCertificateSkeleton />;
  }

  // ============================================
  // ERROR STATE
  // ============================================

  if (error || !credential) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="h-24 w-24 rounded-full bg-rose-500/10 flex items-center justify-center border-4 border-rose-500/20 mx-auto">
            <XCircle className="h-12 w-12 text-rose-500" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Certificate Not Found</h2>
            <p className="text-muted-foreground mt-2">
              {error || 'The certificate you\'re trying to verify doesn\'t exist or has been revoked.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/">
              <Button className="gap-2 rounded-xl">
                <ArrowLeft className="h-4 w-4" />
                Go Home
              </Button>
            </Link>
            <Button
              variant="outline"
              className="gap-2 rounded-xl"
              onClick={() => router.push('/academy')}
            >
              <GraduationCap className="h-4 w-4" />
              Browse Academy
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const typeConfig = getTypeConfig(credential.credential_type);
  const statusConfig = getStatusConfig(credential.status);
  const isValid = credential.status === 'active';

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

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 mb-4">
            <Shield className="h-4 w-4" />
            <span className="text-sm font-medium">Certificate Verification</span>
          </div>
          <h1 className="text-3xl font-bold">AI Seeker Academy</h1>
          <p className="text-muted-foreground mt-1">Verified Certificate</p>
        </div>

        {/* Certificate Card */}
        <Card className={cn(
          "relative overflow-hidden border-2 p-8 md:p-12",
          typeConfig.borderColor,
          `bg-gradient-to-br ${typeConfig.bgGradient}`,
          "bg-card/80 backdrop-blur-xl"
        )}>
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          
          {/* Top Border Decoration */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

          {/* Verification Badge */}
          <div className="flex justify-center mb-6">
            <div className={cn(
              "h-20 w-20 rounded-full flex items-center justify-center text-4xl border-4",
              isValid
                ? "bg-emerald-500/10 border-emerald-500/30"
                : "bg-amber-500/10 border-amber-500/30"
            )}>
              {isValid ? '✅' : '❌'}
            </div>
          </div>

          {/* Status */}
          <div className="text-center mb-6">
            <Badge className={cn(
              "text-lg px-6 py-2 font-bold border-0",
              statusConfig.className
            )}>
              <statusConfig.icon className="h-5 w-5 mr-2" />
              {statusConfig.label}
            </Badge>
            {isValid && (
              <p className="text-sm text-emerald-500 mt-2 flex items-center justify-center gap-1">
                <CheckCircle2 className="h-4 w-4" />
                This certificate has been verified
              </p>
            )}
          </div>

          {/* Main Content */}
          <div className="text-center space-y-6">
            {/* Type Badge */}
            <div className="flex justify-center">
              <Badge className={cn('text-sm font-semibold border-0 px-4 py-1.5', typeConfig.color)}>
                {typeConfig.emoji} {typeConfig.label}
              </Badge>
            </div>

            {/* Title */}
            <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {credential.title}
            </h2>

            {/* Recipient */}
            <div>
              <p className="text-sm text-muted-foreground">Issued to</p>
              <div className="flex items-center justify-center gap-3 mt-2">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-lg font-bold text-primary border border-primary/20 overflow-hidden">
                  {credential.user.avatar_url ? (
                    <img src={credential.user.avatar_url} alt={credential.user.full_name} className="h-full w-full object-cover" />
                  ) : (
                    getInitials(credential.user.full_name)
                  )}
                </div>
                <div className="text-left">
                  <p className="text-xl font-semibold">{credential.user.full_name}</p>
                  <p className="text-sm text-muted-foreground">{credential.user.email}</p>
                </div>
              </div>
            </div>

            {/* Score */}
            <div className="flex justify-center items-center gap-6 p-4 bg-background/50 rounded-xl border border-border/30">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">{credential.result.percentage}%</p>
                <p className="text-xs text-muted-foreground">Score</p>
              </div>
              <div className="w-px h-12 bg-border" />
              <div className="text-center">
                <p className="text-3xl font-bold text-emerald-500">
                  {credential.result.passed ? '✅' : '📚'}
                </p>
                <p className="text-xs text-muted-foreground">Status</p>
              </div>
              <div className="w-px h-12 bg-border" />
              <div className="text-center">
                <p className="text-2xl font-bold">{credential.result.correct_answers}/{credential.result.total_questions}</p>
                <p className="text-xs text-muted-foreground">Correct</p>
              </div>
            </div>

            {/* Exam Info */}
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Target className="h-4 w-4" />
                {credential.exam.title}
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {formatDate(credential.issued_at)}
              </div>
              {credential.expires_at && (
                <div className="flex items-center gap-1.5 text-amber-500">
                  <Clock className="h-4 w-4" />
                  Expires: {formatDate(credential.expires_at)}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-4 w-4" />
                Time: {formatTime(credential.result.time_spent_seconds)}
              </div>
            </div>

            {/* Certificate Number */}
            <div className="flex items-center justify-center gap-2">
              <Badge variant="outline" className="text-xs bg-background/50 font-mono">
                🏷️ {credential.credential_number}
              </Badge>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 rounded-full"
                      onClick={copyLink}
                    >
                      {copiedId === 'link' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Copy verification link</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            {/* Verification Stats */}
            <div className="flex justify-center gap-6 text-sm text-muted-foreground pt-4 border-t border-border/30">
              <div className="text-center">
                <p className="text-lg font-bold">{credential.verification_count}</p>
                <p className="text-xs">Verifications</p>
              </div>
              <div className="w-px h-10 bg-border" />
              <div className="text-center">
                <p className="text-lg font-bold">{credential.credential_type}</p>
                <p className="text-xs">Type</p>
              </div>
              <div className="w-px h-10 bg-border" />
              <div className="text-center">
                <p className="text-lg font-bold">{credential.exam.passing_percentage}%</p>
                <p className="text-xs">Passing Score</p>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-border/30">
              <p className="text-xs text-muted-foreground">
                Verified by AI Seeker Academy • {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
          <Button
            onClick={() => window.print()}
            variant="outline"
            className="gap-2 rounded-xl"
          >
            <PrinterIcon className="h-4 w-4" />
            Print
          </Button>
          <Button
            variant="outline"
            className="gap-2 rounded-xl"
            onClick={copyLink}
          >
            {copiedId === 'link' ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            Copy Link
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 rounded-xl">
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Share</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => shareOnPlatform('twitter')}>
                <FaTwitter className="h-4 w-4 mr-2 text-sky-500" />
                Twitter
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => shareOnPlatform('linkedin')}>
                <FaLinkedin className="h-4 w-4 mr-2 text-blue-600" />
                LinkedIn
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => shareOnPlatform('facebook')}>
                <FaFacebook className="h-4 w-4 mr-2 text-blue-500" />
                Facebook
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => shareOnPlatform('email')}>
                <Mail className="h-4 w-4 mr-2" />
                Email
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Link href="/academy">
            <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
              <GraduationCap className="h-4 w-4" />
              Explore Academy
            </Button>
          </Link>
        </div>

        {/* Verification History (if public) */}
        {credential.verifications && credential.verifications.length > 0 && (
          <Card className="mt-6 p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Verification History
            </h3>
            <div className="space-y-2">
              {credential.verifications.map((verification) => (
                <div key={verification.id} className="flex items-center justify-between text-sm p-2 bg-muted/10 rounded-lg border border-border/30">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-emerald-500" />
                    <span>Verified by {verification.verified_by}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(verification.verified_at)}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

// =============================================
// SKELETON
// =============================================

function VerifyCertificateSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-8">
          <Skeleton className="h-8 w-48 mx-auto rounded-xl" />
          <Skeleton className="h-4 w-32 mx-auto rounded-lg mt-2" />
        </div>
        <div className="border-2 rounded-2xl p-8 md:p-12 space-y-6">
          <Skeleton className="h-20 w-20 rounded-full mx-auto" />
          <Skeleton className="h-8 w-32 mx-auto rounded-full" />
          <Skeleton className="h-10 w-64 mx-auto rounded-lg" />
          <div className="flex justify-center gap-6">
            <Skeleton className="h-16 w-24 rounded-xl" />
            <Skeleton className="h-16 w-24 rounded-xl" />
            <Skeleton className="h-16 w-24 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function VerifyCertificatePage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Verify certificate page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <VerifyCertificateContent />
    </ErrorBoundary>
  );
}