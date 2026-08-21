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
  Star,
  Trophy,
  QrCode,
  Mail,
  Printer,
  Clock,
  Users,
  GraduationCap,
  ArrowUpRight,
  BadgeCheck,
  FileCheck2,
  Globe,
  ChevronRight,
} from 'lucide-react';

import {
  FaFacebook,
  FaTwitter,
  FaLinkedin,
} from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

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
import { format } from 'date-fns';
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
// CERTIFICATE STATUS
// =============================================

function getCertificateStatus(certificate: Certificate) {
  const isExpired =
    !!certificate.expires_at &&
    new Date(certificate.expires_at) < new Date();

  const isExpiringSoon =
    !!certificate.expires_at &&
    !isExpired &&
    new Date(certificate.expires_at).getTime() - Date.now() <
      7 * 24 * 60 * 60 * 1000;

  if (isExpired) {
    return {
      label: 'Expired',
      color:
        'text-rose-500 bg-rose-500/10 border-rose-500/20',
      icon: AlertCircle,
    };
  }

  if (isExpiringSoon) {
    return {
      label: 'Expiring Soon',
      color:
        'text-amber-500 bg-amber-500/10 border-amber-500/20',
      icon: Clock,
    };
  }

  return {
    label: 'Active',
    color:
      'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    icon: CheckCircle2,
  };
}

// =============================================
// CERTIFICATE ARTWORK
// =============================================

interface CertificateArtworkProps {
  certificate: Certificate;
}

