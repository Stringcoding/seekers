'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import Link from 'next/link';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';

import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  Eye,
  GraduationCap,
  LayoutGrid,
  List as ListIcon,
  Lock,
  Mail,
  Printer,
  Search,
  Share2,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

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
    | 'course'
    | 'professional'
    | 'certification';

  title: string;
  description: string | null;

  issued_at: string;
  expires_at: string | null;

  status:
    | 'active'
    | 'revoked'
    | 'expired';

  verification_token: string;
  public_url: string | null;
  created_at: string;

  exam: {
    id: string;
    title: string;
    slug: string;
    assessment_type: string;
    passing_percentage: number;
    is_paid: boolean;
    price: number;
    currency: string;

    course: {
      title: string;
      slug: string;
    } | null;
  };

  result: {
    percentage: number;
    passed: boolean;
  };

  verification_count: number;

  purchase_id?: string | null;
  amount_paid?: number | null;
  currency?: string;
  payment_status?:
    | 'pending'
    | 'paid'
    | 'failed'
    | 'refunded'
    | 'not_required';
}

interface Purchase {
  id: string;
  product_id: string;
  amount: number;
  currency: string;

  status:
    | 'pending'
    | 'completed'
    | 'failed'
    | 'refunded'
    | 'disputed';

  created_at: string;
}

interface Stats {
  total: number;
  active: number;
  expired: number;
  revoked: number;
  certifications: number;
  professional: number;
  course: number;
  total_verifications: number;
  total_paid_credentials: number;
  total_spent: number;
}

// ============================================================
// CONFIG
// ============================================================

const TYPE_CONFIG = {
  course: {
    label: 'Course Certificate',
    shortLabel: 'Course',
    emoji: '📚',
    icon: BookOpen,
    color:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    iconBg:
      'bg-emerald-500/10 text-emerald-500',
    border:
      'border-emerald-500/20',
    gradient:
      'from-emerald-500/[0.08] via-transparent to-transparent',
  },

  professional: {
    label: 'Professional Certificate',
    shortLabel: 'Professional',
    emoji: '🏆',
    icon: Trophy,
    color:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
    iconBg:
      'bg-amber-500/10 text-amber-500',
    border:
      'border-amber-500/20',
    gradient:
      'from-amber-500/[0.08] via-transparent to-transparent',
  },

  certification: {
    label: 'Certification',
    shortLabel: 'Certification',
    emoji: '🎓',
    icon: Award,
    color:
      'bg-purple-500/10 text-purple-500 border-purple-500/20',
    iconBg:
      'bg-purple-500/10 text-purple-500',
    border:
      'border-purple-500/20',
    gradient:
      'from-purple-500/[0.08] via-transparent to-transparent',
  },
} as const;

