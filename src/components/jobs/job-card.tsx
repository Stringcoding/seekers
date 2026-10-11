'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  MapPin,
  DollarSign,
  Eye,
  Users,
  Building2,
  Share2,
  CheckCircle2,
  Bell,
  Globe2,
  ArrowUpRight,
  BadgeCheck,
  Lock,
  Sparkles,
  Zap,
  Clock3,
  Loader2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';

import { useCountry } from '@/providers/country-provider';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

import {
  isJobEligibleForCountry,
  getJobEligibilityBadges,
} from '@/lib/utils/country';

// ============================================================
// SUPABASE CLIENT
// ============================================================

const supabase = createClient();

// ============================================================
// TYPES
// ============================================================

export interface Job {
  id: string;
  title: string;
  slug: string;

  company: string;
  companyLogo?: string;
  companyId?: string;

  location: string;
  salary: string;

  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;

  salaryType?:
    | 'hourly'
    | 'yearly'
    | 'monthly'
    | 'per-project'
    | 'per-task';

  postedAt: string;
  postedTime: string;

  type:
    | 'contract'
    | 'full-time'
    | 'one-time-gig'
    | 'part-time'
    | 'freelance';

  category: string[];

  isFeatured?: boolean;
  isRemote?: boolean;
  isUrgent?: boolean;

  experienceLevel?:
    | 'entry'
    | 'mid'
    | 'senior'
    | 'lead'
    | 'director';

  description?: string;
  requirements?: string[];

  applicationCount?: number;
  views?: number;

  saved?: boolean;
  applied?: boolean;

  companyVerified?: boolean;

  countries?: string[];
  isWorldwide?: boolean;
  eligibilityUnknown?: boolean;
}

interface JobCardProps {
  job: Job;

  viewMode?: 'grid' | 'list';

  onSave?: (saved: boolean) => void;
  onShare?: () => void;
  onApply?: () => void;
  onPreview?: () => void;
  onAlert?: () => void;

  className?: string;

  showSave?: boolean;
  showEligibility?: boolean;
}

// ============================================================
// CONSTANTS
// ============================================================

const SALARY_TYPE_LABELS: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

// ============================================================
// HELPERS
// ============================================================

const getSalaryTypeLabel = (type?: Job['salaryType']): string => {
  if (!type) return '';

  return SALARY_TYPE_LABELS[type] || '';
};

const formatSalaryDisplay = (job: Job): string => {
  const currencyCode = (job.salaryCurrency || 'USD').toUpperCase();

  const currencySymbol =
    currencyCode === 'USD'
      ? '$'
      : currencyCode === 'NGN'
        ? '₦'
        : currencyCode === 'GBP'
          ? '£'
          : currencyCode === 'EUR'
            ? '€'
            : `${currencyCode} `;

  const formatAmount = (amount: number) =>
    `${currencySymbol}${amount.toLocaleString('en-US')}`;

  if (job.salaryMin != null && job.salaryMax != null) {
    return `${formatAmount(job.salaryMin)} – ${formatAmount(job.salaryMax)}`;
  }

  if (job.salaryMin != null) {
    return `${formatAmount(job.salaryMin)}+`;
  }

  if (job.salaryMax != null) {
    return `Up to ${formatAmount(job.salaryMax)}`;
  }

  return job.salary || 'Competitive';
};

