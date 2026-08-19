// src/app/(public)/academy/certificate/verify/[number]/page.tsx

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
  ArrowLeft,
  Home,
  Verified,
  BadgeCheck,
  Scan,
  Fingerprint,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { FaFacebook, FaGithub, FaTwitter, FaLinkedin, FaYoutube, FaInstagram } from "react-icons/fa";
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { format, formatDistanceToNow } from 'date-fns';
import { getInitials } from '@/lib/utils';
// ✅ FIX 1: Added Error Boundary import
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
  course_instructor?: string;
  course_duration?: string;
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface VerificationBadgeProps {
  verified: boolean;
  expired: boolean;
}

function VerificationBadge({ verified, expired }: VerificationBadgeProps) {
  if (expired) {
    return (
      <div className="flex items-center gap-2 text-rose-500">
        <div className="h-10 w-10 rounded-full bg-rose-500/10 flex items-center justify-center">
          <AlertCircle className="h-5 w-5" />
        </div>
        <div className="text-left">
          <p className="text-sm font-medium">Certificate Expired</p>
          <p className="text-xs text-muted-foreground">This certificate is no longer valid</p>
        </div>
      </div>
    );
  }

  if (verified) {
    return (
      <div className="flex items-center gap-2 text-emerald-500">
        <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center animate-pulse">
          <BadgeCheck className="h-5 w-5" />
        </div>
        <div className="text-left">
          <p className="text-sm font-medium">Verified Certificate</p>
          <p className="text-xs text-muted-foreground">This certificate is valid and authentic</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-amber-500">
      <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center">
        <AlertCircle className="h-5 w-5" />
      </div>
      <div className="text-left">
        <p className="text-sm font-medium">Verification Pending</p>
        <p className="text-xs text-muted-foreground">Unable to verify certificate</p>
      </div>
    </div>
  );
}

// =============================================
// CONTENT COMPONENT
// =============================================

function CertificateVerifyContent() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const number = params.number as string;

  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isValid, setIsValid] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<'loading' | 'verified' | 'expired' | 'invalid'>('loading');

  // ============================================
  // FETCH CERTIFICATE
  // ============================================

  const fetchCertificate = useCallback(async () => {
    setIsLoading(true);
    setVerificationStatus('loading');

    try {
      const { data, error } = await supabase
        .from('academy_certificates')
        .select(`
          *,
          profiles:user_id (full_name, email, avatar_url),
          courses:course_id (id, title, slug, cover_image, level, category, instructor, duration)
        `)
        .eq('certificate_number', number)
        .single();

      if (error || !data) {
        setIsValid(false);
        setVerificationStatus('invalid');
        setIsLoading(false);
        return;
      }

      // Check if expired
      const expired = data.expires_at && new Date(data.expires_at) < new Date();
      setIsExpired(expired);

      if (expired) {
        setVerificationStatus('expired');
      } else {
        setVerificationStatus('verified');
      }

      setIsValid(true);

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
        course_instructor: data.courses?.instructor || '',
        course_duration: data.courses?.duration || '',
      });

    } catch (error) {
      console.error('Error fetching certificate:', error);
      setIsValid(false);
      setVerificationStatus('invalid');
    } finally {
      setIsLoading(false);
    }
  }, [number, supabase]);

  useEffect(() => {
    if (number) {
      fetchCertificate();
    }
  }, [number, fetchCertificate]);

  // ============================================
  // COPY LINK
  // ============================================

  const copyUrl = async () => {
    const url = window.location.href;
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    addSuccess('Verification link copied to clipboard');
  };

  // ============================================
  // SHARE
  // ============================================

  const handleShare = () => {
    setShareUrl(window.location.href);
    setIsShareDialogOpen(true);
  };

  const shareToPlatform = (platform: string) => {
    const url = shareUrl;
    const text = `I verified a certificate from AI Seeker Academy! 🎓 Certificate: ${certificate?.certificate_number}`;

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
        shareLink = `mailto:?subject=Verified Certificate&body=${encodeURIComponent(text + '\n\n' + url)}`;
        break;
      default:
        return;
    }

    window.open(shareLink, '_blank');
    setIsShareDialogOpen(false);
  };

  // ============================================
  // ✅ FIX 2: Updated download to route to PDF generation
  // ============================================

  const handleDownload = () => {
    // Redirect to PDF generation endpoint
    if (certificate?.certificate_number) {
      window.open(`/api/certificates/${certificate.certificate_number}/pdf`, '_blank');
    } else {
      addInfo('PDF download coming soon!');
    }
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
              <Scan className="h-8 w-8 text-primary animate-pulse" />
            </div>
            <div className="absolute -top-1 -right-1">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Verifying Certificate</p>
            <p className="text-xs text-muted-foreground">Please wait while we verify the certificate...</p>
            <Progress value={45} className="w-48 h-1 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // NOT FOUND / INVALID
  // ============================================

  if (!isValid || !certificate) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md space-y-4">
          <div className="h-20 w-20 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto">
            <AlertCircle className="h-10 w-10 text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold">Certificate Not Found</h2>
          <p className="text-muted-foreground">
            The certificate you're looking for doesn't exist or has been removed from our records.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link href="/">
              <Button className="gap-2">
                <Home className="h-4 w-4" />
                Go Home
              </Button>
            </Link>
            <Link href="/academy">
              <Button variant="outline" className="gap-2">
                <BookOpen className="h-4 w-4" />
                Browse Courses
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = user && user.id === certificate.user_id;

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
          {isOwner && (
            <Link href="/dashboard/academy/certificates">
              <Button variant="outline" size="sm" className="gap-2">
                <Eye className="h-4 w-4" />
                My Certificates
              </Button>
            </Link>
          )}
        </div>

        {/* Verification Status Banner */}
        <div className={cn(
          "mb-6 p-4 rounded-xl border flex items-center justify-between",
          verificationStatus === 'verified' && "bg-emerald-500/5 border-emerald-500/20",
          verificationStatus === 'expired' && "bg-rose-500/5 border-rose-500/20"
        )}>
          <VerificationBadge
            verified={verificationStatus === 'verified'}
            expired={verificationStatus === 'expired'}
          />
          <Badge variant={verificationStatus === 'verified' ? 'default' : 'destructive'} className="text-xs">
            {verificationStatus === 'verified' ? '✓ Valid' : '✗ Invalid'}
          </Badge>
        </div>

        {/* Certificate Card */}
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
            {/* Logo/Badge */}
            <div className="flex justify-center">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-xl shadow-primary/20">
                  <GraduationCap className="h-12 w-12 text-white" />
                </div>
                <div className="absolute -top-1 -right-1">
                  <div className="bg-emerald-500 rounded-full p-1 shadow-lg">
                    <CheckCircle2 className="h-4 w-4 text-white" />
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
              <div className="flex items-center justify-center gap-1 mt-1">
                <Fingerprint className="h-3 w-3 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground">Unique identifier</span>
              </div>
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
                <Badge className={cn(
                  "text-xs font-medium",
                  isExpired ? "bg-rose-500/10 text-rose-500 border-rose-500/20" : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                )}>
                  {isExpired ? 'Expired' : 'Active'}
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
            {isExpired && (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 max-w-sm mx-auto">
                <p className="text-xs text-rose-600 dark:text-rose-400 flex items-center justify-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  This certificate expired on {format(new Date(certificate.expires_at!), 'MMMM d, yyyy')}
                </p>
              </div>
            )}

            {/* Verification Badge */}
            <div className="flex items-center justify-center gap-2 text-emerald-500">
              <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium">Verified Certificate</span>
              <Badge variant="outline" className="text-[10px] border-emerald-500/30">
                <Shield className="h-3 w-3 mr-1" />
                Authentic
              </Badge>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4 border-t border-border/50">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="sm" onClick={copyUrl} className="gap-2">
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
                    <Button variant="outline" size="sm" onClick={handleShare} className="gap-2">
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
                    <Button variant="outline" size="sm" onClick={handleDownload} className="gap-2">
                      <Download className="h-4 w-4" />
                      PDF
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Download as PDF</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {isOwner && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link href={`/academy/certificate/${certificate.id}`}>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Eye className="h-4 w-4" />
                          Full View
                        </Button>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent>View full certificate</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>

            {/* Verification Footer */}
            <div className="pt-4 border-t border-border/50">
              <p className="text-xs text-muted-foreground">
                Verified by <span className="font-medium text-foreground">AI Seeker Academy</span>
              </p>
              <p className="text-[10px] text-muted-foreground/60 mt-1">
                Certificate ID: {certificate.certificate_number} • Issued: {format(new Date(certificate.issued_at), 'MMMM d, yyyy')}
              </p>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            Verify this certificate at{' '}
            <Link href="/" className="text-primary hover:underline font-medium">
              aiseeker.com
            </Link>
          </p>
          <div className="flex items-center justify-center gap-4 text-[10px] text-muted-foreground/60 mt-2">
            <span>🔒 Secured</span>
            <span>•</span>
            <span>✓ Verified</span>
            <span>•</span>
            <span>🏛️ Accredited</span>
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
              Share this verified certificate with your network.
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
// ✅ FIX 1: MAIN EXPORT WITH ERROR BOUNDARY
// =============================================

export default function CertificateVerifyPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Certificate Verify page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to error tracking
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <CertificateVerifyContent />
    </ErrorBoundary>
  );
}