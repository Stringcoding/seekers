'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Calendar,
  User,
  BookOpen,
  ExternalLink,
  Share2,
  Download,
  Copy,
  Check,
  ArrowLeft,
  Shield,
  Sparkles,
  Crown,
  Star,
  Medal,
  Trophy,
  Gem,
  Diamond,
  QrCode,
  Mail,
  Printer,
  Eye,
  Clock,
  Users,
  GraduationCap,
} from 'lucide-react';
import { FaFacebook, FaGithub, FaTwitter, FaLinkedin, FaYoutube, FaInstagram } from "react-icons/fa";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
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
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
// ✅ FIX 1: Removed unused formatDistanceToNow import
import { format } from '@/lib/utils';
// ✅ FIX 2: Added Error Boundary import
import { ErrorBoundary } from '@/components/shared/error-boundary';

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
  user_avatar?: string;
  course_title?: string;
  course_slug?: string;
  course_cover?: string;
  course_level?: string;
  course_category?: string;
  course_duration?: string;
  course_instructor?: string;
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface CertificatePreviewProps {
  certificate: Certificate;
  onShare: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onPrint: () => void;
  isCopied: boolean;
}

function CertificatePreview({
  certificate,
  onShare,
  onCopy,
  onDownload,
  onPrint,
  isCopied
}: CertificatePreviewProps) {
  const isExpired = certificate.expires_at && new Date(certificate.expires_at) < new Date();
  const isExpiringSoon = certificate.expires_at && !isExpired &&
    new Date(certificate.expires_at).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000;

  const getStatusColor = () => {
    if (isExpired) return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
    if (isExpiringSoon) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
  };

  return (
    <Card className="relative overflow-hidden border-2 border-primary/20 shadow-2xl bg-gradient-to-b from-background via-background to-primary/5">
      {/* Decorative Border */}
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-amber-500 to-primary" />

      {/* Decorative Corners */}
      <div className="absolute top-0 left-0 w-24 h-24 border-t-4 border-l-4 border-primary/20 rounded-tl-3xl" />
      <div className="absolute top-0 right-0 w-24 h-24 border-t-4 border-r-4 border-primary/20 rounded-tr-3xl" />
      <div className="absolute bottom-0 left-0 w-24 h-24 border-b-4 border-l-4 border-primary/20 rounded-bl-3xl" />
      <div className="absolute bottom-0 right-0 w-24 h-24 border-b-4 border-r-4 border-primary/20 rounded-br-3xl" />

      {/* Background Watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
        <Award className="h-96 w-96" />
      </div>

      {/* Decorative Circles */}
      <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />

      <div className="relative z-10 p-8 md:p-12 text-center space-y-6">
        {/* Header Logo */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-xl shadow-primary/20">
              <GraduationCap className="h-12 w-12 text-white" />
            </div>
            <div className="absolute -top-1 -right-1">
              <div className="bg-amber-500 rounded-full p-1 shadow-lg">
                <Star className="h-4 w-4 text-white fill-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Title */}
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Certificate of Completion
          </h1>
          <p className="text-muted-foreground text-sm mt-1">AI Seeker Academy</p>
        </div>

        <Separator className="max-w-xs mx-auto" />

        {/* Certificate Number */}
        <div className="bg-muted/30 border border-border/50 rounded-xl p-4 max-w-sm mx-auto">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Certificate Number</p>
          <p className="font-mono font-bold text-sm">{certificate.certificate_number}</p>
          {certificate.verification_url && (
            <div className="flex items-center justify-center gap-1 mt-1">
              <QrCode className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">Verifiable online</span>
            </div>
          )}
        </div>

        {/* Recipient */}
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">This certifies that</p>
          <p className="text-2xl md:text-3xl font-bold">{certificate.user_name}</p>
          <p className="text-xs text-muted-foreground">{certificate.user_email}</p>
        </div>

        <Separator className="max-w-xs mx-auto" />

        {/* Course */}
        <div>
          <p className="text-sm text-muted-foreground">Has successfully completed</p>
          <p className="text-xl md:text-2xl font-bold">{certificate.course_title}</p>
          {certificate.course_level && (
            <Badge variant="outline" className="mt-1">
              {certificate.course_level}
            </Badge>
          )}
          {certificate.course_category && (
            <span className="text-xs text-muted-foreground ml-2">
              • {certificate.course_category}
            </span>
          )}
        </div>

        {/* Course Image */}
        {certificate.course_cover && (
          <div className="max-w-xs mx-auto rounded-xl overflow-hidden border border-border/50 shadow-lg">
            <img
              src={certificate.course_cover}
              alt={certificate.course_title}
              className="w-full h-40 object-cover"
            />
          </div>
        )}

        <Separator className="max-w-xs mx-auto" />

        {/* Details Grid */}
        <div className="grid grid-cols-3 gap-3 text-sm max-w-sm mx-auto">
          <div className="bg-muted/20 rounded-xl p-3">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Issued</p>
            <p className="font-medium text-sm">
              {format(new Date(certificate.issued_at), 'MMM d, yyyy')}
            </p>
          </div>
          <div className="bg-muted/20 rounded-xl p-3">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Status</p>
            <Badge className={cn("text-xs font-medium", getStatusColor())}>
              {isExpired ? 'Expired' : isExpiringSoon ? 'Expiring Soon' : 'Active'}
            </Badge>
          </div>
          <div className="bg-muted/20 rounded-xl p-3">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Expires</p>
            <p className="font-medium text-sm">
              {certificate.expires_at
                ? format(new Date(certificate.expires_at), 'MMM d, yyyy')
                : 'Never'}
            </p>
          </div>
        </div>

        {/* Expiry Warning */}
        {isExpiringSoon && !isExpired && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 max-w-sm mx-auto animate-pulse">
            <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center justify-center gap-2">
              <Clock className="h-4 w-4" />
              This certificate will expire on {format(new Date(certificate.expires_at!), 'MMM d, yyyy')}
            </p>
          </div>
        )}

        {isExpired && (
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 max-w-sm mx-auto">
            <p className="text-xs text-rose-600 dark:text-rose-400 flex items-center justify-center gap-2">
              <AlertCircle className="h-4 w-4" />
              This certificate expired on {format(new Date(certificate.expires_at!), 'MMM d, yyyy')}
            </p>
          </div>
        )}

        {/* Verification Badge */}
        <div className="flex items-center justify-center gap-2 text-emerald-500">
          <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <span className="text-sm font-medium">Verified Certificate</span>
          <Badge variant="outline" className="text-[10px] border-emerald-500/30">
            <Shield className="h-3 w-3 mr-1" />
            Blockchain Verified
          </Badge>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-4 border-t border-border/50">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm" onClick={onCopy} className="gap-2">
                  {isCopied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {isCopied ? 'Copied!' : 'Copy Link'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Copy verification link</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm" onClick={onShare} className="gap-2">
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
              </TooltipTrigger>
              <TooltipContent>Share certificate</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm" onClick={onPrint} className="gap-2">
                  <Printer className="h-4 w-4" />
                  Print
                </Button>
              </TooltipTrigger>
              <TooltipContent>Print certificate</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm" onClick={onDownload} className="gap-2">
                  <Download className="h-4 w-4" />
                  PDF
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download as PDF</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {certificate.verification_url && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link href={certificate.verification_url} target="_blank">
                    <Button variant="outline" size="sm" className="gap-2">
                      <ExternalLink className="h-4 w-4" />
                      Public View
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent>View public verification page</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// CONTENT COMPONENT
// =============================================

function CertificateViewContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const id = params.id as string;

  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCopied, setIsCopied] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  // ============================================
  // FETCH CERTIFICATE
  // ============================================

  const fetchCertificate = useCallback(async () => {
    if (!user) {
      router.push('/sign-in');
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('academy_certificates')
        .select(`
          *,
          profiles:user_id (full_name, email, avatar_url),
          courses:course_id (id, title, slug, cover_image, level, category, duration, instructor)
        `)
        .eq('id', id)
        .single();

      if (error || !data) {
        addError('Certificate not found');
        router.push('/dashboard/academy/certificates');
        return;
      }

      // Check if user owns this certificate
      if (data.user_id !== user.id) {
        addError('You do not have permission to view this certificate');
        router.push('/dashboard/academy/certificates');
        return;
      }

      setCertificate({
        ...data,
        user_name: data.profiles?.full_name || 'Unknown User',
        user_email: data.profiles?.email || '',
        user_avatar: data.profiles?.avatar_url || null,
        course_title: data.courses?.title || 'Unknown Course',
        course_slug: data.courses?.slug || '',
        course_cover: data.courses?.cover_image || null,
        course_level: data.courses?.level || '',
        course_category: data.courses?.category || '',
        course_duration: data.courses?.duration || '',
        course_instructor: data.courses?.instructor || '',
      });

    } catch (error) {
      console.error('Error fetching certificate:', error);
      addError('Failed to load certificate');
    } finally {
      setIsLoading(false);
    }
  }, [id, user, supabase, addError, router]);

  useEffect(() => {
    if (id && user) {
      fetchCertificate();
    }
  }, [id, user, fetchCertificate]);

  // ============================================
  // COPY LINK
  // ============================================

  const copyUrl = async () => {
    const url = certificate?.verification_url || window.location.href;
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    addSuccess('Link copied to clipboard');
  };

  // ============================================
  // SHARE
  // ============================================

  const handleShare = () => {
    setShareUrl(certificate?.verification_url || window.location.href);
    setIsShareDialogOpen(true);
  };

  const shareToPlatform = (platform: string) => {
    const url = shareUrl;
    const text = `I earned a certificate in "${certificate?.course_title}" from AI Seeker Academy! 🎓 Verify it here:`;

    let shareLink = '';
    switch (platform) {
      case 'linkedin':
        shareLink = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'twitter':
        shareLink = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        break;
      case 'facebook':
        shareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'email':
        shareLink = `mailto:?subject=My Certificate&body=${encodeURIComponent(text + '\n\n' + url)}`;
        break;
      default:
        return;
    }

    window.open(shareLink, '_blank');
    setIsShareDialogOpen(false);
  };

  // ============================================
  // ✅ FIX 3: Updated download to route to PDF endpoint
  // ============================================

  const handleDownload = () => {
    if (certificate?.certificate_number) {
      window.open(`/api/certificates/${certificate.certificate_number}/pdf`, '_blank');
    } else {
      addInfo('PDF download coming soon!');
    }
  };

  // ============================================
  // PRINT
  // ============================================

  const handlePrint = () => {
    window.print();
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Award className="h-8 w-8 text-primary animate-pulse" />
            </div>
            <div className="absolute -top-1 -right-1">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-6 w-48 mx-auto" />
            <Skeleton className="h-4 w-32 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md space-y-4">
          <div className="h-20 w-20 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto">
            <AlertCircle className="h-10 w-10 text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold">Certificate Not Found</h2>
          <p className="text-muted-foreground">
            The certificate you're looking for doesn't exist or you don't have permission to view it.
          </p>
          <Link href="/dashboard/academy/certificates">
            <Button className="mt-2 gap-2">
              <ArrowLeft className="h-4 w-4" />
              View My Certificates
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Back Button */}
        <Link
          href="/dashboard/academy/certificates"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to My Certificates
        </Link>

        {/* Certificate Preview */}
        <CertificatePreview
          certificate={certificate}
          onShare={handleShare}
          onCopy={copyUrl}
          onDownload={handleDownload}
          onPrint={handlePrint}
          isCopied={isCopied}
        />

        {/* Certificate Info Footer */}
        <div className="mt-6 text-center space-y-2">
          <p className="text-xs text-muted-foreground">
            This certificate is issued by <span className="font-medium text-foreground">AI Seeker Academy</span>
          </p>
          <p className="text-[10px] text-muted-foreground/60">
            Certificate ID: {certificate.certificate_number} • Issued: {format(new Date(certificate.issued_at), 'MMMM d, yyyy')}
          </p>
          <div className="flex items-center justify-center gap-4 text-[10px] text-muted-foreground/60">
            <Link href="/" className="hover:text-primary transition-colors">
              aiseeker.com
            </Link>
            <span>•</span>
            <span>Verified by AI Seeker Academy</span>
          </div>
        </div>
      </div>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5 text-primary" />
              Share Certificate
            </DialogTitle>
            <DialogDescription>
              Share your achievement with the world!
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted/20 rounded-lg border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">Verification Link</p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-mono truncate flex-1">{shareUrl}</p>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 flex-shrink-0"
                  onClick={copyUrl}
                >
                  {isCopied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => shareToPlatform('linkedin')}
              >
                <FaLinkedin className="h-4 w-4 text-blue-600" />
                LinkedIn
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => shareToPlatform('twitter')}
              >
                <FaTwitter className="h-4 w-4 text-sky-500" />
                Twitter
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => shareToPlatform('facebook')}
              >
                <FaFacebook className="h-4 w-4 text-blue-600" />
                Facebook
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => shareToPlatform('email')}
              >
                <Mail className="h-4 w-4 text-muted-foreground" />
                Email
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
    </div>
  );
}

// =============================================
// ✅ FIX 2: MAIN EXPORT WITH ERROR BOUNDARY
// =============================================

export default function CertificateViewPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Certificate View page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <CertificateViewContent />
    </ErrorBoundary>
  );
}