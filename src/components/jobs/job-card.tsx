// app/components/jobs/job-card.tsx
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
  onShare?: () => void;
  onApply?: () => void;
  onPreview?: () => void;
  onAlert?: () => void;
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

  // Get job type style mapping with refined glassmorphic badges
  const getTypeColor = (type: Job['type']) => {
    const colors = {
      'contract': 'bg-primary/10 text-primary border-primary/20 backdrop-blur-md',
      'full-time': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 backdrop-blur-md',
      'one-time-gig': 'bg-amber-500/10 text-amber-500 border-amber-500/20 backdrop-blur-md',
      'part-time': 'bg-purple-500/10 text-purple-500 border-purple-500/20 backdrop-blur-md',
      'freelance': 'bg-pink-500/10 text-pink-500 border-pink-500/20 backdrop-blur-md',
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

  // -----------------------
  // GRID VIEW CARD (Enterprise Glassmorphism)
  // -----------------------
  if (viewMode === 'grid') {
    return (
      <div
        className={cn(
          'group relative flex flex-col justify-between rounded-3xl border bg-card/60 text-card-foreground shadow-xl shadow-primary/5 backdrop-blur-2xl transition-all duration-300',
          'hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/15 hover:-translate-y-1.5 overflow-hidden',
          job.isFeatured && 'border-amber-500/30 bg-gradient-to-b from-amber-500/10 via-card/50 to-card/60 shadow-amber-500/10',
          job.isUrgent && 'border-rose-500/30 bg-gradient-to-b from-rose-500/10 via-card/50 to-card/60 shadow-rose-500/10',
          className
        )}
      >
        {/* Subtle hover ambient light effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

        {/* Clickable area for preview/navigation */}
        <Link 
          href={`/jobs/${job.slug}`}
          onClick={handlePreview}
          className="absolute inset-0 z-0 rounded-3xl cursor-pointer" 
          aria-label={`View details for ${job.title}`}
        />

        <div className="relative z-10 p-6 flex flex-col h-full justify-between gap-5 pointer-events-none">
          {/* Header Section */}
          <div>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {/* Logo / Avatar with Enterprise Glass */}
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent flex items-center justify-center font-extrabold text-lg text-primary overflow-hidden shadow-inner group-hover:scale-105 transition-transform">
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
                  <h3 className="font-extrabold text-base text-foreground group-hover:text-primary transition-colors truncate tracking-tight">
                    {job.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5 font-medium">
                    <Building2 className="h-3.5 w-3.5 flex-shrink-0 text-primary/70" />
                    <span className="truncate">{job.company}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pointer-events-auto flex items-center gap-1.5 bg-card/80 p-1 rounded-xl border border-border/60 backdrop-blur-xl shadow-sm">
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

                <button
                  type="button"
                  onClick={handleSave}
                  className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
                  aria-label={isSaved ? 'Remove from saved' : 'Save job'}
                  title={isSaved ? 'Remove from saved' : 'Save job'}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-4 w-4 text-primary fill-primary" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Status Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {job.isFeatured && (
                <Badge className="gap-1 bg-amber-500/20 text-amber-300 border-amber-500/30 text-[10px] font-bold px-2.5 py-1 shadow-sm">
                  <Sparkles className="h-3 w-3 fill-amber-300" />
                  Featured
                </Badge>
              )}
              {job.isUrgent && (
                <Badge className="gap-1 bg-rose-500/20 text-rose-300 border-rose-500/30 text-[10px] font-bold px-2.5 py-1 animate-pulse shadow-sm">
                  <Zap className="h-3 w-3 fill-rose-300" />
                  Urgent
                </Badge>
              )}
              {job.applied && (
                <Badge className="gap-1 bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px] font-bold px-2.5 py-1 shadow-sm">
                  <CheckCircle2 className="h-3 w-3" />
                  Applied
                </Badge>
              )}
            </div>

            {/* Core Job Meta */}
            <div className="space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-3 text-muted-foreground font-semibold">
                <span className="flex items-center gap-1.5 bg-muted/60 px-3 py-1.5 rounded-xl border border-border/50">
                  <MapPin className="h-3.5 w-3.5 text-primary/70" />
                  {job.isRemote ? '🌍 Remote' : job.location}
                </span>
                <span className="flex items-center gap-1.5 bg-muted/60 px-3 py-1.5 rounded-xl border border-border/50 capitalize">
                  <Briefcase className="h-3.5 w-3.5 text-primary/70" />
                  {job.type.replace('-', ' ')}
                </span>
              </div>

              {/* Salary Display with Enhanced Styling */}
              <div className="flex items-center gap-1.5 text-emerald-400 font-extrabold text-base bg-emerald-500/10 px-3.5 py-2 rounded-2xl border border-emerald-500/25 shadow-sm">
                <DollarSign className="h-4 w-4 -mr-1" />
                <span>{formatSalaryDisplay(job)}</span>
                {job.salaryType && (
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {getSalaryTypeLabel(job.salaryType)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Section: Categories & Stats */}
          <div className="space-y-3.5 pt-4 border-t border-border/50">
            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
              {job.category.slice(0, 2).map((cat) => (
                <Badge key={cat} variant="secondary" className="text-[10px] font-bold px-2.5 py-1 bg-muted/70 border border-border/50">
                  {cat}
                </Badge>
              ))}
              {job.category.length > 2 && (
                <Badge variant="outline" className="text-[10px] font-bold px-2.5 py-1 border-border/60">
                  +{job.category.length - 2}
                </Badge>
              )}
              {job.experienceLevel && (
                <Badge variant="outline" className="text-[10px] font-bold px-2.5 py-1 border-dashed border-primary/30 text-primary">
                  {getExperienceBadge(job.experienceLevel)}
                </Badge>
              )}
            </div>

            {/* Footer Stats & Actions */}
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 font-semibold">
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
                <Button
                  size="sm"
                  onClick={handleApply}
                  className="rounded-2xl bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/30 transition-all duration-300 text-xs font-bold gap-1.5 px-4 py-2.5 shadow-lg group-hover:scale-105"
                >
                  <span>Apply Now</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -----------------------
  // LIST VIEW CARD (Enterprise Glassmorphism)
  // -----------------------
  return (
    <div
      className={cn(
        'group relative rounded-3xl border bg-card/60 text-card-foreground shadow-xl shadow-primary/5 backdrop-blur-2xl transition-all duration-300',
        'hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/15',
        job.isFeatured && 'border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-card/50 to-card/60',
        job.isUrgent && 'border-rose-500/30 bg-gradient-to-r from-rose-500/10 via-card/50 to-card/60',
        className
      )}
    >
      {/* Subtle hover ambient light effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-3xl" />

      {/* Clickable area for preview/navigation */}
      <Link 
        href={`/jobs/${job.slug}`}
        onClick={handlePreview}
        className="absolute inset-0 z-0 rounded-3xl cursor-pointer" 
        aria-label={`View details for ${job.title}`}
      />

      <div className="relative z-10 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 pointer-events-none">
        {/* Left Section: Company & Info */}
        <div className="flex items-start gap-4 sm:gap-5 flex-1 min-w-0">
          <div className="flex-shrink-0 w-14 h-14 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent flex items-center justify-center font-extrabold text-lg text-primary overflow-hidden shadow-inner group-hover:scale-105 transition-transform">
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

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-extrabold text-base sm:text-lg text-foreground group-hover:text-primary transition-colors truncate tracking-tight">
                {job.title}
              </h3>

              {job.isFeatured && (
                <Badge className="gap-1 bg-amber-500/20 text-amber-300 border-amber-500/30 text-[10px] font-bold px-2.5 py-0.5 shadow-sm">
                  <Sparkles className="h-3 w-3 fill-amber-300" />
                  Featured
                </Badge>
              )}
              {job.isUrgent && (
                <Badge className="gap-1 bg-rose-500/20 text-rose-300 border-rose-500/30 text-[10px] font-bold px-2.5 py-0.5 animate-pulse shadow-sm">
                  <Zap className="h-3 w-3 fill-rose-300" />
                  Urgent
                </Badge>
              )}
              {job.applied && (
                <Badge className="gap-1 bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px] font-bold px-2.5 py-0.5 shadow-sm">
                  <CheckCircle2 className="h-3 w-3" />
                  Applied
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground font-semibold">
              <span className="flex items-center gap-1.5 text-foreground/90 font-bold">
                <Building2 className="h-3.5 w-3.5 text-primary/70" />
                {job.company}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-border" />
              <span className="flex items-center gap-1.5 bg-muted/60 px-3 py-1 rounded-xl border border-border/50">
                <MapPin className="h-3.5 w-3.5 text-primary/70" />
                {job.isRemote ? '🌍 Remote' : job.location}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-border hidden sm:block" />
              <span className="flex items-center gap-1.5 hidden sm:flex">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                {job.postedTime}
              </span>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Badge className={cn('text-[10px] font-bold px-2.5 py-1 border shadow-sm', getTypeColor(job.type))}>
                {job.type.replace('-', ' ')}
              </Badge>

              {job.category.slice(0, 2).map((cat) => (
                <Badge key={cat} variant="secondary" className="text-[10px] font-bold px-2.5 py-1 bg-muted/70 border border-border/50">
                  {cat}
                </Badge>
              ))}

              {job.experienceLevel && (
                <Badge variant="outline" className="text-[10px] font-bold px-2.5 py-1 border-dashed border-primary/30 text-primary">
                  {getExperienceBadge(job.experienceLevel)}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Right Section: Salary & Action Bar */}
        <div className="flex items-center justify-between md:justify-end gap-5 border-t md:border-t-0 pt-4 md:pt-0 border-border/50">
          <div className="md:text-right">
            {/* Salary Display */}
            <div className="font-extrabold text-emerald-400 text-base sm:text-lg flex items-center md:justify-end bg-emerald-500/10 px-3.5 py-1.5 rounded-2xl border border-emerald-500/25 shadow-sm">
              <DollarSign className="h-4 w-4 mr-0.5" />
              <span>{formatSalaryDisplay(job)}</span>
              {job.salaryType && (
                <span className="text-[11px] font-normal text-muted-foreground ml-1">
                  {getSalaryTypeLabel(job.salaryType)}
                </span>
              )}
            </div>
            <div className="text-[11px] text-muted-foreground flex items-center gap-2.5 mt-1.5 md:justify-end font-semibold">
              {job.views !== undefined && (
                <span className="flex items-center gap-1">
                  <Eye className="h-3 w-3" /> {job.views} views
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
          <div className="pointer-events-auto flex items-center gap-1.5 bg-card/80 p-1.5 rounded-2xl border border-border/60 backdrop-blur-xl shadow-lg">
            {onAlert && (
              <button
                type="button"
                onClick={handleAlert}
                className="p-2 rounded-xl hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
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
                className="p-2 rounded-xl hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                aria-label="Share job"
                title="Share job"
              >
                <Share2 className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              className="p-2 rounded-xl hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
              aria-label={isSaved ? 'Remove from saved' : 'Save job'}
              title={isSaved ? 'Remove from saved' : 'Save job'}
            >
              {isSaved ? (
                <BookmarkCheck className="h-4 w-4 text-primary fill-primary" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>

            <Button
              size="sm"
              onClick={handleApply}
              className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-5 py-2.5 shadow-lg shadow-primary/25 transition-all hover:scale-105 gap-1.5"
            >
              <span>Apply</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobCard;