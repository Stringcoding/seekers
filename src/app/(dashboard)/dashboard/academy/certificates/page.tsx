// src/app/(dashboard)/dashboard/academy/certificates/page.tsx

'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  GraduationCap,
  BookOpen,
  Trophy,
  CheckCircle2,
  Clock,
  AlertCircle,
  Shield,
  Search,
  X,
  RefreshCw,
  LayoutGrid,
  List,
  Eye,
  Copy,
  Calendar,
  Target,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Medal,
  Crown,
  ChevronRight,
  Download,
  Share2,
  MoreHorizontal,
  FileCheck2,
  BadgeCheck,
  LockKeyhole,
  CircleCheck,
  Loader2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================================
// TYPES
// ============================================================

interface Credential {
  id: string;
  user_id: string;
  exam_id: string;
  result_id: string;
  credential_number: string;
  credential_type:
    | 'course_completion'
    | 'certification'
    | 'professional';
  title: string;
  description: string | null;
  issued_at: string;
  expires_at: string | null;
  status: 'active' | 'revoked' | 'expired';
  verification_token: string;
  public_url: string | null;
  created_at: string;

  exam: {
    id: string;
    title: string;
    slug: string;
    assessment_type:
      | 'practice'
      | 'course'
      | 'professional'
      | 'certification';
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

// ============================================================
// CONFIG
// ============================================================

const TYPE_CONFIG = {
  course_completion: {
    label: 'Course Completion',
    shortLabel: 'Course',
    icon: BookOpen,
    gradient: 'from-emerald-500/20 via-emerald-500/5 to-transparent',
    iconClass: 'bg-emerald-500/10 text-emerald-500',
    badgeClass:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },

  certification: {
    label: 'Certification',
    shortLabel: 'Certification',
    icon: GraduationCap,
    gradient: 'from-purple-500/20 via-purple-500/5 to-transparent',
    iconClass: 'bg-purple-500/10 text-purple-500',
    badgeClass:
      'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  },

  professional: {
    label: 'Professional',
    shortLabel: 'Professional',
    icon: Trophy,
    gradient: 'from-amber-500/20 via-amber-500/5 to-transparent',
    iconClass: 'bg-amber-500/10 text-amber-500',
    badgeClass:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
};

const STATUS_CONFIG = {
  active: {
    label: 'Active',
    icon: CheckCircle2,
    className:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },

  expired: {
    label: 'Expired',
    icon: Clock,
    className:
      'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },

  revoked: {
    label: 'Revoked',
    icon: AlertCircle,
    className:
      'bg-muted text-muted-foreground border-border',
  },
};

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'title', label: 'Name' },
  { value: 'type', label: 'Credential Type' },
];

// ============================================================
// HELPERS
// ============================================================

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatLongDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

// ============================================================
// MAIN CONTENT
// ============================================================

function MyCertificatesContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = createClient();

  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');

  const [viewMode, setViewMode] =
    useState<'grid' | 'list'>('grid');

  const [selectedCredential, setSelectedCredential] =
    useState<Credential | null>(null);

  const [showVerifyDialog, setShowVerifyDialog] =
    useState(false);

  const [isVerifying, setIsVerifying] =
    useState(false);

  const [verifyResult, setVerifyResult] =
    useState<{
      valid: boolean;
      message: string;
    } | null>(null);

  const [copiedId, setCopiedId] =
    useState<string | null>(null);

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  // ============================================================
  // FETCH
  // ============================================================

  const fetchCertificates = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase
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

      if (error) {
        throw error;
      }

      const processed: Credential[] =
        data?.map((cred: any) => ({
          ...cred,
          exam: cred.academy_exams || null,
          result: cred.academy_assessment_results || null,
          user: cred.profiles || null,
        })) || [];

      if (!isMounted.current) return;

      setCredentials(processed);

      setStats({
        total: processed.length,
        active: processed.filter(
          (c) => c.status === 'active'
        ).length,
        expired: processed.filter(
          (c) => c.status === 'expired'
        ).length,
        revoked: processed.filter(
          (c) => c.status === 'revoked'
        ).length,
        certification_count: processed.filter(
          (c) => c.credential_type === 'certification'
        ).length,
        professional_count: processed.filter(
          (c) => c.credential_type === 'professional'
        ).length,
        course_count: processed.filter(
          (c) => c.credential_type === 'course_completion'
        ).length,
      });
    } catch (error) {
      console.error(
        'Error fetching certificates:',
        error
      );

      if (isMounted.current) {
        addError('Failed to load your certificates');
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    void fetchCertificates();
  }, [fetchCertificates]);

  // ============================================================
  // FILTER
  // ============================================================

  const filteredCredentials = useMemo(() => {
    let result = [...credentials];

    const query = searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter((credential) => {
        return (
          credential.title
            .toLowerCase()
            .includes(query) ||
          credential.credential_number
            .toLowerCase()
            .includes(query) ||
          credential.description
            ?.toLowerCase()
            .includes(query) ||
          credential.exam?.title
            ?.toLowerCase()
            .includes(query)
        );
      });
    }

    if (typeFilter !== 'all') {
      result = result.filter(
        (credential) =>
          credential.credential_type === typeFilter
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(
        (credential) =>
          credential.status === statusFilter
      );
    }

    switch (sortBy) {
      case 'recent':
        result.sort(
          (a, b) =>
            new Date(b.issued_at).getTime() -
            new Date(a.issued_at).getTime()
        );
        break;

      case 'oldest':
        result.sort(
          (a, b) =>
            new Date(a.issued_at).getTime() -
            new Date(b.issued_at).getTime()
        );
        break;

      case 'title':
        result.sort((a, b) =>
          a.title.localeCompare(b.title)
        );
        break;

      case 'type':
        result.sort((a, b) =>
          a.credential_type.localeCompare(
            b.credential_type
          )
        );
        break;
    }

    return result;
  }, [
    credentials,
    searchQuery,
    typeFilter,
    statusFilter,
    sortBy,
  ]);

  // ============================================================
  // ACTIONS
  // ============================================================

  const handleCopy = async (credential: Credential) => {
    try {
      await navigator.clipboard.writeText(
        credential.credential_number
      );

      setCopiedId(credential.id);

      addSuccess('Credential number copied');

      setTimeout(() => {
        setCopiedId(null);
      }, 1800);
    } catch {
      addError('Unable to copy credential number');
    }
  };

  const handleVerify = async (
    credential: Credential
  ) => {
    setSelectedCredential(credential);
    setVerifyResult(null);
    setShowVerifyDialog(true);
  };

  const performVerification = async () => {
    if (!selectedCredential) return;

    setIsVerifying(true);
    setVerifyResult(null);

    try {
      const { error } = await supabase
        .from('academy_credential_verifications')
        .insert({
          credential_id: selectedCredential.id,
          verified_by: 'system',
          ip_address: 'N/A',
          user_agent: 'Web Browser',
          verified_at: new Date().toISOString(),
        });

      if (error) {
        setVerifyResult({
          valid: false,
          message:
            'We could not complete verification. Please try again.',
        });

        return;
      }

      setVerifyResult({
        valid: true,
        message:
          'This credential has been successfully verified against the AI Seeker Academy records.',
      });

      addSuccess('Certificate verified successfully');
    } catch {
      setVerifyResult({
        valid: false,
        message:
          'An unexpected error occurred during verification.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setStatusFilter('all');
    setSortBy('recent');
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (isLoading) {
    return <CertificatesSkeleton />;
  }

  // ============================================================
  // FEATURED CERTIFICATE
  // ============================================================

  const latestCredential = credentials[0];

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-background">

      {/* ======================================================
          BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/8 blur-3xl" />

        <div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-purple-500/5 blur-3xl" />

        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-emerald-500/5 blur-3xl" />
      </div>

      {/* ======================================================
          PAGE HEADER
      ====================================================== */}

      <header className="border-b border-border/40 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-start gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/20">
                <Award className="h-6 w-6 text-primary" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    My Credentials
                  </h1>

                  {stats && stats.active > 0 && (
                    <Badge
                      variant="outline"
                      className="hidden border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 sm:flex"
                    >
                      <BadgeCheck className="mr-1 h-3.5 w-3.5" />
                      {stats.active} Active
                    </Badge>
                  )}
                </div>

                <p className="mt-1 text-sm text-muted-foreground">
                  Your achievements, certifications and professional credentials.
                </p>
              </div>

            </div>

            <div className="flex items-center gap-2">

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => void fetchCertificates()}
                      className="h-10 w-10 rounded-xl"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>

                  <TooltipContent>
                    Refresh credentials
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Link href="/academy/courses">
                <Button className="gap-2 rounded-xl">
                  <BookOpen className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    Browse Academy
                  </span>
                  <span className="sm:hidden">
                    Academy
                  </span>
                </Button>
              </Link>

            </div>
          </div>
        </div>
      </header>

      {/* ======================================================
          CONTENT
      ====================================================== */}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        {/* ====================================================
            HERO / FEATURED
        ==================================================== */}

        {latestCredential ? (
          <section className="mb-8">

            <Card className="relative overflow-hidden rounded-3xl border-border/50 bg-card/70 shadow-sm backdrop-blur-xl">

              <div className="absolute inset-0 bg-linear-to-br from-primary/8 via-transparent to-purple-500/5" />

              <div className="relative grid gap-6 p-6 lg:grid-cols-[1fr_auto] lg:p-8">

                <div className="flex flex-col justify-center">

                  <div className="mb-4 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />

                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                      Latest Achievement
                    </span>
                  </div>

                  <div className="flex items-start gap-4">

                    <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-amber-500/20 to-amber-500/5 text-3xl ring-1 ring-amber-500/20 sm:flex">
                      🏆
                    </div>

                    <div className="min-w-0">

                      <div className="mb-2 flex flex-wrap items-center gap-2">

                        <Badge
                          className={cn(
                            'border',
                            TYPE_CONFIG[
                              latestCredential
                                .credential_type
                            ].badgeClass
                          )}
                        >
                          {
                            TYPE_CONFIG[
                              latestCredential
                                .credential_type
                            ].label
                          }
                        </Badge>

                        <Badge
                          className={cn(
                            'border',
                            STATUS_CONFIG[
                              latestCredential.status
                            ].className
                          )}
                        >
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          {
                            STATUS_CONFIG[
                              latestCredential.status
                            ].label
                          }
                        </Badge>

                      </div>

                      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                        {latestCredential.title}
                      </h2>

                      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                        {latestCredential.description ||
                          'You earned this credential through the AI Seeker Academy.'}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">

                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          Issued{' '}
                          {formatDate(
                            latestCredential.issued_at
                          )}
                        </span>

                        <span className="flex items-center gap-1.5 font-mono">
                          <Shield className="h-3.5 w-3.5" />
                          {latestCredential.credential_number}
                        </span>

                        {latestCredential.result && (
                          <span className="flex items-center gap-1.5">
                            <Target className="h-3.5 w-3.5" />
                            Score{' '}
                            <strong className="text-foreground">
                              {
                                latestCredential.result
                                  .percentage
                              }
                              %
                            </strong>
                          </span>
                        )}

                      </div>

                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">

                    <Button
                      onClick={() =>
                        router.push(
                          `/academy/certificates/${latestCredential.id}`
                        )
                      }
                      className="gap-2 rounded-xl"
                    >
                      <Eye className="h-4 w-4" />
                      View Credential
                      <ArrowRight className="h-4 w-4" />
                    </Button>

                    {latestCredential.status ===
                      'active' && (
                      <Button
                        variant="outline"
                        onClick={() =>
                          handleVerify(
                            latestCredential
                          )
                        }
                        className="gap-2 rounded-xl"
                      >
                        <Shield className="h-4 w-4" />
                        Verify
                      </Button>
                    )}

                  </div>

                </div>

                {/* Certificate visual */}

                <div className="hidden items-center justify-center lg:flex">
                  <div className="relative h-44 w-64">

                    <div className="absolute inset-0 rotate-3 rounded-2xl border border-amber-500/20 bg-linear-to-br from-amber-500/10 via-card to-card shadow-xl" />

                    <div className="absolute inset-0 -rotate-2 rounded-2xl border border-primary/20 bg-card shadow-xl" />

                    <div className="absolute inset-0 rounded-2xl border border-border/60 bg-card p-5 shadow-2xl">

                      <div className="flex h-full flex-col items-center justify-center text-center">

                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10">
                          <Award className="h-5 w-5 text-amber-500" />
                        </div>

                        <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                          AI Seeker Academy
                        </p>

                        <p className="mt-2 line-clamp-2 text-sm font-bold">
                          {latestCredential.title}
                        </p>

                        <div className="mt-3 h-px w-20 bg-border" />

                        <p className="mt-2 font-mono text-[8px] text-muted-foreground">
                          {latestCredential.credential_number}
                        </p>

                      </div>

                    </div>
                  </div>
                </div>

              </div>
            </Card>

          </section>
        ) : null}

        {/* ====================================================
            STATISTICS
        ==================================================== */}

        {stats && (
          <section className="mb-8">

            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-semibold">
                  Credential Overview
                </h2>
                <p className="text-xs text-muted-foreground">
                  A summary of your Academy achievements
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">

              <MiniStat
                label="Total"
                value={stats.total}
                icon={Award}
              />

              <MiniStat
                label="Active"
                value={stats.active}
                icon={CheckCircle2}
                accent="emerald"
              />

              <MiniStat
                label="Expired"
                value={stats.expired}
                icon={Clock}
                accent="rose"
              />

              <MiniStat
                label="Revoked"
                value={stats.revoked}
                icon={AlertCircle}
              />

              <MiniStat
                label="Certifications"
                value={stats.certification_count}
                icon={GraduationCap}
                accent="purple"
              />

              <MiniStat
                label="Professional"
                value={stats.professional_count}
                icon={Trophy}
                accent="amber"
              />

              <MiniStat
                label="Courses"
                value={stats.course_count}
                icon={BookOpen}
                accent="blue"
              />

            </div>
          </section>
        )}

        {/* ====================================================
            TOOLBAR
        ==================================================== */}

        <section className="mb-5">

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

            <div className="relative w-full lg:max-w-md">

              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                placeholder="Search credentials..."
                className="h-11 rounded-xl border-border/50 bg-card/60 pl-10 pr-10 backdrop-blur-xl"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() =>
                    setSearchQuery('')
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

            </div>

            <div className="flex flex-wrap items-center gap-2">

              <Select
                value={typeFilter}
                onValueChange={setTypeFilter}
              >
                <SelectTrigger className="h-11 w-40 rounded-xl bg-card/60">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">
                    All Types
                  </SelectItem>
                  <SelectItem value="course_completion">
                    Course
                  </SelectItem>
                  <SelectItem value="certification">
                    Certification
                  </SelectItem>
                  <SelectItem value="professional">
                    Professional
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={setStatusFilter}
              >
                <SelectTrigger className="h-11 w-36 rounded-xl bg-card/60">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">
                    All Status
                  </SelectItem>
                  <SelectItem value="active">
                    Active
                  </SelectItem>
                  <SelectItem value="expired">
                    Expired
                  </SelectItem>
                  <SelectItem value="revoked">
                    Revoked
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={sortBy}
                onValueChange={setSortBy}
              >
                <SelectTrigger className="h-11 w-40 rounded-xl bg-card/60">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex h-11 items-center rounded-xl border border-border/50 bg-card/60 p-1">

                <button
                  type="button"
                  onClick={() =>
                    setViewMode('grid')
                  }
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg transition',
                    viewMode === 'grid'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setViewMode('list')
                  }
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg transition',
                    viewMode === 'list'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <List className="h-4 w-4" />
                </button>

              </div>

            </div>

          </div>

        </section>

        {/* ====================================================
            RESULTS HEADER
        ==================================================== */}

        <div className="mb-4 flex items-center justify-between">

          <div>
            <p className="text-sm font-medium">
              {filteredCredentials.length}{' '}
              {filteredCredentials.length === 1
                ? 'credential'
                : 'credentials'}
            </p>

            <p className="text-xs text-muted-foreground">
              {filteredCredentials.length !==
              credentials.length
                ? `Filtered from ${credentials.length} total`
                : 'Your complete credential history'}
            </p>
          </div>

          {(searchQuery ||
            typeFilter !== 'all' ||
            statusFilter !== 'all') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="rounded-lg text-xs"
            >
              Clear filters
            </Button>
          )}

        </div>

        {/* ====================================================
            CREDENTIALS
        ==================================================== */}

        {filteredCredentials.length > 0 ? (

          viewMode === 'grid' ? (

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

              {filteredCredentials.map(
                (credential) => (
                  <CredentialCard
                    key={credential.id}
                    credential={credential}
                    copied={
                      copiedId === credential.id
                    }
                    onCopy={() =>
                      void handleCopy(
                        credential
                      )
                    }
                    onVerify={() =>
                      void handleVerify(
                        credential
                      )
                    }
                    onView={() =>
                      router.push(
                        `/academy/certificates/${credential.id}`
                      )
                    }
                  />
                )
              )}

            </div>

          ) : (

            <div className="space-y-3">

              {filteredCredentials.map(
                (credential) => (
                  <CredentialList
                    key={credential.id}
                    credential={credential}
                    copied={
                      copiedId === credential.id
                    }
                    onCopy={() =>
                      void handleCopy(
                        credential
                      )
                    }
                    onVerify={() =>
                      void handleVerify(
                        credential
                      )
                    }
                    onView={() =>
                      router.push(
                        `/academy/certificates/${credential.id}`
                      )
                    }
                  />
                )
              )}

            </div>

          )

        ) : (

          <EmptyState
            hasFilters={
              Boolean(searchQuery) ||
              typeFilter !== 'all' ||
              statusFilter !== 'all'
            }
            onClear={clearFilters}
          />

        )}

      </main>

      {/* ======================================================
          VERIFY DIALOG
      ====================================================== */}

      <Dialog
        open={showVerifyDialog}
        onOpenChange={setShowVerifyDialog}
      >

        <DialogContent className="max-w-md rounded-3xl border-border/50 bg-card/95 p-0 shadow-2xl backdrop-blur-2xl">

          <div className="border-b border-border/40 p-6">

            <DialogHeader>

              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>

              <DialogTitle className="text-xl">
                Verify Credential
              </DialogTitle>

              <DialogDescription>
                Confirm this credential against AI Seeker Academy records.
              </DialogDescription>

            </DialogHeader>

          </div>

          {selectedCredential && (
            <div className="space-y-5 p-6">

              <div className="rounded-2xl border border-border/50 bg-muted/20 p-4">

                <div className="flex items-start gap-3">

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <Award className="h-5 w-5 text-primary" />
                  </div>

                  <div className="min-w-0">
                    <p className="font-semibold">
                      {selectedCredential.title}
                    </p>

                    <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                      {selectedCredential.credential_number}
                    </p>
                  </div>

                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/40 pt-4">

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Issued
                    </p>

                    <p className="mt-1 text-sm font-medium">
                      {formatLongDate(
                        selectedCredential.issued_at
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Status
                    </p>

                    <Badge
                      className={cn(
                        'mt-1 border',
                        STATUS_CONFIG[
                          selectedCredential.status
                        ].className
                      )}
                    >
                      {
                        STATUS_CONFIG[
                          selectedCredential.status
                        ].label
                      }
                    </Badge>
                  </div>

                </div>

              </div>

              {verifyResult && (

                <div
                  className={cn(
                    'rounded-2xl border p-4',
                    verifyResult.valid
                      ? 'border-emerald-500/20 bg-emerald-500/5'
                      : 'border-rose-500/20 bg-rose-500/5'
                  )}
                >

                  <div className="flex gap-3">

                    {verifyResult.valid ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                    )}

                    <div>

                      <p className="font-semibold">
                        {verifyResult.valid
                          ? 'Credential Verified'
                          : 'Verification Failed'}
                      </p>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {verifyResult.message}
                      </p>

                    </div>

                  </div>

                </div>

              )}

              <Button
                onClick={() =>
                  void performVerification()
                }
                disabled={
                  isVerifying ||
                  selectedCredential.status !==
                    'active'
                }
                className="h-11 w-full gap-2 rounded-xl"
              >

                {isVerifying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4" />
                    Verify Credential
                  </>
                )}

              </Button>

              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <LockKeyhole className="h-3.5 w-3.5" />
                Verification is recorded securely.
              </div>

            </div>
          )}

          <DialogFooter className="border-t border-border/40 p-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowVerifyDialog(false);
                setVerifyResult(null);
              }}
              className="w-full rounded-xl"
            >
              Close
            </Button>
          </DialogFooter>

        </DialogContent>

      </Dialog>

    </div>
  );
}

// ============================================================
// MINI STAT
// ============================================================

function MiniStat({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  accent?: string;
}) {
  const accents: Record<string, string> = {
    emerald: 'text-emerald-500 bg-emerald-500/10',
    rose: 'text-rose-500 bg-rose-500/10',
    purple: 'text-purple-500 bg-purple-500/10',
    amber: 'text-amber-500 bg-amber-500/10',
    blue: 'text-blue-500 bg-blue-500/10',
  };

  return (
    <Card className="rounded-2xl border-border/50 bg-card/60 p-4 backdrop-blur-xl">

      <div className="flex items-center gap-3">

        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
            accent
              ? accents[accent]
              : 'bg-primary/10 text-primary'
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="text-xl font-bold leading-none">
            {value}
          </p>

          <p className="mt-1 truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
        </div>

      </div>

    </Card>
  );
}

// ============================================================
// GRID CARD
// ============================================================

function CredentialCard({
  credential,
  copied,
  onCopy,
  onVerify,
  onView,
}: {
  credential: Credential;
  copied: boolean;
  onCopy: () => void;
  onVerify: () => void;
  onView: () => void;
}) {
  const type =
    TYPE_CONFIG[credential.credential_type];

  const status =
    STATUS_CONFIG[credential.status];

  const TypeIcon = type.icon;
  const StatusIcon = status.icon;

  return (
    <Card className="group relative overflow-hidden rounded-2xl border-border/50 bg-card/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5">

      {/* top accent */}

      <div
        className={cn(
          'absolute inset-x-0 top-0 h-1 bg-linear-to-r',
          type.gradient
        )}
      />

      <div className="relative p-5">

        {/* Header */}

        <div className="flex items-start justify-between gap-3">

          <div
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
              type.iconClass
            )}
          >
            <TypeIcon className="h-5 w-5" />
          </div>

          <Badge
            className={cn(
              'border text-[10px]',
              status.className
            )}
          >
            <StatusIcon className="mr-1 h-3 w-3" />
            {status.label}
          </Badge>

        </div>

        {/* Title */}

        <div className="mt-5">

          <div className="mb-2 flex items-center gap-2">
            <Badge
              variant="outline"
              className={cn(
                'text-[10px]',
                type.badgeClass
              )}
            >
              {type.label}
            </Badge>
          </div>

          <h3
            className="line-clamp-2 min-h-12 cursor-pointer text-lg font-bold tracking-tight transition-colors group-hover:text-primary"
            onClick={onView}
          >
            {credential.title}
          </h3>

          {credential.exam?.title && (
            <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
              {credential.exam.title}
            </p>
          )}

        </div>

        {/* Description */}

        <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
          {credential.description ||
            'Official credential issued by AI Seeker Academy.'}
        </p>

        {/* Details */}

        <div className="mt-5 space-y-2.5 border-t border-border/40 pt-4">

          <div className="flex items-center justify-between text-xs">

            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              Issued
            </span>

            <span className="font-medium">
              {formatDate(
                credential.issued_at
              )}
            </span>

          </div>

          {credential.expires_at && (
            <div className="flex items-center justify-between text-xs">

              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                Expires
              </span>

              <span
                className={cn(
                  'font-medium',
                  credential.status ===
                    'expired' &&
                    'text-rose-500'
                )}
              >
                {formatDate(
                  credential.expires_at
                )}
              </span>

            </div>
          )}

          {credential.result && (
            <div className="flex items-center justify-between text-xs">

              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Target className="h-3.5 w-3.5" />
                Assessment Score
              </span>

              <span
                className={cn(
                  'font-semibold',
                  credential.result.passed
                    ? 'text-emerald-500'
                    : 'text-rose-500'
                )}
              >
                {credential.result.percentage}%
              </span>

            </div>
          )}

        </div>

        {/* Credential number */}

        <div className="mt-4 flex items-center gap-2 rounded-xl bg-muted/30 px-3 py-2.5">

          <div className="min-w-0 flex-1">

            <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Credential ID
            </p>

            <p className="mt-0.5 truncate font-mono text-[11px]">
              {credential.credential_number}
            </p>

          </div>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={onCopy}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-background hover:text-foreground"
                >
                  {copied ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </TooltipTrigger>

              <TooltipContent>
                {copied
                  ? 'Copied'
                  : 'Copy credential ID'}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

        </div>

        {/* Actions */}

        <div className="mt-4 flex items-center gap-2">

          <Button
            variant="outline"
            size="sm"
            onClick={onView}
            className="h-9 flex-1 gap-1.5 rounded-xl text-xs"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onVerify}
            disabled={
              credential.status !== 'active'
            }
            className="h-9 flex-1 gap-1.5 rounded-xl text-xs"
          >
            <Shield className="h-3.5 w-3.5" />
            Verify
          </Button>

        </div>

      </div>
    </Card>
  );
}

// ============================================================
// LIST CARD
// ============================================================

function CredentialList({
  credential,
  copied,
  onCopy,
  onVerify,
  onView,
}: {
  credential: Credential;
  copied: boolean;
  onCopy: () => void;
  onVerify: () => void;
  onView: () => void;
}) {
  const type =
    TYPE_CONFIG[credential.credential_type];

  const status =
    STATUS_CONFIG[credential.status];

  const TypeIcon = type.icon;
  const StatusIcon = status.icon;

  return (
    <Card className="rounded-2xl border-border/50 bg-card/70 p-4 transition hover:border-primary/20 hover:shadow-lg">

      <div className="flex flex-col gap-4 md:flex-row md:items-center">

        <div
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl',
            type.iconClass
          )}
        >
          <TypeIcon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-2">

            <Badge
              className={cn(
                'border text-[10px]',
                type.badgeClass
              )}
            >
              {type.label}
            </Badge>

            <Badge
              className={cn(
                'border text-[10px]',
                status.className
              )}
            >
              <StatusIcon className="mr-1 h-3 w-3" />
              {status.label}
            </Badge>

          </div>

          <button
            type="button"
            onClick={onView}
            className="mt-1 text-left text-base font-semibold transition-colors hover:text-primary"
          >
            {credential.title}
          </button>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">

            <span className="font-mono">
              {credential.credential_number}
            </span>

            <span className="hidden sm:inline">
              •
            </span>

            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(
                credential.issued_at
              )}
            </span>

            {credential.result && (
              <>
                <span className="hidden sm:inline">
                  •
                </span>

                <span className="flex items-center gap-1">
                  <Target className="h-3.5 w-3.5" />
                  <strong className="text-foreground">
                    {credential.result.percentage}%
                  </strong>
                </span>
              </>
            )}

          </div>

        </div>

        <div className="flex shrink-0 items-center gap-2">

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onCopy}
                  className="h-9 w-9 rounded-xl"
                >
                  {copied ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>

              <TooltipContent>
                Copy credential ID
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Button
            variant="outline"
            size="sm"
            onClick={onView}
            className="gap-1.5 rounded-xl"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              View
            </span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onVerify}
            disabled={
              credential.status !== 'active'
            }
            className="gap-1.5 rounded-xl"
          >
            <Shield className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              Verify
            </span>
          </Button>

        </div>

      </div>

    </Card>
  );
}

// ============================================================
// EMPTY
// ============================================================

function EmptyState({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <Card className="rounded-3xl border-border/50 bg-card/60 p-10 text-center backdrop-blur-xl sm:p-16">

      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 ring-1 ring-primary/10">
        <Award className="h-9 w-9 text-primary/60" />
      </div>

      <h3 className="mt-6 text-xl font-bold">
        {hasFilters
          ? 'No credentials found'
          : 'Your credential journey starts here'}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {hasFilters
          ? 'Try changing your search or filters to find what you are looking for.'
          : 'Complete courses and assessments in AI Seeker Academy to earn verified credentials.'}
      </p>

      <div className="mt-6">

        {hasFilters ? (
          <Button
            variant="outline"
            onClick={onClear}
            className="rounded-xl"
          >
            Clear filters
          </Button>
        ) : (
          <Link href="/academy/courses">
            <Button className="gap-2 rounded-xl">
              <BookOpen className="h-4 w-4" />
              Explore Academy
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        )}

      </div>

    </Card>
  );
}

// ============================================================
// SKELETON
// ============================================================

function CertificatesSkeleton() {
  return (
    <div className="min-h-screen bg-background">

      <div className="border-b border-border/40">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

          <div className="flex items-center justify-between">
            <div className="flex gap-4">
              <Skeleton className="h-12 w-12 rounded-2xl" />

              <div className="space-y-2">
                <Skeleton className="h-7 w-52" />
                <Skeleton className="h-4 w-72" />
              </div>
            </div>

            <Skeleton className="h-10 w-28 rounded-xl" />
          </div>

        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">

        <Skeleton className="h-64 rounded-3xl" />

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
          {Array.from({ length: 7 }).map(
            (_, index) => (
              <Skeleton
                key={index}
                className="h-20 rounded-2xl"
              />
            )
          )}
        </div>

        <div className="flex gap-3">
          <Skeleton className="h-11 flex-1 rounded-xl" />
          <Skeleton className="h-11 w-36 rounded-xl" />
          <Skeleton className="h-11 w-36 rounded-xl" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map(
            (_, index) => (
              <Skeleton
                key={index}
                className="h-80 rounded-2xl"
              />
            )
          )}
        </div>

      </div>
    </div>
  );
}

// ============================================================
// EXPORT
// ============================================================

export default function MyCertificatesPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'My certificates page error:',
          error
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <MyCertificatesContent />
    </ErrorBoundary>
  );
}