const getTimeAgo = (dateString: string) => {
  const diff = Math.floor(
    (Date.now() - new Date(dateString).getTime()) / (1000 * 60),
  );

  if (diff < 1) return 'Just now';

  if (diff < 60) {
    return `${diff}m ago`;
  }

  if (diff < 1440) {
    return `${Math.floor(diff / 60)}h ago`;
  }

  if (diff < 10080) {
    return `${Math.floor(diff / 1440)}d ago`;
  }

  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const getJobTypeLabel = (type?: Job['type']) => {
  if (!type) return 'Contract';

  const labels: Record<string, string> = {
    contract: 'Contract',
    'full-time': 'Full-time',
    'one-time-gig': 'One-time',
    'part-time': 'Part-time',
    freelance: 'Freelance',
  };

  return labels[type] || type.replace(/-/g, ' ');
};

const getExperienceLabel = (level?: Job['experienceLevel']) => {
  if (!level) return null;

  const labels: Record<string, string> = {
    entry: 'Entry level',
    mid: 'Mid level',
    senior: 'Senior',
    lead: 'Lead',
    director: 'Director',
  };

  return labels[level] || level;
};

// ============================================================
// COMPANY LOGO
// ============================================================

function CompanyLogo({
  job,
  size = 'md',
}: {
  job: Job;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizes = {
    sm: 'h-9 w-9 rounded-lg text-xs',
    md: 'h-11 w-11 rounded-xl text-sm',
    lg: 'h-12 w-12 rounded-[14px] text-base',
  };

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden border border-border/70 bg-muted/40 font-black text-primary shadow-sm',
        sizes[size],
      )}
    >
      {job.companyLogo ? (
        <img
          src={job.companyLogo}
          alt={job.company || 'Company'}
          className="h-full w-full object-cover"
          onError={(event) => {
            const target = event.currentTarget;
            target.style.display = 'none';
          }}
        />
      ) : (
        <span>
          {job.company?.charAt(0)?.toUpperCase() || 'C'}
        </span>
      )}

      {job.companyVerified && (
        <span className="absolute bottom-0 right-0 flex h-4 w-4 translate-x-1/4 translate-y-1/4 items-center justify-center rounded-full border-2 border-card bg-blue-500 text-white">
          <BadgeCheck className="h-2.5 w-2.5" />
        </span>
      )}
    </div>
  );
}

// ============================================================
// STATUS BADGES
// ============================================================

function JobStatusBadges({ job }: { job: Job }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {job.isFeatured && (
        <Badge
          className="
            rounded-md border border-amber-500/20
            bg-amber-500/10
            px-2 py-0.5
            text-[9px] font-black uppercase tracking-wide
            text-amber-600
          "
        >
          <Sparkles className="mr-1 h-3 w-3" />
          Featured
        </Badge>
      )}

      {job.isUrgent && (
        <Badge
          className="
            rounded-md border border-red-500/20
            bg-red-500/10
            px-2 py-0.5
            text-[9px] font-black uppercase tracking-wide
            text-red-600
          "
        >
          <Zap className="mr-1 h-3 w-3" />
          Urgent
        </Badge>
      )}
    </div>
  );
}

// ============================================================
// ELIGIBILITY
// ============================================================

const EligibilityBadges: React.FC<{
  job: Job;
  userCountry: string;
  showLabel?: boolean;
}> = ({ job, userCountry, showLabel = true }) => {
  const isEligible = isJobEligibleForCountry(job, userCountry);

  const badges = getJobEligibilityBadges(job);

  // Unknown
  if (job.eligibilityUnknown && !job.isWorldwide) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/[0.07] px-2.5 py-1">
        <Lock className="h-3 w-3 text-amber-600" />

        <span className="text-[10px] font-bold text-amber-700">
          Eligibility unknown
        </span>
      </div>
    );
  }

  // Worldwide
  if (job.isWorldwide) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="
            inline-flex items-center gap-1.5
            rounded-lg border border-blue-500/20
            bg-blue-500/[0.07]
            px-2.5 py-1
            text-[10px] font-black text-blue-600
          "
        >
          <Globe2 className="h-3 w-3" />
          Worldwide
        </span>

        {showLabel && (
          <span className="text-[10px] font-medium text-muted-foreground">
            Open globally
          </span>
        )}
      </div>
    );
  }

  // Country-specific
  if (badges.length > 0) {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {badges.slice(0, 3).map((badge) => (
          <span
            key={badge.code}
            className={cn(
              'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[9px] font-black',
              badge.code === userCountry
                ? 'border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-600'
                : 'border-border/60 bg-muted/30 text-muted-foreground',
            )}
          >
            {badge.flag}
            {badge.code}
          </span>
        ))}

        {badges.length > 3 && (
          <span className="rounded-md border border-border/60 bg-muted/30 px-2 py-0.5 text-[9px] font-black text-muted-foreground">
            +{badges.length - 3}
          </span>
        )}

        {showLabel && (
          <span
            className={cn(
              'ml-1 text-[10px] font-bold',
              isEligible
                ? 'text-emerald-600'
                : 'text-muted-foreground',
            )}
          >
            {isEligible
              ? 'You can apply'
              : 'Check eligibility'}
          </span>
        )}
      </div>
    );
  }

  return null;
};

