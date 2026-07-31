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
}

// =============================================
// COMPONENT
// =============================================

export default function CertificateVerifyPage() {
  const params = useParams();
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const number = params.number as string;

  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isValid, setIsValid] = useState(true);
  const [isCopied, setIsCopied] = useState(false);

  // ============================================
  // FETCH CERTIFICATE
  // ============================================

  useEffect(() => {
    const fetchCertificate = async () => {
      setIsLoading(true);

      try {
        const { data, error } = await supabase
          .from('academy_certificates')
          .select(`
            *,
            profiles:user_id (full_name, email),
            courses:course_id (title, slug)
          `)
          .eq('certificate_number', number)
          .single();

        if (error || !data) {
          setIsValid(false);
          setIsLoading(false);
          return;
        }

        // Check if expired
        if (data.expires_at && new Date(data.expires_at) < new Date()) {
          // Certificate is expired but we still show it with a warning
          setIsValid(true);
        }

        setCertificate({
          ...data,
          user_name: data.profiles?.full_name || 'Unknown User',
          user_email: data.profiles?.email || '',
          course_title: data.courses?.title || 'Unknown Course',
          course_slug: data.courses?.slug || '',
        });

      } catch (error) {
        console.error('Error fetching certificate:', error);
        setIsValid(false);
      } finally {
        setIsLoading(false);
      }
    };

    if (number) {
      fetchCertificate();
    }
  }, [number, supabase]);

  // ============================================
  // COPY VERIFICATION URL
  // ============================================

  const copyUrl = async () => {
    const url = window.location.href;
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    addSuccess('Link copied to clipboard');
  };

  // ============================================
  // SHARE
  // ============================================

  const handleShare = async () => {
    const url = window.location.href;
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
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying certificate...</p>
        </div>
      </div>
    );
  }

  // ============================================
  // NOT FOUND
  // ============================================

  if (!isValid || !certificate) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 text-rose-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold">Certificate Not Found</h2>
          <p className="text-muted-foreground mt-2">
            The certificate you're looking for doesn't exist or has been removed.
          </p>
          <Link href="/">
            <Button className="mt-6">Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isExpired = certificate.expires_at && new Date(certificate.expires_at) < new Date();
  const isOwner = user && user.id === certificate.user_id;

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Certificate Card */}
        <Card className="p-8 border-2 border-primary/20 shadow-xl bg-gradient-to-b from-background to-primary/5 relative overflow-hidden">
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-primary/50 to-transparent" />
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl" />

          <div className="text-center space-y-6">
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
            <div className="bg-muted/30 border border-border/50 rounded-lg p-3">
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

            {/* Details */}
            <div className="grid grid-cols-2 gap-4 text-sm">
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
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-3">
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

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4 border-t">
              {isOwner && (
                <Link href={`/dashboard/academy/certificates`}>
                  <Button variant="outline" size="sm" className="gap-2">
                    <BookOpen className="h-4 w-4" />
                    My Certificates
                  </Button>
                </Link>
              )}
              <Button variant="outline" size="sm" onClick={copyUrl} className="gap-2">
                {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {isCopied ? 'Copied' : 'Copy Link'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare} className="gap-2">
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          Verify this certificate at{' '}
          <Link href="/" className="text-primary hover:underline">
            aiseeker.com
          </Link>
          {' '}• Certificate ID: {certificate.certificate_number}
        </p>
      </div>
    </div>
  );
}