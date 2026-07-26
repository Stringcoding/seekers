'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Building2,
  DollarSign,
  Clock,
  Users,
  Eye,
  Share2,
  Bookmark,
  BookmarkCheck,
  CheckCircle,
  Sparkles,
  ArrowRight,
  Zap,
  Award,
  ListChecks,
  Briefcase as BriefcaseIcon,
  Copy,
  Check,
  ShieldCheck,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

// ============================================
// TYPES
// ============================================

export interface JobDetailProps {
  job: {
    id: string;
    title: string;
    slug: string;
    company: string;
    companySlug?: string;
    companyLogo?: string;
    companyDescription?: string;
    location: string;
    isRemote: boolean;
    salary: string;
    salaryMin?: number;
    salaryMax?: number;
    salaryCurrency?: string;
    salaryType?: string;
    type: string;
    categories?: string[];
    isFeatured?: boolean;
    isUrgent?: boolean;
    experienceLevel?: string;
    description: string;
    requirements: string[];
    responsibilities: string[];
    benefits: string[];
    postedTime: string;
    postedAt?: string;
    views?: number;
    applicationCount?: number;
    duration?: string;
    referenceId?: string;
    expiresAt?: string;
    [key: string]: any;
  };
  className?: string;
  onApply?: () => void;
  onSave?: () => void;
  onShare?: () => void;
  isSaved?: boolean;
  loading?: boolean;
  compact?: boolean;
}

// ============================================
// COMPONENT
// ============================================

