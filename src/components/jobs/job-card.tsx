// components/jobs/job-card.tsx

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Sparkles,
  Zap,
  Eye,
  Users,
  Building2,
  ChevronRight,
  Share2,
  CheckCircle2,
  Bell,
  Globe,
  ArrowRight,
  BadgeCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';

// ============================================
// TYPES
// ============================================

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
  salaryType?: 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task';
  postedAt: string;
  postedTime: string;
  type: 'contract' | 'full-time' | 'one-time-gig' | 'part-time' | 'freelance';
  category: string[];
  isFeatured?: boolean;
  isRemote?: boolean;
  isUrgent?: boolean;
  experienceLevel?: 'entry' | 'mid' | 'senior' | 'lead' | 'director';
  description?: string;
  requirements?: string[];
  applicationCount?: number;
  views?: number;
  saved?: boolean;
  applied?: boolean;
  companyVerified?: boolean;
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
  showSave?: boolean; // ✅ ADDED: Control save button visibility
}

// ============================================
// CONSTANTS & HELPERS
// ============================================

const SALARY_TYPE_LABELS: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const getSalaryTypeLabel = (type?: Job['salaryType']): string => {
  if (!type) return '';
  return SALARY_TYPE_LABELS[type] || '';
};

const formatSalaryDisplay = (job: Job): string => {
  if (job.salaryMin && job.salaryMax) {
    const currency = job.salaryCurrency || '$';
    return `${currency}${job.salaryMin.toLocaleString()} - ${currency}${job.salaryMax.toLocaleString()}`;
  }
  return job.salary || 'Competitive';
};

const getTimeAgo = (dateString: string) => {
  const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60));
  if (diff < 60) return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

// ============================================
// COMPONENT
// ============================================