function EligibilityStatus({
  job,
  userCountry,
}: {
  job: Job;
  userCountry: string;
}) {
  if (job.isWorldwide) return null;

  if (
    !job.countries ||
    job.countries.length === 0 ||
    job.eligibilityUnknown
  ) {
    return null;
  }

  const eligible = isJobEligibleForCountry(
    job,
    userCountry,
  );

  if (eligible) {
    return (
      <span
        className="
          inline-flex items-center gap-1
          rounded-md border border-emerald-500/20
          bg-emerald-500/[0.07]
          px-2 py-0.5
          text-[9px] font-black uppercase tracking-wide
          text-emerald-600
        "
      >
        <CheckCircle2 className="h-3 w-3" />
        Eligible
      </span>
    );
  }

  return (
    <span
      className="
        inline-flex items-center gap-1
        rounded-md border border-red-500/20
        bg-red-500/[0.06]
        px-2 py-0.5
        text-[9px] font-black uppercase tracking-wide
        text-red-600
      "
    >
      <Lock className="h-3 w-3" />
      Not eligible
    </span>
  );
}

// ============================================================
// META PILL
// ============================================================

function MetaPill({
  children,
  variant = 'default',
}: {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'blue';
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-black sm:text-[11px]',
        variant === 'primary' &&
          'border-primary/15 bg-primary/[0.07] text-primary',

        variant === 'blue' &&
          'border-blue-500/15 bg-blue-500/[0.06] text-blue-600',

        variant === 'default' &&
          'border-border/60 bg-muted/30 text-muted-foreground',
      )}
    >
      {children}
    </span>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export const JobCard = ({
  job,
  viewMode = 'grid',
  onSave,
  onShare,
  onApply,
  onPreview,
  onAlert,
  className,
  showSave = true,
  showEligibility = true,
}: JobCardProps) => {
  const router = useRouter();
  const {
    selectedCountry,
    isWorldwide: userIsWorldwide,
  } = useCountry();

  const { user } = useAuth();
  const { addSuccess, addError } = useToast();

  const [isSaved, setIsSaved] = useState(
    job.saved || false,
  );

  const [isSharing, setIsSharing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // ============================================================
  // SYNC SAVED STATE
  // ============================================================

  useEffect(() => {
    setIsSaved(job.saved || false);
  }, [job.saved]);

  // ============================================================
  // COUNTRY
  // ============================================================

  const userCountry = userIsWorldwide
    ? 'WW'
    : selectedCountry;

  const isEligible = useMemo(() => {
    return isJobEligibleForCountry(
      job,
      userCountry,
    );
  }, [job, userCountry]);

  const canApply =
    isEligible ||
    job.isWorldwide ||
    !job.countries ||
    job.countries.length === 0;

  const experienceLabel = getExperienceLabel(
    job.experienceLevel,
  );

  // ============================================================
  // SAVE - ✅ Now persists to database
  // ============================================================

  const handleSave = useCallback(async (
    event: React.MouseEvent,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    // Require user to be logged in
    if (!user) {
      addError('Please sign in to save jobs');
      router.push('/sign-in');
      return;
    }

    if (isSaving) return;

    const nextState = !isSaved;
    setIsSaving(true);

    try {
      if (nextState) {
        // ✅ Save job
        const { error } = await supabase
          .from('saved_jobs')
          .insert({
            user_id: user.id,
            job_id: job.id,
            created_at: new Date().toISOString(),
          });

        if (error) {
          // If duplicate, it's already saved
          if (error.code === '23505') {
            addSuccess('Job already saved');
            setIsSaved(true);
          } else {
            throw error;
          }
        } else {
          addSuccess('Job saved successfully');
          setIsSaved(true);
        }
      } else {
        // ✅ Remove saved job
        const { error } = await supabase
          .from('saved_jobs')
          .delete()
          .eq('user_id', user.id)
          .eq('job_id', job.id);

        if (error) {
          throw error;
        }

        addSuccess('Job removed from saved');
        setIsSaved(false);
      }

      // Callback for parent component
      onSave?.(nextState);

    } catch (error: any) {
      console.error('Error saving job:', error);
      addError(error.message || 'Failed to save job');
      // Revert state on error
      setIsSaved(!nextState);
    } finally {
      setIsSaving(false);
    }
  }, [user, job.id, isSaved, isSaving, addSuccess, addError, router, onSave]);

  // ============================================================
  // SHARE
  // ============================================================

  const handleShare = async (
    event: React.MouseEvent,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (onShare) {
      onShare();
      return;
    }

    setIsSharing(true);

    const url = `${window.location.origin}/jobs/${job.slug}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: job.title,
          text: `Check out this ${job.title} role at ${job.company}`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        addSuccess('Job link copied to clipboard');
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Share error:', error);
        addError('Failed to share job');
      }
    } finally {
      setIsSharing(false);
    }
  };

  // ============================================================
  // PREVIEW
  // ============================================================

  const handlePreview = (
    event: React.MouseEvent,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    onPreview?.();
  };

  // ============================================================
  // ALERT
  // ============================================================

  const handleAlert = (
    event: React.MouseEvent,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    onAlert?.();
  };

  // ============================================================
  // ACTION BUTTON
  // ✅ CHANGED: black → theme blue (bg-primary)
  // ============================================================

  const ApplyButton = ({
    compact = false,
  }: {
    compact?: boolean;
  }) => {
    return (
      <Link
        href={`/jobs/${job.slug}`}
        onClick={(event) => {
          event.stopPropagation();
          onApply?.();
        }}
      >
        <Button
          size="sm"
          disabled={!canApply}
          className={cn(
            'group/apply rounded-xl font-black transition-all',
            compact
              ? 'h-8 px-3 text-[10px]'
              : 'h-9 px-4 text-xs',

            canApply
              ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20 hover:bg-primary/90 hover:shadow-md hover:shadow-primary/25'
              : 'cursor-not-allowed bg-muted text-muted-foreground shadow-none',
          )}
        >
          {canApply ? 'View & Apply' : 'Not Eligible'}

          {canApply && (
            <ArrowUpRight
              className={cn(
                'ml-1.5 transition-transform group-hover/apply:translate-x-0.5 group-hover/apply:-translate-y-0.5',
                compact
                  ? 'h-3 w-3'
                  : 'h-3.5 w-3.5',
              )}
            />
          )}
        </Button>
      </Link>
    );
  };

  // ============================================================
  // GRID VIEW
  // ============================================================

  if (viewMode === 'grid') {
    return (
      <article
        className={cn(
          `
          group relative flex h-full flex-col
          overflow-hidden rounded-[22px]
          border border-border/60
          bg-card
          p-4
          shadow-[0_4px_24px_rgba(0,0,0,0.025)]
          transition-all duration-300
          hover:-translate-y-0.5
          hover:border-primary/25
          hover:shadow-[0_16px_45px_rgba(0,0,0,0.07)]
          `,
          !isEligible &&
            !job.isWorldwide &&
            job.countries &&
            job.countries.length > 0 &&
            'opacity-80 hover:opacity-100',

          className,
        )}
      >
        {/* Premium top glow */}
        <div
          className="
            pointer-events-none absolute inset-x-0 top-0 h-px
            bg-gradient-to-r from-transparent via-primary/50 to-transparent
            opacity-0 transition-opacity duration-300
            group-hover:opacity-100
          "
        />

        {/* HEADER */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 gap-3">
            <CompanyLogo
              job={job}
              size="md"
            />

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[10px] font-black uppercase tracking-[0.12em] text-muted-foreground">
                  {job.company ||
                    'Partner Company'}
                </span>

                {job.companyVerified && (
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                )}
              </div>

              <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
                <Clock3 className="h-3 w-3" />
                {getTimeAgo(job.postedAt)}
              </p>
            </div>
          </div>

          {showSave && (
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className={cn(
                `
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-lg
                border
                transition-all
                `,
                isSaved
                  ? 'border-primary/20 bg-primary/10 text-primary'
                  : 'border-border/60 bg-background text-muted-foreground hover:border-primary/20 hover:bg-primary/5 hover:text-primary',
                isSaving && 'opacity-50 cursor-wait'
              )}
              aria-label={
                isSaved
                  ? 'Remove from saved'
                  : 'Save job'
              }
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isSaved ? (
                <BookmarkCheck className="h-4 w-4 fill-current" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* STATUS */}
        <div className="mt-4">
          <JobStatusBadges job={job} />
        </div>

        {/* TITLE */}
        <Link
          href={`/jobs/${job.slug}`}
          onClick={handlePreview}
          className="mt-2 block"
        >
          <h3
            className="
              line-clamp-2
              text-[15px]
              font-black
              leading-[1.25]
              tracking-[-0.015em]
              text-foreground
              transition-colors
              group-hover:text-primary
            "
          >
            {job.title}
          </h3>
        </Link>

        {/* ELIGIBILITY */}
        {showEligibility && (
          <div className="mt-3">
            <EligibilityBadges
              job={job}
              userCountry={userCountry}
              showLabel={false}
            />
          </div>
        )}

        {/* SALARY */}
        <div
          className="
            mt-4
            rounded-xl
            border border-border/60
            bg-muted/20
            px-3 py-2.5
          "
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-[0.13em] text-muted-foreground">
                Compensation
              </p>

              <p className="mt-0.5 truncate text-sm font-black tracking-tight text-foreground">
                {formatSalaryDisplay(job)}
                {job.salaryType && (
                  <span className="ml-1 text-[10px] font-bold text-muted-foreground">
                    {getSalaryTypeLabel(
                      job.salaryType,
                    )}
                  </span>
                )}
              </p>
            </div>

            <DollarSign className="h-4 w-4 shrink-0 text-muted-foreground/50" />
          </div>
        </div>

        {/* META */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <MetaPill variant="primary">
            {job.isRemote ? (
              <>
                <Globe2 className="h-3 w-3" />
                Remote
              </>
            ) : (
              <>
                <MapPin className="h-3 w-3" />
                {job.location || 'On-site'}
              </>
            )}
          </MetaPill>

          <MetaPill>
            <BriefcaseBusiness className="h-3 w-3" />
            {getJobTypeLabel(job.type)}
          </MetaPill>

          {experienceLabel && (
            <MetaPill>
              {experienceLabel}
            </MetaPill>
          )}
        </div>

        {/* CATEGORY */}
        {job.category?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {job.category
              .slice(0, 2)
              .map((category) => (
                <span
                  key={category}
                  className="
                    rounded-md
                    bg-muted/50
                    px-2
                    py-1
                    text-[9px]
                    font-bold
                    text-muted-foreground
                  "
                >
                  {category}
                </span>
              ))}
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-border/50 pt-3">
            <div className="flex items-center gap-2.5 text-[10px] font-semibold text-muted-foreground">
              {job.views !== undefined && (
                <span className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {job.views}
                </span>
              )}

              {job.applicationCount !== undefined && (
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {job.applicationCount}
                </span>
              )}
            </div>

            <ApplyButton compact />
          </div>
        </div>
      </article>
    );
  }

  // ============================================================
  // LIST VIEW
  // ============================================================

  return (
    <article
      className={cn(
        `
        group relative overflow-hidden
        rounded-[22px]
        border border-border/60
        bg-card
        p-4
        shadow-[0_4px_24px_rgba(0,0,0,0.025)]
        transition-all duration-300
        hover:-translate-y-0.5
        hover:border-primary/25
        hover:shadow-[0_18px_50px_rgba(0,0,0,0.065)]
        sm:p-5
        lg:p-5
        `,
        !isEligible &&
          !job.isWorldwide &&
          job.countries &&
          job.countries.length > 0 &&
          'opacity-80 hover:opacity-100',

        className,
      )}
    >
      {/* Premium top accent */}
      <div
        className="
          pointer-events-none absolute inset-x-0 top-0 h-px
          bg-gradient-to-r
          from-transparent
          via-primary/50
          to-transparent
          opacity-0
          transition-opacity
          group-hover:opacity-100
        "
      />

      {/* Subtle left accent */}
      <div
        className="
          absolute inset-y-4 left-0 w-[2px]
          rounded-full bg-primary
          opacity-0
          transition-opacity
          group-hover:opacity-100
        "
      />

      <div className="flex flex-col gap-4">
        {/* ======================================================
            TOP CONTENT
        ====================================================== */}

        <div className="flex items-start gap-3.5">
          <Link
            href={`/jobs/${job.slug}`}
            onClick={handlePreview}
            className="shrink-0"
          >
            <CompanyLogo
              job={job}
              size="lg"
            />
          </Link>

          <div className="min-w-0 flex-1">
            {/* Company */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-[0.13em] text-muted-foreground sm:text-[11px]">
                {job.company ||
                  'Partner Company'}
              </span>

              {job.companyVerified && (
                <span className="inline-flex items-center gap-1 text-[9px] font-bold text-blue-500">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified
                </span>
              )}

              <span className="hidden text-border sm:inline">
                •
              </span>

              <span className="flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
                <Clock3 className="h-3 w-3" />
                {getTimeAgo(job.postedAt)}
              </span>
            </div>

            {/* Title */}
            <div className="mt-1.5 flex flex-wrap items-start gap-2">
              <Link
                href={`/jobs/${job.slug}`}
                onClick={handlePreview}
                className="min-w-0"
              >
                <h3
                  className="
                    line-clamp-2
                    text-base
                    font-black
                    leading-[1.2]
                    tracking-[-0.02em]
                    text-foreground
                    transition-colors
                    group-hover:text-primary
                    sm:text-lg
                  "
                >
                  {job.title}
                </h3>
              </Link>

              <JobStatusBadges job={job} />

              {showEligibility && (
                <EligibilityStatus
                  job={job}
                  userCountry={userCountry}
                />
              )}
            </div>
          </div>

          {/* DESKTOP ACTIONS */}
          <div className="hidden shrink-0 items-start gap-1 sm:flex">
            {showSave && (
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className={cn(
                  `
                  flex h-9 w-9
                  items-center justify-center
                  rounded-xl
                  border
                  transition-all
                  `,
                  isSaved
                    ? 'border-primary/20 bg-primary/10 text-primary'
                    : 'border-border/60 bg-background text-muted-foreground hover:border-primary/20 hover:bg-primary/5 hover:text-primary',
                  isSaving && 'opacity-50 cursor-wait'
                )}
                aria-label={
                  isSaved
                    ? 'Remove from saved'
                    : 'Save job'
                }
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isSaved ? (
                  <BookmarkCheck className="h-4 w-4 fill-current" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* ======================================================
            SECOND ROW
        ====================================================== */}

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0">
            {/* Eligibility */}
            {showEligibility && (
              <div className="mb-3">
                <EligibilityBadges
                  job={job}
                  userCountry={userCountry}
                  showLabel={true}
                />
              </div>
            )}

            {/* Meta */}
            <div className="flex flex-wrap gap-1.5">
              <MetaPill variant="primary">
                {job.isRemote ? (
                  <>
                    <Globe2 className="h-3.5 w-3.5" />
                    Remote
                  </>
                ) : (
                  <>
                    <MapPin className="h-3.5 w-3.5" />
                    {job.location || 'On-site'}
                  </>
                )}
              </MetaPill>

              <MetaPill>
                <BriefcaseBusiness className="h-3.5 w-3.5" />
                {getJobTypeLabel(job.type)}
              </MetaPill>

              {experienceLabel && (
                <MetaPill>
                  {experienceLabel}
                </MetaPill>
              )}

              {job.category
                ?.slice(0, 2)
                .map((category) => (
                  <MetaPill key={category}>
                    {category}
                  </MetaPill>
                ))}
            </div>

            {/* Mobile salary */}
            <div className="mt-3 flex items-center gap-2 sm:hidden">
              <DollarSign className="h-3.5 w-3.5 text-muted-foreground/50" />

              <span className="text-sm font-black text-foreground">
                {formatSalaryDisplay(job)}
              </span>

              {job.salaryType && (
                <span className="text-[10px] font-bold text-muted-foreground">
                  {getSalaryTypeLabel(
                    job.salaryType,
                  )}
                </span>
              )}
            </div>
          </div>

          {/* Salary panel */}
          <div
            className="
              hidden
              min-w-[205px]
              rounded-xl
              border border-border/60
              bg-muted/20
              px-4 py-3
              text-right
              sm:block
            "
          >
            <p className="text-[9px] font-black uppercase tracking-[0.13em] text-muted-foreground">
              Compensation
            </p>

            <p className="mt-1 text-sm font-black tracking-tight text-foreground">
              {formatSalaryDisplay(job)}

              {job.salaryType && (
                <span className="ml-1 text-[10px] font-bold text-muted-foreground">
                  {getSalaryTypeLabel(
                    job.salaryType,
                  )}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* ======================================================
            FOOTER
        ====================================================== */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-3">
          {/* Stats */}
          <div className="flex items-center gap-3.5 text-[10px] font-semibold text-muted-foreground sm:text-xs">
            {job.views !== undefined && (
              <span className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" />
                {job.views} views
              </span>
            )}

            {job.applicationCount !== undefined && (
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                {job.applicationCount} applied
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            {onAlert && (
              <button
                type="button"
                onClick={handleAlert}
                className="
                  flex h-8 w-8
                  items-center justify-center
                  rounded-lg
                  text-muted-foreground
                  transition-colors
                  hover:bg-primary/10
                  hover:text-primary
                "
                aria-label="Create job alert"
                title="Create job alert"
              >
                <Bell className="h-4 w-4" />
              </button>
            )}

            {onShare && (
              <button
                type="button"
                onClick={handleShare}
                disabled={isSharing}
                className="
                  flex h-8 w-8
                  items-center justify-center
                  rounded-lg
                  text-muted-foreground
                  transition-colors
                  hover:bg-primary/10
                  hover:text-primary
                  disabled:opacity-50
                "
                aria-label="Share job"
                title="Share job"
              >
                <Share2 className="h-4 w-4" />
              </button>
            )}

            {showSave && (
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className={cn(
                  `
                  flex h-8 w-8
                  items-center justify-center
                  rounded-lg
                  transition-colors
                  sm:hidden
                  `,
                  isSaved
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-primary/10 hover:text-primary',
                  isSaving && 'opacity-50 cursor-wait'
                )}
                aria-label={
                  isSaved
                    ? 'Remove from saved'
                    : 'Save job'
                }
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isSaved ? (
                  <BookmarkCheck className="h-4 w-4 fill-current" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
              </button>
            )}

            <ApplyButton />
          </div>
        </div>
      </div>
    </article>
  );
};

export default JobCard;
