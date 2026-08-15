'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { FaTwitter, FaLinkedin } from "react-icons/fa"; // ✅ Added social icons
import {
  Award,
  ChevronLeft,
  Clock,
  Calendar,
  Users,
  BookOpen,
  Star,
  CheckCircle2,
  Brain,
  Lock,
  Play,
  Share2,
  Copy,
  Check,
  Eye,
  Info,
  AlertCircle,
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
  Download,
  Printer as PrinterIcon,
  Mail,
  ExternalLink,
  QrCode,
  BadgeCheck,
  Shield,
  Sparkles,
  Crown,
  Gem as GemIcon,
  Star as StarIcon,
  Medal as MedalIcon,
  Trophy as TrophyIcon
} from 'lucide-react';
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
  profiles?: {
    full_name: string;
    email: string;
    avatar_url: string | null;
  };
  academy_exams?: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    assessment_type: string;
    passing_percentage: number;
  };
  academy_assessment_results?: {
    id: string;
    percentage: number;
    passed: boolean;
    total_questions: number;
    correct_answers: number;
    incorrect_answers: number;
    time_spent_seconds: number;
    skill_scores: Record<string, number>;
  };
}

interface VerificationLog {
  id: string;
  credential_id: string;
  verified_by: string;
  ip_address: string | null;
  user_agent: string | null;
  verified_at: string;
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

function CertificateContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();
  const credentialId = params?.credentialId as string;