export const JobCard = ({
  job,
  viewMode = 'grid',
  onSave,
  onShare,
  onApply,
  onPreview,
  onAlert,
  className,
  showSave = true, // ✅ Default to true for backwards compatibility
}: JobCardProps) => {
  const [isSaved, setIsSaved] = useState(job.saved || false);
  const [isSharing, setIsSharing] = useState(false);

  // ✅ Sync with parent when job.saved changes
  useEffect(() => {
    setIsSaved(job.saved || false);
  }, [job.saved]);

  // Handle bookmark save action
  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nextSavedState = !isSaved;
    setIsSaved(nextSavedState);
    onSave?.(nextSavedState);
  };

  // Handle share action
  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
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
      }
    } catch (error) {
      console.error('Share error:', error);
    } finally {
      setIsSharing(false);
    }
  };

  // Handle preview action
  const handlePreview = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onPreview?.();
  };

  // Handle alert action
  const handleAlert = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAlert?.();
  };

  // Format experience level label
  const getExperienceBadge = (level?: Job['experienceLevel']) => {
    if (!level) return null;
    const labels: Record<string, string> = {
      entry: 'Entry Level',
      mid: 'Mid Level',
      senior: 'Senior',
      lead: 'Lead',
      director: 'Director',
    };
    return labels[level] || level;
  };

  // ============================================
  // GRID VIEW
  // ============================================
  if (viewMode === 'grid') {
    return (
      <Link
        href={`/jobs/${job.slug}`}
        onClick={handlePreview}
        className="block"
      >
        <article className={cn(
          "group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-4.5 sm:p-5 transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5",
          className
        )}>
          {/* Blue accent line */}
          <div className="absolute inset-y-0 left-0 w-1 bg-primary opacity-0 transition-opacity group-hover:opacity-100" />

          <div className="flex items-start justify-between gap-4 pl-1">
            {/* LEFT SECTION */}
            <div className="flex min-w-0 gap-3.5">
              {/* Company Logo */}
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted/40 text-base font-black text-primary">
                {job.companyLogo ? (
                  <img
                    src={job.companyLogo}
                    alt={job.company || 'Company'}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  job.company?.charAt(0)?.toUpperCase() || 'C'
                )}
              </div>

              <div className="min-w-0">
                {/* Title */}
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="line-clamp-2 text-base font-black leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-lg">
                    {job.title}
                  </h3>

                  {job.isFeatured && (
                    <Badge className="shrink-0 rounded-md border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-black text-amber-500">
                      Featured
                    </Badge>
                  )}

                  {job.isUrgent && (
                    <Badge className="shrink-0 rounded-md border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[10px] font-black text-red-500">
                      Urgent
                    </Badge>
                  )}
                </div>

                {/* Company */}
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-muted-foreground">
                  <Building2 className="h-4 w-4 text-primary/70" />
                  <span className="font-bold text-foreground">
                    {job.company || 'Partner Company'}
                  </span>
                  {job.companyVerified && (
                    <BadgeCheck className="h-4 w-4 text-blue-500" />
                  )}
                  <span className="text-border">•</span>
                  <span>{getTimeAgo(job.postedAt)}</span>
                </div>
              </div>
            </div>

            {/* RIGHT SECTION - Salary + Save Button */}
            <div className="hidden sm:flex shrink-0 text-right items-center gap-2">
              <div>
                {job.salaryMin != null && job.salaryMax != null ? (
                  <>
                    <div className="text-sm font-black text-primary sm:text-base">
                      {formatSalaryDisplay(job)}
                      {job.salaryType && (
                        <span className="ml-1 text-xs font-medium text-muted-foreground">
                          {getSalaryTypeLabel(job.salaryType)}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                      Estimated compensation
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-bold text-muted-foreground">
                    Competitive
                  </span>
                )}
              </div>

              {/* ✅ SAVE BUTTON - Grid View (conditionally rendered) */}
              {showSave && (
                <button
                  type="button"
                  onClick={handleSave}
                  className={cn(
                    "p-2 rounded-lg transition-colors shrink-0",
                    isSaved 
                      ? "text-primary hover:bg-primary/10" 
                      : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                  )}
                  aria-label={isSaved ? 'Remove from saved' : 'Save job'}
                  title={isSaved ? 'Remove from saved' : 'Save job'}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-5 w-5 text-primary fill-primary" />
                  ) : (
                    <Bookmark className="h-5 w-5" />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* META - Tags */}
          <div className="mt-4 flex flex-wrap gap-2 pl-1">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary/15 bg-primary/5 px-2.5 py-1 text-xs font-extrabold text-primary">
              {job.isRemote ? (
                <>
                  <Globe className="h-3.5 w-3.5" />
                  Remote
                </>
              ) : (
                <>
                  <MapPin className="h-3.5 w-3.5" />
                  {job.location || 'On-site'}
                </>
              )}
            </span>

            <span className="inline-flex items-center rounded-lg border border-border/60 bg-muted/40 px-2.5 py-1 text-xs font-extrabold capitalize text-muted-foreground">
              <Briefcase className="mr-1.5 h-3.5 w-3.5" />
              {job.type?.replace(/-/g, ' ') || 'Contract'}
            </span>

            {job.salaryMin != null && job.salaryMax != null && (
              <span className="inline-flex items-center rounded-lg border border-blue-500/15 bg-blue-500/5 px-2.5 py-1 text-xs font-extrabold text-blue-500 sm:hidden">
                <DollarSign className="mr-1 h-3.5 w-3.5" />
                {formatSalaryDisplay(job)}
                {job.salaryType && (
                  <span className="ml-1 text-[10px] font-medium text-muted-foreground">
                    {getSalaryTypeLabel(job.salaryType)}
                  </span>
                )}
              </span>
            )}
          </div>

          {/* MOBILE ACTIONS - View & Apply + Save */}
          <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3">
            <Link href={`/jobs/${job.slug}`} className="inline-flex items-center gap-1 text-xs font-black text-primary hover:underline">
              View & Apply
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            {/* ✅ SAVE BUTTON - Mobile Grid View (conditionally rendered) */}
            {showSave && (
              <button
                type="button"
                onClick={handleSave}
                className={cn(
                  "p-1.5 rounded-lg transition-colors",
                  isSaved 
                    ? "text-primary hover:bg-primary/10" 
                    : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                )}
                aria-label={isSaved ? 'Remove from saved' : 'Save job'}
                title={isSaved ? 'Remove from saved' : 'Save job'}
              >
                {isSaved ? (
                  <BookmarkCheck className="h-4 w-4 text-primary fill-primary" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        </article>
      </Link>
    );
  }

  // ============================================
  // LIST VIEW
  // ============================================
  return (
    <Link
      href={`/jobs/${job.slug}`}
      onClick={handlePreview}
      className="block"
    >
      <article className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-4.5 sm:p-5 transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5",
        className
      )}>
        {/* Blue accent line */}
        <div className="absolute inset-y-0 left-0 w-1 bg-primary opacity-0 transition-opacity group-hover:opacity-100" />

        <div className="flex flex-col gap-3 pl-1">
          {/* Top Row: Logo + Title + Salary + Save */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 gap-3.5 flex-1">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted/40 text-base font-black text-primary">
                {job.companyLogo ? (
                  <img
                    src={job.companyLogo}
                    alt={job.company || 'Company'}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  job.company?.charAt(0)?.toUpperCase() || 'C'
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="line-clamp-2 text-base font-black leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-lg">
                    {job.title}
                  </h3>

                  {job.isFeatured && (
                    <Badge className="shrink-0 rounded-md border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-black text-amber-500">
                      Featured
                    </Badge>
                  )}

                  {job.isUrgent && (
                    <Badge className="shrink-0 rounded-md border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[10px] font-black text-red-500">
                      Urgent
                    </Badge>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-muted-foreground">
                  <Building2 className="h-4 w-4 text-primary/70" />
                  <span className="font-bold text-foreground">
                    {job.company || 'Partner Company'}
                  </span>
                  {job.companyVerified && (
                    <BadgeCheck className="h-4 w-4 text-blue-500" />
                  )}
                  <span className="text-border">•</span>
                  <span>{getTimeAgo(job.postedAt)}</span>
                </div>
              </div>
            </div>

            {/* Salary + Save Button */}
            <div className="hidden sm:flex shrink-0 text-right items-center gap-2">
              <div>
                {job.salaryMin != null && job.salaryMax != null ? (
                  <>
                    <div className="text-sm font-black text-primary sm:text-base">
                      {formatSalaryDisplay(job)}
                      {job.salaryType && (
                        <span className="ml-1 text-xs font-medium text-muted-foreground">
                          {getSalaryTypeLabel(job.salaryType)}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                      Estimated compensation
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-bold text-muted-foreground">
                    Competitive
                  </span>
                )}
              </div>

              {/* ✅ SAVE BUTTON - List View Desktop (conditionally rendered) */}
              {showSave && (
                <button
                  type="button"
                  onClick={handleSave}
                  className={cn(
                    "p-2 rounded-lg transition-colors shrink-0",
                    isSaved 
                      ? "text-primary hover:bg-primary/10" 
                      : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                  )}
                  aria-label={isSaved ? 'Remove from saved' : 'Save job'}
                  title={isSaved ? 'Remove from saved' : 'Save job'}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-5 w-5 text-primary fill-primary" />
                  ) : (
                    <Bookmark className="h-5 w-5" />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Meta Tags */}
          <div className="flex flex-wrap gap-2 pl-1">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary/15 bg-primary/5 px-2.5 py-1 text-xs font-extrabold text-primary">
              {job.isRemote ? (
                <>
                  <Globe className="h-3.5 w-3.5" />
                  Remote
                </>
              ) : (
                <>
                  <MapPin className="h-3.5 w-3.5" />
                  {job.location || 'On-site'}
                </>
              )}
            </span>

            <span className="inline-flex items-center rounded-lg border border-border/60 bg-muted/40 px-2.5 py-1 text-xs font-extrabold capitalize text-muted-foreground">
              <Briefcase className="mr-1.5 h-3.5 w-3.5" />
              {job.type?.replace(/-/g, ' ') || 'Contract'}
            </span>

            {/* Salary - Mobile */}
            {job.salaryMin != null && job.salaryMax != null && (
              <span className="inline-flex items-center rounded-lg border border-blue-500/15 bg-blue-500/5 px-2.5 py-1 text-xs font-extrabold text-blue-500 sm:hidden">
                <DollarSign className="mr-1 h-3.5 w-3.5" />
                {formatSalaryDisplay(job)}
                {job.salaryType && (
                  <span className="ml-1 text-[10px] font-medium text-muted-foreground">
                    {getSalaryTypeLabel(job.salaryType)}
                  </span>
                )}
              </span>
            )}

            {/* Category tags */}
            {job.category.slice(0, 2).map((cat) => (
              <span key={cat} className="inline-flex items-center rounded-lg border border-border/60 bg-muted/40 px-2.5 py-1 text-xs font-extrabold text-muted-foreground">
                {cat}
              </span>
            ))}
          </div>

          {/* Bottom Row: Actions */}
          <div className="mt-1 flex items-center justify-between border-t border-border/40 pt-3">
            <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
              {job.views !== undefined && (
                <span className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" /> {job.views} views
                </span>
              )}
              {job.applicationCount !== undefined && (
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {job.applicationCount} applied
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {onAlert && (
                <button
                  type="button"
                  onClick={handleAlert}
                  className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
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
                  className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                  aria-label="Share job"
                  title="Share job"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              )}

              {/* ✅ SAVE BUTTON - List View Mobile (conditionally rendered) */}
              {showSave && (
                <button
                  type="button"
                  onClick={handleSave}
                  className={cn(
                    "p-2 rounded-lg transition-colors sm:hidden",
                    isSaved 
                      ? "text-primary hover:bg-primary/10" 
                      : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                  )}
                  aria-label={isSaved ? 'Remove from saved' : 'Save job'}
                  title={isSaved ? 'Remove from saved' : 'Save job'}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-4 w-4 text-primary fill-primary" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </button>
              )}

              {/* Apply button */}
              <Link href={`/jobs/${job.slug}`} onClick={(e) => e.stopPropagation()}>
                <Button
                  size="sm"
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-black text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90 transition-all cursor-pointer"
                >
                  Apply
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default JobCard;