const STATUS_CONFIG = {
  active: {
    label: 'Active',
    icon: CheckCircle2,
    className:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },

  expired: {
    label: 'Expired',
    icon: Clock,
    className:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },

  revoked: {
    label: 'Revoked',
    icon: XCircle,
    className:
      'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },
} as const;

const PAYMENT_STATUS_CONFIG = {
  paid: {
    label: 'Paid',
    icon: CheckCircle2,
    color:
      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },

  pending: {
    label: 'Pending',
    icon: Clock,
    color:
      'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },

  failed: {
    label: 'Failed',
    icon: XCircle,
    color:
      'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },

  refunded: {
    label: 'Refunded',
    icon: Clock,
    color:
      'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },

  not_required: {
    label: 'Free',
    icon: Award,
    color:
      'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
} as const;

const SORT_OPTIONS = [
  {
    value: 'recent',
    label: 'Most Recent',
  },
  {
    value: 'oldest',
    label: 'Oldest First',
  },
  {
    value: 'title',
    label: 'Title',
  },
  {
    value: 'type',
    label: 'Type',
  },
  {
    value: 'price',
    label: 'Price',
  },
];

// ============================================================
// HELPERS
// ============================================================

function formatCurrency(
  amount: number,
  currency = 'USD',
) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

function formatDate(dateString: string) {
  if (!dateString) return '—';

  return new Date(dateString).toLocaleDateString(
    'en-US',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    },
  );
}

function getTypeConfig(type: string) {
  return (
    TYPE_CONFIG[
      type as keyof typeof TYPE_CONFIG
    ] || TYPE_CONFIG.certification
  );
}

function getStatusConfig(status: string) {
  return (
    STATUS_CONFIG[
      status as keyof typeof STATUS_CONFIG
    ] || STATUS_CONFIG.active
  );
}

function getPaymentStatusConfig(status: string) {
  return (
    PAYMENT_STATUS_CONFIG[
      status as keyof typeof PAYMENT_STATUS_CONFIG
    ] || PAYMENT_STATUS_CONFIG.pending
  );
}

// ============================================================
// MAIN CONTENT
// ============================================================

function MyCredentialsContent() {
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();

  const supabase = createClient();

  const [credentials, setCredentials] =
    useState<Credential[]>([]);

  const [purchases, setPurchases] =
    useState<Purchase[]>([]);

  const [stats, setStats] =
    useState<Stats | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [searchQuery, setSearchQuery] =
    useState('');

  const [typeFilter, setTypeFilter] =
    useState('all');

  const [statusFilter, setStatusFilter] =
    useState('all');

  const [paymentFilter, setPaymentFilter] =
    useState('all');

  const [sortBy, setSortBy] =
    useState('recent');

  const [viewMode, setViewMode] =
    useState<'grid' | 'list'>('grid');

  const [copiedId, setCopiedId] =
    useState<string | null>(null);

  const [showShareDialog, setShowShareDialog] =
    useState(false);

  const [selectedCredentialId, setSelectedCredentialId] =
    useState<string | null>(null);

  const [showPaymentDialog, setShowPaymentDialog] =
    useState(false);

  const [selectedCredentialForPayment, setSelectedCredentialForPayment] =
    useState<Credential | null>(null);

  // ==========================================================
  // FETCH
  // ==========================================================

  const fetchMyCredentials = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const {
        data: credentialsData,
        error: credentialsError,
      } = await supabase
        .from('academy_credentials')
        .select(`
          *,
          academy_exams!exam_id (
            id,
            title,
            slug,
            assessment_type,
            passing_percentage,
            is_paid,
            price,
            currency,
            academy_courses!left (
              title,
              slug
            )
          ),
          academy_assessment_results!result_id (
            percentage,
            passed
          ),
          academy_credential_verifications(count)
        `)
        .eq('user_id', user.id)
        .order('issued_at', {
          ascending: false,
        });

      if (credentialsError) {
        throw credentialsError;
      }

      const {
        data: purchasesData,
        error: purchasesError,
      } = await supabase
        .from('academy_purchases')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('created_at', {
          ascending: false,
        });

      if (!purchasesError && purchasesData) {
        setPurchases(purchasesData);
      }

      const processedCredentials: Credential[] =
        (credentialsData ?? []).map(
          (cred: any) => {
            const exam =
              cred.academy_exams;

            const course =
              exam?.academy_courses;

            const result =
              cred.academy_assessment_results;

            const verificationCount =
              cred.academy_credential_verifications?.[0]
                ?.count ?? 0;

            const purchase =
              purchasesData?.find(
                (p) =>
                  p.product_id === exam?.id,
              );

            return {
              ...cred,

              exam: {
                ...exam,
                course: course || null,
              },

              result:
                result || {
                  percentage: 0,
                  passed: false,
                },

              verification_count:
                verificationCount,

              purchase_id:
                purchase?.id ?? null,

              amount_paid:
                purchase?.amount ?? null,

              currency:
                purchase?.currency ||
                exam?.currency ||
                'USD',

              payment_status: purchase
                ? 'paid'
                : exam?.is_paid
                  ? 'pending'
                  : 'not_required',
            };
          },
        );

      setCredentials(
        processedCredentials,
      );

      const total =
        processedCredentials.length;

      const active =
        processedCredentials.filter(
          (c) => c.status === 'active',
        ).length;

      const expired =
        processedCredentials.filter(
          (c) => c.status === 'expired',
        ).length;

      const revoked =
        processedCredentials.filter(
          (c) => c.status === 'revoked',
        ).length;

      const certifications =
        processedCredentials.filter(
          (c) =>
            c.credential_type ===
            'certification',
        ).length;

      const professional =
        processedCredentials.filter(
          (c) =>
            c.credential_type ===
            'professional',
        ).length;

      const course =
        processedCredentials.filter(
          (c) =>
            c.credential_type === 'course',
        ).length;

      const totalVerifications =
        processedCredentials.reduce(
          (sum, credential) =>
            sum +
            (credential.verification_count ||
              0),
          0,
        );

      const totalPaidCredentials =
        processedCredentials.filter(
          (c) =>
            c.payment_status === 'paid',
        ).length;

      const totalSpent =
        purchasesData?.reduce(
          (sum, purchase) =>
            sum + (purchase.amount || 0),
          0,
        ) || 0;

      setStats({
        total,
        active,
        expired,
        revoked,
        certifications,
        professional,
        course,
        total_verifications:
          totalVerifications,
        total_paid_credentials:
          totalPaidCredentials,
        total_spent: totalSpent,
      });
    } catch (error) {
      console.error(
        'Error fetching credentials:',
        error,
      );

      addError(
        'Failed to load your credentials',
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    user,
    supabase,
    addError,
  ]);

  useEffect(() => {
    fetchMyCredentials();
  }, [fetchMyCredentials]);

  // ==========================================================
  // ACTIONS
  // ==========================================================

  const copyLink = async (
    credentialId: string,
  ) => {
    const url =
      `${window.location.origin}` +
      `/academy/certificates/${credentialId}`;

    try {
      await navigator.clipboard.writeText(
        url,
      );

      setCopiedId(credentialId);

      addSuccess(
        'Certificate link copied',
      );

      setTimeout(
        () => setCopiedId(null),
        2500,
      );
    } catch {
      addError(
        'Unable to copy certificate link',
      );
    }
  };

  const shareCredential = (
    credentialId: string,
  ) => {
    setSelectedCredentialId(
      credentialId,
    );

    setShowShareDialog(true);
  };

  const viewPaymentDetails = (
    credential: Credential,
  ) => {
    setSelectedCredentialForPayment(
      credential,
    );

    setShowPaymentDialog(true);
  };

  // ==========================================================
  // FILTER / SORT
  // ==========================================================

  const filteredCredentials =
    useMemo(() => {
      let filtered = [
        ...credentials,
      ];

      if (searchQuery.trim()) {
        const query =
          searchQuery
            .toLowerCase()
            .trim();

        filtered =
          filtered.filter(
            (credential) =>
              credential.title
                ?.toLowerCase()
                .includes(query) ||
              credential.credential_number
                ?.toLowerCase()
                .includes(query) ||
              credential.exam?.title
                ?.toLowerCase()
                .includes(query) ||
              credential.exam?.course?.title
                ?.toLowerCase()
                .includes(query),
          );
      }

      if (typeFilter !== 'all') {
        filtered =
          filtered.filter(
            (credential) =>
              credential.credential_type ===
              typeFilter,
          );
      }

      if (statusFilter !== 'all') {
        filtered =
          filtered.filter(
            (credential) =>
              credential.status ===
              statusFilter,
          );
      }

      if (paymentFilter !== 'all') {
        if (paymentFilter === 'paid') {
          filtered =
            filtered.filter(
              (credential) =>
                credential.payment_status ===
                'paid',
            );
        }

        if (paymentFilter === 'unpaid') {
          filtered =
            filtered.filter(
              (credential) =>
                credential.payment_status ===
                  'pending' ||
                credential.payment_status ===
                  'failed',
            );
        }

        if (paymentFilter === 'free') {
          filtered =
            filtered.filter(
              (credential) =>
                credential.payment_status ===
                'not_required',
            );
        }
      }

      switch (sortBy) {
        case 'recent':
          filtered.sort(
            (a, b) =>
              new Date(
                b.issued_at,
              ).getTime() -
              new Date(
                a.issued_at,
              ).getTime(),
          );
          break;

        case 'oldest':
          filtered.sort(
            (a, b) =>
              new Date(
                a.issued_at,
              ).getTime() -
              new Date(
                b.issued_at,
              ).getTime(),
          );
          break;

        case 'title':
          filtered.sort(
            (a, b) =>
              a.title.localeCompare(
                b.title,
              ),
          );
          break;

        case 'type': {
          const order = {
            certification: 0,
            professional: 1,
            course: 2,
          };

          filtered.sort(
            (a, b) =>
              (order[
                a.credential_type
              ] ?? 3) -
              (order[
                b.credential_type
              ] ?? 3),
          );

          break;
        }

        case 'price':
          filtered.sort(
            (a, b) =>
              (a.amount_paid || 0) -
              (b.amount_paid || 0),
          );
          break;
      }

      return filtered;
    }, [
      credentials,
      searchQuery,
      typeFilter,
      statusFilter,
      paymentFilter,
      sortBy,
    ]);

  const recentCredential =
    credentials[0] || null;

  const hasFilters =
    Boolean(searchQuery) ||
    typeFilter !== 'all' ||
    statusFilter !== 'all' ||
    paymentFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setStatusFilter('all');
    setPaymentFilter('all');
    setSortBy('recent');
  };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (isLoading) {
    return <MyCredentialsSkeleton />;
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-background">
      {/* =====================================================
          AMBIENT BACKGROUND
      ===================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-primary/[0.045] blur-[120px]" />

        <div className="absolute top-[45%] -right-32 h-[400px] w-[400px] rounded-full bg-purple-500/[0.035] blur-[110px]" />

        <div className="absolute bottom-0 -left-32 h-[400px] w-[400px] rounded-full bg-sky-500/[0.035] blur-[110px]" />
      </div>

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="border-b border-border/40 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.06] px-3 py-1.5 text-xs font-medium text-primary">
                <Award className="h-3.5 w-3.5" />
                AI Seeker Academy
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                My Credentials
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Your verified learning
                achievements, certificates,
                and professional
                credentials earned through
                AI Seeker Academy.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link href="/academy/assessments">
                <Button
                  variant="outline"
                  className="rounded-xl"
                >
                  <GraduationCap className="mr-2 h-4 w-4" />
                  Browse Assessments
                </Button>
              </Link>

              <Button
                onClick={() =>
                  window.print()
                }
                className="rounded-xl"
              >
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          OVERVIEW
      ===================================================== */}

      {stats && (
        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <OverviewStat
              label="Credentials"
              value={stats.total}
              icon={Award}
              emphasis
            />

            <OverviewStat
              label="Active"
              value={stats.active}
              icon={CheckCircle2}
              tone="emerald"
            />

            <OverviewStat
              label="Certifications"
              value={stats.certifications}
              icon={GraduationCap}
              tone="purple"
            />

            <OverviewStat
              label="Professional"
              value={stats.professional}
              icon={Trophy}
              tone="amber"
            />

            <OverviewStat
              label="Verifications"
              value={stats.total_verifications}
              icon={Eye}
              tone="blue"
            />

            <OverviewStat
              label="Total Spent"
              value={formatCurrency(
                stats.total_spent,
              )}
              icon={DollarSign}
              tone="rose"
            />
          </div>
        </section>
      )}

      {/* =====================================================
          RECENTLY EARNED
      ===================================================== */}

      {recentCredential && !hasFilters && (
        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Latest achievement
              </p>

              <h2 className="mt-1 text-xl font-bold tracking-tight">
                Recently Earned
              </h2>
            </div>

            <span className="hidden text-xs text-muted-foreground sm:block">
              Your newest credential
            </span>
          </div>

          <FeaturedCredential
            credential={recentCredential}
            onCopyLink={copyLink}
            onShare={shareCredential}
            onViewPayment={
              viewPaymentDetails
            }
            copiedId={copiedId}
          />
        </section>
      )}

      {/* =====================================================
          CREDENTIAL COLLECTION
      ===================================================== */}

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                All Credentials
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Browse your certificates and
                achievements.
              </p>
            </div>

            <p className="text-xs text-muted-foreground">
              Showing{' '}
              <span className="font-semibold text-foreground">
                {filteredCredentials.length}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-foreground">
                {credentials.length}
              </span>
            </p>
          </div>

          {/* FILTER BAR */}

          <Card className="rounded-2xl border-border/40 bg-card/50 p-3 shadow-sm backdrop-blur-xl">
            <div className="flex flex-col gap-3 xl:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(
                      event.target.value,
                    )
                  }
                  placeholder="Search by credential, certificate number, exam..."
                  className="h-10 rounded-xl border-border/40 bg-background/50 pl-9 pr-9"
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

              <div className="flex flex-wrap gap-2">
                <Select
                  value={typeFilter}
                  onValueChange={
                    setTypeFilter
                  }
                >
                  <SelectTrigger className="h-10 w-[130px] rounded-xl border-border/40 bg-background/50">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="all">
                      All Types
                    </SelectItem>
                    <SelectItem value="certification">
                      Certification
                    </SelectItem>
                    <SelectItem value="professional">
                      Professional
                    </SelectItem>
                    <SelectItem value="course">
                      Course
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={statusFilter}
                  onValueChange={
                    setStatusFilter
                  }
                >
                  <SelectTrigger className="h-10 w-[125px] rounded-xl border-border/40 bg-background/50">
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
                  value={paymentFilter}
                  onValueChange={
                    setPaymentFilter
                  }
                >
                  <SelectTrigger className="h-10 w-[125px] rounded-xl border-border/40 bg-background/50">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="all">
                      All Payments
                    </SelectItem>
                    <SelectItem value="paid">
                      Paid
                    </SelectItem>
                    <SelectItem value="unpaid">
                      Pending
                    </SelectItem>
                    <SelectItem value="free">
                      Free
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={sortBy}
                  onValueChange={setSortBy}
                >
                  <SelectTrigger className="h-10 w-[130px] rounded-xl border-border/40 bg-background/50">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    {SORT_OPTIONS.map(
                      (option) => (
                        <SelectItem
                          key={option.value}
                          value={
                            option.value
                          }
                        >
                          {option.label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>

                <div className="flex h-10 items-center rounded-xl border border-border/40 bg-background/50 p-1">
                  <button
                    type="button"
                    onClick={() =>
                      setViewMode(
                        'grid',
                      )
                    }
                    className={cn(
                      'flex h-8 w-9 items-center justify-center rounded-lg transition-all',
                      viewMode ===
                        'grid'
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                    )}
                    aria-label="Grid view"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setViewMode(
                        'list',
                      )
                    }
                    className={cn(
                      'flex h-8 w-9 items-center justify-center rounded-lg transition-all',
                      viewMode ===
                        'list'
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                    )}
                    aria-label="List view"
                  >
                    <ListIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {hasFilters && (
              <div className="mt-3 flex items-center justify-between border-t border-border/30 pt-3">
                <p className="text-xs text-muted-foreground">
                  Filters are active
                </p>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={
                    clearFilters
                  }
                  className="h-7 rounded-lg px-2 text-xs"
                >
                  Clear filters
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* ===================================================
            RESULTS
        =================================================== */}

        {filteredCredentials.length >
        0 ? (
          <div
            className={cn(
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'
                : 'space-y-3',
            )}
          >
            {filteredCredentials.map(
              (credential) => (
                <CredentialCard
                  key={credential.id}
                  credential={
                    credential
                  }
                  viewMode={
                    viewMode
                  }
                  onCopyLink={
                    copyLink
                  }
                  onShare={
                    shareCredential
                  }
                  onViewPayment={
                    viewPaymentDetails
                  }
                  copiedId={
                    copiedId
                  }
                />
              ),
            )}
          </div>
        ) : (
          <EmptyState
            hasFilters={hasFilters}
            onClearFilters={
              clearFilters
            }
          />
        )}
      </section>

      {/* =====================================================
          SHARE DIALOG
      ===================================================== */}

      <ShareDialog
        open={showShareDialog}
        onOpenChange={
          setShowShareDialog
        }
        credential={
          selectedCredentialId
            ? credentials.find(
                (credential) =>
                  credential.id ===
                  selectedCredentialId,
              ) || null
            : null
        }
        onSuccess={addSuccess}
      />

      {/* =====================================================
          PAYMENT DIALOG
      ===================================================== */}

      <PaymentDialog
        open={showPaymentDialog}
        onOpenChange={
          setShowPaymentDialog
        }
        credential={
          selectedCredentialForPayment
        }
      />
    </div>
  );
}

// ============================================================
// OVERVIEW STAT
// ============================================================

function OverviewStat({
  label,
  value,
  icon: Icon,
  tone = 'primary',
  emphasis = false,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  tone?:
    | 'primary'
    | 'emerald'
    | 'purple'
    | 'amber'
    | 'blue'
    | 'rose';
  emphasis?: boolean;
}) {
  const toneClasses = {
    primary:
      'bg-primary/10 text-primary',
    emerald:
      'bg-emerald-500/10 text-emerald-500',
    purple:
      'bg-purple-500/10 text-purple-500',
    amber:
      'bg-amber-500/10 text-amber-500',
    blue:
      'bg-blue-500/10 text-blue-500',
    rose:
      'bg-rose-500/10 text-rose-500',
  };

  return (
    <Card
      className={cn(
        'rounded-2xl border-border/40 bg-card/50 p-4 backdrop-blur-xl',
        emphasis &&
          'border-primary/15 bg-primary/[0.035]',
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
            toneClasses[tone],
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="truncate text-lg font-bold">
            {value}
          </p>

          <p className="truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// FEATURED CREDENTIAL
// ============================================================

function FeaturedCredential({
  credential,
  onCopyLink,
  onShare,
  onViewPayment,
  copiedId,
}: {
  credential: Credential;
  onCopyLink: (
    id: string,
  ) => void;
  onShare: (
    id: string,
  ) => void;
  onViewPayment: (
    credential: Credential,
  ) => void;
  copiedId: string | null;
}) {
  const typeConfig =
    getTypeConfig(
      credential.credential_type,
    );

  const statusConfig =
    getStatusConfig(
      credential.status,
    );

  const StatusIcon =
    statusConfig.icon;

  const isPaid =
    credential.payment_status ===
    'paid';

  const isFree =
    credential.payment_status ===
    'not_required';

  const needsPayment =
    credential.exam?.is_paid &&
    !isPaid &&
    !isFree;

  const TypeIcon =
    typeConfig.icon;

  return (
    <Card
      className={cn(
        'relative overflow-hidden rounded-3xl border bg-card/60 backdrop-blur-xl',
        typeConfig.border,
      )}
    >
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-br opacity-100',
          typeConfig.gradient,
        )}
      />

      <div className="relative grid gap-6 p-5 sm:p-6 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:p-7">
        <div
          className={cn(
            'flex h-16 w-16 items-center justify-center rounded-2xl border',
            typeConfig.iconBg,
            typeConfig.border,
          )}
        >
          <TypeIcon className="h-8 w-8" />
        </div>

        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge
              className={cn(
                'border',
                typeConfig.color,
              )}
            >
              {typeConfig.emoji}{' '}
              {typeConfig.label}
            </Badge>

            <Badge
              className={cn(
                'border',
                statusConfig.className,
              )}
            >
              <StatusIcon className="mr-1 h-3 w-3" />
              {statusConfig.label}
            </Badge>

            {isPaid && (
              <Badge className="border-emerald-500/20 bg-emerald-500/10 text-emerald-500">
                Paid
              </Badge>
            )}

            {isFree && (
              <Badge className="border-blue-500/20 bg-blue-500/10 text-blue-500">
                Free
              </Badge>
            )}

            {needsPayment && (
              <Badge className="border-amber-500/20 bg-amber-500/10 text-amber-500">
                <Lock className="mr-1 h-3 w-3" />
                Payment Pending
              </Badge>
            )}
          </div>

          <Link
            href={`/academy/certificates/${credential.id}`}
          >
            <h3 className="truncate text-xl font-bold transition-colors hover:text-primary sm:text-2xl">
              {credential.title}
            </h3>
          </Link>

          <p className="mt-1 text-sm text-muted-foreground">
            {credential.exam?.course
              ?.title ||
              credential.exam
                ?.title ||
              'AI Seeker Academy'}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span>
              Score:{' '}
              <strong className="text-emerald-500">
                {credential.result
                  ?.percentage || 0}
                %
              </strong>
            </span>

            <span>
              Issued:{' '}
              {formatDate(
                credential.issued_at,
              )}
            </span>

            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {
                credential.verification_count
              }{' '}
              verifications
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 lg:flex-col">
          <Link
            href={`/academy/certificates/${credential.id}`}
            className="flex-1 lg:flex-none"
          >
            <Button className="w-full rounded-xl">
              <Eye className="mr-2 h-4 w-4" />
              View Certificate
            </Button>
          </Link>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl"
              onClick={() =>
                onCopyLink(
                  credential.id,
                )
              }
            >
              {copiedId ===
              credential.id ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>

            <Button
              variant="outline"
              size="icon"
              className="rounded-xl"
              onClick={() =>
                onShare(
                  credential.id,
                )
              }
            >
              <Share2 className="h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              size="icon"
              className="rounded-xl"
              onClick={() =>
                onViewPayment(
                  credential,
                )
              }
            >
              <CreditCard className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// CREDENTIAL CARD
// ============================================================

function CredentialCard({
  credential,
  viewMode,
  onCopyLink,
  onShare,
  onViewPayment,
  copiedId,
}: {
  credential: Credential;
  viewMode: 'grid' | 'list';
  onCopyLink: (
    id: string,
  ) => void;
  onShare: (
    id: string,
  ) => void;
  onViewPayment: (
    credential: Credential,
  ) => void;
  copiedId: string | null;
}) {
  const typeConfig =
    getTypeConfig(
      credential.credential_type,
    );

  const statusConfig =
    getStatusConfig(
      credential.status,
    );

  const StatusIcon =
    statusConfig.icon;

  const TypeIcon =
    typeConfig.icon;

  const isPaid =
    credential.payment_status ===
    'paid';

  const isFree =
    credential.payment_status ===
    'not_required';

  const needsPayment =
    credential.exam?.is_paid &&
    !isPaid &&
    !isFree;

  if (viewMode === 'list') {
    return (
      <ListCredentialCard
        credential={credential}
        typeConfig={typeConfig}
        statusConfig={statusConfig}
        isPaid={isPaid}
        isFree={isFree}
        needsPayment={needsPayment}
        onCopyLink={onCopyLink}
        onShare={onShare}
        onViewPayment={
          onViewPayment
        }
        copiedId={copiedId}
      />
    );
  }

  return (
    <Card
      className={cn(
        'group overflow-hidden rounded-2xl border-border/40 bg-card/55 backdrop-blur-xl transition-all duration-300',
        'hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/[0.04]',
      )}
    >
      {/* Card Header */}

      <div
        className={cn(
          'relative border-b p-5',
          typeConfig.border,
          `bg-gradient-to-br ${typeConfig.gradient}`,
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-xl',
              typeConfig.iconBg,
            )}
          >
            <TypeIcon className="h-5 w-5" />
          </div>

          <div className="flex flex-wrap justify-end gap-1.5">
            <Badge
              className={cn(
                'border text-[10px]',
                statusConfig.className,
              )}
            >
              <StatusIcon className="mr-1 h-3 w-3" />
              {statusConfig.label}
            </Badge>

            {isPaid && (
              <Badge className="border-emerald-500/20 bg-emerald-500/10 text-[10px] text-emerald-500">
                Paid
              </Badge>
            )}

            {isFree && (
              <Badge className="border-blue-500/20 bg-blue-500/10 text-[10px] text-blue-500">
                Free
              </Badge>
            )}

            {needsPayment && (
              <Badge className="border-amber-500/20 bg-amber-500/10 text-[10px] text-amber-500">
                <Lock className="mr-1 h-3 w-3" />
                Pending
              </Badge>
            )}
          </div>
        </div>

        <div className="mt-5">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {typeConfig.label}
          </p>

          <Link
            href={`/academy/certificates/${credential.id}`}
          >
            <h3 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold tracking-tight transition-colors group-hover:text-primary">
              {credential.title}
            </h3>
          </Link>
        </div>
      </div>

      {/* Body */}

      <div className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Credential ID
            </p>

            <p className="mt-1 max-w-[170px] truncate font-mono text-xs font-medium">
              {credential.credential_number}
            </p>
          </div>

          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Score
            </p>

            <p
              className={cn(
                'mt-1 text-lg font-bold',
                credential.result
                  ?.percentage >=
                  (credential.exam
                    ?.passing_percentage ||
                    80)
                  ? 'text-emerald-500'
                  : 'text-amber-500',
              )}
            >
              {credential.result
                ?.percentage || 0}
              %
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MiniInfo
            label="Issued"
            value={formatDate(
              credential.issued_at,
            )}
          />

          <MiniInfo
            label="Verifications"
            value={`${credential.verification_count || 0}`}
          />
        </div>

        {credential.exam?.course && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-border/30 bg-muted/20 p-3">
            <BookOpen className="h-4 w-4 shrink-0 text-muted-foreground" />

            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                Course
              </p>

              <p className="truncate text-xs font-medium">
                {
                  credential.exam
                    .course.title
                }
              </p>
            </div>
          </div>
        )}

        <div className="mt-4 flex gap-2 border-t border-border/30 pt-4">
          <Link
            href={`/academy/certificates/${credential.id}`}
            className="min-w-0 flex-1"
          >
            <Button className="w-full rounded-xl">
              <Eye className="mr-2 h-4 w-4" />
              View
            </Button>
          </Link>

          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 shrink-0 rounded-xl"
            onClick={() =>
              onViewPayment(
                credential,
              )
            }
          >
            <CreditCard className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 shrink-0 rounded-xl"
            onClick={() =>
              onCopyLink(
                credential.id,
              )
            }
          >
            {copiedId ===
            credential.id ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 shrink-0 rounded-xl"
            onClick={() =>
              onShare(
                credential.id,
              )
            }
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// LIST CARD
// ============================================================

function ListCredentialCard({
  credential,
  typeConfig,
  statusConfig,
  isPaid,
  isFree,
  needsPayment,
  onCopyLink,
  onShare,
  onViewPayment,
  copiedId,
}: any) {
  const StatusIcon =
    statusConfig.icon;

  const TypeIcon =
    typeConfig.icon;

  return (
    <Card className="group rounded-2xl border-border/40 bg-card/55 p-4 backdrop-blur-xl transition-all hover:border-primary/20 hover:shadow-lg">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl',
            typeConfig.iconBg,
          )}
        >
          <TypeIcon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              className={cn(
                'border text-[10px]',
                typeConfig.color,
              )}
            >
              {typeConfig.emoji}{' '}
              {typeConfig.shortLabel}
            </Badge>

            <Badge
              className={cn(
                'border text-[10px]',
                statusConfig.className,
              )}
            >
              <StatusIcon className="mr-1 h-3 w-3" />
              {statusConfig.label}
            </Badge>

            {isPaid && (
              <Badge className="border-emerald-500/20 bg-emerald-500/10 text-[10px] text-emerald-500">
                Paid
              </Badge>
            )}

            {isFree && (
              <Badge className="border-blue-500/20 bg-blue-500/10 text-[10px] text-blue-500">
                Free
              </Badge>
            )}

            {needsPayment && (
              <Badge className="border-amber-500/20 bg-amber-500/10 text-[10px] text-amber-500">
                <Lock className="mr-1 h-3 w-3" />
                Payment Pending
              </Badge>
            )}
          </div>

          <Link
            href={`/academy/certificates/${credential.id}`}
          >
            <h3 className="mt-1 truncate font-semibold transition-colors group-hover:text-primary">
              {credential.title}
            </h3>
          </Link>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="font-mono">
              {credential.credential_number}
            </span>

            <span>•</span>

            <span>
              Issued{' '}
              {formatDate(
                credential.issued_at,
              )}
            </span>

            <span>•</span>

            <span>
              Score:{' '}
              <strong className="text-emerald-500">
                {credential.result
                  ?.percentage || 0}
                %
              </strong>
            </span>

            <span>•</span>

            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {
                credential.verification_count ||
                0
              }
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/academy/certificates/${credential.id}`}
          >
            <Button className="rounded-xl">
              <Eye className="mr-2 h-4 w-4" />
              View
            </Button>
          </Link>

          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-xl"
            onClick={() =>
              onViewPayment(
                credential,
              )
            }
          >
            <CreditCard className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-xl"
            onClick={() =>
              onCopyLink(
                credential.id,
              )
            }
          >
            {copiedId ===
            credential.id ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-xl"
            onClick={() =>
              onShare(
                credential.id,
              )
            }
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// MINI INFO
// ============================================================

function MiniInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border/30 bg-muted/15 p-3">
      <p className="text-[9px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 truncate text-xs font-semibold">
        {value}
      </p>
    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

function EmptyState({
  hasFilters,
  onClearFilters,
}: {
  hasFilters: boolean;
  onClearFilters: () => void;
}) {
  return (
    <Card className="rounded-3xl border-border/40 bg-card/50 px-6 py-16 text-center backdrop-blur-xl">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border/40 bg-muted/20">
          <Award className="h-8 w-8 text-muted-foreground/40" />
        </div>

        <h3 className="mt-5 text-lg font-bold">
          {hasFilters
            ? 'No matching credentials'
            : 'Your credential collection is empty'}
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {hasFilters
            ? 'Try changing your search or filters to find what you are looking for.'
            : 'Complete and pass an Academy assessment to start building your professional credential collection.'}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {hasFilters ? (
            <Button
              variant="outline"
              onClick={
                onClearFilters
              }
              className="rounded-xl"
            >
              Clear Filters
            </Button>
          ) : (
            <Link href="/academy/assessments">
              <Button className="rounded-xl">
                <GraduationCap className="mr-2 h-4 w-4" />
                Browse Assessments
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// SHARE DIALOG
// ============================================================

function ShareDialog({
  open,
  onOpenChange,
  credential,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (
    open: boolean,
  ) => void;
  credential: Credential | null;
  onSuccess: (
    message: string,
  ) => void;
}) {
  if (!credential) {
    return null;
  }

  const url =
    `${typeof window !== 'undefined' ? window.location.origin : ''}` +
    `/academy/certificates/${credential.id}`;

  const shareText =
    `🎓 I earned "${credential.title}" certification! #AISeeker`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        url,
      );

      onSuccess(
        'Certificate link copied',
      );

      onOpenChange(false);
    } catch {
      // intentionally ignored
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={
        onOpenChange
      }
    >
      <DialogContent className="rounded-3xl border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Share2 className="h-5 w-5" />
            </span>

            Share Certificate
          </DialogTitle>

          <DialogDescription>
            Share your verified AI Seeker
            achievement with others.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-3">
          <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
            <p className="font-semibold">
              {credential.title}
            </p>

            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {
                credential.credential_number
              }
            </p>
          </div>

          <Button
            onClick={copy}
            className="w-full rounded-xl"
          >
            <Copy className="mr-2 h-4 w-4" />
            Copy Certificate Link
          </Button>

          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => {
                window.open(
                  `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`,
                  '_blank',
                  'noopener,noreferrer',
                );

                onOpenChange(
                  false,
                );
              }}
            >
              X
            </Button>

            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => {
                window.open(
                  `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
                  '_blank',
                  'noopener,noreferrer',
                );

                onOpenChange(
                  false,
                );
              }}
            >
              LinkedIn
            </Button>

            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => {
                window.open(
                  `mailto:?subject=${encodeURIComponent(shareText)}&body=${encodeURIComponent(`${shareText}\n\n${url}`)}`,
                  '_blank',
                );

                onOpenChange(
                  false,
                );
              }}
            >
              <Mail className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() =>
              onOpenChange(false)
            }
            className="rounded-xl"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// PAYMENT DIALOG
// ============================================================

function PaymentDialog({
  open,
  onOpenChange,
  credential,
}: {
  open: boolean;
  onOpenChange: (
    open: boolean,
  ) => void;
  credential: Credential | null;
}) {
  if (!credential) {
    return null;
  }

  const isPaid =
    credential.payment_status ===
    'paid';

  const isFree =
    credential.payment_status ===
    'not_required';

  const paymentStatus =
    getPaymentStatusConfig(
      credential.payment_status ||
        'pending',
    );

  const PaymentIcon =
    paymentStatus.icon;

  const amount =
    credential.amount_paid !=
      null
      ? formatCurrency(
          credential.amount_paid,
          credential.currency,
        )
      : credential.exam?.is_paid
        ? formatCurrency(
            credential.exam.price,
            credential.exam
              .currency,
          )
        : 'Free';

  return (
    <Dialog
      open={open}
      onOpenChange={
        onOpenChange
      }
    >
      <DialogContent className="rounded-3xl border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CreditCard className="h-5 w-5" />
            </span>

            Payment Details
          </DialogTitle>

          <DialogDescription>
            Payment information associated
            with this credential.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-3">
          <div className="rounded-2xl border border-border/40 bg-muted/20 p-4">
            <p className="font-semibold">
              {credential.title}
            </p>

            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {
                credential.credential_number
              }
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border/30 bg-muted/10 p-4">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Payment Status
              </p>

              <Badge
                className={cn(
                  'mt-2 border',
                  paymentStatus.color,
                )}
              >
                <PaymentIcon className="mr-1 h-3 w-3" />
                {isFree
                  ? 'Free'
                  : paymentStatus.label}
              </Badge>
            </div>

            <div className="rounded-2xl border border-border/30 bg-muted/10 p-4">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Amount
              </p>

              <p className="mt-2 font-bold">
                {amount}
              </p>
            </div>
          </div>

          {credential.purchase_id && (
            <div className="rounded-2xl border border-border/30 bg-muted/10 p-4">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Purchase ID
              </p>

              <p className="mt-1 break-all font-mono text-xs">
                {
                  credential.purchase_id
                }
              </p>
            </div>
          )}

          {credential.exam?.is_paid &&
            !credential.purchase_id && (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />

                <div>
                  <p className="text-sm font-semibold text-amber-500">
                    Payment Pending
                  </p>

                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    This credential is
                    associated with a
                    premium assessment,
                    but no completed
                    payment has been
                    recorded.
                  </p>
                </div>
              </div>
            )}

          {isPaid && (
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />

              <div>
                <p className="text-sm font-semibold text-emerald-500">
                  Payment Confirmed
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Your payment for this
                  credential has been
                  successfully recorded.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() =>
              onOpenChange(false)
            }
            className="rounded-xl"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// SKELETON
// ============================================================

function MyCredentialsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/40">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Skeleton className="h-5 w-32 rounded-full" />

          <Skeleton className="mt-4 h-10 w-64" />

          <Skeleton className="mt-3 h-5 w-full max-w-xl" />

          <div className="mt-5 flex gap-2">
            <Skeleton className="h-10 w-40 rounded-xl" />
            <Skeleton className="h-10 w-24 rounded-xl" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({
            length: 6,
          }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-20 rounded-2xl"
            />
          ))}
        </div>

        <Skeleton className="mt-8 h-7 w-48" />

        <Skeleton className="mt-2 h-4 w-64" />

        <Skeleton className="mt-5 h-48 rounded-3xl" />

        <Skeleton className="mt-10 h-7 w-48" />

        <Skeleton className="mt-5 h-16 rounded-2xl" />

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({
            length: 6,
          }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-[380px] rounded-2xl"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// ERROR BOUNDARY EXPORT
// ============================================================

export default function MyCredentialsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport
      onError={(error) => {
        console.error(
          'My credentials page error:',
          error,
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      
<ComingSoonWrapper pageKey="credential_dashboard">
        <MyCredentialsContent />
      </ComingSoonWrapper>
    </ErrorBoundary>
  );
}