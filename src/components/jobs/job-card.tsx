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
    // Flat-rate: show a single number instead of a range
    if (job.salaryMin === job.salaryMax) {
      return formatAmount(job.salaryMin);
    }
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
  if (diff < 60) return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;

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
        'relative flex shrink-0 items-center justify-center overflow-hidden border border-blue-100 bg-blue-50 font-black text-blue-600 shadow-sm',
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
        <span>{job.company?.charAt(0)?.toUpperCase() || 'C'}</span>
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
        <Badge className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-amber-700 shadow-sm">
          <Sparkles className="mr-1 h-3 w-3" />
          Featured
        </Badge>
      )}
      {job.isUrgent && (
        <Badge className="rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-red-700 shadow-sm">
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

  if (job.eligibilityUnknown && !job.isWorldwide) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1">
        <Lock className="h-3 w-3 text-amber-600" />
        <span className="text-[10px] font-bold text-amber-700">Eligibility unknown</span>
      </div>
    );
  }

  if (job.isWorldwide) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10px] font-black text-blue-600">
          <Globe2 className="h-3 w-3" />
          Worldwide
        </span>
        {showLabel && (
          <span className="text-[10px] font-medium text-gray-500">Open globally</span>
        )}
      </div>
    );
  }

  if (badges.length > 0) {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {badges.slice(0, 3).map((badge) => (
          <span
            key={badge.code}
            className={cn(
              'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[9px] font-black',
              badge.code === userCountry
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-blue-100 bg-blue-50/50 text-gray-600',
            )}
          >
            {badge.flag}
            {badge.code}
          </span>
        ))}
        {badges.length > 3 && (
          <span className="rounded-md border border-blue-100 bg-blue-50/50 px-2 py-0.5 text-[9px] font-black text-gray-600">
            +{badges.length - 3}
          </span>
        )}
        {showLabel && (
          <span
            className={cn(
              'ml-1 text-[10px] font-bold',
              isEligible ? 'text-emerald-600' : 'text-gray-500',
            )}
          >
            {isEligible ? 'You can apply' : 'Check eligibility'}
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
  if (!job.countries || job.countries.length === 0 || job.eligibilityUnknown) {
    return null;
  }

  const eligible = isJobEligibleForCountry(job, userCountry);

  if (eligible) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-emerald-700 shadow-sm">
        <CheckCircle2 className="h-3 w-3" />
        Eligible
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-red-700 shadow-sm">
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
        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-black sm:text-[11px] shadow-sm',
        variant === 'primary' && 'border-blue-200 bg-blue-50 text-blue-700',
        variant === 'blue' && 'border-blue-200 bg-blue-50 text-blue-600',
        variant === 'default' && 'border-blue-100 bg-white text-gray-600',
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
  const { selectedCountry, isWorldwide: userIsWorldwide } = useCountry();
  const { user } = useAuth();
  const { addSuccess, addError } = useToast();

  const [isSaved, setIsSaved] = useState(job.saved || false);
  const [isSharing, setIsSharing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setIsSaved(job.saved || false);
  }, [job.saved]);

  const userCountry = userIsWorldwide ? 'WW' : selectedCountry;

  const isEligible = useMemo(() => {
    return isJobEligibleForCountry(job, userCountry);
  }, [job, userCountry]);

  const canApply =
    isEligible ||
    job.isWorldwide ||
    !job.countries ||
    job.countries.length === 0;

  const experienceLabel = getExperienceLabel(job.experienceLevel);

  const handleSave = useCallback(async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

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
        const { error } = await supabase.from('saved_jobs').insert({
          user_id: user.id,
          job_id: job.id,
          created_at: new Date().toISOString(),
        });

        if (error) {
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
        const { error } = await supabase
          .from('saved_jobs')
          .delete()
          .eq('user_id', user.id)
          .eq('job_id', job.id);

        if (error) throw error;

        addSuccess('Job removed from saved');
        setIsSaved(false);
      }

      onSave?.(nextState);
    } catch (error: any) {
      console.error('Error saving job:', error);
      addError(error.message || 'Failed to save job');
      setIsSaved(!nextState);
    } finally {
      setIsSaving(false);
    }
  }, [user, job.id, isSaved, isSaving, addSuccess, addError, router, onSave]);

  const handleShare = async (event: React.MouseEvent) => {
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

  const handlePreview = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onPreview?.();
  };

  const handleAlert = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onAlert?.();
  };

  const ApplyButton = ({ compact = false }: { compact?: boolean }) => {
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
            'group/apply rounded-xl font-black transition-all shadow-sm',
            compact ? 'h-8 px-3 text-[10px]' : 'h-9 px-4 text-xs',
            canApply
              ? 'bg-blue-600 text-white shadow-blue-600/20 hover:bg-blue-700 hover:shadow-md'
              : 'cursor-not-allowed bg-blue-50 text-gray-400 shadow-none',
          )}
        >
          {canApply ? 'View & Apply' : 'Not Eligible'}
          {canApply && (
            <ArrowUpRight
              className={cn(
                'ml-1.5 transition-transform group-hover/apply:translate-x-0.5 group-hover/apply:-translate-y-0.5',
                compact ? 'h-3 w-3' : 'h-3.5 w-3.5',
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
          'group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-blue-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md',
          !isEligible && !job.isWorldwide && job.countries && job.countries.length > 0 && 'opacity-80 hover:opacity-100',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 gap-3">
            <CompanyLogo job={job} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[10px] font-black uppercase tracking-wider text-gray-500">
                  {job.company || 'Partner Company'}
                </span>
                {job.companyVerified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-blue-600" />}
              </div>
              <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-gray-400">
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
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all shadow-sm',
                isSaved
                  ? 'border-blue-200 bg-blue-50 text-blue-600'
                  : 'border-blue-100 bg-white text-gray-400 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600',
                isSaving && 'opacity-50 cursor-wait',
              )}
              aria-label={isSaved ? 'Remove from saved' : 'Save job'}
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

        <div className="mt-4">
          <JobStatusBadges job={job} />
        </div>

        <Link href={`/jobs/${job.slug}`} onClick={handlePreview} className="mt-2 block">
          <h3 className="line-clamp-2 text-[15px] font-black leading-[1.25] tracking-tight text-gray-900 transition-colors group-hover:text-blue-600">
            {job.title}
          </h3>
        </Link>

        {showEligibility && (
          <div className="mt-3">
            <EligibilityBadges job={job} userCountry={userCountry} showLabel={false} />
          </div>
        )}

        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/30 px-3 py-2.5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-wider text-gray-400">Compensation</p>
              <p className="mt-0.5 truncate text-sm font-black tracking-tight text-gray-900">
                {formatSalaryDisplay(job)}
                {job.salaryType && (
                  <span className="ml-1 text-[10px] font-bold text-gray-500">
                    {getSalaryTypeLabel(job.salaryType)}
                  </span>
                )}
              </p>
            </div>
            <DollarSign className="h-4 w-4 shrink-0 text-gray-300" />
          </div>
        </div>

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
          {experienceLabel && <MetaPill>{experienceLabel}</MetaPill>}
        </div>

        {job.category?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {job.category.slice(0, 2).map((category) => (
              <span key={category} className="rounded-md bg-blue-50/50 px-2 py-1 text-[9px] font-bold text-gray-600">
                {category}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-blue-50 pt-3">
            <div className="flex items-center gap-2.5 text-[10px] font-semibold text-gray-400">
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
        'group relative overflow-hidden rounded-[22px] border border-blue-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md sm:p-5',
        !isEligible && !job.isWorldwide && job.countries && job.countries.length > 0 && 'opacity-80 hover:opacity-100',
        className,
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3.5">
          <Link href={`/jobs/${job.slug}`} onClick={handlePreview} className="shrink-0">
            <CompanyLogo job={job} size="lg" />
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 sm:text-[11px]">
                {job.company || 'Partner Company'}
              </span>
              {job.companyVerified && (
                <span className="inline-flex items-center gap-1 text-[9px] font-bold text-blue-600">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified
                </span>
              )}
              <span className="hidden text-blue-200 sm:inline">•</span>
              <span className="flex items-center gap-1 text-[10px] font-semibold text-gray-400">
                <Clock3 className="h-3 w-3" />
                {getTimeAgo(job.postedAt)}
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-start gap-2">
              <Link href={`/jobs/${job.slug}`} onClick={handlePreview} className="min-w-0">
                <h3 className="line-clamp-2 text-base font-black leading-tight tracking-tight text-gray-900 transition-colors group-hover:text-blue-600 sm:text-lg">
                  {job.title}
                </h3>
              </Link>
              <JobStatusBadges job={job} />
              {showEligibility && <EligibilityStatus job={job} userCountry={userCountry} />}
            </div>
          </div>

          <div className="hidden shrink-0 items-start gap-1 sm:flex">
            {showSave && (
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-xl border transition-all shadow-sm',
                  isSaved
                    ? 'border-blue-200 bg-blue-50 text-blue-600'
                    : 'border-blue-100 bg-white text-gray-400 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600',
                  isSaving && 'opacity-50 cursor-wait',
                )}
                aria-label={isSaved ? 'Remove from saved' : 'Save job'}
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

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0">
            {showEligibility && (
              <div className="mb-3">
                <EligibilityBadges job={job} userCountry={userCountry} showLabel={true} />
              </div>
            )}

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
              {experienceLabel && <MetaPill>{experienceLabel}</MetaPill>}
              {job.category?.slice(0, 2).map((category) => (
                <MetaPill key={category}>{category}</MetaPill>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2 sm:hidden">
              <DollarSign className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-sm font-black text-gray-900">{formatSalaryDisplay(job)}</span>
              {job.salaryType && (
                <span className="text-[10px] font-bold text-gray-500">{getSalaryTypeLabel(job.salaryType)}</span>
              )}
            </div>
          </div>

          <div className="hidden min-w-[205px] rounded-xl border border-blue-100 bg-blue-50/30 px-4 py-3 text-right shadow-sm sm:block">
            <p className="text-[9px] font-black uppercase tracking-wider text-gray-400">Compensation</p>
            <p className="mt-1 text-sm font-black tracking-tight text-gray-900">
              {formatSalaryDisplay(job)}
              {job.salaryType && (
                <span className="ml-1 text-[10px] font-bold text-gray-500">{getSalaryTypeLabel(job.salaryType)}</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-blue-50 pt-3">
          <div className="flex items-center gap-3.5 text-[10px] font-semibold text-gray-400 sm:text-xs">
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

          <div className="flex items-center gap-1.5">
            {onAlert && (
              <button
                type="button"
                onClick={handleAlert}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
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
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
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
                  'flex h-8 w-8 items-center justify-center rounded-lg transition-colors sm:hidden',
                  isSaved ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-blue-50 hover:text-blue-600',
                  isSaving && 'opacity-50 cursor-wait',
                )}
                aria-label={isSaved ? 'Remove from saved' : 'Save job'}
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