export const JobDetail = ({
  job,
  className,
  onApply,
  onSave,
  onShare,
  isSaved = false,
  loading = false,
  compact = false,
}: JobDetailProps) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  // Format salary with glassmorphic badges/styling support
  const formatSalary = () => {
    if (job?.salaryMin && job?.salaryMax) {
      const currency = job.salaryCurrency || '$';
      return `${currency}${job.salaryMin.toLocaleString()} - ${currency}${job.salaryMax.toLocaleString()}`;
    }
    return job?.salary || 'Competitive Pay';
  };

  const getSalaryTypeLabel = (type?: string) => {
    const labels: Record<string, string> = {
      'hourly': '/hr',
      'yearly': '/yr',
      'monthly': '/mo',
      'per-project': '/project',
      'per-task': '/task',
    };
    return labels[type || ''] || '';
  };

  const getTypeColor = (type?: string) => {
    const colors: Record<string, string> = {
      'contract': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      'full-time': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      'one-time-gig': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      'part-time': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      'freelance': 'bg-pink-500/10 text-pink-400 border-pink-500/20',
    };
    return colors[type || ''] || 'bg-primary/10 text-primary border-primary/20';
  };

  const getExperienceLabel = (level?: string) => {
    const labels: Record<string, string> = {
      'entry': 'Entry Level',
      'mid': 'Mid Level',
      'senior': 'Senior Level',
      'lead': 'Lead Specialist',
      'director': 'Director / Executive',
    };
    return labels[level || ''] || level || 'All Experience Levels';
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleApply = () => {
    setIsApplying(true);
    if (onApply) onApply();
    setTimeout(() => setIsApplying(false), 1500);
  };

  const handleShare = () => {
    if (onShare) {
      onShare();
    } else {
      handleCopyLink();
    }
  };

  // Skeleton Loading State
  if (loading) {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="p-6 rounded-2xl border border-white/10 bg-background/30 backdrop-blur-xl space-y-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-2xl bg-white/5 backdrop-blur-md" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-8 w-2/3 rounded-lg bg-white/5 backdrop-blur-md" />
              <Skeleton className="h-4 w-1/3 rounded-lg bg-white/5 backdrop-blur-md" />
            </div>
          </div>
          <Skeleton className="h-10 w-full rounded-xl bg-white/5 backdrop-blur-md" />
        </div>
        <Skeleton className="h-64 w-full rounded-2xl bg-white/5 backdrop-blur-md border border-white/10" />
      </div>
    );
  }

  if (!job) return null;

  // Compact Variant
  if (compact) {
    return (
      <div className={cn('relative overflow-hidden rounded-2xl border border-white/10 bg-background/30 backdrop-blur-xl p-5 shadow-2xl transition-all duration-300 space-y-4', className)}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">{job.title}</h2>
            <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
              <Link href={`/companies/${job.companySlug || '#'}`} className="text-primary hover:underline font-medium">
                {job.company}
              </Link>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground/70" />
                {job.isRemote ? 'Remote' : job.location}
              </span>
            </div>
          </div>
          <Badge className={cn('border backdrop-blur-md px-2.5 py-1 text-xs font-medium rounded-xl', getTypeColor(job.type))}>
            {job.type?.replace('-', ' ')}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-white/5">
          <span className="flex items-center gap-1">
            <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-semibold text-foreground">{formatSalary()}</span>
            {job.salaryType && getSalaryTypeLabel(job.salaryType)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {job.postedTime}
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {job.applicationCount || 0} applied
          </span>
        </div>

        <Button
          onClick={handleApply}
          disabled={isApplying}
          className="w-full gap-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 backdrop-blur-md h-11"
        >
          {isApplying ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Submitting Application...
            </>
          ) : (
            <>
              Apply Now
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    );
  }

  // Helper to safely handle arrays
  const safeArray = (value: any) => {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      // Try to parse JSON, fallback to splitting by newline
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return value.split('\n').filter((line: string) => line.trim());
      }
    }
    return [];
  };

  const responsibilities = safeArray(job.responsibilities);
  const requirements = safeArray(job.requirements);
  const benefits = safeArray(job.benefits);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header Card */}
      <Card className="relative overflow-hidden rounded-2xl border border-white/10 bg-background/30 backdrop-blur-xl p-6 md:p-8 shadow-2xl">
        {/* Ambient Top Glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-start gap-6">
          {/* Logo Container */}
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-center text-3xl font-bold text-primary shadow-inner flex-shrink-0">
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={job.company}
                className="w-full h-full object-cover rounded-2xl"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              job.company?.charAt(0) || 'A'
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">{job.title}</h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <Link href={`/companies/${job.companySlug || '#'}`} className="text-primary font-semibold hover:underline flex items-center gap-1.5">
                    <Building2 className="h-4 w-4" />
                    {job.company}
                  </Link>
                  <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-muted-foreground/70" />
                    {job.isRemote ? 'Remote' : job.location}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={onSave}
                  className="p-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all"
                  aria-label={isSaved ? 'Remove bookmark' : 'Bookmark role'}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-5 w-5 text-primary fill-primary" />
                  ) : (
                    <Bookmark className="h-5 w-5" />
                  )}
                </button>
                <button
                  onClick={handleShare}
                  className="p-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all"
                  aria-label="Share listing"
                >
                  <Share2 className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2">
              <Badge className={cn('border backdrop-blur-md px-3 py-1 text-xs rounded-xl', getTypeColor(job.type))}>
                {job.type?.replace('-', ' ')}
              </Badge>
              {job.isFeatured && (
                <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-xs px-3 py-1 rounded-xl backdrop-blur-md flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" /> Featured
                </Badge>
              )}
              {job.isUrgent && (
                <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/20 text-xs px-3 py-1 rounded-xl backdrop-blur-md flex items-center gap-1 animate-pulse">
                  <Zap className="h-3.5 w-3.5 fill-rose-400" /> Urgent Hiring
                </Badge>
              )}
              {job.isRemote && (
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs px-3 py-1 rounded-xl backdrop-blur-md flex items-center gap-1">
                  <CheckCircle className="h-3.5 w-3.5" /> Remote Allowed
                </Badge>
              )}
              <Badge className="bg-white/5 text-muted-foreground border-white/10 text-xs px-3 py-1 rounded-xl backdrop-blur-md">
                {getExperienceLabel(job.experienceLevel)}
              </Badge>
            </div>

            {/* Role Metadata bar */}
            <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-white/5 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <DollarSign className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-mono tracking-wider opacity-60">Compensation</div>
                  <div className="font-semibold text-foreground text-sm">
                    {formatSalary()}
                    <span className="text-xs text-muted-foreground font-normal">{getSalaryTypeLabel(job.salaryType)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-mono tracking-wider opacity-60">Posted</div>
                  <div className="font-medium text-foreground text-sm">{job.postedTime || 'Recently'}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-mono tracking-wider opacity-60">Applicants</div>
                  <div className="font-medium text-foreground text-sm">{job.applicationCount || 0} active</div>
                </div>
              </div>

              {job.views !== undefined && (
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                    <Eye className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-mono tracking-wider opacity-60">Views</div>
                    <div className="font-medium text-foreground text-sm">{job.views} views</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Role Overview */}
      {job.description && (
        <Card className="rounded-2xl border border-white/10 bg-background/30 backdrop-blur-xl p-6 md:p-8 shadow-2xl space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            Role Overview
          </h2>
          <div className="text-muted-foreground leading-relaxed whitespace-pre-wrap text-sm md:text-base font-normal space-y-3">
            {job.description}
          </div>
        </Card>
      )}

      {/* Key Responsibilities */}
      {responsibilities.length > 0 && (
        <Card className="rounded-2xl border border-white/10 bg-background/30 backdrop-blur-xl p-6 md:p-8 shadow-2xl space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <BriefcaseIcon className="h-5 w-5 text-primary" />
            Key Responsibilities
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {responsibilities.map((resp: string, idx: number) => (
              <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-white/5 backdrop-blur-md">
                <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-foreground/90">{resp}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Requirements */}
      {requirements.length > 0 && (
        <Card className="rounded-2xl border border-white/10 bg-background/30 backdrop-blur-xl p-6 md:p-8 shadow-2xl space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-primary" />
            Skill & Domain Requirements
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {requirements.map((req: string, idx: number) => (
              <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-white/5 backdrop-blur-md">
                <ShieldCheck className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-foreground/90">{req}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Perks & Benefits */}
      {benefits.length > 0 && (
        <Card className="rounded-2xl border border-white/10 bg-background/30 backdrop-blur-xl p-6 md:p-8 shadow-2xl space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            Benefits & Incentives
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {benefits.map((benefit: string, idx: number) => (
              <div key={idx} className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-white/5 backdrop-blur-md">
                <Sparkles className="h-4 w-4 text-amber-400 flex-shrink-0" />
                <span className="text-sm text-foreground/90">{benefit}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Company Info */}
      {job.companyDescription && (
        <Card className="rounded-2xl border border-white/10 bg-background/30 backdrop-blur-xl p-6 md:p-8 shadow-2xl space-y-3">
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            About {job.company}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{job.companyDescription}</p>
          <div className="pt-2">
            <Link
              href={`/companies/${job.companySlug || '#'}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline group"
            >
              Explore Company Profile
              <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </Card>
      )}

      {/* Glass Apply Banner */}
      <Card className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/10 via-purple-500/10 to-blue-500/10 backdrop-blur-xl p-6 md:p-8 shadow-2xl">
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-foreground">Interested in this role?</h3>
            <p className="text-xs text-muted-foreground">
              {job.applicationCount ? `${job.applicationCount} candidates have already submitted applications.` : 'Be one of the early candidates to apply.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              onClick={handleApply}
              disabled={isApplying}
              size="lg"
              className="gap-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 backdrop-blur-md h-12 px-6"
            >
              {isApplying ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Applying...
                </>
              ) : (
                <>
                  Apply Now
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleCopyLink}
              className="gap-2 rounded-xl border-white/10 bg-background/30 backdrop-blur-md hover:bg-white/10 text-foreground h-12"
            >
              {isCopied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  Link Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Link
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>

      {/* Secondary Meta Information */}
      <Card className="rounded-2xl border border-white/10 bg-background/20 backdrop-blur-xl p-6 shadow-xl">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
          <div className="space-y-1">
            <span className="text-muted-foreground/60 font-mono uppercase tracking-wider">Posted Date</span>
            <p className="font-semibold text-foreground">{job.postedTime || 'N/A'}</p>
          </div>
          <div className="space-y-1">
            <span className="text-muted-foreground/60 font-mono uppercase tracking-wider">Contract Type</span>
            <p className="font-semibold text-foreground capitalize">{job.type?.replace('-', ' ')}</p>
          </div>
          <div className="space-y-1">
            <span className="text-muted-foreground/60 font-mono uppercase tracking-wider">Experience Level</span>
            <p className="font-semibold text-foreground">{getExperienceLabel(job.experienceLevel)}</p>
          </div>
          <div className="space-y-1">
            <span className="text-muted-foreground/60 font-mono uppercase tracking-wider">Location</span>
            <p className="font-semibold text-foreground">{job.isRemote ? 'Remote' : job.location}</p>
          </div>
          {job.duration && (
            <div className="space-y-1">
              <span className="text-muted-foreground/60 font-mono uppercase tracking-wider">Duration</span>
              <p className="font-semibold text-foreground">{job.duration}</p>
            </div>
          )}
          {job.referenceId && (
            <div className="space-y-1">
              <span className="text-muted-foreground/60 font-mono uppercase tracking-wider">Ref Code</span>
              <p className="font-mono text-foreground">{job.referenceId}</p>
            </div>
          )}
          {job.expiresAt && (
            <div className="space-y-1">
              <span className="text-muted-foreground/60 font-mono uppercase tracking-wider">Expires</span>
              <p className="font-semibold text-foreground">{new Date(job.expiresAt).toLocaleDateString()}</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default JobDetail;