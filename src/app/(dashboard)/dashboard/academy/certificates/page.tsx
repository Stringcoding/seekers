'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  Download,
  Eye,
  ExternalLink,
  Loader2,
  AlertCircle,
  Calendar,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  ChevronRight,
  Sparkles,
  Share2,
  Copy,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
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
  course_title?: string;
  course_slug?: string;
  course_cover?: string;
  user_name?: string;
  user_email?: string;
}

// =============================================
// COMPONENT
// =============================================

export default function MyCertificatesPage() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    expired: 0,
  });

  // ============================================
  // FETCH CERTIFICATES
  // ============================================

  const fetchCertificates = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('academy_certificates')
        .select(`
          *,
          courses:course_id (title, slug, cover_image)
        `)
        .eq('user_id', user.id)
        .order('issued_at', { ascending: false });

      if (error) throw error;

      const transformedCertificates: Certificate[] = (data || []).map((item: any) => ({
        ...item,
        course_title: item.courses?.title || 'Unknown Course',
        course_slug: item.courses?.slug || '',
        course_cover: item.courses?.cover_image || null,
      }));

      setCertificates(transformedCertificates);

      // Calculate stats
      const total = transformedCertificates.length;
      const now = new Date();
      const active = transformedCertificates.filter(c => 
        !c.expires_at || new Date(c.expires_at) > now
      ).length;
      const expired = total - active;

      setStats({ total, active, expired });

    } catch (error: any) {
      console.error('Error fetching certificates:', error);
      addError('Failed to load certificates');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    if (user) {
      fetchCertificates();
    }
  }, [user, fetchCertificates]);

  // ============================================
  // FILTER CERTIFICATES
  // ============================================

  const filteredCertificates = certificates.filter(cert => {
    const matchesSearch = cert.course_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.certificate_number.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // ============================================
  // GET STATUS
  // ============================================

  const getCertificateStatus = (certificate: Certificate) => {
    if (!certificate.expires_at) return 'active';
    return new Date(certificate.expires_at) > new Date() ? 'active' : 'expired';
  };

  // ============================================
  // COPY VERIFICATION LINK
  // ============================================

  const copyVerificationLink = async (url: string) => {
    await navigator.clipboard.writeText(url);
    addSuccess('Verification link copied to clipboard');
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Certificates</h1>
        <p className="text-muted-foreground text-sm">
          View and manage your earned certificates
        </p>
      </div>

      {/* Stats */}
      {stats.total > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Award className="h-8 w-8 text-muted-foreground/60" />
            </div>
          </Card>
          <Card className="p-4 bg-emerald-500/5 border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-emerald-500">{stats.active}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-emerald-500/60" />
            </div>
          </Card>
          <Card className="p-4 bg-rose-500/5 border-rose-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold text-rose-500">{stats.expired}</p>
              </div>
              <XCircle className="h-8 w-8 text-rose-500/60" />
            </div>
          </Card>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by course or certificate number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-10 bg-background/50 border-border/60 rounded-xl"
        />
      </div>

      {/* Certificate List */}
      {filteredCertificates.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCertificates.map((certificate) => {
            const status = getCertificateStatus(certificate);
            const isExpired = status === 'expired';

            return (
              <Card
                key={certificate.id}
                className={cn(
                  'overflow-hidden bg-background/60 backdrop-blur-xl border transition-all hover:shadow-md',
                  isExpired ? 'border-rose-500/20 opacity-60' : 'border-border/50 hover:border-primary/30'
                )}
              >
                {/* Header */}
                <div className="p-4 bg-gradient-to-br from-primary/5 to-primary/10 border-b">
                  <div className="flex items-center justify-between">
                    <Award className="h-8 w-8 text-primary" />
                    <Badge variant={isExpired ? 'destructive' : 'default'} className="text-xs">
                      {isExpired ? 'Expired' : 'Active'}
                    </Badge>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Certificate</p>
                    <p className="font-mono text-xs font-medium truncate">
                      {certificate.certificate_number}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Course</p>
                    <p className="font-medium text-sm line-clamp-1">
                      {certificate.course_title}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Issued</p>
                      <p className="font-medium">
                        {new Date(certificate.issued_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Expires</p>
                      <p className="font-medium">
                        {certificate.expires_at
                          ? new Date(certificate.expires_at).toLocaleDateString()
                          : 'Never'}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t">
                    <Link href={`/academy/certificate/${certificate.id}`}>
                      <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </Link>
                    {certificate.verification_url && (
                      <>
                        <Link href={certificate.verification_url} target="_blank">
                          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                            <ExternalLink className="h-3.5 w-3.5" />
                            Verify
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs gap-1"
                          onClick={() => copyVerificationLink(certificate.verification_url!)}
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 border rounded-xl bg-muted/10">
          <Award className="h-12 w-12 text-muted-foreground/60 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No certificates yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            {searchQuery
              ? 'No certificates match your search.'
              : 'Complete a course and pass the exam to earn your certificate.'}
          </p>
          {searchQuery ? (
            <Button
              variant="outline"
              onClick={() => setSearchQuery('')}
            >
              Clear Search
            </Button>
          ) : (
            <Link href="/academy">
              <Button className="gap-2">
                <Sparkles className="h-4 w-4" />
                Browse Courses
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}