function CertificateArtwork({
  certificate,
}: CertificateArtworkProps) {
  const status = getCertificateStatus(certificate);

  return (
    <div
      id="certificate-print"
      className="relative overflow-hidden rounded-3xl border border-primary/20 bg-card shadow-2xl print:rounded-none print:border-4 print:border-primary/30"
    >
      {/* Top Academy Gradient */}
      <div className="h-2 w-full bg-gradient-to-r from-primary via-violet-500 to-primary" />

      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="absolute inset-0 flex items-center justify-center opacity-[0.025]">
          <GraduationCap className="h-[32rem] w-[32rem]" />
        </div>
      </div>

      {/* Decorative Corners */}
      <div className="absolute top-5 left-5 h-16 w-16 border-l-2 border-t-2 border-primary/20 rounded-tl-2xl" />
      <div className="absolute top-5 right-5 h-16 w-16 border-r-2 border-t-2 border-primary/20 rounded-tr-2xl" />
      <div className="absolute bottom-5 left-5 h-16 w-16 border-l-2 border-b-2 border-primary/20 rounded-bl-2xl" />
      <div className="absolute bottom-5 right-5 h-16 w-16 border-r-2 border-b-2 border-primary/20 rounded-br-2xl" />

      <div className="relative z-10 p-6 sm:p-10 lg:p-14 text-center">

        {/* Academy Brand */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <GraduationCap className="h-6 w-6 text-primary" />
          </div>

          <div className="text-left">
            <p className="text-sm font-bold">
              AI Seeker Academy
            </p>
            <p className="text-[11px] text-muted-foreground">
              Learn • Practice • Assess • Certify
            </p>
          </div>
        </div>

        {/* Award Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="h-24 w-24 rounded-full bg-gradient-to-br from-primary to-violet-600 flex items-center justify-center shadow-xl shadow-primary/20">
              <Award className="h-12 w-12 text-white" />
            </div>

            <div className="absolute -right-1 -top-1 h-8 w-8 rounded-full bg-amber-500 flex items-center justify-center shadow-lg">
              <Star className="h-4 w-4 text-white fill-white" />
            </div>
          </div>
        </div>

        {/* Certificate Heading */}
        <div className="space-y-2">
          <Badge
            variant="outline"
            className="rounded-full px-3 py-1 text-[10px] uppercase tracking-widest border-primary/20 text-primary"
          >
            Certificate of Achievement
          </Badge>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
            Certificate of Completion
          </h1>

          <p className="text-sm text-muted-foreground">
            This certificate is proudly presented by AI Seeker Academy
          </p>
        </div>

        <Separator className="max-w-md mx-auto my-8" />

        {/* Recipient */}
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            This certifies that
          </p>

          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
            {certificate.user_name}
          </h2>

          {certificate.user_email && (
            <p className="text-xs text-muted-foreground">
              {certificate.user_email}
            </p>
          )}
        </div>

        {/* Course */}
        <div className="mt-8 space-y-2">
          <p className="text-sm text-muted-foreground">
            has successfully completed
          </p>

          <h3 className="text-xl sm:text-2xl font-bold text-primary">
            {certificate.course_title}
          </h3>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {certificate.course_level && (
              <Badge variant="outline">
                {certificate.course_level}
              </Badge>
            )}

            {certificate.course_category && (
              <Badge variant="outline">
                {certificate.course_category}
              </Badge>
            )}
          </div>
        </div>

        {/* Course Image */}
        {certificate.course_cover && (
          <div className="mt-8 max-w-md mx-auto overflow-hidden rounded-2xl border border-border/40 shadow-xl">
            <img
              src={certificate.course_cover}
              alt={certificate.course_title || 'Course'}
              className="w-full h-40 object-cover"
            />
          </div>
        )}

        {/* Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto mt-8">

          <div className="rounded-2xl bg-muted/20 border border-border/40 p-4">
            <Calendar className="h-4 w-4 mx-auto text-primary mb-2" />
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Issued
            </p>
            <p className="text-sm font-semibold mt-1">
              {format(
                new Date(certificate.issued_at),
                'MMM d, yyyy'
              )}
            </p>
          </div>

          <div className="rounded-2xl bg-muted/20 border border-border/40 p-4">
            <BadgeCheck className="h-4 w-4 mx-auto text-emerald-500 mb-2" />
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Status
            </p>

            <Badge
              className={cn(
                'mt-1',
                status.color
              )}
            >
              {status.label}
            </Badge>
          </div>

          <div className="rounded-2xl bg-muted/20 border border-border/40 p-4">
            <Clock className="h-4 w-4 mx-auto text-primary mb-2" />
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Valid Until
            </p>

            <p className="text-sm font-semibold mt-1">
              {certificate.expires_at
                ? format(
                    new Date(certificate.expires_at),
                    'MMM d, yyyy'
                  )
                : 'No Expiry'}
            </p>
          </div>
        </div>

        {/* Verification */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <div className="flex items-center gap-2 text-emerald-500">
            <div className="h-9 w-9 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <Shield className="h-5 w-5" />
            </div>

            <div className="text-left">
              <p className="text-sm font-semibold">
                Verified Certificate
              </p>
              <p className="text-[10px] text-muted-foreground">
                Authentic AI Seeker Academy credential
              </p>
            </div>
          </div>

          {certificate.verification_url && (
            <Badge
              variant="outline"
              className="border-emerald-500/20 text-emerald-500"
            >
              <QrCode className="h-3 w-3 mr-1" />
              Online Verification
            </Badge>
          )}
        </div>

        {/* Certificate Number */}
        <div className="mt-8 inline-flex flex-col items-center px-6 py-3 rounded-2xl bg-muted/20 border border-border/40">
          <span className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            Certificate ID
          </span>

          <span className="font-mono font-bold text-sm mt-1">
            {certificate.certificate_number}
          </span>
        </div>
      </div>
    </div>
  );
}

// =============================================
// CERTIFICATE ACTIONS
// =============================================

interface CertificateActionsProps {
  certificate: Certificate;
  onShare: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onPrint: () => void;
  isCopied: boolean;
}

function CertificateActions({
  certificate,
  onShare,
  onCopy,
  onDownload,
  onPrint,
  isCopied,
}: CertificateActionsProps) {
  return (
    <Card className="rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl">
      <div className="p-5">

        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>

          <div>
            <h3 className="font-bold">
              Your Achievement
            </h3>
            <p className="text-xs text-muted-foreground">
              Manage your certificate
            </p>
          </div>
        </div>

        <div className="space-y-2">

          <Button
            onClick={onDownload}
            className="w-full rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80"
          >
            <Download className="h-4 w-4" />
            Download Certificate
          </Button>

          <Button
            variant="outline"
            onClick={onPrint}
            className="w-full rounded-xl gap-2"
          >
            <Printer className="h-4 w-4" />
            Print Certificate
          </Button>

          <Button
            variant="outline"
            onClick={onShare}
            className="w-full rounded-xl gap-2"
          >
            <Share2 className="h-4 w-4" />
            Share Achievement
          </Button>

          <Button
            variant="outline"
            onClick={onCopy}
            className="w-full rounded-xl gap-2"
          >
            {isCopied ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}

            {isCopied
              ? 'Verification Link Copied'
              : 'Copy Verification Link'}
          </Button>

          {certificate.verification_url && (
            <Link
              href={certificate.verification_url}
              target="_blank"
              className="block"
            >
              <Button
                variant="ghost"
                className="w-full rounded-xl gap-2"
              >
                <Globe className="h-4 w-4" />
                View Public Certificate
                <ArrowUpRight className="h-3.5 w-3.5 ml-auto" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// COURSE INFORMATION
// =============================================

function CourseInformation({
  certificate,
}: {
  certificate: Certificate;
}) {
  return (
    <Card className="rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl">
      <div className="p-5">

        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-violet-500" />
          </div>

          <div>
            <h3 className="font-bold">
              Course Details
            </h3>
            <p className="text-xs text-muted-foreground">
              Certification information
            </p>
          </div>
        </div>

        <div className="space-y-4">

          <div>
            <p className="text-xs text-muted-foreground mb-1">
              Course
            </p>

            <p className="font-semibold">
              {certificate.course_title}
            </p>
          </div>

          {certificate.course_category && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Category
              </span>

              <Badge variant="outline">
                {certificate.course_category}
              </Badge>
            </div>
          )}

          {certificate.course_level && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Level
              </span>

              <Badge variant="outline">
                {certificate.course_level}
              </Badge>
            </div>
          )}

          {certificate.course_duration && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Duration
              </span>

              <span className="text-sm font-medium">
                {certificate.course_duration}
              </span>
            </div>
          )}

          {certificate.course_instructor && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Instructor
              </span>

              <span className="text-sm font-medium">
                {certificate.course_instructor}
              </span>
            </div>
          )}

          {certificate.course_slug && (
            <Link
              href={`/academy/courses/${certificate.course_slug}`}
              className="flex items-center gap-2 text-sm text-primary hover:underline pt-2"
            >
              View Course
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// VERIFICATION CARD
// =============================================

function VerificationCard({
  certificate,
}: {
  certificate: Certificate;
}) {
  const status = getCertificateStatus(certificate);
  const StatusIcon = status.icon;

  return (
    <Card className="rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl overflow-hidden">

      <div className="h-1 bg-gradient-to-r from-emerald-500 via-primary to-emerald-500" />

      <div className="p-5">

        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Shield className="h-5 w-5 text-emerald-500" />
          </div>

          <div>
            <h3 className="font-bold">
              Certificate Verification
            </h3>

            <p className="text-xs text-muted-foreground">
              Credential authenticity
            </p>
          </div>
        </div>

        <div className="mt-5 p-4 rounded-xl bg-muted/20 border border-border/40">

          <div className="flex items-center gap-3">

            <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <StatusIcon
                className={cn(
                  'h-5 w-5',
                  status.label === 'Active'
                    ? 'text-emerald-500'
                    : status.label === 'Expired'
                    ? 'text-rose-500'
                    : 'text-amber-500'
                )}
              />
            </div>

            <div>
              <p className="text-sm font-semibold">
                {status.label}
              </p>

              <p className="text-xs text-muted-foreground">
                Certificate #{certificate.certificate_number}
              </p>
            </div>
          </div>
        </div>

        {certificate.verification_url && (
          <Link
            href={certificate.verification_url}
            target="_blank"
            className="block mt-4"
          >
            <Button
              variant="outline"
              className="w-full rounded-xl gap-2"
            >
              <QrCode className="h-4 w-4" />
              Verify Certificate
              <ArrowUpRight className="h-3.5 w-3.5 ml-auto" />
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

// =============================================
// MAIN CONTENT
// =============================================

function CertificateViewContent() {
  const params = useParams();
  const router = useRouter();

  const {
    addError,
    addSuccess,
    addInfo,
  } = useToast();

  const { user } = useAuth();
  const supabase = createClient();

  const id = params.id as string;

  const [certificate, setCertificate] =
    useState<Certificate | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isCopied, setIsCopied] = useState(false);

  const [isShareDialogOpen, setIsShareDialogOpen] =
    useState(false);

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
          profiles:user_id (
            full_name,
            email,
            avatar_url
          ),
          courses:course_id (
            id,
            title,
            slug,
            cover_image,
            level,
            category,
            duration,
            instructor
          )
        `)
        .eq('id', id)
        .single();

      if (error || !data) {
        addError('Certificate not found');
        router.push('/dashboard/academy/certificates');
        return;
      }

      if (data.user_id !== user.id) {
        addError(
          'You do not have permission to view this certificate'
        );

        router.push('/dashboard/academy/certificates');
        return;
      }

      setCertificate({
        ...data,

        user_name:
          data.profiles?.full_name || 'Unknown User',

        user_email:
          data.profiles?.email || '',

        user_avatar:
          data.profiles?.avatar_url || null,

        course_title:
          data.courses?.title || 'Unknown Course',

        course_slug:
          data.courses?.slug || '',

        course_cover:
          data.courses?.cover_image || null,

        course_level:
          data.courses?.level || '',

        course_category:
          data.courses?.category || '',

        course_duration:
          data.courses?.duration || '',

        course_instructor:
          data.courses?.instructor || '',
      });

    } catch (error) {
      console.error(
        'Error fetching certificate:',
        error
      );

      addError('Failed to load certificate');

    } finally {
      setIsLoading(false);
    }
  }, [
    id,
    user,
    supabase,
    addError,
    router,
  ]);

  useEffect(() => {
    if (id && user) {
      fetchCertificate();
    }
  }, [id, user, fetchCertificate]);

  // ============================================
  // COPY
  // ============================================

  const copyUrl = async () => {
    const url =
      certificate?.verification_url ||
      window.location.href;

    await navigator.clipboard.writeText(url);

    setIsCopied(true);

    setTimeout(
      () => setIsCopied(false),
      2000
    );

    addSuccess(
      'Verification link copied to clipboard'
    );
  };

  // ============================================
  // SHARE
  // ============================================

  const handleShare = () => {
    setShareUrl(
      certificate?.verification_url ||
        window.location.href
    );

    setIsShareDialogOpen(true);
  };

  const shareToPlatform = (
    platform: string
  ) => {
    const url = shareUrl;

    const text =
      `I earned a certificate in "${certificate?.course_title}" ` +
      `from AI Seeker Academy! 🎓`;

    let shareLink = '';

    switch (platform) {
      case 'linkedin':
        shareLink =
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;

      case 'twitter':
        shareLink =
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        break;

      case 'facebook':
        shareLink =
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;

      case 'email':
        shareLink =
          `mailto:?subject=${encodeURIComponent(
            'My AI Seeker Academy Certificate'
          )}&body=${encodeURIComponent(
            `${text}\n\n${url}`
          )}`;
        break;

      default:
        return;
    }

    window.open(
      shareLink,
      '_blank',
      'noopener,noreferrer'
    );

    setIsShareDialogOpen(false);
  };

  // ============================================
  // DOWNLOAD
  // ============================================

  const handleDownload = () => {
    if (certificate?.certificate_number) {
      window.open(
        `/api/certificates/${certificate.certificate_number}/pdf`,
        '_blank'
      );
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
  // LOADING
  // ============================================

  if (isLoading) {
    return <CertificatePageSkeleton />;
  }

  // ============================================
  // EMPTY
  // ============================================

  if (!certificate) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md space-y-5">

          <div className="mx-auto h-20 w-20 rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
            <AlertCircle className="h-10 w-10 text-rose-500" />
          </div>

          <div>
            <h2 className="text-2xl font-bold">
              Certificate Not Found
            </h2>

            <p className="text-muted-foreground mt-2">
              The certificate you're looking for
              doesn't exist or you don't have
              permission to view it.
            </p>
          </div>

          <Link href="/dashboard/academy/certificates">
            <Button className="rounded-xl gap-2">
              <ArrowLeft className="h-4 w-4" />
              My Certificates
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN UI
  // ============================================

  return (
    <div className="min-h-screen bg-background">

      {/* ======================================
          ACADEMY HEADER
      ====================================== */}

      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">

        <div className="container mx-auto px-4 h-16 max-w-7xl flex items-center justify-between">

          <div className="flex items-center gap-3 min-w-0">

            <Link href="/dashboard/academy/certificates">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl gap-2 -ml-2"
              >
                <ArrowLeft className="h-4 w-4" />

                <span className="hidden sm:inline">
                  Certificates
                </span>
              </Button>
            </Link>

            <Separator
              orientation="vertical"
              className="h-6"
            />

            <div className="min-w-0">

              <p className="text-sm font-semibold truncate">
                AI Seeker Academy
              </p>

              <p className="text-xs text-muted-foreground truncate">
                Certificate Achievement
              </p>

            </div>
          </div>

          <Badge
            variant="outline"
            className="hidden sm:flex rounded-full gap-1.5 border-primary/20 text-primary"
          >
            <Award className="h-3.5 w-3.5" />
            Certified
          </Badge>

        </div>
      </header>

      {/* ======================================
          PAGE CONTENT
      ====================================== */}

      <main className="container mx-auto px-4 py-6 md:py-8 max-w-7xl">

        {/* Breadcrumb */}

        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-6">

          <Link
            href="/dashboard/academy"
            className="hover:text-primary transition-colors"
          >
            Academy
          </Link>

          <ChevronRight className="h-3.5 w-3.5" />

          <Link
            href="/dashboard/academy/certificates"
            className="hover:text-primary transition-colors"
          >
            Certificates
          </Link>

          <ChevronRight className="h-3.5 w-3.5" />

          <span className="text-foreground">
            {certificate.course_title}
          </span>

        </div>

        {/* Page Heading */}

        <div className="mb-8">

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">

            <div>

              <div className="flex items-center gap-2 mb-2">

                <Badge
                  variant="outline"
                  className="rounded-full border-primary/20 text-primary"
                >
                  <Trophy className="h-3 w-3 mr-1" />
                  Achievement
                </Badge>

                <Badge
                  className="rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                >
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Verified
                </Badge>

              </div>

              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                Your Certificate
              </h1>

              <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                Congratulations on completing{' '}
                <span className="font-medium text-foreground">
                  {certificate.course_title}
                </span>
                . Your achievement has been officially
                certified by AI Seeker Academy.
              </p>

            </div>

            <div className="flex items-center gap-2">

              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="rounded-xl gap-2"
              >
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:inline">
                  Share
                </span>
              </Button>

              <Button
                size="sm"
                onClick={handleDownload}
                className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80"
              >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">
                  Download
                </span>
              </Button>

            </div>

          </div>
        </div>

        {/* ======================================
            MAIN GRID
        ====================================== */}

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">

          {/* LEFT — CERTIFICATE */}

          <div className="min-w-0">

            <CertificateArtwork
              certificate={certificate}
            />

            {/* Certificate Footer */}

            <div className="mt-5 text-center">

              <p className="text-xs text-muted-foreground">
                Issued by{' '}
                <span className="font-semibold text-foreground">
                  AI Seeker Academy
                </span>
              </p>

              <p className="text-[10px] text-muted-foreground/60 mt-1">
                Certificate ID:{' '}
                {certificate.certificate_number}
              </p>

            </div>

          </div>

          {/* RIGHT — SIDEBAR */}

          <aside className="space-y-4">

            <CertificateActions
              certificate={certificate}
              onShare={handleShare}
              onCopy={copyUrl}
              onDownload={handleDownload}
              onPrint={handlePrint}
              isCopied={isCopied}
            />

            <CourseInformation
              certificate={certificate}
            />

            <VerificationCard
              certificate={certificate}
            />

          </aside>

        </div>

      </main>

      {/* ======================================
          SHARE DIALOG
      ====================================== */}

      <Dialog
        open={isShareDialogOpen}
        onOpenChange={setIsShareDialogOpen}
      >

        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40">

          <DialogHeader>

            <DialogTitle className="flex items-center gap-3">

              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Share2 className="h-5 w-5 text-primary" />
              </div>

              Share Your Achievement

            </DialogTitle>

            <DialogDescription>
              Let others know about your AI Seeker Academy certification.
            </DialogDescription>

          </DialogHeader>

          <div className="space-y-4 py-4">

            {/* URL */}

            <div className="p-4 rounded-2xl bg-muted/20 border border-border/40">

              <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
                Verification Link
              </p>

              <div className="flex items-center gap-2">

                <p className="text-xs font-mono truncate flex-1">
                  {shareUrl}
                </p>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg"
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

            {/* Platforms */}

            <div className="grid grid-cols-2 gap-2">

              <Button
                variant="outline"
                className="rounded-xl gap-2"
                onClick={() =>
                  shareToPlatform('linkedin')
                }
              >
                <FaLinkedin className="h-4 w-4 text-blue-600" />
                LinkedIn
              </Button>

              <Button
                variant="outline"
                className="rounded-xl gap-2"
                onClick={() =>
                  shareToPlatform('twitter')
                }
              >
                <FaTwitter className="h-4 w-4 text-sky-500" />
                Twitter
              </Button>

              <Button
                variant="outline"
                className="rounded-xl gap-2"
                onClick={() =>
                  shareToPlatform('facebook')
                }
              >
                <FaFacebook className="h-4 w-4 text-blue-600" />
                Facebook
              </Button>

              <Button
                variant="outline"
                className="rounded-xl gap-2"
                onClick={() =>
                  shareToPlatform('email')
                }
              >
                <Mail className="h-4 w-4" />
                Email
              </Button>

            </div>

          </div>

          <DialogFooter>

            <Button
              variant="outline"
              onClick={() =>
                setIsShareDialogOpen(false)
              }
              className="rounded-xl"
            >
              Close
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

function CertificatePageSkeleton() {
  return (
    <div className="min-h-screen bg-background">

      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">

        <div className="container mx-auto px-4 h-16 max-w-7xl flex items-center justify-between">

          <div className="flex items-center gap-3">

            <Skeleton className="h-8 w-24 rounded-xl" />

            <Separator
              orientation="vertical"
              className="h-6"
            />

            <div>
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-28 mt-1" />
            </div>

          </div>

          <Skeleton className="h-7 w-24 rounded-full" />

        </div>

      </header>

      <main className="container mx-auto px-4 py-8 max-w-7xl">

        <Skeleton className="h-4 w-64 mb-6" />

        <div className="mb-8">

          <Skeleton className="h-8 w-64" />

          <Skeleton className="h-4 w-[500px] max-w-full mt-2" />

        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6">

          <Skeleton className="h-[700px] rounded-3xl" />

          <div className="space-y-4">

            <Skeleton className="h-[330px] rounded-2xl" />

            <Skeleton className="h-[250px] rounded-2xl" />

            <Skeleton className="h-[210px] rounded-2xl" />

          </div>

        </div>

      </main>

    </div>
  );
}

// =============================================
// EXPORT
// =============================================

export default function CertificateViewPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Certificate View page error:',
          error
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <CertificateViewContent />
    </ErrorBoundary>
  );
}