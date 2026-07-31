// src/app/(public)/academy/certificate/[id]/page.tsx

'use client';

import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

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
  user_name?: string;
  user_email?: string;
  course_title?: string;
  course_slug?: string;
  course_cover?: string;
}

// =============================================
// COMPONENT
// =============================================

export default function CertificateViewPage() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const id = params.id as string;

  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCopied, setIsCopied] = useState(false);

  // ============================================
  // FETCH CERTIFICATE
  // ============================================

  useEffect(() => {
    const fetchCertificate = async () => {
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
            profiles:user_id (full_name, email),
            courses:course_id (id, title, slug, cover_image)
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
          course_title: data.courses?.title || 'Unknown Course',
          course_slug: data.courses?.slug || '',
          course_cover: data.courses?.cover_image || null,
        });

      } catch (error) {
        console.error('Error fetching certificate:', error);
        addError('Failed to load certificate');
      } finally {
        setIsLoading(false);
      }
    };

    if (id && user) {
      fetchCertificate();
    }
  }, [id, user, supabase, addError, router]);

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

  const handleShare = async () => {
    const url = certificate?.verification_url || window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'AI Seeker Certificate',
          text: `Verified Certificate: ${certificate?.certificate_number}`,
          url,
        });
      } catch {
        // User cancelled
      }
    } else {
      await copyUrl();
    }
  };

  // ============================================
  // DOWNLOAD PDF (placeholder)
  // ============================================

  const handleDownload = () => {
    addInfo('PDF download coming soon!');
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading certificate...</p>
        </div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 text-rose-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold">Certificate Not Found</h2>
          <p className="text-muted-foreground mt-2">
            The certificate you're looking for doesn't exist or you don't have permission to view it.
          </p>
          <Link href="/dashboard/academy/certificates">
            <Button className="mt-6">View My Certificates</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isExpired = certificate.expires_at && new Date(certificate.expires_at) < new Date();

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Back Button */}
        <Link
          href="/dashboard/academy/certificates"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to My Certificates
        </Link>

        {/* Certificate Card */}
        <Card className="p-8 border-2 border-primary/20 shadow-xl bg-gradient-to-b from-background to-primary/5 relative overflow-hidden">
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-primary/50 to-transparent" />
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl" />
          
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
            <Award className="h-64 w-64" />
          </div>

          <div className="relative z-10 text-center space-y-6">
            {/* Logo/Badge */}
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center">
                <Award className="h-10 w-10 text-primary" />
              </div>
            </div>

            {/* Title */}
            <div>
              <h1 className="text-3xl font-bold">Certificate of Completion</h1>
              <p className="text-muted-foreground text-sm mt-1">AI Seeker Academy</p>
            </div>

            {/* Certificate Number */}
            <div className="bg-muted/30 border border-border/50 rounded-lg p-3 max-w-sm mx-auto">
              <p className="text-xs text-muted-foreground">Certificate Number</p>
              <p className="font-mono font-bold text-sm">{certificate.certificate_number}</p>
            </div>

            {/* Recipient */}
            <div>
              <p className="text-xs text-muted-foreground">This certifies that</p>
              <p className="text-2xl font-bold">{certificate.user_name}</p>
            </div>

            {/* Course */}
            <div>
              <p className="text-xs text-muted-foreground">Has successfully completed</p>
              <p className="text-xl font-bold">{certificate.course_title}</p>
            </div>

            {/* Course Image */}
            {certificate.course_cover && (
              <div className="max-w-xs mx-auto rounded-lg overflow-hidden border">
                <img
                  src={certificate.course_cover}
                  alt={certificate.course_title}
                  className="w-full h-32 object-cover"
                />
              </div>
            )}

            {/* Details */}
            <div className="grid grid-cols-2 gap-4 text-sm max-w-sm mx-auto">
              <div className="bg-muted/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Issued</p>
                <p className="font-medium">{new Date(certificate.issued_at).toLocaleDateString()}</p>
              </div>
              <div className="bg-muted/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Status</p>
                <Badge variant={isExpired ? 'destructive' : 'default'} className="text-xs">
                  {isExpired ? 'Expired' : 'Active'}
                </Badge>
              </div>
            </div>

            {/* Expiry Warning */}
            {isExpired && (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-3 max-w-sm mx-auto">
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  This certificate expired on {new Date(certificate.expires_at!).toLocaleDateString()}
                </p>
              </div>
            )}

            {/* Verification Badge */}
            <div className="flex items-center justify-center gap-2 text-emerald-500">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-sm font-medium">Verified Certificate</span>
            </div>

            {/* Verification URL */}
            {certificate.verification_url && (
              <div className="bg-muted/20 border border-border/50 rounded-lg p-3 max-w-sm mx-auto">
                <p className="text-xs text-muted-foreground">Verification URL</p>
                <p className="text-xs font-mono truncate">{certificate.verification_url}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4 border-t">
              <Button variant="outline" size="sm" onClick={copyUrl} className="gap-2">
                {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {isCopied ? 'Copied' : 'Copy Link'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare} className="gap-2">
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload} className="gap-2">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
              {certificate.verification_url && (
                <Link href={certificate.verification_url} target="_blank">
                  <Button variant="outline" size="sm" className="gap-2">
                    <ExternalLink className="h-4 w-4" />
                    Public View
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          This certificate is issued by AI Seeker Academy and can be verified at{' '}
          <Link href="/" className="text-primary hover:underline">
            aiseeker.com
          </Link>
        </p>
      </div>
    </div>
  );
}