  // State
  const [credential, setCredential] = useState<Credential | null>(null);
  const [verificationLogs, setVerificationLogs] = useState<VerificationLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showVerifyDialog, setShowVerifyDialog] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Refs
  const fetchedRef = useRef(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchCredential = useCallback(async () => {
    if (!credentialId) return;
    setIsLoading(true);

    try {
      // 1. Fetch credential with related data
      const { data, error } = await supabase
        .from('academy_credentials')
        .select(`
          *,
          profiles!user_id (
            full_name,
            email,
            avatar_url
          ),
          academy_exams!exam_id (
            id,
            title,
            slug,
            description,
            assessment_type,
            passing_percentage
          ),
          academy_assessment_results!result_id (
            id,
            percentage,
            passed,
            total_questions,
            correct_answers,
            incorrect_answers,
            time_spent_seconds,
            skill_scores
          )
        `)
        .eq('id', credentialId)
        .single();

      if (error || !data) {
        addError('Certificate not found');
        router.push('/dashboard/academy');
        return;
      }

      setCredential(data);

      // 2. Fetch verification logs (only if user owns it)
      if (user && data.user_id === user.id) {
        const { data: logs, error: logsError } = await supabase
          .from('academy_credential_verifications')
          .select('*')
          .eq('credential_id', credentialId)
          .order('verified_at', { ascending: false });

        if (!logsError && logs) {
          setVerificationLogs(logs);
        }
      }

    } catch (error: any) {
      console.error('Error fetching credential:', error);
      addError('Failed to load certificate');
    } finally {
      setIsLoading(false);
    }
  }, [credentialId, supabase, addError, router, user]);

  // ✅ FIXED: Use setTimeout to break synchronous state updates
  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      const timer = setTimeout(() => {
        fetchCredential();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchCredential]);

  // ============================================
  // VERIFICATION
  // ============================================

  const verifyCredential = async () => {
    if (!credential) return;
    setIsVerifying(true);

    try {
      // Log verification
      const { error } = await supabase
        .from('academy_credential_verifications')
        .insert({
          credential_id: credential.id,
          verified_by: 'public',
          ip_address: null,
          user_agent: navigator.userAgent,
        });

      if (error) throw error;

      addSuccess('✅ Certificate verified successfully!');
      setShowVerifyDialog(false);
      fetchCredential();

    } catch (error: any) {
      console.error('Error verifying credential:', error);
      addError('Failed to verify certificate');
    } finally {
      setIsVerifying(false);
    }
  };

  // ============================================
  // HELPERS
  // ============================================

  const copyLink = async () => {
    const url = `${window.location.origin}/academy/certificates/${credentialId}`;
    await navigator.clipboard.writeText(url);
    setCopiedId('link');
    addSuccess('Certificate link copied to clipboard');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const shareOnPlatform = (platform: string) => {
    if (!credential) return;
    const url = encodeURIComponent(`${window.location.origin}/academy/certificates/${credentialId}`);
    const title = encodeURIComponent(`🎓 I earned "${credential.title}" certification!`);
    
    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      email: `mailto:?subject=${title}&body=${title}%0A%0A${url}`,
    };

    const shareUrl = shareUrls[platform];
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=500');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderTypeBadge = () => {
    if (!credential) return null;
    const config = TYPE_CONFIG[credential.credential_type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.certification;
    return (
      <Badge className={cn('text-sm font-semibold border-0 px-4 py-1.5', config.color)}>
        {config.emoji} {config.label}
      </Badge>
    );
  };

  const getStatusBadge = () => {
    if (!credential) return null;
    switch (credential.status) {
      case 'active':
        return (
          <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case 'expired':
        return (
          <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
            <Clock className="h-3 w-3 mr-1" />
            Expired
          </Badge>
        );
      case 'revoked':
        return (
          <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">
            <AlertCircle className="h-3 w-3 mr-1" />
            Revoked
          </Badge>
        );
      default:
        return null;
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <CertificateSkeleton />;
  }

  if (!credential) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center border border-border/30 mx-auto">
            <Award className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold">Certificate Not Found</h2>
          <p className="text-muted-foreground">The certificate you&apos;re looking for doesn&apos;t exist.</p>
          <Button onClick={() => router.push('/dashboard/academy')} className="rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const exam = credential.academy_exams;
  const result = credential.academy_assessment_results;
  const profile = credential.profiles;
  const isOwner = user?.id === credential.user_id;
  const config = TYPE_CONFIG[credential.credential_type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.certification;

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background print:bg-white print:p-8">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Back Button */}
      <div className="container mx-auto px-4 pt-6 max-w-4xl print:hidden">
        <Link href="/dashboard/academy">
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground rounded-xl -ml-3">
            <ChevronLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-4xl print:max-w-none print:px-0">
        {/* Certificate Card */}
        <div className={cn(
          "relative overflow-hidden rounded-3xl border-2 p-8 md:p-12 print:border print:rounded-none print:p-8",
          config.borderColor,
          `bg-gradient-to-br ${config.bgGradient}`,
          "bg-card/80 backdrop-blur-xl"
        )}>
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          
          {/* Top Border Decoration */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">
                <Award className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Certificate of Achievement</h1>
                <p className="text-xs text-muted-foreground">AI Seeker Academy</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {renderTypeBadge()}
              {getStatusBadge()}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Main Content */}
          <div className="text-center space-y-6">
            {/* Badge/Icon */}
            <div className="flex justify-center">
              <div className={cn(
                "h-24 w-24 rounded-full flex items-center justify-center text-5xl border-4",
                config.borderColor,
                `bg-gradient-to-br ${config.bgGradient}`
              )}>
                {config.emoji}
              </div>
            </div>

            {/* Title */}
            <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {credential.title}
            </h2>

            {/* Recipient */}
            <div>
              <p className="text-sm text-muted-foreground">Presented to</p>
              <p className="text-2xl font-semibold">
                {profile?.full_name || 'Student'}
              </p>
              {profile?.email && (
                <p className="text-sm text-muted-foreground">{profile.email}</p>
              )}
            </div>

            {/* Score */}
            {result && (
              <div className="flex justify-center items-center gap-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary">{result.percentage}%</p>
                  <p className="text-xs text-muted-foreground">Score</p>
                </div>
                <div className="w-px h-12 bg-border" />
                <div className="text-center">
                  <p className="text-3xl font-bold text-emerald-500">
                    {result.passed ? '✅' : '📚'}
                  </p>
                  <p className="text-xs text-muted-foreground">Status</p>
                </div>
                <div className="w-px h-12 bg-border" />
                <div className="text-center">
                  <p className="text-2xl font-bold">{result.correct_answers}/{result.total_questions}</p>
                  <p className="text-xs text-muted-foreground">Correct</p>
                </div>
              </div>
            )}

            {/* Exam Info */}
            {exam && (
              <div className="flex flex-wrap justify-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <BookOpen className="h-4 w-4" />
                  {exam.title}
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
              </div>
            )}

            {/* Credential Number */}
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
                      className="h-6 w-6 rounded-full"
                      onClick={copyLink}
                    >
                      {copiedId === 'link' ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Copy credential number</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            {/* Verification Status */}
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4 text-emerald-500" />
              <span>Verified by AI Seeker Academy</span>
              {!isOwner && (
                <Button
                  variant="link"
                  size="sm"
                  className="text-xs"
                  onClick={() => setShowVerifyDialog(true)}
                >
                  Verify this certificate →
                </Button>
              )}
            </div>

            {/* Signature / Footer */}
            <div className="pt-4 border-t border-border/30">
              <div className="flex justify-center items-center gap-8 text-sm">
                <div className="text-center">
                  <div className="w-32 h-0.5 bg-primary/30 mx-auto mb-1" />
                  <p className="text-muted-foreground">AI Seeker Academy</p>
                  <p className="text-[10px] text-muted-foreground/60">Issuing Authority</p>
                </div>
                <div className="text-center">
                  <div className="w-32 h-0.5 bg-primary/30 mx-auto mb-1" />
                  <p className="text-muted-foreground">Certificate ID</p>
                  <p className="text-[10px] text-muted-foreground/60 font-mono">
                    {credential.credential_number}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mt-6 print:hidden">
          <Button
            onClick={handlePrint}
            className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-primary/30"
          >
            <PrinterIcon className="h-4 w-4" />
            Print Certificate
          </Button>
          <Button variant="outline" className="rounded-xl gap-2">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl gap-2 border-border/40"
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
                <Button variant="outline" size="sm" className="rounded-xl border-border/40">
                  <Share2 className="h-4 w-4" />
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
                <DropdownMenuItem onClick={() => shareOnPlatform('email')}>
                  <Mail className="h-4 w-4 mr-2" />
                  Email
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Verification Logs (Owner Only) */}
        {isOwner && verificationLogs.length > 0 && (
          <Card className="mt-6 p-6 bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl print:hidden">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Verification History
            </h3>
            <div className="space-y-2">
              {verificationLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between text-sm p-2 bg-muted/10 rounded-lg border border-border/30">
                  <div className="flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4 text-emerald-500" />
                    <span>Verified by {log.verified_by}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(log.verified_at)}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Related Assessment Link */}
        {exam && (
          <div className="mt-4 print:hidden">
            <Link href={`/academy/assessments/${exam.slug}`}>
              <Button variant="link" className="gap-2 text-muted-foreground hover:text-primary">
                <Eye className="h-4 w-4" />
                View Related Assessment
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Verify Dialog */}
      <Dialog open={showVerifyDialog} onOpenChange={setShowVerifyDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <Shield className="h-5 w-5 text-emerald-500" />
              </div>
              Verify Certificate
            </DialogTitle>
            <DialogDescription>
              Confirm that this certificate is valid and issued by AI Seeker Academy.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
              <p className="font-medium text-sm">{credential.title}</p>
              <p className="text-sm text-muted-foreground">
                Holder: {profile?.full_name || 'Student'}
              </p>
              <p className="text-xs text-muted-foreground font-mono mt-1">
                {credential.credential_number}
              </p>
            </div>
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 text-sm text-muted-foreground flex items-start gap-2.5">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
              <span>Verifying this certificate will create a public verification record.</span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowVerifyDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={verifyCredential}
              disabled={isVerifying}
              className="rounded-xl gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/30"
            >
              {isVerifying ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  Verifying...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4" />
                  Verify Certificate
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// SKELETON
// =============================================

function CertificateSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 pt-6 max-w-4xl">
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="rounded-3xl border-2 p-8 md:p-12">
          <div className="space-y-6">
            <div className="flex justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div>
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-32 mt-1" />
                </div>
              </div>
              <Skeleton className="h-8 w-32 rounded-full" />
            </div>
            <Skeleton className="h-px w-full" />
            <div className="text-center space-y-4">
              <Skeleton className="h-24 w-24 rounded-full mx-auto" />
              <Skeleton className="h-10 w-64 mx-auto" />
              <Skeleton className="h-8 w-48 mx-auto" />
              <div className="flex justify-center gap-6">
                <Skeleton className="h-16 w-24" />
                <Skeleton className="h-16 w-24" />
                <Skeleton className="h-16 w-24" />
              </div>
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

export default function CertificatePage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Certificate page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <CertificateContent />
    </ErrorBoundary>
  );
}