'use client';

import { useState } from 'react';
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
  ExternalLink,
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
}

interface JobCardProps {
  job: Job;
  viewMode?: 'grid' | 'list';
  onSave?: (saved: boolean) => void;
  onShare?: () => void;      // ✅ Added
  onApply?: () => void;      // ✅ Added
  onPreview?: () => void;    // ✅ Added
  onAlert?: () => void;      // ✅ Added
  className?: string;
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
}: JobCardProps) => {
  const [isSaved, setIsSaved] = useState(job.saved || false);
  const [isSharing, setIsSharing] = useState(false);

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

    // Fallback share behavior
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

  // Handle apply action
  const handleApply = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onApply?.();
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

  // Get job type style mapping
  const getTypeColor = (type: Job['type']) => {
    const colors = {
      'contract': 'bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400',
      'full-time': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
      'one-time-gig': 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400',
      'part-time': 'bg-purple-500/10 text-purple-600 border-purple-500/20 dark:text-purple-400',
      'freelance': 'bg-pink-500/10 text-pink-600 border-pink-500/20 dark:text-pink-400',
    };
    return colors[type] || colors['contract'];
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

  // Format salary with suffix
  const getSalaryDisplay = () => {
    const salaryText = formatSalaryDisplay(job);
    const suffix = getSalaryTypeLabel(job.salaryType);
    return suffix ? `${salaryText} ${suffix}` : salaryText;
  };

  // -----------------------
  // GRID VIEW CARD
  // -----------------------
  if (viewMode === 'grid') {
    return (
      <div
        className={cn(
          'group relative flex flex-col justify-between rounded-xl border bg-card text-card-foreground shadow-sm transition-all duration-300',
          'hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1',
          job.isFeatured && 'border-amber-500/30 bg-gradient-to-b from-amber-500/5 to-transparent dark:from-amber-500/10',
          job.isUrgent && 'border-rose-500/30 bg-gradient-to-b from-rose-500/5 to-transparent dark:from-rose-500/10',
          className
        )}
      >
        {/* Clickable area for preview */}
        <div 
          onClick={handlePreview} 
          className="absolute inset-0 z-0 rounded-xl cursor-pointer" 
          aria-label={`Preview ${job.title}`}
          role="button"
        />

        <div className="relative z-10 p-5 flex flex-col h-full justify-between gap-4 pointer-events-none">
          {/* Header Section */}
          <div>
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3 min-w-0">
                {/* Logo / Avatar */}
                <div className="flex-shrink-0 w-12 h-12 rounded-xl border bg-muted/50 flex items-center justify-center font-bold text-lg text-primary overflow-hidden shadow-xs">
                  {job.companyLogo ? (
                    <img
                      src={job.companyLogo}
                      alt={job.company}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    job.company.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="font-semibold text-base text-foreground group-hover:text-primary transition-colors truncate">
                    {job.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                    <Building2 className="h-3.5 w-3.5 flex-shrink-0" />
                    <span className="truncate font-medium">{job.company}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pointer-events-auto flex items-center gap-1">
                {/* Alert Button */}
                {onAlert && (
                  <button
                    type="button"
                    onClick={handleAlert}
                    className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
                    aria-label="Create job alert"
                    title="Create job alert"
                  >
                    <Bell className="h-4 w-4" />
                  </button>
                )}
                
                {/* Share Button */}
                {onShare && (
                  <button
                    type="button"
                    onClick={handleShare}
                    disabled={isSharing}
                    className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                    aria-label="Share job"
                    title="Share job"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                )}

                {/* Save Button */}
                <button
                  type="button"
                  onClick={handleSave}
                  className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
                  aria-label={isSaved ? 'Remove from saved' : 'Save job'}
                  title={isSaved ? 'Remove from saved' : 'Save job'}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-5 w-5 text-primary fill-primary" />
                  ) : (
                    <Bookmark className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Status Badges */}
            <div className="flex flex-wrap items-center gap-1.5 mb-3">
              {job.isFeatured && (
                <Badge variant="secondary" className="gap-1 bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400">
                  <Sparkles className="h-3 w-3" />
                  Featured
                </Badge>
              )}
              {job.isUrgent && (
                <Badge variant="destructive" className="gap-1 animate-pulse">
                  <Zap className="h-3 w-3" />
                  Urgent
                </Badge>
              )}
              {job.applied && (
                <Badge variant="outline" className="gap-1 border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Applied
                </Badge>
              )}
            </div>

            {/* Core Job Meta */}
            <div className="space-y-2 text-sm">
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {job.isRemote ? 'Remote' : job.location}
                </span>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span className="flex items-center gap-1 capitalize">
                  <Briefcase className="h-3.5 w-3.5" />
                  {job.type.replace('-', ' ')}
                </span>
              </div>

              {/* Salary Display - WITH SUFFIX */}
              <div className="flex items-center gap-1 text-foreground font-bold text-base">
                <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400 -mr-1" />
                <span>{formatSalaryDisplay(job)}</span>
                {job.salaryType && (
                  <span className="text-xs font-normal text-muted-foreground">
                    {getSalaryTypeLabel(job.salaryType)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Section: Categories & Stats */}
          <div className="space-y-3 pt-3 border-t border-border/60">
            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
              {job.category.slice(0, 2).map((cat) => (
                <Badge key={cat} variant="secondary" className="text-[11px] font-normal">
                  {cat}
                </Badge>
              ))}
              {job.category.length > 2 && (
                <Badge variant="outline" className="text-[11px] font-normal">
                  +{job.category.length - 2}
                </Badge>
              )}
              {job.experienceLevel && (
                <Badge variant="outline" className="text-[11px] font-normal border-dashed">
                  {getExperienceBadge(job.experienceLevel)}
                </Badge>
              )}
            </div>

            {/* Footer Stats & Actions */}
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {job.postedTime}
                </span>
                {job.applicationCount !== undefined && (
                  <span className="flex items-center gap-1 hidden sm:flex">
                    <Users className="h-3.5 w-3.5" />
                    {job.applicationCount}
                  </span>
                )}
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                {onApply ? (
                  <Button
                    size="sm"
                    onClick={handleApply}
                    className="gap-1 group-hover:translate-x-0.5 transition-transform"
                  >
                    Apply Now
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <Link href={`/jobs/${job.slug}`} onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" className="gap-1 group-hover:translate-x-0.5 transition-transform">
                      Apply Now
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -----------------------
  // LIST VIEW CARD
  // -----------------------
  return (
    <div
      className={cn(
        'group relative rounded-xl border bg-card text-card-foreground shadow-sm transition-all duration-300',
        'hover:border-primary/40 hover:shadow-md hover:shadow-primary/5',
        job.isFeatured && 'border-amber-500/30 bg-gradient-to-r from-amber-500/5 via-transparent to-transparent',
        job.isUrgent && 'border-rose-500/30 bg-gradient-to-r from-rose-500/5 via-transparent to-transparent',
        className
      )}
    >
      {/* Clickable area for preview */}
      <div 
        onClick={handlePreview} 
        className="absolute inset-0 z-0 rounded-xl cursor-pointer" 
        aria-label={`Preview ${job.title}`}
        role="button"
      />

      <div className="relative z-10 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 pointer-events-none">
        {/* Left Section: Company & Info */}
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="flex-shrink-0 w-12 h-12 rounded-xl border bg-muted/50 flex items-center justify-center font-bold text-lg text-primary overflow-hidden shadow-xs">
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={job.company}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              job.company.charAt(0).toUpperCase()
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-base text-foreground group-hover:text-primary transition-colors truncate">
                {job.title}
              </h3>

              {job.isFeatured && (
                <Badge variant="secondary" className="gap-1 text-[10px] bg-amber-500/10 text-amber-700 dark:text-amber-400">
                  <Sparkles className="h-2.5 w-2.5" />
                  Featured
                </Badge>
              )}
              {job.isUrgent && (
                <Badge variant="destructive" className="gap-1 text-[10px] animate-pulse">
                  <Zap className="h-2.5 w-2.5" />
                  Urgent
                </Badge>
              )}
              {job.applied && (
                <Badge variant="outline" className="gap-1 text-[10px] border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  Applied
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 font-medium text-foreground/80">
                <Building2 className="h-3.5 w-3.5" />
                {job.company}
              </span>
              <span className="w-1 h-1 rounded-full bg-border" />
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {job.isRemote ? 'Remote' : job.location}
              </span>
              <span className="w-1 h-1 rounded-full bg-border hidden sm:block" />
              <span className="flex items-center gap-1 hidden sm:flex">
                <Clock className="h-3.5 w-3.5" />
                {job.postedTime}
              </span>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Badge className={cn('text-[11px] font-normal border', getTypeColor(job.type))}>
                {job.type.replace('-', ' ')}
              </Badge>

              {job.category.slice(0, 2).map((cat) => (
                <Badge key={cat} variant="secondary" className="text-[11px] font-normal">
                  {cat}
                </Badge>
              ))}

              {job.experienceLevel && (
                <Badge variant="outline" className="text-[11px] font-normal border-dashed">
                  {getExperienceBadge(job.experienceLevel)}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Right Section: Salary & Action Bar */}
        <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-border/60">
          <div className="md:text-right">
            {/* Salary Display - WITH SUFFIX */}
            <div className="font-bold text-foreground text-base flex items-center md:justify-end">
              <span>{formatSalaryDisplay(job)}</span>
              {job.salaryType && (
                <span className="text-xs font-normal text-muted-foreground ml-0.5">
                  {getSalaryTypeLabel(job.salaryType)}
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5 md:justify-end">
              {job.views !== undefined && (
                <span className="flex items-center gap-1">
                  <Eye className="h-3 w-3" /> {job.views}
                </span>
              )}
              {job.applicationCount !== undefined && (
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" /> {job.applicationCount} applied
                </span>
              )}
            </div>
          </div>

          {/* Explicit Actions */}
          <div className="pointer-events-auto flex items-center gap-1.5">
            {/* Alert Button */}
            {onAlert && (
              <button
                type="button"
                onClick={handleAlert}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
                aria-label="Create job alert"
                title="Create job alert"
              >
                <Bell className="h-4 w-4" />
              </button>
            )}

            {/* Share Button */}
            {onShare && (
              <button
                type="button"
                onClick={handleShare}
                disabled={isSharing}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                aria-label="Share job"
                title="Share job"
              >
                <Share2 className="h-4 w-4" />
              </button>
            )}

            {/* Save Button */}
            <button
              type="button"
              onClick={handleSave}
              className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
              aria-label={isSaved ? 'Remove from saved' : 'Save job'}
              title={isSaved ? 'Remove from saved' : 'Save job'}
            >
              {isSaved ? (
                <BookmarkCheck className="h-4 w-4 text-primary fill-primary" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>

            {/* Apply Button */}
            {onApply ? (
              <Button
                size="sm"
                onClick={handleApply}
                className="ml-1 gap-1 group-hover:translate-x-0.5 transition-transform"
              >
                Apply
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Link href={`/jobs/${job.slug}`} onClick={(e) => e.stopPropagation()}>
                <Button size="sm" className="ml-1 gap-1 group-hover:translate-x-0.5 transition-transform">
                  Apply
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobCard;