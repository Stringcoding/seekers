// src/app/(public)/academy/certificate/verify/[number]/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Loader2,
  AlertCircle,
  BookOpen,
  ExternalLink,
  Share2,
  Download,
  Copy,
  Check,
  Shield,
  Star,
  Mail,
  Eye,
  Clock,
  GraduationCap,
  ArrowLeft,
  Home,
  BadgeCheck,
  Scan,
  Fingerprint,
  CalendarDays,
  UserRound,
  Hash,
  Sparkles,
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

import {
  FaFacebook,
  FaTwitter,
  FaLinkedin,
} from 'react-icons/fa';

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
  course_instructor?: string;
  course_duration?: string;
}

// =============================================
// VERIFICATION STATUS
// =============================================

function VerificationStatus({
  status,
}: {
  status: 'verified' | 'expired' | 'invalid';
}) {
  if (status === 'expired') {
    return (
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
          <AlertCircle className="h-5 w-5 text-rose-500" />
        </div>

        <div>
          <p className="font-semibold text-rose-500">
            Certificate Expired
          </p>
          <p className="text-xs text-muted-foreground">
            This credential is no longer active.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <div className="h-11 w-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
          <BadgeCheck className="h-5 w-5 text-emerald-500" />
        </div>

        <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-background" />
      </div>

      <div>
        <p className="font-semibold text-emerald-500">
          Certificate Verified
        </p>

        <p className="text-xs text-muted-foreground">
          Authentic credential issued by AI Seeker Academy.
        </p>
      </div>
    </div>
  );
}

// =============================================
// CERTIFICATE ARTWORK - FIXED with props
// =============================================

interface CertificateArtworkProps {
  certificate: Certificate;
  isExpired: boolean;
  isCopied: boolean;
  copyUrl: () => void;
  handleShare: () => void;
  handleDownload: () => void;
  isOwner: boolean;
}

function CertificateArtwork({
  certificate,
  isExpired,
  isCopied,
  copyUrl,
  handleShare,
  handleDownload,
  isOwner,
}: CertificateArtworkProps) {
  return (
    <Card
      className={cn(
        'relative overflow-hidden rounded-[2rem]',
        'border border-border/40',
        'bg-card/70 backdrop-blur-2xl',
        'shadow-2xl shadow-black/5',
      )}
    >
      {/* Premium top accent */}
      <div
        className={cn(
          'absolute inset-x-0 top-0 h-1.5',
          isExpired
            ? 'bg-gradient-to-r from-rose-500/70 via-rose-400 to-rose-500/70'
            : 'bg-gradient-to-r from-primary via-amber-400 to-primary',
        )}
      />

      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-primary/[0.06] blur-3xl" />
        <div className="absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-primary/[0.05] blur-3xl" />

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.025]">
          <Award className="h-[30rem] w-[30rem]" />
        </div>
      </div>

      {/* Decorative corners */}
      <div className="pointer-events-none absolute left-0 top-0 h-20 w-20 rounded-tl-[2rem] border-l-2 border-t-2 border-primary/15" />
      <div className="pointer-events-none absolute right-0 top-0 h-20 w-20 rounded-tr-[2rem] border-r-2 border-t-2 border-primary/15" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-20 w-20 rounded-bl-[2rem] border-b-2 border-l-2 border-primary/15" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-20 w-20 rounded-br-[2rem] border-b-2 border-r-2 border-primary/15" />

      <div className="relative z-10 p-6 sm:p-10 md:p-14">

        {/* Academy identity */}
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-primary/70 shadow-xl shadow-primary/20">
              <GraduationCap className="h-10 w-10 text-primary-foreground" />
            </div>

            {!isExpired && (
              <div className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 shadow-lg ring-4 ring-background">
                <CheckCircle2 className="h-4 w-4 text-white" />
              </div>
            )}
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
              AI Seeker Academy
            </p>

            <h1 className="mt-2 bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-3xl font-black tracking-tight text-transparent sm:text-4xl">
              Certificate of Completion
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Professional learning credential
            </p>
          </div>
        </div>

        {/* Verification number */}
        <div className="mx-auto mt-8 max-w-md">
          <div className="rounded-2xl border border-border/40 bg-muted/20 p-4 text-center backdrop-blur-xl">
            <div className="flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              <Fingerprint className="h-3.5 w-3.5" />
              Certificate ID
            </div>

            <p className="mt-2 break-all font-mono text-sm font-bold tracking-wide">
              {certificate.certificate_number}
            </p>

            <div className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
              <Shield className="h-3 w-3" />
              Unique credential identifier
            </div>
          </div>
        </div>

        <Separator className="mx-auto my-8 max-w-md" />

        {/* Recipient */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            This certificate is proudly presented to
          </p>

          <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            {certificate.user_name}
          </h2>

          {certificate.user_email && (
            <p className="mt-1 text-sm text-muted-foreground">
              {certificate.user_email}
            </p>
          )}
        </div>

        <Separator className="mx-auto my-8 max-w-md" />

        {/* Achievement */}
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
            <Award className="h-5 w-5 text-primary" />
          </div>

          <p className="text-sm text-muted-foreground">
            Has successfully completed
          </p>

          <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {certificate.course_title}
          </h3>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {certificate.course_level && (
              <Badge
                variant="outline"
                className="rounded-full border-primary/20 bg-primary/5 px-3"
              >
                {certificate.course_level}
              </Badge>
            )}

            {certificate.course_category && (
              <Badge
                variant="outline"
                className="rounded-full border-border/50 px-3"
              >
                {certificate.course_category}
              </Badge>
            )}
          </div>
        </div>

        {/* Course cover */}
        {certificate.course_cover && (
          <div className="mx-auto mt-8 max-w-lg overflow-hidden rounded-2xl border border-border/40 bg-muted/20 shadow-xl">
            <img
              src={certificate.course_cover}
              alt={certificate.course_title || 'Course'}
              className="h-48 w-full object-cover sm:h-56"
            />

            <div className="flex items-center justify-between gap-4 bg-card/80 p-3 text-xs">
              <div className="flex min-w-0 items-center gap-2">
                <BookOpen className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate font-medium">
                  AI Seeker Academy
                </span>
              </div>

              {certificate.course_duration && (
                <span className="shrink-0 text-muted-foreground">
                  {certificate.course_duration}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Credential metadata */}
        <div className="mx-auto mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border/40 bg-muted/15 p-4 text-center">
            <CalendarDays className="mx-auto h-4 w-4 text-primary" />

            <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Issued
            </p>

            <p className="mt-1 text-sm font-semibold">
              {format(
                new Date(certificate.issued_at),
                'MMM d, yyyy',
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-border/40 bg-muted/15 p-4 text-center">
            <Shield className="mx-auto h-4 w-4 text-emerald-500" />

            <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Status
            </p>

            <Badge
              className={cn(
                'mt-1 rounded-full',
                isExpired
                  ? 'border-rose-500/20 bg-rose-500/10 text-rose-500'
                  : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-500',
              )}
            >
              {isExpired ? 'Expired' : 'Active'}
            </Badge>
          </div>

          <div className="rounded-2xl border border-border/40 bg-muted/15 p-4 text-center">
            <Clock className="mx-auto h-4 w-4 text-primary" />

            <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Valid Until
            </p>

            <p className="mt-1 text-sm font-semibold">
              {certificate.expires_at
                ? format(
                    new Date(certificate.expires_at),
                    'MMM d, yyyy',
                  )
                : 'No Expiration'}
            </p>
          </div>
        </div>

        {/* Expiry notice */}
        {isExpired && (
          <div className="mx-auto mt-6 flex max-w-xl items-start gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-left">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />

            <div>
              <p className="text-sm font-semibold text-rose-500">
                Certificate expired
              </p>

              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                This certificate expired on{' '}
                {format(
                  new Date(certificate.expires_at!),
                  'MMMM d, yyyy',
                )}
                .
              </p>
            </div>
          </div>
        )}

        {/* Verification seal */}
        <div className="mt-8 flex justify-center">
          <div
            className={cn(
              'inline-flex items-center gap-3 rounded-full border px-4 py-2.5',
              isExpired
                ? 'border-rose-500/20 bg-rose-500/5'
                : 'border-emerald-500/20 bg-emerald-500/5',
            )}
          >
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full',
                isExpired
                  ? 'bg-rose-500/10'
                  : 'bg-emerald-500/10',
              )}
            >
              {isExpired ? (
                <AlertCircle className="h-4 w-4 text-rose-500" />
              ) : (
                <BadgeCheck className="h-4 w-4 text-emerald-500" />
              )}
            </div>

            <div className="text-left">
              <p
                className={cn(
                  'text-xs font-bold',
                  isExpired
                    ? 'text-rose-500'
                    : 'text-emerald-500',
                )}
              >
                {isExpired
                  ? 'Credential Expired'
                  : 'Credential Verified'}
              </p>

              <p className="text-[10px] text-muted-foreground">
                Verified by AI Seeker Academy
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 border-t border-border/40 pt-6">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyUrl}
                  className="rounded-xl gap-2"
                >
                  {isCopied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}

                  {isCopied ? 'Copied' : 'Copy Link'}
                </Button>
              </TooltipTrigger>

              <TooltipContent>
                Copy verification link
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="rounded-xl gap-2"
          >
            <Share2 className="h-4 w-4" />
            Share
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            className="rounded-xl gap-2"
          >
            <Download className="h-4 w-4" />
            PDF
          </Button>

          {isOwner && (
            <Link href={`/academy/certificate/${certificate.id}`}>
              <Button
                size="sm"
                className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/20"
              >
                <Eye className="h-4 w-4" />
                Full Certificate
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}

// =============================================
// LOADING
// =============================================

function VerificationSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-8 md:py-12">

        <Skeleton className="mb-8 h-5 w-32 rounded-full" />

        <Card className="overflow-hidden rounded-[2rem] border-border/40 p-6 sm:p-10">
          <div className="flex flex-col items-center">
            <Skeleton className="h-20 w-20 rounded-3xl" />

            <Skeleton className="mt-6 h-5 w-40" />
            <Skeleton className="mt-3 h-10 w-72" />
            <Skeleton className="mt-2 h-4 w-48" />

            <Skeleton className="mt-8 h-20 w-full max-w-md rounded-2xl" />

            <Skeleton className="mt-8 h-4 w-36" />
            <Skeleton className="mt-3 h-10 w-72" />

            <Skeleton className="mt-8 h-4 w-48" />
            <Skeleton className="mt-3 h-10 w-80" />

            <div className="mt-8 grid w-full max-w-xl grid-cols-3 gap-3">
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// =============================================
// CONTENT
// =============================================

function CertificateVerifyContent() {
  const params = useParams();

  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();

  const supabase = createClient();

  const number = params.number as string;

  const [certificate, setCertificate] =
    useState<Certificate | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isValid, setIsValid] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  const [isCopied, setIsCopied] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] =
    useState(false);

  const [shareUrl, setShareUrl] = useState('');

  const [verificationStatus, setVerificationStatus] =
    useState<
      'loading' | 'verified' | 'expired' | 'invalid'
    >('loading');

  // =============================================
  // FETCH
  // =============================================

  const fetchCertificate = useCallback(async () => {
    setIsLoading(true);
    setVerificationStatus('loading');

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
            instructor,
            duration
          )
        `)
        .eq('certificate_number', number)
        .maybeSingle();

      if (error || !data) {
        setIsValid(false);
        setVerificationStatus('invalid');
        return;
      }

      const expired =
        !!data.expires_at &&
        new Date(data.expires_at) < new Date();

      setIsExpired(expired);
      setIsValid(true);

      setVerificationStatus(
        expired ? 'expired' : 'verified',
      );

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

        course_instructor:
          data.courses?.instructor || '',

        course_duration:
          data.courses?.duration || '',
      });
    } catch (error) {
      console.error(
        'Error fetching certificate:',
        error,
      );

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

  // =============================================
  // COPY
  // =============================================

  const copyUrl = async () => {
    const url = window.location.href;

    try {
      await navigator.clipboard.writeText(url);

      setIsCopied(true);

      setTimeout(() => {
        setIsCopied(false);
      }, 2000);

      addSuccess(
        'Verification link copied to clipboard',
      );
    } catch {
      addError('Unable to copy verification link');
    }
  };

  // =============================================
  // SHARE
  // =============================================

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
          `mailto:?subject=Verified Certificate&body=${encodeURIComponent(
            text + '\n\n' + url,
          )}`;
        break;

      default:
        return;
    }

    window.open(shareLink, '_blank');

    setIsShareDialogOpen(false);
  };

  // =============================================
  // DOWNLOAD
  // =============================================

  const handleDownload = () => {
    if (certificate?.certificate_number) {
      window.open(
        `/api/certificates/${certificate.certificate_number}/pdf`,
        '_blank',
      );
    } else {
      addInfo('PDF download coming soon!');
    }
  };

  // =============================================
  // LOADING
  // =============================================

  if (isLoading) {
    return <VerificationSkeleton />;
  }

  // =============================================
  // INVALID
  // =============================================

  if (!isValid || !certificate) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto flex min-h-screen max-w-xl items-center justify-center px-4">
          <Card className="w-full rounded-3xl border-border/40 bg-card/60 p-8 text-center shadow-xl backdrop-blur-xl">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-rose-500/20 bg-rose-500/10">
              <AlertCircle className="h-10 w-10 text-rose-500" />
            </div>

            <Badge
              variant="outline"
              className="mt-6 rounded-full border-rose-500/20 bg-rose-500/5 text-rose-500"
            >
              Verification Failed
            </Badge>

            <h1 className="mt-4 text-2xl font-bold">
              Certificate Not Found
            </h1>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              We couldn't find a certificate matching this
              verification number. Please check the certificate
              number and try again.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link href="/">
                <Button className="rounded-xl gap-2">
                  <Home className="h-4 w-4" />
                  Go Home
                </Button>
              </Link>

              <Link href="/academy">
                <Button
                  variant="outline"
                  className="rounded-xl gap-2"
                >
                  <BookOpen className="h-4 w-4" />
                  Explore Academy
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const isOwner =
    !!user && user.id === certificate.user_id;

  // =============================================
  // MAIN
  // =============================================

  return (
    <div className="min-h-screen bg-background">

      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-primary/[0.035] blur-3xl" />
        <div className="absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-primary/[0.035] blur-3xl" />
      </div>

      <main className="relative">

        <div className="container mx-auto max-w-4xl px-4 py-8 md:py-12">

          {/* Header */}
          <div className="mb-6 flex items-center justify-between gap-3">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Back to Home
            </Link>

            {isOwner && (
              <Link href="/dashboard/academy/certificates">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl gap-2"
                >
                  <Eye className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    My Certificates
                  </span>
                  <span className="sm:hidden">
                    Certificates
                  </span>
                </Button>
              </Link>
            )}
          </div>

          {/* Hero */}
          <section className="mb-6">
            <div className="rounded-3xl border border-border/40 bg-card/50 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
                    <Scan className="h-6 w-6 text-primary" />
                  </div>

                  <div>
                    <Badge
                      variant="outline"
                      className="rounded-full border-primary/20 bg-primary/5 text-primary"
                    >
                      AI Seeker Academy
                    </Badge>

                    <h1 className="mt-2 text-2xl font-bold tracking-tight">
                      Certificate Verification
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Verify the authenticity of an AI Seeker
                      Academy credential.
                    </p>
                  </div>
                </div>

                <div
                  className={cn(
                    'shrink-0 rounded-2xl border p-3',
                    isExpired
                      ? 'border-rose-500/20 bg-rose-500/5'
                      : 'border-emerald-500/20 bg-emerald-500/5',
                  )}
                >
                  <VerificationStatus
                    status={
                      isExpired
                        ? 'expired'
                        : 'verified'
                    }
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Certificate - FIXED: Passing all required props */}
          <CertificateArtwork
            certificate={certificate}
            isExpired={isExpired}
            isCopied={isCopied}
            copyUrl={copyUrl}
            handleShare={handleShare}
            handleDownload={handleDownload}
            isOwner={isOwner}
          />

          {/* Credential information */}
          <section className="mt-6 grid gap-4 md:grid-cols-2">

            <Card className="rounded-3xl border-border/40 bg-card/60 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <UserRound className="h-5 w-5 text-primary" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Recipient
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Credential holder
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="font-semibold">
                  {certificate.user_name}
                </p>

                {certificate.user_email && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {certificate.user_email}
                  </p>
                )}
              </div>
            </Card>

            <Card className="rounded-3xl border-border/40 bg-card/60 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>

                <div className="min-w-0">
                  <h2 className="font-semibold">
                    Course
                  </h2>
                  <p className="truncate text-xs text-muted-foreground">
                    Completed learning program
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="font-semibold">
                  {certificate.course_title}
                </p>

                <div className="mt-2 flex flex-wrap gap-2">
                  {certificate.course_level && (
                    <Badge
                      variant="outline"
                      className="rounded-full text-[10px]"
                    >
                      {certificate.course_level}
                    </Badge>
                  )}

                  {certificate.course_category && (
                    <Badge
                      variant="outline"
                      className="rounded-full text-[10px]"
                    >
                      {certificate.course_category}
                    </Badge>
                  )}
                </div>
              </div>
            </Card>
          </section>

          {/* Trust section */}
          <Card className="mt-6 overflow-hidden rounded-3xl border-border/40 bg-card/60 backdrop-blur-xl">
            <div className="border-b border-border/40 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                  <Shield className="h-5 w-5 text-emerald-500" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Credential Verification
                  </h2>

                  <p className="text-xs text-muted-foreground">
                    Official AI Seeker Academy record
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-px bg-border/30 sm:grid-cols-3">

              <div className="bg-card/70 p-5">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Hash className="h-4 w-4" />
                  <span className="text-xs font-medium">
                    Certificate ID
                  </span>
                </div>

                <p className="mt-2 break-all font-mono text-xs font-semibold">
                  {certificate.certificate_number}
                </p>
              </div>

              <div className="bg-card/70 p-5">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="h-4 w-4" />
                  <span className="text-xs font-medium">
                    Date Issued
                  </span>
                </div>

                <p className="mt-2 text-sm font-semibold">
                  {format(
                    new Date(certificate.issued_at),
                    'MMMM d, yyyy',
                  )}
                </p>
              </div>

              <div className="bg-card/70 p-5">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Shield className="h-4 w-4" />
                  <span className="text-xs font-medium">
                    Verification
                  </span>
                </div>

                <p
                  className={cn(
                    'mt-2 text-sm font-semibold',
                    isExpired
                      ? 'text-rose-500'
                      : 'text-emerald-500',
                  )}
                >
                  {isExpired
                    ? 'Expired'
                    : 'Authentic'}
                </p>
              </div>

            </div>
          </Card>

          {/* Bottom CTA */}
          <div className="mt-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>

            <h2 className="mt-4 text-lg font-bold">
              Build skills. Earn credentials. Find opportunities.
            </h2>

            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Continue your learning journey with AI Seeker
              Academy.
            </p>

            <Link href="/academy">
              <Button
                className="mt-4 rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/20"
              >
                <BookOpen className="h-4 w-4" />
                Explore AI Seeker Academy
              </Button>
            </Link>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[10px] text-muted-foreground/60">
              <span>🔒 Secure Verification</span>
              <span>•</span>
              <span>✓ Authentic Credential</span>
              <span>•</span>
              <span>AI Seeker Academy</span>
            </div>
          </div>
        </div>
      </main>

      {/* Share Dialog */}
      <Dialog
        open={isShareDialogOpen}
        onOpenChange={setIsShareDialogOpen}
      >
        <DialogContent className="rounded-3xl border-border/40 bg-card/95 backdrop-blur-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                <Share2 className="h-4 w-4 text-primary" />
              </div>

              Share Certificate
            </DialogTitle>

            <DialogDescription>
              Share this verified AI Seeker Academy credential.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">

            <div className="rounded-2xl border border-border/40 bg-muted/20 p-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Verification Link
              </p>

              <div className="flex items-center gap-2">
                <p className="min-w-0 flex-1 truncate font-mono text-xs">
                  {shareUrl}
                </p>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 rounded-lg"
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
// ERROR BOUNDARY
// =============================================

export default function CertificateVerifyPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Certificate Verify page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <CertificateVerifyContent />
    </ErrorBoundary>
  );
}